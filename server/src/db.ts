import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'nhacuahimxi.db');
export const db = new DatabaseSync(dbPath);

/**
 * Phiên bản schema hiện tại của CSDL Nhà của Hĩm Xí.
 * QUY TẮC BẢO TOÀN DỮ LIỆU:
 * - Mỗi khi thêm bảng/cột mới, tăng CURRENT_SCHEMA_VERSION lên +1.
 * - Chỉ dùng lệnh ADDITIVE (CREATE TABLE IF NOT EXISTS, ALTER TABLE ADD COLUMN ... DEFAULT ...).
 * - TUYỆT ĐỐI KHÔNG dùng DROP TABLE / TRUNCATE / DELETE dữ liệu người chơi.
 */
export const CURRENT_SCHEMA_VERSION = 5;

export function getLocalSchemaVersion(): number {
  try {
    const row = db
      .prepare(`SELECT value FROM schema_meta WHERE key = 'schema_version'`)
      .get() as { value: string } | undefined;
    return row ? Number(row.value) || 1 : 1;
  } catch {
    return 1;
  }
}

export function setLocalSchemaVersion(version: number): void {
  db.prepare(
    `INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('schema_version', ?)`
  ).run(String(version));
  db.prepare(
    `INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('last_migrated_at', ?)`
  ).run(String(Date.now()));
}

