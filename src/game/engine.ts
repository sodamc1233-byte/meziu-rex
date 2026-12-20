import { createFallbackGameAssets, loadGameAssets, type GameAssets } from './assets';
import { SoundEngine } from './audio';
import {
  BOOK_X,
  BOOK_Y,
  BOSS_DEFEAT_DURATION_SEC,
  BOSS_DEFEAT_SLOW_TIMESCALE,
  BOSS_HIT_DAMAGE_TO_PLAYER,
  BOSS_INTRO_DURATION_SEC,
  BOSS_LORE_QUOTE,
  BOSS_MAX_HP,
  BOSS_NAME,
  BOSS_PROXIMITY_MUSIC_DIST,
  BRIDGE_END_X,
  BRIDGE_MAX_Y,
  BRIDGE_MIN_Y,
  BRIDGE_START_X,
  GATE_X,
  GATE_Y,
  HAT_CONFIG,
  ITEM_MAGNET_ACCEL,
  ITEM_MAGNET_RADIUS,
  ITEM_METADATA,
  JONES_AMBIENT_FIRST_DELAY_SEC,
  JONES_AMBIENT_MAX_INTERVAL_SEC,
  JONES_AMBIENT_MIN_INTERVAL_SEC,
  JONES_FAIL_TEXT,
  JONES_GREETING_TEXT,
  JONES_NAME,
  JONES_PASS_TEXT,
  JONES_QUIZ_QUESTIONS,
  JONES_SCALE_DEFAULT,
  JONES_SCALE_LV3,
  JONES_SPAWN_X,
  JONES_SPAWN_Y,
  LEFT_TREE_X,
  LEFT_TREE_Y,
  LV2_BOOK_SPAWN_X,
  LV2_BOOK_SPAWN_Y,
  LV2_BOSS_SPAWN_X,
  LV2_BOSS_SPAWN_Y,
  LV2_EXIT_GATE_X,
  LV2_EXIT_GATE_Y,
  LV2_PLAYER_MAX_HP,
  LV2_RETURN_PORTAL_X,
  LV2_RETURN_PORTAL_Y,
  LV2_ROAD_MAX_Y,
  LV2_ROAD_MIN_Y,
  LV2_START_X,
  LV2_START_Y,
  LV2_SWORD_SPAWN_X,
  LV2_SWORD_SPAWN_Y,
  LV2_WORLD_WIDTH,
  LV3_BOSS_F2_QUOTE,
  LV3_BOSS_MAX_HP,
  LV3_BOSS_NAME,
  LV3_BOSS_SCALE,
  LV3_BOSS_SPAWN_X,
  LV3_BOSS_SPAWN_Y,
  LV3_BOSS_SUMMON_COOLDOWN_SEC,
  LV3_BOSS_SUMMON_SPOTS,
  LV3_BOSS_TRANSFORM_DURATION_SEC,
  LV3_BRANCH_RETURN_X,
  LV3_BRANCH_ROAD_MAX_Y,
  LV3_BRANCH_ROAD_MIN_Y,
  LV3_BRANCH_START_X,
  LV3_BRANCH_START_Y,
  LV3_BRANCH_TRIGGER_X,
  LV3_BRANCH_TRIGGER_Y,
  LV3_BRANCH_WORLD_WIDTH,
  LV3_DEFAULT_PLAYER_SCALE,
  LV3_EXIT_GATE_X,
  LV3_EXIT_GATE_Y,
  LV3_MAIN_WORLD_WIDTH,
  LV3_MINION_MAX_HP,
  LV3_MINION_SCALE,
  LV3_PLAYER_SCALE,
  LV3_RETURN_PORTAL_X,
  LV3_RETURN_PORTAL_Y,
  LV3_ROAD_MAX_Y,
  LV3_ROAD_MIN_Y,
  LV3_START_X,
  LV3_START_Y,
  NORMAL_GRAVITY,
  OLD_SWORD_MELEE_DAMAGE,
  OLD_SWORD_THROW_DAMAGE,
  PLAYER_KICK_COOLDOWN_SEC,
  PLAYER_PUNCH_COOLDOWN_SEC,
  PLAYER_TAILWHIP_COOLDOWN_SEC,
  PTERODACTYL_MAX_HP,
  PTERODACTYL_TELEGRAPH_SEC,
  REX_KICK_DAMAGE,
  REX_PUNCH_DAMAGE,
  REX_TAILWHIP_DAMAGE,
  RIGHT_TREE_X,
  RIGHT_TREE_Y,
  ROAD_MAX_Y,
  ROAD_MIN_Y,
  SANTA_HAT_STORAGE_KEY,
  STAGE_BANNER_DURATION_SEC,
  START_X,
  START_Y,
  STATUE_X,
  STATUE_Y,
  STEEL_DAGGER_MELEE_DAMAGE,
  STEEL_DAGGER_THROW_DAMAGE,
  WING_BUFF_DURATION_SEC,
  WING_GRAVITY,
  WING_SPEED_MULTIPLIER,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  XMAS_GIFT_AUTO_OPEN_SEC,
  XMAS_GIFT_FRAME_DURATION_SEC,
  XMAS_HAT_GLOW_DURATION_SEC,
  XMAS_SNOW_BURST_COUNT,
  XMAS_TREE_KICK_DURATION_SEC,
  addItemToInventory,
  advanceBookPageLeft,
  applyBossHit,
  applyLaserHitToPalm,
  applyLv3BossHit,
  applyLv3MinionHit,
  applyPlayerBite,
  applyPlayerLevel2Damage,
  applyPterodactylDamage,
  canTriggerPrimaryAttack,
  canUnlockGate,
  checkHitboxOverlap,
  clamp,
  clampLevelRoadPosition,
  computeMagnetPull,
  dropInventorySlot,
  evaluateJonesQuizAnswer,
  evaluatePterodactylAttackHit,
  getLv3BossRetrieveDuration,
  getNextJonesAmbientLine,
  getPrimaryAttackCooldown,
  isNearLevel3BranchEntrance,
  isNearLevel3BranchReturn,
  isOverAbyss,
  isPointInLevel3Puddle,
  pickBoulderCount,
  pickPterodactylAttackPattern,
  removeItemFromInventory,
  resolveCoverObstacleCollision,
  resolveKickOrTailWhipCooldown,
  resolveLaserBeamImpact,
  resolveSlashDirection,
  retreatBookPageRight,
  rollPterodactylAggro,
  shouldAutoEnterLevel3Branch,
  type LaserCoverTarget,
} from './rules';
import type {
  ActionType,
  BossEntity,
  BossLaserState,
  BossRock,
  CloudEntity,
  DialogueState,
  GameState,
  GateAnimPhase,
  HudSnapshot,
  ItemId,
  JonesDialogueHud,
  JonesEntity,
  Level3Zone,
  LevelId,
  Lv2CoverObstacle,
  Lv3BossEntity,
  Lv3GroundDagger,
  Lv3MinionEntity,
  Particle,
  PterodactylEntity,
  SlashDirection,
  SpoonbillEntity,
  WorldItem,
  WorldSword,
} from './types';

type HatchPhase = 'idle_egg' | 'wobble' | 'pop' | 'fading' | 'done';

const PARTICLE_POOL_SIZE = 280;

