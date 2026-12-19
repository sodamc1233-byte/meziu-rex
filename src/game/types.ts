export type GameState = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';

export type LevelId = 1 | 2 | 3;

export type Level3Zone = 'main' | 'branch';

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
  kind:
    | 'dust'
    | 'leaf'
    | 'sparkle'
    | 'shell'
    | 'ring'
    | 'smoke'
    | 'feather'
    | 'rock'
    | 'laser'
    | 'ripple'
    | 'splash';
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

export type JonesMode = 'waiting' | 'approaching' | 'greeting' | 'quiz' | 'result' | 'joined' | 'declined';

export type JonesAnimState = 'idle' | 'run' | 'attack';

export type SpoonbillMode = 'perched' | 'flying' | 'diving_attack' | 'returning';

export interface JonesEntity {
  active: boolean;
  mode: JonesMode;
  level: LevelId;
  level3Zone: Level3Zone;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  animState: JonesAnimState;
  animTime: number;
  attackTimer: number;
  attackCooldown: number;
  didAttackHit: boolean;
  gestureTimer: number;
  quizIndex: number;
  quizScore: number;
  quizFeedback: string | null;
  quizFeedbackTimer: number;
  quizPassed: boolean | null;
  ambientTimer: number;
  ambientIndex: number;
  ambientText: string | null;
  ambientShowTimer: number;
  ambientMaxTimer: number;
}

export interface SpoonbillEntity {
  mode: SpoonbillMode;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetSide: 1 | -1;
  attackProgress: number;
  flapPhase: number;
  facingRight: boolean;
  didHit: boolean;
  targetKind: 'boss' | 'ptero' | null;
  targetPteroId: number | null;
}

export interface JonesDialogueHud {
  mode: 'greeting' | 'quiz' | 'result';
  text: string;
  questionIndex: number;
  totalQuestions: number;
  options: string[];
  score: number;
  feedback: string | null;
  passed: boolean | null;
  selectedOption: number | null;
}

export type Lv3BossPhase = 'p1' | 'transforming' | 'p2' | 'defeated';

export type Lv3BossState =
  | 'idle'
  | 'approach'
  | 'slash'
  | 'leap_over'
  | 'somersault_dive'
  | 'throw_dagger'
  | 'retrieve_dagger'
  | 'bite'
  | 'pain';

export interface Lv3BossEntity {
  name: string;
  hp: number;
  maxHp: number;
  phase: Lv3BossPhase;
  state: Lv3BossState;
  armed: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facingRight: boolean;
  stateTimer: number;
  stateDuration: number;
  attackCooldown: number;
  summonCooldown: number;
  didHitThisAction: boolean;
  hitFlashTimer: number;
  animTime: number;
  somersaultStartX: number;
  somersaultTargetX: number;
  leapStartX: number;
  leapTargetX: number;
  leapStartY: number;
  leapTargetY: number;
}

export interface Lv3MinionEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  state: 'emerge' | 'chase' | 'bite';
  stateTimer: number;
  biteCooldown: number;
  didBiteHit: boolean;
  hitFlashTimer: number;
  facingRight: boolean;
  animTime: number;
}

export interface Lv3GroundDagger {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  vr: number;
  state: 'flying' | 'embedded';
  owner: 'boss_throw' | 'dropped' | 'player_throw';
  didHitPlayer: boolean;
  didHitEnemy: boolean;
  pickupDelay: number;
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
  level3Zone: Level3Zone;
  inventory: ItemId[];
  selectedSlot: number | null;
  hasSword: boolean;
  hasDagger: boolean;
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
  stageBannerText: string | null;
  stageBannerAlpha: number;
  branchActionPrompt: string | null;
  branchActionKind: 'enter_branch' | 'exit_branch' | null;
  jonesJoined: boolean;
  jonesDialogue: JonesDialogueHud | null;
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
  lv3BossCutsceneActive: boolean;
  lv3BossQuote: string | null;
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
