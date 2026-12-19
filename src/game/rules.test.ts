import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOOK_PAGES,
  BOSS_DEFEAT_DURATION_SEC,
  BOSS_DEFEAT_SLOW_TIMESCALE,
  BOSS_HIT_DAMAGE_TO_PLAYER,
  BOSS_INTRO_DURATION_SEC,
  BOSS_MAX_HP,
  BOSS_PHASE2_HP_THRESHOLD,
  GATE_X,
  LASER_SCORCH_DURATION_SEC,
  LV2_PLAYER_MAX_HP,
  LV2_ROAD_MAX_Y,
  LV2_ROAD_MIN_Y,
  LV3_BRANCH_ENTRY_MIN_Y,
  LV3_BRANCH_RETURN_X,
  LV3_BRANCH_TRIGGER_X,
  LV3_BRANCH_TRIGGER_Y,
  LV3_BRANCH_WORLD_WIDTH,
  LV3_EXIT_GATE_X,
  LV3_MAIN_WORLD_WIDTH,
  LV3_OVERLAP_12_PX,
  LV3_OVERLAP_23_PX,
  LV3_PANEL2_X,
  LV3_PANEL3_X,
  LV3_PANEL_WIDTH,
  LV3_PLAYER_SCALE,
  JONES_SCALE_LV3,
  JONES_QUIZ_QUESTIONS,
  JONES_AMBIENT_LINES,
  LV3_ROAD_MAX_Y,
  LV3_ROAD_MIN_Y,
  PALM_LASER_HITS_TO_BREAK,
  PLAYER_KICK_COOLDOWN_SEC,
  PLAYER_PUNCH_COOLDOWN_SEC,
  PLAYER_TAILWHIP_COOLDOWN_SEC,
  PTERODACTYL_AGGRO_CHANCE,
  PTERODACTYL_MAX_HP,
  REX_KICK_DAMAGE,
  REX_PUNCH_DAMAGE,
  addItemToInventory,
  advanceBookPageLeft,
  applyBossHit,
  applyLaserHitToPalm,
  applyPlayerBite,
  applyPlayerLevel2Damage,
  applyPterodactylDamage,
  canTriggerPrimaryAttack,
  canUnlockGate,
  checkHitboxOverlap,
  clampLevelRoadPosition,
  clampRoadPosition,
  computeMagnetPull,
  dropInventorySlot,
  evaluateJonesQuizAnswer,
  evaluatePterodactylAttackHit,
  getNextJonesAmbientLine,
  isNearLevel3BranchEntrance,
  isNearLevel3BranchReturn,
  isOverAbyss,
  isPointInLevel3Puddle,
  pickBoulderCount,
  pickPterodactylAttackPattern,
  processKickCombo,
  resolveCoverObstacleCollision,
  resolveKickOrTailWhipCooldown,
  resolveLaserBeamImpact,
  resolveSlashDirection,
  retreatBookPageRight,
  rollPterodactylAggro,
  HAT_CONFIG,
  LV3_BOSS_F2_QUOTE,
  LV3_BOSS_MAX_HP,
  LV3_BOSS_PHASE2_HP_THRESHOLD,
  LV3_BOSS_RETRIEVE_TIME_P1,
  LV3_BOSS_RETRIEVE_TIME_P2,
  LV3_BOSS_SUMMON_COOLDOWN_SEC,
  LV3_BOSS_SUMMON_SPOTS,
  LV3_MINION_MAX_HP,
  OLD_SWORD_THROW_DAMAGE,
  STEEL_DAGGER_COOLDOWN_REDUCTION_SEC,
  STEEL_DAGGER_THROW_DAMAGE,
  XMAS_GIFT_AUTO_OPEN_SEC,
  XMAS_GIFT_FRAME_DURATION_SEC,
  XMAS_HAT_GLOW_DURATION_SEC,
  XMAS_SNOW_BURST_COUNT,
  XMAS_TREE_KICK_DURATION_SEC,
  applyLv3BossHit,
  applyLv3MinionHit,
  getLv3BossRetrieveDuration,
  getMeleeWeaponDamage,
  getPrimaryAttackCooldown,
  shouldAutoEnterLevel3Branch,
} from './rules.ts';

