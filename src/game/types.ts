export type GameState = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';

export type LevelId = 1 | 2;

export type ItemId = 'key' | 'bulb' | 'book' | 'sword';

export type ActionType =
  | 'idle'
  | 'walk'
  | 'jump'
  | 'punch'
  | 'kick'
  | 'tailwhip'
  | 'slash_left'
  | 'slash_right'
  | 'slash_up'
  | 'slash_down'
  | 'fall';

export type SlashDirection = 'left' | 'right' | 'up' | 'down';

export type PterodactylPhase = 'cruise' | 'telegraph' | 'diving' | 'ascend' | 'defeated';

export type PterodactylAttackPattern = 'vertical' | 'diag_lr' | 'diag_rl';

export type BossPhase = 'primal' | 'transforming' | 'cyber' | 'defeated';

export type BossState =
  | 'idle'
  | 'walk'
  | 'roar'
  | 'tail_smash'
  | 'roll_charge'
  | 'transform'
  | 'laser_fire';

export interface WorldItem {
  id: ItemId;
  name: string;
  level: LevelId;
  x: number;
  y: number;
  z: number; // height above ground
  vx: number;
  vy: number;
  vz: number;
  rotation: number;
  vr: number;
  bounces: number;
  collected: boolean;
  spawnTime: number;
  pickupDelay: number; // delay before auto-pickup after dropping
}

export type SwordGroundState = 'dropped' | 'thrown_air' | 'planted' | 'picking_up';

export interface WorldSword {
  active: boolean; // present on the ground / mid-air (false while equipped by Rex)
  level: LevelId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotation: number;
  vr: number;
  state: SwordGroundState;
  pickupDelay: number;
  didThrownHit: boolean;
}

export interface BossRock {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  rotation: number;
  vr: number;
  active: boolean;
  hasHitPlayer: boolean;
  mode: 'falling' | 'flying' | 'rolling';
}

export interface BossLaserState {
  active: boolean;
  charging: boolean;
  firing: boolean;
  originX: number;
  originY: number;
  dir: 1 | -1;
  hitX: number | null;
  targetY: number;
  timer: number;
  hasHitPlayer: boolean;
  appliedTargets: string[];
}

export interface Lv2CoverObstacle {
  id: string;
  kind: 'palm' | 'bush';
  x: number;
  y: number;
  variant: 0 | 1;
  laserHits: number;
  status: 'standing' | 'falling' | 'destroyed';
  fallDir: 1 | -1;
  fallAngle: number;
  fallVel: number;
  fallAlpha: number;
  didThud: boolean;
  scorchTimer: number; // 8s temporary char on trunk/leaves after hit
  permanentFloorScorch: boolean; // permanent crater/soot on road once broken
}

export type GateAnimPhase = 'locked' | 'key_insert' | 'key_turn' | 'opening' | 'open';

export interface BossEntity {
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  hp: number;
  maxHp: number;
  phase: BossPhase;
  state: BossState;
  stateTimer: number;
  stateDuration: number;
  didAttackHit: boolean;
  didSpawnRocks: boolean;
  hitFlashTimer: number;
  stepDustAcc: number;
  animTime: number;
  transformStage: number;
}

export interface Particle {
  active: boolean;
  kind: 'dust' | 'leaf' | 'sparkle' | 'shell' | 'ring' | 'smoke' | 'feather' | 'rock' | 'laser';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
  color: string;
}

export interface CloudEntity {
  x: number;
  y: number;
  scale: number;
  speed: number;
  variant: number;
  alpha: number;
}

export interface PterodactylEntity {
  id: number;
  x: number;
  y: number;
  speed: number;
  scale: number;
  isSilhouette: boolean;
  flapPhase: number;
  flapSpeed: number;
  bobAmp: number;
  bobFreq: number;
  variant: number;
  // Combat & AI state
  hp: number;
  maxHp: number;
  phase: PterodactylPhase;
  aggroRolled: boolean;
  telegraphTimer: number;
  attackPattern: PterodactylAttackPattern;
  attackStartX: number;
  attackStartY: number;
  attackTargetX: number;
  attackTargetY: number;
  attackProgress: number;
  didHitThisPass: boolean;
  hitFlashTimer: number;
  hitCooldownTimer: number;
}

export interface DialogueState {
  text: string;
  speaker: string;
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
  phase: BossPhase;
  state: BossState;
}

export interface HudSnapshot {
  state: GameState;
  level: LevelId;
  steps: number;
  maxSteps: number;
  inventory: ItemId[];
  selectedSlot: number | null;
  hasSword: boolean;
  hasBook: boolean;
  bookReaderOpen: boolean;
  bookPage: 1 | 2 | 3;
  playerHp: number;
  playerMaxHp: number;
  boss: BossHudInfo | null;
  elapsedSec: number;
  bestTimeSec: number | null;
  respawnCountdown: number;
  dialogue: string | null;
  speaker: string | null;
  hintPrompt: string | null;
  muted: boolean;
  treeLooted: boolean;
  gateUnlocked: boolean;
  bossDefeated: boolean;
  comboWindowActive: boolean;
  deathReason: string | null;
  wingBuffSec: number;
  pteroDefeatedCount: number;
  loreQuote: string | null;
  punchCooldownSec: number;
  kickCooldownSec: number;
  tailWhipCooldownSec: number;
  bossIntroActive: boolean;
  bossIntroRemainingSec: number;
  bossDefeatActive: boolean;
  bossDefeatRemainingSec: number;
}

export interface InputSnapshot {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  punchPressed: boolean;
  kickPressed: boolean;
}
