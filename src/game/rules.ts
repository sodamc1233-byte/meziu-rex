import type {
  BossPhase,
  ItemId,
  LevelId,
  PterodactylAttackPattern,
  SlashDirection,
} from './types';

export const WORLD_WIDTH = 2330;
export const WORLD_HEIGHT = 698;

export const START_X = 148;
export const START_Y = 558;
export const GATE_X = 2135;
export const GATE_Y = 556;
export const MAX_STEPS = 50;

export const ROAD_MIN_Y = 528;
export const ROAD_MAX_Y = 590;

export const BRIDGE_START_X = 895;
export const BRIDGE_END_X = 1542;
export const BRIDGE_MIN_Y = 536;
export const BRIDGE_MAX_Y = 580;

export const LEFT_TREE_X = 771;
export const LEFT_TREE_Y = 548;

export const RIGHT_TREE_X = 1763;
export const RIGHT_TREE_Y = 550;

export const STATUE_X = 1835;
export const STATUE_Y = 552;

export const BOOK_X = 1968;
export const BOOK_Y = 572;

// Level 2: Exact 1:1 panoramic citadel arena from user artwork (2097x698, 80 steps, Boss Giáp Sắt 1.3)
export const LV2_WORLD_WIDTH = 2097;
export const LV2_MAX_STEPS = 80;
export const LV2_START_X = 210;
export const LV2_START_Y = 468;
export const LV2_RETURN_PORTAL_X = 69;
export const LV2_RETURN_PORTAL_Y = 448;
export const LV2_SWORD_SPAWN_X = 480;
export const LV2_SWORD_SPAWN_Y = 468;
export const LV2_BOOK_SPAWN_X = 330;
export const LV2_BOOK_SPAWN_Y = 480;
export const LV2_BOSS_SPAWN_X = 1480;
export const LV2_BOSS_SPAWN_Y = 472;
export const LV2_EXIT_GATE_X = 2025;
export const LV2_EXIT_GATE_Y = 446;
export const LV2_ROAD_MIN_Y = 428;
export const LV2_ROAD_MAX_Y = 508;

export const LV2_PLAYER_MAX_HP = 10;
export const BOSS_NAME = 'Giáp Sắt 1.3';
export const BOSS_MAX_HP = 30;
export const BOSS_PHASE2_HP_THRESHOLD = 10; // 1/3 of 30 HP triggers Phase 2 Cyber Armor + Laser
export const BOSS_HIT_DAMAGE_TO_PLAYER = 2; // Tail smash, boulders, charge & laser deal 2 HP
export const BOSS_LORE_QUOTE = 'Dòng máu không thuần chủng...';

export const BOOK_PAGES: Record<1 | 2 | 3, string> = {
  1: '1',
  2: '6',
  3: '6',
};

export const BOSS_INTRO_DURATION_SEC = 25;
export const BOSS_DEFEAT_DURATION_SEC = 15;
export const BOSS_DEFEAT_SLOW_TIMESCALE = 0.35;
export const LASER_SCORCH_DURATION_SEC = 8;
export const PALM_LASER_HITS_TO_BREAK = 2;
export const BOSS_PROXIMITY_MUSIC_DIST = 780;

export const PLAYER_PUNCH_COOLDOWN_SEC = 15;
export const PLAYER_KICK_COOLDOWN_SEC = 10;
export const PLAYER_TAILWHIP_COOLDOWN_SEC = 15;

export const ITEM_MAGNET_RADIUS = 152;
export const ITEM_MAGNET_ACCEL = 580;

export const COMBO_WINDOW_SEC = 0.6;
export const MAX_INVENTORY_SLOTS = 2;