test('level 3 stitches 3 horizontal panels seamlessly and opens secret branch between map3_2 stone pedestals', () => {
  assert.equal(LV3_PANEL2_X, LV3_PANEL_WIDTH - LV3_OVERLAP_12_PX);
  assert.equal(LV3_PANEL3_X, LV3_PANEL2_X + LV3_PANEL_WIDTH - LV3_OVERLAP_23_PX);
  assert.equal(LV3_MAIN_WORLD_WIDTH, LV3_PANEL3_X + LV3_PANEL_WIDTH);
  assert.equal(LV3_MAIN_WORLD_WIDTH, 4066);
  assert.equal(LV3_BRANCH_WORLD_WIDTH, 2150);

  // Regular main road clamps to [LV3_ROAD_MIN_Y, LV3_ROAD_MAX_Y]
  assert.equal(clampLevelRoadPosition(1200, 440, 3, true, true, 'main').y, LV3_ROAD_MIN_Y);
  assert.equal(clampLevelRoadPosition(1200, 700, 3, true, true, 'main').y, LV3_ROAD_MAX_Y);

  // Gap between the twin carved stone pedestals at x=2020 lets Rex walk up to y=452
  const gateWalk = clampLevelRoadPosition(LV3_BRANCH_TRIGGER_X, 440, 3, true, true, 'main');
  assert.equal(gateWalk.y, LV3_BRANCH_ENTRY_MIN_Y);
  assert.equal(isNearLevel3BranchEntrance(LV3_BRANCH_TRIGGER_X, LV3_BRANCH_TRIGGER_Y), true);
  assert.equal(isNearLevel3BranchEntrance(800, LV3_BRANCH_TRIGGER_Y), false);
  assert.equal(shouldAutoEnterLevel3Branch(LV3_BRANCH_TRIGGER_X, 456), true);
  assert.equal(shouldAutoEnterLevel3Branch(LV3_BRANCH_TRIGGER_X, 520), false);
  assert.equal(isNearLevel3BranchReturn(LV3_BRANCH_RETURN_X + 20), true);
  assert.equal(isNearLevel3BranchReturn(900), false);

  // East gate bound & puddle detection
  assert.ok(LV3_EXIT_GATE_X < LV3_MAIN_WORLD_WIDTH);
  assert.ok(isPointInLevel3Puddle(600, 576, 'main') !== null);
  assert.equal(isPointInLevel3Puddle(200, 500, 'main'), null);
  assert.ok(isPointInLevel3Puddle(860, 584, 'branch') !== null);
});

test('2.5D road clamping keeps player within cliff road bounds', () => {
  const clampedStart = clampRoadPosition(10, 400, false);
  assert.equal(clampedStart.x, 62);
  assert.equal(clampedStart.y, 528);

  const clampedRight = clampRoadPosition(2600, 650, false);
  assert.equal(clampedRight.x, GATE_X - 18);
  assert.equal(clampedRight.y, 590);
});

test('abyss detection triggers only off-plank while grounded on bridge span', () => {
  assert.equal(isOverAbyss(1150, 558, 0), false);
  assert.equal(isOverAbyss(1150, 520, 0), true);
  assert.equal(isOverAbyss(1150, 595, 0), true);
  assert.equal(isOverAbyss(1150, 520, 35), false);
  assert.equal(isOverAbyss(750, 520, 0), false);
});

test('kick -> tail whip combo triggers on 2nd press within 0.6s window', () => {
  const first = processKickCombo(0, -10, 1.0);
  assert.deepEqual(first, { nextCount: 1, isTailWhip: false });

  const secondFast = processKickCombo(first.nextCount, 1.0, 1.45);
  assert.deepEqual(secondFast, { nextCount: 0, isTailWhip: true });

  const secondLate = processKickCombo(first.nextCount, 1.0, 1.75);
  assert.deepEqual(secondLate, { nextCount: 1, isTailWhip: false });
});

test('inventory enforces 2-slot limit and drops oldest item on overflow', () => {
  const r1 = addItemToInventory([], 'key');
  assert.deepEqual(r1, { nextSlots: ['key'], droppedItem: null, added: true });

  const r2 = addItemToInventory(r1.nextSlots, 'bulb');
  assert.deepEqual(r2, { nextSlots: ['key', 'bulb'], droppedItem: null, added: true });

  const dup = addItemToInventory(r2.nextSlots, 'key');
  assert.equal(dup.added, false);

  assert.equal(canUnlockGate(r2.nextSlots), true);
  assert.equal(canUnlockGate(['bulb']), false);
});

