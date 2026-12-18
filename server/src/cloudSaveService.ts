import { CURRENT_SCHEMA_VERSION, db, setLocalSchemaVersion } from './db.js';

export const DEFAULT_HOUSE_CODE = 'HIMXI1';

/**
 * Danh sách ĐẦY ĐỦ 100% bảng con gắn với room_code.
 * QUY TẮC: Mọi bảng mới thêm vào db.ts BẮT BUỘC phải khai báo tại đây.
 */
export const CHILD_TABLES = [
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
  'coop_progress',
] as const;

/**
 * Bản đồ ánh xạ ID cũ -> ID mới (dùng khi sau này đổi tên vật phẩm/nội thất
 * mà vẫn muốn người chơi giữ nguyên 100% món đã mua).
 */
const FURNITURE_ID_ALIASES: Record<string, string> = {};

const MAX_DAILY_BACKUPS = 7;

export interface RoomSnapshot {
  version: number;
  schemaVersion?: number;
  roomCode: string;
  savedAt: number;
  room: Record<string, unknown>;
  tables: Record<string, Record<string, unknown>[]>;
}

export type CloudLoadStatus = 'loaded' | 'empty' | 'error' | 'disabled';

export interface CloudLoadResult {
  status: CloudLoadStatus;
  previousVersion?: number;
}

export interface CloudBackupInfo {
  id: string;
  updatedAt: number;
  kind: 'daily' | 'pre_migration' | 'pre_restore' | 'other';
}

