import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { Server } from 'socket.io';
import type { CreateRoomPayload } from '../../shared/types.js';
import { initDatabase } from './db.js';
import { createRoom, getRoomState } from './roomService.js';
import { getOnlineRoles, registerSocketHandlers } from './socketHandlers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'Nhà của Hĩm Xí Server', serverTime: Date.now() });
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

const PORT = Number(process.env.PORT || 3001);
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🏡 Nhà của Hĩm Xí Server đang chạy tại http://localhost:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`📱 Truy cập cùng Wi-Fi: http://${net.address}:5173`);
      }
    }
  }
});