test('hitbox overlap checks 2.5D interaction radius accurately', () => {
  assert.equal(checkHitboxOverlap(771, 548, 100, 810, 555), true);
  assert.equal(checkHitboxOverlap(771, 548, 80, 950, 555), false);
});

test('pterodactyl 1/6 aggro roll and 3 attack pattern selection work accurately', () => {
  assert.equal(rollPterodactylAggro(0.05), true);
  assert.equal(rollPterodactylAggro(PTERODACTYL_AGGRO_CHANCE - 0.001), true);
  assert.equal(rollPterodactylAggro(PTERODACTYL_AGGRO_CHANCE + 0.01), false);
  assert.equal(rollPterodactylAggro(0.9), false);

  assert.equal(pickPterodactylAttackPattern(0.1), 'vertical');
  assert.equal(pickPterodactylAttackPattern(0.45), 'diag_lr');
  assert.equal(pickPterodactylAttackPattern(0.85), 'diag_rl');
});

test('pterodactyl 3-way dodge rules & 2-damage / 3-bite combat resolve accurately', () => {
  assert.equal(evaluatePterodactylAttackHit({ pattern: 'vertical', pteroX: 600, pteroZ: 20, px: 600, pz: 0, vx: 0 }), true);
  assert.equal(evaluatePterodactylAttackHit({ pattern: 'vertical', pteroX: 600, pteroZ: 20, px: 645, pz: 0, vx: 200 }), false);

  assert.equal(evaluatePterodactylAttackHit({ pattern: 'diag_lr', pteroX: 600, pteroZ: 20, px: 600, pz: 0, vx: 0 }), true);
  assert.equal(evaluatePterodactylAttackHit({ pattern: 'diag_lr', pteroX: 600, pteroZ: 20, px: 600, pz: 24, vx: -180 }), false);

  assert.equal(evaluatePterodactylAttackHit({ pattern: 'diag_rl', pteroX: 600, pteroZ: 20, px: 600, pz: 0, vx: 0 }), true);
  assert.equal(evaluatePterodactylAttackHit({ pattern: 'diag_rl', pteroX: 600, pteroZ: 20, px: 600, pz: 24, vx: 180 }), false);

  const hit1 = applyPterodactylDamage(PTERODACTYL_MAX_HP, REX_PUNCH_DAMAGE);
  assert.deepEqual(hit1, { nextHp: 2, defeated: false });
  const hit2 = applyPterodactylDamage(hit1.nextHp, REX_KICK_DAMAGE);
  assert.deepEqual(hit2, { nextHp: 0, defeated: true });

  assert.deepEqual(applyPlayerBite(0), { nextBites: 1, defeated: false });
  assert.deepEqual(applyPlayerBite(1), { nextBites: 2, defeated: false });
  assert.deepEqual(applyPlayerBite(2), { nextBites: 3, defeated: true });
});

test('level 2 handles 10-HP player damage cleanly', () => {
  let hp = LV2_PLAYER_MAX_HP;
  assert.equal(hp, 10);
  for (let i = 0; i < 4; i++) {
    const res = applyPlayerLevel2Damage(hp, BOSS_HIT_DAMAGE_TO_PLAYER);
    assert.equal(res.defeated, false);
    hp = res.nextHp;
  }
  assert.equal(hp, 2);
  const fatal = applyPlayerLevel2Damage(hp, BOSS_HIT_DAMAGE_TO_PLAYER);
  assert.deepEqual(fatal, { nextHp: 0, defeated: true });
});

test('boss Giáp Sắt 1.3 has 30 HP, enters Phase 2 Cyber at 1/3 HP (10 HP), and spawns 2-5 boulders', () => {
  assert.equal(BOSS_MAX_HP, 30);
  assert.equal(BOSS_PHASE2_HP_THRESHOLD, 10);

  const stayPrimal = applyBossHit(12, 'primal', 1);
  assert.deepEqual(stayPrimal, {
    nextHp: 11,
    nextPhase: 'primal',
    triggeredCyber: false,
    defeated: false,
  });

  const enterCyber = applyBossHit(11, 'primal', 1);
  assert.deepEqual(enterCyber, {
    nextHp: 10,
    nextPhase: 'transforming',
    triggeredCyber: true,
    defeated: false,
  });

  const killBoss = applyBossHit(1, 'cyber', 1);
  assert.deepEqual(killBoss, {
    nextHp: 0,
    nextPhase: 'defeated',
    triggeredCyber: false,
    defeated: true,
  });

  assert.equal(pickBoulderCount(0.0), 2);
  assert.equal(pickBoulderCount(0.3), 3);
  assert.equal(pickBoulderCount(0.6), 4);
  assert.equal(pickBoulderCount(0.99), 5);
});

