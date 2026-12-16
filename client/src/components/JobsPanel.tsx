import React, { useEffect, useState } from 'react';
import { AlertTriangle, Coffee, Sparkles, Stethoscope, Trophy, XCircle, Zap } from 'lucide-react';
import type {
  ActiveJobStartResponse,
  CharacterRole,
  JobCompleteResponse,
  RoomState,
} from '../../../shared/types';
import { JOBS_CATALOG } from '../data/jobs';
import { MINI_GAME_REGISTRY, type MiniGameResult } from '../minigames/registry';
import { sound } from '../services/sound';
import { triggerCoinJuice } from './JuiceEffects';

interface JobsPanelProps {
  room: RoomState;
  myRole: CharacterRole;
  onStartJob: (
    jobId: string,
    isMystery: boolean,
    fastMode: boolean
  ) => Promise<ActiveJobStartResponse>;
  onCompleteJob: (
    sessionId: string,
    score: number,
    hitRate?: number
  ) => Promise<JobCompleteResponse>;
  onRest: () => void;
  onHealInjury: (payFrom: 'wallet' | 'shared') => void;
}

export const JobsPanel: React.FC<JobsPanelProps> = ({
  room,
  myRole,
  onStartJob,
  onCompleteJob,
  onRest,
  onHealInjury,
}) => {
  const [fastMode, setFastMode] = useState(true); // Mặc định 45s để test tiện; có thể bật 3 phút (180s) ngay
  const [activeSession, setActiveSession] = useState<ActiveJobStartResponse | null>(null);
  const [resultModal, setResultModal] = useState<
    (JobCompleteResponse & { score: number; kpiTarget: number }) | null
  >(null);

  const me = room.players[myRole];
  const restLeft = Math.max(0, 2 - (me.dailyRestCount || 0));
  const mysAvailable = Math.max(
    0,
    Math.min(2, me.mysteryJobsUnlocked) - me.dailyMysteryJobsDone
  );

  // Đồng hồ đếm ngược 1 phút hồi +1⚡ hiển thị trực tiếp
  const [regenSecLeft, setRegenSecLeft] = useState(0);
  useEffect(() => {
    const calc = () => {
      if (me.energy >= me.maxEnergy || !me.nextEnergyAt) return 0;
      return Math.max(0, Math.ceil((me.nextEnergyAt - Date.now()) / 1000));
    };
    setRegenSecLeft(calc());
    const t = window.setInterval(() => setRegenSecLeft(calc()), 1000);
    return () => window.clearInterval(t);
  }, [me.energy, me.maxEnergy, me.nextEnergyAt]);

  const myJobs = JOBS_CATALOG.filter((j) => j.role === myRole || j.role === 'both');
  const partnerJobs = JOBS_CATALOG.filter((j) => j.role !== myRole && j.role !== 'both');

  // Tự chuyển nhạc nền sôi động khi đang trong màn Mini-Game
  useEffect(() => {
    sound.setBgmTheme(activeSession ? 'minigame' : 'home');
    return () => {
      sound.setBgmTheme('home');
    };
  }, [activeSession]);

  const handleStart = async (jobId: string, isMystery: boolean) => {
    const res = await onStartJob(jobId, isMystery, fastMode);
    if (res.ok && res.sessionId) {
      sound.playPop();
      setActiveSession(res);
    } else {
      sound.playAlert();
    }
  };

  const handleStartPractice = (jobId: string) => {
    sound.playPop();
    const def = JOBS_CATALOG.find((j) => j.id === jobId);
    setActiveSession({
      ok: true,
      sessionId: `practice-${Date.now()}`,
      jobId,
      isMystery: false,
      isPractice: true,
      multiplier: 1,
      kpiTarget: fastMode ? 6 : def?.kpiTarget || 15,
      durationSeconds: fastMode ? 45 : 180,
      baseSalary: 0,
    });
  };

  const handleFinishGame = async (mgResult: MiniGameResult) => {
    if (!activeSession?.sessionId) return;
    const sid = activeSession.sessionId;
    const target = activeSession.kpiTarget || mgResult.kpiTarget;
    const isPractice = Boolean(activeSession.isPractice);
    setActiveSession(null);

    if (isPractice) {
      const ok = mgResult.score >= target;
      if (ok) sound.playWin();
      else sound.playFail();
      setResultModal({
        ok: true,
        kpiReached: ok,
        earned: 0,
        tip: 0,
        penalty: 0,
        message: 'Chế độ Luyện Tay giải trí (0đ lương, 0⚡, không bị phạt)!',
        score: mgResult.score,
        kpiTarget: target,
      });
      return;
    }

    const serverRes = await onCompleteJob(sid, mgResult.score, mgResult.hitRate);
    if (serverRes.kpiReached) {
      sound.playWin();
      triggerCoinJuice(`🏆 ĐẠT KPI! +${Math.round(((serverRes.earned || 0) + (serverRes.tip || 0)) / 1000)}k`, true);
    } else {
      sound.playFail();
    }
    setResultModal({
      ...serverRes,
      score: mgResult.score,
      kpiTarget: target,
    });
  };

  // Đang trong màn chơi Mini-Game
  if (activeSession?.jobId && MINI_GAME_REGISTRY[activeSession.jobId]) {
    const { Component } = MINI_GAME_REGISTRY[activeSession.jobId];
    return (
      <Component
        jobId={activeSession.jobId}
        durationSeconds={activeSession.durationSeconds || 45}
        kpiTarget={activeSession.kpiTarget || 8}
        multiplier={activeSession.multiplier || 1}
        onComplete={handleFinishGame}
        onAbort={() => {
          if (activeSession.sessionId && !activeSession.isPractice) {
            onCompleteJob(activeSession.sessionId, 0);
          }
          setActiveSession(null);
        }}
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#f8efe2] relative">
      {/* Thẻ tổng quan lượt làm việc hôm nay */}
      <div className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-[#5c4538]">
              💼 Ca Làm Hôm Nay ({myRole === 'male' ? 'Nam' : 'Nữ'})
            </h3>
            <p className="text-[11px] font-bold text-[#8a6f5e]">
              Đạt KPI nhận lương • Không hoàn thành bị <b>phạt 2× lương</b> (va chạm &gt;35% sẽ bị thương!)
            </p>
          </div>
          <button
            type="button"
            disabled={restLeft <= 0}
            onClick={onRest}
            className="px-2.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-900 text-[11px] font-black flex items-center gap-1 shrink-0 disabled:opacity-45 active:scale-95 transition"
          >
            <Coffee className="w-3.5 h-3.5" /> +25⚡ ({restLeft}/2)
          </button>
        </div>

        {/* Cảnh báo Bị Thương -> cần đi Bác Sĩ */}
        {me.injured && (
          <div className="p-3 rounded-2xl bg-red-50 border-2 border-red-300 space-y-2">
            <div className="flex items-start gap-2 text-xs font-bold text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>
                <b>Bạn đang bị thương!</b> Cần đi Bác Sĩ chữa trị (
                {me.injuryHealCost.toLocaleString('vi-VN')}đ) mới có thể tiếp tục đi làm.
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onHealInjury('wallet')}
                className="py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-[11px] font-black flex items-center justify-center gap-1 active:scale-95"
              >
                <Stethoscope className="w-3.5 h-3.5" /> Trả Ví riêng
              </button>
              <button
                type="button"
                onClick={() => onHealInjury('shared')}
                className="py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black flex items-center justify-center gap-1 active:scale-95"
              >
                <Stethoscope className="w-3.5 h-3.5" /> Trả Quỹ chung
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 text-xs font-black">
          <div className="p-2 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900">
            <div className="text-[10px] font-bold text-sky-700">⚡ Năng Lượng (1 phút/+1⚡)</div>
            <div>
              {me.energy}/{me.maxEnergy}⚡{' '}
              {me.energy < me.maxEnergy && regenSecLeft > 0 && (
                <span className="text-[10px] text-sky-600">(+1 sau {regenSecLeft}s)</span>
              )}
            </div>
          </div>
          <div className="p-2 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900">
            <div className="text-[10px] font-bold text-purple-700 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Job Bí Ẩn (x2–x5)
            </div>
            <div>Sẵn sàng: {mysAvailable} lượt</div>
          </div>
        </div>

        {/* Chọn thời lượng ca làm: 3 phút chuẩn hoặc 45s test nhanh */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#f3e6d6] p-1 rounded-xl text-[11px] font-black">
          <button
            type="button"
            onClick={() => setFastMode(false)}
            className={`py-1.5 rounded-lg transition ${
              !fastMode ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
            }`}
          >
            ⏱️ Ca Chuẩn (3 Phút)
          </button>
          <button
            type="button"
            onClick={() => setFastMode(true)}
            className={`py-1.5 rounded-lg transition ${
              fastMode ? 'bg-white text-[#5c4538] shadow-xs' : 'text-[#8a6f5e]'
            }`}
          >
            ⚡ Ca Nhanh (45 Giây)
          </button>
        </div>
      </div>

      {/* Danh sách công việc của nhân vật hiện tại */}
      <div className="space-y-2.5">
        <div className="text-xs font-black text-[#6b5244] px-1">
          Công việc chuyên môn của bạn
        </div>
        {myJobs.map((job) => (
          <div
            key={job.id}
            className="bg-[#fffaf2] rounded-3xl p-3.5 border-2 border-[#e4cfba] space-y-2.5 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <div className="text-3xl w-12 h-12 rounded-2xl bg-[#f5e7d5] flex items-center justify-center shrink-0">
                {job.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-black text-[#5c4538]">{job.title}</div>
                <p className="text-[11px] font-semibold text-[#856b5c] leading-snug">
                  {job.description}
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px] font-extrabold">
                  <span className="text-emerald-700">
                    💰 {job.baseSalary.toLocaleString('vi-VN')}đ
                  </span>
                  <span className="text-sky-700 flex items-center gap-0.5">
                    <Zap className="w-3 h-3" /> -{job.energyCost}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={me.energy < job.energyCost || me.injured}
                onClick={() => handleStart(job.id, false)}
                className="py-2 rounded-xl bg-[#75a872] hover:bg-[#629660] text-white text-[11px] font-black disabled:bg-stone-300 disabled:text-stone-500 active:scale-95 transition"
              >
                Vào Ca (-{job.energyCost}⚡)
              </button>
              <button
                type="button"
                disabled={mysAvailable <= 0 || me.energy < job.energyCost || me.injured}
                onClick={() => handleStart(job.id, true)}
                className="py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[11px] font-black disabled:from-stone-300 disabled:to-stone-300 disabled:text-stone-500 active:scale-95 transition"
              >
                ✨ Bí Ẩn
              </button>
              <button
                type="button"
                onClick={() => handleStartPractice(job.id)}
                className="py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-[11px] font-black active:scale-95 transition"
                title="Chơi giải trí không giới hạn (0đ, 0 năng lượng)"
              >
                🎮 Luyện Tay
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Công việc của người thương (tham khảo) */}
      <div className="space-y-1.5 opacity-80">
        <div className="text-[11px] font-black text-[#8a6f5e] px-1">
          Công việc riêng của {myRole === 'male' ? 'Nhân vật Nữ' : 'Nhân vật Nam'}
        </div>
        {partnerJobs.map((job) => (
          <div
            key={job.id}
            className="bg-[#f4e8d8] rounded-2xl p-2.5 border border-[#e4cfba] flex items-center gap-2.5"
          >
            <span className="text-2xl">{job.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black text-[#6b5244]">{job.title}</div>
              <div className="text-[10px] font-bold text-[#8a6f5e] truncate">{job.description}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Kết Quả KPI */}
      {resultModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#fffaf2] rounded-3xl border-2 border-[#e0cbb4] p-5 text-center space-y-3 shadow-2xl">
            <div className="flex justify-center">
              {resultModal.kpiReached ? (
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Trophy className="w-9 h-9 text-emerald-600" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-9 h-9 text-red-500" />
                </div>
              )}
            </div>

            <h4 className="text-lg font-black text-[#5c4538]">
              {resultModal.kpiReached ? '🎉 Hoàn Thành KPI!' : '😢 Chưa Đạt KPI!'}
            </h4>

            <div className="text-xs font-bold text-[#7a6254]">
              Kết quả: <b>{resultModal.score} / {resultModal.kpiTarget}</b> KPI
              {resultModal.multiplier && resultModal.multiplier > 1 && (
                <span className="ml-1.5 px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-black">
                  Bí Ẩn x{resultModal.multiplier}
                </span>
              )}
            </div>

            <div
              className={`p-3 rounded-2xl font-black text-sm ${
                resultModal.kpiReached
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}
            >
              {resultModal.kpiReached
                ? `+${((resultModal.earned || 0) + (resultModal.tip || 0)).toLocaleString('vi-VN')}đ vào Ví riêng!`
                : `Phạt 2× lương: -${(resultModal.penalty || 0).toLocaleString('vi-VN')}đ${
                    resultModal.injured ? ' • 🏥 BỊ THƯƠNG (cần đi Bác Sĩ!)' : ''
                  }`}
            </div>

            <button
              type="button"
              onClick={() => setResultModal(null)}
              className="w-full py-2.5 rounded-2xl bg-[#75a872] text-white font-black text-sm active:scale-95 transition"
            >
              Tiếp Tục
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