export function initDatabase(): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS schema_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rooms (
      code TEXT PRIMARY KEY,
      house_name TEXT NOT NULL,
      shared_fund INTEGER NOT NULL DEFAULT 1000000,
      house_level INTEGER NOT NULL DEFAULT 1,
      next_lucky_event_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS players (
      room_code TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('male', 'female')),
      display_name TEXT NOT NULL,
      wallet INTEGER NOT NULL DEFAULT 500000,
      energy INTEGER NOT NULL DEFAULT 100,
      max_energy INTEGER NOT NULL DEFAULT 100,
      daily_regular_jobs_done INTEGER NOT NULL DEFAULT 0,
      daily_mystery_jobs_done INTEGER NOT NULL DEFAULT 0,
      mystery_jobs_unlocked INTEGER NOT NULL DEFAULT 0,
      last_job_reset_date TEXT NOT NULL,
      pos_x REAL NOT NULL DEFAULT 50,
      pos_y REAL NOT NULL DEFAULT 60,
      facing TEXT NOT NULL DEFAULT 'right',
      mood TEXT NOT NULL DEFAULT 'happy',
      outfit_json TEXT NOT NULL DEFAULT '{}',
      last_active_at INTEGER NOT NULL,
      PRIMARY KEY (room_code, role),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pets (
      room_code TEXT NOT NULL,
      pet_id TEXT NOT NULL CHECK(pet_id IN ('him', 'xi', 'sau', 'tet')),
      name TEXT NOT NULL,
      breed TEXT NOT NULL,
      hunger REAL NOT NULL DEFAULT 85,
      fun REAL NOT NULL DEFAULT 85,
      hygiene REAL NOT NULL DEFAULT 85,
      social_bond REAL NOT NULL DEFAULT 100,
      health_status TEXT NOT NULL DEFAULT 'healthy',
      sick_count INTEGER NOT NULL DEFAULT 0,
      play_invite_by TEXT,
      play_invite_expires_at INTEGER NOT NULL DEFAULT 0,
      accessory TEXT NOT NULL DEFAULT '',
      pos_x REAL NOT NULL DEFAULT 40,
      pos_y REAL NOT NULL DEFAULT 75,
      facing TEXT NOT NULL DEFAULT 'right',
      action TEXT NOT NULL DEFAULT 'idle',
      last_updated_at INTEGER NOT NULL,
      PRIMARY KEY (room_code, pet_id),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Giai đoạn 4: Lưu danh mục hàng hóa mua đi bán lại kèm giá mua trung bình (hỗ trợ tính Lời/Lỗ & Cắt lỗ)
    CREATE TABLE IF NOT EXISTS market_holdings (
      id TEXT PRIMARY KEY,
      room_code TEXT NOT NULL,
      owner_role TEXT NOT NULL CHECK(owner_role IN ('male', 'female')),
      item_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      avg_buy_price INTEGER NOT NULL DEFAULT 0,
      bought_at INTEGER NOT NULL,
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS businesses (
      id TEXT PRIMARY KEY,
      room_code TEXT NOT NULL,
      business_type TEXT NOT NULL,
      level INTEGER NOT NULL DEFAULT 1,
      accumulated_income INTEGER NOT NULL DEFAULT 0,
      last_collected_at INTEGER NOT NULL,
      protected_by_him INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS furniture_placements (
      id TEXT PRIMARY KEY,
      room_code TEXT NOT NULL,
      furniture_id TEXT NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      room_code TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      text TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'chat',
      created_at INTEGER NOT NULL,
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lucky_events (
      id TEXT PRIMARY KEY,
      room_code TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      multiplier INTEGER,
      reward_amount INTEGER,
      claimed INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Kho hàng Công Việc Chính (Tiệm Hoa Tươi / Tiệm Tạp Hóa kiểu Cơ Ngơi Dì Út)
    CREATE TABLE IF NOT EXISTS shop_inventory (
      room_code TEXT NOT NULL,
      shop_model TEXT NOT NULL,
      item_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      avg_cost INTEGER NOT NULL DEFAULT 0,
      freshness REAL NOT NULL DEFAULT 100,
      updated_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, shop_model, item_id),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Sổ Khách Hàng Quen Thuộc & Độ Thân Thiết (Perfect -> x2 Perfect)
    CREATE TABLE IF NOT EXISTS shop_customers (
      room_code TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      loyalty_points INTEGER NOT NULL DEFAULT 0,
      perfect_streak INTEGER NOT NULL DEFAULT 0,
      visits INTEGER NOT NULL DEFAULT 0,
      last_visit_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, customer_id),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Nông trại kiểu Hay Day: Ô đất trồng cây, Chuồng gia súc & Kho nông sản
    CREATE TABLE IF NOT EXISTS farm_plots (
      room_code TEXT NOT NULL,
      plot_index INTEGER NOT NULL,
      crop_id TEXT,
      planted_at INTEGER NOT NULL DEFAULT 0,
      ready_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, plot_index),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS farm_animals (
      room_code TEXT NOT NULL,
      animal_type TEXT NOT NULL CHECK(animal_type IN ('chicken', 'cow', 'sheep')),
      owned INTEGER NOT NULL DEFAULT 0,
      fed_at INTEGER NOT NULL DEFAULT 0,
      ready_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, animal_type),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS farm_barn (
      room_code TEXT NOT NULL,
      produce_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      avg_cost INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, produce_id),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Nhánh 03: Nhiệm vụ Daily & Chuỗi điểm danh
    CREATE TABLE IF NOT EXISTS daily_quests (
      room_code TEXT PRIMARY KEY,
      date_key TEXT NOT NULL,
      streak_days INTEGER NOT NULL DEFAULT 1,
      checked_in_date TEXT NOT NULL DEFAULT '',
      state_json TEXT NOT NULL DEFAULT '{}',
      updated_at INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Nhánh 04: Cây Nâng Cấp Tài Nguyên (5 trụ cột Lv.1 -> Lv.5)
    CREATE TABLE IF NOT EXISTS room_upgrades (
      room_code TEXT NOT NULL,
      upgrade_id TEXT NOT NULL,
      level INTEGER NOT NULL DEFAULT 1,
      updated_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, upgrade_id),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );

    -- Chế độ Co-op 2 Người "Hành Trình Hĩm Xí" (lấy cảm hứng BOKURA: planet)
    CREATE TABLE IF NOT EXISTS coop_progress (
      room_code TEXT NOT NULL,
      chapter_id INTEGER NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      best_stars INTEGER NOT NULL DEFAULT 0,
      secret_male_done INTEGER NOT NULL DEFAULT 0,
      secret_female_done INTEGER NOT NULL DEFAULT 0,
      last_reward_date TEXT NOT NULL DEFAULT '',
      completions INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (room_code, chapter_id),
      FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
    );
  `);

  // Safe migrations cho DB đã tạo từ các giai đoạn trước
  const migrations = [
    `ALTER TABLE players ADD COLUMN outfit_json TEXT NOT NULL DEFAULT '{}'`,
    `ALTER TABLE players ADD COLUMN injured INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE players ADD COLUMN daily_completed_jobs_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE players ADD COLUMN daily_rest_count INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE players ADD COLUMN energy_updated_at INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE rooms ADD COLUMN main_shop_model TEXT`,
    `ALTER TABLE rooms ADD COLUMN farm_plot_count INTEGER NOT NULL DEFAULT 6`,
    `ALTER TABLE rooms ADD COLUMN room_styles_json TEXT NOT NULL DEFAULT '{}'`,
    `ALTER TABLE rooms ADD COLUMN couple_xp INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE rooms ADD COLUMN couple_level INTEGER NOT NULL DEFAULT 1`,
    `ALTER TABLE rooms ADD COLUMN claimed_level_rewards_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE pets ADD COLUMN accessory TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE furniture_placements ADD COLUMN scale REAL NOT NULL DEFAULT 1`,
    `ALTER TABLE furniture_placements ADD COLUMN flip_x INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE furniture_placements ADD COLUMN skin_id TEXT NOT NULL DEFAULT 'default'`,
    `ALTER TABLE furniture_placements ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE shop_inventory ADD COLUMN freshness REAL NOT NULL DEFAULT 100`,
    `ALTER TABLE shop_inventory ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE pets ADD COLUMN social_bond REAL NOT NULL DEFAULT 100`,
    `ALTER TABLE pets ADD COLUMN health_status TEXT NOT NULL DEFAULT 'healthy'`,
    `ALTER TABLE pets ADD COLUMN sick_count INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE pets ADD COLUMN play_invite_by TEXT`,
    `ALTER TABLE pets ADD COLUMN play_invite_expires_at INTEGER NOT NULL DEFAULT 0`,
  ];
  for (const sql of migrations) {
    try {
      db.exec(sql);
    } catch {
      // Column đã tồn tại
    }
  }

  // Migration an toàn v3 -> v4: Mở rộng CHECK constraint bảng pets để thêm Mèo Sâu ('sau') & Mèo Tẹt ('tet')
  // Giữ nguyên 100% dữ liệu Hĩm & Xí cũ trong transaction!
  try {
    const petsMeta = db
      .prepare(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'pets'`)
      .get() as { sql?: string } | undefined;
    if (petsMeta?.sql && !petsMeta.sql.includes("'sau'")) {
      db.exec(`
        PRAGMA foreign_keys = OFF;
        BEGIN TRANSACTION;
        CREATE TABLE pets_v4 (
          room_code TEXT NOT NULL,
          pet_id TEXT NOT NULL CHECK(pet_id IN ('him', 'xi', 'sau', 'tet')),
          name TEXT NOT NULL,
          breed TEXT NOT NULL,
          hunger REAL NOT NULL DEFAULT 85,
          fun REAL NOT NULL DEFAULT 85,
          hygiene REAL NOT NULL DEFAULT 85,
          social_bond REAL NOT NULL DEFAULT 100,
          health_status TEXT NOT NULL DEFAULT 'healthy',
          sick_count INTEGER NOT NULL DEFAULT 0,
          play_invite_by TEXT,
          play_invite_expires_at INTEGER NOT NULL DEFAULT 0,
          accessory TEXT NOT NULL DEFAULT '',
          pos_x REAL NOT NULL DEFAULT 40,
          pos_y REAL NOT NULL DEFAULT 75,
          facing TEXT NOT NULL DEFAULT 'right',
          action TEXT NOT NULL DEFAULT 'idle',
          last_updated_at INTEGER NOT NULL,
          PRIMARY KEY (room_code, pet_id),
          FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
        );
        INSERT INTO pets_v4 (
          room_code, pet_id, name, breed, hunger, fun, hygiene,
          social_bond, health_status, sick_count, play_invite_by, play_invite_expires_at,
          accessory, pos_x, pos_y, facing, action, last_updated_at
        )
        SELECT
          room_code, pet_id, name, breed, hunger, fun, hygiene,
          social_bond, health_status, sick_count, play_invite_by, play_invite_expires_at,
          COALESCE(accessory, ''), pos_x, pos_y, facing, action, last_updated_at
        FROM pets;
        DROP TABLE pets;
        ALTER TABLE pets_v4 RENAME TO pets;
        COMMIT;
        PRAGMA foreign_keys = ON;
      `);
      console.log('✅ Đã nâng cấp bảng pets lên v4 (hỗ trợ Hĩm, Xí, Sâu, Tẹt) — giữ nguyên 100% dữ liệu cũ!');
    }
  } catch (err) {
    try {
      db.exec('ROLLBACK; PRAGMA foreign_keys = ON;');
    } catch {
      // ignore
    }
    console.error('⚠️ Lỗi migration bảng pets v4:', err);
  }

  // Ghi nhận phiên bản schema hiện tại (không bao giờ hạ cấp version)
  const prevVersion = getLocalSchemaVersion();
  if (prevVersion < CURRENT_SCHEMA_VERSION) {
    setLocalSchemaVersion(CURRENT_SCHEMA_VERSION);
  } else if (prevVersion === 1 && !db.prepare(`SELECT 1 FROM schema_meta WHERE key = 'schema_version'`).get()) {
    setLocalSchemaVersion(CURRENT_SCHEMA_VERSION);
  }
}
