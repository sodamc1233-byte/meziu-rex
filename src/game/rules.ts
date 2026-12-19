import type {
  BossPhase,
  ItemId,
  Level3Zone,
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

// Level 2: Exact 1:1 panoramic citadel arena from user artwork (2097x698, Boss Giáp Sắt 1.3)
export const LV2_WORLD_WIDTH = 2097;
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

// Level 3: Ultra-wide 3-panel boulevard (4066px) + Secret Ancient Research Valley Branch (2150px)
export const LV3_PANEL_WIDTH = 1628;
export const LV3_OVERLAP_12_PX = 430;
export const LV3_OVERLAP_23_PX = 388;
export const LV3_PANEL2_X = 1198;
export const LV3_PANEL3_X = 2438;
export const LV3_MAIN_WORLD_WIDTH = 4066;
export const LV3_BRANCH_WORLD_WIDTH = 2150;
export const LV3_START_X = 185;
export const LV3_START_Y = 564;
export const LV3_RETURN_PORTAL_X = 68;
export const LV3_RETURN_PORTAL_Y = 556;
export const LV3_ROAD_MIN_Y = 480;
export const LV3_ROAD_MAX_Y = 640;
export const LV3_BRANCH_ROAD_MIN_Y = 488;
export const LV3_BRANCH_ROAD_MAX_Y = 636;
export const LV3_BRANCH_TRIGGER_X = 2020; // Center between twin carved stone pedestals in map3_2
export const LV3_BRANCH_TRIGGER_Y = 510;
export const LV3_BRANCH_ENTRY_MIN_Y = 452; // Allows Rex to step onto the cobblestone lane between the two pedestals
export const LV3_BRANCH_START_X = 210;
export const LV3_BRANCH_START_Y = 566;
export const LV3_BRANCH_RETURN_X = 115;
export const LV3_BRANCH_BUNKER_X = 1880;
export const LV3_EXIT_GATE_X = 3883;
export const LV3_EXIT_GATE_Y = 548;
export const LV3_PLAYER_SCALE = 0.44;
export const LV3_DEFAULT_PLAYER_SCALE = 0.56;
export const JONES_SCALE_LV3 = 0.44;
export const JONES_SCALE_DEFAULT = 0.54;
export const JONES_SPAWN_X = 760;
export const JONES_SPAWN_Y = 556;
export const STAGE_BANNER_DURATION_SEC = 3.0;

export const LV2_PLAYER_MAX_HP = 10;
export const BOSS_NAME = 'Giáp Sắt 1.3';
export const BOSS_MAX_HP = 30;
export const BOSS_PHASE2_HP_THRESHOLD = 10; // 1/3 of 30 HP triggers Phase 2 Cyber Armor + Laser
export const BOSS_HIT_DAMAGE_TO_PLAYER = 2; // Tail smash, boulders, charge & laser deal 2 HP
export const BOSS_LORE_QUOTE = 'Dòng máu không thuần chủng...';
export const LV3_LORE_QUOTE = 'Dấu tích phòng thí nghiệm cổ đại đã xác nhận bí mật dòng máu Meziu Rex!';

// Level 3 Swamp Betrayer Boss, Puddle Minions & Steel Dagger constants
export const LV3_BOSS_NAME = 'Kẻ Phản Bội Đầm Lầy';
export const LV3_BOSS_MAX_HP = 36;
export const LV3_BOSS_PHASE2_HP_THRESHOLD = 12; // 1/3 of 36 HP triggers F2 Enraged + headache zoom cutscene
export const LV3_BOSS_SPAWN_X = 2960;
export const LV3_BOSS_SPAWN_Y = 562;
export const LV3_BOSS_SCALE = 0.72;
export const LV3_BOSS_SUMMON_COOLDOWN_SEC = 30;
export const LV3_BOSS_RETRIEVE_TIME_P1 = 2.0;
export const LV3_BOSS_RETRIEVE_TIME_P2 = 1.0;
export const LV3_BOSS_TRANSFORM_DURATION_SEC = 4.2;
export const LV3_BOSS_F2_QUOTE = 'Ta cũng không tin tên khốn đó là bạn mình nữa haizzz...';
export const LV3_BOSS_SUMMON_SPOTS: readonly { x: number; y: number }[] = [
  { x: 2716, y: 581 },
  { x: 3038, y: 568 },
  { x: 3360, y: 579 },
];

export const LV3_MINION_MAX_HP = 2;
export const LV3_MINION_SCALE = 0.21; // ~half of Meziu Rex height in Level 3

export const OLD_SWORD_MELEE_DAMAGE = 1;
export const OLD_SWORD_THROW_DAMAGE = 2;
export const STEEL_DAGGER_MELEE_DAMAGE = OLD_SWORD_MELEE_DAMAGE + 1; // 2 dmg (+1 higher than Bone Sword)
export const STEEL_DAGGER_THROW_DAMAGE = OLD_SWORD_THROW_DAMAGE + 1; // 3 dmg (+1 higher than Bone Sword)
export const STEEL_DAGGER_COOLDOWN_REDUCTION_SEC = 2; // -2s cooldown vs Bone Sword (15s -> 13s)

// Christmas Tree -> Gift Box -> Equippable Santa Hat Event
export const HAT_CONFIG = { offsetX: -3, offsetY: 13, scale: 0.29, rotation: -0.06 } as const;
export const SANTA_HAT_STORAGE_KEY = 'meziu_has_santa_hat';
export const XMAS_TREE_KICK_DURATION_SEC = 0.25;
export const XMAS_GIFT_AUTO_OPEN_SEC = 0.4;
export const XMAS_GIFT_FRAME_DURATION_SEC = 0.11; // 110ms/frame across giftFrames[0..3]
export const XMAS_HAT_GLOW_DURATION_SEC = 0.6;
export const XMAS_SNOW_BURST_COUNT = 15;

export interface JonesQuizQuestion {
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
}

export const JONES_NAME = 'Jones';
export const JONES_GREETING_TEXT = 'Anh bạn! Đã lâu rồi tôi mới lại gặp một cá thể khủng long như cậu!';
export const JONES_PASS_TEXT = 'Cậu thật thông minh, tôi sẽ đi cùng cậu!';
export const JONES_FAIL_TEXT = 'Haha, chưa đúng lắm đâu! Cậu cứ quan sát kỹ tôi rồi thử lại nhé!';

export const JONES_QUIZ_QUESTIONS: readonly JonesQuizQuestion[] = [
  {
    question: 'Tôi là loài cá gì?',
    options: ['Cá lóc', 'Cá diêu hồng', 'Cá mập'],
    correctIndex: 2,
  },
  {
    question: 'Tôi đang cầm cái gì?',
    options: ['Cây đinh ba', 'Kiếm', 'Khiên'],
    correctIndex: 0,
  },
  {
    question: 'Thứ trên đầu tôi là gì?',
    options: ['Chiếc mũ', 'Con chim', 'Khẩu súng'],
    correctIndex: 1,
  },
];

export const JONES_AMBIENT_LINES: readonly string[] = [
  'Chủng tộc của tôi vốn sống dưới nước, nhưng đã bị biến đổi và mọc ra tay chân kể từ khi đế quốc ấy sụp đổ và cuộc nội chiến nổ ra...',
  'Nhìn này, tay tôi... tôi có hẳn đôi tay như thế này đấy, vẫn thấy lạ lẫm thật!',
  'Chậc, con chim trên đầu tôi không biết nó đã đi bậy ở bao nhiêu chỗ trên cái thế giới hoang tàn này rồi nữa!',
];

export const JONES_AMBIENT_FIRST_DELAY_SEC = 14;
export const JONES_AMBIENT_MIN_INTERVAL_SEC = 75;
export const JONES_AMBIENT_MAX_INTERVAL_SEC = 125;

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

export interface PuddleEllipse {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export const LV3_MAIN_PUDDLES: readonly PuddleEllipse[] = [
  { x: 600, y: 576, rx: 64, ry: 30 },
  { x: 769, y: 559, rx: 46, ry: 22 },
  { x: 1020, y: 564, rx: 50, ry: 24 },
  { x: 1314, y: 578, rx: 76, ry: 30 },
  { x: 1495, y: 584, rx: 58, ry: 24 },
  { x: 1792, y: 573, rx: 68, ry: 28 },
  { x: 2098, y: 581, rx: 48, ry: 24 },
  { x: 2218, y: 570, rx: 50, ry: 24 },
  { x: 2544, y: 578, rx: 92, ry: 28 },
  { x: 2716, y: 581, rx: 50, ry: 24 },
  { x: 3038, y: 568, rx: 74, ry: 28 },
  { x: 3360, y: 579, rx: 60, ry: 26 },
  { x: 3480, y: 569, rx: 78, ry: 30 },
  { x: 3730, y: 575, rx: 52, ry: 24 },
  { x: 3948, y: 582, rx: 52, ry: 24 },
];

export const LV3_BRANCH_PUDDLES: readonly PuddleEllipse[] = [
  { x: 420, y: 572, rx: 76, ry: 28 },
  { x: 860, y: 584, rx: 88, ry: 32 },
  { x: 1290, y: 564, rx: 72, ry: 26 },
  { x: 1680, y: 580, rx: 94, ry: 32 },
];

export function isPointInLevel3Puddle(
  x: number,
  y: number,
  zone: Level3Zone
): PuddleEllipse | null {
  const list = zone === 'branch' ? LV3_BRANCH_PUDDLES : LV3_MAIN_PUDDLES;
  for (const p of list) {
    const nx = (x - p.x) / p.rx;
    const ny = (y - p.y) / p.ry;
    if (nx * nx + ny * ny <= 1) {
      return p;
    }
  }
  return null;
}

export function isNearLevel3BranchEntrance(x: number, y: number): boolean {
  return Math.abs(x - LV3_BRANCH_TRIGGER_X) <= 135 && y <= LV3_ROAD_MIN_Y + 95;
}

export function shouldAutoEnterLevel3Branch(x: number, y: number): boolean {
  return Math.abs(x - LV3_BRANCH_TRIGGER_X) <= 68 && y <= 462;
}

export function isNearLevel3BranchReturn(x: number): boolean {
  return x <= LV3_BRANCH_RETURN_X + 105;
}

export function evaluateJonesQuizAnswer(
  questionIndex: number,
  selectedOption: number,
  currentScore: number
): { isCorrect: boolean; nextScore: number; isComplete: boolean; passed: boolean } {
  const q = JONES_QUIZ_QUESTIONS[questionIndex];
  const isCorrect = Boolean(q && selectedOption === q.correctIndex);
  const nextScore = isCorrect ? currentScore + 1 : currentScore;
  const isComplete = questionIndex >= JONES_QUIZ_QUESTIONS.length - 1;
  return {
    isCorrect,
    nextScore,
    isComplete,
    passed: nextScore >= 2,
  };
}

export function getNextJonesAmbientLine(currentIndex: number): { text: string; nextIndex: number } {
  const idx = ((currentIndex % JONES_AMBIENT_LINES.length) + JONES_AMBIENT_LINES.length) % JONES_AMBIENT_LINES.length;
  return {
    text: JONES_AMBIENT_LINES[idx],
    nextIndex: (idx + 1) % JONES_AMBIENT_LINES.length,
  };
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
  allowPassGate = false,
  level3Zone: Level3Zone = 'main'
): { x: number; y: number } {
  if (level === 1) {
    return clampRoadPosition(x, y, allowBridgeAbyss, allowPassGate);
  }
  if (level === 2) {
    return {
      x: clamp(x, LV2_RETURN_PORTAL_X - 24, allowPassGate ? LV2_EXIT_GATE_X + 24 : LV2_EXIT_GATE_X - 34),
      y: clamp(y, LV2_ROAD_MIN_Y, LV2_ROAD_MAX_Y),
    };
  }
  if (level3Zone === 'branch') {
    return {
      x: clamp(x, LV3_BRANCH_RETURN_X - 25, LV3_BRANCH_BUNKER_X + 80),
      y: clamp(y, LV3_BRANCH_ROAD_MIN_Y, LV3_BRANCH_ROAD_MAX_Y),
    };
  }
  const clampedX = clamp(x, LV3_RETURN_PORTAL_X - 22, allowPassGate ? LV3_EXIT_GATE_X + 42 : LV3_EXIT_GATE_X + 24);
  const minY = Math.abs(clampedX - LV3_BRANCH_TRIGGER_X) <= 78 ? LV3_BRANCH_ENTRY_MIN_Y : LV3_ROAD_MIN_Y;
  return {
    x: clampedX,
    y: clamp(y, minY, LV3_ROAD_MAX_Y),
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

export function applyLv3BossHit(
  hp: number,
  phase: 'p1' | 'transforming' | 'p2' | 'defeated',
  damage: number
): {
  nextHp: number;
  nextPhase: 'p1' | 'transforming' | 'p2' | 'defeated';
  triggeredPhase2: boolean;
  defeated: boolean;
} {
  if (phase === 'defeated' || phase === 'transforming') {
    return { nextHp: hp, nextPhase: phase, triggeredPhase2: false, defeated: phase === 'defeated' };
  }
  const nextHp = Math.max(0, hp - Math.max(0, damage));
  if (nextHp <= 0) {
    return { nextHp: 0, nextPhase: 'defeated', triggeredPhase2: false, defeated: true };
  }
  if (phase === 'p1' && nextHp <= LV3_BOSS_PHASE2_HP_THRESHOLD) {
    return { nextHp, nextPhase: 'transforming', triggeredPhase2: true, defeated: false };
  }
  return { nextHp, nextPhase: phase, triggeredPhase2: false, defeated: false };
}

export function getLv3BossRetrieveDuration(phase: 'p1' | 'transforming' | 'p2' | 'defeated'): number {
  return phase === 'p2' ? LV3_BOSS_RETRIEVE_TIME_P2 : LV3_BOSS_RETRIEVE_TIME_P1;
}

export function applyLv3MinionHit(hp: number, damage: number): { nextHp: number; defeated: boolean } {
  const nextHp = Math.max(0, hp - Math.max(0, damage));
  return { nextHp, defeated: nextHp <= 0 };
}

export function getMeleeWeaponDamage(weapon: 'dagger' | 'sword' | 'bare'): number {
  if (weapon === 'dagger') return STEEL_DAGGER_MELEE_DAMAGE;
  if (weapon === 'sword') return OLD_SWORD_MELEE_DAMAGE;
  return REX_PUNCH_DAMAGE;
}

export function getPrimaryAttackCooldown(hasDagger: boolean): number {
  return hasDagger
    ? Math.max(1, PLAYER_PUNCH_COOLDOWN_SEC - STEEL_DAGGER_COOLDOWN_REDUCTION_SEC)
    : PLAYER_PUNCH_COOLDOWN_SEC;
}
