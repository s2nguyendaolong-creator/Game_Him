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
  DEFAULT_HOUSE_CODE,
  getLastCloudSaveAt,
  isCloudSaveEnabled,
  loadCloudSave,
  saveCloudNow,
} from './cloudSaveService.js';
import { initDatabase } from './db.js';
import { createRoom, ensureDefaultHouse, getRoomState } from './roomService.js';
import { getOnlineRoles, registerSocketHandlers } from './socketHandlers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function bootstrap() {
  initDatabase();
  await loadCloudSave(DEFAULT_HOUSE_CODE);
  ensureDefaultHouse();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      name: 'Nhà của Hĩm Xí Server',
      cloudSync: isCloudSaveEnabled(),
      lastCloudSaveAt: getLastCloudSaveAt(),
      serverTime: Date.now(),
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

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  registerSocketHandlers(io);

  // Lưu ngay lập tức lên Cloud DB trước khi server Render tắt / restart
  const flushAndExit = async () => {
    await saveCloudNow(DEFAULT_HOUSE_CODE);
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