export class MeziuGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound = new SoundEngine();
  private assets: GameAssets | null = null;
  private onHudChange: (hud: HudSnapshot) => void;

  private rafId = 0;
  private lastTimestamp = 0;
  private destroyed = false;

  // Game State Machine & Level Tracking
  private state: GameState = 'title';
  private currentLevel: LevelId = 1;
  private level3Zone: Level3Zone = 'main';
  private lv3BranchSavedX = LV3_BRANCH_TRIGGER_X;
  private lv3BranchSavedY = LV3_BRANCH_TRIGGER_Y + 28;
  private elapsedSec = 0;
  private bestTimeSec: number | null = null;
  private respawnCountdown = 0;
  private deathReason: string | null = null;
  private portalCooldown = 0;

  // Player state
  private px = START_X;
  private py = START_Y;
  private pz = 0; // vertical jump height above road
  private vz = 0;
  private facingRight = true;
  private vx = 0;
  private vy = 0;
  private walkDistAcc = 0;
  private stepToggle = false;
  private squashX = 1;
  private squashY = 1;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;

  // Combat, Level 2 HP, Sword & Wing Buff
  private actionTimer = 0;
  private actionDuration = 0.24;
  private currentAction: ActionType = 'idle';
  private spinAngle = 0;
  private kickCount = 0;
  private lastKickTime = -10;
  private simTime = 0;
  private punchCooldownTimer = 0;
  private kickCooldownTimer = 0;
  private tailWhipCooldownTimer = 0;
  private magnetSfxCooldown = 0;
  private playerBitesTaken = 0;
  private playerHp = LV2_PLAYER_MAX_HP;
  private invulnTimer = 0;
  private wingBuffTimer = 0;
  private airFlapsRemaining = 0;
  private pteroDefeatedCount = 0;
  private nextPteroId = 1;

  // Level 2 Bone Sword & Boss State
  private hasSword = false;
  private worldSword: WorldSword = {
    active: false,
    level: 2,
    x: LV2_SWORD_SPAWN_X,
    y: LV2_SWORD_SPAWN_Y,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rotation: 0,
    vr: 0,
    state: 'dropped',
    pickupDelay: 0,
    didThrownHit: false,
  };
  private lv2Initialized = false;
  private boss: BossEntity | null = null;
  private bossRocks: BossRock[] = [];
  private nextRockId = 1;
  private bossLaser: BossLaserState = {
    active: false,
    charging: false,
    firing: false,
    originX: 0,
    originY: 0,
    dir: -1,
    hitX: null,
    targetY: LV2_BOSS_SPAWN_Y,
    timer: 0,
    hasHitPlayer: false,
    appliedTargets: [],
  };
  private lv2CoverObstacles: Lv2CoverObstacle[] = [];
  private lv2ExitGateOpenProgress = 0;
  private bossDefeated = false;
  private bossDefeatTimer = 0;
  private bossDefeatAlpha = 1;
  private bossIntroTimer = 0;
  private bossIntroStage = -1;
  private bossIntroCompleted = false;
  private skipBossIntroRequested = false;
  private lv2VictoryDelay = 0;
  private loreQuote: string | null = null;

  // Level 3 Swamp Betrayer Boss, Puddle Minions & Steel Dagger
  private hasDagger = false;
  private lv3Boss: Lv3BossEntity | null = null;
  private lv3BossDefeated = false;
  private lv3BossTransformTimer = 0;
  private lv3BossQuote: string | null = null;
  private lv3Minions: Lv3MinionEntity[] = [];
  private nextLv3MinionId = 1;
  private lv3Dagger: Lv3GroundDagger = {
    active: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    rot: 0,
    vr: 0,
    state: 'embedded',
    owner: 'boss_throw',
    didHitPlayer: false,
    didHitEnemy: false,
    pickupDelay: 0,
  };

  // Christmas Tree -> Gift Box -> Equippable Santa Hat Event
  private hasSantaHat = (() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem(SANTA_HAT_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  })();
  private santaHatGlowTimer = 0;
  private xmasTrees: Record<
    1 | 3,
    { x: number; y: number; phase: 'idle' | 'kicking' | 'empty'; timer: number }
  > = {
    1: { x: 468, y: 556, phase: 'idle', timer: 0 },
    3: { x: 440, y: 558, phase: 'idle', timer: 0 },
  };
  private xmasGift: {
    active: boolean;
    level: 1 | 3;
    phase: 'bounce' | 'waiting' | 'opening';
    x: number;
    y: number;
    z: number;
    vx: number;
    vz: number;
    timer: number;
    frameIdx: number;
  } = {
    active: false,
    level: 1,
    phase: 'bounce',
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vz: 0,
    timer: 0,
    frameIdx: 0,
  };
  private xmasFlyingHat: {
    active: boolean;
    startX: number;
    startY: number;
    ctrlX: number;
    ctrlY: number;
    t: number;
    duration: number;
  } = {
    active: false,
    startX: 0,
    startY: 0,
    ctrlX: 0,
    ctrlY: 0,
    t: 0,
    duration: 0.72,
  };
  private xmasAmbientSnow: Array<{
    level: 1 | 3;
    dx: number;
    y: number;
    vy: number;
    driftAmp: number;
    driftFreq: number;
    phase: number;
    size: number;
    alpha: number;
    maxY: number;
  }> = (() => {
    const flakes: Array<{
      level: 1 | 3;
      dx: number;
      y: number;
      vy: number;
      driftAmp: number;
      driftFreq: number;
      phase: number;
      size: number;
      alpha: number;
      maxY: number;
    }> = [];
    for (const level of [1, 3] as const) {
      const baseMaxY = level === 1 ? 584 : 588;
      for (let i = 0; i < 44; i++) {
        flakes.push({
          level,
          dx: (Math.random() - 0.5) * 540,
          y: 20 + Math.random() * (baseMaxY - 20),
          vy: 28 + Math.random() * 34,
          driftAmp: 12 + Math.random() * 18,
          driftFreq: 0.9 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          size: 1.6 + Math.random() * 2.8,
          alpha: 0.45 + Math.random() * 0.45,
          maxY: baseMaxY - 12 + Math.random() * 26,
        });
      }
    }
    return flakes;
  })();

  // Companion NPC "Jones" & Independent Spoonbill Bird AI
  private jones: JonesEntity = {
    active: true,
    mode: 'waiting',
    level: 3,
    level3Zone: 'branch',
    x: JONES_SPAWN_X,
    y: JONES_SPAWN_Y,
    vx: 0,
    vy: 0,
    facingRight: false,
    animState: 'idle',
    animTime: 0,
    attackTimer: 0,
    attackCooldown: 0,
    didAttackHit: false,
    gestureTimer: 0,
    quizIndex: 0,
    quizScore: 0,
    quizFeedback: null,
    quizFeedbackTimer: 0,
    quizPassed: null,
    ambientTimer: JONES_AMBIENT_FIRST_DELAY_SEC,
    ambientIndex: 0,
    ambientText: null,
    ambientShowTimer: 0,
    ambientMaxTimer: 6.8,
  };
  private jonesSelectedOption: number | null = null;
  private jonesZoomActive = false;
  private spoonbill: SpoonbillEntity = {
    mode: 'perched',
    x: JONES_SPAWN_X,
    y: JONES_SPAWN_Y - 104,
    startX: JONES_SPAWN_X,
    startY: JONES_SPAWN_Y - 104,
    targetX: JONES_SPAWN_X,
    targetY: JONES_SPAWN_Y - 104,
    targetSide: 1,
    attackProgress: 0,
    flapPhase: 0,
    facingRight: false,
    didHit: false,
    targetKind: null,
    targetPteroId: null,
  };

  // Eye tracking & blink
  private gazeX = 1;
  private gazeY = 0;
  private blinkTimer = 2.6;
  private blinkDuration = 0;

  // Fall / defeat animation
  private fallVy = 0;
  private fallRot = 0;
  private fallAlpha = 1;

  // Intro egg hatch
  private hatchPhase: HatchPhase = 'idle_egg';
  private hatchTimer = 0;
  private eggAlpha = 1;
  private eggCrackLevel = 0;

  // World puzzle, Inventory & Book Reader state
  private leftTreeHits = 0;
  private leftTreeLooted = false;
  private leftTreeShake = 0;
  private rightTreeShake = 0;
  private gateUnlocked = false;
  private gateAnimPhase: GateAnimPhase = 'locked';
  private gateAnimTimer = 0;
  private gateOpenProgress = 0;
  private gateShake = 0;
  private lv1GateTransitionTimer = 0;
  private inventory: ItemId[] = [];
  private selectedSlot: number | null = null;
  private worldItems: WorldItem[] = [];
  private bookReaderOpen = false;
  private bookPage: 1 | 2 | 3 = 1;

  // Camera & CameraShake.cs equivalent
  private camX = 0;
  private camZoom = 1;
  private camFocusY = WORLD_HEIGHT * 0.5;
  private trauma = 0;
  private shakeTimer = 0;
  private shakeDuration = 0;
  private shakeMagnitude = 0;
  private hitstopTimer = 0;
  private hitFlashTimer = 0;

  // Dialogue, Auto-Fading Stage Banner & Contextual prompt
  private dialogue: DialogueState | null = null;
  private hintPrompt: string | null = null;
  private stageBannerText: string | null = null;
  private stageBannerTimer = 0;
  private branchActionPrompt: string | null = null;
  private branchActionKind: 'enter_branch' | 'exit_branch' | null = null;

  // Ambient & Enemy world entities
  private clouds: CloudEntity[] = [];
  private pterodactyls: PterodactylEntity[] = [];
  private particles: Particle[] = [];
  private particleCursor = 0;
  private smokeSpawnTimer = 0;
  private pteroSpawnTimer = 1.6;
  private windDir = 1;

  // Input hub
  private heldKeys = new Set<string>();
  private virtualHeld = { left: false, right: false, up: false, down: false };
  private virtualMoveVec = { x: 0, y: 0 };
  private edgeTriggers = { jump: false, punch: false, kick: false };
  private jumpHeld = false;

  // Resize tracking
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;
  private resizeObserver: ResizeObserver | null = null;
  private lastHudPushTime = 0;
  private needsPausedRender = true;
  private lastHudSignature = '';
  private godRaySprite: HTMLCanvasElement | null = null;
  private fogPuffSprite: HTMLCanvasElement | null = null;
  private throttleTimeoutId = 0;

  constructor(canvas: HTMLCanvasElement, onHudChange: (hud: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D context unavailable');
    this.ctx = context;
    this.onHudChange = onHudChange;

    try {
      const savedBest = localStorage.getItem('meziu_lv1_best_time');
      if (savedBest) this.bestTimeSec = parseFloat(savedBest);
    } catch {
      // ignore storage failure
    }

    this.initParticlePool();
    this.initAmbientEntities();
    this.bindEvents();
    this.updateCanvasSize();

    loadGameAssets()
      .then((assets) => {
        if (this.destroyed) return;
        this.assets = assets;
      })
      .catch((err) => {
        console.error('Failed to load game assets, using fallback:', err);
        if (this.destroyed) return;
        this.assets = createFallbackGameAssets();
      });

    this.syncBodyState();
    this.sound.startTitleMusic();
    this.pushHud(true);
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private getActiveWorldWidth(): number {
    if (this.currentLevel === 3) {
      return this.level3Zone === 'branch' ? LV3_BRANCH_WORLD_WIDTH : LV3_MAIN_WORLD_WIDTH;
    }
    return this.currentLevel === 2 ? LV2_WORLD_WIDTH : WORLD_WIDTH;
  }

  private getActiveRoadBounds(): { minY: number; maxY: number } {
    if (this.currentLevel === 3) {
      return this.level3Zone === 'branch'
        ? { minY: LV3_BRANCH_ROAD_MIN_Y, maxY: LV3_BRANCH_ROAD_MAX_Y }
        : { minY: LV3_ROAD_MIN_Y, maxY: LV3_ROAD_MAX_Y };
    }
    if (this.currentLevel === 2) {
      return { minY: LV2_ROAD_MIN_Y, maxY: LV2_ROAD_MAX_Y };
    }
    return { minY: ROAD_MIN_Y, maxY: ROAD_MAX_Y };
  }

  private initParticlePool(): void {
    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      kind: 'dust',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      alpha: 1,
      life: 0,
      maxLife: 1,
      rot: 0,
      vrot: 0,
      color: '#cbd1c0',
    }));
  }

  private clearParticles(): void {
    for (const p of this.particles) {
      p.active = false;
    }
  }

  private spawnParticle(opts: Partial<Particle> & { x: number; y: number; kind: Particle['kind'] }): void {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.kind = opts.kind;
    p.x = opts.x;
    p.y = opts.y;
    p.vx = opts.vx ?? 0;
    p.vy = opts.vy ?? 0;
    p.size = opts.size ?? 6;
    p.alpha = opts.alpha ?? 1;
    p.life = 0;
    p.maxLife = opts.maxLife ?? 0.8;
    p.rot = opts.rot ?? 0;
    p.vrot = opts.vrot ?? 0;
    p.color = opts.color ?? '#c8ceb8';
  }

  // CameraShake.cs equivalent: smooth decaying shake & hitstop
  public shake(duration: number, magnitude: number): void {
    this.shakeDuration = Math.max(0.05, duration);
    this.shakeTimer = this.shakeDuration;
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.trauma = Math.min(1, this.trauma + magnitude * 1.15);
  }

  public triggerHitStop(freezeDuration = 0.06): void {
    this.hitstopTimer = Math.max(this.hitstopTimer, freezeDuration);
  }

  private createPterodactyl(opts: {
    x: number;
    y: number;
    speed: number;
    scale: number;
    isSilhouette: boolean;
    flapPhase?: number;
    flapSpeed?: number;
    bobAmp?: number;
    bobFreq?: number;
    variant?: number;
  }): PterodactylEntity {
    return {
      id: this.nextPteroId++,
      x: opts.x,
      y: opts.y,
      speed: opts.speed,
      scale: opts.scale,
      isSilhouette: opts.isSilhouette,
      flapPhase: opts.flapPhase ?? Math.random() * Math.PI * 2,
      flapSpeed: opts.flapSpeed ?? (opts.isSilhouette ? 4.2 : 6.0),
      bobAmp: opts.bobAmp ?? (opts.isSilhouette ? 7 : 11),
      bobFreq: opts.bobFreq ?? 1.8,
      variant: opts.variant ?? 0,
      hp: PTERODACTYL_MAX_HP,
      maxHp: PTERODACTYL_MAX_HP,
      phase: 'cruise',
      aggroRolled: false,
      telegraphTimer: 0,
      attackPattern: 'vertical',
      attackStartX: opts.x,
      attackStartY: opts.y,
      attackTargetX: opts.x,
      attackTargetY: START_Y,
      attackProgress: 0,
      didHitThisPass: false,
      hitFlashTimer: 0,
      hitCooldownTimer: 0,
    };
  }

  private initAmbientEntities(): void {
    this.clouds = [
      { x: 180, y: 88, scale: 0.9, speed: 10, variant: 0, alpha: 0.72 },
      { x: 690, y: 125, scale: 0.72, speed: 7, variant: 1, alpha: 0.6 },
      { x: 1210, y: 74, scale: 1.05, speed: 12, variant: 2, alpha: 0.68 },
      { x: 1760, y: 132, scale: 0.82, speed: 8.5, variant: 3, alpha: 0.62 },
      { x: 2480, y: 95, scale: 0.88, speed: 9.5, variant: 4, alpha: 0.58 },
      { x: 3150, y: 118, scale: 0.78, speed: 8.0, variant: 1, alpha: 0.6 },
    ];

    this.pterodactyls = [
      this.createPterodactyl({
        x: 420,
        y: 120,
        speed: 44,
        scale: 0.36,
        isSilhouette: true,
        flapPhase: 0.4,
        flapSpeed: 4.5,
        bobAmp: 8,
        bobFreq: 1.6,
        variant: 0,
      }),
      this.createPterodactyl({
        x: 780,
        y: 158,
        speed: 68,
        scale: 0.56,
        isSilhouette: false,
        flapPhase: 1.2,
        flapSpeed: 6.2,
        bobAmp: 12,
        bobFreq: 2.1,
        variant: 0,
      }),
      this.createPterodactyl({
        x: 1380,
        y: 145,
        speed: -64,
        scale: 0.54,
        isSilhouette: false,
        flapPhase: 0.8,
        flapSpeed: 6.4,
        bobAmp: 10,
        bobFreq: 2.0,
        variant: 1,
      }),
      this.createPterodactyl({
        x: 1880,
        y: 95,
        speed: 38,
        scale: 0.32,
        isSilhouette: true,
        flapPhase: 2.1,
        flapSpeed: 4.1,
        bobAmp: 7,
        bobFreq: 1.5,
        variant: 1,
      }),
    ];
  }

  private updateCanvasSize = (): void => {
    const rect = this.canvas.parentElement?.getBoundingClientRect() ?? this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || window.innerWidth));
    const h = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.needsPausedRender = true;
  };

  private handleGlobalFirstGesture = (): void => {
    this.sound.unlock();
  };

  private handleContextMenu = (e: Event): void => {
    e.preventDefault();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('pointerdown', this.handleGlobalFirstGesture, { passive: true });
    window.addEventListener('contextmenu', this.handleContextMenu, { capture: true, passive: false });
    window.addEventListener('blur', this.handleWindowBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu, { passive: false });
    this.canvas.addEventListener('dragstart', this.handleContextMenu, { passive: false });

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(this.updateCanvasSize);
      this.resizeObserver.observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', this.updateCanvasSize);
    }
  }

  private handleWindowBlur = (): void => {
    this.clearInputs();
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearInputs();
    }
  };

  public clearInputs(): void {
    this.heldKeys.clear();
    this.virtualHeld = { left: false, right: false, up: false, down: false };
    this.virtualMoveVec = { x: 0, y: 0 };
    this.jumpHeld = false;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (code === 'KeyM') {
      if (!e.repeat) this.toggleMute();
      return;
    }

    if (this.state === 'title') {
      if (!e.repeat && (code === 'Enter' || code === 'Space')) {
        this.startGame();
      }
      return;
    }

    // Book Reader modal key controls
    if (this.bookReaderOpen) {
      if (!e.repeat) {
        if (code === 'ArrowLeft' || code === 'KeyA') {
          this.turnBookLeft();
        } else if (code === 'ArrowRight' || code === 'KeyD') {
          this.turnBookRight();
        } else if (code === 'KeyE' || code === 'Escape') {
          this.closeBookReader();
        }
      }
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (!e.repeat) {
        if (this.state === 'playing') this.pauseGame();
        else if (this.state === 'paused') this.resumeGame();
      }
      return;
    }

    if (code === 'KeyR' && !e.repeat) {
      if (this.state === 'playing' || this.state === 'paused' || this.state === 'gameover' || this.state === 'victory') {
        this.restartLevel();
      }
      return;
    }

    if (this.state !== 'playing') {
      if (!e.repeat && code === 'Enter' && (this.state === 'gameover' || this.state === 'victory')) {
        this.restartLevel();
      }
      return;
    }

    this.sound.unlock();
    if (this.bossIntroTimer > 0 || this.bossDefeatTimer > 0 || this.lv3BossTransformTimer > 0) return;

    const wasHeld = this.heldKeys.has(code);
    this.heldKeys.add(code);

    if (!wasHeld) {
      if (code === 'Space') {
        this.edgeTriggers.jump = true;
        this.jumpHeld = true;
      } else if (code === 'KeyJ') {
        this.edgeTriggers.punch = true;
      } else if (code === 'KeyK') {
        this.edgeTriggers.kick = true;
      } else if (code === 'KeyG') {
        if (!this.tryPickupOrStealLv3Dagger()) {
          this.throwSword();
        }
      } else if (code === 'KeyE') {
        this.handleContextInteract();
      } else if (code === 'KeyQ') {
        this.dropSelectedOrFirstSlot();
      } else if (code === 'Digit1') {
        this.selectInventorySlot(0);
      } else if (code === 'Digit2') {
        this.selectInventorySlot(1);
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
    if (e.code === 'Space') {
      this.jumpHeld = false;
    }
  };

  // Public Controls API for On-Screen 360° Joystick & Buttons
  public setVirtualDirection(dir: 'left' | 'right' | 'up' | 'down', active: boolean): void {
    this.virtualHeld[dir] = active;
    if (active) this.sound.unlock();
  }

  public setVirtualMoveVector(dx: number, dy: number): void {
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) {
      this.virtualMoveVec.x = 0;
      this.virtualMoveVec.y = 0;
      return;
    }
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    this.virtualMoveVec.x = Math.abs(dx) < 0.001 ? 0 : dx;
    this.virtualMoveVec.y = Math.abs(dy) < 0.001 ? 0 : dy;
    if (mag > 0.01) this.sound.unlock();
  }

  public triggerJump(pressed: boolean): void {
    this.sound.unlock();
    if (this.bossIntroTimer > 0 || this.bossDefeatTimer > 0 || this.lv3BossTransformTimer > 0) return;
    if (pressed) {
      this.edgeTriggers.jump = true;
      this.jumpHeld = true;
    } else {
      this.jumpHeld = false;
    }
  }

  public setSkipBossIntro(skip: boolean): void {
    this.skipBossIntroRequested = skip;
  }

  public triggerPunch(): void {
    this.sound.unlock();
    if (this.state === 'playing' && this.bossIntroTimer <= 0 && this.bossDefeatTimer <= 0 && this.lv3BossTransformTimer <= 0) {
      this.edgeTriggers.punch = true;
    }
  }

  public triggerKick(): void {
    this.sound.unlock();
    if (this.state === 'playing' && this.bossIntroTimer <= 0 && this.bossDefeatTimer <= 0 && this.lv3BossTransformTimer <= 0) {
      this.edgeTriggers.kick = true;
    }
  }

  public throwSword(): void {
    this.sound.unlock();
    if (this.state !== 'playing' || this.bossIntroTimer > 0 || this.bossDefeatTimer > 0 || this.lv3BossTransformTimer > 0) return;
    if (this.tryPickupOrStealLv3Dagger()) return;
    if (this.hasDagger) {
      this.throwSteelDagger();
      return;
    }
    if (!this.hasSword) return;
    this.hasSword = false;
    this.inventory = removeItemFromInventory(this.inventory, 'sword');
    if (this.selectedSlot !== null && !this.inventory[this.selectedSlot]) {
      this.selectedSlot = this.inventory.length > 0 ? 0 : null;
    }
    const dir = this.facingRight ? 1 : -1;
    this.worldSword = {
      active: true,
      level: this.currentLevel,
      x: this.px + dir * 24,
      y: this.py,
      z: 34 + this.pz,
      vx: dir * 560,
      vy: 0,
      vz: 145,
      rotation: 0,
      vr: dir * 18,
      state: 'thrown_air',
      pickupDelay: 0.55,
      didThrownHit: false,
    };
    this.sound.playSwordThrow();
    this.showDialogue('Meziu Rex', 'Ném Kiếm Xương!', 1.5);
    this.pushHud(true);
  }

  private tryPickupOrStealLv3Dagger(): boolean {
    if (this.currentLevel !== 3 || this.level3Zone !== 'main') return false;
    const dg = this.lv3Dagger;
    if (!dg.active || dg.state !== 'embedded' || dg.pickupDelay > 0) return false;
    const dist = Math.hypot(this.px - dg.x, this.py - dg.y);
    if (dist > 102) return false;

    const stoleFromBoss = dg.owner === 'boss_throw' && Boolean(this.lv3Boss && this.lv3Boss.phase !== 'defeated');
    dg.active = false;
    this.hasDagger = true;
    this.sound.playPickup();
    for (let i = 0; i < 12; i++) {
      this.spawnParticle({
        kind: 'sparkle',
        x: dg.x + (Math.random() - 0.5) * 24,
        y: dg.y - 16 + (Math.random() - 0.5) * 24,
        vx: (Math.random() - 0.5) * 160,
        vy: -40 - Math.random() * 110,
        size: 3.5 + Math.random() * 3,
        maxLife: 0.48,
        color: '#bae6fd',
      });
    }
    if (stoleFromBoss && this.lv3Boss) {
      if (this.lv3Boss.state === 'retrieve_dagger') {
        this.lv3Boss.state = 'approach';
        this.lv3Boss.stateTimer = 0;
      }
      this.showDialogue('Meziu Rex', 'Đã cướp được Dao Thủy Quái! (+1 Dame, -2s Hồi chiêu)', 2.6);
    } else {
      this.showDialogue('Meziu Rex', 'Đã nhặt Dao Thủy Quái! (+1 Dame, -2s Hồi chiêu)', 2.2);
    }
    this.pushHud(true);
    return true;
  }

  private throwSteelDagger(): void {
    this.hasDagger = false;
    const dir = this.facingRight ? 1 : -1;
    this.lv3Dagger = {
      active: true,
      x: this.px + dir * 24,
      y: this.py,
      z: 30 + this.pz,
      vx: dir * 690,
      vy: 0,
      vz: 130,
      rot: dir >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      vr: dir * 22,
      state: 'flying',
      owner: 'player_throw',
      didHitPlayer: false,
      didHitEnemy: false,
      pickupDelay: 0.38,
    };
    this.sound.playDaggerThrowWhoosh();
    this.showDialogue('Meziu Rex', 'Phi Dao Thủy Quái!', 1.2);
    this.pushHud(true);
  }

  public selectInventorySlot(slotIdx: number): void {
    const item = this.inventory[slotIdx];
    if (!item) {
      this.selectedSlot = null;
      this.pushHud(true);
      return;
    }
    this.selectedSlot = slotIdx;
    const meta = ITEM_METADATA[item];
    const extra = item === 'book' ? ' · Nhấn [E] để đọc, ấn 2 lần để thả.' : ' · Ấn 2 lần hoặc [Q] để thả ra đất.';
    this.showDialogue('Túi đồ', `${meta.label}: ${meta.desc}${extra}`, 3.0);
    this.pushHud(true);
  }

  public dropInventorySlotAtPlayer(slotIdx: number): void {
    this.sound.unlock();
    if (this.state !== 'playing') return;
    const res = dropInventorySlot(this.inventory, slotIdx);
    if (!res.droppedItem) return;

    this.inventory = res.nextSlots;
    if (this.selectedSlot !== null) {
      this.selectedSlot = this.inventory.length > 0 ? Math.min(this.selectedSlot, this.inventory.length - 1) : null;
    }
    if (res.droppedItem === 'book' && this.bookReaderOpen) {
      this.bookReaderOpen = false;
    }

    const dir = this.facingRight ? 1 : -1;
    const clampedPos = clampLevelRoadPosition(
      this.px + dir * 32,
      this.py,
      this.currentLevel,
      false,
      false,
      this.level3Zone
    );

    if (res.droppedItem === 'sword') {
      this.hasSword = false;
      this.worldSword = {
        active: true,
        level: this.currentLevel,
        x: clampedPos.x,
        y: clampedPos.y,
        z: 36,
        vx: dir * 155,
        vy: 0,
        vz: 145,
        rotation: 0,
        vr: dir * 12,
        state: 'thrown_air',
        pickupDelay: 1.55,
        didThrownHit: true,
      };
      this.sound.playItemDrop('sword');
      this.showDialogue('Thả vật phẩm', `Đã thả Kiếm Xương Cổ xuống Màn ${this.currentLevel}.`, 2.2);
      this.pushHud(true);
      return;
    }

    this.worldItems.push({
      id: res.droppedItem,
      name: ITEM_METADATA[res.droppedItem].label,
      level: this.currentLevel,
      x: clampedPos.x,
      y: clampedPos.y,
      z: 36,
      vx: dir * 65,
      vy: 0,
      vz: 130,
      rotation: 0,
      vr: dir * 6,
      bounces: 0,
      collected: false,
      spawnTime: this.simTime,
      pickupDelay: 1.35, // prevents immediate re-grab right after dropping
    });

    this.sound.playItemDrop(res.droppedItem);
    this.showDialogue('Thả vật phẩm', `Đã thả ${ITEM_METADATA[res.droppedItem].label} xuống Màn ${this.currentLevel}.`, 2.2);
    this.pushHud(true);
  }

  public dropSelectedOrFirstSlot(): void {
    if (this.inventory.length === 0) return;
    const idx = this.selectedSlot !== null && this.inventory[this.selectedSlot] ? this.selectedSlot : 0;
    this.dropInventorySlotAtPlayer(idx);
  }

  public toggleBookReader(): void {
    this.sound.unlock();
    if (!this.inventory.includes('book')) {
      this.showDialogue('Cuốn sách cổ', 'Hãy nhặt Cuốn sách cổ vào Túi đồ trước khi đọc!', 2.4);
      return;
    }
    if (this.bookReaderOpen) {
      this.closeBookReader();
    } else {
      this.clearInputs();
      this.bookReaderOpen = true;
      this.bookPage = 1;
      this.sound.playPageFlip();
      this.pushHud(true);
    }
  }

  public closeBookReader(): void {
    if (!this.bookReaderOpen) return;
    this.bookReaderOpen = false;
    this.sound.playPageFlip();
    this.pushHud(true);
  }

  public turnBookLeft(): void {
    if (!this.bookReaderOpen) return;
    const next = advanceBookPageLeft(this.bookPage);
    if (next !== this.bookPage) {
      this.bookPage = next;
      this.sound.playPageFlip();
      this.pushHud(true);
    }
  }

  public turnBookRight(): void {
    if (!this.bookReaderOpen) return;
    const prev = retreatBookPageRight(this.bookPage);
    if (prev !== this.bookPage) {
      this.bookPage = prev;
      this.sound.playPageFlip();
      this.pushHud(true);
    }
  }

  public toggleMute(): void {
    this.sound.unlock();
    this.sound.setMuted(!this.sound.isMuted());
    this.pushHud(true);
  }

  public startGame(): void {
    this.sound.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.sound.stopTitleMusic();
    this.resetWorldState(true);
    this.state = 'playing';
    this.syncBodyState();
    this.sound.startMusic();
    this.pushHud(true);
  }

  public restartLevel(): void {
    this.sound.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.sound.stopTitleMusic();
    if (this.currentLevel === 3) {
      this.lv3Boss = null;
      this.lv3BossDefeated = false;
      this.lv3BossTransformTimer = 0;
      this.lv3BossQuote = null;
      this.lv3Minions = [];
      this.lv3Dagger.active = false;
      this.hasDagger = false;
      this.enterLevel3(true, 'main');
    } else if (this.currentLevel === 2) {
      // Restart Level 2 cleanly: resets cover palms, boss, & sword
      this.lv2Initialized = false;
      this.boss = null;
      this.bossRocks = [];
      this.lv2CoverObstacles = [];
      this.lv2ExitGateOpenProgress = 0;
      this.bossDefeated = false;
      this.bossDefeatTimer = 0;
      this.bossDefeatAlpha = 1;
      this.bossIntroCompleted = false;
      this.bossIntroTimer = 0;
      this.bossIntroStage = -1;
      this.lv2VictoryDelay = 0;
      this.loreQuote = null;
      this.inventory = removeItemFromInventory(this.inventory, 'sword');
      this.hasSword = false;
      this.worldItems = this.worldItems.filter((it) => it.level !== 2);
      this.enterLevel2(true);
    } else {
      this.resetWorldState(true);
      this.state = 'playing';
      this.syncBodyState();
      this.sound.startMusic();
      this.pushHud(true);
    }
  }

  public enterLevel2FromModal(): void {
    this.sound.unlock();
    this.enterLevel2(true);
  }

  public respawnAtEgg(): void {
    this.sound.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.sound.stopTitleMusic();

    if (this.currentLevel === 3) {
      this.px = this.level3Zone === 'branch' ? LV3_BRANCH_START_X : LV3_START_X;
      this.py = this.level3Zone === 'branch' ? LV3_BRANCH_START_Y : LV3_START_Y;
      this.pz = 0;
      this.vz = 0;
      this.vx = 0;
      this.vy = 0;
      this.facingRight = true;
      this.fallVy = 0;
      this.fallRot = 0;
      this.fallAlpha = 1;
      this.deathReason = null;
      this.respawnCountdown = 0;
      this.actionTimer = 0;
      this.currentAction = 'idle';
      this.camZoom = 1;
      this.camFocusY = WORLD_HEIGHT * 0.5;
      this.playerHp = LV2_PLAYER_MAX_HP;
      this.invulnTimer = 1.2;
      this.portalCooldown = 1.2;
      this.lv3BossTransformTimer = 0;
      this.lv3BossQuote = null;
      this.lv3Minions = [];
      if (!this.lv3BossDefeated && this.lv3Boss) {
        this.lv3Boss.state = 'idle';
        this.lv3Boss.armed = true;
        this.lv3Boss.z = 0;
        this.lv3Boss.vx = 0;
        this.lv3Boss.vy = 0;
        this.lv3Boss.vz = 0;
        this.lv3Boss.x = Math.max(this.lv3Boss.x, LV3_BOSS_SPAWN_X - 180);
        this.lv3Dagger.active = false;
        this.hasDagger = false;
      }
      this.syncJonesWithPlayer(true);
      this.state = 'playing';
      this.syncBodyState();
      this.sound.startMusic();
      this.pushHud(true);
      return;
    }

    if (this.currentLevel === 2) {
      this.px = LV2_START_X;
      this.py = LV2_START_Y;
      this.pz = 0;
      this.vz = 0;
      this.vx = 0;
      this.vy = 0;
      this.facingRight = true;
      this.fallVy = 0;
      this.fallRot = 0;
      this.fallAlpha = 1;
      this.deathReason = null;
      this.respawnCountdown = 0;
      this.actionTimer = 0;
      this.currentAction = 'idle';
      this.punchCooldownTimer = 0;
      this.kickCooldownTimer = 0;
      this.tailWhipCooldownTimer = 0;
      this.bossIntroTimer = 0;
      this.bossIntroStage = -1;
      this.camZoom = 1;
      this.camFocusY = WORLD_HEIGHT * 0.5;
      this.playerHp = LV2_PLAYER_MAX_HP;
      this.invulnTimer = 1.4;
      this.portalCooldown = 1.2;
      this.bossRocks = [];
      this.bossLaser.active = false;
      if (this.boss && this.boss.phase !== 'defeated') {
        this.boss.x = Math.max(this.boss.x, LV2_BOSS_SPAWN_X - 120);
        this.boss.state = 'roar';
        this.boss.stateTimer = 0;
        this.boss.stateDuration = 1.0;
      }
      this.state = 'playing';
      this.syncBodyState();
      this.sound.startMusic();
      this.showDialogue('Meziu Rex', 'Hồi phục 10 máu! Hãy cẩn thận chiêu động đất và đá rơi của Giáp Sắt 1.3!', 3.2);
      this.pushHud(true);
      return;
    }

    this.px = START_X;
    this.py = START_Y;
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = true;
    this.fallVy = 0;
    this.fallRot = 0;
    this.fallAlpha = 1;
    this.deathReason = null;
    this.respawnCountdown = 0;
    this.actionTimer = 0;
    this.currentAction = 'idle';
    this.playerBitesTaken = 0;
    this.invulnTimer = 1.0;
    this.wingBuffTimer = 0;
    this.airFlapsRemaining = 0;
    this.squashX = 0.85;
    this.squashY = 1.18;
    for (const p of this.pterodactyls) {
      if (!p.isSilhouette && p.phase !== 'cruise') {
        p.phase = 'cruise';
        p.y = 135;
        p.aggroRolled = false;
      }
    }
    this.state = 'playing';
    this.syncBodyState();
    this.sound.startMusic();
    this.showDialogue('Meziu Rex', 'Suýt nữa thì mất mạng! Coi chừng cầu ván gỗ và khủng long bay!', 3.2);
    this.pushHud(true);
  }

  public pauseGame(): void {
    if (this.state !== 'playing') return;
    this.clearInputs();
    this.bookReaderOpen = false;
    this.state = 'paused';
    this.needsPausedRender = true;
    this.sound.stopMusic();
    this.syncBodyState();
    this.pushHud(true);
  }

  public resumeGame(): void {
    if (this.state !== 'paused') return;
    this.clearInputs();
    this.sound.stopTitleMusic();
    this.state = 'playing';
    this.needsPausedRender = true;
    this.sound.startMusic();
    this.syncBodyState();
    this.pushHud(true);
  }

  public returnToTitle(): void {
    this.clearInputs();
    this.sound.stopMusic();
    this.resetWorldState(false);
    this.state = 'title';
    this.syncBodyState();
    this.sound.startTitleMusic();
    this.pushHud(true);
  }

  private spawnLevel1BookIfNeeded(): void {
    this.worldItems.push({
      id: 'book',
      name: ITEM_METADATA.book.label,
      level: 1,
      x: BOOK_X,
      y: BOOK_Y,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rotation: 0,
      vr: 0,
      bounces: 0,
      collected: false,
      spawnTime: this.simTime - 1,
      pickupDelay: 0,
    });
  }

  private resetWorldState(withHatchIntro: boolean): void {
    this.clearInputs();
    this.clearParticles();
    this.currentLevel = 1;
    this.level3Zone = 'main';
    this.lv3BranchSavedX = LV3_BRANCH_TRIGGER_X;
    this.lv3BranchSavedY = LV3_BRANCH_TRIGGER_Y + 28;
    this.resetJonesState();
    this.px = START_X;
    this.py = START_Y;
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = true;
    this.squashX = 1;
    this.squashY = 1;
    this.fallVy = 0;
    this.fallRot = 0;
    this.fallAlpha = 1;
    this.elapsedSec = 0;
    this.respawnCountdown = 0;
    this.deathReason = null;
    this.portalCooldown = 0;
    this.actionTimer = 0;
    this.currentAction = 'idle';
    this.spinAngle = 0;
    this.kickCount = 0;
    this.lastKickTime = -10;
    this.punchCooldownTimer = 0;
    this.kickCooldownTimer = 0;
    this.tailWhipCooldownTimer = 0;
    this.magnetSfxCooldown = 0;
    this.playerBitesTaken = 0;
    this.playerHp = LV2_PLAYER_MAX_HP;
    this.invulnTimer = 0;
    this.wingBuffTimer = 0;
    this.airFlapsRemaining = 0;
    this.pteroDefeatedCount = 0;
    this.hasSword = false;
    this.lv2Initialized = false;
    this.boss = null;
    this.bossRocks = [];
    this.lv2CoverObstacles = [];
    this.lv2ExitGateOpenProgress = 0;
    this.bossLaser.active = false;
    this.bossDefeated = false;
    this.bossDefeatTimer = 0;
    this.bossDefeatAlpha = 1;
    this.bossIntroTimer = 0;
    this.bossIntroStage = -1;
    this.bossIntroCompleted = false;
    this.lv2VictoryDelay = 0;
    this.loreQuote = null;
    this.worldSword.active = false;
    this.hasDagger = false;
    this.lv3Boss = null;
    this.lv3BossDefeated = false;
    this.lv3BossTransformTimer = 0;
    this.lv3BossQuote = null;
    this.lv3Minions = [];
    this.lv3Dagger.active = false;
    this.santaHatGlowTimer = 0;
    this.xmasTrees = {
      1: { x: 468, y: 556, phase: 'idle', timer: 0 },
      3: { x: 440, y: 558, phase: 'idle', timer: 0 },
    };
    this.xmasGift.active = false;
    this.xmasFlyingHat.active = false;

    this.leftTreeHits = 0;
    this.leftTreeLooted = false;
    this.leftTreeShake = 0;
    this.rightTreeShake = 0;
    this.gateUnlocked = false;
    this.gateAnimPhase = 'locked';
    this.gateAnimTimer = 0;
    this.gateOpenProgress = 0;
    this.gateShake = 0;
    this.lv1GateTransitionTimer = 0;
    this.inventory = [];
    this.selectedSlot = null;
    this.worldItems = [];
    this.spawnLevel1BookIfNeeded();
    this.bookReaderOpen = false;
    this.bookPage = 1;
    this.dialogue = null;
    this.hintPrompt = null;
    this.stageBannerText = null;
    this.stageBannerTimer = 0;
    this.branchActionPrompt = null;
    this.branchActionKind = null;
    this.trauma = 0;
    this.shakeTimer = 0;
    this.shakeDuration = 0;
    this.shakeMagnitude = 0;
    this.hitstopTimer = 0;
    this.hitFlashTimer = 0;
    this.camX = 0;
    this.camZoom = 1;
    this.camFocusY = WORLD_HEIGHT * 0.5;
    this.initAmbientEntities();

    if (withHatchIntro) {
      this.hatchPhase = 'wobble';
      this.hatchTimer = 0;
      this.eggAlpha = 1;
      this.eggCrackLevel = 0;
      this.sound.playEggCrack();
    } else {
      this.hatchPhase = 'idle_egg';
      this.hatchTimer = 0;
      this.eggAlpha = 1;
      this.eggCrackLevel = 0;
    }
  }

  private initLv2CoverObstacles(): void {
    // Only standing coconut palms (no bushes) positioned cleanly along Level 2 cliff road (y: 428..508)
    this.lv2CoverObstacles = [
      {
        id: 'palm-1',
        kind: 'palm',
        x: 610,
        y: 462,
        variant: 0,
        laserHits: 0,
        status: 'standing',
        fallDir: 1,
        fallAngle: 0,
        fallVel: 0,
        fallAlpha: 1,
        didThud: false,
        scorchTimer: 0,
        permanentFloorScorch: false,
      },
      {
        id: 'palm-2',
        kind: 'palm',
        x: 920,
        y: 486,
        variant: 1,
        laserHits: 0,
        status: 'standing',
        fallDir: 1,
        fallAngle: 0,
        fallVel: 0,
        fallAlpha: 1,
        didThud: false,
        scorchTimer: 0,
        permanentFloorScorch: false,
      },
      {
        id: 'palm-3',
        kind: 'palm',
        x: 1215,
        y: 454,
        variant: 0,
        laserHits: 0,
        status: 'standing',
        fallDir: 1,
        fallAngle: 0,
        fallVel: 0,
        fallAlpha: 1,
        didThud: false,
        scorchTimer: 0,
        permanentFloorScorch: false,
      },
      {
        id: 'palm-4',
        kind: 'palm',
        x: 1730,
        y: 478,
        variant: 1,
        laserHits: 0,
        status: 'standing',
        fallDir: 1,
        fallAngle: 0,
        fallVel: 0,
        fallAlpha: 1,
        didThud: false,
        scorchTimer: 0,
        permanentFloorScorch: false,
      },
    ];
  }

  public enterLevel2(resetHp = true, fromLevel3 = false): void {
    this.sound.unlock();
    this.sound.stopTitleMusic();
    this.clearParticles();
    this.currentLevel = 2;
    this.level3Zone = 'main';
    this.branchActionPrompt = null;
    this.branchActionKind = null;
    this.stageBannerText = 'MÀN 2';
    this.stageBannerTimer = STAGE_BANNER_DURATION_SEC;
    this.hatchPhase = 'done';
    this.eggAlpha = 0;
    this.lv1GateTransitionTimer = 0;
    this.px = fromLevel3 ? LV2_EXIT_GATE_X - 74 : LV2_START_X;
    this.py = fromLevel3 ? LV2_EXIT_GATE_Y + 12 : LV2_START_Y;
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = !fromLevel3;
    this.fallVy = 0;
    this.fallRot = 0;
    this.fallAlpha = 1;
    this.deathReason = null;
    this.portalCooldown = 1.25;
    this.actionTimer = 0;
    this.currentAction = 'idle';
    this.punchCooldownTimer = 0;
    this.kickCooldownTimer = 0;
    this.tailWhipCooldownTimer = 0;
    if (resetHp) {
      this.playerHp = LV2_PLAYER_MAX_HP;
    }
    this.invulnTimer = 1.0;
    const viewWorldW = WORLD_HEIGHT * (this.viewW / this.viewH);
    this.camX = fromLevel3 ? Math.max(0, LV2_WORLD_WIDTH - viewWorldW) : 0;
    this.camZoom = 1;
    this.camFocusY = WORLD_HEIGHT * 0.5;
    this.hasSword = this.inventory.includes('sword');

    if (!this.lv2Initialized) {
      this.lv2Initialized = true;
      this.initLv2CoverObstacles();
      this.worldSword = {
        active: !this.hasSword,
        level: 2,
        x: LV2_SWORD_SPAWN_X,
        y: LV2_SWORD_SPAWN_Y,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rotation: 1.36,
        vr: 0,
        state: 'dropped',
        pickupDelay: 0.25,
        didThrownHit: false,
      };

      const hasBookInBagOrLv2 =
        this.inventory.includes('book') ||
        this.worldItems.some((it) => !it.collected && it.level === 2 && it.id === 'book');
      if (!hasBookInBagOrLv2) {
        this.worldItems.push({
          id: 'book',
          name: ITEM_METADATA.book.label,
          level: 2,
          x: LV2_BOOK_SPAWN_X,
          y: LV2_BOOK_SPAWN_Y,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          rotation: 0,
          vr: 0,
          bounces: 0,
          collected: false,
          spawnTime: this.simTime,
          pickupDelay: 0.2,
        });
      }
    }

    if (!this.boss) {
      this.boss = {
        name: BOSS_NAME,
        x: LV2_BOSS_SPAWN_X,
        y: LV2_BOSS_SPAWN_Y,
        vx: 0,
        vy: 0,
        facingRight: false,
        hp: BOSS_MAX_HP,
        maxHp: BOSS_MAX_HP,
        phase: 'primal',
        state: 'roar',
        stateTimer: 0,
        stateDuration: 1.35,
        didAttackHit: false,
        didSpawnRocks: false,
        hitFlashTimer: 0,
        stepDustAcc: 0,
        animTime: 0,
        transformStage: 0,
      };
    }

    const shouldPlayBossIntro =
      this.boss &&
      this.boss.phase !== 'defeated' &&
      !this.bossIntroCompleted &&
      !this.skipBossIntroRequested;

    if (shouldPlayBossIntro) {
      this.bossIntroTimer = BOSS_INTRO_DURATION_SEC;
      this.bossIntroStage = -1;
      this.clearInputs();
      this.edgeTriggers = { jump: false, punch: false, kick: false };
      this.camX = clamp(this.boss.x - viewWorldW * 0.5, 0, Math.max(0, LV2_WORLD_WIDTH - viewWorldW));
      this.camZoom = 1.48;
      this.camFocusY = this.boss.y - 112;
      this.sound.setMusicIntensity('boss_intro');
    } else if (this.boss && this.boss.phase !== 'defeated') {
      this.bossIntroTimer = 0;
      this.bossIntroStage = -1;
      this.sound.playBossRoar(this.boss.phase === 'cyber', false);
      this.shake(0.45, 0.28);
      this.showDialogue('Cảnh báo Boss!', `${BOSS_NAME} sẵn sàng nghênh chiến! Hãy nhặt Kiếm Xương phía trước!`, 3.4);
    } else {
      this.bossIntroTimer = 0;
      this.bossIntroStage = -1;
      this.showDialogue('Màn 2', fromLevel3 ? 'Đã quay lại Màn 2. Bước sang cổng đông để trở lại Màn 3.' : 'Quay lại chiến trường cũ.', 2.8);
    }

    this.syncJonesWithPlayer(true);
    this.state = 'playing';
    this.syncBodyState();
    this.sound.startMusic();
    this.pushHud(true);
  }

  public enterLevel3(resetHp = true, zone: Level3Zone = 'main'): void {
    this.sound.unlock();
    this.sound.stopTitleMusic();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.clearParticles();
    this.clearInputs();
    this.currentLevel = 3;
    this.level3Zone = zone;
    this.hatchPhase = 'done';
    this.eggAlpha = 0;
    this.lv1GateTransitionTimer = 0;
    this.bossIntroTimer = 0;
    this.bossIntroStage = -1;
    this.bossDefeatTimer = 0;
    this.bossRocks = [];
    this.bossLaser.active = false;
    this.px = zone === 'branch' ? LV3_BRANCH_START_X : LV3_START_X;
    this.py = zone === 'branch' ? LV3_BRANCH_START_Y : LV3_START_Y;
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = true;
    this.fallVy = 0;
    this.fallRot = 0;
    this.fallAlpha = 1;
    this.deathReason = null;
    this.respawnCountdown = 0;
    this.portalCooldown = 1.25;
    this.actionTimer = 0;
    this.currentAction = 'idle';
    this.punchCooldownTimer = 0;
    this.kickCooldownTimer = 0;
    this.tailWhipCooldownTimer = 0;
    if (resetHp) {
      this.playerHp = LV2_PLAYER_MAX_HP;
    }
    this.invulnTimer = 1.0;
    this.camX = 0;
    this.camZoom = 1;
    this.camFocusY = WORLD_HEIGHT * 0.5;
    this.hasSword = this.inventory.includes('sword');
    this.stageBannerText = 'MÀN 3';
    this.stageBannerTimer = STAGE_BANNER_DURATION_SEC;
    this.branchActionPrompt = null;
    this.branchActionKind = null;
    this.lv3BossTransformTimer = 0;
    this.lv3BossQuote = null;
    this.lv3Minions = [];
    this.initLv3BossIfNeeded();
    this.syncJonesWithPlayer(true);
    this.sound.setMusicIntensity('explore');
    this.state = 'playing';
    this.syncBodyState();
    this.sound.startMusic();
    this.showDialogue(
      'Meziu Rex',
      zone === 'branch'
        ? 'Một nhánh đường hoang vắng yên tĩnh... có ai đó đang đứng phía trước!'
        : 'Đại lộ phế tích cổ đại! Tìm lối rẽ bí mật giữa hai bệ đá hoặc tiến về cổng đông.',
      3.6
    );
    this.pushHud(true);
  }

  public enterLevel3Branch(): void {
    if (this.currentLevel !== 3 || this.level3Zone === 'branch') return;
    this.clearParticles();
    this.lv3BranchSavedX = LV3_BRANCH_TRIGGER_X;
    this.lv3BranchSavedY = LV3_ROAD_MIN_Y + 38;
    this.level3Zone = 'branch';
    this.px = LV3_BRANCH_START_X;
    this.py = LV3_BRANCH_START_Y;
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = true;
    this.portalCooldown = 1.1;
    this.camX = 0;
    this.syncJonesWithPlayer(true);
    this.sound.playGateDoorOpen();
    this.showDialogue('Lối rẽ bí mật', 'Lối đi ẩn giữa hai bệ đá mở ra một con đường vắng đầy bí ẩn!', 3.4);
    this.pushHud(true);
  }

  public returnToLevel3MainFromBranch(): void {
    if (this.currentLevel !== 3 || this.level3Zone !== 'branch') return;
    this.clearParticles();
    this.level3Zone = 'main';
    this.px = this.lv3BranchSavedX;
    this.py = clamp(this.lv3BranchSavedY, LV3_ROAD_MIN_Y + 20, LV3_ROAD_MAX_Y - 12);
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = true;
    this.portalCooldown = 1.1;
    const viewWorldW = WORLD_HEIGHT * (this.viewW / this.viewH);
    this.camX = clamp(this.px - viewWorldW * 0.45, 0, Math.max(0, LV3_MAIN_WORLD_WIDTH - viewWorldW));
    this.syncJonesWithPlayer(true);
    this.sound.playGateDoorOpen();
    this.showDialogue('Meziu Rex', 'Đã quay lại đại lộ chính Màn 3!', 2.6);
    this.pushHud(true);
  }

  public triggerBranchAction(): void {
    this.sound.unlock();
    if (this.state !== 'playing' || this.currentLevel !== 3) return;
    if (this.level3Zone === 'main' && isNearLevel3BranchEntrance(this.px, this.py)) {
      this.enterLevel3Branch();
    } else if (this.level3Zone === 'branch' && isNearLevel3BranchReturn(this.px)) {
      this.returnToLevel3MainFromBranch();
    }
  }

  private handleContextInteract(): void {
    if (this.currentLevel === 3) {
      if (this.level3Zone === 'main' && isNearLevel3BranchEntrance(this.px, this.py)) {
        this.enterLevel3Branch();
        return;
      }
      if (this.level3Zone === 'branch' && isNearLevel3BranchReturn(this.px)) {
        this.returnToLevel3MainFromBranch();
        return;
      }
    }
    this.toggleBookReader();
  }

  public returnToLevel1(): void {
    this.clearParticles();
    this.currentLevel = 1;
    this.level3Zone = 'main';
    this.stageBannerText = null;
    this.stageBannerTimer = 0;
    this.branchActionPrompt = null;
    this.branchActionKind = null;
    this.px = GATE_X - 75;
    this.py = GATE_Y;
    this.pz = 0;
    this.vz = 0;
    this.vx = 0;
    this.vy = 0;
    this.facingRight = false;
    this.portalCooldown = 1.25;
    this.bossRocks = [];
    this.bossLaser.active = false;
    this.bossIntroTimer = 0;
    this.bossIntroStage = -1;
    this.camZoom = 1;
    this.camFocusY = WORLD_HEIGHT * 0.5;
    this.syncJonesWithPlayer(true);
    this.sound.setMusicIntensity('explore');
    this.camX = Math.max(0, WORLD_WIDTH - WORLD_HEIGHT * (this.viewW / this.viewH));
    this.showDialogue('Meziu Rex', 'Đã quay về Level 1! Có thể dùng hoặc thả vật phẩm rồi bước qua cổng để về Level 2.', 3.4);
    this.pushHud(true);
  }

  private syncBodyState(): void {
    if (typeof document === 'undefined') return;
    if (this.state === 'victory' || this.state === 'gameover') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = this.state;
    }
  }

  private showDialogue(speaker: string, text: string, duration = 3.5): void {
    this.dialogue = {
      speaker,
      text,
      x: this.px,
      y: this.py - 115,
      timer: duration,
      maxTimer: duration,
    };
    this.pushHud(true);
  }

  private loop = (timestamp: number): void => {
    if (this.destroyed) return;
    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    const t0 = performance.now();
    this.update(dt);

    const isPausedIdle = (this.state === 'paused' || this.bookReaderOpen) && this.assets !== null;
    if (!isPausedIdle || this.needsPausedRender) {
      this.render();
      this.needsPausedRender = !isPausedIdle;
    }
    const costMs = performance.now() - t0;

    if (costMs > 12) {
      const yieldMs = Math.min(55, Math.max(28, Math.ceil(costMs * 1.5)));
      this.throttleTimeoutId = window.setTimeout(() => {
        if (!this.destroyed) {
          this.rafId = requestAnimationFrame(this.loop);
        }
      }, yieldMs);
    } else {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  private update(dt: number): void {
    this.simTime += dt;

    if (this.state !== 'paused') {
      this.updateAmbientWorld(dt);
      this.updateParticles(dt);
    }

    // CameraShake decay in unscaled real time
    this.trauma = Math.max(0, this.trauma - dt * 1.85);
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer <= 0) this.shakeMagnitude = 0;
    }
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);

    if (this.state === 'title') {
      const pan = Math.sin(this.simTime * 0.25) * 20 + 20;
      this.camX = pan;
      return;
    }

    if (this.state === 'paused' || this.bookReaderOpen) return;

    if (this.state === 'gameover') {
      if (this.fallAlpha > 0) {
        this.fallVy += 1100 * dt;
        this.py += this.fallVy * dt;
        this.fallRot += 3.6 * dt * (this.facingRight ? 1 : -1);
        this.fallAlpha = Math.max(0, this.fallAlpha - dt * 1.4);
      }
      if (this.respawnCountdown > 0) {
        this.respawnCountdown = Math.max(0, this.respawnCountdown - dt);
        if (this.respawnCountdown <= 0) {
          this.respawnAtEgg();
          return;
        }
      }
      this.pushHud(false);
      return;
    }

    if (this.state === 'victory') {
      this.gateOpenProgress = Math.min(1, this.gateOpenProgress + dt * 1.4);
      this.pushHud(false);
      return;
    }

    // Hitstop pauses gameplay simulation briefly for crunchy impact feedback
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.elapsedSec += dt;
    if (this.portalCooldown > 0) {
      this.portalCooldown = Math.max(0, this.portalCooldown - dt);
    }
    if (this.stageBannerTimer > 0) {
      this.stageBannerTimer = Math.max(0, this.stageBannerTimer - dt);
      if (this.stageBannerTimer <= 0) {
        this.stageBannerText = null;
      }
    }

    // Player skill cooldown timers tick down continuously during gameplay
    this.punchCooldownTimer = Math.max(0, this.punchCooldownTimer - dt);
    this.kickCooldownTimer = Math.max(0, this.kickCooldownTimer - dt);
    this.tailWhipCooldownTimer = Math.max(0, this.tailWhipCooldownTimer - dt);
    this.magnetSfxCooldown = Math.max(0, this.magnetSfxCooldown - dt);

    if (this.currentLevel === 1) {
      this.updateEggHatch(dt);
    }

    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.wingBuffTimer > 0) {
      this.wingBuffTimer = Math.max(0, this.wingBuffTimer - dt);
      if (Math.random() < 0.32) {
        this.spawnParticle({
          kind: 'feather',
          x: this.px + (Math.random() - 0.5) * 26,
          y: this.py - this.pz - 36,
          vx: (Math.random() - 0.5) * 40,
          vy: 15 + Math.random() * 25,
          size: 5 + Math.random() * 3,
          maxLife: 0.65,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6,
          color: '#e5c158',
        });
      }
    }

    if (this.dialogue) {
      this.dialogue.timer -= dt;
      if (this.dialogue.timer <= 0) {
        this.dialogue = null;
      }
    }

    this.leftTreeShake = Math.max(0, this.leftTreeShake - dt * 2.5);
    this.rightTreeShake = Math.max(0, this.rightTreeShake - dt * 2.5);
    this.gateShake = Math.max(0, this.gateShake - dt * 3.0);

    // Level 1 Key-Insert, Key-Turn & Radiant Light Portal Activation (stationary archway)
    if (this.currentLevel === 1 && this.gateUnlocked && this.gateAnimPhase !== 'open') {
      this.gateAnimTimer += dt;
      if (this.gateAnimPhase === 'key_insert' && this.gateAnimTimer >= 0.34) {
        this.gateAnimPhase = 'key_turn';
        this.gateAnimTimer = 0;
        this.sound.playKeyTurn();
      } else if (this.gateAnimPhase === 'key_turn' && this.gateAnimTimer >= 0.56) {
        this.gateAnimPhase = 'opening';
        this.gateAnimTimer = 0;
        this.sound.playGateDoorOpen();
        this.shake(0.28, 0.18);
      } else if (this.gateAnimPhase === 'opening') {
        this.gateOpenProgress = Math.min(1, this.gateAnimTimer / 0.72);
        if (Math.random() < 0.45) {
          this.spawnParticle({
            kind: 'sparkle',
            x: 2167 + (Math.random() - 0.5) * 64,
            y: 460 + (Math.random() - 0.5) * 90,
            vx: (Math.random() - 0.5) * 36,
            vy: -32 - Math.random() * 55,
            size: 4 + Math.random() * 3.5,
            maxLife: 0.85,
            color: '#fde68a',
          });
        }
        if (this.gateAnimTimer >= 0.75) {
          this.gateAnimPhase = 'open';
          this.gateOpenProgress = 1;
          this.lv1GateTransitionTimer = 0;
          this.showDialogue('Cửa Hầm Cổ Đại', 'Cổng đá đã thông lối sang Level 2! Hãy bước qua tia sáng để tiến vào!', 3.6);
          this.pushHud(true);
        }
      }
    }

    // Level 2 15-second Slow-Motion Boss Defeat Sequence (controls locked while Boss groans & fades)
    if (this.currentLevel === 2 && this.bossDefeatTimer > 0) {
      this.bossDefeatTimer = Math.max(0, this.bossDefeatTimer - dt);
      this.bossDefeatAlpha = clamp(this.bossDefeatTimer / BOSS_DEFEAT_DURATION_SEC, 0, 1);
      const slowDt = dt * BOSS_DEFEAT_SLOW_TIMESCALE;

      this.vx = 0;
      this.vy = 0;
      this.edgeTriggers = { jump: false, punch: false, kick: false };
      this.clearInputs();

      if (this.boss && Math.random() < 0.38) {
        this.spawnParticle({
          kind: 'sparkle',
          x: this.boss.x + (Math.random() - 0.5) * 110,
          y: this.boss.y - 30 - Math.random() * 75,
          vx: (Math.random() - 0.5) * 55,
          vy: -28 - Math.random() * 45,
          size: 4 + Math.random() * 4,
          maxLife: 1.4,
          color: Math.random() > 0.4 ? '#fca5a5' : '#fde047',
        });
      }

      this.updateLv2CoverObstacles(slowDt);
      this.updateCamera(slowDt);
      this.updateEyes(slowDt);
      this.updateHintPrompt();

      if (this.bossDefeatTimer <= 0) {
        this.bossDefeatAlpha = 0;
        this.sound.playGateDoorOpen();
        this.showDialogue('Meziu Rex', `${BOSS_LORE_QUOTE} Cánh cổng phía đông đang mở ra!`, 4.2);
      }
      this.pushHud(false);
      return;
    }

    // Smoothly open Level 2 Exit Gate doors after Boss defeat
    if (this.currentLevel === 2 && this.bossDefeated && this.bossDefeatTimer <= 0) {
      this.lv2ExitGateOpenProgress = Math.min(1, this.lv2ExitGateOpenProgress + dt * 0.9);
    }

    // Level 2 25-second zoomed Boss Intro cutscene (player movement & attacks locked)
    if (this.currentLevel === 2 && this.bossIntroTimer > 0 && this.boss && this.boss.phase !== 'defeated') {
      this.updateBossIntro(dt);
      this.updateCamera(dt);
      this.updateEyes(dt);
      this.updateHintPrompt();
      this.pushHud(false);
      return;
    }

    // Level 3 Swamp Betrayer F2 dramatic close-up zoom cutscene (player movement & attacks locked)
    if (this.currentLevel === 3 && this.level3Zone === 'main' && this.lv3BossTransformTimer > 0 && this.lv3Boss) {
      this.updateLv3BossTransformCutscene(dt);
      this.updateCamera(dt);
      this.updateEyes(dt);
      this.updateHintPrompt();
      this.pushHud(false);
      return;
    }

    // Proximity-driven dramatic Boss combat music (Level 2 & Level 3 Bosses)
    if (this.currentLevel === 2 && this.boss && this.boss.phase !== 'defeated') {
      const nearBoss = Math.abs(this.px - this.boss.x) <= BOSS_PROXIMITY_MUSIC_DIST;
      this.sound.setMusicIntensity(nearBoss ? 'boss_combat' : 'explore');
    } else if (
      this.currentLevel === 3 &&
      this.level3Zone === 'main' &&
      this.lv3Boss &&
      this.lv3Boss.phase !== 'defeated'
    ) {
      const nearLv3Boss = Math.abs(this.px - this.lv3Boss.x) <= 760;
      this.sound.setMusicIntensity(nearLv3Boss ? 'boss_combat' : 'explore');
    } else {
      this.sound.setMusicIntensity('explore');
    }

    // Update Player (locked while Jones greeting/quiz close-up is active)
    const jonesDialogueActive = this.isJonesDialogueOpen();
    if (this.hatchPhase !== 'wobble' && this.lv1GateTransitionTimer <= 0 && !jonesDialogueActive) {
      this.updatePlayer(dt);
    } else if (jonesDialogueActive) {
      this.vx = 0;
      this.vy = 0;
    }

    // Update World Items, Bone Sword & Christmas Tree Event
    this.updateWorldItems(dt);
    this.updateWorldSword(dt);
    this.updateXmasEvent(dt);

    // Update Level 2 Cover Obstacles, Boss, Rocks & Laser
    if (this.currentLevel === 2) {
      this.updateLv2CoverObstacles(dt);
      this.updateBoss(dt);
      this.updateBossRocks(dt);
      this.updateBossLaser(dt);
    } else if (this.currentLevel === 3 && this.level3Zone === 'main') {
      this.updateLv3Dagger(dt);
      this.updateLv3Boss(dt);
      this.updateLv3Minions(dt);
    }

    // Update companion Jones & independent Spoonbill bird AI
    this.updateJonesAndSpoonbill(dt);

    this.updateCamera(dt);
    this.updateEyes(dt);
    this.updateHintPrompt();
    this.pushHud(false);
  }

  private updateBossIntro(dt: number): void {
    const b = this.boss!;
    this.bossIntroTimer = Math.max(0, this.bossIntroTimer - dt);
    const elapsed = BOSS_INTRO_DURATION_SEC - this.bossIntroTimer;

    // Lock player controls & keep Rex facing Boss
    this.vx = 0;
    this.vy = 0;
    this.facingRight = true;
    this.edgeTriggers.jump = false;
    this.edgeTriggers.punch = false;
    this.edgeTriggers.kick = false;
    this.jumpBufferTimer = 0;

    b.animTime += dt;
    b.stateTimer += dt;
    b.facingRight = false;
    this.sound.setMusicIntensity('boss_intro');

    // Stage choreography across the 25-second zoomed Boss roar showcase
    const stage =
      elapsed < 4.5 ? 0 : elapsed < 9.5 ? 1 : elapsed < 14.5 ? 2 : elapsed < 19.5 ? 3 : 4;

    if (stage !== this.bossIntroStage) {
      this.bossIntroStage = stage;
      b.stateTimer = 0;

      if (stage === 0) {
        b.state = 'roar';
        b.stateDuration = 4.5;
        this.sound.playBossRoar(false, true);
        this.shake(0.9, 0.34);
        this.showDialogue(BOSS_NAME, 'GRÀOOOO!! Kẻ nào dám bước vào lãnh địa Giáp Sắt 1.3?!', 4.3);
      } else if (stage === 1) {
        b.state = 'walk';
        b.stateDuration = 5.0;
        this.sound.playBossFootstep();
        this.shake(0.45, 0.2);
        this.showDialogue(BOSS_NAME, 'Lớp giáp thép ngàn năm của ta đã ngửi thấy mùi xương thịt...', 4.5);
      } else if (stage === 2) {
        b.state = 'tail_smash';
        b.stateDuration = 1.45;
        this.sound.playEarthquakeSlam();
        this.shake(0.85, 0.38);
        this.spawnParticle({
          kind: 'ring',
          x: b.x - 45,
          y: b.y + 4,
          size: 32,
          maxLife: 0.65,
          color: '#fca5a5',
        });
        this.showDialogue(BOSS_NAME, 'ĐỊA CHẤN CHÙY ĐUÔI!! Đừng hòng đứng vững trước cơn thịnh nộ này!', 4.5);
      } else if (stage === 3) {
        b.state = 'roar';
        b.stateDuration = 5.0;
        this.sound.playBossRoar(false, true);
        this.shake(0.95, 0.4);
        this.showDialogue(BOSS_NAME, 'NGƯƠI KHÔNG ĐỦ TƯ CÁCH! HÔM NAY SẼ NGHIỀN NÁT MEZIU REX!', 4.5);
      } else {
        b.state = 'roar';
        b.stateDuration = 5.5;
        this.sound.playBossRoar(true, false);
        this.shake(0.65, 0.28);
        this.showDialogue(BOSS_NAME, 'Sẵn sàng đón nhận cơn ác mộng cuối cùng đi!!', 4.5);
      }
    }

    // Periodic roar & stomp pulse during intro stages
    if (stage === 1 && Math.floor(elapsed * 2.2) !== Math.floor((elapsed - dt) * 2.2)) {
      b.x = clamp(b.x - 10, LV2_BOSS_SPAWN_X - 95, LV2_EXIT_GATE_X - 110);
      this.sound.playBossFootstep();
      this.shake(0.14, 0.1);
      this.spawnParticle({
        kind: 'dust',
        x: b.x - 28,
        y: b.y + 4,
        vx: -40 - Math.random() * 35,
        vy: -18 - Math.random() * 20,
        size: 8 + Math.random() * 5,
        maxLife: 0.55,
        color: '#8c8374',
      });
    }

    if (stage === 2 && b.state === 'tail_smash' && b.stateTimer >= b.stateDuration) {
      b.state = 'roar';
      b.stateTimer = 0;
      b.stateDuration = 3.5;
      this.sound.playBossRoar(false, true);
    }

    if ((stage === 0 || stage === 3 || stage === 4) && Math.random() < 0.24) {
      this.spawnParticle({
        kind: 'sparkle',
        x: b.x - 46 + (Math.random() - 0.5) * 42,
        y: b.y - 54 + (Math.random() - 0.5) * 28,
        vx: -115 - Math.random() * 120,
        vy: (Math.random() - 0.5) * 48,
        size: 3.2 + Math.random() * 2.4,
        maxLife: 0.42,
        color: stage === 4 ? '#38bdf8' : '#fbbf24',
      });
    }

    if (this.bossIntroTimer <= 0) {
      this.bossIntroCompleted = true;
      this.bossIntroStage = -1;
      b.state = 'walk';
      b.stateTimer = 0;
      b.stateDuration = 1.5;
      this.showDialogue('CHIẾN ĐẤU!', 'Hết 25s giới thiệu! Nhặt Kiếm Xương [J] để chiến đấu với Giáp Sắt 1.3!', 3.2);
      this.pushHud(true);
    }
  }

  private updateEggHatch(dt: number): void {
    if (this.hatchPhase === 'done' || this.hatchPhase === 'idle_egg') return;
    this.hatchTimer += dt;

    if (this.hatchPhase === 'wobble') {
      if (this.hatchTimer > 0.35 && this.eggCrackLevel === 0) {
        this.eggCrackLevel = 1;
        this.sound.playEggCrack();
        this.shake(0.18, 0.14);
      }
      if (this.hatchTimer >= 0.72) {
        this.hatchPhase = 'pop';
        this.hatchTimer = 0;
        this.eggCrackLevel = 2;
        this.pz = 6;
        this.vz = 260;
        this.squashX = 0.82;
        this.squashY = 1.24;
        this.shake(0.28, 0.25);
        this.sound.playEggHatchPop();

        for (let i = 0; i < 12; i++) {
          const ang = -Math.PI * Math.random();
          const spd = 70 + Math.random() * 140;
          this.spawnParticle({
            kind: 'shell',
            x: START_X + (Math.random() - 0.5) * 26,
            y: START_Y - 18,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            size: 5 + Math.random() * 5,
            maxLife: 0.75 + Math.random() * 0.3,
            vrot: (Math.random() - 0.5) * 12,
            color: i % 2 === 0 ? '#dbd5bd' : '#a8a28c',
          });
        }
        this.showDialogue('Meziu Rex', 'Grào...! Nở rồi! Phải tìm cách mở Cánh cổng đá phía đông!', 3.6);
      }
    } else if (this.hatchPhase === 'pop') {
      if (this.hatchTimer >= 1.1) {
        this.hatchPhase = 'fading';
        this.hatchTimer = 0;
      }
    } else if (this.hatchPhase === 'fading') {
      this.eggAlpha = Math.max(0, 1 - this.hatchTimer / 1.3);
      if (this.eggAlpha <= 0) {
        this.hatchPhase = 'done';
      }
    }
  }

  private getVerticalInput(): number {
    const moveUp = this.heldKeys.has('ArrowUp') || this.heldKeys.has('KeyW') || this.virtualHeld.up;
    const moveDown = this.heldKeys.has('ArrowDown') || this.heldKeys.has('KeyS') || this.virtualHeld.down;
    const kbY = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);
    if (kbY !== 0) return kbY;
    if (this.virtualMoveVec.y > 0.35) return 1;
    if (this.virtualMoveVec.y < -0.35) return -1;
    return 0;
  }

  private updatePlayer(dt: number): void {
    const moveLeft = this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyA') || this.virtualHeld.left;
    const moveRight = this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyD') || this.virtualHeld.right;
    const moveUp = this.heldKeys.has('ArrowUp') || this.heldKeys.has('KeyW') || this.virtualHeld.up;
    const moveDown = this.heldKeys.has('ArrowDown') || this.heldKeys.has('KeyS') || this.virtualHeld.down;

    let kbX = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    let kbY = (moveDown ? 1 : 0) - (moveUp ? 1 : 0);

    if (kbX !== 0 && kbY !== 0) {
      const inv = 1 / Math.SQRT2;
      kbX *= inv;
      kbY *= inv;
    }

    let ix = kbX + this.virtualMoveVec.x;
    let iy = kbY + this.virtualMoveVec.y;
    const totalMag = Math.hypot(ix, iy);
    if (totalMag > 1) {
      ix /= totalMag;
      iy /= totalMag;
    }

    if (ix > 0.04) this.facingRight = true;
    else if (ix < -0.04) this.facingRight = false;

    const hasWings = this.wingBuffTimer > 0;
    const speedMult = hasWings ? WING_SPEED_MULTIPLIER : 1;
    const speedX = (this.currentLevel >= 2 ? 275 : 255) * speedMult;
    const speedY = 172 * (hasWings ? 1.32 : 1);
    this.vx = ix * speedX;
    this.vy = iy * speedY;

    const prevPx = this.px;
    const prevPy = this.py;
    const allowPassGate =
      this.currentLevel === 1
        ? this.gateUnlocked && this.gateAnimPhase === 'open'
        : this.currentLevel === 3
          ? true
          : this.bossDefeated && this.bossDefeatTimer <= 0;
    const nextPos = clampLevelRoadPosition(
      this.px + this.vx * dt,
      this.py + this.vy * dt,
      this.currentLevel,
      true,
      allowPassGate,
      this.level3Zone
    );
    this.px = nextPos.x;
    this.py = nextPos.y;

    // Standing palm trees on Level 2 road act as solid cover obstacles until broken by 2 Boss lasers
    if (this.currentLevel === 2) {
      for (const obs of this.lv2CoverObstacles) {
        if (obs.kind !== 'palm' || obs.status !== 'standing') continue;
        const col = resolveCoverObstacleCollision({
          px: this.px,
          py: this.py,
          pz: this.pz,
          prevPx,
          prevPy,
          obstacleX: obs.x,
          obstacleY: obs.y,
          intact: true,
        });
        if (col.blocked) {
          this.px = col.x;
          this.py = col.y;
        }
      }
    }

    // Distance-synced walk animation & enhanced multi-layer footsteps (including Level 3 puddles)
    const movedDist = Math.hypot(this.vx * dt, this.vy * dt);
    if (movedDist > 0.1 && this.pz <= 2) {
      this.walkDistAcc += movedDist;
      if (this.walkDistAcc >= 28) {
        this.walkDistAcc = 0;
        this.stepToggle = !this.stepToggle;
        const onBridge = this.currentLevel === 1 && this.px > BRIDGE_START_X && this.px < BRIDGE_END_X;
        const puddle = this.currentLevel === 3 ? isPointInLevel3Puddle(this.px, this.py, this.level3Zone) : null;
        if (puddle) {
          this.sound.playWaterStep(false);
          this.spawnPuddleRippleAndSplash(this.px, this.py + 2, false);
        } else {
          this.sound.playFootstep(onBridge, this.stepToggle);
          this.spawnParticle({
            kind: 'dust',
            x: this.px + (this.facingRight ? -10 : 10),
            y: this.py + 2,
            vx: -this.vx * 0.15 + (Math.random() - 0.5) * 20,
            vy: -12 - Math.random() * 14,
            size: 4 + Math.random() * 3,
            maxLife: 0.35,
            color: onBridge ? '#8d836b' : '#737d65',
          });
        }
      }
    } else if (movedDist <= 0.1) {
      this.walkDistAcc = 0;
    }

    // Coyote time & Jump buffer
    if (this.pz <= 0.5) {
      this.coyoteTimer = 0.1;
      this.airFlapsRemaining = hasWings ? 3 : 0;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.edgeTriggers.jump) {
      if (this.coyoteTimer > 0) {
        this.jumpBufferTimer = 0.12;
      } else if (hasWings && this.airFlapsRemaining > 0 && this.pz > 2) {
        this.airFlapsRemaining--;
        this.vz = Math.max(this.vz + 120, 300);
        this.squashX = 0.88;
        this.squashY = 1.15;
        this.sound.playWingFlap();
        for (let i = 0; i < 4; i++) {
          this.spawnParticle({
            kind: 'feather',
            x: this.px + (Math.random() - 0.5) * 24,
            y: this.py - this.pz - 24,
            vx: (Math.random() - 0.5) * 80,
            vy: 30 + Math.random() * 40,
            size: 5,
            maxLife: 0.55,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 8,
            color: '#facc15',
          });
        }
      } else {
        this.jumpBufferTimer = 0.12;
      }
      this.edgeTriggers.jump = false;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vz = hasWings ? 520 : 470;
      this.pz = Math.max(this.pz, 1);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.airFlapsRemaining = hasWings ? 3 : 0;
      this.squashX = 0.84;
      this.squashY = 1.2;
      this.sound.playJump();
      for (let i = 0; i < 5; i++) {
        this.spawnParticle({
          kind: 'dust',
          x: this.px + (Math.random() - 0.5) * 24,
          y: this.py + 2,
          vx: (Math.random() - 0.5) * 65,
          vy: -18 - Math.random() * 25,
          size: 5 + Math.random() * 3,
          maxLife: 0.38,
          color: '#9aa18c',
        });
      }
    }

    if (!this.jumpHeld && this.vz > 140) {
      this.vz *= hasWings ? 0.88 : 0.65;
    }

    if (this.pz > 0 || this.vz !== 0) {
      const activeGravity = hasWings ? (this.vz < 0 && this.jumpHeld ? 280 : WING_GRAVITY) : NORMAL_GRAVITY;
      this.vz -= activeGravity * dt;
      this.pz += this.vz * dt;
      if (this.pz <= 0) {
        this.pz = 0;
        this.vz = 0;
        this.squashX = 1.22;
        this.squashY = 0.78;
        const puddle = this.currentLevel === 3 ? isPointInLevel3Puddle(this.px, this.py, this.level3Zone) : null;
        if (puddle) {
          this.sound.playWaterStep(true);
          this.spawnPuddleRippleAndSplash(this.px, this.py + 2, true);
        } else {
          this.sound.playLand();
          for (let i = 0; i < 5; i++) {
            this.spawnParticle({
              kind: 'dust',
              x: this.px + (Math.random() - 0.5) * 28,
              y: this.py + 2,
              vx: (Math.random() - 0.5) * 80,
              vy: -10 - Math.random() * 18,
              size: 4 + Math.random() * 3,
              maxLife: 0.34,
              color: '#9aa18c',
            });
          }
        }
      }
    }

    const damp = 1 - Math.exp(-15 * dt);
    this.squashX += (1 - this.squashX) * damp;
    this.squashY += (1 - this.squashY) * damp;

    // Level 1 Abyss Check
    if (this.currentLevel === 1 && isOverAbyss(this.px, this.py, this.pz)) {
      this.triggerDefeatGameOver('Rơi xuống vực thẳm!', true);
      return;
    }

    // Combat & Combo actions
    if (this.actionTimer > 0) {
      this.actionTimer = Math.max(0, this.actionTimer - dt);
      if (this.currentAction === 'tailwhip') {
        this.spinAngle += dt * 20;
      }
      if (this.actionTimer <= 0) {
        this.currentAction = 'idle';
        this.spinAngle = 0;
      }
    }

    if (this.edgeTriggers.punch) {
      this.edgeTriggers.punch = false;
      this.performPrimaryAttack();
    }

    if (this.edgeTriggers.kick) {
      this.edgeTriggers.kick = false;
      this.performKickCombo();
    }

    // Level 1 Gate Unlock OR Walk-Through Underground Gate into Level 2
    if (this.currentLevel === 1) {
      if (!this.gateUnlocked && canUnlockGate(this.inventory) && checkHitboxOverlap(this.px, this.py, 78, GATE_X, GATE_Y)) {
        this.unlockAncientGate();
      } else if (
        this.gateUnlocked &&
        this.gateAnimPhase === 'open' &&
        this.lv1GateTransitionTimer <= 0 &&
        this.portalCooldown <= 0 &&
        this.px >= GATE_X - 18
      ) {
        this.enterLevel2(!this.lv2Initialized);
        return;
      }
    } else if (this.currentLevel === 2) {
      // Left Return Gate walks Rex cleanly back to Level 1
      if (
        this.portalCooldown <= 0 &&
        this.px <= LV2_RETURN_PORTAL_X + 16 &&
        Math.abs(this.py - LV2_RETURN_PORTAL_Y) < 64
      ) {
        this.returnToLevel1();
        return;
      }

      // East Citadel Gate once Boss is defeated transitions seamlessly into Level 3!
      if (this.bossDefeated && this.lv2VictoryDelay <= 0 && this.px >= LV2_EXIT_GATE_X - 18) {
        this.enterLevel3(true, 'main');
        return;
      }
    } else if (this.currentLevel === 3) {
      if (this.level3Zone === 'main') {
        // West portal returns smoothly to Level 2
        if (
          this.portalCooldown <= 0 &&
          this.px <= LV3_RETURN_PORTAL_X + 16 &&
          Math.abs(this.py - LV3_RETURN_PORTAL_Y) < 68
        ) {
          this.enterLevel2(false, true);
          return;
        }
        // Walking up between the two stone pedestals in map3_2 opens the secret branch automatically
        if (this.portalCooldown <= 0 && shouldAutoEnterLevel3Branch(this.px, this.py)) {
          this.enterLevel3Branch();
          return;
        }
        // East fortress gate finishes Chapter 3 once Swamp Betrayer Boss is defeated
        if (this.portalCooldown <= 0 && this.px >= LV3_EXIT_GATE_X - 18) {
          if (this.lv3BossDefeated || !this.lv3Boss) {
            this.completeLevel3();
            return;
          }
          this.px = LV3_EXIT_GATE_X - 24;
          this.showDialogue('Cổng Đầm Lầy', 'Hãy đánh bại Kẻ Phản Bội Đầm Lầy trước khi rời Màn 3!', 2.2);
        }
      } else {
        // Walk left back onto the main Level 3 boulevard
        if (this.portalCooldown <= 0 && this.px <= LV3_BRANCH_RETURN_X - 12) {
          this.returnToLevel3MainFromBranch();
          return;
        }
      }
    }
  }

  private applyCombatMagnetLunge(): void {
    // Subtle physical forward lunge toward nearby Boss or diving Pterodactyl for crisp hit feel
    let targetX: number | null = null;
    if (this.currentLevel === 2 && this.boss && this.boss.phase !== 'defeated') {
      const d = Math.abs(this.boss.x - this.px);
      if (d > 62 && d < 185) targetX = this.boss.x;
    } else {
      const diveBird = this.pterodactyls.find(
        (p) => !p.isSilhouette && p.phase !== 'cruise' && Math.abs(p.x - this.px) < 170
      );
      if (diveBird) targetX = diveBird.x;
    }

    if (targetX !== null) {
      const stepDir = Math.sign(targetX - this.px);
      if (stepDir !== 0) {
        this.facingRight = stepDir > 0;
        const nudged = clampLevelRoadPosition(
          this.px + stepDir * 22,
          this.py,
          this.currentLevel,
          true,
          false,
          this.level3Zone
        );
        this.px = nudged.x;
        this.py = nudged.y;
      }
    }
  }

  private performPrimaryAttack(): void {
    // 15s base cooldown (13s with Dao Thủy Quái: -2s Hồi chiêu!)
    if (!canTriggerPrimaryAttack(this.punchCooldownTimer)) return;
    this.punchCooldownTimer = getPrimaryAttackCooldown(this.hasDagger);
    this.applyCombatMagnetLunge();

    if (this.hasDagger || this.hasSword) {
      const dir = resolveSlashDirection(this.facingRight, this.getVerticalInput());
      this.performSwordSlash(dir);
    } else {
      this.performPunch();
    }
    this.pushHud(true);
  }

  private performSwordSlash(dir: SlashDirection): void {
    this.currentAction = `slash_${dir}` as ActionType;
    this.actionDuration = 0.28;
    this.actionTimer = 0.28;
    this.squashX = dir === 'up' || dir === 'down' ? 0.94 : 1.15;
    this.squashY = dir === 'up' || dir === 'down' ? 1.12 : 0.9;
    this.sound.playSwordSlash();

    const meleeDamage = this.hasDagger ? STEEL_DAGGER_MELEE_DAMAGE : OLD_SWORD_MELEE_DAMAGE;

    const offsetMap: Record<SlashDirection, { dx: number; dy: number; dz: number; r: number }> = {
      right: { dx: 64, dy: 0, dz: 10, r: 122 },
      left: { dx: -64, dy: 0, dz: 10, r: 122 },
      up: { dx: this.facingRight ? 28 : -28, dy: -10, dz: 56, r: 126 },
      down: { dx: this.facingRight ? 36 : -36, dy: 12, dz: -10, r: 122 },
    };
    const box = offsetMap[dir];
    const hitX = this.px + box.dx;
    const hitY = this.py + box.dy;

    let hitSomething = false;

    // 1. Hit Level 2 Boss Giáp Sắt 1.3 (Steel Dagger deals 3 dmg vs Bone Sword 1 dmg!)
    if (this.currentLevel === 2 && this.boss && this.boss.phase !== 'defeated') {
      const b = this.boss;
      const bossHitDist = Math.hypot((b.x - hitX) * 0.82, (b.y - hitY) * 1.15);
      if (bossHitDist <= box.r + 56) {
        this.damageBoss(meleeDamage, hitX, hitY - 40);
        hitSomething = true;
      }
    }

    // 1b. Hit Level 3 Swamp Betrayer Boss & Puddle Minions
    if (this.currentLevel === 3 && this.level3Zone === 'main') {
      if (this.lv3Boss && this.lv3Boss.phase !== 'defeated' && this.lv3Boss.z < 120) {
        const dBoss = Math.hypot((this.lv3Boss.x - hitX) * 0.85, (this.lv3Boss.y - hitY) * 1.15);
        if (dBoss <= box.r + 50) {
          this.damageLv3Boss(meleeDamage, hitX, hitY - 48);
          hitSomething = true;
        }
      }
      if (this.damageLv3MinionsInRadius(hitX, hitY, box.r + 24, meleeDamage)) {
        hitSomething = true;
      }
    }

    // 2. Shatter/Deflect Boss Rocks with sword slash
    if (this.currentLevel === 2) {
      for (const rock of this.bossRocks) {
        if (!rock.active) continue;
        const d = Math.hypot(rock.x - hitX, rock.y - rock.z - (hitY - this.pz - box.dz));
        if (d <= box.r + rock.radius) {
          rock.active = false;
          hitSomething = true;
          this.sound.playBoulderCrash();
          for (let k = 0; k < 8; k++) {
            this.spawnParticle({
              kind: 'rock',
              x: rock.x,
              y: rock.y - rock.z,
              vx: (Math.random() - 0.5) * 190,
              vy: -60 - Math.random() * 120,
              size: 5 + Math.random() * 4,
              maxLife: 0.5,
              color: '#78716c',
            });
          }
        }
      }
    }

    // 3. Also strike world objects / pterodactyls
    if (this.resolveInteractionHit(false, REX_PUNCH_DAMAGE, dir === 'left' ? -52 : dir === 'right' ? 52 : undefined)) {
      hitSomething = true;
    }

    if (hitSomething) {
      this.sound.playSwordImpact();
      this.triggerHitStop(0.045);
      this.shake(0.16, 0.16);
    }
  }

  private performPunch(): void {
    this.currentAction = 'punch';
    this.actionDuration = 0.22;
    this.actionTimer = 0.22;
    this.squashX = 1.14;
    this.squashY = 0.9;
    this.sound.playPunch();
    const hitWorld = this.resolveInteractionHit(false, REX_PUNCH_DAMAGE);
    if (this.currentLevel === 2 && this.tryMeleeHitBoss(1, 96)) {
      this.sound.playSwordImpact();
    } else if (this.currentLevel === 3 && this.level3Zone === 'main' && this.tryMeleeHitLv3Enemies(1, 98)) {
      this.sound.playSwordImpact();
    } else if (hitWorld) {
      // already handled
    }
  }

  private performKickCombo(): void {
    // 10s Kick cooldown / 15s Tail Whip cooldown — if still cooling down, simply do nothing
    const res = resolveKickOrTailWhipCooldown({
      kickCount: this.kickCount,
      lastKickTime: this.lastKickTime,
      now: this.simTime,
      kickCooldownSec: this.kickCooldownTimer,
      tailWhipCooldownSec: this.tailWhipCooldownTimer,
    });
    if (res.executed === 'none') return;

    this.kickCount = res.nextKickCount;
    this.lastKickTime = res.nextLastKickTime;
    this.kickCooldownTimer = res.nextKickCooldownSec;
    this.tailWhipCooldownTimer = res.nextTailWhipCooldownSec;
    this.applyCombatMagnetLunge();

    if (res.executed === 'tailwhip') {
      this.currentAction = 'tailwhip';
      this.actionDuration = 0.38;
      this.actionTimer = 0.38;
      this.spinAngle = 0;
      this.squashX = 1.18;
      this.squashY = 0.88;
      let hitAnything = this.resolveInteractionHit(true, REX_TAILWHIP_DAMAGE);
      if (this.currentLevel === 2 && this.tryMeleeHitBoss(1, 132)) {
        hitAnything = true;
      } else if (this.currentLevel === 3 && this.level3Zone === 'main' && this.tryMeleeHitLv3Enemies(1, 134)) {
        hitAnything = true;
      }
      this.sound.playTailWhip(hitAnything);
      this.shake(hitAnything ? 0.24 : 0.12, hitAnything ? 0.24 : 0.12);
      this.spawnParticle({
        kind: 'ring',
        x: this.px,
        y: this.py - 28 - this.pz,
        size: 18,
        maxLife: 0.32,
        color: '#e5e0b8',
      });
    } else {
      this.currentAction = 'kick';
      this.actionDuration = 0.24;
      this.actionTimer = 0.24;
      this.squashX = 1.12;
      this.squashY = 0.92;
      this.sound.playKick();
      this.resolveInteractionHit(false, REX_KICK_DAMAGE);
      if (this.currentLevel === 2) {
        this.tryMeleeHitBoss(1, 102);
      } else if (this.currentLevel === 3 && this.level3Zone === 'main') {
        this.tryMeleeHitLv3Enemies(1, 102);
      }
    }
    this.pushHud(true);
  }

  private tryMeleeHitBoss(damage: number, reach: number): boolean {
    if (!this.boss || this.boss.phase === 'defeated') return false;
    const hitX = this.px + (this.facingRight ? 42 : -42);
    const d = Math.hypot((this.boss.x - hitX) * 0.82, (this.boss.y - this.py) * 1.15);
    if (d <= reach + 48) {
      this.damageBoss(damage, this.boss.x, this.boss.y - 45);
      return true;
    }
    return false;
  }

  private tryMeleeHitLv3Enemies(damage: number, reach: number): boolean {
    const hitX = this.px + (this.facingRight ? 42 : -42);
    let hit = false;
    if (this.lv3Boss && this.lv3Boss.phase !== 'defeated' && this.lv3Boss.z < 110) {
      const d = Math.hypot((this.lv3Boss.x - hitX) * 0.85, (this.lv3Boss.y - this.py) * 1.15);
      if (d <= reach + 48) {
        this.damageLv3Boss(damage, this.lv3Boss.x, this.lv3Boss.y - 48);
        hit = true;
      }
    }
    if (this.damageLv3MinionsInRadius(hitX, this.py, reach + 24, damage)) {
      hit = true;
    }
    return hit;
  }

  private damageBoss(damage: number, impactX: number, impactY: number): void {
    if (!this.boss || this.boss.phase === 'defeated') return;
    const b = this.boss;
    const res = applyBossHit(b.hp, b.phase, damage);
    b.hp = res.nextHp;
    b.phase = res.nextPhase;
    b.hitFlashTimer = 0.18;

    for (let i = 0; i < 8; i++) {
      this.spawnParticle({
        kind: 'sparkle',
        x: impactX + (Math.random() - 0.5) * 28,
        y: impactY + (Math.random() - 0.5) * 28,
        vx: (Math.random() - 0.5) * 180,
        vy: -40 - Math.random() * 110,
        size: 4 + Math.random() * 3,
        maxLife: 0.45,
        color: b.phase === 'cyber' ? '#38bdf8' : '#fde047',
      });
    }

    if (res.triggeredCyber) {
      b.state = 'transform';
      b.stateTimer = 0;
      b.stateDuration = 1.6;
      b.vx = 0;
      b.vy = 0;
      b.transformStage = 0;
      this.bossLaser.active = false;
      this.sound.playCyberTransform();
      this.shake(0.55, 0.24);
      this.triggerHitStop(0.07);
      this.showDialogue(BOSS_NAME, 'Grràooo! Máu còn 1/3 — Kích hoạt Giáp Sắt Cyber & Súng Laser!', 3.6);
    } else if (res.defeated) {
      b.state = 'idle';
      b.vx = 0;
      b.vy = 0;
      this.bossLaser.active = false;
      this.bossRocks = [];
      this.bossDefeated = true;
      this.bossDefeatTimer = BOSS_DEFEAT_DURATION_SEC;
      this.bossDefeatAlpha = 1;
      this.lv2VictoryDelay = 0;
      this.loreQuote = BOSS_LORE_QUOTE;
      this.clearInputs();
      this.sound.setMusicIntensity('explore');
      this.sound.playBossDefeatCry();
      this.shake(0.75, 0.36);
      this.triggerHitStop(0.1);
      for (let i = 0; i < 28; i++) {
        this.spawnParticle({
          kind: 'sparkle',
          x: b.x + (Math.random() - 0.5) * 90,
          y: b.y - 45 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 240,
          vy: -60 - Math.random() * 180,
          size: 5 + Math.random() * 5,
          maxLife: 1.5,
          color: i % 2 === 0 ? '#fde047' : '#38bdf8',
        });
      }
      this.showDialogue(BOSS_NAME, 'Grakkkk... Không thể nào... dòng máu của ngươi...', 6.5);
    }

    this.pushHud(true);
  }

  private resolveInteractionHit(isTailWhip: boolean, attackDamage: number, customReachOffsetX?: number): boolean {
    const reachX = this.px + (customReachOffsetX ?? (this.facingRight ? 38 : -38));
    const radius = isTailWhip ? 115 : 88;
    let hit = false;

    // 0. Strike nearby diving / low-flying Pterodactyls
    const strikeY = this.py - this.pz - 36;
    for (let i = this.pterodactyls.length - 1; i >= 0; i--) {
      const p = this.pterodactyls[i];
      if (p.isSilhouette || p.phase === 'defeated' || p.hitCooldownTimer > 0) continue;
      const dist = Math.hypot(p.x - reachX, p.y - strikeY);
      const pteroHitRadius = isTailWhip ? 132 : 108;
      if (dist <= pteroHitRadius) {
        hit = true;
        const dmgRes = applyPterodactylDamage(p.hp, attackDamage);
        p.hp = dmgRes.nextHp;
        p.hitFlashTimer = 0.2;
        p.hitCooldownTimer = 0.18;
        this.triggerHitStop(0.045);
        this.hitFlashTimer = 0.06;
        this.shake(0.22, 0.2);
        this.sound.playPteroHit();

        for (let f = 0; f < 10; f++) {
          this.spawnParticle({
            kind: 'feather',
            x: p.x + (Math.random() - 0.5) * 28,
            y: p.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 160,
            vy: -40 - Math.random() * 90,
            size: 6 + Math.random() * 4,
            maxLife: 0.75,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 10,
            color: dmgRes.defeated ? '#fde047' : '#858b73',
          });
        }

        if (dmgRes.defeated) {
          this.pterodactyls.splice(i, 1);
          this.pteroDefeatedCount++;
          this.wingBuffTimer = WING_BUFF_DURATION_SEC;
          this.airFlapsRemaining = 3;
          this.sound.playPteroVictoryWings();
          for (let s = 0; s < 16; s++) {
            this.spawnParticle({
              kind: 'sparkle',
              x: p.x + (Math.random() - 0.5) * 40,
              y: p.y + (Math.random() - 0.5) * 30,
              vx: (Math.random() - 0.5) * 130,
              vy: (Math.random() - 0.5) * 130,
              size: 4 + Math.random() * 4,
              maxLife: 0.85,
              color: '#fde047',
            });
          }
          this.showDialogue('Meziu Rex', 'Thắng rồi! Mọc cánh bay nhanh & nhảy lâu hơn 5 giây!', 3.2);
          this.pushHud(true);
        } else {
          p.y = Math.max(85, p.y - 36);
        }
      }
    }

    if (this.currentLevel !== 1) return hit;

    // 1. Left Coconut Palm Tree
    if (checkHitboxOverlap(reachX, this.py, radius, LEFT_TREE_X, LEFT_TREE_Y)) {
      hit = true;
      this.leftTreeShake = isTailWhip ? 1.0 : 0.55;
      this.spawnTreeLeaves(LEFT_TREE_X, LEFT_TREE_Y - 210, isTailWhip ? 14 : 6);

      if (!this.leftTreeLooted) {
        if (isTailWhip) {
          this.dropLeftTreeLoot();
        } else {
          this.leftTreeHits++;
          if (this.leftTreeHits >= 2) {
            this.dropLeftTreeLoot();
          } else {
            this.showDialogue('Gợi ý', 'Cây dừa rung nhẹ! Hãy bấm Đá (K) 2 lần liên tiếp để Quất đuôi thật mạnh!', 3.2);
          }
        }
      }
    }

    // 2. Right Coconut Palm Tree
    if (checkHitboxOverlap(reachX, this.py, radius, RIGHT_TREE_X, RIGHT_TREE_Y)) {
      hit = true;
      this.rightTreeShake = isTailWhip ? 0.9 : 0.45;
      this.spawnTreeLeaves(RIGHT_TREE_X, RIGHT_TREE_Y - 190, isTailWhip ? 10 : 5);
    }

    // 3. Dino Statue
    if (checkHitboxOverlap(reachX, this.py, radius, STATUE_X, STATUE_Y)) {
      hit = true;
      this.showDialogue('Tượng Khủng Long', 'Bức tượng T-Rex cổ đại... Ánh mắt đá lạnh lẽo như đang dõi theo bước chân ngươi.', 3.6);
    }

    // 4. Old Book landmark hint
    if (checkHitboxOverlap(reachX, this.py, radius, BOOK_X, BOOK_Y)) {
      hit = true;
      if (this.inventory.includes('book')) {
        this.showDialogue('Cuốn Sách Cũ', 'Đã cất trong Túi đồ — bấm phím [E] hoặc nút Đọc để lật trang!', 3.2);
      } else {
        this.showDialogue('Cuốn Sách Cũ', 'Cuốn sách cổ nằm ngay dưới đất — bước tới để nhặt vào Túi đồ!', 3.2);
      }
    }

    // 5. Ancient Locked Gate
    if (checkHitboxOverlap(reachX, this.py, radius + 15, GATE_X, GATE_Y)) {
      hit = true;
      if (!this.gateUnlocked) {
        if (canUnlockGate(this.inventory)) {
          this.unlockAncientGate();
        } else {
          this.gateShake = 0.7;
          this.sound.playLockedRattle();
          this.showDialogue('Cánh Cổng Đá', 'Cửa bị khóa chặt! Hãy quay lại cây dừa bên trái và Quất đuôi (bấm K 2 lần) lấy Chìa khóa.', 4.0);
        }
      } else if (this.gateAnimPhase === 'open' && this.portalCooldown <= 0 && this.lv1GateTransitionTimer <= 0) {
        this.enterLevel2(!this.lv2Initialized);
      }
    }

    if (hit && isTailWhip) {
      this.triggerHitStop(0.045);
      this.hitFlashTimer = 0.06;
    }

    return hit;
  }

  private spawnTreeLeaves(cx: number, cy: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.spawnParticle({
        kind: 'leaf',
        x: cx + (Math.random() - 0.5) * 110,
        y: cy + (Math.random() - 0.5) * 55,
        vx: (Math.random() - 0.3) * 75,
        vy: 30 + Math.random() * 45,
        size: 7 + Math.random() * 5,
        maxLife: 1.8 + Math.random() * 0.9,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 4,
        color: i % 2 === 0 ? '#5c7040' : '#43542d',
      });
    }
  }

  private dropLeftTreeLoot(): void {
    this.leftTreeLooted = true;
    this.triggerHitStop(0.055);
    this.shake(0.35, 0.35);

    this.worldItems.push(
      {
        id: 'key',
        name: ITEM_METADATA.key.label,
        level: 1,
        x: LEFT_TREE_X + 26,
        y: LEFT_TREE_Y + 6,
        z: 190,
        vx: 72,
        vy: 14,
        vz: 140,
        rotation: -0.5,
        vr: 7.5,
        bounces: 0,
        collected: false,
        spawnTime: this.simTime,
        pickupDelay: 0.35,
      },
      {
        id: 'bulb',
        name: ITEM_METADATA.bulb.label,
        level: 1,
        x: LEFT_TREE_X + 48,
        y: LEFT_TREE_Y - 2,
        z: 180,
        vx: 122,
        vy: -10,
        vz: 175,
        rotation: 0.3,
        vr: -6.2,
        bounces: 0,
        collected: false,
        spawnTime: this.simTime,
        pickupDelay: 0.35,
      }
    );

    for (let i = 0; i < 16; i++) {
      this.spawnParticle({
        kind: 'sparkle',
        x: LEFT_TREE_X + 25 + (Math.random() - 0.5) * 50,
        y: LEFT_TREE_Y - 200 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 110,
        vy: (Math.random() - 0.5) * 110,
        size: 4 + Math.random() * 4,
        maxLife: 0.8,
        color: '#fde047',
      });
    }

    this.showDialogue('Thành công!', 'Chìa khóa và Bóng đèn đã rơi xuống! Nhặt Chìa khóa qua cầu ván mở cổng.', 4.0);
  }

  private updateWorldItems(dt: number): void {
    const { minY: roadMinY, maxY: roadMaxY } = this.getActiveRoadBounds();
    const maxWorldX = this.getActiveWorldWidth() - 45;

    for (const item of this.worldItems) {
      if (item.collected || item.level !== this.currentLevel) continue;

      if (item.pickupDelay > 0) {
        item.pickupDelay = Math.max(0, item.pickupDelay - dt);
      }

      if (item.z > 0 || item.vz !== 0) {
        item.vz -= 980 * dt;
        item.z += item.vz * dt;
        item.x = clamp(item.x + item.vx * dt, 50, maxWorldX);
        item.y = clamp(item.y + item.vy * dt, roadMinY + 4, roadMaxY - 4);
        item.rotation += item.vr * dt;

        if (item.z <= 0) {
          item.z = 0;
          if (item.bounces < 2 && Math.abs(item.vz) > 95) {
            item.vz = -item.vz * 0.45;
            item.vx *= 0.48;
            item.vr *= 0.45;
            item.bounces++;
            this.sound.playItemDrop(item.id);
            this.spawnParticle({
              kind: 'dust',
              x: item.x,
              y: item.y,
              vx: (Math.random() - 0.5) * 35,
              vy: -15,
              size: 4,
              maxLife: 0.3,
              color: '#b4baa6',
            });
          } else {
            item.vz = 0;
            item.vx = 0;
            item.vr = 0;
            item.rotation = item.id === 'key' ? -0.15 : 0;
            this.sound.playItemDrop(item.id);
          }
        }
      }

      // Magnetic attraction physics pulling nearby ground items toward Meziu Rex
      if (item.pickupDelay <= 0 && item.z <= 2) {
        const pull = computeMagnetPull({
          px: this.px,
          py: this.py,
          ix: item.x,
          iy: item.y,
          radius: ITEM_MAGNET_RADIUS,
          accel: ITEM_MAGNET_ACCEL,
          dt,
        });
        if (pull.active) {
          item.x = clamp(item.x + pull.dvx * 16 * dt + (this.px - item.x) * Math.min(1, dt * 4.5), 50, maxWorldX);
          item.y = clamp(item.y + pull.dvy * 16 * dt + (this.py - item.y) * Math.min(1, dt * 4.5), roadMinY + 4, roadMaxY - 4);
          if (this.magnetSfxCooldown <= 0) {
            this.magnetSfxCooldown = 0.55;
            this.sound.playMagnetPull();
          }
          if (Math.random() < 0.35) {
            this.spawnParticle({
              kind: 'sparkle',
              x: item.x + (Math.random() - 0.5) * 14,
              y: item.y - 12,
              vx: (this.px - item.x) * 1.4,
              vy: (this.py - item.y) * 1.4 - 18,
              size: 3 + Math.random() * 2,
              maxLife: 0.32,
              color: '#fde047',
            });
          }
        }
      }

      if (item.pickupDelay <= 0 && checkHitboxOverlap(this.px, this.py, 54, item.x, item.y)) {
        const res = addItemToInventory(this.inventory, item.id);
        if (res.added) {
          item.collected = true;
          // If 2-slot bag overflowed and kicked out oldest item, spawn that evicted item at Rex's feet!
          if (res.droppedItem) {
            if (res.droppedItem === 'sword') {
              this.hasSword = false;
              this.worldSword = {
                active: true,
                level: this.currentLevel,
                x: clamp(this.px - (this.facingRight ? 36 : -36), 60, maxWorldX),
                y: this.py,
                z: 24,
                vx: this.facingRight ? -75 : 75,
                vy: 0,
                vz: 115,
                rotation: 0,
                vr: 8,
                state: 'thrown_air',
                pickupDelay: 1.5,
                didThrownHit: true,
              };
            } else {
              this.worldItems.push({
                id: res.droppedItem,
                name: ITEM_METADATA[res.droppedItem].label,
                level: this.currentLevel,
                x: clamp(this.px - (this.facingRight ? 36 : -36), 60, maxWorldX),
                y: this.py,
                z: 24,
                vx: this.facingRight ? -45 : 45,
                vy: 0,
                vz: 110,
                rotation: 0,
                vr: 4,
                bounces: 0,
                collected: false,
                spawnTime: this.simTime,
                pickupDelay: 1.4,
              });
            }
          }
          this.inventory = res.nextSlots;
          this.hasSword = this.inventory.includes('sword');
          this.sound.playPickup();
          for (let i = 0; i < 10; i++) {
            this.spawnParticle({
              kind: 'sparkle',
              x: item.x,
              y: item.y - 18,
              vx: (Math.random() - 0.5) * 90,
              vy: -20 - Math.random() * 80,
              size: 4 + Math.random() * 3,
              maxLife: 0.55,
              color: item.id === 'bulb' ? '#fef08a' : item.id === 'book' ? '#f59e0b' : '#d6d3d1',
            });
          }
          const meta = ITEM_METADATA[item.id];
          const extra = item.id === 'book' ? ' Nhấn [E] để đọc!' : '';
          this.showDialogue('Nhặt vật phẩm', `Đã cất ${meta.label} vào Túi đồ (${this.inventory.length}/2).${extra}`, 2.8);
          this.pushHud(true);
        }
      }
    }
  }

  private updateWorldSword(dt: number): void {
    const sw = this.worldSword;
    if (!sw.active || sw.level !== this.currentLevel) return;

    if (sw.pickupDelay > 0) {
      sw.pickupDelay = Math.max(0, sw.pickupDelay - dt);
    }

    if (sw.state === 'thrown_air') {
      const prevDir = sw.vx >= 0 ? 1 : -1;
      sw.x += sw.vx * dt;
      sw.vz -= 640 * dt;
      sw.z += sw.vz * dt;
      sw.rotation += sw.vr * dt;

      // Hit Level 2 Boss mid-flight!
      if (!sw.didThrownHit && this.currentLevel === 2 && this.boss && this.boss.phase !== 'defeated') {
        const d = Math.hypot(sw.x - this.boss.x, sw.y - this.boss.y);
        if (d <= 86) {
          sw.didThrownHit = true;
          this.damageBoss(OLD_SWORD_THROW_DAMAGE, sw.x, sw.y - 42);
          sw.vx = -sw.vx * 0.25;
          sw.vz = 180;
          this.sound.playSwordImpact();
          this.triggerHitStop(0.05);
        }
      }
      // Hit Level 3 Boss / Minions mid-flight with Bone Sword (2 dmg)
      if (!sw.didThrownHit && this.currentLevel === 3 && this.level3Zone === 'main') {
        if (this.lv3Boss && this.lv3Boss.phase !== 'defeated' && Math.hypot(sw.x - this.lv3Boss.x, sw.y - this.lv3Boss.y) <= 84) {
          sw.didThrownHit = true;
          this.damageLv3Boss(OLD_SWORD_THROW_DAMAGE, sw.x, sw.y - 42);
          sw.vx = -sw.vx * 0.25;
          sw.vz = 180;
          this.sound.playSwordImpact();
          this.triggerHitStop(0.05);
        } else if (this.damageLv3MinionsInRadius(sw.x, sw.y, 58, OLD_SWORD_THROW_DAMAGE)) {
          sw.didThrownHit = true;
          sw.vx = -sw.vx * 0.25;
          sw.vz = 160;
          this.sound.playSwordImpact();
        }
      }

      if (sw.z <= 0) {
        sw.z = 0;
        sw.vx = 0;
        sw.vz = 0;
        sw.vr = 0;
        sw.state = 'dropped';
        // Simply drop naturally onto the ground with zero shadow or glow
        sw.rotation = (prevDir >= 0 ? 1 : -1) * 1.36;
        sw.pickupDelay = Math.max(sw.pickupDelay, 0.75);
        this.sound.playSwordPlant();
      }
      sw.x = clamp(sw.x, 70, this.getActiveWorldWidth() - 70);
    } else if (sw.z > 0) {
      sw.vz -= 780 * dt;
      sw.z = Math.max(0, sw.z + sw.vz * dt);
      if (sw.z <= 0) {
        sw.z = 0;
        sw.vz = 0;
        sw.state = 'dropped';
      }
    }

    // Magnetic attraction pulls dropped/planted Bone Sword toward Meziu Rex
    if (sw.pickupDelay <= 0 && sw.state !== 'thrown_air' && !this.hasSword) {
      const pull = computeMagnetPull({
        px: this.px,
        py: this.py,
        ix: sw.x,
        iy: sw.y,
        radius: ITEM_MAGNET_RADIUS + 20,
        accel: ITEM_MAGNET_ACCEL,
        dt,
      });
      if (pull.active) {
        const { minY: roadMinY, maxY: roadMaxY } = this.getActiveRoadBounds();
        sw.state = 'picking_up';
        sw.x = clamp(sw.x + pull.dvx * 18 * dt + (this.px - sw.x) * Math.min(1, dt * 4.8), 65, this.getActiveWorldWidth() - 65);
        sw.y = clamp(sw.y + pull.dvy * 18 * dt + (this.py - sw.y) * Math.min(1, dt * 4.8), roadMinY + 4, roadMaxY - 4);
        if (this.magnetSfxCooldown <= 0) {
          this.magnetSfxCooldown = 0.55;
          this.sound.playMagnetPull();
        }
        if (Math.random() < 0.4) {
          this.spawnParticle({
            kind: 'sparkle',
            x: sw.x + (Math.random() - 0.5) * 18,
            y: sw.y - 16,
            vx: (this.px - sw.x) * 1.6,
            vy: (this.py - sw.y) * 1.6 - 20,
            size: 3.5 + Math.random() * 2,
            maxLife: 0.35,
            color: '#fde047',
          });
        }
      }
    }

    // Auto-equip & store inside 2-slot inventory when Meziu Rex reaches the Bone Sword
    if (
      sw.pickupDelay <= 0 &&
      sw.state !== 'thrown_air' &&
      !this.hasSword &&
      checkHitboxOverlap(this.px, this.py, 58, sw.x, sw.y)
    ) {
      const invRes = addItemToInventory(this.inventory, 'sword');
      if (invRes.added) {
        if (invRes.droppedItem) {
          this.worldItems.push({
            id: invRes.droppedItem,
            name: ITEM_METADATA[invRes.droppedItem].label,
            level: this.currentLevel,
            x: clamp(this.px - (this.facingRight ? 36 : -36), 60, this.getActiveWorldWidth() - 60),
            y: this.py,
            z: 24,
            vx: this.facingRight ? -45 : 45,
            vy: 0,
            vz: 110,
            rotation: 0,
            vr: 4,
            bounces: 0,
            collected: false,
            spawnTime: this.simTime,
            pickupDelay: 1.4,
          });
        }
        this.inventory = invRes.nextSlots;
        this.hasSword = true;
        sw.active = false;
        this.sound.playPickup();
        for (let i = 0; i < 12; i++) {
          this.spawnParticle({
            kind: 'sparkle',
            x: sw.x + (Math.random() - 0.5) * 32,
            y: sw.y - 24,
            vx: (Math.random() - 0.5) * 110,
            vy: -30 - Math.random() * 80,
            size: 4 + Math.random() * 3,
            maxLife: 0.6,
            color: '#fde047',
          });
        }
        this.showDialogue('Kiếm Xương Cổ!', 'Đã cất Kiếm Xương vào Túi đồ! Chém 4 hướng bằng [J], ném [G] hoặc thả [Q]!', 3.6);
        this.pushHud(true);
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b || b.phase === 'defeated') return;

    b.animTime += dt;
    b.stateTimer += dt;
    if (b.hitFlashTimer > 0) b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);

    const dxToPlayer = this.px - b.x;
    const dyToPlayer = this.py - b.y;
    const distToPlayer = Math.hypot(dxToPlayer, dyToPlayer);

    if (b.state === 'transform') {
      b.transformStage = Math.min(3, Math.floor((b.stateTimer / b.stateDuration) * 4));
      if (Math.random() < 0.4) {
        this.spawnParticle({
          kind: 'sparkle',
          x: b.x + (Math.random() - 0.5) * 90,
          y: b.y - 30 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 160,
          vy: -40 - Math.random() * 100,
          size: 4 + Math.random() * 3,
          maxLife: 0.45,
          color: '#38bdf8',
        });
      }
      if (b.stateTimer >= b.stateDuration) {
        b.phase = 'cyber';
        b.state = 'laser_fire';
        b.stateTimer = 0;
        b.stateDuration = 1.75;
        b.didAttackHit = false;
        b.facingRight = dxToPlayer >= 0;
        this.startBossLaser(b);
      }
      return;
    }

    if (b.state === 'roar') {
      b.facingRight = dxToPlayer >= 0;
      if (b.stateTimer >= b.stateDuration) {
        b.state = 'walk';
        b.stateTimer = 0;
        b.stateDuration = 1.7;
      }
      return;
    }

    if (b.state === 'walk') {
      b.facingRight = dxToPlayer >= 0;
      const moveSpeed = b.phase === 'cyber' ? 148 : 118;
      const moveYSpeed = 95;
      const dirX = Math.abs(dxToPlayer) > 28 ? Math.sign(dxToPlayer) : 0;
      const dirY = Math.abs(dyToPlayer) > 14 ? Math.sign(dyToPlayer) : 0;

      b.x = clamp(b.x + dirX * moveSpeed * dt, 240, LV2_EXIT_GATE_X - 110);
      b.y = clamp(b.y + dirY * moveYSpeed * dt, LV2_ROAD_MIN_Y + 8, LV2_ROAD_MAX_Y - 6);

      b.stepDustAcc += Math.hypot(dirX * moveSpeed * dt, dirY * moveYSpeed * dt);
      if (b.stepDustAcc >= 48) {
        b.stepDustAcc = 0;
        this.sound.playBossFootstep();
        this.shake(0.1, 0.08);
        this.spawnParticle({
          kind: 'dust',
          x: b.x + (b.facingRight ? -24 : 24),
          y: b.y + 4,
          vx: (Math.random() - 0.5) * 45,
          vy: -14 - Math.random() * 14,
          size: 7 + Math.random() * 4,
          maxLife: 0.45,
          color: '#78716c',
        });
      }

      if (b.stateTimer >= b.stateDuration || distToPlayer < 175) {
        // Choose next fierce boss attack
        const roll = Math.random();
        b.didAttackHit = false;
        b.didSpawnRocks = false;
        b.facingRight = dxToPlayer >= 0;

        if (b.phase === 'cyber' && roll < 0.42) {
          b.state = 'laser_fire';
          b.stateTimer = 0;
          b.stateDuration = 1.75;
          this.startBossLaser(b);
        } else if (roll < 0.72 || distToPlayer < 210) {
          b.state = 'tail_smash';
          b.stateTimer = 0;
          b.stateDuration = 1.15;
        } else {
          b.state = 'roll_charge';
          b.stateTimer = 0;
          b.stateDuration = 1.35;
          this.sound.playBossRoar();
        }
      }
      return;
    }

    if (b.state === 'tail_smash') {
      const t = b.stateTimer / b.stateDuration;
      // Peak tail slam impact around 0.45
      if (t >= 0.44 && !b.didSpawnRocks) {
        b.didSpawnRocks = true;
        this.sound.playEarthquakeSlam();
        this.shake(0.48, 0.34);

        // Spawn 2 to 5 boulders (mix of falling boulders & flying rocks across the arena!)
        const rockCount = pickBoulderCount(Math.random());
        for (let r = 0; r < rockCount; r++) {
          const isFlying = r === 0 || (rockCount >= 4 && r === 1);
          if (isFlying) {
            const dir = dxToPlayer >= 0 ? 1 : -1;
            this.bossRocks.push({
              id: this.nextRockId++,
              x: b.x + dir * 48,
              y: clamp(b.y + (Math.random() - 0.5) * 44, LV2_ROAD_MIN_Y + 6, LV2_ROAD_MAX_Y - 6),
              z: 28,
              vx: dir * (270 + Math.random() * 140),
              vy: (Math.random() - 0.5) * 40,
              vz: 240 + Math.random() * 120,
              radius: 22,
              rotation: 0,
              vr: dir * 9,
              active: true,
              hasHitPlayer: false,
              mode: 'flying',
            });
          } else {
            const targetX = clamp(
              this.px + (Math.random() - 0.5) * 340,
              180,
              LV2_EXIT_GATE_X - 100
            );
            const targetY = clamp(
              this.py + (Math.random() - 0.5) * 64,
              LV2_ROAD_MIN_Y + 8,
              LV2_ROAD_MAX_Y - 6
            );
            this.bossRocks.push({
              id: this.nextRockId++,
              x: targetX,
              y: targetY,
              z: 360 + r * 65,
              vx: (Math.random() - 0.5) * 24,
              vy: 0,
              vz: -40,
              radius: 24,
              rotation: Math.random() * Math.PI,
              vr: (Math.random() - 0.5) * 7,
              active: true,
              hasHitPlayer: false,
              mode: 'falling',
            });
          }
        }

        // Direct shockwave hit if Rex is grounded near tail club
        if (!b.didAttackHit && this.pz < 24 && Math.hypot(this.px - b.x, (this.py - b.y) * 1.2) < 195) {
          b.didAttackHit = true;
          this.damagePlayerLevel2(BOSS_HIT_DAMAGE_TO_PLAYER, 'Trúng chiêu động đất quất đuôi của Giáp Sắt 1.3!');
        }
      }

      if (b.stateTimer >= b.stateDuration) {
        b.state = 'walk';
        b.stateTimer = 0;
        b.stateDuration = 1.45;
      }
      return;
    }

    if (b.state === 'roll_charge') {
      const t = b.stateTimer / b.stateDuration;
      if (t >= 0.22 && t <= 0.86) {
        const dir = b.facingRight ? 1 : -1;
        const speed = b.phase === 'cyber' ? 420 : 365;
        b.x = clamp(b.x + dir * speed * dt, 220, LV2_EXIT_GATE_X - 100);
        b.y = clamp(b.y + Math.sign(dyToPlayer) * 45 * dt, LV2_ROAD_MIN_Y + 8, LV2_ROAD_MAX_Y - 6);

        if (Math.random() < 0.45) {
          this.spawnParticle({
            kind: 'dust',
            x: b.x - dir * 32,
            y: b.y + 4,
            vx: -dir * 60,
            vy: -20 - Math.random() * 25,
            size: 8 + Math.random() * 5,
            maxLife: 0.45,
            color: '#8c8374',
          });
        }

        if (!b.didAttackHit && this.pz < 48 && Math.hypot(this.px - b.x, (this.py - b.y) * 1.25) < 92) {
          b.didAttackHit = true;
          this.damagePlayerLevel2(BOSS_HIT_DAMAGE_TO_PLAYER, 'Bị Giáp Sắt 1.3 cuộn tròn húc trúng!');
        }
      }

      if (b.stateTimer >= b.stateDuration) {
        b.state = 'walk';
        b.stateTimer = 0;
        b.stateDuration = 1.35;
      }
      return;
    }

    if (b.state === 'laser_fire') {
      if (b.stateTimer >= b.stateDuration) {
        this.bossLaser.active = false;
        b.state = 'walk';
        b.stateTimer = 0;
        b.stateDuration = 1.5;
      }
    }
  }

  private updateLv2CoverObstacles(dt: number): void {
    for (const obs of this.lv2CoverObstacles) {
      obs.scorchTimer = 0;

      if (obs.status === 'falling') {
        obs.fallVel += dt * 3.8;
        obs.fallAngle += obs.fallDir * obs.fallVel * dt;
        if (Math.abs(obs.fallAngle) >= 1.44) {
          obs.fallAngle = obs.fallDir * 1.46;
          obs.status = 'destroyed';
          obs.fallAlpha = 1;
          if (!obs.didThud) {
            obs.didThud = true;
            this.sound.playTreeFallThud();
            this.shake(0.32, 0.24);
            this.spawnTreeLeaves(obs.x + obs.fallDir * 110, obs.y - 14, 16);
            for (let k = 0; k < 10; k++) {
              this.spawnParticle({
                kind: 'dust',
                x: obs.x + obs.fallDir * (40 + Math.random() * 90),
                y: obs.y + (Math.random() - 0.5) * 14,
                vx: (Math.random() - 0.5) * 90,
                vy: -20 - Math.random() * 40,
                size: 6 + Math.random() * 4,
                maxLife: 0.6,
                color: '#57534e',
              });
            }
          }
        }
      } else if (obs.status === 'destroyed' && obs.fallAlpha > 0) {
        obs.fallAlpha = Math.max(0, obs.fallAlpha - dt * 0.72);
      }
    }
  }

  private startBossLaser(b: BossEntity): void {
    const dir: 1 | -1 = this.px >= b.x ? 1 : -1;
    b.facingRight = dir === 1;
    this.bossLaser = {
      active: true,
      charging: true,
      firing: false,
      originX: b.x + dir * 72,
      originY: b.y - 52,
      dir,
      hitX: null,
      targetY: b.y,
      timer: 0,
      hasHitPlayer: false,
      appliedTargets: [],
    };
    this.sound.playLaserCharge();
  }

  private updateBossLaser(dt: number): void {
    const l = this.bossLaser;
    const b = this.boss;
    if (!l.active || !b || b.phase === 'defeated') {
      l.active = false;
      return;
    }

    l.timer += dt;
    l.originX = b.x + l.dir * 74;
    l.originY = b.y - 54;
    l.targetY = b.y;

    const laserTargets: LaserCoverTarget[] = [
      ...this.lv2CoverObstacles
        .filter((o) => o.status === 'standing')
        .map((o) => ({
          id: o.id,
          x: o.x,
          y: o.y,
          blocking: o.kind === 'palm',
          halfHeight: o.kind === 'palm' ? 62 : 42,
        })),
      {
        id: 'lv2_return_gate',
        x: LV2_RETURN_PORTAL_X,
        y: LV2_RETURN_PORTAL_Y,
        blocking: true,
        halfHeight: 96,
      },
      {
        id: 'lv2_exit_gate',
        x: LV2_EXIT_GATE_X,
        y: LV2_EXIT_GATE_Y,
        blocking: true,
        halfHeight: 96,
      },
    ];

    const impact = resolveLaserBeamImpact({
      originX: l.originX,
      dir: l.dir,
      targetY: l.targetY,
      maxRange: 1200,
      targets: laserTargets,
    });
    l.hitX = impact.endX;

    if (l.timer < 0.88) {
      l.charging = true;
      l.firing = false;
    } else if (l.timer < 1.5) {
      if (!l.firing) {
        l.charging = false;
        l.firing = true;
        this.sound.playLaserBlast();
        this.shake(0.35, 0.26);
      }

      // Handle laser impact against standing cover palms & stone arches (NO black scorch marks)
      if (impact.hitTargetId && !l.appliedTargets.includes(impact.hitTargetId)) {
        l.appliedTargets.push(impact.hitTargetId);
        if (impact.hitTargetId === 'lv2_return_gate' || impact.hitTargetId === 'lv2_exit_gate') {
          this.sound.playTreeCharCrack();
        } else {
          const obs = this.lv2CoverObstacles.find((o) => o.id === impact.hitTargetId);
          if (obs && obs.status === 'standing' && obs.kind === 'palm') {
            const hitRes = applyLaserHitToPalm(obs.laserHits, l.dir);
            obs.laserHits = hitRes.nextHits;
            obs.scorchTimer = 0;
            obs.permanentFloorScorch = false;
            if (hitRes.broken) {
              obs.status = 'falling';
              obs.fallDir = hitRes.fallDir;
              obs.fallAngle = 0;
              obs.fallVel = 0.35;
              this.sound.playTreeSnap();
              this.shake(0.28, 0.22);
              this.spawnTreeLeaves(obs.x, obs.y - 160, 14);
              this.showDialogue('Cây dừa gãy đổ!', 'Tia Laser đã bắn gãy cây dừa chắn đường!', 2.6);
            } else {
              this.sound.playTreeCharCrack();
              this.showDialogue('Che chắn!', 'Cây dừa đã chặn tia Laser! Thêm 1 phát nữa sẽ gãy đổ!', 2.5);
            }
          }
        }
        for (let s = 0; s < 14; s++) {
          this.spawnParticle({
            kind: 'sparkle',
            x: impact.endX + (Math.random() - 0.5) * 20,
            y: l.originY + (Math.random() - 0.5) * 32,
            vx: -l.dir * (60 + Math.random() * 140),
            vy: -40 + (Math.random() - 0.5) * 140,
            size: 4 + Math.random() * 3,
            maxLife: 0.55,
            color: s % 2 === 0 ? '#ef4444' : '#fde047',
          });
        }
      }

      // Check laser collision along beam stopping at impact.endX (cover palm shields Rex behind it!)
      const maxReachDist = Math.abs(impact.endX - l.originX);
      const playerDist = Math.abs(this.px - l.originX);
      if (!l.hasHitPlayer && this.invulnTimer <= 0 && this.pz < 66 && playerDist <= maxReachDist + 10) {
        const inFront = l.dir === 1 ? this.px >= l.originX - 18 : this.px <= l.originX + 18;
        const distBeam = Math.abs(this.py - l.targetY);
        if (inFront && distBeam <= 42) {
          l.hasHitPlayer = true;
          this.damagePlayerLevel2(BOSS_HIT_DAMAGE_TO_PLAYER, 'Bị Súng Laser của Giáp Sắt 1.3 bắn trúng!');
        }
      }
    } else {
      l.charging = false;
      l.firing = false;
      l.active = false;
    }
  }

  private updateBossRocks(dt: number): void {
    for (let i = this.bossRocks.length - 1; i >= 0; i--) {
      const r = this.bossRocks[i];
      if (!r.active) {
        this.bossRocks.splice(i, 1);
        continue;
      }

      r.x += r.vx * dt;
      r.y = clamp(r.y + r.vy * dt, LV2_ROAD_MIN_Y, LV2_ROAD_MAX_Y);
      r.vz -= 740 * dt;
      r.z += r.vz * dt;
      r.rotation += r.vr * dt;

      // Check rock collision with Meziu Rex
      if (!r.hasHitPlayer && this.invulnTimer <= 0) {
        const dz = Math.abs(r.z - (this.pz + 24));
        const dxy = Math.hypot(r.x - this.px, (r.y - this.py) * 1.2);
        if (dxy <= r.radius + 26 && dz <= 44) {
          r.hasHitPlayer = true;
          r.active = false;
          this.sound.playBoulderCrash();
          this.damagePlayerLevel2(BOSS_HIT_DAMAGE_TO_PLAYER, 'Bị đá rơi của Giáp Sắt 1.3 đè trúng!');
          for (let k = 0; k < 8; k++) {
            this.spawnParticle({
              kind: 'rock',
              x: r.x,
              y: r.y - r.z,
              vx: (Math.random() - 0.5) * 180,
              vy: -50 - Math.random() * 120,
              size: 5 + Math.random() * 4,
              maxLife: 0.5,
              color: '#78716c',
            });
          }
          continue;
        }
      }

      // Ground impact
      if (r.z <= 0) {
        r.z = 0;
        if (r.mode === 'flying' && Math.abs(r.vz) > 150) {
          r.vz = -r.vz * 0.42;
          r.vx *= 0.72;
          this.sound.playBoulderCrash();
        } else {
          this.sound.playBoulderCrash();
          this.shake(0.14, 0.12);
          for (let k = 0; k < 8; k++) {
            this.spawnParticle({
              kind: 'rock',
              x: r.x + (Math.random() - 0.5) * 18,
              y: r.y,
              vx: (Math.random() - 0.5) * 160,
              vy: -40 - Math.random() * 90,
              size: 5 + Math.random() * 4,
              maxLife: 0.48,
              color: '#78716c',
            });
          }
          r.active = false;
        }
      }

      if (r.x < -80 || r.x > LV2_WORLD_WIDTH + 80) {
        r.active = false;
      }
    }
  }

  private damagePlayerLevel2(amount: number, reason: string): void {
    if (this.invulnTimer > 0 || this.state !== 'playing') return;
    const res = applyPlayerLevel2Damage(this.playerHp, amount);
    this.playerHp = res.nextHp;
    this.invulnTimer = 1.05;
    this.hitFlashTimer = 0.22;
    this.triggerHitStop(0.06); // CameraShake.TriggerHitStop
    this.shake(0.28, 0.24); // CameraShake.Shake
    this.sound.playRexBiteHurt();

    if (res.defeated) {
      this.triggerDefeatGameOver(reason, false);
    } else {
      this.showDialogue('Meziu Rex', `Á! Mất ${amount} máu (${this.playerHp}/${LV2_PLAYER_MAX_HP} HP)!`, 2.2);
      this.pushHud(true);
    }
  }

  private unlockAncientGate(): void {
    this.gateUnlocked = true;
    this.gateAnimPhase = 'key_insert';
    this.gateAnimTimer = 0;
    this.gateOpenProgress = 0;
    this.inventory = removeItemFromInventory(this.inventory, 'key');
    if (this.selectedSlot !== null && !this.inventory[this.selectedSlot]) {
      this.selectedSlot = this.inventory.length > 0 ? 0 : null;
    }
    this.gateShake = 0.72;
    this.lv1GateTransitionTimer = 1.65;
    this.shake(0.32, 0.22);
    this.triggerHitStop(0.05);
    this.sound.playGateUnlockVictory();
    this.showDialogue('Cánh Cổng Cổ Đại', 'Đang tra chìa khóa xoay ổ... Thắp sáng cổng ánh sáng dẫn sang Level 2!', 3.2);
    this.pushHud(true);
  }

  private completeLevel3(): void {
    this.state = 'victory';
    this.clearInputs();
    this.sound.playGateUnlockVictory();
    this.sound.stopMusic();
    if (this.bestTimeSec === null || this.elapsedSec < this.bestTimeSec) {
      this.bestTimeSec = this.elapsedSec;
      try {
        localStorage.setItem('meziu_lv1_best_time', this.bestTimeSec.toFixed(2));
      } catch {
        // ignore
      }
    }
    this.syncBodyState();
    this.pushHud(true);
  }

  private triggerDefeatGameOver(reason: string, fromAbyss: boolean): void {
    this.state = 'gameover';
    this.deathReason = reason;
    this.respawnCountdown = 2.6;
    this.fallVy = fromAbyss ? 80 : -140;
    this.fallRot = 0;
    this.fallAlpha = 1;
    this.shake(0.42, 0.3);
    this.clearInputs();
    this.sound.stopMusic();
    if (fromAbyss) {
      this.sound.playFallAbyss();
    }
    this.sound.playAwwDefeat();
    this.syncBodyState();
    this.pushHud(true);
  }

  private updateCamera(dt: number): void {
    const viewWorldW = WORLD_HEIGHT * (this.viewW / this.viewH);
    const worldW = this.getActiveWorldWidth();
    const lerp = 1 - Math.exp(-5.5 * dt);

    if (this.currentLevel === 2 && this.bossIntroTimer > 0 && this.boss) {
      // Smoothly pull out over the final 1.8s back to Rex
      const pullOut = this.bossIntroTimer < 1.8 ? this.bossIntroTimer / 1.8 : 1;
      const targetZoom = 1 + 0.48 * pullOut;
      const bossFocusX = clamp(this.boss.x - viewWorldW * 0.5, 0, Math.max(0, worldW - viewWorldW));
      const playerFocusX = clamp(this.px + 95 - viewWorldW * 0.45, 0, Math.max(0, worldW - viewWorldW));
      const targetCamX = playerFocusX + (bossFocusX - playerFocusX) * pullOut;
      const targetFocusY = WORLD_HEIGHT * 0.5 + (this.boss.y - 112 - WORLD_HEIGHT * 0.5) * pullOut;

      this.camZoom += (targetZoom - this.camZoom) * lerp;
      this.camX += (targetCamX - this.camX) * lerp;
      this.camFocusY += (targetFocusY - this.camFocusY) * lerp;
      return;
    }

    if (this.currentLevel === 3 && this.level3Zone === 'main' && this.lv3BossTransformTimer > 0 && this.lv3Boss) {
      // Dramatic zoom right onto the Swamp Betrayer clutching his head in pain before F2 portrait!
      const targetZoom = 1.92;
      const targetCamX = clamp(this.lv3Boss.x - viewWorldW * 0.5, 0, Math.max(0, worldW - viewWorldW));
      const targetFocusY = this.lv3Boss.y - 84;
      const zoomLerp = 1 - Math.exp(-4.2 * dt);

      this.camZoom += (targetZoom - this.camZoom) * zoomLerp;
      this.camX += (targetCamX - this.camX) * zoomLerp;
      this.camFocusY += (targetFocusY - this.camFocusY) * zoomLerp;
      return;
    }

    if (this.isJonesDialogueOpen() && this.isJonesVisibleInCurrentScene()) {
      const isLv3 = this.currentLevel === 3;
      const scale = isLv3 ? JONES_SCALE_LV3 : JONES_SCALE_DEFAULT;
      // Zoom smoothly onto Jones's face while leaving bottom space clear for the quiz card
      const targetZoom = this.jonesZoomActive ? 2.45 : 1.75;
      const targetCamX = clamp(this.jones.x - viewWorldW * 0.5, 0, Math.max(0, worldW - viewWorldW));
      const faceCenterOffset = 190 * scale;
      const targetFocusY = this.jones.y - faceCenterOffset + (this.jonesZoomActive ? 28 : 16);
      const zoomLerp = 1 - Math.exp(-4.8 * dt);

      this.camZoom += (targetZoom - this.camZoom) * zoomLerp;
      this.camX += (targetCamX - this.camX) * zoomLerp;
      this.camFocusY += (targetFocusY - this.camFocusY) * zoomLerp;
      return;
    }

    const lookAhead = this.facingRight ? 95 : -95;
    const targetCamX = clamp(this.px + lookAhead - viewWorldW * 0.45, 0, Math.max(0, worldW - viewWorldW));
    this.camX += (targetCamX - this.camX) * (1 - Math.exp(-6.5 * dt));
    this.camZoom += (1 - this.camZoom) * lerp;
    this.camFocusY += (WORLD_HEIGHT * 0.5 - this.camFocusY) * lerp;
  }

  private updateEyes(dt: number): void {
    if (this.blinkDuration > 0) {
      this.blinkDuration = Math.max(0, this.blinkDuration - dt);
    } else {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkDuration = 0.13;
        this.blinkTimer = 2.5 + Math.random() * 2.4;
      }
    }

    let tx = this.facingRight ? 1 : -1;
    let ty = 0;

    if (this.currentLevel === 2 && this.boss && this.boss.phase !== 'defeated') {
      tx = this.boss.x >= this.px ? (this.facingRight ? 0.9 : -0.9) : (this.facingRight ? -0.9 : 0.9);
      ty = -0.15;
    } else {
      const threateningBird = this.pterodactyls.find(
        (p) => !p.isSilhouette && (p.phase === 'telegraph' || p.phase === 'diving') && Math.abs(p.x - this.px) < 340
      );
      const nearbyItem = this.worldItems.find(
        (it) => !it.collected && it.level === this.currentLevel && Math.abs(it.x - this.px) < 190
      );
      if (threateningBird) {
        tx = threateningBird.x >= this.px ? (this.facingRight ? 0.8 : -0.8) : (this.facingRight ? -0.8 : 0.8);
        ty = threateningBird.y < this.py - 40 ? -0.9 : 0.1;
      } else if (nearbyItem) {
        tx = nearbyItem.x >= this.px ? (this.facingRight ? 0.7 : -0.7) : (this.facingRight ? -0.7 : 0.7);
        ty = nearbyItem.z > 40 ? -0.85 : 0.65;
      } else if (!this.leftTreeLooted && Math.abs(this.px - LEFT_TREE_X) < 160) {
        tx = 0.35;
        ty = -0.85;
      } else if (Math.abs(this.px - GATE_X) < 180) {
        tx = 0.9;
        ty = -0.25;
      } else if (this.pz > 10) {
        ty = this.vz > 0 ? -0.45 : 0.55;
      }
    }

    const eyeLerp = 1 - Math.exp(-12 * dt);
    this.gazeX += (tx - this.gazeX) * eyeLerp;
    this.gazeY += (ty - this.gazeY) * eyeLerp;
  }

  private updateHintPrompt(): void {
    if (this.lv1GateTransitionTimer > 0 || this.hatchPhase === 'wobble') {
      this.hintPrompt = null;
      return;
    }

    if (this.currentLevel === 3) {
      this.branchActionPrompt = null;
      this.branchActionKind = null;
      if (this.level3Zone === 'main') {
        if (this.px <= LV3_RETURN_PORTAL_X + 75) {
          this.hintPrompt = 'Đi tiếp sang trái để quay lại Màn 2';
        } else if (isNearLevel3BranchEntrance(this.px, this.py)) {
          this.branchActionKind = 'enter_branch';
          this.branchActionPrompt = 'Mở lối rẽ bí mật [E]';
          this.hintPrompt = 'Bấm [E] hoặc đi thẳng lên giữa hai bệ đá để vào nhánh rẽ bí mật!';
        } else if (this.lv3Dagger.active && this.lv3Dagger.state === 'embedded' && Math.hypot(this.px - this.lv3Dagger.x, this.py - this.lv3Dagger.y) <= 135) {
          this.hintPrompt =
            this.lv3Dagger.owner === 'boss_throw'
              ? 'Nhấn [G] để cướp Dao Thủy Quái! (+1 Dame, -2s Hồi chiêu)'
              : 'Nhấn [G] để nhặt Dao Thủy Quái! (+1 Dame, -2s Hồi chiêu)';
        } else if (this.px >= LV3_EXIT_GATE_X - 120) {
          this.hintPrompt = this.lv3BossDefeated
            ? 'Bước vào cổng phía đông để hoàn thành Màn 3!'
            : 'Đánh bại Kẻ Phản Bội Đầm Lầy để mở cổng phía đông!';
        } else if (this.hasDagger && this.lv3Boss && this.lv3Boss.phase !== 'defeated') {
          this.hintPrompt = 'Đang cầm Dao Thủy Quái (+1 Dame, -2s Hồi chiêu) · [J] Chém · [G] Phi dao!';
        } else {
          this.hintPrompt = null;
        }
      } else {
        if (isNearLevel3BranchReturn(this.px)) {
          this.branchActionKind = 'exit_branch';
          this.branchActionPrompt = '◀ Quay lại đại lộ [E]';
          this.hintPrompt = 'Bấm [E] hoặc đi sang trái để trở lại đại lộ chính Màn 3';
        } else if (this.jones.mode === 'waiting' && Math.abs(this.px - this.jones.x) > 180) {
          this.hintPrompt = 'Phía trước có một người bạn lạ mặt... hãy tiến lại gần!';
        } else {
          this.hintPrompt = null;
        }
      }
      return;
    }

    this.branchActionPrompt = null;
    this.branchActionKind = null;

    if (this.currentLevel === 2) {
      if (this.bossDefeatTimer > 0) {
        this.hintPrompt = `Giáp Sắt 1.3 đã bị đánh bại! Slow-motion (${Math.ceil(this.bossDefeatTimer)}s)...`;
        return;
      }
      if (this.bossIntroTimer > 0) {
        this.hintPrompt = `Đang giới thiệu Boss Giáp Sắt 1.3 (${Math.ceil(this.bossIntroTimer)}s) — Di chuyển & tấn công tạm khóa!`;
        return;
      }
      if (this.px <= LV2_RETURN_PORTAL_X + 75) {
        this.hintPrompt = 'Cổng quay lại Màn 1 · Đi tiếp sang trái để trở về Level 1';
      } else if (this.worldSword.active && Math.abs(this.px - this.worldSword.x) < 120) {
        this.hintPrompt = 'Bước tới để nhặt Kiếm Xương Cổ!';
      } else if (this.boss && this.boss.phase !== 'defeated') {
        if (this.bossLaser.charging) {
          this.hintPrompt = 'CẢNH BÁO LASER! Nấp sau cây dừa hoặc nhảy [Space] né tia ngắm!';
        } else if (this.boss.state === 'tail_smash') {
          this.hintPrompt = 'Động đất quất đuôi! Né bóng đá rơi hoặc dùng Kiếm [J] chém vỡ!';
        } else if (this.hasSword) {
          this.hintPrompt = 'Giữ Lên/Xuống/Trái/Phải + [J] để chém 4 hướng · [G] Ném kiếm!';
        } else {
          this.hintPrompt = 'Nhặt Kiếm Xương hoặc né đòn Giáp Sắt 1.3!';
        }
      } else if (this.bossDefeated) {
        this.hintPrompt = 'Cổng đông đã mở! Đi sang phải để tiến vào Màn 3!';
      } else {
        this.hintPrompt = null;
      }
      return;
    }

    const activeDive = this.pterodactyls.find((p) => !p.isSilhouette && (p.phase === 'telegraph' || p.phase === 'diving'));
    if (activeDive) {
      if (activeDive.phase === 'telegraph') {
        this.hintPrompt = 'Cảnh báo !! Khủng long bay sắp lao xuống — Đánh [J]/Đá [K] hoặc né đòn!';
      } else if (activeDive.attackPattern === 'vertical') {
        this.hintPrompt = 'Bổ nhào thẳng đứng! Né sang Trái hoặc Phải — hoặc Đánh [J]/Đá [K] phản công!';
      } else if (activeDive.attackPattern === 'diag_lr') {
        this.hintPrompt = 'Bay chéo Trái → Phải! Nhảy [Space] + né sang Trái để tránh bị cắn!';
      } else {
        this.hintPrompt = 'Bay chéo Phải → Trái! Di chuyển Nhảy [Space] + né sang Phải!';
      }
      return;
    }

    if (!this.leftTreeLooted && Math.abs(this.px - LEFT_TREE_X) < 105) {
      this.hintPrompt = 'Bấm [K] 2 lần liên tiếp (Quất đuôi) vào cây dừa!';
    } else if (Math.abs(this.px - STATUE_X) < 75) {
      this.hintPrompt = 'Bấm [J] để kiểm tra Tượng Khủng Long';
    } else if (Math.abs(this.px - BOOK_X) < 85 && !this.inventory.includes('book')) {
      this.hintPrompt = 'Bước tới để nhặt Cuốn Sách Cổ (bấm [E] để đọc)';
    } else if (Math.abs(this.px - GATE_X) < 130) {
      if (this.gateUnlocked) {
        this.hintPrompt = 'Cửa hầm đã mở — bước vào cổng đá để sang Level 2!';
      } else {
        this.hintPrompt = canUnlockGate(this.inventory)
          ? 'Đang có Chìa khóa — chạm hoặc bấm [J] để mở cổng đá!'
          : 'Cánh cổng bị khóa · Cần Chìa khóa từ cây dừa bên trái';
      }
    } else if (this.px > BRIDGE_START_X - 40 && this.px < BRIDGE_END_X + 20) {
      this.hintPrompt = 'Đi đúng giữa ván cầu gỗ kẻo rơi xuống vực!';
    } else {
      this.hintPrompt = null;
    }
  }

  private updateAmbientWorld(dt: number): void {
    const worldW = this.getActiveWorldWidth();
    for (const c of this.clouds) {
      c.x += c.speed * this.windDir * dt;
      if (c.x > worldW + 260) c.x = -280;
      if (c.x < -300) c.x = worldW + 240;
    }

    const activeCombatAllowed =
      this.currentLevel === 1 &&
      this.state === 'playing' &&
      this.hatchPhase !== 'wobble' &&
      this.lv1GateTransitionTimer <= 0;
    const activeAttackers = this.pterodactyls.filter((pt) => !pt.isSilhouette && pt.phase !== 'cruise').length;

    for (let i = this.pterodactyls.length - 1; i >= 0; i--) {
      const p = this.pterodactyls[i];
      p.flapPhase += p.flapSpeed * dt;
      if (p.hitFlashTimer > 0) p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
      if (p.hitCooldownTimer > 0) p.hitCooldownTimer = Math.max(0, p.hitCooldownTimer - dt);

      if (p.isSilhouette || p.phase === 'cruise') {
        p.x += p.speed * dt;
        if (
          activeCombatAllowed &&
          !p.isSilhouette &&
          !p.aggroRolled &&
          activeAttackers < 1 &&
          Math.abs(p.x - this.px) < 420 &&
          this.px > 180 &&
          this.px < GATE_X - 90
        ) {
          p.aggroRolled = true;
          if (rollPterodactylAggro(Math.random())) {
            p.phase = 'telegraph';
            p.telegraphTimer = PTERODACTYL_TELEGRAPH_SEC;
            p.flapSpeed = 10.5;
            this.sound.playPteroWarning();
          }
        }

        if (p.x > worldW + 240 || p.x < -260) {
          this.pterodactyls.splice(i, 1);
        }
      } else if (p.phase === 'telegraph') {
        const hoverX = clamp(this.px + (p.x >= this.px ? 70 : -70), 90, worldW - 90);
        p.x += (hoverX - p.x) * Math.min(1, dt * 4);
        p.y += (140 - p.y) * Math.min(1, dt * 5);
        p.telegraphTimer -= dt;

        if (p.telegraphTimer <= 0) {
          p.attackPattern = pickPterodactylAttackPattern(Math.random());
          p.attackTargetX = this.px;
          p.attackTargetY = this.py;
          p.attackProgress = 0;
          p.didHitThisPass = false;

          if (p.attackPattern === 'vertical') {
            p.attackStartX = this.px;
            p.attackStartY = 85;
            p.x = p.attackStartX;
            p.y = p.attackStartY;
          } else if (p.attackPattern === 'diag_lr') {
            p.attackStartX = clamp(this.px - 260, 70, worldW - 240);
            p.attackStartY = 92;
            p.x = p.attackStartX;
            p.y = p.attackStartY;
            p.speed = Math.abs(p.speed);
          } else {
            p.attackStartX = clamp(this.px + 260, 240, worldW - 70);
            p.attackStartY = 92;
            p.x = p.attackStartX;
            p.y = p.attackStartY;
            p.speed = -Math.abs(p.speed);
          }
          p.phase = 'diving';
          p.flapSpeed = 13.0;
          this.sound.playPteroSwoop();
        }
      } else if (p.phase === 'diving') {
        const diveDuration = 0.92;
        p.attackProgress += dt / diveDuration;
        const t = clamp(p.attackProgress, 0, 1);

        if (p.attackPattern === 'vertical') {
          p.x = p.attackStartX;
          if (t < 0.72) {
            const k = t / 0.72;
            p.y = p.attackStartY + (p.attackTargetY - 26 - p.attackStartY) * (k * k);
          } else {
            const k = (t - 0.72) / 0.28;
            p.y = (p.attackTargetY - 26) - k * 46;
          }
        } else {
          const dir = p.attackPattern === 'diag_lr' ? 1 : -1;
          const endX = p.attackTargetX + dir * 240;
          p.x = p.attackStartX + (endX - p.attackStartX) * t;
          const apexY = p.attackTargetY - 24;
          const arc = Math.sin(t * Math.PI);
          p.y = p.attackStartY + (apexY - p.attackStartY) * arc;
          p.speed = dir * 320;
        }

        const pteroZ = Math.max(0, (p.attackTargetY - 18) - p.y);

        if (
          activeCombatAllowed &&
          !p.didHitThisPass &&
          this.invulnTimer <= 0 &&
          t >= 0.25 &&
          t <= 0.85
        ) {
          const hitRex = evaluatePterodactylAttackHit({
            pattern: p.attackPattern,
            pteroX: p.x,
            pteroZ,
            px: this.px,
            pz: this.pz,
            vx: this.vx,
          });
          if (hitRex) {
            p.didHitThisPass = true;
            const biteRes = applyPlayerBite(this.playerBitesTaken);
            this.playerBitesTaken = biteRes.nextBites;
            this.invulnTimer = 1.15;
            this.hitFlashTimer = 0.2;
            this.shake(0.28, 0.24);
            this.sound.playRexBiteHurt();

            if (biteRes.defeated) {
              this.triggerDefeatGameOver('Bị khủng long bay cắn 3 lần!', false);
              return;
            } else {
              this.showDialogue('Meziu Rex', 'Á! Bị khủng long bay cắn trúng rồi — né hoặc đánh trả [J]/[K]!', 2.4);
            }
          }
        }

        if (p.attackProgress >= 1) {
          if (!p.didHitThisPass) {
            p.phase = 'ascend';
            p.flapSpeed = 9.5;
          } else {
            p.phase = 'cruise';
            p.flapSpeed = 6.2;
            p.speed = (this.facingRight ? 1 : -1) * 140;
          }
        }
      } else if (p.phase === 'ascend') {
        const targetHighX = clamp(this.px + (p.x >= this.px ? 55 : -55), 100, worldW - 100);
        p.x += (targetHighX - p.x) * Math.min(1, dt * 3.2);
        p.y -= 240 * dt;
        if (p.y <= 98) {
          p.y = 98;
          p.phase = 'telegraph';
          p.telegraphTimer = PTERODACTYL_TELEGRAPH_SEC;
          this.sound.playPteroWarning();
        }
      }
    }

    this.pteroSpawnTimer -= dt;
    if (this.pteroSpawnTimer <= 0 && this.pterodactyls.length < 6) {
      this.pteroSpawnTimer = 3.2 + Math.random() * 3.0;
      const isSil = this.currentLevel >= 2 ? true : Math.random() < 0.3;
      const y = isSil ? 60 + Math.random() * 105 : 115 + Math.random() * 125;
      const depthScale = isSil ? 0.28 + Math.random() * 0.12 : 0.48 + Math.random() * 0.14;
      const spawnFromLeft = Math.random() < 0.5;
      const spawnX = spawnFromLeft
        ? Math.max(-160, this.camX - 120)
        : Math.min(worldW + 160, this.camX + 1400);
      const speedMag = isSil ? 35 + Math.random() * 18 : 65 + Math.random() * 35;
      this.pterodactyls.push(
        this.createPterodactyl({
          x: spawnX,
          y,
          speed: spawnFromLeft ? speedMag : -speedMag,
          scale: depthScale,
          isSilhouette: isSil,
          flapSpeed: isSil ? 4.2 : 6.0 + Math.random() * 1.4,
          bobAmp: isSil ? 6 : 11,
          bobFreq: 1.5 + Math.random() * 0.8,
          variant: Math.floor(Math.random() * 3),
        })
      );
    }

    this.smokeSpawnTimer -= dt;
    if (this.smokeSpawnTimer <= 0) {
      this.smokeSpawnTimer = 0.55;
      const smokeSpots =
        this.currentLevel === 3
          ? this.level3Zone === 'branch'
            ? [320, 740, 1180, 1650, 1980]
            : [420, 960, 1520, 2020, 2640, 3260, 3820]
          : this.currentLevel === 2
            ? [450, 980, 1650, 2320, 3100]
            : [340, 560, 1180, 1400, 1980];
      const sx = smokeSpots[Math.floor(Math.random() * smokeSpots.length)] + (Math.random() - 0.5) * 90;
      const isAbyssMist = this.currentLevel === 1 && sx > BRIDGE_START_X && sx < BRIDGE_END_X;
      this.spawnParticle({
        kind: 'smoke',
        x: sx,
        y: isAbyssMist ? 650 : 390 + Math.random() * 80,
        vx: 14 * this.windDir + (Math.random() - 0.5) * 8,
        vy: -16 - Math.random() * 14,
        size: isAbyssMist ? 36 + Math.random() * 24 : 22 + Math.random() * 18,
        alpha: isAbyssMist ? 0.28 : 0.18,
        maxLife: 3.4 + Math.random() * 1.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.3,
        color: '#9ca694',
      });
    }
  }

  private spawnPuddleRippleAndSplash(x: number, y: number, heavy: boolean): void {
    this.spawnParticle({
      kind: 'ripple',
      x,
      y,
      size: heavy ? 12 : 8,
      alpha: heavy ? 0.8 : 0.6,
      maxLife: heavy ? 0.72 : 0.55,
      color: '#bae6fd',
    });
    const drops = heavy ? 8 : 4;
    for (let i = 0; i < drops; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = (heavy ? 110 : 75) + Math.random() * 65;
      this.spawnParticle({
        kind: 'splash',
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 2.5 + Math.random() * 2.2,
        alpha: 0.85,
        maxLife: 0.38 + Math.random() * 0.18,
        color: '#dbeafe',
      });
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      if (p.kind === 'leaf' || p.kind === 'feather') {
        p.vx += Math.sin(this.simTime * 5 + p.rot) * 45 * dt;
        p.vx *= 0.985;
        p.vy = Math.min(85, p.vy + 35 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      } else if (p.kind === 'shell' || p.kind === 'rock') {
        p.vy += 640 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      } else if (p.kind === 'splash') {
        p.vy += 520 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'ripple') {
        p.size += 52 * dt;
      } else if (p.kind === 'ring') {
        p.size += 240 * dt;
      } else if (p.kind === 'smoke') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.size += 10 * dt;
        p.rot += p.vrot * dt;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = this.currentLevel === 3 ? '#2c3329' : this.currentLevel === 2 ? '#232824' : '#5f6a5c';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    if (!this.assets) {
      ctx.fillStyle = '#d4dac8';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Đang tải thế giới Meziu Rex...', this.viewW / 2, this.viewH / 2);
      ctx.restore();
      return;
    }

    const worldScale = this.viewH / WORLD_HEIGHT;
    const worldW = this.getActiveWorldWidth();

    // CameraShake calculation (explicit shake + decaying trauma)
    const activeShakeMag =
      this.shakeTimer > 0 && this.shakeDuration > 0
        ? this.shakeMagnitude * (this.shakeTimer / this.shakeDuration) * 26
        : 0;
    const shakeMag = Math.max(activeShakeMag, this.trauma * this.trauma * 12);
    const shakeX = shakeMag * (Math.random() * 2 - 1);
    const shakeY = shakeMag * (Math.random() * 2 - 1);

    const viewWorldW = WORLD_HEIGHT * (this.viewW / this.viewH);
    const zoom = this.camZoom;

    ctx.save();
    ctx.scale(worldScale, worldScale);

    // Apply cinematic camera zoom centered around focus point
    if (Math.abs(zoom - 1) > 0.002) {
      const centerScreenX = viewWorldW * 0.5;
      const centerScreenY = WORLD_HEIGHT * 0.5;
      const focusWorldX = this.camX + centerScreenX;
      ctx.translate(centerScreenX + shakeX, centerScreenY + shakeY);
      ctx.scale(zoom, zoom);
      ctx.translate(-focusWorldX, -this.camFocusY);
    } else {
      ctx.translate(-this.camX + shakeX, shakeY);
    }

    // 1. Panorama (Level 1 vs Level 2 vs Level 3 Main/Branch)
    const visibleW = viewWorldW / zoom;
    const centerWorldX = this.camX + viewWorldW * 0.5;
    const sx = clamp(Math.floor(centerWorldX - visibleW * 0.5 - 32), 0, worldW - 1);
    const sw = clamp(Math.ceil(visibleW + 64), 1, worldW - sx);
    const pano =
      this.currentLevel === 3
        ? this.level3Zone === 'branch'
          ? this.assets.lv3BranchPanorama
          : this.assets.lv3MainPanorama
        : this.currentLevel === 2
          ? this.assets.lv2Panorama
          : this.assets.panorama;
    ctx.drawImage(pano, sx, 0, sw, WORLD_HEIGHT, sx, 0, sw, WORLD_HEIGHT);

    // 2. Distant smoke wisps
    this.renderParticlesByKind(ctx, 'smoke');

    // 3. Sky entities (Clouds & Pterodactyls)
    this.renderSkyEntities(ctx);

    if (this.currentLevel === 1) {
      this.renderLeftPalmTree(ctx);
      this.renderLevel1GatePortal(ctx);
      this.renderLandmarkHighlights(ctx);
    } else if (this.currentLevel === 2) {
      this.renderLevel2Atmosphere(ctx, sx, sw, false);
      this.renderLevel2Gates(ctx);
      this.renderBossRockShadows(ctx);
    } else {
      this.renderLevel3Atmosphere(ctx, sx, sw, false);
      this.renderLevel3Landmarks(ctx);
      this.renderParticlesByKind(ctx, 'ripple');
    }

    // Depth-sorted actors & items
    this.renderDepthSortedActors(ctx);

    // Flying Santa Hat parabolic Bezier arc to Rex's head
    this.renderXmasFlyingHat(ctx);

    // Overhead independent Spoonbill bird when flying, swooping behind target, or returning
    this.renderFlyingSpoonbill(ctx);

    // Level 2 Cyber Boss Laser Beam
    if (this.currentLevel === 2 && this.bossLaser.active) {
      this.renderBossLaser(ctx);
    }

    // Foreground particles
    this.renderParticlesByKind(ctx, 'dust');
    this.renderParticlesByKind(ctx, 'splash');
    this.renderParticlesByKind(ctx, 'shell');
    this.renderParticlesByKind(ctx, 'rock');
    this.renderParticlesByKind(ctx, 'leaf');
    this.renderParticlesByKind(ctx, 'feather');
    this.renderParticlesByKind(ctx, 'sparkle');
    this.renderParticlesByKind(ctx, 'ring');

    // Continuous gentle falling snow around the Christmas tree event zone
    this.renderXmasSnow(ctx);

    // Foreground volumetric mist & dust motes in Level 2 & Level 3
    if (this.currentLevel === 2) {
      this.renderLevel2Atmosphere(ctx, sx, sw, true);
    } else if (this.currentLevel === 3) {
      this.renderLevel3Atmosphere(ctx, sx, sw, true);
    }

    // Diegetic speech bubble (suppressed during zoomed Jones quiz card to prevent clutter)
    if (this.dialogue && this.state === 'playing' && !this.isJonesDialogueOpen()) {
      this.renderWorldDialogue(ctx, this.dialogue);
    }

    // Non-blocking ambient speech bubble above Jones's head while exploring
    this.renderJonesAmbientBubble(ctx);

    ctx.restore();

    // Screen-space cinematic letterbox & plaque during 25s Boss Intro or 15s Slow-Mo Boss Defeat
    if (
      this.currentLevel === 2 &&
      (this.bossIntroTimer > 0 || this.bossDefeatTimer > 0) &&
      this.state === 'playing'
    ) {
      this.renderBossIntroOverlay(ctx);
    }

    // Screen-space dramatic close-up portrait cutscene when Level 3 Swamp Betrayer enters Phase 2 (F2)
    if (
      this.currentLevel === 3 &&
      this.level3Zone === 'main' &&
      this.lv3BossTransformTimer > 0 &&
      this.state === 'playing'
    ) {
      this.renderLv3BossF2CutsceneOverlay(ctx);
    }

    ctx.restore();
  }

  private ensureAtmosphereSprites(): void {
    if (!this.godRaySprite) {
      const gr = document.createElement('canvas');
      gr.width = 340;
      gr.height = 615;
      const gCtx = gr.getContext('2d')!;
      const grad = gCtx.createLinearGradient(45, 0, 260, 610);
      grad.addColorStop(0, 'rgba(253, 230, 168, 0.22)');
      grad.addColorStop(0.55, 'rgba(186, 210, 175, 0.12)');
      grad.addColorStop(1, 'rgba(186, 210, 175, 0)');
      gCtx.fillStyle = grad;
      gCtx.beginPath();
      gCtx.moveTo(0, 0);
      gCtx.lineTo(140, 0);
      gCtx.lineTo(335, 612);
      gCtx.lineTo(105, 612);
      gCtx.closePath();
      gCtx.fill();
      this.godRaySprite = gr;
    }
    if (!this.fogPuffSprite) {
      const fp = document.createElement('canvas');
      fp.width = 256;
      fp.height = 96;
      const fCtx = fp.getContext('2d')!;
      fCtx.save();
      fCtx.translate(128, 48);
      fCtx.scale(1, 48 / 128);
      const fGrad = fCtx.createRadialGradient(0, 0, 8, 0, 0, 128);
      fGrad.addColorStop(0, 'rgba(186, 198, 178, 0.22)');
      fGrad.addColorStop(0.55, 'rgba(138, 152, 134, 0.12)');
      fGrad.addColorStop(1, 'rgba(138, 152, 134, 0)');
      fCtx.fillStyle = fGrad;
      fCtx.beginPath();
      fCtx.arc(0, 0, 128, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.restore();
      this.fogPuffSprite = fp;
    }
  }

  private renderLevel2Atmosphere(
    ctx: CanvasRenderingContext2D,
    startX: number,
    spanW: number,
    foreground: boolean
  ): void {
    this.ensureAtmosphereSprites();
    const t = this.simTime;

    if (!foreground) {
      // Volumetric angled God-Rays streaming between citadel ruins
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rayCenters = [240, 680, 1140, 1600, 1960];
      for (let i = 0; i < rayCenters.length; i++) {
        const rx = rayCenters[i];
        if (rx < startX - 320 || rx > startX + spanW + 320) continue;
        const sway = Math.sin(t * 0.45 + i * 1.3) * 18;
        ctx.globalAlpha = 0.55 + 0.22 * Math.sin(t * 0.8 + i);
        ctx.drawImage(this.godRaySprite!, rx - 45 + sway, 0);
      }
      ctx.restore();
    } else {
      // Drifting low-ground volumetric mist & suspended golden dust motes
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const speed = 22 + (i % 3) * 9;
        const fogX = ((i * 360 + t * speed) % (LV2_WORLD_WIDTH + 500)) - 250;
        if (fogX < startX - 360 || fogX > startX + spanW + 360) continue;
        const fogY = 472 + Math.sin(t * 0.6 + i) * 14 + (i % 2) * 34;
        const radX = 210 + (i % 3) * 55;
        const radY = 48 + (i % 2) * 18;
        ctx.globalAlpha = 0.72;
        ctx.drawImage(this.fogPuffSprite!, fogX - radX, fogY - radY, radX * 2, radY * 2);
      }

      // Floating glowing dust motes catching light
      for (let i = 0; i < 14; i++) {
        const mx = ((i * 215 + t * (16 + (i % 4) * 5)) % LV2_WORLD_WIDTH);
        if (mx < startX - 40 || mx > startX + spanW + 40) continue;
        const my = 180 + ((i * 97) % 340) + Math.sin(t * 1.4 + i) * 14;
        const a = 0.24 + 0.2 * Math.sin(t * 2.2 + i * 1.7);
        ctx.fillStyle = i % 3 === 0 ? `rgba(253, 224, 71, ${a})` : `rgba(226, 232, 210, ${a * 0.85})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderLevel3Atmosphere(
    ctx: CanvasRenderingContext2D,
    startX: number,
    spanW: number,
    foreground: boolean
  ): void {
    this.ensureAtmosphereSprites();
    const t = this.simTime;
    const worldW = this.getActiveWorldWidth();

    if (!foreground) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const step = 480;
      for (let rx = 220; rx < worldW; rx += step) {
        if (rx < startX - 320 || rx > startX + spanW + 320) continue;
        const sway = Math.sin(t * 0.4 + rx * 0.005) * 18;
        ctx.globalAlpha = 0.48 + 0.18 * Math.sin(t * 0.7 + rx * 0.01);
        ctx.drawImage(this.godRaySprite!, rx - 45 + sway, 0);
      }
      ctx.restore();
    } else {
      ctx.save();
      const fogCount = this.level3Zone === 'branch' ? 8 : 13;
      for (let i = 0; i < fogCount; i++) {
        const speed = 18 + (i % 3) * 8;
        const fogX = ((i * 380 + t * speed) % (worldW + 520)) - 260;
        if (fogX < startX - 360 || fogX > startX + spanW + 360) continue;
        const fogY = 515 + Math.sin(t * 0.55 + i) * 16 + (i % 2) * 32;
        const radX = 220 + (i % 3) * 58;
        const radY = 46 + (i % 2) * 16;
        ctx.globalAlpha = 0.65;
        ctx.drawImage(this.fogPuffSprite!, fogX - radX, fogY - radY, radX * 2, radY * 2);
      }

      const moteCount = this.level3Zone === 'branch' ? 14 : 22;
      for (let i = 0; i < moteCount; i++) {
        const mx = (i * 225 + t * (14 + (i % 4) * 5)) % worldW;
        if (mx < startX - 40 || mx > startX + spanW + 40) continue;
        const my = 185 + ((i * 93) % 360) + Math.sin(t * 1.4 + i) * 14;
        const a = 0.22 + 0.2 * Math.sin(t * 2.1 + i * 1.7);
        ctx.fillStyle =
          this.level3Zone === 'branch' && i % 2 === 0
            ? `rgba(110, 231, 183, ${a})`
            : i % 3 === 0
              ? `rgba(253, 224, 71, ${a})`
              : `rgba(226, 232, 210, ${a * 0.82})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderLevel3Landmarks(ctx: CanvasRenderingContext2D): void {
    if (this.currentLevel !== 3) return;
    if (this.level3Zone === 'main') {
      // West return sign back to Level 2
      ctx.save();
      ctx.fillStyle = 'rgba(20, 26, 22, 0.82)';
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(24, 290, 92, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◀ Về Màn 2', 70, 305);
      ctx.restore();

      // Subtle emerald shimmer inside the narrow opening between the two stone pedestals (x = 2020)
      const pulse = 0.52 + Math.sin(this.simTime * 3.1) * 0.28;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(LV3_BRANCH_TRIGGER_X, 464, 4, LV3_BRANCH_TRIGGER_X, 464, 52);
      glow.addColorStop(0, `rgba(110, 231, 183, ${0.42 * pulse})`);
      glow.addColorStop(0.55, `rgba(52, 211, 153, ${0.18 * pulse})`);
      glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(LV3_BRANCH_TRIGGER_X, 464, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(167, 243, 208, ${0.38 * pulse})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(LV3_BRANCH_TRIGGER_X, 474, 26, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Subtle east gate shimmer once Swamp Betrayer Boss is defeated
      if (this.lv3BossDefeated || !this.lv3Boss) {
        this.renderSubtleGateLight(ctx, LV3_EXIT_GATE_X, 344, 520, 0.9);
      }
    } else {
      // West return sign in the Secret Branch positioned cleanly above Rex's dialogue
      ctx.save();
      ctx.fillStyle = 'rgba(16, 26, 22, 0.85)';
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(LV3_BRANCH_RETURN_X - 56, 264, 118, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d1fae5';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('◀ Về đại lộ [E]', LV3_BRANCH_RETURN_X + 3, 279);
      ctx.restore();
    }
  }

  private renderBossIntroOverlay(ctx: CanvasRenderingContext2D): void {
    const barH = Math.round(this.viewH * 0.085);
    ctx.save();
    ctx.fillStyle = 'rgba(10, 12, 10, 0.88)';
    ctx.fillRect(0, 0, this.viewW, barH);
    ctx.fillRect(0, this.viewH - barH, this.viewW, barH);
    ctx.restore();
  }

  private renderSkyEntities(ctx: CanvasRenderingContext2D): void {
    const assets = this.assets!;

    for (const c of this.clouds) {
      const sprite = assets.clouds[c.variant % assets.clouds.length];
      ctx.save();
      ctx.globalAlpha = c.alpha * (this.currentLevel >= 2 ? 0.55 : 1);
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    }

    for (const p of this.pterodactyls) {
      const isCombative = !p.isSilhouette && p.phase !== 'cruise';
      const bobY = isCombative ? 0 : Math.sin(this.simTime * p.bobFreq + p.flapPhase) * p.bobAmp;
      let sprite: HTMLCanvasElement;
      if (p.isSilhouette) {
        const idx = Math.floor((Math.sin(p.flapPhase) + 1) * 1.49) % assets.pterodactylSilhouettes.length;
        sprite = assets.pterodactylSilhouettes[idx];
      } else {
        const idx = Math.floor((p.flapPhase / (Math.PI * 2)) * 4) % 4;
        sprite = assets.pterodactylFlap[idx];
      }

      ctx.save();
      ctx.globalAlpha = p.isSilhouette ? 0.42 : 0.92;
      ctx.translate(p.x, p.y + bobY);

      const dir = isCombative
        ? p.phase === 'diving' && p.attackPattern === 'diag_lr'
          ? 1
          : p.phase === 'diving' && p.attackPattern === 'diag_rl'
            ? -1
            : this.px >= p.x
              ? 1
              : -1
        : p.speed >= 0
          ? 1
          : -1;

      if (p.phase === 'diving') {
        ctx.rotate(p.attackPattern === 'vertical' ? 0.35 * dir : 0.22 * dir);
      }

      ctx.scale(p.scale * dir, p.scale);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);

      if (p.hitFlashTimer > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.6;
        ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      }
      ctx.restore();

      if (p.phase === 'telegraph') {
        const pulse = 1 + Math.sin(this.simTime * 22) * 0.14;
        ctx.save();
        ctx.translate(p.x, p.y - 36);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#181d16';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-16, -15, 32, 26, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.font = '800 16px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!!', 0, -1);
        ctx.restore();
      } else if (p.phase === 'diving') {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 34 * p.scale + 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private renderLeftPalmTree(ctx: CanvasRenderingContext2D): void {
    if (!this.leftTreeLooted) {
      const pulse = 0.55 + Math.sin(this.simTime * 4.2) * 0.35;
      const shakeX = this.leftTreeShake > 0 ? Math.sin(this.simTime * 46) * 8 * this.leftTreeShake : 0;
      const gx = LEFT_TREE_X + 106 + shakeX;
      const gy = 112;

      ctx.save();
      ctx.fillStyle = `rgba(254, 240, 138, ${0.28 * pulse})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 251, 214, ${0.85 * pulse})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 251, 214, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx - 14, gy);
      ctx.lineTo(gx + 14, gy);
      ctx.moveTo(gx, gy - 14);
      ctx.lineTo(gx, gy + 14);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderSubtleGateLight(
    ctx: CanvasRenderingContext2D,
    archCx: number,
    topY: number,
    bottomY: number,
    strength: number
  ): void {
    if (strength <= 0.02) return;
    const h = bottomY - topY;
    const midY = topY + h * 0.52;
    const pulse = 0.74 + Math.sin(this.simTime * 2.9) * 0.22;
    const alphaScale = strength * pulse;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Subtle soft ambient aura fading cleanly to transparent (never an opaque orange slab)
    const aura = ctx.createRadialGradient(archCx, midY, 2, archCx, midY, 44);
    aura.addColorStop(0, `rgba(254, 249, 195, ${0.34 * alphaScale})`);
    aura.addColorStop(0.45, `rgba(253, 224, 71, ${0.14 * alphaScale})`);
    aura.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(archCx - 48, topY - 8, 96, h + 16);

    // 2. Delicate vertical light seam & faint diagonal sunbeam rays
    const seamGrad = ctx.createLinearGradient(archCx, topY, archCx, bottomY);
    seamGrad.addColorStop(0, 'rgba(254, 249, 195, 0)');
    seamGrad.addColorStop(0.22, `rgba(254, 249, 195, ${0.42 * alphaScale})`);
    seamGrad.addColorStop(0.65, `rgba(254, 240, 138, ${0.34 * alphaScale})`);
    seamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');

    ctx.fillStyle = seamGrad;
    ctx.beginPath();
    ctx.ellipse(archCx, midY, 5.5, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle soft diagonal light rays fanning inside the doorway
    const rayGrad = ctx.createLinearGradient(archCx, topY + 6, archCx, bottomY);
    rayGrad.addColorStop(0, `rgba(254, 243, 199, ${0.16 * alphaScale})`);
    rayGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(archCx - 7, topY + 8);
    ctx.lineTo(archCx + 7, topY + 8);
    ctx.lineTo(archCx + 24, bottomY - 4);
    ctx.lineTo(archCx - 24, bottomY - 4);
    ctx.closePath();
    ctx.fill();

    // 3. Small gently pulsing & drifting glowing particles strictly within the stone gate area
    for (let i = 0; i < 7; i++) {
      const cycle = (this.simTime * (0.24 + (i % 3) * 0.06) + i * 0.17) % 1;
      const py = bottomY - 10 - cycle * (h - 18);
      const px = archCx + Math.sin(this.simTime * 1.9 + i * 2.1) * (10 + (i % 3) * 7);
      const fade = Math.sin(cycle * Math.PI);
      const twinkle = 0.55 + Math.sin(this.simTime * 5.2 + i * 1.7) * 0.45;
      const r = 1.4 + (i % 2) * 0.9;
      const pAlpha = fade * twinkle * strength * 0.78;
      if (pAlpha <= 0.02) continue;

      ctx.fillStyle = `rgba(254, 240, 138, ${pAlpha * 0.45})`;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(254, 249, 195, ${pAlpha})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderLevel1GatePortal(ctx: CanvasRenderingContext2D): void {
    if (this.currentLevel !== 1) return;
    const assets = this.assets!;
    const archCx = 2167;
    const lockY = 448;
    const topY = 382;
    const doorBottom = 534;

    // Unlocked Level 1 gate: keep pure original stone gate artwork and show only subtle pulsing light & glowing motes
    if (this.gateUnlocked && this.gateOpenProgress > 0.02) {
      this.renderSubtleGateLight(ctx, archCx, topY, doorBottom, this.gateOpenProgress);
    }

    // Key insertion & rotation animation right at the gate lock
    if (this.gateUnlocked && this.gateAnimPhase !== 'open') {
      const keySprite = assets.keyItem;
      if (this.gateAnimPhase === 'key_insert') {
        const p = clamp(this.gateAnimTimer / 0.34, 0, 1);
        ctx.save();
        ctx.translate(archCx - 64 * (1 - p), lockY - 22 * (1 - p));
        ctx.drawImage(keySprite, -22, -18, 44, 36);
        ctx.restore();
      } else if (this.gateAnimPhase === 'key_turn') {
        const p = clamp(this.gateAnimTimer / 0.56, 0, 1);
        ctx.save();
        ctx.translate(archCx, lockY);
        ctx.rotate(p * Math.PI * 0.72);
        ctx.drawImage(keySprite, -22, -18, 44, 36);
        ctx.restore();
      }
    }
  }

  private renderLv2CoverObstacle(ctx: CanvasRenderingContext2D, obs: Lv2CoverObstacle): void {
    const assets = this.assets!;
    if (obs.kind !== 'palm') return;
    if (obs.status === 'destroyed' && obs.fallAlpha <= 0) return;

    const palmSprite = obs.variant === 0 ? assets.palmLeft : assets.palmRight;
    const rootRatio = obs.variant === 0 ? assets.palmLeftRootRatio : assets.palmRightRootRatio;
    const pw = obs.variant === 0 ? 236 : 196;
    const ph = obs.variant === 0 ? 304 : 284;
    const drawOffsetX = -pw * rootRatio;

    ctx.save();
    ctx.globalAlpha = obs.status === 'destroyed' ? obs.fallAlpha : 1;

    // Ground trunk shadow centered directly under the palm roots
    if (obs.status === 'standing') {
      ctx.fillStyle = 'rgba(10, 15, 10, 0.42)';
      ctx.beginPath();
      ctx.ellipse(obs.x, obs.y + 4, 34, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(obs.x, obs.y + 6);
    if (obs.status !== 'standing') {
      ctx.rotate(obs.fallAngle);
    }

    // Whole crisp hand-drawn palm tree with zero wind-sway slicing
    ctx.drawImage(palmSprite, drawOffsetX, -ph + 10, pw, ph);

    ctx.restore();
  }

  private renderLevel2Gates(ctx: CanvasRenderingContext2D): void {
    if (this.currentLevel !== 2) return;

    // 1. Left Return Gate (always open cleanly over artwork's left archway)
    const lx = 68;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 26, 22, 0.85)';
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(lx - 42, 214, 84, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('◀ Về Màn 1', lx, 229);
    ctx.restore();

    // 2. Right Citadel Gate (x = 2025): keep pure artwork and emit subtle pulsing light once Boss is defeated
    if (this.bossDefeated && this.lv2ExitGateOpenProgress > 0.02) {
      this.renderSubtleGateLight(ctx, LV2_EXIT_GATE_X, 304, 434, this.lv2ExitGateOpenProgress);
    }
  }

  private renderBossRockShadows(ctx: CanvasRenderingContext2D): void {
    for (const r of this.bossRocks) {
      if (!r.active) continue;
      const warn = r.mode === 'falling' && r.z > 25;
      const shScale = clamp(1 - r.z / 520, 0.45, 1.15);
      ctx.save();
      ctx.fillStyle = warn ? 'rgba(239, 68, 68, 0.34)' : 'rgba(12, 18, 12, 0.42)';
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + 4, r.radius * shScale, r.radius * 0.36 * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
      if (warn) {
        ctx.strokeStyle = 'rgba(252, 165, 165, 0.78)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderLandmarkHighlights(ctx: CanvasRenderingContext2D): void {
    const targets = [
      { x: STATUE_X, y: STATUE_Y - 26, active: Math.abs(this.px - STATUE_X) < 85 },
      { x: BOOK_X, y: BOOK_Y - 12, active: !this.inventory.includes('book') && Math.abs(this.px - BOOK_X) < 85 },
    ];
    for (const t of targets) {
      if (!t.active) continue;
      const pulse = 0.4 + Math.sin(this.simTime * 5) * 0.25;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 230, 138, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y + 18, 28, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderDepthSortedActors(ctx: CanvasRenderingContext2D): void {
    type DrawCmd = { sortY: number; draw: () => void };
    const queue: DrawCmd[] = [];

    if (this.currentLevel === 1 && this.hatchPhase !== 'done' && this.eggAlpha > 0) {
      queue.push({
        sortY: START_Y - 2,
        draw: () => this.renderEggshell(ctx),
      });
    }

    for (const item of this.worldItems) {
      if (item.collected || item.level !== this.currentLevel) continue;
      queue.push({
        sortY: item.y,
        draw: () => this.renderWorldItem(ctx, item),
      });
    }

    if (this.worldSword.active && this.worldSword.level === this.currentLevel) {
      queue.push({
        sortY: this.worldSword.y,
        draw: () => this.renderWorldSword(ctx),
      });
    }

    if (this.currentLevel === 2) {
      for (const obs of this.lv2CoverObstacles) {
        queue.push({
          sortY: obs.y,
          draw: () => this.renderLv2CoverObstacle(ctx, obs),
        });
      }
      for (const r of this.bossRocks) {
        if (!r.active) continue;
        queue.push({
          sortY: r.y,
          draw: () => this.renderBossRock(ctx, r),
        });
      }
      if (this.boss && (this.boss.phase !== 'defeated' || this.bossDefeatTimer > 0)) {
        queue.push({
          sortY: this.boss.y,
          draw: () => this.renderBoss(ctx),
        });
      }
    }

    if (this.currentLevel === 1 || (this.currentLevel === 3 && this.level3Zone === 'main')) {
      const tree = this.xmasTrees[this.currentLevel];
      queue.push({
        sortY: tree.y - 1,
        draw: () => this.renderXmasTree(ctx, tree),
      });
      if (this.xmasGift.active && this.xmasGift.level === this.currentLevel) {
        queue.push({
          sortY: this.xmasGift.y + 2,
          draw: () => this.renderXmasGift(ctx),
        });
      }
    }

    if (this.currentLevel === 3 && this.level3Zone === 'main') {
      if (this.lv3Dagger.active) {
        queue.push({
          sortY: this.lv3Dagger.y + 2,
          draw: () => this.renderLv3Dagger(ctx),
        });
      }
      for (const m of this.lv3Minions) {
        queue.push({
          sortY: m.y,
          draw: () => this.renderLv3Minion(ctx, m),
        });
      }
      if (this.lv3Boss && this.lv3Boss.phase !== 'defeated') {
        queue.push({
          sortY: this.lv3Boss.y,
          draw: () => this.renderLv3Boss(ctx),
        });
      }
    }

    if (this.isJonesVisibleInCurrentScene()) {
      queue.push({
        sortY: this.jones.y,
        draw: () => this.renderJones(ctx),
      });
    }

    if (this.hatchPhase !== 'idle_egg' && this.hatchPhase !== 'wobble' && this.fallAlpha > 0) {
      queue.push({
        sortY: this.py,
        draw: () => this.renderMeziuRex(ctx),
      });
    }

    queue.sort((a, b) => a.sortY - b.sortY);
    for (const cmd of queue) cmd.draw();
  }

  private renderEggshell(ctx: CanvasRenderingContext2D): void {
    const eggSprite = this.assets!.eggshell;
    const wobble =
      this.hatchPhase === 'wobble'
        ? Math.sin(this.hatchTimer * 28) * 0.14 * (0.4 + this.hatchTimer)
        : this.hatchPhase === 'idle_egg'
          ? Math.sin(this.simTime * 2.2) * 0.03
          : 0;

    ctx.save();
    ctx.globalAlpha = this.eggAlpha;
    ctx.translate(START_X - 18, START_Y + 4);

    ctx.fillStyle = 'rgba(15, 20, 14, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(wobble);
    const scale = 0.72;
    ctx.drawImage(eggSprite, (-eggSprite.width * scale) / 2, -eggSprite.height * scale + 6, eggSprite.width * scale, eggSprite.height * scale);

    if (this.hatchPhase === 'wobble' && this.eggCrackLevel >= 1) {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.lineTo(0, -22);
      ctx.lineTo(12, -32);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderWorldItem(ctx: CanvasRenderingContext2D, item: WorldItem): void {
    const sprite =
      item.id === 'key'
        ? this.assets!.keyItem
        : item.id === 'bulb'
          ? this.assets!.bulbItem
          : this.assets!.oldBook;
    const bob = item.z <= 0.5 ? Math.sin(this.simTime * 4 + (item.id === 'key' ? 0 : 2)) * 3.5 : 0;
    const scale = item.id === 'key' ? 0.52 : item.id === 'bulb' ? 0.58 : 0.48;

    ctx.save();
    const shadowScale = clamp(1 - item.z / 260, 0.35, 1);
    ctx.fillStyle = 'rgba(12, 18, 12, 0.35)';
    ctx.beginPath();
    ctx.ellipse(item.x, item.y + 4, 18 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (item.z <= 1) {
      const glowColor =
        item.id === 'bulb'
          ? 'rgba(254, 240, 138, 0.45)'
          : item.id === 'book'
            ? 'rgba(245, 158, 11, 0.38)'
            : 'rgba(226, 232, 240, 0.32)';
      const grad = ctx.createRadialGradient(item.x, item.y - 16 + bob, 2, item.x, item.y - 16 + bob, 28);
      grad.addColorStop(0, glowColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(item.x, item.y - 16 + bob, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(item.x, item.y - item.z - 16 + bob);
    ctx.rotate(item.rotation);
    ctx.drawImage(
      sprite,
      (-sprite.width * scale) / 2,
      (-sprite.height * scale) / 2,
      sprite.width * scale,
      sprite.height * scale
    );
    ctx.restore();
  }

  private renderWorldSword(ctx: CanvasRenderingContext2D): void {
    const sw = this.worldSword;
    const assets = this.assets!;

    ctx.save();
    if (sw.state === 'thrown_air') {
      const idx = Math.floor(this.simTime * 14) % Math.max(1, assets.boneSword.thrown.length - 1);
      const sprite = assets.boneSword.thrown[idx];
      const scale = 0.48;
      ctx.translate(sw.x, sw.y - sw.z - 22);
      ctx.rotate(sw.rotation);
      ctx.drawImage(sprite, (-sprite.width * scale) / 2, (-sprite.height * scale) / 2, sprite.width * scale, sprite.height * scale);
      ctx.restore();
      return;
    }

    // Dropped Bone Sword simply lying on the ground — zero shadow, zero dirt mound, zero glow
    const sprite = assets.boneSword.heldClean;
    const scale = 0.46;
    const swW = sprite.width * scale;
    const swH = sprite.height * scale;

    ctx.translate(sw.x, sw.y - sw.z - 6);
    ctx.rotate(sw.rotation || 1.36);
    ctx.drawImage(sprite, -swW * 0.5, -swH * 0.5, swW, swH);
    ctx.restore();
  }

  private renderBossRock(ctx: CanvasRenderingContext2D, r: BossRock): void {
    ctx.save();
    ctx.translate(r.x, r.y - r.z - r.radius * 0.65);
    ctx.rotate(r.rotation);

    ctx.fillStyle = '#57534e';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-r.radius * 0.9, -r.radius * 0.25);
    ctx.lineTo(-r.radius * 0.45, -r.radius * 0.92);
    ctx.lineTo(r.radius * 0.52, -r.radius * 0.84);
    ctx.lineTo(r.radius * 0.96, -r.radius * 0.08);
    ctx.lineTo(r.radius * 0.62, r.radius * 0.85);
    ctx.lineTo(-r.radius * 0.55, r.radius * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mineral crag facet
    ctx.fillStyle = '#78716c';
    ctx.beginPath();
    ctx.moveTo(-r.radius * 0.4, -r.radius * 0.6);
    ctx.lineTo(r.radius * 0.3, -r.radius * 0.52);
    ctx.lineTo(r.radius * 0.1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private renderBoss(ctx: CanvasRenderingContext2D): void {
    const b = this.boss!;
    const assets = this.assets!;
    let sprite: HTMLCanvasElement;
    let rollBallAngle: number | null = null;

    if (b.phase === 'defeated') {
      sprite = assets.bossPrimal.idle[0];
    } else if (b.phase === 'transforming' || b.state === 'transform') {
      const idx = clamp(b.transformStage, 0, assets.bossCyber.transform.length - 1);
      sprite = assets.bossCyber.transform[idx];
    } else if (b.phase === 'cyber' && b.state === 'laser_fire') {
      if (this.bossLaser.charging) sprite = assets.bossCyber.laserCharge;
      else if (this.bossLaser.firing) sprite = assets.bossCyber.laserFire;
      else sprite = assets.bossCyber.laserRecoil;
    } else if (b.state === 'roar') {
      const idx = Math.floor(b.stateTimer * 6) % assets.bossPrimal.roar.length;
      sprite = assets.bossPrimal.roar[idx];
    } else if (b.state === 'tail_smash') {
      const idx = clamp(
        Math.floor((b.stateTimer / b.stateDuration) * assets.bossPrimal.tailSmash.length),
        0,
        assets.bossPrimal.tailSmash.length - 1
      );
      sprite = assets.bossPrimal.tailSmash[idx];
    } else if (b.state === 'roll_charge') {
      // Fix head/butt mismatch: windup roll[0] upright -> smooth rolling spiked ball roll[1..2] -> recovery lunge roll[3] upright
      const rollProg = clamp(b.stateTimer / Math.max(0.01, b.stateDuration), 0, 1);
      if (rollProg < 0.22) {
        sprite = assets.bossPrimal.roll[0];
      } else if (rollProg <= 0.86) {
        const ballFrames = assets.bossPrimal.roll;
        const ballIdx = ballFrames.length >= 3 ? (Math.floor(b.stateTimer * 9) % 2) + 1 : 0;
        sprite = ballFrames[ballIdx];
        rollBallAngle = b.stateTimer * 12;
      } else {
        sprite = assets.bossPrimal.roll[Math.min(3, assets.bossPrimal.roll.length - 1)];
      }
    } else if (b.state === 'walk') {
      if (b.phase === 'cyber') {
        sprite = assets.bossCyber.gunIdle;
      } else {
        const idx = Math.floor(b.animTime * 7) % assets.bossPrimal.walk.length;
        sprite = assets.bossPrimal.walk[idx];
      }
    } else {
      if (b.phase === 'cyber') {
        sprite = assets.bossCyber.gunIdle;
      } else {
        const idx = Math.floor(b.animTime * 4) % assets.bossPrimal.idle.length;
        sprite = assets.bossPrimal.idle[idx];
      }
    }

    const scale = 0.88;
    const drawW = sprite.width * scale;
    const drawH = sprite.height * scale;
    const dir = b.facingRight ? 1 : -1;
    const walkBob = b.state === 'walk' && b.phase !== 'defeated' ? Math.abs(Math.sin(b.animTime * 9)) * 4 : 0;

    ctx.save();
    if (b.phase === 'defeated') {
      ctx.globalAlpha *= this.bossDefeatAlpha;
    }

    // Boss ground shadow
    ctx.fillStyle = 'rgba(10, 14, 10, 0.48)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 6, 86, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Skill-specific dynamic radial ground lighting ('lighter')
    if (b.phase !== 'defeated' && b.state === 'roar') {
      const roarPulse = 0.55 + Math.sin(this.simTime * 18) * 0.35;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rGrad = ctx.createRadialGradient(b.x + dir * 52, b.y - 68, 6, b.x + dir * 52, b.y - 68, 128);
      rGrad.addColorStop(0, `rgba(248, 113, 113, ${0.42 * roarPulse})`);
      rGrad.addColorStop(0.55, `rgba(249, 115, 22, ${0.2 * roarPulse})`);
      rGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = rGrad;
      ctx.beginPath();
      ctx.arc(b.x + dir * 52, b.y - 68, 128, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (b.phase !== 'defeated' && b.state === 'tail_smash') {
      const smashProg = clamp(b.stateTimer / b.stateDuration, 0, 1);
      if (smashProg >= 0.3) {
        const glowA = Math.sin(((smashProg - 0.3) / 0.7) * Math.PI);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sGrad = ctx.createRadialGradient(b.x + dir * 32, b.y - 14, 10, b.x + dir * 32, b.y - 14, 175);
        sGrad.addColorStop(0, `rgba(125, 211, 252, ${0.52 * glowA})`);
        sGrad.addColorStop(0.5, `rgba(251, 191, 36, ${0.34 * glowA})`);
        sGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.arc(b.x + dir * 32, b.y - 14, 175, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Phase 2 Cyber aura ring & transform light
    if (b.phase === 'cyber' || b.state === 'transform') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cGrad = ctx.createRadialGradient(b.x, b.y - 26, 12, b.x, b.y - 26, 130);
      cGrad.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      cGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y - 26, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 4, 96, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(b.x, b.y - walkBob);
    ctx.scale(dir, 1);
    if (rollBallAngle !== null) {
      ctx.save();
      ctx.translate(0, -drawH * 0.44);
      ctx.rotate(rollBallAngle);
      ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.48, drawW, drawH);
      ctx.restore();
    } else {
      ctx.drawImage(sprite, -drawW * 0.5, -drawH + 10, drawW, drawH);
    }

    // Roar soundwave arcs
    if (b.phase !== 'defeated' && b.state === 'roar') {
      const pulse = (b.stateTimer * 2.1) % 1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(251, 146, 60, ${(1 - pulse) * 0.72})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(drawW * 0.32, -drawH * 0.56, 22 + pulse * 68, -0.75, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp custom tail-club smash arc & crater shockwave so Boss tail whip is razor clear
    if (b.phase !== 'defeated' && b.state === 'tail_smash') {
      const smashT = clamp(b.stateTimer / b.stateDuration, 0, 1);
      if (smashT >= 0.32 && smashT <= 0.92) {
        const arcFade = Math.sin(((smashT - 0.32) / 0.6) * Math.PI);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.75 * arcFade})`;
        ctx.lineWidth = 14 * arcFade + 4;
        ctx.beginPath();
        ctx.ellipse(-6, -34, 118, 42, -0.18, -Math.PI * 0.68, Math.PI * 0.36);
        ctx.stroke();

        ctx.strokeStyle = `rgba(254, 240, 138, ${0.9 * arcFade})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(-6, -34, 114, 38, -0.18, -Math.PI * 0.55, Math.PI * 0.32);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (b.hitFlashTimer > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45;
      ctx.drawImage(sprite, -drawW * 0.5, -drawH + 10, drawW, drawH);
    }
    ctx.restore();

    // Minimalist, crisp frameless HP line floating directly above Boss's head (no box, no nameplate text)
    if (b.phase !== 'defeated') {
      const hpRatio = clamp(b.hp / b.maxHp, 0, 1);
      const barW = 104;
      const barH = 5;
      const bx = b.x - barW * 0.5;
      const by = b.y - drawH - 10;

      ctx.save();
      ctx.fillStyle = 'rgba(10, 12, 10, 0.58)';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, 3);
      ctx.fill();

      if (hpRatio > 0) {
        ctx.fillStyle = b.phase === 'cyber' ? '#38bdf8' : '#ef4444';
        ctx.beginPath();
        ctx.roundRect(bx, by, barW * hpRatio, barH, 3);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderBossLaser(ctx: CanvasRenderingContext2D): void {
    const l = this.bossLaser;
    const endX = l.hitX ?? (l.originX + l.dir * 1200);

    ctx.save();
    if (l.charging) {
      const pulse = 0.45 + Math.sin(this.simTime * 34) * 0.35;
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.moveTo(l.originX, l.originY);
      ctx.lineTo(endX, l.originY);
      ctx.stroke();

      ctx.globalCompositeOperation = 'lighter';
      const chargeGrad = ctx.createRadialGradient(l.originX, l.originY, 3, l.originX, l.originY, 44);
      chargeGrad.addColorStop(0, 'rgba(254, 202, 202, 0.95)');
      chargeGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.65)');
      chargeGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = chargeGrad;
      ctx.beginPath();
      ctx.arc(l.originX, l.originY, 44, 0, Math.PI * 2);
      ctx.fill();
    } else if (l.firing) {
      ctx.globalCompositeOperation = 'lighter';

      // Outer crimson heat halo
      ctx.strokeStyle = 'rgba(185, 28, 28, 0.45)';
      ctx.lineWidth = 34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(l.originX, l.originY);
      ctx.lineTo(endX, l.originY);
      ctx.stroke();

      // Vivid razor-sharp red plasma beam
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(l.originX, l.originY);
      ctx.lineTo(endX, l.originY);
      ctx.stroke();

      // Blinding incandescent white-rose core
      ctx.strokeStyle = '#fff1f2';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(l.originX, l.originY);
      ctx.lineTo(endX, l.originY);
      ctx.stroke();

      // Muzzle flare & shock rings
      const mGrad = ctx.createRadialGradient(l.originX, l.originY, 2, l.originX, l.originY, 38);
      mGrad.addColorStop(0, '#fff1f2');
      mGrad.addColorStop(0.45, 'rgba(239, 68, 68, 0.85)');
      mGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.arc(l.originX, l.originY, 38, 0, Math.PI * 2);
      ctx.fill();

      // Crisp impact flare at struck cover palm or gate
      if (l.appliedTargets.length > 0) {
        const iGrad = ctx.createRadialGradient(endX, l.originY, 2, endX, l.originY, 42);
        iGrad.addColorStop(0, '#ffffff');
        iGrad.addColorStop(0.4, 'rgba(249, 115, 22, 0.9)');
        iGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = iGrad;
        ctx.beginPath();
        ctx.arc(endX, l.originY, 42, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private renderMeziuRex(ctx: CanvasRenderingContext2D): void {
    const assets = this.assets!;
    const isMoving = Math.abs(this.vx) > 5 || Math.abs(this.vy) > 5;
    const walkBob =
      isMoving && this.pz <= 1
        ? Math.abs(Math.sin(this.walkDistAcc * 0.11)) * 3.5
        : Math.sin(this.simTime * 2.6) * 1.2;

    const invulnBlink = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 1 ? 0.48 : 1;

    ctx.save();
    ctx.globalAlpha = this.fallAlpha * invulnBlink;

    const scale = this.currentLevel === 3 ? LV3_PLAYER_SCALE : LV3_DEFAULT_PLAYER_SCALE;
    const sizeRatio = scale / LV3_DEFAULT_PLAYER_SCALE;

    if (this.state !== 'gameover') {
      const shScale = clamp(1 - this.pz / 220, 0.42, 1);
      ctx.fillStyle = 'rgba(12, 18, 12, 0.38)';
      ctx.beginPath();
      ctx.ellipse(this.px, this.py + 3, 28 * sizeRatio * shScale, 8 * sizeRatio * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.currentAction === 'tailwhip') {
      const prog = 1 - this.actionTimer / 0.38;
      const fade = Math.max(0, 1 - prog);
      ctx.save();
      ctx.translate(this.px, this.py - 26 * sizeRatio - this.pz);
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(38, 44, 34, ${0.42 * fade})`;
      ctx.lineWidth = 8 * (1 - prog * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, 0, 62 * sizeRatio, 22 * sizeRatio, 0, this.spinAngle, this.spinAngle + Math.PI * 1.25);
      ctx.stroke();
      ctx.strokeStyle = `rgba(244, 240, 206, ${0.9 * fade})`;
      ctx.lineWidth = 4.2 * (1 - prog * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, 0, 62 * sizeRatio, 22 * sizeRatio, 0, this.spinAngle + 0.08, this.spinAngle + Math.PI * 1.22);
      ctx.stroke();
      ctx.restore();
    }

    ctx.translate(this.px, this.py - this.pz + walkBob);

    if (this.state === 'gameover') {
      ctx.rotate(this.fallRot);
    } else if (this.currentAction === 'tailwhip') {
      const spinScaleX = Math.cos(this.spinAngle);
      ctx.scale(spinScaleX >= 0 ? 1 : -1, 1);
    }

    const dir = this.facingRight ? 1 : -1;
    ctx.scale(dir * this.squashX, this.squashY);

    if (this.wingBuffTimer > 0) {
      const wingAlpha = this.wingBuffTimer < 1.0 ? 0.55 + Math.sin(this.simTime * 22) * 0.35 : 1;
      const flapDeg = Math.sin(this.simTime * (this.pz > 2 ? 20 : 9)) * 0.55 - 0.3;
      ctx.save();
      ctx.globalAlpha *= wingAlpha;
      ctx.translate(-14 * sizeRatio, -44 * sizeRatio);
      ctx.scale(sizeRatio, sizeRatio);
      ctx.rotate(flapDeg);
      ctx.fillStyle = '#c9a648';
      ctx.strokeStyle = '#1b2019';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-30, -28, -42, -8);
      ctx.quadraticCurveTo(-28, 2, -20, 12);
      ctx.quadraticCurveTo(-10, 4, 0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Always render 100% original Meziu Rex character design
    let frameIdx = 0;
    if (this.currentAction === 'kick') frameIdx = 2;
    else if (this.currentAction === 'tailwhip') frameIdx = 3;
    else if (this.pz > 6) frameIdx = 2;
    else if (isMoving) {
      frameIdx = this.stepToggle ? 1 : 0;
    }

    const frame = assets.rexFrames[frameIdx];
    const eyes = assets.rexEyeCenters[frameIdx];
    const drawW = frame.width * scale;
    const drawH = frame.height * scale;

    ctx.drawImage(frame, -drawW * 0.52, -drawH + 8, drawW, drawH);

    if (this.hitFlashTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.25;
      ctx.drawImage(frame, -drawW * 0.52, -drawH + 8, drawW, drawH);
      ctx.restore();
    }

    this.renderLiveEyes(ctx, eyes, scale, drawW, drawH);

    // Equippable Santa Hat layer — compact & locked seamlessly onto Rex's skull both idle and running
    if (this.hasSantaHat && assets.xmas) {
      const isGlowing = this.santaHatGlowTimer > 0;
      const hatSprite = isGlowing ? assets.xmas.hatGlow : assets.xmas.hatIdle;
      const glowPadBoost = isGlowing ? 1.2 : 1;
      const hatW = hatSprite.width * HAT_CONFIG.scale * sizeRatio * glowPadBoost;
      const hatH = hatSprite.height * HAT_CONFIG.scale * sizeRatio * glowPadBoost;
      const skullCenterX =
        ((eyes.big.cx + eyes.small.cx) * 0.5 - 14) * scale - drawW * 0.52;
      const browTopY =
        -drawH + 8 + Math.min(eyes.big.cy - eyes.big.ry, eyes.small.cy - eyes.small.ry) * scale;
      // Only a tiny breathing bob when idle; zero upward gap when running so hat stays glued to skull
      const idleBreath = !isMoving ? Math.sin(this.simTime * 2.8) * 0.6 * sizeRatio : 0;
      ctx.save();
      ctx.translate(
        skullCenterX + HAT_CONFIG.offsetX * sizeRatio,
        browTopY + HAT_CONFIG.offsetY * sizeRatio * 0.45 + idleBreath
      );
      ctx.rotate(HAT_CONFIG.rotation);
      const brimOffsetFrac = isGlowing ? 0.78 : 0.61;
      ctx.drawImage(hatSprite, -hatW * 0.5, -hatH * brimOffsetFrac, hatW, hatH);
      ctx.restore();
    }

    // Attach clean Bone Sword onto Rex's hand & draw glowing 4-way slash light
    const isSwordSlash =
      this.currentAction === 'slash_right' ||
      this.currentAction === 'slash_left' ||
      this.currentAction === 'slash_up' ||
      this.currentAction === 'slash_down';

    if ((this.hasDagger || this.hasSword) && this.currentAction !== 'kick' && this.currentAction !== 'tailwhip') {
      const isSteelDagger = this.hasDagger;
      const swordImg = isSteelDagger ? assets.steelDagger : assets.boneSword.heldClean;
      const prog =
        isSwordSlash && this.actionDuration > 0
          ? clamp(1 - this.actionTimer / this.actionDuration, 0, 1)
          : 0;
      const sway = isMoving ? Math.sin(this.walkDistAcc * 0.14) * 0.1 : Math.sin(this.simTime * 3) * 0.03;

      // Tiny T-Rex front claw anchor in local scaled space
      const handX = 14 * sizeRatio;
      const handY = -34 * sizeRatio;
      let swordAngle = 0.56 + sway;

      if (this.currentAction === 'slash_right' || this.currentAction === 'slash_left') {
        swordAngle = -0.65 + prog * 2.35;
      } else if (this.currentAction === 'slash_up') {
        swordAngle = -1.65 + prog * 1.65;
      } else if (this.currentAction === 'slash_down') {
        swordAngle = -0.2 + prog * 2.15;
      }

      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(swordAngle);
      const swScale = (isSteelDagger ? 0.34 : 0.46) * sizeRatio;
      const swW = swordImg.width * swScale;
      const swH = swordImg.height * swScale;
      ctx.drawImage(swordImg, -swW * 0.5, -swH * (isSteelDagger ? 0.84 : 0.8), swW, swH);
      ctx.restore();

      if (isSwordSlash) {
        this.renderSwordSlashLight(ctx, this.currentAction, prog);
      }
    }

    ctx.restore();
  }

  private renderSwordSlashLight(
    ctx: CanvasRenderingContext2D,
    action: ActionType,
    prog: number
  ): void {
    const fade = Math.sin(prog * Math.PI);
    if (fade <= 0.02) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    let cx = 24;
    let cy = -36;
    let rx = 56;
    let ry = 36;
    let tilt = 0;
    let startAng = -Math.PI * 0.55;
    let endAng = Math.PI * 0.48;

    if (action === 'slash_up') {
      cx = 10;
      cy = -62;
      rx = 52;
      ry = 34;
      startAng = -Math.PI * 0.92;
      endAng = -Math.PI * 0.08;
    } else if (action === 'slash_down') {
      cx = 24;
      cy = -20;
      rx = 52;
      ry = 34;
      startAng = -Math.PI * 0.12;
      endAng = Math.PI * 0.85;
    } else {
      tilt = 0.12;
    }

    const rGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 78);
    rGrad.addColorStop(0, `rgba(253, 224, 71, ${0.42 * fade})`);
    rGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(250, 204, 21, ${0.75 * fade})`;
    ctx.lineWidth = 12 * fade + 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, tilt, startAng, endAng);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 251, 235, ${0.95 * fade})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 3, ry - 3, tilt, startAng + 0.12, endAng - 0.12);
    ctx.stroke();
    ctx.restore();
  }

  private renderLiveEyes(
    ctx: CanvasRenderingContext2D,
    eyes: GameAssets['rexEyeCenters'][number],
    scale: number,
    drawW: number,
    drawH: number
  ): void {
    const ox = -drawW * 0.52;
    const oy = -drawH + 8;

    const bx = ox + eyes.big.cx * scale;
    const by = oy + eyes.big.cy * scale;
    const sx = ox + eyes.small.cx * scale;
    const sy = oy + eyes.small.cy * scale;

    const isPanicked =
      this.state === 'gameover' ||
      (this.currentLevel === 1 &&
        this.px > BRIDGE_START_X &&
        this.px < BRIDGE_END_X &&
        (this.py < BRIDGE_MIN_Y + 9 || this.py > BRIDGE_MAX_Y - 9));

    const isFierce = this.currentAction !== 'idle' && this.currentAction !== 'walk';

    const bigPupilR = isPanicked ? 1.5 : 2.2;
    const smallPupilR = isPanicked ? 1.1 : 1.65;

    ctx.fillStyle = '#1b2019';
    ctx.beginPath();
    ctx.arc(bx + this.gazeX * 2.1, by + this.gazeY * 2.1, bigPupilR, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx + this.gazeX * 1.4, sy + this.gazeY * 1.3, smallPupilR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(bx + this.gazeX * 2.1 - 0.7, by + this.gazeY * 2.1 - 0.8, 0.75, 0, Math.PI * 2);
    ctx.fill();

    if (this.blinkDuration > 0) {
      ctx.fillStyle = '#5f6850';
      ctx.beginPath();
      ctx.ellipse(bx, by, eyes.big.rx * scale + 0.5, eyes.big.ry * scale + 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(sx, sy, eyes.small.rx * scale + 0.5, eyes.small.ry * scale + 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isFierce) {
      ctx.strokeStyle = '#1b2019';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by - 4);
      ctx.lineTo(bx + 4, by - 2);
      ctx.stroke();
    }
  }

  private renderParticlesByKind(ctx: CanvasRenderingContext2D, kind: Particle['kind']): void {
    for (const p of this.particles) {
      if (!p.active || p.kind !== kind) continue;
      const t = p.life / p.maxLife;
      const alpha = p.alpha * (1 - t);

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (kind === 'ripple') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.8 * (1 - t);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind === 'splash') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3 * (1 - t);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind === 'leaf' || kind === 'feather') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2c3820';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.8, 0);
        ctx.lineTo(p.size * 0.8, 0);
        ctx.stroke();
      } else if (kind === 'smoke') {
        ctx.fillStyle = 'rgba(156, 166, 148, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(176, 185, 168, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'sparkle') {
        const s = p.size * (1 - t * 0.35);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.35);
        ctx.lineTo(s * 0.36, -s * 0.36);
        ctx.lineTo(s * 1.35, 0);
        ctx.lineTo(s * 0.36, s * 0.36);
        ctx.lineTo(0, s * 1.35);
        ctx.lineTo(-s * 0.36, s * 0.36);
        ctx.lineTo(-s * 1.35, 0);
        ctx.lineTo(-s * 0.36, -s * 0.36);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 'shell' || kind === 'rock') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-p.size, -p.size * 0.5);
        ctx.lineTo(p.size, -p.size * 0.2);
        ctx.lineTo(0, p.size * 0.8);
        ctx.closePath();
        ctx.fill();
      } else {
        // Organic flattened ground dust puff instead of a hard circle
        const rx = p.size * (1.2 + t * 0.55);
        const ry = p.size * (0.52 + t * 0.25);
        ctx.globalAlpha *= 0.65;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-rx * 0.35, -ry * 0.25, rx * 0.58, ry * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private renderWorldDialogue(ctx: CanvasRenderingContext2D, d: DialogueState): void {
    const fade = clamp(d.timer / 0.35, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;

    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    const maxW = 290;
    const words = d.text.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxW - 28) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const boxW = maxW;
    const boxH = 32 + lines.length * 18;
    const zoom = Math.max(1, this.camZoom);
    const unzoomedW = WORLD_HEIGHT * (this.viewW / this.viewH);
    const visibleW = unzoomedW / zoom;
    const visibleH = WORLD_HEIGHT / zoom;
    const focusWorldX = zoom > 1.002 ? this.camX + unzoomedW * 0.5 : this.camX + visibleW * 0.5;
    const visibleLeft = focusWorldX - visibleW * 0.5;
    const visibleTop = zoom > 1.002 ? this.camFocusY - visibleH * 0.5 : 0;

    const isBossSpeaker = d.speaker === BOSS_NAME && this.boss !== null;
    const anchorX = isBossSpeaker ? this.boss!.x : this.px;
    const anchorY = isBossSpeaker ? this.boss!.y - 166 : this.py - this.pz - 115;
    const bx = clamp(anchorX - boxW / 2, visibleLeft + 18, visibleLeft + visibleW - boxW - 18);
    const minTop = visibleTop + (zoom > 1.15 ? 78 : 72);
    const by = Math.max(minTop, anchorY - boxH);

    ctx.fillStyle = 'rgba(26, 32, 25, 0.92)';
    ctx.strokeStyle = 'rgba(180, 190, 158, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e5c158';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.speaker, bx + 14, by + 18);

    ctx.fillStyle = '#eef1e6';
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + 14, by + 36 + idx * 18);
    });

    ctx.restore();
  }

  private pushHud(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastHudPushTime < 100) return;

    const comboWindowActive = this.kickCount > 0 && this.simTime - this.lastKickTime <= 0.6;
    const wingRounded = Math.ceil(this.wingBuffTimer * 2) / 2;
    const hasBook = this.inventory.includes('book');
    const hasSword = this.inventory.includes('sword') || this.hasSword;
    const punchCd = Math.ceil(this.punchCooldownTimer);
    const kickCd = Math.ceil(this.kickCooldownTimer);
    const tailCd = Math.ceil(this.tailWhipCooldownTimer);
    const introActive = this.currentLevel === 2 && this.bossIntroTimer > 0;
    const introRem = Math.ceil(this.bossIntroTimer);
    const defeatActive = this.currentLevel === 2 && this.bossDefeatTimer > 0;
    const defeatRem = Math.ceil(this.bossDefeatTimer);
    const lv3CutsceneActive = this.currentLevel === 3 && this.level3Zone === 'main' && this.lv3BossTransformTimer > 0;
    const stageBannerAlpha =
      this.stageBannerTimer > 0
        ? this.stageBannerTimer < 0.8
          ? clamp(this.stageBannerTimer / 0.8, 0, 1)
          : 1
        : 0;

    const jonesDialogue = this.buildJonesDialogueHud();
    const jonesDialogueKey = jonesDialogue
      ? `${jonesDialogue.mode}:${jonesDialogue.questionIndex}:${jonesDialogue.score}:${jonesDialogue.feedback ?? ''}:${jonesDialogue.passed}`
      : 'none';
    const bossKey =
      this.currentLevel === 3 && this.lv3Boss
        ? `lv3:${this.lv3Boss.hp}:${this.lv3Boss.phase}:${this.lv3Boss.state}:${this.lv3Boss.armed}`
        : this.boss
          ? `${this.boss.hp}:${this.boss.phase}:${this.boss.state}`
          : 'none';
    const sig = `${this.state}|${this.currentLevel}|${this.level3Zone}|${this.inventory.join(',')}|${this.selectedSlot}|${hasSword}|${this.hasDagger}|${this.bookReaderOpen}|${this.bookPage}|${this.playerHp}|${bossKey}|${Math.floor(this.elapsedSec)}|${this.respawnCountdown.toFixed(1)}|${this.hintPrompt}|${this.stageBannerText}|${stageBannerAlpha.toFixed(2)}|${this.branchActionPrompt}|${this.jones.mode === 'joined'}|${jonesDialogueKey}|${this.sound.isMuted()}|${this.leftTreeLooted}|${this.gateUnlocked}|${this.bossDefeated}|${this.lv3BossDefeated}|${comboWindowActive}|${wingRounded}|${this.pteroDefeatedCount}|${punchCd}|${kickCd}|${tailCd}|${introActive}|${introRem}|${defeatActive}|${defeatRem}|${lv3CutsceneActive}`;
    if (!force && sig === this.lastHudSignature) return;

    this.lastHudSignature = sig;
    this.lastHudPushTime = now;

    this.onHudChange({
      state: this.state,
      level: this.currentLevel,
      level3Zone: this.level3Zone,
      inventory: [...this.inventory],
      selectedSlot: this.selectedSlot,
      hasSword,
      hasDagger: this.hasDagger,
      hasBook,
      bookReaderOpen: this.bookReaderOpen,
      bookPage: this.bookPage,
      playerHp: this.playerHp,
      playerMaxHp: LV2_PLAYER_MAX_HP,
      boss:
        this.currentLevel === 2 && this.boss
          ? {
              name: this.boss.name,
              hp: this.boss.hp,
              maxHp: this.boss.maxHp,
              phase: this.boss.phase,
              state: this.boss.state,
            }
          : null,
      elapsedSec: this.elapsedSec,
      bestTimeSec: this.bestTimeSec,
      respawnCountdown: this.respawnCountdown,
      dialogue: this.dialogue?.text ?? null,
      speaker: this.dialogue?.speaker ?? null,
      hintPrompt: this.hintPrompt,
      stageBannerText: this.stageBannerText,
      stageBannerAlpha,
      branchActionPrompt: this.branchActionPrompt,
      branchActionKind: this.branchActionKind,
      jonesJoined: this.jones.mode === 'joined',
      jonesDialogue,
      muted: this.sound.isMuted(),
      treeLooted: this.leftTreeLooted,
      gateUnlocked: this.gateUnlocked,
      bossDefeated: this.bossDefeated,
      comboWindowActive,
      deathReason: this.deathReason,
      wingBuffSec: Math.max(0, this.wingBuffTimer),
      pteroDefeatedCount: this.pteroDefeatedCount,
      loreQuote: this.loreQuote,
      punchCooldownSec: Math.max(0, this.punchCooldownTimer),
      kickCooldownSec: Math.max(0, this.kickCooldownTimer),
      tailWhipCooldownSec: Math.max(0, this.tailWhipCooldownTimer),
      bossIntroActive: introActive,
      bossIntroRemainingSec: Math.max(0, this.bossIntroTimer),
      bossDefeatActive: defeatActive,
      bossDefeatRemainingSec: Math.max(0, this.bossDefeatTimer),
      lv3BossCutsceneActive: lv3CutsceneActive,
      lv3BossQuote: lv3CutsceneActive ? this.lv3BossQuote : null,
    });
  }

  private isJonesVisibleInCurrentScene(): boolean {
    if (!this.jones.active) return false;
    if (this.jones.mode === 'joined') return true;
    return this.currentLevel === this.jones.level && this.level3Zone === this.jones.level3Zone;
  }

  private isJonesDialogueOpen(): boolean {
    return this.jones.mode === 'greeting' || this.jones.mode === 'quiz' || this.jones.mode === 'result';
  }

  private resetJonesState(): void {
    this.jones = {
      active: true,
      mode: 'waiting',
      level: 3,
      level3Zone: 'branch',
      x: JONES_SPAWN_X,
      y: JONES_SPAWN_Y,
      vx: 0,
      vy: 0,
      facingRight: false,
      animState: 'idle',
      animTime: 0,
      attackTimer: 0,
      attackCooldown: 0,
      didAttackHit: false,
      gestureTimer: 0,
      quizIndex: 0,
      quizScore: 0,
      quizFeedback: null,
      quizFeedbackTimer: 0,
      quizPassed: null,
      ambientTimer: JONES_AMBIENT_FIRST_DELAY_SEC,
      ambientIndex: 0,
      ambientText: null,
      ambientShowTimer: 0,
      ambientMaxTimer: 6.8,
    };
    this.jonesSelectedOption = null;
    this.jonesZoomActive = false;
    this.spoonbill = {
      mode: 'perched',
      x: JONES_SPAWN_X,
      y: JONES_SPAWN_Y - 104,
      startX: JONES_SPAWN_X,
      startY: JONES_SPAWN_Y - 104,
      targetX: JONES_SPAWN_X,
      targetY: JONES_SPAWN_Y - 104,
      targetSide: 1,
      attackProgress: 0,
      flapPhase: 0,
      facingRight: false,
      didHit: false,
      targetKind: null,
      targetPteroId: null,
    };
  }

  private syncJonesWithPlayer(snapBehindPlayer: boolean): void {
    if (this.jones.mode !== 'joined') return;
    this.jones.level = this.currentLevel;
    this.jones.level3Zone = this.level3Zone;
    if (snapBehindPlayer) {
      const offset = this.facingRight ? -76 : 76;
      const clamped = clampLevelRoadPosition(
        this.px + offset,
        this.py + 8,
        this.currentLevel,
        true,
        true,
        this.level3Zone
      );
      this.jones.x = clamped.x;
      this.jones.y = clamped.y;
      this.jones.vx = 0;
      this.jones.vy = 0;
      this.jones.facingRight = this.facingRight;
      this.jones.animState = 'idle';
      this.spoonbill.mode = 'perched';
      this.spoonbill.x = this.jones.x;
      this.spoonbill.y = this.jones.y - 104;
      this.spoonbill.targetKind = null;
      this.spoonbill.targetPteroId = null;
    }
  }

  public continueJonesGreeting(): void {
    this.sound.unlock();
    if (this.jones.mode !== 'greeting') return;
    this.jones.mode = 'quiz';
    this.jones.quizIndex = 0;
    this.jones.quizScore = 0;
    this.jones.quizFeedback = null;
    this.jones.quizFeedbackTimer = 0;
    this.jones.quizPassed = null;
    this.jonesSelectedOption = null;
    this.jonesZoomActive = true;
    this.pushHud(true);
  }

  public answerJonesQuiz(optionIndex: number): void {
    this.sound.unlock();
    if (this.jones.mode !== 'quiz' || this.jones.quizFeedbackTimer > 0) return;
    const res = evaluateJonesQuizAnswer(
      this.jones.quizIndex,
      optionIndex,
      this.jones.quizScore
    );
    this.jonesSelectedOption = optionIndex;
    this.jones.quizScore = res.nextScore;
    this.jones.quizFeedback = res.isCorrect
      ? 'Chính xác! Quan sát tinh đấy anh bạn!'
      : 'Chưa đúng rồi! Để tôi nhắc tiếp nhé.';
    this.jones.quizFeedbackTimer = 0.95;
    if (res.isCorrect) {
      this.sound.playPickup();
    } else {
      this.sound.playLockedRattle();
    }
    this.pushHud(true);
  }

  public retryJonesQuiz(): void {
    this.sound.unlock();
    this.jones.mode = 'quiz';
    this.jones.quizIndex = 0;
    this.jones.quizScore = 0;
    this.jones.quizFeedback = null;
    this.jones.quizFeedbackTimer = 0;
    this.jones.quizPassed = null;
    this.jonesSelectedOption = null;
    this.jonesZoomActive = true;
    this.pushHud(true);
  }

  public closeJonesDialogue(): void {
    this.sound.unlock();
    this.jonesZoomActive = false;
    this.jonesSelectedOption = null;
    this.jones.quizFeedback = null;
    this.jones.quizFeedbackTimer = 0;
    if (this.jones.mode === 'result' && this.jones.quizPassed) {
      this.jones.mode = 'joined';
      this.jones.level = this.currentLevel;
      this.jones.level3Zone = this.level3Zone;
      this.jones.ambientTimer = JONES_AMBIENT_FIRST_DELAY_SEC;
      this.sound.playGateUnlockVictory();
      this.showDialogue('Meziu Rex', 'Tuyệt vời! Từ giờ Jones và Chim Mỏ Thìa sẽ sát cánh cùng ta!', 3.6);
    } else {
      this.jones.mode = 'declined';
    }
    this.pushHud(true);
  }

  private buildJonesDialogueHud(): JonesDialogueHud | null {
    if (this.jones.mode === 'greeting') {
      return {
        mode: 'greeting',
        text: JONES_GREETING_TEXT,
        questionIndex: 0,
        totalQuestions: JONES_QUIZ_QUESTIONS.length,
        options: [],
        score: this.jones.quizScore,
        feedback: null,
        passed: null,
        selectedOption: null,
      };
    }
    if (this.jones.mode === 'quiz') {
      const q = JONES_QUIZ_QUESTIONS[this.jones.quizIndex];
      return {
        mode: 'quiz',
        text: q.question,
        questionIndex: this.jones.quizIndex,
        totalQuestions: JONES_QUIZ_QUESTIONS.length,
        options: [...q.options],
        score: this.jones.quizScore,
        feedback: this.jones.quizFeedback,
        passed: null,
        selectedOption: this.jonesSelectedOption,
      };
    }
    if (this.jones.mode === 'result') {
      return {
        mode: 'result',
        text: this.jones.quizPassed ? JONES_PASS_TEXT : JONES_FAIL_TEXT,
        questionIndex: JONES_QUIZ_QUESTIONS.length - 1,
        totalQuestions: JONES_QUIZ_QUESTIONS.length,
        options: [],
        score: this.jones.quizScore,
        feedback: null,
        passed: this.jones.quizPassed,
        selectedOption: null,
      };
    }
    return null;
  }

  private updateJonesAndSpoonbill(dt: number): void {
    const j = this.jones;
    if (!this.isJonesVisibleInCurrentScene()) return;

    j.animTime += dt;
    j.attackCooldown = Math.max(0, j.attackCooldown - dt);
    j.gestureTimer = Math.max(0, j.gestureTimer - dt);
    this.spoonbill.flapPhase += dt * 11.5;

    if (j.mode === 'waiting') {
      j.animState = 'idle';
      j.facingRight = this.px >= j.x;
      this.spoonbill.mode = 'perched';
      const dist = Math.hypot(this.px - j.x, this.py - j.y);
      if (dist <= 220) {
        j.mode = 'approaching';
      }
      return;
    }

    if (j.mode === 'declined') {
      j.animState = 'idle';
      j.facingRight = this.px >= j.x;
      this.spoonbill.mode = 'perched';
      const dist = Math.hypot(this.px - j.x, this.py - j.y);
      if (dist > 290) {
        // Stepping away and returning allows retrying naturally
        j.mode = 'waiting';
      }
      return;
    }

    if (j.mode === 'approaching') {
      const dx = this.px - j.x;
      const dy = this.py - j.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 92) {
        j.vx = 0;
        j.vy = 0;
        j.animState = 'idle';
        j.facingRight = dx >= 0;
        j.mode = 'greeting';
        this.spoonbill.mode = 'perched';
        this.sound.playPickup();
        this.pushHud(true);
        return;
      }
      const speed = 195;
      j.vx = (dx / dist) * speed;
      j.vy = (dy / dist) * speed * 0.72;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      j.facingRight = j.vx >= 0;
      j.animState = 'run';
      this.updateSpoonbillFollowFlight(dt);
      return;
    }

    if (j.mode === 'greeting' || j.mode === 'result') {
      j.animState = 'idle';
      j.facingRight = this.px >= j.x;
      this.spoonbill.mode = 'perched';
      return;
    }

    if (j.mode === 'quiz') {
      j.animState = 'idle';
      this.spoonbill.mode = 'perched';
      if (j.quizFeedbackTimer > 0) {
        j.quizFeedbackTimer = Math.max(0, j.quizFeedbackTimer - dt);
        if (j.quizFeedbackTimer === 0) {
          const isLast = j.quizIndex >= JONES_QUIZ_QUESTIONS.length - 1;
          j.quizFeedback = null;
          this.jonesSelectedOption = null;
          if (isLast) {
            j.quizPassed = j.quizScore >= 2;
            j.mode = 'result';
            if (j.quizPassed) {
              this.sound.playGateUnlockVictory();
            }
          } else {
            j.quizIndex += 1;
          }
          this.pushHud(true);
        }
      }
      return;
    }

    // === JOINED COMPANION AI ===
    j.level = this.currentLevel;
    j.level3Zone = this.level3Zone;

    // Ambient speech bubble rotation (non-blocking, fades after ~6.8s)
    if (j.ambientShowTimer > 0) {
      j.ambientShowTimer = Math.max(0, j.ambientShowTimer - dt);
      if (j.ambientShowTimer === 0) {
        j.ambientText = null;
      }
    } else if (this.state === 'playing' && !this.bossIntroTimer) {
      j.ambientTimer -= dt;
      if (j.ambientTimer <= 0) {
        const prevIdx = j.ambientIndex;
        const nextLine = getNextJonesAmbientLine(j.ambientIndex);
        j.ambientText = nextLine.text;
        j.ambientIndex = nextLine.nextIndex;
        j.ambientShowTimer = 6.8;
        j.ambientMaxTimer = 6.8;
        j.ambientTimer =
          JONES_AMBIENT_MIN_INTERVAL_SEC +
          Math.random() * (JONES_AMBIENT_MAX_INTERVAL_SEC - JONES_AMBIENT_MIN_INTERVAL_SEC);
        if (prevIdx === 1) {
          // Subtle hand/arm gesture on "Nhìn này, tay tôi..."
          j.gestureTimer = 2.6;
        }
      }
    }

    // Find nearby active combat target (Level 2 Boss, Level 3 Boss/Minion, or diving Pterodactyl)
    const activeBoss =
      this.currentLevel === 2 && this.boss && this.boss.phase !== 'defeated' && this.bossIntroTimer <= 0
        ? this.boss
        : null;
    const bossTarget = activeBoss && Math.hypot(activeBoss.x - j.x, activeBoss.y - j.y) <= 370 ? activeBoss : null;
    const lv3BossTarget =
      !bossTarget &&
      this.currentLevel === 3 &&
      this.level3Zone === 'main' &&
      this.lv3Boss &&
      this.lv3Boss.phase !== 'defeated' &&
      this.lv3BossTransformTimer <= 0 &&
      Math.hypot(this.lv3Boss.x - j.x, this.lv3Boss.y - j.y) <= 390
        ? this.lv3Boss
        : null;
    const lv3MinionTarget =
      !bossTarget &&
      !lv3BossTarget &&
      this.currentLevel === 3 &&
      this.level3Zone === 'main'
        ? this.lv3Minions.find((m) => Math.hypot(m.x - j.x, m.y - j.y) <= 310) ?? null
        : null;
    const pteroTarget =
      !bossTarget && !lv3BossTarget && !lv3MinionTarget
        ? this.pterodactyls.find(
            (p) =>
              !p.isSilhouette &&
              p.phase !== 'cruise' &&
              Math.abs(p.x - j.x) <= 310 &&
              Math.abs(p.y - j.y) <= 210
          ) ?? null
        : null;

    // Active trident strike animation
    if (j.attackTimer > 0) {
      j.attackTimer = Math.max(0, j.attackTimer - dt);
      j.animState = 'attack';
      j.vx = 0;
      j.vy = 0;

      // Deliver trident damage halfway through the 3-frame swing
      if (!j.didAttackHit && j.attackTimer <= 0.24) {
        j.didAttackHit = true;
        const hitX = j.x + (j.facingRight ? 68 : -68);
        if (bossTarget && Math.abs(bossTarget.x - j.x) <= 175) {
          this.damageBoss(1, hitX, bossTarget.y - 78);
          this.sound.playSwordImpact();
        } else if (lv3BossTarget && Math.abs(lv3BossTarget.x - j.x) <= 175 && lv3BossTarget.z < 90) {
          this.damageLv3Boss(1, hitX, lv3BossTarget.y - 54);
          this.sound.playSwordImpact();
        } else if (lv3MinionTarget && Math.hypot(lv3MinionTarget.x - hitX, lv3MinionTarget.y - j.y) <= 115) {
          this.damageLv3MinionsInRadius(hitX, j.y, 115, 1);
          this.sound.playSwordImpact();
        } else if (pteroTarget && Math.hypot(pteroTarget.x - hitX, pteroTarget.y - (j.y - 45)) <= 125) {
          const dmgRes = applyPterodactylDamage(pteroTarget.hp, 2);
          pteroTarget.hp = dmgRes.nextHp;
          pteroTarget.hitFlashTimer = 0.16;
          this.sound.playPteroHit();
          if (dmgRes.defeated) {
            this.pteroDefeatedCount += 1;
            this.wingBuffTimer = WING_BUFF_DURATION_SEC;
            pteroTarget.hp = pteroTarget.maxHp;
            pteroTarget.phase = 'cruise';
            pteroTarget.x = -240;
          }
        }
      }
      this.updateSpoonbillCombatFlight(dt, bossTarget, pteroTarget);
      return;
    }

    // Engage Level 3 Boss / Minions right alongside Rex
    if (lv3BossTarget && j.attackCooldown <= 0) {
      const distX = Math.abs(lv3BossTarget.x - j.x);
      j.facingRight = lv3BossTarget.x >= j.x;
      if (distX <= 128 && lv3BossTarget.z < 65) {
        this.startJonesComboAttack('boss', lv3BossTarget.x, lv3BossTarget.y, null);
        return;
      }
      const dx = lv3BossTarget.x + (j.x < lv3BossTarget.x ? -92 : 92) - j.x;
      const dy = lv3BossTarget.y - j.y;
      const d = Math.hypot(dx, dy) || 1;
      j.vx = (dx / d) * 265;
      j.vy = (dy / d) * 165;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      j.animState = 'run';
      const pos = clampLevelRoadPosition(j.x, j.y, this.currentLevel, true, true, this.level3Zone);
      j.x = pos.x;
      j.y = pos.y;
      this.updateSpoonbillFollowFlight(dt);
      return;
    }
    if (lv3MinionTarget && j.attackCooldown <= 0) {
      const dist = Math.hypot(lv3MinionTarget.x - j.x, lv3MinionTarget.y - j.y);
      j.facingRight = lv3MinionTarget.x >= j.x;
      if (dist <= 105) {
        j.attackTimer = 0.42;
        j.attackCooldown = 2.0;
        j.didAttackHit = false;
        j.animState = 'attack';
        j.animTime = 0;
        return;
      }
      const dx = lv3MinionTarget.x - j.x;
      const dy = lv3MinionTarget.y - j.y;
      const d = Math.hypot(dx, dy) || 1;
      j.vx = (dx / d) * 245;
      j.vy = (dy / d) * 155;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      j.animState = 'run';
      const pos = clampLevelRoadPosition(j.x, j.y, this.currentLevel, true, true, this.level3Zone);
      j.x = pos.x;
      j.y = pos.y;
      this.updateSpoonbillFollowFlight(dt);
      return;
    }

    // Decide whether to engage target or follow smoothly behind Rex
    if (bossTarget && j.attackCooldown <= 0) {
      const distX = Math.abs(bossTarget.x - j.x);
      j.facingRight = bossTarget.x >= j.x;
      if (distX <= 128) {
        this.startJonesComboAttack('boss', bossTarget.x, bossTarget.y, null);
        return;
      }
      const dx = bossTarget.x + (j.x < bossTarget.x ? -96 : 96) - j.x;
      const dy = bossTarget.y - j.y;
      const d = Math.hypot(dx, dy) || 1;
      j.vx = (dx / d) * 265;
      j.vy = (dy / d) * 165;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      j.animState = 'run';
    } else if (pteroTarget && j.attackCooldown <= 0) {
      const dist = Math.hypot(pteroTarget.x - j.x, pteroTarget.y - j.y);
      j.facingRight = pteroTarget.x >= j.x;
      if (dist <= 135) {
        this.startJonesComboAttack('ptero', pteroTarget.x, pteroTarget.y, pteroTarget.id);
        return;
      }
      const dx = pteroTarget.x - j.x;
      const d = Math.abs(dx) || 1;
      j.vx = (dx / d) * 255;
      j.vy = 0;
      j.x += j.vx * dt;
      j.animState = 'run';
    } else {
      const desiredX = this.px + (this.facingRight ? -78 : 78);
      const desiredY = this.py + 8;
      const clampedDesired = clampLevelRoadPosition(
        desiredX,
        desiredY,
        this.currentLevel,
        true,
        true,
        this.level3Zone
      );
      const dx = clampedDesired.x - j.x;
      const dy = clampedDesired.y - j.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 26) {
        const followSpeed = clamp(dist * 3.1, 145, 315);
        j.vx = (dx / dist) * followSpeed;
        j.vy = (dy / dist) * followSpeed * 0.78;
        j.x += j.vx * dt;
        j.y += j.vy * dt;
        j.facingRight = Math.abs(j.vx) > 8 ? j.vx > 0 : this.facingRight;
        j.animState = 'run';
      } else {
        j.vx = 0;
        j.vy = 0;
        j.facingRight = this.facingRight;
        j.animState = 'idle';
      }
    }

    // Clamp Jones neatly onto the active road
    const pos = clampLevelRoadPosition(j.x, j.y, this.currentLevel, true, true, this.level3Zone);
    j.x = pos.x;
    j.y = pos.y;

    // Independent Spoonbill AI: perched during idle, flying overhead while Jones runs or swooping behind enemy
    if (this.spoonbill.mode === 'diving_attack' || this.spoonbill.mode === 'returning') {
      this.updateSpoonbillCombatFlight(dt, bossTarget, pteroTarget);
    } else if (j.animState === 'run') {
      this.updateSpoonbillFollowFlight(dt);
    } else {
      this.spoonbill.mode = 'perched';
      this.spoonbill.x = j.x;
      this.spoonbill.y = j.y - (this.currentLevel === 3 ? 98 : 118);
    }
  }

  private startJonesComboAttack(
    targetKind: 'boss' | 'ptero',
    targetX: number,
    targetY: number,
    pteroId: number | null
  ): void {
    const j = this.jones;
    j.attackTimer = 0.45;
    j.attackCooldown = 2.6;
    j.didAttackHit = false;
    j.animState = 'attack';
    j.animTime = 0;

    // Launch independent Spoonbill behind the enemy's back for a coordinated rear-peck assist!
    const rearDir: 1 | -1 = j.x < targetX ? 1 : -1;
    this.spoonbill.mode = 'diving_attack';
    this.spoonbill.startX = j.x;
    this.spoonbill.startY = j.y - (this.currentLevel === 3 ? 102 : 124);
    this.spoonbill.x = this.spoonbill.startX;
    this.spoonbill.y = this.spoonbill.startY;
    this.spoonbill.targetSide = rearDir;
    this.spoonbill.targetX = targetX + rearDir * 68;
    this.spoonbill.targetY = targetY - (targetKind === 'boss' ? 88 : 18);
    this.spoonbill.attackProgress = 0;
    this.spoonbill.didHit = false;
    this.spoonbill.targetKind = targetKind;
    this.spoonbill.targetPteroId = pteroId;
  }

  private updateSpoonbillFollowFlight(dt: number): void {
    const b = this.spoonbill;
    const j = this.jones;
    const isLv3 = this.currentLevel === 3;
    const targetX = j.x + (j.facingRight ? -24 : 24);
    const targetY = j.y - (isLv3 ? 136 : 162) + Math.sin(this.simTime * 5.2) * 10;
    if (b.mode === 'perched') {
      b.x = j.x;
      b.y = j.y - (isLv3 ? 98 : 118);
    }
    b.mode = 'flying';
    const lerp = 1 - Math.exp(-5.4 * dt);
    b.x += (targetX - b.x) * lerp;
    b.y += (targetY - b.y) * lerp;
    b.facingRight = j.facingRight;
  }

  private updateSpoonbillCombatFlight(
    dt: number,
    bossTarget: BossEntity | null,
    pteroTarget: PterodactylEntity | null
  ): void {
    const b = this.spoonbill;
    const j = this.jones;

    if (b.mode === 'diving_attack') {
      b.attackProgress = Math.min(1, b.attackProgress + dt * 1.48);
      const t = b.attackProgress;

      // Refresh moving target's rear point cleanly
      if (b.targetKind === 'boss' && bossTarget) {
        b.targetX = bossTarget.x + b.targetSide * 64;
        b.targetY = bossTarget.y - 88;
      } else if (b.targetKind === 'ptero' && pteroTarget && pteroTarget.id === b.targetPteroId) {
        b.targetX = pteroTarget.x + b.targetSide * 44;
        b.targetY = pteroTarget.y - 12;
      }

      // Smooth high arc flying OVER the enemy head then diving onto its back
      const midX = (b.startX + b.targetX) * 0.5;
      const arcPeakY = Math.min(b.startY, b.targetY) - 115;
      const inv = 1 - t;
      b.x = inv * inv * b.startX + 2 * inv * t * midX + t * t * b.targetX;
      b.y = inv * inv * b.startY + 2 * inv * t * arcPeakY + t * t * b.targetY;
      b.facingRight = t < 0.72 ? b.targetX >= b.startX : b.targetSide === -1;

      if (t >= 0.92 && !b.didHit) {
        b.didHit = true;
        for (let i = 0; i < 6; i++) {
          this.spawnParticle({
            kind: 'sparkle',
            x: b.x + (Math.random() - 0.5) * 18,
            y: b.y + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 120,
            vy: -30 - Math.random() * 80,
            size: 3.5,
            maxLife: 0.35,
            color: '#fef08a',
          });
        }
        if (b.targetKind === 'boss' && bossTarget) {
          this.damageBoss(1, b.x, b.y);
        } else if (b.targetKind === 'ptero' && pteroTarget && pteroTarget.id === b.targetPteroId) {
          const dmgRes = applyPterodactylDamage(pteroTarget.hp, 1);
          pteroTarget.hp = dmgRes.nextHp;
          pteroTarget.hitFlashTimer = 0.16;
          if (dmgRes.defeated) {
            this.pteroDefeatedCount += 1;
            this.wingBuffTimer = WING_BUFF_DURATION_SEC;
            pteroTarget.hp = pteroTarget.maxHp;
            pteroTarget.phase = 'cruise';
            pteroTarget.x = -240;
          }
        }
      }

      if (t >= 1) {
        b.mode = 'returning';
        b.attackProgress = 0;
        b.startX = b.x;
        b.startY = b.y;
      }
      return;
    }

    if (b.mode === 'returning') {
      const isLv3 = this.currentLevel === 3;
      const perchX = j.x;
      const perchY = j.y - (isLv3 ? 98 : 118);
      b.attackProgress = Math.min(1, b.attackProgress + dt * 1.65);
      const t = b.attackProgress;
      const inv = 1 - t;
      const midX = (b.startX + perchX) * 0.5;
      const peakY = Math.min(b.startY, perchY) - 90;
      b.x = inv * inv * b.startX + 2 * inv * t * midX + t * t * perchX;
      b.y = inv * inv * b.startY + 2 * inv * t * peakY + t * t * perchY;
      b.facingRight = perchX >= b.x;
      if (t >= 1) {
        b.mode = j.animState === 'run' ? 'flying' : 'perched';
        b.targetKind = null;
        b.targetPteroId = null;
      }
    }
  }

  private renderJones(ctx: CanvasRenderingContext2D): void {
    const assets = this.assets;
    if (!assets) return;
    const j = this.jones;
    const scale = this.currentLevel === 3 ? JONES_SCALE_LV3 : JONES_SCALE_DEFAULT;

    // Ground contact shadow
    ctx.save();
    ctx.fillStyle = 'rgba(10, 16, 12, 0.36)';
    ctx.beginPath();
    ctx.ellipse(j.x, j.y + 4, 28 * (scale / 0.44), 8 * (scale / 0.44), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let sprite: HTMLCanvasElement;
    if (j.animState === 'attack') {
      const idx = clamp(Math.floor((1 - j.attackTimer / 0.45) * assets.jones.attack.length), 0, assets.jones.attack.length - 1);
      sprite = assets.jones.attack[idx];
    } else if (j.animState === 'run') {
      const idx = Math.floor(j.animTime * 9) % assets.jones.run.length;
      sprite = assets.jones.run[idx];
    } else {
      const idx = Math.floor(j.animTime * 4.5) % assets.jones.idle.length;
      sprite = assets.jones.idle[idx];
    }

    const gestureLift = j.gestureTimer > 0 ? Math.sin(this.simTime * 10) * 0.05 : 0;
    const drawW = sprite.width * scale;
    const drawH = sprite.height * scale;

    ctx.save();
    ctx.translate(j.x, j.y);
    if (!j.facingRight) ctx.scale(-1, 1);
    if (gestureLift !== 0) {
      ctx.rotate(gestureLift);
    }
    // Sprite bottom feet baseline sits at y=292 out of 304 -> lift up cleanly so feet plant right on road
    const feetOffset = 292 * scale;
    ctx.drawImage(sprite, -drawW * 0.5, -feetOffset, drawW, drawH);
    ctx.restore();
  }

  private renderFlyingSpoonbill(ctx: CanvasRenderingContext2D): void {
    const assets = this.assets;
    if (!assets || !this.isJonesVisibleInCurrentScene()) return;
    const b = this.spoonbill;
    if (b.mode === 'perched') return;

    const scale = this.currentLevel === 3 ? JONES_SCALE_LV3 * 0.88 : JONES_SCALE_DEFAULT * 0.88;
    const sprite =
      b.mode === 'diving_attack' && b.attackProgress > 0.62
        ? assets.jones.spoonbill[2]
        : assets.jones.spoonbill[Math.sin(b.flapPhase) >= 0 ? 0 : 1];

    const w = sprite.width * scale;
    const h = sprite.height * scale;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (!b.facingRight) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  private renderJonesAmbientBubble(ctx: CanvasRenderingContext2D): void {
    const j = this.jones;
    if (!this.isJonesVisibleInCurrentScene()) return;
    if (j.mode !== 'joined' || !j.ambientText || j.ambientShowTimer <= 0 || this.isJonesDialogueOpen()) return;

    const fadeIn = clamp((j.ambientMaxTimer - j.ambientShowTimer) / 0.35, 0, 1);
    const fadeOut = clamp(j.ambientShowTimer / 0.65, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut) * 0.92;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '500 11.5px "Plus Jakarta Sans", sans-serif';
    const maxW = 248;
    const words = j.ambientText.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW - 22) {
        if (cur) lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);

    const boxH = 18 + lines.length * 15;
    const zoom = Math.max(1, this.camZoom);
    const unzoomedW = WORLD_HEIGHT * (this.viewW / this.viewH);
    const visibleW = unzoomedW / zoom;
    const visibleH = WORLD_HEIGHT / zoom;
    const focusWorldX = zoom > 1.002 ? this.camX + unzoomedW * 0.5 : this.camX + visibleW * 0.5;
    const visibleLeft = focusWorldX - visibleW * 0.5;
    const visibleTop = zoom > 1.002 ? this.camFocusY - visibleH * 0.5 : 0;

    const scale = this.currentLevel === 3 ? JONES_SCALE_LV3 : JONES_SCALE_DEFAULT;
    const bx = clamp(j.x - maxW * 0.5, visibleLeft + 16, visibleLeft + visibleW - maxW - 16);
    const headTopY = j.y - (this.spoonbill.mode === 'perched' ? 286 : 210) * scale;
    const by = Math.max(visibleTop + 42, headTopY - boxH - 10);

    ctx.fillStyle = 'rgba(18, 24, 21, 0.72)';
    ctx.strokeStyle = 'rgba(227, 198, 128, 0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, maxW, boxH, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2ede2';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + 11, by + 20 + idx * 15);
    });
    ctx.restore();
  }

  // =========================================================================
  // LEVEL 3: SWAMP BETRAYER BOSS, PUDDLE MINIONS, STEEL DAGGER & F2 CUTSCENE
  // =========================================================================

  private initLv3BossIfNeeded(): void {
    if (this.lv3BossDefeated || this.lv3Boss) return;
    this.lv3Boss = {
      name: LV3_BOSS_NAME,
      hp: LV3_BOSS_MAX_HP,
      maxHp: LV3_BOSS_MAX_HP,
      phase: 'p1',
      state: 'idle',
      armed: true,
      x: LV3_BOSS_SPAWN_X,
      y: LV3_BOSS_SPAWN_Y,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facingRight: false,
      stateTimer: 0,
      stateDuration: 0.9,
      attackCooldown: 1.4,
      summonCooldown: 7.5, // First puddle summon comes early enough to showcase, then every 30s!
      didHitThisAction: false,
      hitFlashTimer: 0,
      animTime: 0,
      somersaultStartX: LV3_BOSS_SPAWN_X,
      somersaultTargetX: LV3_BOSS_SPAWN_X,
      leapStartX: LV3_BOSS_SPAWN_X,
      leapTargetX: LV3_BOSS_SPAWN_X,
      leapStartY: LV3_BOSS_SPAWN_Y,
      leapTargetY: LV3_BOSS_SPAWN_Y,
    };
  }

  private spawnLv3MinionWave(): void {
    if (this.lv3Minions.length >= 6) return;
    this.sound.playWaterStep(true);
    for (const spot of LV3_BOSS_SUMMON_SPOTS) {
      if (this.lv3Minions.length >= 6) break;
      const sx = spot.x + (Math.random() - 0.5) * 26;
      const sy = clamp(spot.y + (Math.random() - 0.5) * 14, LV3_ROAD_MIN_Y + 8, LV3_ROAD_MAX_Y - 8);
      this.spawnPuddleRippleAndSplash(sx, sy + 2, true);
      this.lv3Minions.push({
        id: this.nextLv3MinionId++,
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        hp: LV3_MINION_MAX_HP,
        maxHp: LV3_MINION_MAX_HP,
        state: 'emerge',
        stateTimer: 0,
        biteCooldown: 1.4,
        didBiteHit: false,
        hitFlashTimer: 0,
        facingRight: this.px >= sx,
        animTime: 0,
      });
    }
    this.shake(0.28, 0.24);
    this.showDialogue(LV3_BOSS_NAME, 'Trồi lên đi lũ quái đầm lầy!', 2.4);
  }

  private damageLv3MinionsInRadius(cx: number, cy: number, radius: number, damage: number): boolean {
    let hitAny = false;
    for (let i = this.lv3Minions.length - 1; i >= 0; i--) {
      const m = this.lv3Minions[i];
      const d = Math.hypot((m.x - cx) * 0.9, (m.y - cy) * 1.15);
      if (d <= radius) {
        hitAny = true;
        const res = applyLv3MinionHit(m.hp, damage);
        m.hp = res.nextHp;
        m.hitFlashTimer = 0.18;
        const knockDir = m.x >= cx ? 1 : -1;
        m.x = clamp(m.x + knockDir * 18, 90, LV3_EXIT_GATE_X - 40);
        for (let k = 0; k < 6; k++) {
          this.spawnParticle({
            kind: 'sparkle',
            x: m.x + (Math.random() - 0.5) * 18,
            y: m.y - 22 + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 140,
            vy: -30 - Math.random() * 90,
            size: 3 + Math.random() * 2.5,
            maxLife: 0.38,
            color: '#86efac',
          });
        }
        if (res.defeated) {
          this.spawnPuddleRippleAndSplash(m.x, m.y + 2, true);
          this.lv3Minions.splice(i, 1);
        }
      }
    }
    return hitAny;
  }

  private damageLv3Boss(damage: number, impactX: number, impactY: number): void {
    const b = this.lv3Boss;
    if (!b || b.phase === 'defeated' || b.phase === 'transforming') return;

    const res = applyLv3BossHit(b.hp, b.phase, damage);
    b.hp = res.nextHp;
    b.phase = res.nextPhase;
    b.hitFlashTimer = 0.18;

    for (let i = 0; i < 10; i++) {
      this.spawnParticle({
        kind: 'sparkle',
        x: impactX + (Math.random() - 0.5) * 28,
        y: impactY + (Math.random() - 0.5) * 28,
        vx: (Math.random() - 0.5) * 210,
        vy: -50 - Math.random() * 120,
        size: 3.5 + Math.random() * 3.5,
        maxLife: 0.45,
        color: b.phase === 'p2' ? '#f87171' : '#a7f3d0',
      });
    }

    if (res.triggeredPhase2) {
      b.state = 'pain';
      b.stateTimer = 0;
      b.stateDuration = LV3_BOSS_TRANSFORM_DURATION_SEC;
      b.vx = 0;
      b.vy = 0;
      b.vz = 0;
      b.z = 0;
      this.lv3BossTransformTimer = LV3_BOSS_TRANSFORM_DURATION_SEC;
      this.lv3BossQuote = LV3_BOSS_F2_QUOTE;
      this.clearInputs();
      this.edgeTriggers = { jump: false, punch: false, kick: false };
      this.sound.playLv3BossPainRoar();
      this.shake(0.65, 0.34);
      this.triggerHitStop(0.08);
      this.pushHud(true);
      return;
    }

    if (res.defeated) {
      b.state = 'pain';
      b.vx = 0;
      b.vy = 0;
      b.vz = 0;
      b.z = 0;
      this.lv3BossDefeated = true;
      this.lv3Minions = [];
      this.lv3BossTransformTimer = 0;
      this.lv3BossQuote = null;
      this.sound.playLv3BossPainRoar();
      this.sound.playGateUnlockVictory();
      this.sound.setMusicIntensity('explore');
      this.shake(0.7, 0.35);
      this.triggerHitStop(0.09);

      // Drop Steel Dagger on victory if Rex doesn't already hold it!
      if (!this.hasDagger) {
        this.lv3Dagger = {
          active: true,
          x: b.x,
          y: b.y,
          z: 48,
          vx: (this.px >= b.x ? 1 : -1) * 90,
          vy: 0,
          vz: 240,
          rot: 0,
          vr: 10,
          state: 'flying',
          owner: 'dropped',
          didHitPlayer: true,
          didHitEnemy: true,
          pickupDelay: 0.3,
        };
      }

      for (let i = 0; i < 28; i++) {
        this.spawnParticle({
          kind: 'sparkle',
          x: b.x + (Math.random() - 0.5) * 90,
          y: b.y - 45 + (Math.random() - 0.5) * 65,
          vx: (Math.random() - 0.5) * 240,
          vy: -60 - Math.random() * 190,
          size: 4 + Math.random() * 5,
          maxLife: 1.25,
          color: i % 2 === 0 ? '#f87171' : '#7dd3fc',
        });
      }
      this.showDialogue('Cổng Đông Đã Mở!', 'Kẻ Phản Bội Đầm Lầy gục ngã! Nhấn [G] nhặt Dao Thủy Quái hoặc tiến sang cổng đông!', 5.0);
    }
    this.pushHud(true);
  }

  private updateLv3BossTransformCutscene(dt: number): void {
    const b = this.lv3Boss!;
    this.lv3BossTransformTimer = Math.max(0, this.lv3BossTransformTimer - dt);
    b.animTime += dt;
    b.stateTimer += dt;
    b.state = 'pain';
    b.facingRight = this.px >= b.x;
    this.vx = 0;
    this.vy = 0;

    if (this.lv3BossTransformTimer <= 0) {
      b.phase = 'p2';
      b.state = 'approach';
      b.stateTimer = 0;
      b.attackCooldown = 0.7;
      this.lv3BossQuote = null;
      this.showDialogue(LV3_BOSS_NAME, 'F2 CUỒNG NỘ! Hắn đã hoàn toàn mất kiểm soát!', 2.8);
      this.shake(0.5, 0.25);
      this.pushHud(true);
    }
  }

  private updateLv3Dagger(dt: number): void {
    const dg = this.lv3Dagger;
    if (!dg.active) return;

    if (dg.pickupDelay > 0) {
      dg.pickupDelay = Math.max(0, dg.pickupDelay - dt);
    }

    if (dg.state === 'flying') {
      dg.x += dg.vx * dt;
      dg.vz -= 780 * dt;
      dg.z += dg.vz * dt;
      dg.rot += dg.vr * dt;

      // Boss-thrown Steel Dagger hits Rex (2 HP)
      if (dg.owner === 'boss_throw' && !dg.didHitPlayer) {
        const dPlayer = Math.hypot(dg.x - this.px, dg.y - this.py);
        if (dPlayer <= 38 && Math.abs(dg.z - this.pz - 28) <= 46) {
          dg.didHitPlayer = true;
          this.damagePlayerLevel2(2, 'Trúng Dao Thủy Quái của Kẻ Phản Bội Đầm Lầy!');
          dg.vx = -dg.vx * 0.22;
          dg.vz = 150;
        }
      }

      // Player-thrown Steel Dagger hits Boss or Minions (4 dmg = +2 higher than Bone Sword!)
      if (dg.owner === 'player_throw' && !dg.didHitEnemy) {
        if (
          this.lv3Boss &&
          this.lv3Boss.phase !== 'defeated' &&
          Math.hypot(dg.x - this.lv3Boss.x, dg.y - this.lv3Boss.y) <= 78 &&
          Math.abs(dg.z - this.lv3Boss.z - 42) <= 72
        ) {
          dg.didHitEnemy = true;
          this.damageLv3Boss(STEEL_DAGGER_THROW_DAMAGE, dg.x, dg.y - 46);
          dg.vx = -dg.vx * 0.22;
          dg.vz = 180;
          this.sound.playSwordImpact();
          this.triggerHitStop(0.05);
        } else if (this.damageLv3MinionsInRadius(dg.x, dg.y, 58, STEEL_DAGGER_THROW_DAMAGE)) {
          dg.didHitEnemy = true;
          dg.vx = -dg.vx * 0.22;
          dg.vz = 160;
          this.sound.playSwordImpact();
        }
      }

      if (dg.z <= 0) {
        dg.z = 0;
        dg.vx = 0;
        dg.vz = 0;
        dg.vr = 0;
        dg.state = 'embedded';
        dg.rot = dg.owner === 'boss_throw' ? 0.22 : -0.18;
        this.sound.playSwordPlant();
        const puddle = isPointInLevel3Puddle(dg.x, dg.y, 'main');
        if (puddle) {
          this.spawnPuddleRippleAndSplash(dg.x, dg.y, false);
        }
      }
      dg.x = clamp(dg.x, 120, LV3_EXIT_GATE_X - 42);
    }
  }

  private updateLv3Boss(dt: number): void {
    const b = this.lv3Boss;
    if (!b || b.phase === 'defeated' || b.phase === 'transforming') return;

    const isP2 = b.phase === 'p2';
    b.animTime += dt * (isP2 ? 1.35 : 1.0);
    if (b.hitFlashTimer > 0) b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);
    if (b.attackCooldown > 0) b.attackCooldown = Math.max(0, b.attackCooldown - dt);

    const distToPlayer = Math.hypot(this.px - b.x, this.py - b.y);
    // Stay dormant until player approaches the Boss arena (~650px)
    if (b.state === 'idle' && distToPlayer > 650 && b.hp === b.maxHp) {
      b.facingRight = this.px >= b.x;
      return;
    }

    // 30s Puddle Minion Summon cooldown
    if (b.summonCooldown > 0) {
      b.summonCooldown = Math.max(0, b.summonCooldown - dt);
    } else if (distToPlayer < 880 && b.z === 0) {
      b.summonCooldown = LV3_BOSS_SUMMON_COOLDOWN_SEC;
      this.spawnLv3MinionWave();
    }

    // Keep track of whether Boss's thrown dagger is still on ground so Boss can leap over & retrieve it!
    const fallenBossDagger =
      !b.armed && this.lv3Dagger.active && this.lv3Dagger.state === 'embedded' && this.lv3Dagger.owner === 'boss_throw'
        ? this.lv3Dagger
        : null;

    b.stateTimer += dt;

    switch (b.state) {
      case 'idle': {
        b.facingRight = this.px >= b.x;
        if (b.stateTimer >= 0.45) {
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }

      case 'approach': {
        // Priority 1: If unarmed and Boss's dagger lies on the ground, leap over player to pick it up!
        if (fallenBossDagger) {
          const distDagger = Math.hypot(fallenBossDagger.x - b.x, fallenBossDagger.y - b.y);
          if (distDagger <= 52) {
            b.state = 'retrieve_dagger';
            b.stateTimer = 0;
            b.stateDuration = getLv3BossRetrieveDuration(b.phase);
            b.vx = 0;
            b.vy = 0;
            break;
          }
          if (distDagger > 160 && b.z === 0 && b.attackCooldown <= 0) {
            this.startLv3BossLeap(fallenBossDagger.x, fallenBossDagger.y, isP2);
            b.attackCooldown = isP2 ? 1.0 : 1.4;
            break;
          }
          const dx = fallenBossDagger.x - b.x;
          const dy = fallenBossDagger.y - b.y;
          const d = Math.hypot(dx, dy) || 1;
          const spd = isP2 ? 235 : 185;
          b.vx = (dx / d) * spd;
          b.vy = (dy / d) * spd * 0.65;
          b.x = clamp(b.x + b.vx * dt, 180, LV3_EXIT_GATE_X - 60);
          b.y = clamp(b.y + b.vy * dt, LV3_ROAD_MIN_Y + 8, LV3_ROAD_MAX_Y - 8);
          b.facingRight = dx >= 0;
          break;
        }

        // Standard combat approach
        const dx = this.px - b.x;
        const dy = this.py - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        b.facingRight = dx >= 0;
        const moveSpd = isP2 ? 215 : 162;

        if (b.attackCooldown <= 0) {
          if (!b.armed) {
            // Unarmed Boss MUST rely on close-range Bite Attack until dagger is recovered
            if (dist <= 98) {
              b.state = 'bite';
              b.stateTimer = 0;
              b.stateDuration = isP2 ? 0.52 : 0.66;
              b.didHitThisAction = false;
              b.attackCooldown = isP2 ? 1.05 : 1.45;
              break;
            }
          } else {
            const roll = Math.random();
            if (dist <= 118) {
              b.state = 'slash';
              b.stateTimer = 0;
              b.stateDuration = isP2 ? 0.52 : 0.68;
              b.didHitThisAction = false;
              b.attackCooldown = isP2 ? 1.0 : 1.45;
              this.sound.playSwordSlash();
              break;
            }
            if (dist > 230 && dist < 560 && roll < (isP2 ? 0.42 : 0.34)) {
              // Throw Steel Dagger!
              b.state = 'throw_dagger';
              b.stateTimer = 0;
              b.stateDuration = isP2 ? 0.46 : 0.58;
              b.didHitThisAction = false;
              b.attackCooldown = isP2 ? 1.5 : 2.1;
              break;
            }
            if (dist > 165 && dist < 480 && roll < (isP2 ? 0.58 : 0.46)) {
              // Rare Aerial Somersault Dive!
              b.state = 'somersault_dive';
              b.stateTimer = 0;
              b.stateDuration = isP2 ? 0.92 : 1.12;
              b.somersaultStartX = b.x;
              b.somersaultTargetX = clamp(this.px, 240, LV3_EXIT_GATE_X - 80);
              b.didHitThisAction = false;
              b.attackCooldown = isP2 ? 2.1 : 2.8;
              b.vz = isP2 ? 640 : 590;
              this.sound.playDaggerThrowWhoosh();
              break;
            }
            if (dist > 170 && roll < (isP2 ? 0.85 : 0.68)) {
              // High parabolic jump over the player's head
              const overX = clamp(this.px + (dx >= 0 ? 150 : -150), 220, LV3_EXIT_GATE_X - 80);
              this.startLv3BossLeap(overX, this.py, isP2);
              b.attackCooldown = isP2 ? 1.1 : 1.55;
              break;
            }
          }
        }

        if (dist > 72) {
          b.vx = (dx / dist) * moveSpd;
          b.vy = (dy / dist) * moveSpd * 0.62;
          b.x = clamp(b.x + b.vx * dt, 180, LV3_EXIT_GATE_X - 60);
          b.y = clamp(b.y + b.vy * dt, LV3_ROAD_MIN_Y + 8, LV3_ROAD_MAX_Y - 8);
        }
        break;
      }

      case 'slash': {
        b.vx = 0;
        b.vy = 0;
        if (!b.didHitThisAction && b.stateTimer >= b.stateDuration * 0.45) {
          b.didHitThisAction = true;
          const strikeX = b.x + (b.facingRight ? 58 : -58);
          if (Math.hypot(this.px - strikeX, this.py - b.y) <= 84 && this.pz < 42) {
            this.damagePlayerLevel2(2, 'Trúng nhát chém Dao Thủy Quái của Kẻ Phản Bội Đầm Lầy!');
          }
        }
        if (b.stateTimer >= b.stateDuration) {
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }

      case 'bite': {
        b.vx = 0;
        b.vy = 0;
        if (!b.didHitThisAction && b.stateTimer >= b.stateDuration * 0.42) {
          b.didHitThisAction = true;
          const biteX = b.x + (b.facingRight ? 48 : -48);
          if (Math.hypot(this.px - biteX, this.py - b.y) <= 78 && this.pz < 36) {
            this.damagePlayerLevel2(2, 'Bị Kẻ Phản Bội Đầm Lầy cắn trúng!');
          }
        }
        if (b.stateTimer >= b.stateDuration) {
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }

      case 'throw_dagger': {
        b.facingRight = this.px >= b.x;
        if (!b.didHitThisAction && b.stateTimer >= b.stateDuration * 0.52) {
          b.didHitThisAction = true;
          b.armed = false;
          const dir = b.facingRight ? 1 : -1;
          this.lv3Dagger = {
            active: true,
            x: b.x + dir * 32,
            y: b.y,
            z: 56,
            vx: dir * (isP2 ? 660 : 540),
            vy: 0,
            vz: 185,
            rot: dir >= 0 ? Math.PI * 0.4 : -Math.PI * 0.4,
            vr: dir * 20,
            state: 'flying',
            owner: 'boss_throw',
            didHitPlayer: false,
            didHitEnemy: false,
            pickupDelay: 0.25,
          };
          this.sound.playDaggerThrowWhoosh();
        }
        if (b.stateTimer >= b.stateDuration) {
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }

      case 'retrieve_dagger': {
        // Player might steal dagger during the 2.0s (P1) / 1.0s (P2) bend!
        if (!fallenBossDagger) {
          b.state = 'approach';
          b.stateTimer = 0;
          break;
        }
        if (b.stateTimer >= b.stateDuration) {
          this.lv3Dagger.active = false;
          b.armed = true;
          b.state = 'approach';
          b.stateTimer = 0;
          this.sound.playPickup();
          this.showDialogue(LV3_BOSS_NAME, 'Đã nhặt lại Dao Thủy Quái!', 1.8);
        }
        break;
      }

      case 'leap_over': {
        const t = clamp(b.stateTimer / b.stateDuration, 0, 1);
        b.x = b.leapStartX + (b.leapTargetX - b.leapStartX) * t;
        b.y = b.leapStartY + (b.leapTargetY - b.leapStartY) * t;
        b.z = Math.sin(t * Math.PI) * (isP2 ? 235 : 205);
        b.facingRight = b.leapTargetX >= b.leapStartX;
        if (t >= 1) {
          b.z = 0;
          this.onLv3BossLanded(b, false);
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }

      case 'somersault_dive': {
        const t = clamp(b.stateTimer / b.stateDuration, 0, 1);
        b.x = b.somersaultStartX + (b.somersaultTargetX - b.somersaultStartX) * t;
        // High leap apex at 42%, rapid dive slam into player position
        const arc = t < 0.42 ? Math.sin((t / 0.42) * (Math.PI * 0.5)) : Math.cos(((t - 0.42) / 0.58) * (Math.PI * 0.5));
        b.z = Math.max(0, arc * (isP2 ? 265 : 230));
        b.facingRight = b.somersaultTargetX >= b.somersaultStartX;
        if (t >= 1) {
          b.z = 0;
          this.onLv3BossLanded(b, true);
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }

      case 'pain': {
        if (b.stateTimer >= b.stateDuration) {
          b.state = 'approach';
          b.stateTimer = 0;
        }
        break;
      }
    }
  }

  private startLv3BossLeap(targetX: number, targetY: number, isP2: boolean): void {
    const b = this.lv3Boss!;
    b.state = 'leap_over';
    b.stateTimer = 0;
    b.stateDuration = isP2 ? 0.68 : 0.84;
    b.leapStartX = b.x;
    b.leapTargetX = clamp(targetX, 190, LV3_EXIT_GATE_X - 70);
    b.leapStartY = b.y;
    b.leapTargetY = clamp(targetY, LV3_ROAD_MIN_Y + 8, LV3_ROAD_MAX_Y - 8);
    b.didHitThisAction = false;
  }

  private onLv3BossLanded(b: Lv3BossEntity, isDiveAttack: boolean): void {
    const puddle = isPointInLevel3Puddle(b.x, b.y, 'main');
    this.sound.playHeavyLanding(Boolean(puddle));
    this.shake(isDiveAttack ? 0.42 : 0.24, isDiveAttack ? 0.26 : 0.18);
    if (puddle) {
      this.spawnPuddleRippleAndSplash(b.x, b.y + 4, true);
    } else {
      for (let i = 0; i < (isDiveAttack ? 14 : 7); i++) {
        this.spawnParticle({
          kind: 'dust',
          x: b.x + (Math.random() - 0.5) * 44,
          y: b.y + 2,
          vx: (Math.random() - 0.5) * 165,
          vy: -25 - Math.random() * 55,
          size: 5 + Math.random() * 4,
          maxLife: 0.45,
          color: '#9ca3af',
        });
      }
    }
    if (isDiveAttack && Math.hypot(this.px - b.x, this.py - b.y) <= 92 && this.pz < 38) {
      this.damagePlayerLevel2(2, 'Trúng cú lộn ngược cắm dao từ trên không!');
    }
  }

  private updateLv3Minions(dt: number): void {
    for (const m of this.lv3Minions) {
      m.animTime += dt;
      if (m.hitFlashTimer > 0) m.hitFlashTimer = Math.max(0, m.hitFlashTimer - dt);
      if (m.biteCooldown > 0) m.biteCooldown = Math.max(0, m.biteCooldown - dt);
      m.stateTimer += dt;

      if (m.state === 'emerge') {
        if (m.stateTimer >= 1.15) {
          m.state = 'chase';
          m.stateTimer = 0;
        }
        continue;
      }

      const dx = this.px - m.x;
      const dy = this.py - m.y;
      const dist = Math.hypot(dx, dy) || 1;
      m.facingRight = dx >= 0;

      if (m.state === 'bite') {
        if (!m.didBiteHit && m.stateTimer >= 0.25) {
          m.didBiteHit = true;
          if (dist <= 66 && this.pz < 28) {
            this.damagePlayerLevel2(1, 'Bị Quái Trợ Tá Đầm Lầy cắn trúng!');
          }
        }
        if (m.stateTimer >= 0.62) {
          m.state = 'chase';
          m.stateTimer = 0;
        }
        continue;
      }

      // Very slow persistent follow AI
      if (dist <= 58 && m.biteCooldown <= 0) {
        m.state = 'bite';
        m.stateTimer = 0;
        m.didBiteHit = false;
        m.biteCooldown = 2.0;
      } else if (dist > 44) {
        const slowSpeed = 52;
        m.vx = (dx / dist) * slowSpeed;
        m.vy = (dy / dist) * slowSpeed * 0.7;
        m.x = clamp(m.x + m.vx * dt, 100, LV3_EXIT_GATE_X - 42);
        m.y = clamp(m.y + m.vy * dt, LV3_ROAD_MIN_Y + 8, LV3_ROAD_MAX_Y - 8);
      }
    }
  }

  private renderLv3Minion(ctx: CanvasRenderingContext2D, m: Lv3MinionEntity): void {
    const assets = this.assets!;
    let frame: HTMLCanvasElement;
    if (m.state === 'emerge') {
      const idx = Math.min(4, Math.floor((m.stateTimer / 1.15) * 5));
      frame = assets.lv3Minion.emerge[idx];
    } else if (m.state === 'bite') {
      const idx = m.stateTimer < 0.18 ? 1 : m.stateTimer < 0.36 ? 2 : 3;
      frame = assets.lv3Minion.action[idx];
    } else {
      const idx = Math.floor(m.animTime * 4) % 2 === 0 ? 0 : 4;
      frame = assets.lv3Minion.action[idx];
    }

    const scale = LV3_MINION_SCALE;
    const w = frame.width * scale;
    const h = frame.height * scale;

    ctx.save();
    // Subtle ground contact shadow
    ctx.fillStyle = 'rgba(10, 16, 12, 0.36)';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y + 3, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(m.x, m.y);
    if (!m.facingRight) ctx.scale(-1, 1);
    ctx.drawImage(frame, -w * 0.5, -h + 6, w, h);
    if (m.hitFlashTimer > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45;
      ctx.drawImage(frame, -w * 0.5, -h + 6, w, h);
    }
    ctx.restore();

    // Minimalist thin frameless HP bar only when damaged (2 HP max)
    if (m.hp < m.maxHp) {
      const bw = 34;
      const bh = 3.5;
      const bx = m.x - bw * 0.5;
      const by = m.y - h - 6;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(bx, by, bw * Math.max(0, m.hp / m.maxHp), bh);
    }
  }

  private renderLv3Boss(ctx: CanvasRenderingContext2D): void {
    const b = this.lv3Boss;
    if (!b) return;
    const assets = this.assets!;
    const pack = b.phase === 'p2' || (b.phase === 'transforming' && b.stateTimer > 1.8)
      ? assets.lv3BossP2
      : assets.lv3BossP1;

    let frame = b.armed ? pack.disarm[4] : pack.disarm[2];
    let centered = false;

    switch (b.state) {
      case 'pain': {
        const idx = Math.min(4, Math.floor(b.animTime * 4.2) % 5);
        frame = pack.pain[idx];
        break;
      }
      case 'slash': {
        const idx = Math.min(4, Math.floor((b.stateTimer / b.stateDuration) * 5));
        frame = pack.slash[idx];
        break;
      }
      case 'leap_over': {
        const t = clamp(b.stateTimer / b.stateDuration, 0, 1);
        frame = t < 0.16 ? pack.jump[0] : t < 0.86 ? pack.jump[1] : pack.jump[4];
        break;
      }
      case 'somersault_dive': {
        const t = clamp(b.stateTimer / b.stateDuration, 0, 1);
        if (t < 0.18) {
          frame = pack.jump[0];
        } else if (t < 0.36) {
          frame = pack.jump[1];
        } else if (t < 0.62) {
          frame = pack.jump[2];
          centered = true;
        } else if (t < 0.88) {
          frame = pack.jump[3];
          centered = true;
        } else {
          frame = pack.jump[4];
        }
        break;
      }
      case 'throw_dagger': {
        frame = b.stateTimer < b.stateDuration * 0.52 ? pack.disarm[0] : pack.disarm[2];
        break;
      }
      case 'retrieve_dagger': {
        frame = pack.disarm[3];
        break;
      }
      case 'bite': {
        frame = b.stateTimer < b.stateDuration * 0.55 ? pack.disarm[1] : pack.disarm[2];
        break;
      }
      case 'approach': {
        if (pack.run.length > 0) {
          const runIdx = Math.floor(b.animTime * 8.5) % pack.run.length;
          frame = pack.run[runIdx];
        } else {
          frame = b.armed ? pack.ready : pack.disarm[2];
        }
        break;
      }
      case 'idle': {
        frame = b.armed ? pack.ready : pack.disarm[2];
        break;
      }
    }

    const scale = LV3_BOSS_SCALE;
    const w = frame.width * scale;
    const h = frame.height * scale;

    ctx.save();
    // Ground contact shadow shrinks subtly while jumping high
    const shadowScale = clamp(1 - b.z / 380, 0.38, 1);
    ctx.fillStyle = 'rgba(10, 14, 12, 0.44)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 4, 46 * shadowScale, 12 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle P2 crimson fury aura
    if (b.phase === 'p2') {
      const pulse = 0.25 + Math.sin(this.simTime * 7) * 0.12;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(b.x, b.y - b.z - h * 0.45, 10, b.x, b.y - b.z - h * 0.45, 92);
      aura.addColorStop(0, `rgba(239, 68, 68, ${pulse})`);
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(b.x, b.y - b.z - h * 0.45, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.translate(b.x, b.y - b.z);
    if (!b.facingRight) ctx.scale(-1, 1);
    if (centered) {
      ctx.drawImage(frame, -w * 0.5, -h * 0.85, w, h);
    } else {
      ctx.drawImage(frame, -w * 0.5, -h + 8, w, h);
    }
    if (b.hitFlashTimer > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.42;
      ctx.drawImage(frame, -w * 0.5, centered ? -h * 0.85 : -h + 8, w, h);
    }
    ctx.restore();

    // Minimalist frameless thin Boss HP line right above Boss's head (zero box, zero text label)
    if (b.phase !== 'transforming') {
      const barW = 104;
      const barH = 5;
      const bx = b.x - barW * 0.5;
      const by = b.y - b.z - h - 10;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, 3);
      ctx.fill();
      ctx.fillStyle = b.phase === 'p2' ? '#ef4444' : '#22c55e';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW * Math.max(0, b.hp / b.maxHp), barH, 3);
      ctx.fill();
    }
  }

  private renderLv3Dagger(ctx: CanvasRenderingContext2D): void {
    const dg = this.lv3Dagger;
    if (!dg.active) return;
    const sprite = this.assets!.steelDagger;
    const s = 0.24;
    const w = sprite.width * s;
    const h = sprite.height * s;

    ctx.save();
    if (dg.state === 'embedded') {
      const pulse = 0.5 + Math.sin(this.simTime * 5.2) * 0.35;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(dg.x, dg.y - 12, 2, dg.x, dg.y - 12, 34);
      glow.addColorStop(0, `rgba(125, 211, 252, ${0.42 * pulse})`);
      glow.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(dg.x, dg.y - 12, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.translate(dg.x, dg.y - dg.z - (dg.state === 'embedded' ? 6 : 0));
    ctx.rotate(dg.rot);
    ctx.drawImage(sprite, -w * 0.5, -h * 0.85, w, h);
    ctx.restore();

    // Subtle [G] prompt when Rex stands close to the embedded Steel Dagger
    if (dg.state === 'embedded' && Math.hypot(this.px - dg.x, this.py - dg.y) <= 135) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 30, 0.88)';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      const label = dg.owner === 'boss_throw' ? '[G] Cướp dao!' : '[G] Nhặt Dao';
      ctx.beginPath();
      ctx.roundRect(dg.x - 46, dg.y - 68, 92, 21, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, dg.x, dg.y - 54);
      ctx.restore();
    }
  }

  private renderLv3BossF2CutsceneOverlay(ctx: CanvasRenderingContext2D): void {
    const assets = this.assets!;
    const elapsed = LV3_BOSS_TRANSFORM_DURATION_SEC - this.lv3BossTransformTimer;
    const fadeIn = clamp(elapsed / 0.35, 0, 1);
    const fadeOut = clamp(this.lv3BossTransformTimer / 0.45, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);

    // Subtle dramatic zoom pulse + crimson vignette
    ctx.save();
    ctx.globalAlpha = alpha;
    const barH = Math.round(this.viewH * 0.085);
    ctx.fillStyle = 'rgba(8, 6, 8, 0.92)';
    ctx.fillRect(0, 0, this.viewW, barH);
    ctx.fillRect(0, this.viewH - barH, this.viewW, barH);

    // Show full close-up rage portrait after brief initial camera zoom (~0.75s)
    if (elapsed >= 0.65) {
      const pAlpha = clamp((elapsed - 0.65) / 0.35, 0, 1) * fadeOut;
      ctx.globalAlpha = pAlpha;

      const vg = ctx.createRadialGradient(
        this.viewW * 0.5,
        this.viewH * 0.46,
        this.viewH * 0.14,
        this.viewW * 0.5,
        this.viewH * 0.5,
        this.viewW * 0.62
      );
      vg.addColorStop(0, 'rgba(60, 8, 12, 0.38)');
      vg.addColorStop(1, 'rgba(20, 2, 6, 0.88)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, barH, this.viewW, this.viewH - barH * 2);

      const pSize = Math.min(this.viewH * 0.58, this.viewW * 0.46);
      const pulseScale = 1 + Math.sin(this.simTime * 10) * 0.018;
      const shakeX = Math.sin(this.simTime * 48) * 3.5;
      const drawS = pSize * pulseScale;
      const px = this.viewW * 0.5 - drawS * 0.5 + shakeX;
      const py = this.viewH * 0.44 - drawS * 0.5;
      ctx.drawImage(assets.lv3BossF2Portrait, px, py, drawS, drawS);

      // Dramatic subtitle quote at bottom
      const quote = this.lv3BossQuote ?? LV3_BOSS_F2_QUOTE;
      const boxW = Math.min(this.viewW * 0.82, 680);
      const boxH = 54;
      const bx = this.viewW * 0.5 - boxW * 0.5;
      const by = this.viewH - barH - boxH - 18;
      ctx.fillStyle = 'rgba(16, 8, 10, 0.86)';
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fecaca';
      const fontSize = clamp(Math.round(this.viewW * 0.022), 13, 18);
      ctx.font = `italic 700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`"${quote}"`, this.viewW * 0.5, by + 33, boxW - 24);
    }

    ctx.restore();
  }

  private updateXmasEvent(dt: number): void {
    if (this.santaHatGlowTimer > 0) {
      this.santaHatGlowTimer = Math.max(0, this.santaHatGlowTimer - dt);
    }

    const activeLevel =
      this.currentLevel === 1
        ? (1 as const)
        : this.currentLevel === 3 && this.level3Zone === 'main'
          ? (3 as const)
          : null;

    if (activeLevel !== null) {
      // Gently drift ambient falling snow around the active Christmas tree event zone
      for (const f of this.xmasAmbientSnow) {
        if (f.level !== activeLevel) continue;
        f.y += f.vy * dt;
        if (f.y >= f.maxY) {
          f.y = 12 + Math.random() * 28;
          f.dx = (Math.random() - 0.5) * 540;
          f.phase = Math.random() * Math.PI * 2;
        }
      }

      const tree = this.xmasTrees[activeLevel];
      if (tree.phase === 'idle') {
        const dist = Math.hypot(this.px - tree.x, this.py - tree.y);
        if (dist <= 76 && this.pz <= 58 && !this.xmasGift.active && !this.xmasFlyingHat.active) {
          tree.phase = 'kicking';
          tree.timer = XMAS_TREE_KICK_DURATION_SEC;
          this.sound.playKick();
          this.shake(0.14, 0.08);

          // Burst exactly 15 gentle snow particles from the canopy down to ground
          for (let i = 0; i < XMAS_SNOW_BURST_COUNT; i++) {
            const canopyY = tree.y - 72 - Math.random() * 105;
            const spreadX = (Math.random() - 0.5) * 96;
            this.spawnParticle({
              kind: 'splash',
              x: tree.x + spreadX,
              y: canopyY,
              vx: (Math.random() - 0.5) * 115,
              vy: -65 - Math.random() * 90,
              size: 3.2 + Math.random() * 3.4,
              maxLife: 0.72 + Math.random() * 0.48,
              alpha: 0.94,
              color: i % 3 === 0 ? '#e0f2fe' : '#ffffff',
            });
          }

          // Launch Gift Box along a parabolic arc toward clear road beside the tree
          const throwDir = this.px <= tree.x ? 1 : -1;
          this.xmasGift = {
            active: true,
            level: activeLevel,
            phase: 'bounce',
            x: tree.x + throwDir * 24,
            y: tree.y + 8,
            z: 22,
            vx: throwDir * 155,
            vz: 310,
            timer: 0,
            frameIdx: 0,
          };
        }
      } else if (tree.phase === 'kicking') {
        tree.timer -= dt;
        if (tree.timer <= 0) {
          tree.phase = 'empty';
          tree.timer = 0;
        }
      }
    }

    // Update bouncing / opening Gift Box
    const g = this.xmasGift;
    if (g.active) {
      if (g.phase === 'bounce') {
        g.x += g.vx * dt;
        g.vz -= 880 * dt;
        g.z += g.vz * dt;
        if (g.z <= 0) {
          g.z = 0;
          g.vx = 0;
          g.vz = 0;
          g.phase = 'waiting';
          g.timer = 0;
          this.sound.playLand();
        }
      } else if (g.phase === 'waiting') {
        g.timer += dt;
        const touchingGift =
          g.level === this.currentLevel &&
          Math.hypot(this.px - g.x, this.py - g.y) <= 58 &&
          this.pz <= 44;
        if (touchingGift || g.timer >= XMAS_GIFT_AUTO_OPEN_SEC) {
          g.phase = 'opening';
          g.timer = 0;
          g.frameIdx = 0;
          this.sound.playEggHatchPop();
        }
      } else if (g.phase === 'opening') {
        g.timer += dt;
        const maxFrames = this.assets?.xmas.giftFrames.length ?? 4;
        const nextIdx = Math.floor(g.timer / XMAS_GIFT_FRAME_DURATION_SEC);
        if (nextIdx >= maxFrames) {
          // Stage 3: hide gift box and launch Santa Hat along smooth curved arc to Rex's head
          g.active = false;
          const startX = g.x;
          const startY = g.y - 46;
          this.xmasFlyingHat = {
            active: true,
            startX,
            startY,
            ctrlX: (startX + this.px) * 0.5,
            ctrlY: Math.min(startY, this.py - 110) - 115,
            t: 0,
            duration: 0.72,
          };
          for (let i = 0; i < 10; i++) {
            this.spawnParticle({
              kind: 'sparkle',
              x: startX + (Math.random() - 0.5) * 32,
              y: startY + (Math.random() - 0.5) * 24,
              vx: (Math.random() - 0.5) * 140,
              vy: -55 - Math.random() * 110,
              size: 3.5 + Math.random() * 3,
              maxLife: 0.55,
              color: i % 2 === 0 ? '#fde047' : '#ffffff',
            });
          }
        } else {
          g.frameIdx = nextIdx;
        }
      }
    }

    // Update curved flying Santa Hat onto Rex's head
    const h = this.xmasFlyingHat;
    if (h.active) {
      h.t += dt / h.duration;
      if (h.t >= 1) {
        h.active = false;
        this.hasSantaHat = true;
        this.santaHatGlowTimer = XMAS_HAT_GLOW_DURATION_SEC;
        try {
          window.localStorage.setItem(SANTA_HAT_STORAGE_KEY, '1');
        } catch {
          // Ignore storage quota/privacy restrictions
        }
        this.sound.playPickup();
        for (let i = 0; i < 14; i++) {
          this.spawnParticle({
            kind: 'sparkle',
            x: this.px + (Math.random() - 0.5) * 44,
            y: this.py - 92 - this.pz + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 150,
            vy: -40 - Math.random() * 105,
            size: 3.8 + Math.random() * 3.2,
            maxLife: 0.62,
            color: i % 2 === 0 ? '#fde047' : '#fca5a5',
          });
        }
        this.showDialogue('Giáng Sinh Vui Vẻ!', 'Meziu Rex đã nhận được Mũ Noel!', 2.6);
        this.pushHud(true);
      }
    }
  }

  private renderXmasTree(
    ctx: CanvasRenderingContext2D,
    tree: { x: number; y: number; phase: 'idle' | 'kicking' | 'empty'; timer: number }
  ): void {
    const xmas = this.assets?.xmas;
    if (!xmas) return;
    const sprite =
      tree.phase === 'kicking'
        ? xmas.treeKick
        : tree.phase === 'empty'
          ? xmas.treeEmpty
          : xmas.treeIdle;
    const scale = this.currentLevel === 3 ? 0.54 : 0.62;
    const drawW = sprite.width * scale;
    const drawH = sprite.height * scale;

    ctx.save();
    ctx.fillStyle = 'rgba(12, 18, 12, 0.34)';
    ctx.beginPath();
    ctx.ellipse(tree.x, tree.y + 4, drawW * 0.36, 11 * scale / 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    const wobble =
      tree.phase === 'kicking' ? Math.sin(tree.timer * 55) * 0.045 : 0;
    ctx.translate(tree.x, tree.y + 4);
    if (wobble !== 0) ctx.rotate(wobble);
    ctx.drawImage(sprite, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  }

  private renderXmasGift(ctx: CanvasRenderingContext2D): void {
    const xmas = this.assets?.xmas;
    const g = this.xmasGift;
    if (!xmas || !g.active || xmas.giftFrames.length === 0) return;
    const idx = Math.min(xmas.giftFrames.length - 1, Math.max(0, g.frameIdx));
    const sprite = xmas.giftFrames[idx];
    const scale = this.currentLevel === 3 ? 0.36 : 0.42;
    const drawW = sprite.width * scale;
    const drawH = sprite.height * scale;

    ctx.save();
    const shScale = clamp(1 - g.z / 260, 0.4, 1);
    ctx.fillStyle = 'rgba(12, 18, 12, 0.32)';
    ctx.beginPath();
    ctx.ellipse(g.x, g.y + 3, 24 * shScale, 6.5 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const bob = g.phase === 'waiting' ? Math.sin(this.simTime * 8.5) * 2.5 : 0;
    ctx.drawImage(sprite, g.x - drawW * 0.5, g.y - g.z - drawH + 8 + bob, drawW, drawH);
    ctx.restore();
  }

  private renderXmasFlyingHat(ctx: CanvasRenderingContext2D): void {
    const h = this.xmasFlyingHat;
    const xmas = this.assets?.xmas;
    if (!h.active || !xmas) return;

    const scale = this.currentLevel === 3 ? LV3_PLAYER_SCALE : LV3_DEFAULT_PLAYER_SCALE;
    const sizeRatio = scale / LV3_DEFAULT_PLAYER_SCALE;
    const endX = this.px - (this.facingRight ? 6 : -6) * sizeRatio;
    const endY = this.py - this.pz - 88 * sizeRatio;
    const t = clamp(h.t, 0, 1);
    const inv = 1 - t;
    const x = inv * inv * h.startX + 2 * inv * t * h.ctrlX + t * t * endX;
    const y = inv * inv * h.startY + 2 * inv * t * h.ctrlY + t * t * endY;

    const sprite = xmas.hatGlow;
    const hatScale = HAT_CONFIG.scale * 1.2 * sizeRatio * (0.85 + 0.15 * t);
    const drawW = sprite.width * hatScale;
    const drawH = sprite.height * hatScale;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * Math.PI) * -0.35);
    ctx.drawImage(sprite, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    ctx.restore();
  }

  private renderXmasSnow(ctx: CanvasRenderingContext2D): void {
    const activeLevel =
      this.currentLevel === 1
        ? (1 as const)
        : this.currentLevel === 3 && this.level3Zone === 'main'
          ? (3 as const)
          : null;
    if (activeLevel === null) return;
    const tree = this.xmasTrees[activeLevel];
    ctx.save();
    for (const f of this.xmasAmbientSnow) {
      if (f.level !== activeLevel) continue;
      const sway = Math.sin(this.simTime * f.driftFreq + f.phase) * f.driftAmp;
      const x = tree.x + f.dx + sway;
      const y = f.y;
      // Soft edge fade horizontally (around tree radius), vertically at sky top & melting onto road
      const horizFade = clamp(1 - Math.abs(f.dx) / 285, 0, 1);
      const topFade = clamp((y - 12) / 56, 0, 1);
      const bottomFade = clamp((f.maxY - y) / 48, 0, 1);
      const alpha = f.alpha * horizFade * topFade * bottomFade;
      if (alpha <= 0.03) continue;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(x, y, f.size, 0, Math.PI * 2);
      ctx.fill();

      // Subtle cool icy core glint on larger snowflakes
      if (f.size >= 3.2) {
        ctx.globalAlpha = alpha * 0.45;
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.arc(x, y, f.size * 1.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  public destroy(): void {
    this.destroyed = true;
    window.clearTimeout(this.throttleTimeoutId);
    cancelAnimationFrame(this.rafId);
    this.sound.stopMusic();
    this.sound.stopTitleMusic();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointerdown', this.handleGlobalFirstGesture);
    window.removeEventListener('contextmenu', this.handleContextMenu, { capture: true });
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    this.canvas.removeEventListener('dragstart', this.handleContextMenu);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    } else {
      window.removeEventListener('resize', this.updateCanvasSize);
    }
  }
}