test('4-way sword slash, inventory drop anywhere, and book 1-6-6 left-turn pages work accurately', () => {
  assert.equal(resolveSlashDirection(true, 0), 'right');
  assert.equal(resolveSlashDirection(false, 0), 'left');
  assert.equal(resolveSlashDirection(true, -1), 'up');
  assert.equal(resolveSlashDirection(false, 1), 'down');

  const dropped = dropInventorySlot(['key', 'book'], 1);
  assert.deepEqual(dropped, { nextSlots: ['key'], droppedItem: 'book' });

  let page: 1 | 2 | 3 = 1;
  assert.equal(BOOK_PAGES[page], '1');
  page = advanceBookPageLeft(page);
  assert.equal(page, 2);
  assert.equal(BOOK_PAGES[page], '6');
  page = advanceBookPageLeft(page);
  assert.equal(page, 3);
  assert.equal(BOOK_PAGES[page], '6');
  page = retreatBookPageRight(page);
  assert.equal(page, 2);
});

test('player skill cooldowns (15s punch, 10s kick, 15s tailwhip), 25s boss intro, and magnet pull work accurately', () => {
  assert.equal(BOSS_INTRO_DURATION_SEC, 25);
  assert.equal(PLAYER_PUNCH_COOLDOWN_SEC, 15);
  assert.equal(PLAYER_KICK_COOLDOWN_SEC, 10);
  assert.equal(PLAYER_TAILWHIP_COOLDOWN_SEC, 15);

  assert.equal(canTriggerPrimaryAttack(0), true);
  assert.equal(canTriggerPrimaryAttack(4.2), false);

  // First press triggers Kick (10s CD)
  const k1 = resolveKickOrTailWhipCooldown({
    kickCount: 0,
    lastKickTime: -10,
    now: 5.0,
    kickCooldownSec: 0,
    tailWhipCooldownSec: 0,
  });
  assert.equal(k1.executed, 'kick');
  assert.equal(k1.nextKickCooldownSec, 10);

  // Second press within 0.6s triggers Tail Whip (15s CD)
  const k2 = resolveKickOrTailWhipCooldown({
    kickCount: k1.nextKickCount,
    lastKickTime: k1.nextLastKickTime,
    now: 5.3,
    kickCooldownSec: k1.nextKickCooldownSec,
    tailWhipCooldownSec: 0,
  });
  assert.equal(k2.executed, 'tailwhip');
  assert.equal(k2.nextTailWhipCooldownSec, 15);

  // Pressing while on cooldown executes nothing
  const blocked = resolveKickOrTailWhipCooldown({
    kickCount: 0,
    lastKickTime: 5.3,
    now: 8.0,
    kickCooldownSec: 7.0,
    tailWhipCooldownSec: 12.0,
  });
  assert.equal(blocked.executed, 'none');

  // Magnetic pull attracts nearby items & ignores far items
  const nearPull = computeMagnetPull({ px: 500, py: 560, ix: 590, iy: 560, dt: 0.016 });
  assert.equal(nearPull.active, true);
  assert.ok(nearPull.dvx < 0);

  const farPull = computeMagnetPull({ px: 500, py: 560, ix: 900, iy: 560, dt: 0.016 });
  assert.equal(farPull.active, false);
});

