import { useState } from 'react';
import { BOSS_LORE_QUOTE, LV3_LORE_QUOTE } from '../game/rules';
import type { HudSnapshot } from '../game/types';
import { NekameLogo } from './NekameLogo';
import { AppDownloadModal } from './PWAInstallButton';

interface StatusModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onRespawn: () => void;
  onTitle: () => void;
  onReturnLevel1: () => void;
  onReturnLevel2: () => void;
  onEnterLevel2: () => void;
}

export function StatusModal({
  hud,
  onResume,
  onRestart,
  onRespawn,
  onTitle,
  onReturnLevel1,
  onReturnLevel2,
  onEnterLevel2,
}: StatusModalProps) {
  const [downloadOpen, setDownloadOpen] = useState(false);

  if (hud.state === 'title' || hud.state === 'playing') return null;

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(1).padStart(4, '0');
    return `${String(mins).padStart(2, '0')}:${rem}`;
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#0f140e]/75">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-[#222820] border-2 border-[#7e755c] p-6 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-[#eef1e6]"
      >
        <div className="flex items-center justify-between mb-4">
          <NekameLogo size="sm" showPublisherText />
          <span className="font-mono-tabular text-xs font-semibold text-[#e5c158]">
            LEVEL {hud.level}
          </span>
        </div>

        {hud.state === 'paused' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#f3eccd]">
              Tạm dừng trò chơi
            </h2>
            <p className="mt-1.5 text-sm text-[#b9c2ab]">
              {hud.level === 3
                ? hud.level3Zone === 'branch'
                  ? 'Meziu Rex đang thám hiểm Khu hầm nghiên cứu cổ đại trong thung lũng.'
                  : 'Meziu Rex đang tiến bước qua tàn tích thành phố đổ nát ở Màn 3.'
                : hud.level === 2
                  ? 'Meziu Rex đang đối đầu Boss Giáp Sắt 1.3 ở Màn 2.'
                  : 'Meziu Rex đang nghỉ chân giữa tàn tích.'}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-3 px-5 rounded-xl bg-[#e5c158] hover:bg-[#f0d06e] text-[#181d16] font-display font-extrabold text-base transition-colors"
              >
                Tiếp tục chơi
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 px-5 rounded-xl bg-[#31382d] hover:bg-[#3d4638] border border-[#68715b] text-[#eef1e6] font-semibold text-sm transition-colors"
              >
                Chơi lại Màn {hud.level}
              </button>
              {hud.level === 3 && (
                <button
                  type="button"
                  onClick={() => {
                    onResume();
                    onReturnLevel2();
                  }}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#283127] hover:bg-[#344032] border border-[#68715b] text-[#cde2b8] font-semibold text-sm transition-colors"
                >
                  Quay về Màn 2
                </button>
              )}
              {hud.level === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    onResume();
                    onReturnLevel1();
                  }}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#283127] hover:bg-[#344032] border border-[#68715b] text-[#cde2b8] font-semibold text-sm transition-colors"
                >
                  Quay về Màn 1
                </button>
              )}
              {hud.level === 1 && hud.gateUnlocked && (
                <button
                  type="button"
                  onClick={onEnterLevel2}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#283127] hover:bg-[#344032] border border-[#68715b] text-[#fde68a] font-semibold text-sm transition-colors"
                >
                  Sang Màn 2 (Boss Giáp Sắt 1.3)
                </button>
              )}
              <button
                type="button"
                onClick={() => setDownloadOpen(true)}
                className="w-full py-2.5 px-5 rounded-xl bg-[#272e24] hover:bg-[#333c2f] border border-[#68715b] text-[#e5c158] font-semibold text-sm text-center transition-colors"
              >
                Tải Game / Cài App về ĐT &amp; PC
              </button>
              <button
                type="button"
                onClick={onTitle}
                className="w-full py-2.5 px-5 rounded-xl bg-transparent hover:bg-[#2c3329] text-[#b4bda8] font-semibold text-sm transition-colors"
              >
                Về màn hình chính
              </button>
            </div>
          </>
        )}

        {hud.state === 'gameover' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#fca5a5]">
              {hud.deathReason ?? 'Meziu Rex gục ngã!'}
            </h2>
            <p className="mt-1.5 text-sm text-[#c7cfbb]">
              {hud.level === 2
                ? 'Hết 10 máu trước đòn tấn công của Giáp Sắt 1.3! '
                : hud.deathReason?.includes('khủng long bay')
                  ? 'Meziu Rex đã bị khủng long bay cắn trúng 3 lần! '
                  : 'Meziu Rex đã trượt chân khỏi ván cầu gỗ. '}
              Đang hồi sinh sau{' '}
              <span className="font-mono-tabular font-bold text-[#e5c158]">
                {Math.ceil(hud.respawnCountdown)}s
              </span>
              ...
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#1a2018] border border-[#4a5241] p-3">
                <div className="text-[11px] uppercase tracking-wider text-[#9ba58e]">Thời gian</div>
                <div className="font-mono-tabular text-xl font-bold text-[#eef1e6] mt-0.5">
                  {formatTime(hud.elapsedSec)}
                </div>
              </div>
              <div className="rounded-xl bg-[#1a2018] border border-[#4a5241] p-3">
                <div className="text-[11px] uppercase tracking-wider text-[#9ba58e]">Túi đồ</div>
                <div className="font-mono-tabular text-xl font-bold text-[#e5c158] mt-0.5">
                  {hud.inventory.length} / 2
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={onRespawn}
                className="flex-1 py-3 px-5 rounded-xl bg-[#e5c158] hover:bg-[#f0d06e] text-[#181d16] font-display font-extrabold text-base transition-colors"
              >
                Hồi sinh ngay
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="py-3 px-4 rounded-xl bg-[#31382d] hover:bg-[#3d4638] border border-[#68715b] text-[#eef1e6] font-semibold text-sm transition-colors"
              >
                Chơi lại Màn {hud.level}
              </button>
            </div>
          </>
        )}

        {hud.state === 'victory' && (
          <>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#e5c158]">
              {hud.level === 3
                ? 'Hoàn thành Màn 3!'
                : hud.level === 2
                  ? 'Đánh bại Giáp Sắt 1.3!'
                  : 'Hoàn thành Level 1'}
            </h2>

            {hud.level === 3 ? (
              <div
                data-testid="lore-quote-box"
                className="mt-3 rounded-xl bg-[#171c15] border border-[#6ee7b7]/60 px-4 py-3 text-[#ecfdf5]"
              >
                <div className="text-[11px] uppercase tracking-wider text-[#a7f3d0] font-bold">
                  Chương 3 hoàn tất
                </div>
                <p className="mt-1 font-display text-base font-extrabold text-[#d1fae5]">
                  “{hud.loreQuote ?? LV3_LORE_QUOTE}”
                </p>
              </div>
            ) : hud.level === 2 ? (
              <div
                data-testid="lore-quote-box"
                className="mt-3 rounded-xl bg-[#171c15] border border-[#c9b478]/70 px-4 py-3 text-[#f8ecc2]"
              >
                <div className="text-[11px] uppercase tracking-wider text-[#a5af97] font-bold">
                  Meziu Rex lẩm bẩm
                </div>
                <p className="mt-1 font-display text-lg font-extrabold text-[#fde047]">
                  “{hud.loreQuote ?? BOSS_LORE_QUOTE}”
                </p>
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-[#c9d1be]">
                Cánh cổng cổ đại đã mở! Sẵn sàng bước vào Level 2.
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#1a2018] border border-[#4a5241] p-3">
                <div className="text-[11px] uppercase tracking-wider text-[#9ba58e]">Thời gian</div>
                <div className="font-mono-tabular text-lg font-bold text-[#eef1e6] mt-0.5">
                  {formatTime(hud.elapsedSec)}
                </div>
              </div>
              <div className="rounded-xl bg-[#1a2018] border border-[#4a5241] p-3">
                <div className="text-[11px] uppercase tracking-wider text-[#9ba58e]">Kỷ lục</div>
                <div className="font-mono-tabular text-lg font-bold text-[#e5c158] mt-0.5">
                  {hud.bestTimeSec !== null ? formatTime(hud.bestTimeSec) : formatTime(hud.elapsedSec)}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              {hud.level === 1 ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={onEnterLevel2}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#e5c158] hover:bg-[#f0d06e] text-[#181d16] font-display font-extrabold text-base transition-colors"
                >
                  Vào Level 2
                </button>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={onRestart}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#e5c158] hover:bg-[#f0d06e] text-[#181d16] font-display font-extrabold text-base transition-colors"
                >
                  Chơi lại Màn {hud.level}
                </button>
              )}
              <button
                type="button"
                onClick={onTitle}
                className="py-3 px-4 rounded-xl bg-[#31382d] hover:bg-[#3d4638] border border-[#68715b] text-[#eef1e6] font-semibold text-sm transition-colors"
              >
                Màn hình chính
              </button>
            </div>
          </>
        )}
      </div>

      <AppDownloadModal open={downloadOpen} onClose={() => setDownloadOpen(false)} />
    </div>
  );
}
