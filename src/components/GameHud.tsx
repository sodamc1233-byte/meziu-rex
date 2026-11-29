import { useRef } from 'react';
import { BookOpen, Feather, Pause, RotateCcw, Swords, Volume2, VolumeX } from 'lucide-react';
import type { HudSnapshot, ItemId } from '../game/types';
import { BOSS_PHASE2_HP_THRESHOLD, ITEM_METADATA } from '../game/rules';
import { NekameLogo } from './NekameLogo';

interface GameHudProps {
  hud: HudSnapshot;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onInspectSlot: (idx: number) => void;
  onDropSlot: (idx: number) => void;
  onOpenBook: () => void;
  onThrowSword: () => void;
  onDirection: (dir: 'left' | 'right' | 'up' | 'down', active: boolean) => void;
  onJump: (pressed: boolean) => void;
  onPunch: () => void;
  onKick: () => void;
}

function ItemSvg({ id }: { id: ItemId }) {
  if (id === 'key') {
    return (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
        <circle cx="10.5" cy="11.5" r="5.5" fill="#9ca3af" stroke="#181d16" strokeWidth="2" />
        <circle cx="10.5" cy="11.5" r="2" fill="#2a3127" />
        <path d="M14.5 15.5L25 26M21 22L24.5 18.5M23.5 24.5L27 21" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'book') {
    return (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
        <path d="M6 7.5C6 6.1 7.1 5 8.5 5H24.5V24.5H8.5C7.1 24.5 6 23.4 6 22V7.5Z" fill="#7c2d12" stroke="#181d16" strokeWidth="2" />
        <path d="M8.5 22.5H24.5V26.5H8.5C7.1 26.5 6 25.4 6 24V22" fill="#ead9b0" stroke="#181d16" strokeWidth="1.8" />
        <rect x="11" y="9" width="9" height="6" rx="1" fill="#e5c158" stroke="#181d16" strokeWidth="1.2" />
      </svg>
    );
  }
  if (id === 'sword') {
    return (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
        <path
          d="M23.5 5.5L26.5 8.5L14.5 20.5L11.5 17.5L23.5 5.5Z"
          fill="#dfd4b4"
          stroke="#181d16"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M9.5 15.5L16.5 22.5" stroke="#6d4f33" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M7.5 24.5L11.5 20.5" stroke="#8b6944" strokeWidth="3" strokeLinecap="round" />
        <circle cx="6.5" cy="25.5" r="1.7" fill="#e5dec9" stroke="#181d16" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
      <path
        d="M16 4C11.6 4 8 7.5 8 11.8C8 14.5 9.4 16.8 11.4 18.2C12.2 18.8 12.6 19.7 12.7 20.7H19.3C19.4 19.7 19.8 18.8 20.6 18.2C22.6 16.8 24 14.5 24 11.8C24 7.5 20.4 4 16 4Z"
        fill="#fef08a"
        stroke="#181d16"
        strokeWidth="2"
      />
      <rect x="12.5" y="21" width="7" height="5" rx="1.5" fill="#94a3b8" stroke="#181d16" strokeWidth="1.5" />
      <path d="M14 13.5L16 10.5L18 13.5" stroke="#ca8a04" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function GameHud({
  hud,
  onToggleMute,
  onPause,
  onRestart,
  onInspectSlot,
  onDropSlot,
  onOpenBook,
  onThrowSword,
  onDirection,
  onJump,
  onPunch,
  onKick,
}: GameHudProps) {
  const lastTapRef = useRef<{ slot: number; time: number }>({ slot: -1, time: 0 });

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = Math.floor(sec % 60);
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSlotClick = (slotIdx: number, hasItem: boolean) => {
    if (!hasItem) {
      onInspectSlot(slotIdx);
      return;
    }
    const now = Date.now();
    if (lastTapRef.current.slot === slotIdx && now - lastTapRef.current.time < 420) {
      lastTapRef.current = { slot: -1, time: 0 };
      onDropSlot(slotIdx);
    } else {
      lastTapRef.current = { slot: slotIdx, time: now };
      onInspectSlot(slotIdx);
    }
  };

  const boss = hud.boss;
  const showBossBar = hud.level === 2 && boss && boss.phase !== 'defeated';
  const controlsLocked = hud.bossIntroActive || hud.bossDefeatActive;
  const bossPct = boss ? Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)) : 0;
  const phase2ThresholdPct = (BOSS_PHASE2_HP_THRESHOLD / (boss?.maxHp || 30)) * 100;
  const playerHpPct = Math.max(0, Math.min(100, (hud.playerHp / hud.playerMaxHp) * 100));

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Top Perimeter Stack */}
      <div className="flex flex-col gap-2">
        {/* Top Row: Backpack + Steps + Level 2 HP + Publisher & Utilities */}
        <div className="flex items-start justify-between gap-2 sm:gap-3 flex-wrap">
          {/* Top-Left: Backpack + 2-Slot Inventory (Double-tap drops) + Steps + Level 2 10-HP Bar */}
          <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto flex-wrap">
            <div
              className="flex items-center gap-2 bg-[#232920]/92 border-2 border-[#6a634f] rounded-xl px-2.5 py-2 shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
              aria-label={`Túi đồ ${hud.inventory.length}/2 ô — ấn 2 lần để thả`}
              title="Ấn 1 lần để xem, ấn 2 lần (hoặc Q) để thả đồ xuống đất"
            >
              <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" fill="none" aria-hidden="true">
                <path d="M13 8C13 5.5 23 5.5 23 8" stroke="#181d16" strokeWidth="3" strokeLinecap="round" />
                <rect x="7" y="9" width="22" height="22" rx="6" fill="#5e5540" stroke="#181d16" strokeWidth="2.2" />
                <path d="M7 16H29" stroke="#181d16" strokeWidth="2" />
                <rect x="11" y="20" width="14" height="8" rx="2.5" fill="#463f30" stroke="#181d16" strokeWidth="1.8" />
                <rect x="16" y="14" width="4" height="4" rx="1" fill="#c9b478" stroke="#181d16" strokeWidth="1.2" />
              </svg>

              <div className="flex items-center gap-1.5">
                {[0, 1].map((slotIdx) => {
                  const item = hud.inventory[slotIdx];
                  const isSelected = hud.selectedSlot === slotIdx && !!item;
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      tabIndex={-1}
                      data-testid={`inv-slot-${slotIdx}`}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleSlotClick(slotIdx, Boolean(item));
                      }}
                      aria-label={
                        item
                          ? `Ô ${slotIdx + 1}: ${ITEM_METADATA[item].label} (ấn 2 lần để thả)`
                          : `Ô túi đồ ${slotIdx + 1} trống`
                      }
                      className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-colors ${
                        item
                          ? isSelected
                            ? 'bg-[#46523d] border-[#fde047] shadow-[0_0_0_1px_#fde047]'
                            : 'bg-[#353d30] border-[#c9b478] hover:bg-[#424d3b]'
                          : 'bg-[#1a1f18] border-[#4b5144]'
                      }`}
                    >
                      {item ? (
                        <ItemSvg id={item} />
                      ) : (
                        <span className="text-[10px] text-[#5c6354] font-mono-tabular">{slotIdx + 1}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {hud.hasBook && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-read-book-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenBook();
                  }}
                  aria-label="Đọc cuốn sách cổ [E]"
                  className="h-10 px-2.5 rounded-lg bg-[#5b3d1e] hover:bg-[#734e26] border border-[#e5c158] text-[#fef08a] text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đọc</span>
                </button>
              )}

              {hud.selectedSlot !== null && hud.inventory[hud.selectedSlot] && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-drop-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onDropSlot(hud.selectedSlot!);
                  }}
                  aria-label="Thả vật phẩm đang chọn [Q]"
                  className="h-10 px-2.5 rounded-lg bg-[#353d30] hover:bg-[#485341] border border-[#8c7e62] text-[#f3eccd] text-xs font-bold transition-colors"
                >
                  Thả
                </button>
              )}
            </div>

            {/* Level & Step Plaque */}
            <div className="flex items-center gap-3 sm:gap-4 bg-[#232920]/90 border-2 border-[#5b6251] rounded-xl px-3 py-2 shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider text-[#e5c158] font-bold">
                  Màn {hud.level}
                </span>
                <span
                  data-testid="hud-steps"
                  className="font-mono-tabular text-sm sm:text-base font-bold text-[#eef1e6] leading-tight"
                >
                  {hud.steps} / {hud.maxSteps} bước
                </span>
              </div>
              <div className="w-px h-7 bg-[#4c5444]" aria-hidden="true" />
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] uppercase tracking-wider text-[#a5af97] font-semibold">Thời gian</span>
                <span className="font-mono-tabular text-sm sm:text-base font-bold text-[#e5c158] leading-tight">
                  {formatTime(hud.elapsedSec)}
                </span>
              </div>
            </div>

            {/* Level 2 Visible Player Health Bar (10 HP) — strictly hidden in Level 1 */}
            {hud.level === 2 && (
              <div
                data-testid="player-hp-bar"
                className="flex flex-col gap-1 bg-[#232920]/92 border-2 border-[#6b7b59] rounded-xl px-3 py-1.5 min-w-[148px] shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-[#c8d4b7] uppercase tracking-wider">Máu Rex</span>
                  <span className="font-mono-tabular text-[#fde047]" data-testid="player-hp-text">
                    {hud.playerHp} / {hud.playerMaxHp}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-md bg-[#141813] border border-[#3e4637] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.playerHp <= 4 ? 'bg-[#ef4444]' : 'bg-[#84cc16]'
                    }`}
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Armed Sword Tag */}
            {hud.hasSword && (
              <div className="hidden md:flex items-center gap-1.5 bg-[#2e2a1f]/92 border-2 border-[#c9b478] rounded-xl px-2.5 py-2 text-[#f6e3a1]">
                <Swords className="w-4 h-4 text-[#fde047]" aria-hidden="true" />
                <span className="text-xs font-bold">Kiếm Xương</span>
              </div>
            )}

            {/* Active Wing Buff Countdown */}
            {hud.wingBuffSec > 0 && (
              <div
                role="status"
                className="flex items-center gap-2 bg-[#3c3419]/92 border-2 border-[#e5c158] rounded-xl px-3 py-2 shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
              >
                <Feather className="w-4 h-4 text-[#fde047] shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-[#fde68a] font-semibold">Cánh bay</span>
                  <span className="font-mono-tabular text-sm font-bold text-[#fef08a] leading-tight">
                    {hud.wingBuffSec.toFixed(1)}s
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Top-Right: Publisher Monogram & Utility Controls */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="hidden md:flex items-center bg-[#232920]/88 border-2 border-[#5b6251] rounded-xl px-2.5 py-1.5 shadow">
              <NekameLogo size="sm" showPublisherText={false} />
            </div>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.muted ? 'Bật âm thanh [M]' : 'Tắt âm thanh [M]'}
              title="Âm thanh [M]"
              className="w-10 h-10 rounded-xl bg-[#232920]/92 border-2 border-[#5b6251] text-[#e7eadf] hover:border-[#e5c158] hover:text-[#e5c158] flex items-center justify-center transition-colors"
            >
              {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label="Chơi lại [R]"
              title="Chơi lại [R]"
              className="w-10 h-10 rounded-xl bg-[#232920]/92 border-2 border-[#5b6251] text-[#e7eadf] hover:border-[#e5c158] hover:text-[#e5c158] flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Tạm dừng [P]"
              title="Tạm dừng [P / Esc]"
              className="w-10 h-10 rounded-xl bg-[#232920]/92 border-2 border-[#5b6251] text-[#e7eadf] hover:border-[#e5c158] hover:text-[#e5c158] flex items-center justify-center transition-colors"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Level 2 Boss Health Bar — tucked cleanly at top center */}
        {showBossBar && (
          <div
            data-testid="boss-hp-panel"
            className="mx-auto w-full max-w-md bg-[#1d211b]/92 border-2 border-[#8c3d35] rounded-xl px-3.5 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className={boss.phase === 'cyber' ? 'text-[#38bdf8]' : 'text-[#fca5a5]'}>
                BOSS: {boss.name}{' '}
                {boss.phase === 'cyber'
                  ? '· GIÁP LASER'
                  : boss.phase === 'transforming'
                    ? '· ĐANG BỌC GIÁP...'
                    : ''}
              </span>
              <span className="font-mono-tabular text-[#fef08a]" data-testid="boss-hp-text">
                {boss.hp} / {boss.maxHp}
              </span>
            </div>
            <div className="relative mt-1.5 w-full h-3 rounded-md bg-[#111310] border border-[#4a3a35] overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  boss.phase === 'cyber' ? 'bg-[#0ea5e9]' : 'bg-[#dc2626]'
                }`}
                style={{ width: `${bossPct}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#fde047]"
                style={{ left: `${phase2ThresholdPct}%` }}
                aria-hidden="true"
              />
            </div>
          </div>
        )}
        {/* Level 2 Slow-Motion Boss Defeat Banner */}
        {hud.bossDefeatActive && (
          <div
            data-testid="boss-defeat-banner"
            className="mx-auto bg-[#1b2019]/92 border-2 border-[#e5c158] rounded-xl px-4 py-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.55)] text-xs font-extrabold text-[#fef08a]"
          >
            Giáp Sắt 1.3 gục ngã · Slow Motion ({Math.ceil(hud.bossDefeatRemainingSec)}s)
          </div>
        )}
      </div>

      {/* Bottom Controls + Contextual World Hint */}
      <div className="flex items-end justify-between gap-2">
        {/* Bottom-Left: Tactile Stone/Bronze D-Pad */}
        <div
          className={`relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 transition-opacity ${
            controlsLocked ? 'pointer-events-none opacity-45' : 'pointer-events-auto'
          }`}
          role="group"
          aria-label="Phím điều hướng"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Đi lên"
            onPointerDown={() => onDirection('up', true)}
            onPointerUp={() => onDirection('up', false)}
            onPointerLeave={() => onDirection('up', false)}
            onPointerCancel={() => onDirection('up', false)}
            className="absolute top-0 left-1/3 w-1/3 h-[38%] rounded-t-xl bg-[#544d3e]/90 active:bg-[#756b56] border-2 border-[#231f18] shadow-inner flex items-center justify-center text-[#d9d2bf]"
          >
            <span className="text-xs font-bold">▲</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Đi xuống"
            onPointerDown={() => onDirection('down', true)}
            onPointerUp={() => onDirection('down', false)}
            onPointerLeave={() => onDirection('down', false)}
            onPointerCancel={() => onDirection('down', false)}
            className="absolute bottom-0 left-1/3 w-1/3 h-[38%] rounded-b-xl bg-[#544d3e]/90 active:bg-[#756b56] border-2 border-[#231f18] shadow-inner flex items-center justify-center text-[#d9d2bf]"
          >
            <span className="text-xs font-bold">▼</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Đi sang trái"
            onPointerDown={() => onDirection('left', true)}
            onPointerUp={() => onDirection('left', false)}
            onPointerLeave={() => onDirection('left', false)}
            onPointerCancel={() => onDirection('left', false)}
            className="absolute left-0 top-1/3 w-[38%] h-1/3 rounded-l-xl bg-[#544d3e]/90 active:bg-[#756b56] border-2 border-[#231f18] shadow-inner flex items-center justify-center text-[#d9d2bf]"
          >
            <span className="text-xs font-bold">◀</span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Đi sang phải"
            onPointerDown={() => onDirection('right', true)}
            onPointerUp={() => onDirection('right', false)}
            onPointerLeave={() => onDirection('right', false)}
            onPointerCancel={() => onDirection('right', false)}
            className="absolute right-0 top-1/3 w-[38%] h-1/3 rounded-r-xl bg-[#544d3e]/90 active:bg-[#756b56] border-2 border-[#231f18] shadow-inner flex items-center justify-center text-[#d9d2bf]"
          >
            <span className="text-xs font-bold">▶</span>
          </button>
          <div className="absolute left-1/3 top-1/3 w-1/3 h-1/3 bg-[#464033] border border-[#231f18] pointer-events-none" />
        </div>

        {/* Center Contextual Hint Line */}
        <div className="hidden sm:flex flex-col items-center mb-2">
          {hud.hintPrompt && (
            <div className="bg-[#1b2019]/90 border border-[#c9b478]/50 text-[#f3eccd] text-xs md:text-sm font-medium px-4 py-2 rounded-xl shadow-lg whitespace-nowrap">
              {hud.hintPrompt}
            </div>
          )}
        </div>

        {/* Bottom-Right: Tactile Jump, Throw Sword, Attack/Slash (15s CD), Kick (10s CD) / Tail Whip (15s CD) */}
        <div
          className={`relative w-44 h-36 sm:w-48 sm:h-40 shrink-0 transition-opacity ${
            controlsLocked ? 'pointer-events-none opacity-45' : 'pointer-events-auto'
          }`}
        >
          {/* Throw Sword (when armed) */}
          {hud.hasSword && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-throw-sword-btn"
              aria-label="Ném kiếm (G)"
              onClick={(e) => {
                e.currentTarget.blur();
                onThrowSword();
              }}
              className="absolute left-2 top-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#3f3829]/92 active:scale-95 border-2 border-[#d4b86a] shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center text-[#fde68a]"
            >
              <span className="text-[11px] font-extrabold tracking-tight">G</span>
              <span className="text-[10px] font-bold">Ném</span>
            </button>
          )}

          {/* Jump */}
          <button
            type="button"
            tabIndex={-1}
            aria-label="Nhảy (Space)"
            onPointerDown={() => onJump(true)}
            onPointerUp={() => onJump(false)}
            onPointerLeave={() => onJump(false)}
            onPointerCancel={() => onJump(false)}
            className="absolute right-1 top-0 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-[#4f483a]/92 active:scale-95 border-2 border-[#8c7e62] shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center text-[#eee7d1]"
          >
            <span className="text-sm font-bold leading-none">▲</span>
            <span className="text-[11px] font-bold mt-0.5">Nhảy</span>
          </button>

          {/* Primary Attack / 4-Way Sword Slash (15s cooldown) */}
          {(() => {
            const punchCooling = hud.punchCooldownSec > 0.05;
            const punchRem = Math.ceil(hud.punchCooldownSec);
            return (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-punch-btn"
                aria-label={
                  punchCooling
                    ? `Đang hồi chiêu ${punchRem} giây`
                    : hud.hasSword
                      ? 'Chém kiếm 4 hướng (J)'
                      : 'Đánh (J)'
                }
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPunch();
                }}
                className={`absolute left-2 bottom-1 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-2 shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center transition-all ${
                  punchCooling
                    ? 'bg-[#2a2e26]/90 border-[#585e50] text-[#9ea695] opacity-65 cursor-not-allowed'
                    : hud.hasSword
                      ? 'bg-[#5c4824]/95 border-[#fde047] text-[#fef08a] active:scale-95'
                      : 'bg-[#4f483a]/92 border-[#8c7e62] text-[#eee7d1] active:scale-95'
                }`}
              >
                {punchCooling ? (
                  <>
                    <span className="font-mono-tabular text-sm font-extrabold text-[#fde047]">{punchRem}s</span>
                    <span className="text-[9px] font-bold">Hồi chiêu</span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold tracking-tight">J</span>
                    <span className="text-[11px] font-bold">{hud.hasSword ? 'Chém' : 'Đánh'}</span>
                  </>
                )}
              </button>
            );
          })()}

          {/* Kick (10s) / Tail Whip (15s) */}
          {(() => {
            const kickCooling = !hud.comboWindowActive && hud.kickCooldownSec > 0.05;
            const tailCoolingInWindow = hud.comboWindowActive && hud.tailWhipCooldownSec > 0.05;
            const isCooling = kickCooling || tailCoolingInWindow;
            const remSec = Math.ceil(
              tailCoolingInWindow ? hud.tailWhipCooldownSec : hud.kickCooldownSec
            );
            const tailSubBadge =
              hud.tailWhipCooldownSec > 0.05 && !hud.comboWindowActive
                ? `Đuôi ${Math.ceil(hud.tailWhipCooldownSec)}s`
                : null;

            return (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-kick-btn"
                aria-label={isCooling ? `Đang hồi chiêu ${remSec} giây` : 'Đá / Quất đuôi (K)'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onKick();
                }}
                className={`absolute right-1 bottom-1 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-2 shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center transition-colors ${
                  isCooling
                    ? 'bg-[#2a2e26]/90 border-[#585e50] text-[#9ea695] opacity-65 cursor-not-allowed'
                    : hud.comboWindowActive
                      ? 'bg-[#6e5624] border-[#fde047] text-[#fef08a] active:scale-95'
                      : 'bg-[#4f483a]/92 border-[#8c7e62] text-[#eee7d1] active:scale-95'
                }`}
              >
                {isCooling ? (
                  <>
                    <span className="font-mono-tabular text-sm font-extrabold text-[#fde047]">{remSec}s</span>
                    <span className="text-[9px] font-bold leading-tight">
                      {tailSubBadge ?? 'Hồi chiêu'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold tracking-tight">K×2</span>
                    <span className="text-[10px] font-bold leading-tight">
                      {hud.comboWindowActive ? 'Quất đuôi!' : 'Đá / Đuôi'}
                    </span>
                  </>
                )}
              </button>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