// Pterodactyl combat & Wing Buff rules
export const PTERODACTYL_AGGRO_CHANCE = 1 / 6;
export const PTERODACTYL_TELEGRAPH_SEC = 1.0;
export const PTERODACTYL_MAX_HP = 4; // 2 hits of Punch or Kick (damage = 2 each)
export const REX_PUNCH_DAMAGE = 2;
export const REX_KICK_DAMAGE = 2;
export const REX_TAILWHIP_DAMAGE = 2;
export const MAX_PLAYER_BITES = 3; // 3rd bite = defeat in Level 1 (no visible HP bar)
export const WING_BUFF_DURATION_SEC = 5.0;
export const WING_SPEED_MULTIPLIER = 1.42;
export const NORMAL_GRAVITY = 1280;
export const WING_GRAVITY = 480;

export const ITEM_METADATA: Record<ItemId, { label: string; desc: string }> = {
  key: {
    label: 'Chìa khóa cổ',
    desc: 'Thắp sáng cổng ánh sáng ở cuối Level 1',
  },
  bulb: {
    label: 'Bóng đèn sáng',
    desc: 'Nguồn sáng bí ẩn từ cựu thế giới',
  },
  book: {
    label: 'Cuốn sách cổ',
    desc: 'Nhấn E (hoặc Đọc) để mở trang bí mật',
  },
  sword: {
    label: 'Kiếm Xương Cổ',
    desc: 'Cầm trên tay chém 4 hướng [J], nhấn [G] hoặc ấn 2 lần để ném rơi xuống đất!',
  },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function calculateSteps(x: number): number {
  const progress = (x - START_X) / (GATE_X - START_X);
  return clamp(Math.round(progress * MAX_STEPS), 0, MAX_STEPS);
}

export function calculateLevelSteps(x: number, level: LevelId): number {
  if (level === 1) {
    return calculateSteps(x);
  }
  const progress = (x - LV2_START_X) / (LV2_EXIT_GATE_X - LV2_START_X);
  return clamp(Math.round(progress * LV2_MAX_STEPS), 0, LV2_MAX_STEPS);
}

export function clampRoadPosition(
  x: number,
  y: number,
  allowBridgeAbyss = true,
  allowPassGate = false
): { x: number; y: number } {
  const maxX = allowPassGate ? GATE_X + 70 : GATE_X - 18;
  const clampedX = clamp(x, 62, maxX);
  if (allowBridgeAbyss && clampedX > BRIDGE_START_X && clampedX < BRIDGE_END_X) {
    return { x: clampedX, y: clamp(y, ROAD_MIN_Y - 35, ROAD_MAX_Y + 35) };
  }
  return {
    x: clampedX,
    y: clamp(y, ROAD_MIN_Y, ROAD_MAX_Y),
  };
}

export function clampLevelRoadPosition(
  x: number,
  y: number,
  level: LevelId,
  allowBridgeAbyss = true,
  allowPassGate = false
): { x: number; y: number } {
  if (level === 1) {
    return clampRoadPosition(x, y, allowBridgeAbyss, allowPassGate);
  }
  return {
    x: clamp(x, LV2_RETURN_PORTAL_X - 24, allowPassGate ? LV2_EXIT_GATE_X + 24 : LV2_EXIT_GATE_X - 34),
    y: clamp(y, LV2_ROAD_MIN_Y, LV2_ROAD_MAX_Y),
  };
}

export function isOverAbyss(x: number, y: number, zHeight: number): boolean {
  if (x <= BRIDGE_START_X || x >= BRIDGE_END_X) return false;
  if (zHeight > 8) return false;
  return y < BRIDGE_MIN_Y || y > BRIDGE_MAX_Y;
}

export function processKickCombo(
  kickCount: number,
  lastKickTime: number,
  now: number
): { nextCount: number; isTailWhip: boolean } {
  const withinWindow = kickCount > 0 && now - lastKickTime <= COMBO_WINDOW_SEC;
  const count = withinWindow ? kickCount + 1 : 1;
  if (count >= 2) {
    return { nextCount: 0, isTailWhip: true };
  }
  return { nextCount: 1, isTailWhip: false };
}

export function addItemToInventory(
  slots: readonly ItemId[],
  item: ItemId
): { nextSlots: ItemId[]; droppedItem: ItemId | null; added: boolean } {
  if (slots.includes(item)) {
    return { nextSlots: [...slots], droppedItem: null, added: false };
  }
  if (slots.length < MAX_INVENTORY_SLOTS) {
    return { nextSlots: [...slots, item], droppedItem: null, added: true };
  }
  const droppedItem = slots[0];
  const nextSlots = [...slots.slice(1), item];
  return { nextSlots, droppedItem, added: true };
}

export function removeItemFromInventory(slots: readonly ItemId[], item: ItemId): ItemId[] {
  return slots.filter((id) => id !== item);
}

export function dropInventorySlot(
  slots: readonly ItemId[],
  slotIndex: number
): { nextSlots: ItemId[]; droppedItem: ItemId | null } {
  if (slotIndex < 0 || slotIndex >= slots.length) {
    return { nextSlots: [...slots], droppedItem: null };
  }
  const droppedItem = slots[slotIndex];
  const nextSlots = slots.filter((_, idx) => idx !== slotIndex);
  return { nextSlots, droppedItem };
}

export function canUnlockGate(slots: readonly ItemId[]): boolean {
  return slots.includes('key');
}

export function checkHitboxOverlap(
  ax: number,
  ay: number,
  radius: number,
  tx: number,
  ty: number
): boolean {
  const dx = ax - tx;
  const dy = (ay - ty) * 1.15;
  return dx * dx + dy * dy <= radius * radius;
}

export function rollPterodactylAggro(rngValue: number): boolean {
  return rngValue >= 0 && rngValue < PTERODACTYL_AGGRO_CHANCE;
}

export function pickPterodactylAttackPattern(rngValue: number): PterodactylAttackPattern {
  const clamped = clamp(rngValue, 0, 0.999999);
  const idx = Math.floor(clamped * 3);
  if (idx === 0) return 'vertical';
  if (idx === 1) return 'diag_lr';
  return 'diag_rl';
}

export function evaluatePterodactylAttackHit(params: {
  pattern: PterodactylAttackPattern;
  pteroX: number;
  pteroZ: number;
  px: number;
  pz: number;
  vx: number;
}): boolean {
  const { pattern, pteroX, pteroZ, px, pz, vx } = params;

  if (Math.abs(pteroZ - pz) > 48) return false;

  const dx = px - pteroX;
  if (Math.abs(dx) > 40) return false;

  if (pattern === 'vertical') {
    return Math.abs(dx) <= 36;
  }

  if (pattern === 'diag_lr') {
    if (pz >= 44) return false;
    if (pz >= 16 && vx < -15) return false;
    return Math.abs(dx) <= 38;
  }

  if (pz >= 44) return false;
  if (pz >= 16 && vx > 15) return false;
  return Math.abs(dx) <= 38;
}

export function applyPterodactylDamage(
  hp: number,
  damage: number
): { nextHp: number; defeated: boolean } {
  const nextHp = Math.max(0, hp - damage);
  return { nextHp, defeated: nextHp <= 0 };
}

export function applyPlayerBite(
  bitesTaken: number
): { nextBites: number; defeated: boolean } {
  const nextBites = bitesTaken + 1;
  return { nextBites, defeated: nextBites >= MAX_PLAYER_BITES };
}

// Level 2 Boss & 4-Way Sword & Book Rules
export function applyPlayerLevel2Damage(
  hp: number,
  damage = BOSS_HIT_DAMAGE_TO_PLAYER
): { nextHp: number; defeated: boolean } {
  const nextHp = Math.max(0, hp - damage);
  return { nextHp, defeated: nextHp <= 0 };
}

export function applyBossHit(
  hp: number,
  currentPhase: BossPhase,
  damage = 1
): { nextHp: number; nextPhase: BossPhase; triggeredCyber: boolean; defeated: boolean } {
  const nextHp = Math.max(0, hp - damage);
  if (nextHp <= 0) {
    return { nextHp: 0, nextPhase: 'defeated', triggeredCyber: false, defeated: true };
  }
  if (currentPhase === 'primal' && nextHp <= BOSS_PHASE2_HP_THRESHOLD) {
    return {
      nextHp,
      nextPhase: 'transforming',
      triggeredCyber: true,
      defeated: false,
    };
  }
  return {
    nextHp,
    nextPhase: currentPhase,
    triggeredCyber: false,
    defeated: false,
  };
}

export function pickBoulderCount(rngValue: number): number {
  const clamped = clamp(rngValue, 0, 0.999999);
  return 2 + Math.floor(clamped * 4); // 2, 3, 4, or 5 boulders
}

export function resolveSlashDirection(
  facingRight: boolean,
  verticalInput: number
): SlashDirection {
  if (verticalInput < -0.1) return 'up'; // Canvas screen Y-up = negative dy / W / ArrowUp
  if (verticalInput > 0.1) return 'down'; // S / ArrowDown
  return facingRight ? 'right' : 'left';
}

/**
 * Turning forward in the ancient book moves Left (`1 -> 6 -> 6`).
 */
export function advanceBookPageLeft(currentPage: 1 | 2 | 3): 1 | 2 | 3 {
  if (currentPage === 1) return 2;
  if (currentPage === 2) return 3;
  return 3;
}

export function retreatBookPageRight(currentPage: 1 | 2 | 3): 1 | 2 | 3 {
  if (currentPage === 3) return 2;
  if (currentPage === 2) return 1;
  return 1;
}

export function canTriggerPrimaryAttack(punchCooldownSec: number): boolean {
  return punchCooldownSec <= 0.001;
}

export interface KickOrTailAttemptInput {
  kickCount: number;
  lastKickTime: number;
  now: number;
  kickCooldownSec: number;
  tailWhipCooldownSec: number;
}

export interface KickOrTailAttemptResult {
  executed: 'none' | 'kick' | 'tailwhip';
  nextKickCount: number;
  nextLastKickTime: number;
  nextKickCooldownSec: number;
  nextTailWhipCooldownSec: number;
}

/**
 * Enforces strict player skill cooldowns:
 * - Đá (Kick): 10s
 * - Quất đuôi (Tail Whip): 15s (chained on 2nd press within COMBO_WINDOW_SEC)
 * If the skill is still on cooldown, do nothing (`executed: 'none'`).
 */
export function resolveKickOrTailWhipCooldown(input: KickOrTailAttemptInput): KickOrTailAttemptResult {
  const { kickCount, lastKickTime, now, kickCooldownSec, tailWhipCooldownSec } = input;
  const withinComboWindow = kickCount > 0 && now - lastKickTime <= COMBO_WINDOW_SEC;

  if (withinComboWindow) {
    if (tailWhipCooldownSec > 0.001) {
      return {
        executed: 'none',
        nextKickCount: 0,
        nextLastKickTime: lastKickTime,
        nextKickCooldownSec: kickCooldownSec,
        nextTailWhipCooldownSec: tailWhipCooldownSec,
      };
    }
    return {
      executed: 'tailwhip',
      nextKickCount: 0,
      nextLastKickTime: now,
      nextKickCooldownSec: kickCooldownSec,
      nextTailWhipCooldownSec: PLAYER_TAILWHIP_COOLDOWN_SEC,
    };
  }

  if (kickCooldownSec > 0.001) {
    return {
      executed: 'none',
      nextKickCount: 0,
      nextLastKickTime: lastKickTime,
      nextKickCooldownSec: kickCooldownSec,
      nextTailWhipCooldownSec: tailWhipCooldownSec,
    };
  }

  return {
    executed: 'kick',
    nextKickCount: 1,
    nextLastKickTime: now,
    nextKickCooldownSec: PLAYER_KICK_COOLDOWN_SEC,
    nextTailWhipCooldownSec: tailWhipCooldownSec,
  };
}

/**
 * Magnetic attraction physics pulling dropped items / Bone Sword smoothly toward Meziu Rex.
 */
export function computeMagnetPull(params: {
  px: number;
  py: number;
  ix: number;
  iy: number;
  radius?: number;
  accel?: number;
  dt: number;
}): { active: boolean; dvx: number; dvy: number; dist: number } {
  const { px, py, ix, iy, radius = ITEM_MAGNET_RADIUS, accel = ITEM_MAGNET_ACCEL, dt } = params;
  const dx = px - ix;
  const dy = py - iy;
  const dist = Math.hypot(dx, dy);
  if (dist <= 1 || dist > radius) {
    return { active: false, dvx: 0, dvy: 0, dist };
  }
  const factor = 1 - dist / radius;
  const pullSpeed = accel * (0.35 + factor * 1.15) * dt;
  return {
    active: true,
    dvx: (dx / dist) * pullSpeed,
    dvy: (dy / dist) * pullSpeed,
    dist,
  };
}

export interface LaserCoverTarget {
  id: string;
  x: number;
  y: number;
  blocking: boolean;
  halfHeight?: number;
}

/**
 * Raycasts Boss laser beam against cover trees/bushes/gates and stops at the closest obstacle.
 */
export function resolveLaserBeamImpact(params: {
  originX: number;
  dir: 1 | -1;
  targetY: number;
  maxRange?: number;
  targets: readonly LaserCoverTarget[];
}): { endX: number; hitTargetId: string | null } {
  const { originX, dir, targetY, maxRange = 1200, targets } = params;
  let bestDist = maxRange;
  let hitTargetId: string | null = null;

  for (const t of targets) {
    if (!t.blocking) continue;
    const dx = (t.x - originX) * dir;
    if (dx < 14 || dx > bestDist) continue;
    const dyLimit = t.halfHeight ?? 48;
    if (Math.abs(t.y - targetY) <= dyLimit) {
      bestDist = dx;
      hitTargetId = t.id;
    }
  }

  return {
    endX: originX + dir * bestDist,
    hitTargetId,
  };
}

/**
 * Applies a Boss laser hit to a standing cover palm tree (breaks on 2nd hit and falls in laser dir).
 */
export function applyLaserHitToPalm(
  currentHits: number,
  laserDir: 1 | -1
): { nextHits: number; broken: boolean; fallDir: 1 | -1 } {
  const nextHits = currentHits + 1;
  return {
    nextHits,
    broken: nextHits >= PALM_LASER_HITS_TO_BREAK,
    fallDir: laserDir,
  };
}

/**
 * Prevents player from walking through an intact palm tree trunk on Level 2 road.
 */
export function resolveCoverObstacleCollision(params: {
  px: number;
  py: number;
  pz: number;
  prevPx: number;
  prevPy: number;
  obstacleX: number;
  obstacleY: number;
  intact: boolean;
  trunkRadiusX?: number;
  trunkRadiusY?: number;
}): { x: number; y: number; blocked: boolean } {
  const {
    px,
    py,
    pz,
    prevPx,
    prevPy,
    obstacleX,
    obstacleY,
    intact,
    trunkRadiusX = 36,
    trunkRadiusY = 38,
  } = params;

  if (!intact || pz > 88) {
    return { x: px, y: py, blocked: false };
  }

  const dx = px - obstacleX;
  const dy = py - obstacleY;
  if (Math.abs(dx) < trunkRadiusX && Math.abs(dy) < trunkRadiusY) {
    // Push out along the shallower penetration axis relative to previous position
    const wasOutsideX = Math.abs(prevPx - obstacleX) >= trunkRadiusX;
    if (wasOutsideX) {
      const side = prevPx <= obstacleX ? -1 : 1;
      return { x: obstacleX + side * trunkRadiusX, y: py, blocked: true };
    }
    const sideY = prevPy <= obstacleY ? -1 : 1;
    return { x: px, y: obstacleY + sideY * trunkRadiusY, blocked: true };
  }
  return { x: px, y: py, blocked: false };
}