function normalizeSupabaseOrigin(raw: string): string {
  const cleaned = raw.trim().replace(/^["']+|["']+$/g, '').trim();
  if (!cleaned) return '';
  try {
    const u = new URL(cleaned.startsWith('http') ? cleaned : `https://${cleaned}`);
    return u.origin;
  } catch {
    return cleaned.replace(/\/rest\/v1.*$/i, '').replace(/\/+$/, '');
  }
}

const SUPABASE_URL = normalizeSupabaseOrigin(process.env.SUPABASE_URL || '');
const SUPABASE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
)
  .trim()
  .replace(/^["']+|["']+$/g, '')
  .trim();

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let savingInFlight = false;
let inFlightPromise: Promise<void> | null = null;
let pendingSaveAgain = false;
let lastCloudSaveAt = 0;
let lastDailyBackupDate = '';
let cloudVerified = false;
let lastCloudError: string | null = Boolean(SUPABASE_URL && SUPABASE_KEY)
  ? null
  : 'Chưa cấu hình SUPABASE_URL / SUPABASE_KEY trên Render';

/**
 * Cờ bảo vệ CHỐNG GHI ĐÈ DỮ LIỆU TRỐNG:
 * - Nếu Cloud Save được bật nhưng quá trình tải ban đầu bị lỗi mạng/timeout,
 *   cloudWriteAllowed = false để TUYỆT ĐỐI KHÔNG cho phòng trống mới tạo ghi đè lên Cloud!
 */
let cloudWriteAllowed = !Boolean(SUPABASE_URL && SUPABASE_KEY);

export function isCloudSaveEnabled(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

export function isCloudWriteAllowed(): boolean {
  return cloudWriteAllowed;
}

export function getLastCloudSaveAt(): number {
  return lastCloudSaveAt;
}

export function getCloudSaveStatus() {
  return {
    enabled: isCloudSaveEnabled(),
    verified: cloudVerified,
    error: lastCloudError,
    writeAllowed: cloudWriteAllowed,
    lastCloudSaveAt,
    lastDailyBackupDate: lastDailyBackupDate || null,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    trackedTables: ['rooms', ...CHILD_TABLES],
  };
}

/**
 * Đánh giá điểm tiến độ (progressScore) và nhận diện xem phòng có đang là
 * "phòng trống vừa bị reset sau khi Render redeploy" hay không.
 */
export function computeSnapshotMetrics(snapshot: RoomSnapshot | null): {
  progressScore: number;
  isFreshDefault: boolean;
} {
  if (!snapshot?.room) {
    return { progressScore: 0, isFreshDefault: true };
  }
  const r = snapshot.room;
  const sharedFund = Number(r.shared_fund ?? 1000000);
  const houseLevel = Number(r.house_level ?? 1);
  const coupleXp = Number(r.couple_xp ?? 0);
  const coupleLevel = Number(r.couple_level ?? 1);
  const farmPlotsCount = Number(r.farm_plot_count ?? 6);
  const mainShopModel = r.main_shop_model ? 1 : 0;

  const furnitureCount = (snapshot.tables?.furniture_placements || []).length;
  const shopInvCount = (snapshot.tables?.shop_inventory || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );
  const farmBarnCount = (snapshot.tables?.farm_barn || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );
  const farmAnimalsOwned = (snapshot.tables?.farm_animals || []).reduce(
    (sum, item) => sum + Number(item.owned || 0),
    0
  );
  const coopCompleted = (snapshot.tables?.coop_progress || []).filter(
    (c) => Number(c.completed || 0) === 1
  ).length;
  const upgradesExtra = (snapshot.tables?.room_upgrades || []).reduce(
    (sum, u) => sum + Math.max(0, Number(u.level || 1) - 1),
    0
  );
  const chatCount = (snapshot.tables?.chat_messages || []).length;

  let walletDelta = 0;
  let ownedOutfitsCount = 0;
  for (const pl of snapshot.tables?.players || []) {
    walletDelta += Math.abs(Number(pl.wallet ?? 500000) - 500000);
    try {
      const outfit = JSON.parse(String(pl.outfit_json || '{}')) as { ownedItems?: unknown[] };
      if (Array.isArray(outfit.ownedItems)) {
        ownedOutfitsCount += outfit.ownedItems.length;
      }
    } catch {
      // ignore
    }
  }

  const fundDelta = Math.abs(sharedFund - 1000000);
  const progressScore = Math.round(
    furnitureCount * 1200 +
      coupleXp * 10 +
      (coupleLevel - 1) * 3000 +
      (houseLevel - 1) * 5000 +
      (farmPlotsCount - 6) * 800 +
      mainShopModel * 1500 +
      shopInvCount * 80 +
      farmBarnCount * 80 +
      farmAnimalsOwned * 600 +
      coopCompleted * 2000 +
      upgradesExtra * 2500 +
      ownedOutfitsCount * 600 +
      fundDelta / 1000 +
      walletDelta / 1000 +
      Math.max(0, chatCount - 1) * 25
  );

  const isFreshDefault =
    houseLevel === 1 &&
    coupleXp === 0 &&
    coupleLevel === 1 &&
    furnitureCount === 0 &&
    shopInvCount === 0 &&
    farmBarnCount === 0 &&
    farmAnimalsOwned === 0 &&
    coopCompleted === 0 &&
    upgradesExtra === 0 &&
    ownedOutfitsCount === 0 &&
    mainShopModel === 0 &&
    fundDelta === 0 &&
    walletDelta === 0 &&
    chatCount <= 2;

  return { progressScore, isFreshDefault };
}

function getVietnamDateKey(ts: number = Date.now()): string {
  const vnTime = new Date(ts + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().slice(0, 10);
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

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Chuẩn hóa bản snapshot cũ sang schema hiện tại mà KHÔNG làm mất bất kỳ tài nguyên nào.
 * Mọi trường mới thiếu trong bản lưu cũ sẽ được gán giá trị mặc định an toàn.
 */
export function normalizeSnapshotForCurrentSchema(raw: RoomSnapshot): RoomSnapshot {
  const code = String(raw.roomCode || raw.room?.code || DEFAULT_HOUSE_CODE).toUpperCase();
  const room: Record<string, unknown> = {
    code,
    house_name: 'Nhà của Hĩm Xí',
    shared_fund: 1000000,
    house_level: 1,
    farm_plot_count: 6,
    room_styles_json: '{}',
    couple_xp: 0,
    couple_level: 1,
    claimed_level_rewards_json: '[]',
    ...raw.room,
  };

  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const table of CHILD_TABLES) {
    const sourceRows = Array.isArray(raw.tables?.[table]) ? raw.tables[table] : [];
    tables[table] = sourceRows.map((row) => {
      const normalized: Record<string, unknown> = { ...row, room_code: code };

      if (table === 'furniture_placements') {
        const origId = String(normalized.furniture_id || '');
        if (FURNITURE_ID_ALIASES[origId]) {
          normalized.furniture_id = FURNITURE_ID_ALIASES[origId];
        }
        if (normalized.scale == null) normalized.scale = 1;
        if (normalized.flip_x == null) normalized.flip_x = 0;
        if (!normalized.skin_id) normalized.skin_id = 'default';
        if (normalized.pinned == null) normalized.pinned = 0;
      }

      if (table === 'pets') {
        if (normalized.accessory == null) normalized.accessory = '';
        if (normalized.social_bond == null) normalized.social_bond = 100;
        if (!normalized.health_status) normalized.health_status = 'healthy';
        if (normalized.sick_count == null) normalized.sick_count = 0;
        if (normalized.play_invite_expires_at == null) normalized.play_invite_expires_at = 0;
      }

      if (table === 'players') {
        if (!normalized.outfit_json) normalized.outfit_json = '{}';
        if (normalized.injured == null) normalized.injured = 0;
        if (!normalized.daily_completed_jobs_json) normalized.daily_completed_jobs_json = '[]';
        if (normalized.daily_rest_count == null) normalized.daily_rest_count = 0;
        if (normalized.energy_updated_at == null) normalized.energy_updated_at = 0;
      }

      if (table === 'shop_inventory') {
        if (normalized.freshness == null) normalized.freshness = 100;
        if (normalized.updated_at == null) normalized.updated_at = 0;
      }

      return normalized;
    });
  }

  return {
    version: CURRENT_SCHEMA_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    roomCode: code,
    savedAt: Number(raw.savedAt) || Date.now(),
    room,
    tables,
  };
}

export function validateRoomSnapshot(input: unknown): { ok: true; snapshot: RoomSnapshot } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'File backup không phải JSON object hợp lệ.' };
  }
  const obj = input as Partial<RoomSnapshot>;
  if (!obj.room || typeof obj.room !== 'object') {
    return { ok: false, error: 'Thiếu dữ liệu phòng (room) trong file backup.' };
  }
  if (!obj.tables || typeof obj.tables !== 'object') {
    return { ok: false, error: 'Thiếu danh sách bảng tài nguyên (tables) trong file backup.' };
  }
  const players = obj.tables.players;
  if (!Array.isArray(players) || players.length === 0) {
    return { ok: false, error: 'File backup không có dữ liệu nhân vật (players).' };
  }
  const normalized = normalizeSnapshotForCurrentSchema({
    version: Number(obj.version || obj.schemaVersion || 1),
    schemaVersion: Number(obj.schemaVersion || obj.version || 1),
    roomCode: String(obj.roomCode || (obj.room as Record<string, unknown>).code || DEFAULT_HOUSE_CODE),
    savedAt: Number(obj.savedAt) || Date.now(),
    room: obj.room as Record<string, unknown>,
    tables: obj.tables as Record<string, Record<string, unknown>[]>,
  });
  return { ok: true, snapshot: normalized };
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
    version: CURRENT_SCHEMA_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    roomCode: code,
    savedAt: Date.now(),
    room,
    tables,
  };
}

export function importRoomSnapshot(rawSnapshot: RoomSnapshot): boolean {
  if (!rawSnapshot?.room || !rawSnapshot.roomCode) return false;
  const snapshot = normalizeSnapshotForCurrentSchema(rawSnapshot);
  const code = snapshot.roomCode.toUpperCase();

  db.exec('PRAGMA foreign_keys = OFF; BEGIN TRANSACTION;');
  try {
    // Xóa bản ghi tạm trong SQLite cục bộ trước khi nạp nguyên trạng bản lưu chuẩn hóa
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

    // Chèn toàn bộ bảng con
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

    setLocalSchemaVersion(CURRENT_SCHEMA_VERSION);
    db.exec('COMMIT; PRAGMA foreign_keys = ON;');
    return true;
  } catch (err) {
    db.exec('ROLLBACK; PRAGMA foreign_keys = ON;');
    console.error('❌ Lỗi nạp dữ liệu Cloud Save vào SQLite:', err);
    return false;
  }
}

async function upsertSupabaseRow(id: string, payload: RoomSnapshot, updatedAt: number): Promise<boolean> {
  if (!isCloudSaveEnabled()) return false;
  try {
    const url = `${SUPABASE_URL}/rest/v1/game_saves`;
    const res = await fetch(url, {
      method: 'POST',
      headers: buildSupabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      }),
      body: JSON.stringify({
        id,
        payload,
        updated_at: updatedAt,
      }),
    });
    if (!res.ok) {
      console.error(`⚠️ Ghi Supabase (${id}) thất bại (${res.status}):`, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error(`⚠️ Lỗi mạng khi ghi Supabase (${id}):`, err);
    return false;
  }
}

/**
 * Tạo bản sao lưu dự phòng (snapshot) riêng trên Supabase — không ảnh hưởng bản lưu chính.
 */
export async function createNamedCloudBackup(
  snapshot: RoomSnapshot,
  suffix: string
): Promise<boolean> {
  if (!isCloudSaveEnabled()) return false;
  const backupId = `${snapshot.roomCode}__${suffix}`;
  const ok = await upsertSupabaseRow(backupId, snapshot, Date.now());
  if (ok) {
    console.log(`🛡️ Đã tạo bản sao lưu an toàn trên Cloud: ${backupId}`);
  }
  return ok;
}

/**
 * Dọn bớt bản sao lưu theo ngày cũ, luôn giữ lại MAX_DAILY_BACKUPS (7 bản gần nhất).
 */
async function pruneOldDailyBackups(roomCode: string = DEFAULT_HOUSE_CODE): Promise<void> {
  if (!isCloudSaveEnabled()) return;
  try {
    const prefix = `${roomCode.toUpperCase()}__daily_`;
    const url = `${SUPABASE_URL}/rest/v1/game_saves?id=like.${encodeURIComponent(prefix + '*')}&select=id,updated_at&order=updated_at.desc`;
    const res = await fetch(url, { headers: buildSupabaseHeaders() });
    if (!res.ok) return;
    const rows = (await res.json()) as { id: string; updated_at: number }[];
    if (rows.length <= MAX_DAILY_BACKUPS) return;

    const toDelete = rows.slice(MAX_DAILY_BACKUPS);
    for (const item of toDelete) {
      await fetch(
        `${SUPABASE_URL}/rest/v1/game_saves?id=eq.${encodeURIComponent(item.id)}`,
        {
          method: 'DELETE',
          headers: buildSupabaseHeaders(),
        }
      );
    }
  } catch {
    // Bỏ qua lỗi dọn dẹp để không ảnh hưởng luồng lưu chính
  }
}

export async function listCloudBackups(
  roomCode: string = DEFAULT_HOUSE_CODE
): Promise<CloudBackupInfo[]> {
  if (!isCloudSaveEnabled()) return [];
  const code = roomCode.toUpperCase();
  try {
    const prefix = `${code}__*`;
    const url = `${SUPABASE_URL}/rest/v1/game_saves?id=like.${encodeURIComponent(prefix)}&select=id,updated_at&order=updated_at.desc&limit=20`;
    const res = await fetch(url, { headers: buildSupabaseHeaders() });
    if (!res.ok) return [];
    const rows = (await res.json()) as { id: string; updated_at: number }[];
    return rows.map((r) => {
      let kind: CloudBackupInfo['kind'] = 'other';
      if (r.id.includes('__daily_')) kind = 'daily';
      else if (r.id.includes('__pre_migration_')) kind = 'pre_migration';
      else if (r.id.includes('__pre_restore_')) kind = 'pre_restore';
      return { id: r.id, updatedAt: r.updated_at || 0, kind };
    });
  } catch {
    return [];
  }
}

/**
 * Tải bản lưu từ Supabase khi server khởi động (có thử lại 3 lần chống lỗi mạng lạnh Render).
 * Nếu lỗi kết nối: khóa cloudWriteAllowed = false để TUYỆT ĐỐI KHÔNG ghi đè phòng trống lên Cloud.
 */
export async function loadCloudSave(
  roomCode: string = DEFAULT_HOUSE_CODE
): Promise<CloudLoadResult> {
  if (!isCloudSaveEnabled()) {
    cloudWriteAllowed = false;
    console.log('ℹ️ Chưa cấu hình SUPABASE_URL/SUPABASE_KEY — đang lưu bằng SQLite local.');
    return { status: 'disabled' };
  }

  const code = roomCode.toUpperCase();
  const retryDelays = [0, 1200, 2500];

  for (let attempt = 0; attempt < retryDelays.length; attempt++) {
    if (retryDelays[attempt] > 0) {
      await delay(retryDelays[attempt]);
    }
    try {
      const url = `${SUPABASE_URL}/rest/v1/game_saves?id=eq.${encodeURIComponent(code)}&select=payload,updated_at`;
      const res = await fetch(url, {
        headers: buildSupabaseHeaders(),
      });
      if (!res.ok) {
        const errText = await res.text();
        lastCloudError = `HTTP ${res.status}: ${errText.slice(0, 120)}`;
        console.error(
          `⚠️ [Lần ${attempt + 1}/${retryDelays.length}] Không đọc được Cloud Save (${res.status}):`,
          errText
        );
        continue;
      }
      const rows = (await res.json()) as { payload?: RoomSnapshot; updated_at?: number }[];
      if (!rows.length || !rows[0].payload) {
        cloudWriteAllowed = true;
        cloudVerified = true;
        lastCloudError = null;
        console.log(`☁️ Cloud DB chưa có bản lưu cho ${code} — sẽ khởi tạo nhà mới & tự động lưu.`);
        return { status: 'empty' };
      }

      const rawPayload = rows[0].payload;
      const incomingVersion = Number(rawPayload.schemaVersion || rawPayload.version || 1);

      // Nếu phát hiện bản lưu thuộc schema phiên bản cũ hơn -> tạo bản sao lưu pre-migration TRƯỚC khi nâng cấp!
      if (incomingVersion < CURRENT_SCHEMA_VERSION) {
        console.log(
          `🔄 Phát hiện nâng cấp schema từ v${incomingVersion} → v${CURRENT_SCHEMA_VERSION}. Đang sao lưu bản gốc...`
        );
        await createNamedCloudBackup(rawPayload, `pre_migration_v${incomingVersion}_to_v${CURRENT_SCHEMA_VERSION}`);
      }

      const ok = importRoomSnapshot(rawPayload);
      if (ok) {
        lastCloudSaveAt = rows[0].updated_at || Date.now();
        cloudWriteAllowed = true;
        cloudVerified = true;
        lastCloudError = null;
        console.log(
          `☁️ Đã khôi phục 100% dữ liệu Cloud Save cho ${code} (schema v${incomingVersion} → v${CURRENT_SCHEMA_VERSION})!`
        );
        return { status: 'loaded', previousVersion: incomingVersion };
      }
    } catch (err) {
      lastCloudError = err instanceof Error ? err.message : 'Lỗi kết nối mạng Supabase';
      console.error(
        `⚠️ [Lần ${attempt + 1}/${retryDelays.length}] Lỗi kết nối Supabase khi tải savegame:`,
        err
      );
    }
  }

  // Tất cả 3 lần tải đều thất bại -> KÍCH HOẠT CHẾ ĐỘ BẢO VỆ, CẤM GHI ĐÈ LÊN CLOUD!
  cloudWriteAllowed = false;
  console.error(
    '🚨 CẢNH BÁO BẢO TOÀN DỮ LIỆU: Không thể tải dữ liệu từ Supabase sau 3 lần thử. Đã KHÓA ghi đè Cloud Save để bảo vệ tài nguyên người chơi!'
  );
  return { status: 'error' };
}

export async function saveCloudNow(
  roomCode: string = DEFAULT_HOUSE_CODE,
  forceBypassGuard: boolean = false
): Promise<void> {
  if (!isCloudSaveEnabled()) return;
  if (!cloudWriteAllowed && !forceBypassGuard) {
    console.warn('🛡️ Đã chặn ghi đè Cloud Save vì quá trình tải ban đầu chưa hoàn tất an toàn.');
    return;
  }
  if (savingInFlight) {
    pendingSaveAgain = true;
    return;
  }

  const snapshot = exportRoomSnapshot(roomCode);
  if (!snapshot) return;

  savingInFlight = true;
  const run = async () => {
    try {
      const ok = await upsertSupabaseRow(snapshot.roomCode, snapshot, snapshot.savedAt);
      if (ok) {
        lastCloudSaveAt = snapshot.savedAt;
        // Tự động tạo 1 bản sao lưu theo ngày (mỗi ngày 1 bản, giữ tối đa 7 ngày)
        const todayKey = getVietnamDateKey(snapshot.savedAt);
        if (lastDailyBackupDate !== todayKey) {
          lastDailyBackupDate = todayKey;
          void createNamedCloudBackup(snapshot, `daily_${todayKey}`).then(() =>
            pruneOldDailyBackups(snapshot.roomCode)
          );
        }
      }
    } finally {
      savingInFlight = false;
      inFlightPromise = null;
      if (pendingSaveAgain) {
        pendingSaveAgain = false;
        void saveCloudNow(roomCode, forceBypassGuard);
      }
    }
  };

  inFlightPromise = run();
  await inFlightPromise;
}

/**
 * Ép lưu ngay lập tức và CHỜ hoàn tất tuyệt đối (dùng cho SIGTERM / SIGINT khi Render redeploy).
 */
export async function flushCloudSaveNow(roomCode: string = DEFAULT_HOUSE_CODE): Promise<void> {
  if (!isCloudSaveEnabled() || !cloudWriteAllowed) return;
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (inFlightPromise) {
    try {
      await inFlightPromise;
    } catch {
      // ignore
    }
  }
  await saveCloudNow(roomCode);
}

/**
 * Tự động lưu Realtime lên Cloud DB (gom trong 1.2 giây để mượt mà, không spam request)
 */
export function scheduleCloudSave(roomCode: string = DEFAULT_HOUSE_CODE): void {
  if (!isCloudSaveEnabled() || !cloudWriteAllowed) return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void saveCloudNow(roomCode);
  }, 1200);
}