test('sword fits in 2-slot inventory, expanded Level 2 road bounds clamp cleanly, and laser/cover tree rules hold', () => {
  assert.equal(BOSS_DEFEAT_DURATION_SEC, 15);
  assert.equal(BOSS_DEFEAT_SLOW_TIMESCALE, 0.35);
  assert.equal(LASER_SCORCH_DURATION_SEC, 8);
  assert.equal(PALM_LASER_HITS_TO_BREAK, 2);
  assert.equal(LV2_ROAD_MIN_Y, 428);
  assert.equal(LV2_ROAD_MAX_Y, 508);

  // Sword joins 2-slot inventory & can be dropped cleanly
  const bag1 = addItemToInventory(['book'], 'sword');
  assert.deepEqual(bag1, { nextSlots: ['book', 'sword'], droppedItem: null, added: true });
  const dropSw = dropInventorySlot(bag1.nextSlots, 1);
  assert.deepEqual(dropSw, { nextSlots: ['book'], droppedItem: 'sword' });

  // Level 2 cliff road clamping & pass-through clamping
  const topClamp = clampLevelRoadPosition(800, 390, 2);
  assert.equal(topClamp.y, LV2_ROAD_MIN_Y);
  const botClamp = clampLevelRoadPosition(800, 690, 2);
  assert.equal(botClamp.y, LV2_ROAD_MAX_Y);
  const passClamp = clampLevelRoadPosition(2185, 556, 1, true, true);
  assert.equal(passClamp.x, 2185);

  // Laser stops at intact cover palm, passes once destroyed
  const hitPalm = resolveLaserBeamImpact({
    originX: 1200,
    dir: -1,
    targetY: 530,
    targets: [
      { id: 'palm-1', x: 920, y: 525, blocking: true, halfHeight: 58 },
      { id: 'gate', x: 76, y: 536, blocking: true, halfHeight: 90 },
    ],
  });
  assert.equal(hitPalm.hitTargetId, 'palm-1');
  assert.equal(hitPalm.endX, 920);

  const afterBreak = resolveLaserBeamImpact({
    originX: 1200,
    dir: -1,
    targetY: 530,
    targets: [{ id: 'palm-1', x: 920, y: 525, blocking: false, halfHeight: 58 }],
  });
  assert.equal(afterBreak.hitTargetId, null);
  assert.equal(afterBreak.endX, 0);

  // 2-hit palm destruction falls cleanly in laser direction
  const firstHit = applyLaserHitToPalm(0, -1);
  assert.deepEqual(firstHit, { nextHits: 1, broken: false, fallDir: -1 });
  const secondHit = applyLaserHitToPalm(firstHit.nextHits, 1);
  assert.deepEqual(secondHit, { nextHits: 2, broken: true, fallDir: 1 });

  // Standing palm trunk blocks player, destroyed palm lets player pass
  const blockedMove = resolveCoverObstacleCollision({
    px: 660,
    py: 520,
    pz: 0,
    prevPx: 635,
    prevPy: 520,
    obstacleX: 680,
    obstacleY: 520,
    intact: true,
  });
  assert.equal(blockedMove.blocked, true);
  assert.equal(blockedMove.x, 644);

  const clearMove = resolveCoverObstacleCollision({
    px: 660,
    py: 520,
    pz: 0,
    prevPx: 635,
    prevPy: 520,
    obstacleX: 680,
    obstacleY: 520,
    intact: false,
  });
  assert.equal(clearMove.blocked, false);
  assert.equal(clearMove.x, 660);
});

test('level 3 scale matches map proportions, Jones quiz scores >= 2/3 to join, and ambient lines cycle cleanly', () => {
  assert.equal(LV3_PLAYER_SCALE, 0.44);
  assert.equal(JONES_SCALE_LV3, 0.44);
  assert.equal(JONES_QUIZ_QUESTIONS.length, 3);
  assert.equal(JONES_AMBIENT_LINES.length, 3);

  // All 3 right answers pass: Cá mập (2), Cây đinh ba (0), Con chim (1)
  const q1 = evaluateJonesQuizAnswer(0, 2, 0);
  assert.deepEqual(q1, { isCorrect: true, nextScore: 1, isComplete: false, passed: false });
  const q2 = evaluateJonesQuizAnswer(1, 0, q1.nextScore);
  assert.deepEqual(q2, { isCorrect: true, nextScore: 2, isComplete: false, passed: true });
  const q3Wrong = evaluateJonesQuizAnswer(2, 0, q2.nextScore);
  assert.deepEqual(q3Wrong, { isCorrect: false, nextScore: 2, isComplete: true, passed: true });

  // 1/3 fails
  const f1 = evaluateJonesQuizAnswer(0, 0, 0);
  const f2 = evaluateJonesQuizAnswer(1, 0, f1.nextScore);
  const f3 = evaluateJonesQuizAnswer(2, 0, f2.nextScore);
  assert.deepEqual(f3, { isCorrect: false, nextScore: 1, isComplete: true, passed: false });

  // Ambient lines cycle 0 -> 1 -> 2 -> 0
  const l0 = getNextJonesAmbientLine(0);
  assert.equal(l0.nextIndex, 1);
  assert.equal(l0.text, JONES_AMBIENT_LINES[0]);
  const l1 = getNextJonesAmbientLine(l0.nextIndex);
  assert.equal(l1.nextIndex, 2);
  const l2 = getNextJonesAmbientLine(l1.nextIndex);
  assert.equal(l2.nextIndex, 0);
});

