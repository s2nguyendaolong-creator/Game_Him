export type TimeOfDay = 'morning' | 'sunset' | 'night';
export type TimeOfDayMode = 'auto' | TimeOfDay;

const STORAGE_KEY = 'himxi_time_mode_v1';

export function getRealTimeOfDay(date: Date = new Date()): TimeOfDay {
  const h = date.getHours();
  if (h >= 6 && h < 16) return 'morning';
  if (h >= 16 && h < 19) return 'sunset';
  return 'night';
}

export function resolveTimeOfDay(mode: TimeOfDayMode): TimeOfDay {
  return mode === 'auto' ? getRealTimeOfDay() : mode;
}

export function loadTimeOfDayMode(): TimeOfDayMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'auto' || raw === 'morning' || raw === 'sunset' || raw === 'night') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'auto';
}

export function saveTimeOfDayMode(mode: TimeOfDayMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // ignore
  }
}

export function nextTimeOfDayMode(current: TimeOfDayMode): TimeOfDayMode {
  const order: TimeOfDayMode[] = ['auto', 'morning', 'sunset', 'night'];
  return order[(order.indexOf(current) + 1) % order.length];
}

export function getTimeOfDayLabel(mode: TimeOfDayMode, resolved: TimeOfDay): { emoji: string; label: string } {
  if (mode === 'auto') {
    const map: Record<TimeOfDay, { emoji: string; label: string }> = {
      morning: { emoji: '☀️', label: 'Sáng' },
      sunset: { emoji: '🌇', label: 'Chiều' },
      night: { emoji: '🌙', label: 'Tối' },
    };
    return map[resolved];
  }
  if (mode === 'morning') return { emoji: '☀️', label: 'Sáng' };
  if (mode === 'sunset') return { emoji: '🌇', label: 'Chiều' };
  return { emoji: '🌙', label: 'Tối' };
}
