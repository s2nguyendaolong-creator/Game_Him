import { db } from './db.js';

export const DEFAULT_HOUSE_CODE = 'HIMXI1';

const CHILD_TABLES = [
  'players',
  'pets',
  'market_holdings',
  'businesses',
  'furniture_placements',
  'chat_messages',
  'lucky_events',
  'shop_inventory',
  'shop_customers',
  'farm_plots',
  'farm_animals',
  'farm_barn',
  'daily_quests',
  'room_upgrades',
] as const;

interface RoomSnapshot {
  version: number;
  roomCode: string;
  savedAt: number;
  room: Record<string, unknown>;
  tables: Record<string, Record<string, unknown>[]>;
}

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SUPABASE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let savingInFlight = false;
let pendingSaveAgain = false;
let lastCloudSaveAt = 0;

export function isCloudSaveEnabled(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

export function getLastCloudSaveAt(): number {
  return lastCloudSaveAt;
}

function buildSupabaseHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    ...extra,
  };
  // Legacy JWT keys (eyJ...) cần thêm Authorization Bearer; key mới (sb_secret_...) chỉ dùng apikey
  if (!SUPABASE_KEY.startsWith('sb_')) {
    headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  }
  return headers;
}

function getTableColumns(table: string): Set<string> {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  return new Set(rows.map((r) => r.name));
}

export function exportRoomSnapshot(roomCode: string = DEFAULT_HOUSE_CODE): RoomSnapshot | null {
  const code = roomCode.toUpperCase();
  const room = db.prepare('SELECT * FROM rooms WHERE code = ?').get(code) as
    | Record<string, unknown>
    | undefined;
  if (!room) return null;

  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const table of CHILD_TABLES) {
    const rows = db.prepare(`SELECT * FROM ${table} WHERE room_code = ?`).all(code) as Record<
      string,
      unknown
    >[];
    tables[table] = rows;
  }

  return {
    version: 1,
    roomCode: code,
    savedAt: Date.now(),
    room,
    tables,
  };
}

export function importRoomSnapshot(snapshot: RoomSnapshot): boolean {
  if (!snapshot?.room || !snapshot.roomCode) return false;
  const code = snapshot.roomCode.toUpperCase();

  db.exec('PRAGMA foreign_keys = OFF; BEGIN TRANSACTION;');
  try {
    // Xóa dữ liệu cũ của phòng trước khi nạp bản lưu mới nhất từ Cloud
    for (const table of CHILD_TABLES) {
      db.prepare(`DELETE FROM ${table} WHERE room_code = ?`).run(code);
    }
    db.prepare('DELETE FROM rooms WHERE code = ?').run(code);

    // Chèn bảng rooms (chỉ giữ các cột tồn tại trong schema hiện tại)
    const roomCols = getTableColumns('rooms');
    const validRoomKeys = Object.keys(snapshot.room).filter((k) => roomCols.has(k));
    if (validRoomKeys.length > 0) {
      const placeholders = validRoomKeys.map(() => '?').join(', ');
      db.prepare(`INSERT INTO rooms (${validRoomKeys.join(', ')}) VALUES (${placeholders})`).run(
        ...validRoomKeys.map((k) => snapshot.room[k] as string | number | null)
      );
    }

    // Chèn các bảng con
    for (const table of CHILD_TABLES) {
      const rows = snapshot.tables?.[table];
      if (!Array.isArray(rows) || rows.length === 0) continue;
      const validCols = getTableColumns(table);
      for (const row of rows) {
        const keys = Object.keys(row).filter((k) => validCols.has(k));
        if (keys.length === 0) continue;
        const placeholders = keys.map(() => '?').join(', ');
        db.prepare(
          `INSERT OR REPLACE INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`
        ).run(...keys.map((k) => row[k] as string | number | null));
      }
    }

    db.exec('COMMIT; PRAGMA foreign_keys = ON;');
    return true;
  } catch (err) {
    db.exec('ROLLBACK; PRAGMA foreign_keys = ON;');
    console.error('❌ Lỗi nạp dữ liệu Cloud Save vào SQLite:', err);
    return false;
  }
}

export async function loadCloudSave(roomCode: string = DEFAULT_HOUSE_CODE): Promise<boolean> {
  if (!isCloudSaveEnabled()) {
    console.log('ℹ️ Chưa cấu hình SUPABASE_URL/SUPABASE_KEY — đang lưu bằng SQLite local.');
    return false;
  }

  const code = roomCode.toUpperCase();
  try {
    const url = `${SUPABASE_URL}/rest/v1/game_saves?id=eq.${encodeURIComponent(code)}&select=payload,updated_at`;
    const res = await fetch(url, {
      headers: buildSupabaseHeaders(),
    });
    if (!res.ok) {
      console.error(`⚠️ Không đọc được Cloud Save (${res.status}):`, await res.text());
      return false;
    }
    const rows = (await res.json()) as { payload?: RoomSnapshot; updated_at?: number }[];
    if (!rows.length || !rows[0].payload) {
      console.log(`☁️ Cloud DB chưa có bản lưu cho ${code} — sẽ khởi tạo nhà mới & tự động lưu.`);
      return false;
    }
    const ok = importRoomSnapshot(rows[0].payload);
    if (ok) {
      lastCloudSaveAt = rows[0].updated_at || Date.now();
      console.log(`☁️ Đã khôi phục dữ liệu Cloud Save cho ${code} thành công!`);
    }
    return ok;
  } catch (err) {
    console.error('⚠️ Lỗi kết nối Supabase khi tải savegame:', err);
    return false;
  }
}

export async function saveCloudNow(roomCode: string = DEFAULT_HOUSE_CODE): Promise<void> {
  if (!isCloudSaveEnabled()) return;
  if (savingInFlight) {
    pendingSaveAgain = true;
    return;
  }

  const snapshot = exportRoomSnapshot(roomCode);
  if (!snapshot) return;

  savingInFlight = true;
  try {
    const url = `${SUPABASE_URL}/rest/v1/game_saves`;
    const res = await fetch(url, {
      method: 'POST',
      headers: buildSupabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      }),
      body: JSON.stringify({
        id: snapshot.roomCode,
        payload: snapshot,
        updated_at: snapshot.savedAt,
      }),
    });
    if (!res.ok) {
      console.error(`⚠️ Lưu Cloud Save thất bại (${res.status}):`, await res.text());
    } else {
      lastCloudSaveAt = snapshot.savedAt;
    }
  } catch (err) {
    console.error('⚠️ Lỗi mạng khi lưu Cloud Save:', err);
  } finally {
    savingInFlight = false;
    if (pendingSaveAgain) {
      pendingSaveAgain = false;
      void saveCloudNow(roomCode);
    }
  }
}

/**
 * Tự động lưu Realtime lên Cloud DB (gom trong 1.2 giây để mượt mà, không spam request)
 */
export function scheduleCloudSave(roomCode: string = DEFAULT_HOUSE_CODE): void {
  if (!isCloudSaveEnabled()) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void saveCloudNow(roomCode);
  }, 1200);
}