test('level 3 swamp betrayer boss, puddle minions, retrieve timing, and steel dagger +2 dmg rules hold', () => {
  assert.equal(LV3_BOSS_MAX_HP, 36);
  assert.equal(LV3_BOSS_PHASE2_HP_THRESHOLD, 12);
  assert.equal(LV3_BOSS_SUMMON_COOLDOWN_SEC, 30);
  assert.equal(LV3_BOSS_SUMMON_SPOTS.length, 3);
  assert.equal(LV3_BOSS_F2_QUOTE, 'Ta cũng không tin tên khốn đó là bạn mình nữa haizzz...');
  assert.equal(LV3_MINION_MAX_HP, 2);

  // Stay in P1 above 1/3 HP
  const p1Hit = applyLv3BossHit(14, 'p1', 1);
  assert.deepEqual(p1Hit, { nextHp: 13, nextPhase: 'p1', triggeredPhase2: false, defeated: false });

  // Reaching <= 12 HP (1/3 of 36) triggers F2 transforming cutscene
  const f2Hit = applyLv3BossHit(13, 'p1', 1);
  assert.deepEqual(f2Hit, { nextHp: 12, nextPhase: 'transforming', triggeredPhase2: true, defeated: false });

  // Defeat at 0 HP
  const killHit = applyLv3BossHit(2, 'p2', 3);
  assert.deepEqual(killHit, { nextHp: 0, nextPhase: 'defeated', triggeredPhase2: false, defeated: true });

  // Retrieve duration drops from 2.0s in P1 to 1.0s in P2
  assert.equal(getLv3BossRetrieveDuration('p1'), LV3_BOSS_RETRIEVE_TIME_P1);
  assert.equal(getLv3BossRetrieveDuration('p1'), 2.0);
  assert.equal(getLv3BossRetrieveDuration('p2'), LV3_BOSS_RETRIEVE_TIME_P2);
  assert.equal(getLv3BossRetrieveDuration('p2'), 1.0);

  // Puddle minion dies in 2 damage (2 HP)
  const m1 = applyLv3MinionHit(LV3_MINION_MAX_HP, 1);
  assert.deepEqual(m1, { nextHp: 1, defeated: false });
  const m2 = applyLv3MinionHit(m1.nextHp, 1);
  assert.deepEqual(m2, { nextHp: 0, defeated: true });

  // Sea-Monster / Steel Dagger deals +1 damage & -2s cooldown over Bone Sword (Unity spec)
  assert.equal(getMeleeWeaponDamage('dagger') - getMeleeWeaponDamage('sword'), 1);
  assert.equal(STEEL_DAGGER_THROW_DAMAGE - OLD_SWORD_THROW_DAMAGE, 1);
  assert.equal(STEEL_DAGGER_COOLDOWN_REDUCTION_SEC, 2);
  assert.equal(getPrimaryAttackCooldown(false) - getPrimaryAttackCooldown(true), 2);
  assert.equal(getPrimaryAttackCooldown(true), 13);

  // Christmas Tree -> Gift -> Santa Hat event constants
  assert.deepEqual(HAT_CONFIG, { offsetX: -3, offsetY: 13, scale: 0.29, rotation: -0.06 });
  assert.equal(XMAS_SNOW_BURST_COUNT, 15);
  assert.equal(XMAS_TREE_KICK_DURATION_SEC, 0.25);
  assert.equal(XMAS_GIFT_AUTO_OPEN_SEC, 0.4);
  assert.equal(XMAS_GIFT_FRAME_DURATION_SEC, 0.11);
  assert.equal(XMAS_HAT_GLOW_DURATION_SEC, 0.6);
});

