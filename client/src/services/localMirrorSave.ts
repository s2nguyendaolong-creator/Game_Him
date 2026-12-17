const MIRROR_STORAGE_KEY = 'nha_cua_him_xi_mirror_v1';

export interface LocalMirrorPayload {
  snapshot: Record<string, unknown>;
  progressScore: number;
  savedAt: number;
}

export interface SaveHealthInfo {
  cloudEnabled: boolean;
  cloudVerified: boolean;
  cloudError: string | null;
  hasLocalMirror: boolean;
  localMirrorSavedAt: number;
  schemaVersion: number;
}

let mirrorTimer: number | null = null;
let autoRecoverInFlight = false;
let autoRecoveredThisSession = false;

export function readLocalMirror(): LocalMirrorPayload | null {
  try {
    const raw = localStorage.getItem(MIRROR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalMirrorPayload>;
    if (!parsed?.snapshot || typeof parsed.progressScore !== 'number') return null;
    return {
      snapshot: parsed.snapshot,
      progressScore: parsed.progressScore,
      savedAt: Number(parsed.savedAt || 0),
    };
  } catch {
    return null;
  }
}

function writeLocalMirror(payload: LocalMirrorPayload): void {
  try {
    localStorage.setItem(MIRROR_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt đầy / chế độ ẩn danh
  }
}

/**
 * Kiểm tra trạng thái Server & Tự động Khôi Phục (Self-Healing) nếu Render vừa update xóa trắng ổ cứng!
 * - Nếu Server đang là phòng mới tinh (isFreshDefault = true) mà điện thoại đang giữ bản lưu có tiến độ:
 *   -> Tự động gửi POST /api/backup/import để khôi phục 100% tài nguyên lên Server & đồng bộ cả 2 máy!
 * - Ngược lại, nếu Server có dữ liệu thật -> cập nhật bản lưu gương mới nhất xuống điện thoại.
 */
export async function syncAndAutoRecoverMirror(options?: {
  onStatus?: (info: SaveHealthInfo) => void;
  onRecovered?: (message: string) => void;
}): Promise<SaveHealthInfo | null> {
  try {
    const res = await fetch('/api/backup/snapshot');
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      snapshot?: Record<string, unknown>;
      progressScore?: number;
      isFreshDefault?: boolean;
      cloudStatus?: {
        enabled?: boolean;
        verified?: boolean;
        error?: string | null;
        schemaVersion?: number;
      };
    };
    if (!data?.ok || !data.snapshot) return null;

    const serverScore = Number(data.progressScore || 0);
    const isFreshDefault = Boolean(data.isFreshDefault);
    let localMirror = readLocalMirror();

    // TRƯỜNG HỢP 1: Server vừa bị Render redeploy xóa trắng -> TỰ KHÔI PHỤC TỪ ĐIỆN THOẠI!
    if (
      (isFreshDefault || serverScore === 0) &&
      localMirror &&
      localMirror.progressScore > 0 &&
      !autoRecoverInFlight &&
      !autoRecoveredThisSession
    ) {
      autoRecoverInFlight = true;
      try {
        const importRes = await fetch('/api/backup/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localMirror.snapshot),
        });
        const importData = (await importRes.json()) as { ok?: boolean };
        if (importRes.ok && importData?.ok) {
          autoRecoveredThisSession = true;
          options?.onRecovered?.(
            '🔄 Phát hiện bản cập nhật mới — Đã tự động khôi phục 100% tài nguyên của bạn!'
          );
        }
      } finally {
        autoRecoverInFlight = false;
      }
    } else if (!isFreshDefault && serverScore > 0) {
      // TRƯỜNG HỢP 2: Server có dữ liệu thật -> lưu gương an toàn xuống điện thoại (không ghi đè bằng bản yếu hơn nhiều)
      if (!localMirror || serverScore >= localMirror.progressScore * 0.5) {
        localMirror = {
          snapshot: data.snapshot,
          progressScore: serverScore,
          savedAt: Date.now(),
        };
        writeLocalMirror(localMirror);
      }
    }

    const health: SaveHealthInfo = {
      cloudEnabled: Boolean(data.cloudStatus?.enabled),
      cloudVerified: Boolean(data.cloudStatus?.verified),
      cloudError: data.cloudStatus?.error || null,
      hasLocalMirror: Boolean(localMirror && localMirror.progressScore > 0),
      localMirrorSavedAt: localMirror?.savedAt || 0,
      schemaVersion: Number(data.cloudStatus?.schemaVersion || 3),
    };
    options?.onStatus?.(health);
    return health;
  } catch {
    return null;
  }
}

/**
 * Tự động lưu gương bản mới nhất vào điện thoại (gom trong 6 giây để nhẹ máy).
 */
export function scheduleLocalMirrorBackup(onStatus?: (info: SaveHealthInfo) => void): void {
  if (mirrorTimer !== null) {
    window.clearTimeout(mirrorTimer);
  }
  mirrorTimer = window.setTimeout(() => {
    mirrorTimer = null;
    void syncAndAutoRecoverMirror({ onStatus });
  }, 6000);
}
