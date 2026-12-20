import { useCallback, useEffect, useRef, useState } from 'react';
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
  onBranchAction: () => void;
  onDirection: (dir: 'left' | 'right' | 'up' | 'down', active: boolean) => void;
  onMoveVector: (x: number, y: number) => void;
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
  onBranchAction,
  onDirection,
  onMoveVector,
  onJump,
  onPunch,
  onKick,
}: GameHudProps) {
  const lastTapRef = useRef<{ slot: number; time: number }>({ slot: -1, time: 0 });
  const dpadRef = useRef<HTMLDivElement | null>(null);
  const actionPadRef = useRef<HTMLDivElement | null>(null);
  const joystickPointerIdRef = useRef<number | null>(null);
  // Keep latest callbacks in refs so HUD re-renders NEVER cancel an active touch hold
  const onDirectionRef = useRef(onDirection);
  const onMoveVectorRef = useRef(onMoveVector);
  const onJumpRef = useRef(onJump);
  onDirectionRef.current = onDirection;
  onMoveVectorRef.current = onMoveVector;
  onJumpRef.current = onJump;
  // Center of the dynamic floating joystick ring (in CSS px relative to the touch zone's default center)
  const baseCenterRef = useRef({ x: 0, y: 0 });
  const activeJumpPointersRef = useRef<Set<number>>(new Set());
  const [joystickActive, setJoystickActive] = useState(false);
  const [baseOffset, setBaseOffset] = useState({ x: 0, y: 0 });
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [stickAngleDeg, setStickAngleDeg] = useState<number | null>(null);

  const clearAllVirtualInputs = useCallback(() => {
    joystickPointerIdRef.current = null;
    activeJumpPointersRef.current.clear();
    baseCenterRef.current = { x: 0, y: 0 };
    setJoystickActive(false);
    setBaseOffset({ x: 0, y: 0 });
    setKnobOffset({ x: 0, y: 0 });
    setStickAngleDeg(null);
    onMoveVectorRef.current(0, 0);
    (['up', 'down', 'left', 'right'] as const).forEach((dir) => {
      onDirectionRef.current(dir, false);
    });
    onJumpRef.current(false);
  }, []);

  const updateJoystickFromClientPoint = useCallback(
    (clientX: number, clientY: number, isInitialTouch: boolean) => {
      const el = dpadRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Default resting ring center sits slightly inward from bottom-left of the generous touch zone
      const anchorX = rect.left + rect.width * 0.44;
      const anchorY = rect.top + rect.height * 0.56;
      const maxRadius = 42;
      const deadzone = 5;
      // Short throw ramp: reach full 100% speed after dragging just ~72% of ring radius (~30px)
      const fullSpeedRadius = maxRadius * 0.72;

      if (isInitialTouch) {
        // Re-center ring cleanly under finger so any tap inside the zone immediately grabs it
        const initialBaseX = clientX - anchorX;
        const initialBaseY = clientY - anchorY;
        const maxInitShift = 56;
        const initDist = Math.hypot(initialBaseX, initialBaseY);
        const clampedX = initDist > maxInitShift ? (initialBaseX / initDist) * maxInitShift : initialBaseX;
        const clampedY = initDist > maxInitShift ? (initialBaseY / initDist) * maxInitShift : initialBaseY;
        baseCenterRef.current = { x: clampedX, y: clampedY };
        setBaseOffset({ x: clampedX, y: clampedY });
        setKnobOffset({ x: 0, y: 0 });
        setStickAngleDeg(null);
        onMoveVectorRef.current(0, 0);
        return;
      }

      let baseX = baseCenterRef.current.x;
      let baseY = baseCenterRef.current.y;
      let dx = clientX - (anchorX + baseX);
      let dy = clientY - (anchorY + baseY);
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius && dist > 0) {
        // Free Fire floating follow: slide the base ring along with your finger so you can drag anywhere
        const nx = dx / dist;
        const ny = dy / dist;
        const overflow = dist - maxRadius;
        baseX += nx * overflow;
        baseY += ny * overflow;

        // Keep ring comfortably inside the left side of the screen
        const minWorldX = 48;
        const maxWorldX = typeof window !== 'undefined' ? Math.max(180, window.innerWidth * 0.46) : 520;
        const minWorldY = 64;
        const maxWorldY = typeof window !== 'undefined' ? Math.max(180, window.innerHeight - 48) : 680;
        const clampedWorldX = Math.max(minWorldX, Math.min(maxWorldX, anchorX + baseX));
        const clampedWorldY = Math.max(minWorldY, Math.min(maxWorldY, anchorY + baseY));
        baseX = clampedWorldX - anchorX;
        baseY = clampedWorldY - anchorY;

        baseCenterRef.current = { x: baseX, y: baseY };
        setBaseOffset({ x: baseX, y: baseY });

        dx = nx * maxRadius;
        dy = ny * maxRadius;
      }

      setKnobOffset({ x: dx, y: dy });

      if (dist < deadzone) {
        setStickAngleDeg(null);
        onMoveVectorRef.current(0, 0);
        return;
      }

      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      setStickAngleDeg(angleDeg);

      // Continuous 360-degree analog vector with smooth fast ramp to full run speed
      const clampedMag = Math.min(1, (dist - deadzone) / Math.max(1, fullSpeedRadius - deadzone));
      const smoothMag = clampedMag * clampedMag * (3 - 2 * clampedMag); // smoothstep
      const dirX = dx / Math.max(Math.hypot(dx, dy), 0.001);
      const dirY = dy / Math.max(Math.hypot(dx, dy), 0.001);
      onMoveVectorRef.current(dirX * smoothMag, dirY * smoothMag);
    },
    []
  );

  const endJoystick = useCallback(() => {
    joystickPointerIdRef.current = null;
    baseCenterRef.current = { x: 0, y: 0 };
    setJoystickActive(false);
    setBaseOffset({ x: 0, y: 0 });
    setKnobOffset({ x: 0, y: 0 });
    setStickAngleDeg(null);
    onMoveVectorRef.current(0, 0);
  }, []);

  const handleJoystickPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (joystickPointerIdRef.current !== null && joystickPointerIdRef.current !== e.pointerId) {
        return;
      }
      joystickPointerIdRef.current = e.pointerId;
      setJoystickActive(true);
      updateJoystickFromClientPoint(e.clientX, e.clientY, true);
    },
    [updateJoystickFromClientPoint]
  );

  // Track joystick strictly at window level so dragging anywhere on screen NEVER drops until finger lifts
  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      if (joystickPointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      updateJoystickFromClientPoint(e.clientX, e.clientY, false);
    };
    const onWindowPointerEnd = (e: PointerEvent) => {
      if (joystickPointerIdRef.current !== e.pointerId) return;
      endJoystick();
    };
    const onWindowBlur = () => {
      if (joystickPointerIdRef.current !== null) {
        endJoystick();
      }
      if (activeJumpPointersRef.current.size > 0) {
        activeJumpPointersRef.current.clear();
        onJumpRef.current(false);
      }
    };
    window.addEventListener('pointermove', onWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', onWindowPointerEnd, { passive: true });
    window.addEventListener('pointercancel', onWindowPointerEnd, { passive: true });
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerEnd);
      window.removeEventListener('pointercancel', onWindowPointerEnd);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [updateJoystickFromClientPoint, endJoystick]);

  const handleJumpPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer capture errors
      }
      const wasEmpty = activeJumpPointersRef.current.size === 0;
      activeJumpPointersRef.current.add(e.pointerId);
      if (wasEmpty) onJump(true);
    },
    [onJump]
  );

  const handleJumpPointerEnd = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      if (!activeJumpPointersRef.current.has(e.pointerId)) return;
      activeJumpPointersRef.current.delete(e.pointerId);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      if (activeJumpPointersRef.current.size === 0) onJump(false);
    },
    [onJump]
  );

  useEffect(() => {
    const nodes = [dpadRef.current, actionPadRef.current].filter(
      (node): node is HTMLDivElement => node !== null
    );
    const preventNative = (event: Event) => {
      event.preventDefault();
    };
    nodes.forEach((node) => {
      node.addEventListener('contextmenu', preventNative, { passive: false });
      node.addEventListener('touchmove', preventNative, { passive: false });
      node.addEventListener('selectstart', preventNative, { passive: false });
    });
    return () => {
      nodes.forEach((node) => {
        node.removeEventListener('contextmenu', preventNative);
        node.removeEventListener('touchmove', preventNative);
        node.removeEventListener('selectstart', preventNative);
      });
    };
  }, []);

  useEffect(() => {
    return () => {
      clearAllVirtualInputs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const controlsLocked = hud.bossIntroActive || hud.bossDefeatActive || hud.lv3BossCutsceneActive;
  const hasAnyBlade = hud.hasSword || hud.hasDagger;
  const playerHpPct = Math.max(0, Math.min(100, (hud.playerHp / hud.playerMaxHp) * 100));
  void BOSS_PHASE2_HP_THRESHOLD;

  useEffect(() => {
    if (controlsLocked) {
      clearAllVirtualInputs();
    }
  }, [controlsLocked, clearAllVirtualInputs]);

  return (
    <div
      className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5 game-touch-control"
      onContextMenu={(e) => e.preventDefault()}
    >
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

            {/* Minimalist Frameless Player HP Line (Levels 2 & 3 only — zero outer box, zero text label) */}
            {(hud.level === 2 || hud.level === 3) && (
              <div
                data-testid="player-hp-bar"
                aria-label={`Máu ${hud.playerHp}/${hud.playerMaxHp}`}
                className="w-40 sm:w-48 h-2 rounded-full bg-black/50 p-[1.5px] shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
              >
                <div
                  className={`h-full rounded-full transition-all duration-150 ${
                    hud.playerHp <= 4 ? 'bg-[#ef4444]' : 'bg-[#84cc16]'
                  }`}
                  style={{ width: `${playerHpPct}%` }}
                />
              </div>
            )}

            {/* Armed Weapon Tag (Steel Dagger takes priority over Bone Sword) */}
            {hud.hasDagger ? (
              <div className="hidden md:flex items-center gap-1.5 bg-[#1e272b]/92 border-2 border-[#94a3b8] rounded-xl px-2.5 py-2 text-[#e2e8f0]">
                <Swords className="w-4 h-4 text-[#7dd3fc]" aria-hidden="true" />
                <span className="text-xs font-bold">Dao Thủy Quái</span>
              </div>
            ) : hud.hasSword ? (
              <div className="hidden md:flex items-center gap-1.5 bg-[#2e2a1f]/92 border-2 border-[#c9b478] rounded-xl px-2.5 py-2 text-[#f6e3a1]">
                <Swords className="w-4 h-4 text-[#fde047]" aria-hidden="true" />
                <span className="text-xs font-bold">Kiếm Xương</span>
              </div>
            ) : null}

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

        {/* Subtle Auto-Fading Stage Title Banner ("MÀN 2" / "MÀN 3") */}
        {hud.stageBannerText && hud.stageBannerAlpha > 0.01 && (
          <div
            data-testid="stage-banner"
            className="mx-auto mt-1 pointer-events-none select-none font-display text-2xl sm:text-3xl font-extrabold tracking-[0.22em] text-[#f3eccd] drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] transition-opacity duration-200"
            style={{ opacity: hud.stageBannerAlpha }}
          >
            {hud.stageBannerText}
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
        {/* Bottom-Left: Free Fire-Style 360° Dynamic Floating Analog Joystick */}
        <div
          ref={dpadRef}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={handleJoystickPointerDown}
          data-testid="circular-joystick"
          className={`relative w-44 h-40 sm:w-52 sm:h-44 shrink-0 flex items-center justify-center cursor-pointer game-touch-control ${
            controlsLocked ? 'pointer-events-none opacity-45' : 'pointer-events-auto'
          }`}
          role="application"
          aria-label="Cần xoay di chuyển 360 độ"
        >
          {/* Floating outer circular ring — follows finger smoothly across 360° */}
          <div
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#1a1f18]/58 border-2 shadow-[0_6px_18px_rgba(0,0,0,0.48),inset_0_3px_10px_rgba(0,0,0,0.5)] backdrop-blur-[2px] flex items-center justify-center pointer-events-none ${
              joystickActive
                ? 'border-[#e5c158]/85 transition-none'
                : 'border-[#7b7058]/65 transition-transform duration-150 ease-out'
            }`}
            style={{
              left: '-6%',
              top: '6%',
              transform: `translate3d(${baseOffset.x}px, ${baseOffset.y}px, 0)`,
            }}
          >
            {/* Inner guide ring */}
            <div className="absolute inset-2.5 rounded-full border border-[#8c7e62]/25 pointer-events-none" />

            {/* Live 360° directional glow arc pointer (Free Fire style) */}
            {stickAngleDeg !== null && (
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  transform: `rotate(${stickAngleDeg}deg)`,
                }}
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background:
                      'conic-gradient(from -28deg, rgba(253, 230, 138, 0.55) 0deg, rgba(253, 230, 138, 0.14) 28deg, rgba(253, 230, 138, 0) 56deg, rgba(253, 230, 138, 0) 304deg, rgba(253, 230, 138, 0.14) 332deg, rgba(253, 230, 138, 0.55) 360deg)',
                    WebkitMask:
                      'radial-gradient(farthest-side, transparent calc(100% - 10px), #000 calc(100% - 9px))',
                    mask: 'radial-gradient(farthest-side, transparent calc(100% - 10px), #000 calc(100% - 9px))',
                  }}
                />
                <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] leading-none text-[#fef08a] drop-shadow-[0_0_4px_rgba(253,224,71,0.9)]">
                  ▲
                </span>
              </div>
            )}

            {/* Subtle compass reference ticks when idle */}
            {stickAngleDeg === null && (
              <>
                <span aria-hidden="true" className="absolute top-2 left-1/2 -translate-x-1/2 text-[8px] leading-none text-[#b5ac96]/45 pointer-events-none">▲</span>
                <span aria-hidden="true" className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] leading-none text-[#b5ac96]/45 pointer-events-none">▼</span>
                <span aria-hidden="true" className="absolute left-2 top-1/2 -translate-y-1/2 text-[8px] leading-none text-[#b5ac96]/45 pointer-events-none">◀</span>
                <span aria-hidden="true" className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] leading-none text-[#b5ac96]/45 pointer-events-none">▶</span>
              </>
            )}

            {/* Movable single circular thumb knob */}
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 pointer-events-none flex items-center justify-center ${
                joystickActive
                  ? 'bg-[#82755a]/96 border-[#f5dc8f] shadow-[0_0_18px_rgba(243,217,139,0.55),inset_0_2px_4px_rgba(255,255,255,0.22)] transition-none'
                  : 'bg-[#544d3e]/92 border-[#a89a78]/85 shadow-[0_4px_12px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.12)] transition-transform duration-150 ease-out'
              }`}
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
            >
              <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#383328]/70 border border-[#d6c28f]/40 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Center Branch Action Button & Contextual Hint Line */}
        <div className="flex flex-col items-center gap-2 mb-2 pointer-events-auto">
          {hud.branchActionPrompt && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="branch-action-btn"
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                onBranchAction();
              }}
              className="bg-[#18261e]/95 hover:bg-[#233a2d] border-2 border-[#6ee7b7] text-[#ecfdf5] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-colors game-touch-control"
            >
              {hud.branchActionPrompt}
            </button>
          )}
          {hud.hintPrompt && (
            <div className="hidden sm:block pointer-events-none bg-[#1b2019]/90 border border-[#c9b478]/50 text-[#f3eccd] text-xs md:text-sm font-medium px-4 py-2 rounded-xl shadow-lg whitespace-nowrap">
              {hud.hintPrompt}
            </div>
          )}
        </div>

        {/* Bottom-Right: Tactile Jump, Throw Sword, Attack/Slash (15s CD), Kick (10s CD) / Tail Whip (15s CD) */}
        <div
          ref={actionPadRef}
          onContextMenu={(e) => e.preventDefault()}
          className={`relative w-44 h-36 sm:w-48 sm:h-40 shrink-0 transition-opacity game-touch-control ${
            controlsLocked ? 'pointer-events-none opacity-45' : 'pointer-events-auto'
          }`}
        >
          {/* Throw / Disarm Dagger / Sword (when armed or on Level 3 near fallen dagger) */}
          {(hasAnyBlade || (hud.level === 3 && hud.level3Zone === 'main')) && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-throw-sword-btn"
              aria-label={hud.hasDagger ? 'Ném Dao Thủy Quái (G)' : hud.hasSword ? 'Ném kiếm (G)' : 'Cướp / Nhặt dao (G)'}
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                onThrowSword();
              }}
              className={`absolute left-2 top-0 w-14 h-14 sm:w-16 sm:h-16 rounded-full active:scale-95 border-2 shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center game-touch-control ${
                hud.hasDagger
                  ? 'bg-[#1e2d35]/95 border-[#7dd3fc] text-[#e0f2fe]'
                  : 'bg-[#3f3829]/92 border-[#d4b86a] text-[#fde68a]'
              }`}
            >
              <span className="text-[11px] font-extrabold tracking-tight pointer-events-none">G</span>
              <span className="text-[10px] font-bold pointer-events-none">{hasAnyBlade ? 'Ném' : 'Nhặt'}</span>
            </button>
          )}

          {/* Jump */}
          <button
            type="button"
            tabIndex={-1}
            aria-label="Nhảy (Space)"
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handleJumpPointerDown}
            onPointerUp={handleJumpPointerEnd}
            onPointerCancel={handleJumpPointerEnd}
            onLostPointerCapture={handleJumpPointerEnd}
            className="absolute right-1 top-0 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-[#4f483a]/92 active:scale-95 border-2 border-[#8c7e62] shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center text-[#eee7d1] game-touch-control"
          >
            <span className="text-sm font-bold leading-none pointer-events-none">▲</span>
            <span className="text-[11px] font-bold mt-0.5 pointer-events-none">Nhảy</span>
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
                    : hud.hasDagger
                      ? 'Chém Dao Thủy Quái (J)'
                      : hud.hasSword
                        ? 'Chém kiếm 4 hướng (J)'
                        : 'Đánh (J)'
                }
                onContextMenu={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPunch();
                }}
                className={`absolute left-2 bottom-1 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-2 shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center transition-all game-touch-control ${
                  punchCooling
                    ? 'bg-[#2a2e26]/90 border-[#585e50] text-[#9ea695] opacity-65 cursor-not-allowed'
                    : hud.hasDagger
                      ? 'bg-[#1f3440]/95 border-[#7dd3fc] text-[#e0f2fe] active:scale-95'
                      : hud.hasSword
                        ? 'bg-[#5c4824]/95 border-[#fde047] text-[#fef08a] active:scale-95'
                        : 'bg-[#4f483a]/92 border-[#8c7e62] text-[#eee7d1] active:scale-95'
                }`}
              >
                {punchCooling ? (
                  <>
                    <span className="font-mono-tabular text-sm font-extrabold text-[#fde047] pointer-events-none">{punchRem}s</span>
                    <span className="text-[9px] font-bold pointer-events-none">Hồi chiêu</span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold tracking-tight pointer-events-none">J</span>
                    <span className="text-[11px] font-bold pointer-events-none">{hasAnyBlade ? 'Chém' : 'Đánh'}</span>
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
                onContextMenu={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onKick();
                }}
                className={`absolute right-1 bottom-1 w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full border-2 shadow-[0_4px_10px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center transition-colors game-touch-control ${
                  isCooling
                    ? 'bg-[#2a2e26]/90 border-[#585e50] text-[#9ea695] opacity-65 cursor-not-allowed'
                    : hud.comboWindowActive
                      ? 'bg-[#6e5624] border-[#fde047] text-[#fef08a] active:scale-95'
                      : 'bg-[#4f483a]/92 border-[#8c7e62] text-[#eee7d1] active:scale-95'
                }`}
              >
                {isCooling ? (
                  <>
                    <span className="font-mono-tabular text-sm font-extrabold text-[#fde047] pointer-events-none">{remSec}s</span>
                    <span className="text-[9px] font-bold leading-tight pointer-events-none">
                      {tailSubBadge ?? 'Hồi chiêu'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold tracking-tight pointer-events-none">K×2</span>
                    <span className="text-[10px] font-bold leading-tight pointer-events-none">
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
