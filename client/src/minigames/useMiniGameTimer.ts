import { useEffect, useRef, useState } from 'react';

/**
 * Bộ đếm ngược độc lập cho Mini-Game:
 * - Không bao giờ bị reset khi RoomState đồng bộ realtime từ Server (4.5s / 15s)
 * - Chắc chắn gọi onTimeUp đúng 1 lần khi hết giờ (0s)
 */
export function useMiniGameTimer(durationSeconds: number, onTimeUp: () => void): number {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const onTimeUpRef = useRef(onTimeUp);
  const firedRef = useRef(false);
  onTimeUpRef.current = onTimeUp;

  useEffect(() => {
    const endAt = Date.now() + durationSeconds * 1000;
    firedRef.current = false;
    setTimeLeft(durationSeconds);

    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        if (!firedRef.current) {
          firedRef.current = true;
          onTimeUpRef.current();
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [durationSeconds]);

  return timeLeft;
}
