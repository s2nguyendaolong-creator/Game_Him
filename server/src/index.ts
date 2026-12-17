import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { Server } from 'socket.io';
import type { CreateRoomPayload } from '../../shared/types.js';
import {
  computeSnapshotMetrics,
  createNamedCloudBackup,
  DEFAULT_HOUSE_CODE,
  exportRoomSnapshot,
  flushCloudSaveNow,
  getCloudSaveStatus,
  getLastCloudSaveAt,
  importRoomSnapshot,
  isCloudSaveEnabled,
  listCloudBackups,
  loadCloudSave,
  saveCloudNow,
  validateRoomSnapshot,
} from './cloudSaveService.js';
import { initDatabase } from './db.js';
import { createRoom, ensureDefaultHouse, getRoomState } from './roomService.js';
import { getOnlineRoles, registerSocketHandlers } from './socketHandlers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  initDatabase();
  const loadResult = await loadCloudSave(DEFAULT_HOUSE_CODE);
  ensureDefaultHouse();

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  // Nếu lần đầu tải từ Supabase bị lỗi mạng, thử khôi phục ngầm mỗi 30 giây (không bao giờ ghi đè phòng trống)
  if (loadResult.status === 'error') {
    const recoveryInterval = setInterval(async () => {
      const retry = await loadCloudSave(DEFAULT_HOUSE_CODE);
      if (retry.status === 'loaded' || retry.status === 'empty') {
        clearInterval(recoveryInterval);
        const recovered = getRoomState(DEFAULT_HOUSE_CODE, getOnlineRoles(DEFAULT_HOUSE_CODE));
        if (recovered) {
          io.to(DEFAULT_HOUSE_CODE).emit('room:state', recovered);
        }
      }
    }, 30_000);
  }

  app.get('/api/health', (_req, res) => {
    const cloudStatus = getCloudSaveStatus();
    const snap = exportRoomSnapshot(DEFAULT_HOUSE_CODE);
    const metrics = computeSnapshotMetrics(snap);
    res.json({
      ok: true,
      name: 'Nhà của Hĩm Xí Server',
      cloudSync: cloudStatus.enabled && cloudStatus.verified,
      cloudEnabled: cloudStatus.enabled,
      cloudVerified: cloudStatus.verified,
      cloudError: cloudStatus.error,
      cloudWriteAllowed: cloudStatus.writeAllowed,
      schemaVersion: cloudStatus.schemaVersion,
      lastCloudSaveAt: cloudStatus.lastCloudSaveAt,
      isFreshDefault: metrics.isFreshDefault,
      progressScore: metrics.progressScore,
      serverTime: Date.now(),
    });
  });

  // API Trạng thái bảo toàn dữ liệu & danh sách bản sao lưu tự động trên Cloud
  app.get('/api/backup/status', async (_req, res) => {
    const status = getCloudSaveStatus();
    const backups = await listCloudBackups(DEFAULT_HOUSE_CODE);
    const snap = exportRoomSnapshot(DEFAULT_HOUSE_CODE);
    const metrics = computeSnapshotMetrics(snap);
    res.json({ ok: true, ...status, ...metrics, backups });
  });

  // API Snapshot gọn dùng cho Cơ chế Lưu Gương & Tự Khôi Phục trên Điện Thoại (Layer 2)
  app.get('/api/backup/snapshot', (_req, res) => {
    ensureDefaultHouse();
    const snapshot = exportRoomSnapshot(DEFAULT_HOUSE_CODE);
    if (!snapshot) {
      res.status(404).json({ ok: false, error: 'Chưa có dữ liệu nhà.' });
      return;
    }
    const metrics = computeSnapshotMetrics(snapshot);
    res.json({
      ok: true,
      snapshot,
      ...metrics,
      cloudStatus: getCloudSaveStatus(),
    });
  });

  // API Xuất toàn bộ dữ liệu nhà HIMXI1 thành file .json để cất giữ dự phòng
  app.get('/api/backup/export', (_req, res) => {
    ensureDefaultHouse();
    const snapshot = exportRoomSnapshot(DEFAULT_HOUSE_CODE);
    if (!snapshot) {
      res.status(404).json({ ok: false, error: 'Không tìm thấy dữ liệu nhà để sao lưu.' });
      return;
    }
    const dateStr = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="nha-cua-him-xi-backup-${dateStr}.json"`
    );
    res.send(JSON.stringify(snapshot, null, 2));
  });

  // API Khôi phục dữ liệu từ file .json (tự động tạo bản sao lưu an toàn trước khi nạp)
  app.post('/api/backup/import', async (req, res) => {
    const validated = validateRoomSnapshot(req.body);
    if (!validated.ok) {
      res.status(400).json({ ok: false, error: validated.error });
      return;
    }

    // Lưu 1 bản sao lưu an toàn trước khi ghi đè để luôn có đường lùi
    const currentSnapshot = exportRoomSnapshot(DEFAULT_HOUSE_CODE);
    if (currentSnapshot) {
      await createNamedCloudBackup(currentSnapshot, `pre_restore_${Date.now()}`);
    }

    const ok = importRoomSnapshot({
      ...validated.snapshot,
      roomCode: DEFAULT_HOUSE_CODE,
    });
    if (!ok) {
      res.status(500).json({ ok: false, error: 'Không thể nạp file backup vào cơ sở dữ liệu.' });
      return;
    }

    await saveCloudNow(DEFAULT_HOUSE_CODE, true);
    const updatedState = getRoomState(DEFAULT_HOUSE_CODE, getOnlineRoles(DEFAULT_HOUSE_CODE));
    if (updatedState) {
      io.to(DEFAULT_HOUSE_CODE).emit('room:state', updatedState);
    }

    res.json({
      ok: true,
      message: 'Đã khôi phục toàn bộ dữ liệu thành công và đồng bộ lên Cloud!',
      savedAt: validated.snapshot.savedAt,
    });
  });

  // API trả về thông tin căn nhà chung duy nhất cho 2 người chơi (không cần mã phòng)
  app.get('/api/house', (_req, res) => {
    const code = ensureDefaultHouse();
    const state = getRoomState(code, getOnlineRoles(code));
    if (!state) {
      res.status(500).json({ ok: false, error: 'Không tải được dữ liệu nhà' });
      return;
    }
    res.json({
      ok: true,
      code: state.code,
      houseName: state.houseName,
      sharedFund: state.sharedFund,
      houseLevel: state.houseLevel,
      cloudSync: isCloudSaveEnabled(),
      lastCloudSaveAt: getLastCloudSaveAt(),
      players: {
        male: {
          displayName: state.players.male.displayName,
          wallet: state.players.male.wallet,
          online: state.players.male.online,
        },
        female: {
          displayName: state.players.female.displayName,
          wallet: state.players.female.wallet,
          online: state.players.female.online,
        },
      },
    });
  });

  app.post('/api/rooms', (req, res) => {
    const body = req.body as CreateRoomPayload;
    const role = body.role === 'female' ? 'female' : 'male';
    const code = createRoom(body.houseName, role, body.displayName);
    const state = getRoomState(code, getOnlineRoles(code));
    res.status(201).json({ ok: true, code, state });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const state = getRoomState(code, getOnlineRoles(code));
    if (!state) {
      res.status(404).json({ ok: false, error: 'Không tìm thấy phòng' });
      return;
    }
    res.json({
      ok: true,
      code: state.code,
      houseName: state.houseName,
      online: {
        male: state.players.male.online,
        female: state.players.female.online,
      },
    });
  });

  // Phục vụ bản build Frontend Production (client/dist) ngay trên cùng 1 cổng để chạy Online 1 link duy nhất!
  const clientDistCandidates = [
    path.resolve(__dirname, '../../../client/dist-prod'),
    path.resolve(__dirname, '../../../../client/dist-prod'),
    path.resolve(__dirname, '../../../client/dist'),
    path.resolve(__dirname, '../../../../client/dist'),
  ];
  const clientDistDir = clientDistCandidates.find((p) => fs.existsSync(path.join(p, 'index.html')));
  if (clientDistDir) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return next();
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
    console.log(`🌐 Đã kích hoạt phục vụ Web Game Production từ: ${clientDistDir}`);
  }

  registerSocketHandlers(io);

  // Lưu ngay lập tức & CHỜ hoàn tất lên Cloud DB trước khi server Render tắt / restart
  let shuttingDown = false;
  const flushAndExit = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log('🛑 Server đang tắt — ép đồng bộ dữ liệu mới nhất lên Cloud Save...');
    await flushCloudSaveNow(DEFAULT_HOUSE_CODE);
    console.log('✅ Đã đồng bộ xong dữ liệu trước khi tắt server.');
    process.exit(0);
  };
  process.on('SIGTERM', () => void flushAndExit());
  process.on('SIGINT', () => void flushAndExit());

  const PORT = Number(process.env.PORT || 3001);
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🏡 Nhà của Hĩm Xí Server đang chạy tại http://localhost:${PORT}`);
    console.log(
      isCloudSaveEnabled()
        ? '☁️ Cloud Save Realtime (Supabase): ĐÃ KÍCH HOẠT'
        : '💾 Chế độ lưu Local SQLite (thêm SUPABASE_URL & SUPABASE_KEY để lưu Cloud vĩnh viễn)'
    );
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name] || []) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`📱 Truy cập cùng Wi-Fi: http://${net.address}:5173`);
        }
      }
    }
  });
}

void bootstrap();
