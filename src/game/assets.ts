import {
  BOOK_X,
  BOOK_Y,
  BRIDGE_END_X,
  BRIDGE_START_X,
  GATE_X,
  GATE_Y,
  LEFT_TREE_X,
  LEFT_TREE_Y,
  LV2_EXIT_GATE_X,
  LV2_RETURN_PORTAL_X,
  LV2_ROAD_MAX_Y,
  LV2_ROAD_MIN_Y,
  LV2_WORLD_WIDTH,
  LV3_BRANCH_PUDDLES,
  LV3_BRANCH_ROAD_MAX_Y,
  LV3_BRANCH_ROAD_MIN_Y,
  LV3_BRANCH_WORLD_WIDTH,
  LV3_MAIN_WORLD_WIDTH,
  LV3_OVERLAP_12_PX,
  LV3_OVERLAP_23_PX,
  LV3_PANEL2_X,
  LV3_PANEL3_X,
  LV3_PANEL_WIDTH,
  LV3_ROAD_MAX_Y,
  LV3_ROAD_MIN_Y,
  RIGHT_TREE_X,
  RIGHT_TREE_Y,
  ROAD_MAX_Y,
  ROAD_MIN_Y,
  STATUE_X,
  STATUE_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  clamp,
} from './rules';

export interface SpriteRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameAssets {
  panorama: HTMLCanvasElement;
  lv2Panorama: HTMLCanvasElement;
  lv3MainPanorama: HTMLCanvasElement;
  lv3BranchPanorama: HTMLCanvasElement;
  rexFrames: HTMLCanvasElement[]; // 0: idle, 1: walk, 2: kick, 3: tailwhip (cleaned sclera for live eye tracking)
  rexEyeCenters: Array<{
    big: { cx: number; cy: number; rx: number; ry: number };
    small: { cx: number; cy: number; rx: number; ry: number };
  }>;
  boneSword: {
    heldClean: HTMLCanvasElement;
    dropped: HTMLCanvasElement[];
    pickupGlow: HTMLCanvasElement[];
    thrown: HTMLCanvasElement[];
  };
  bossPrimal: {
    idle: HTMLCanvasElement[];
    walk: HTMLCanvasElement[];
    roar: HTMLCanvasElement[];
    tailSmash: HTMLCanvasElement[];
    roll: HTMLCanvasElement[];
  };
  bossCyber: {
    transform: HTMLCanvasElement[];
    gunIdle: HTMLCanvasElement;
    laserCharge: HTMLCanvasElement;
    laserFire: HTMLCanvasElement;
    laserRecoil: HTMLCanvasElement;
  };
  jones: {
    idle: HTMLCanvasElement[]; // Row 0 (5 frames: Jones breathing + fishing net sway + perched spoonbill)
    run: HTMLCanvasElement[]; // Row 1 (5 frames: Jones running without bird)
    attack: HTMLCanvasElement[]; // Row 2 left (3 frames: Jones trident strike)
    spoonbill: HTMLCanvasElement[]; // Row 2 right (3 frames: wing-up, glide/wing-down, dive-peck)
  };
  lv3Minion: {
    emerge: HTMLCanvasElement[]; // Row 0 (5 frames: emerge from puddle)
    action: HTMLCanvasElement[]; // Row 1 (5 frames: chase/idle, bite open, lunge, recover, idle)
  };
  lv3BossP1: {
    pain: HTMLCanvasElement[]; // Row 0 (5 frames: clutch head agony)
    slash: HTMLCanvasElement[]; // Row 1 (5 frames: dagger slash combo)
    jump: HTMLCanvasElement[]; // Row 2 (5 frames: crouch, leap, somersault upside-down, dive strike, land)
    disarm: HTMLCanvasElement[]; // Row 3 (5 frames: throw windup, unarmed reach/bite, unarmed idle, bend retrieve, armed idle)
    run: HTMLCanvasElement[]; // 6 smooth running frames from white-bg image_f3da75a9.png row 0
    ready: HTMLCanvasElement; // Crisp idle/ready frame
  };
  lv3BossP2: {
    pain: HTMLCanvasElement[];
    slash: HTMLCanvasElement[];
    jump: HTMLCanvasElement[];
    disarm: HTMLCanvasElement[];
    run: HTMLCanvasElement[]; // 6 smooth running frames from white-bg image_f3da75a9.png row 1
    ready: HTMLCanvasElement; // Crisp white-bg F2 crouch/ready artwork (image_55bf0a42.png)
  };
  xmas: {
    treeIdle: HTMLCanvasElement;
    treeKick: HTMLCanvasElement;
    treeEmpty: HTMLCanvasElement;
    giftFrames: HTMLCanvasElement[]; // [0..3] crisp white-bg gift opening animation
    hatIdle: HTMLCanvasElement;
    hatBounce: HTMLCanvasElement;
    hatGlow: HTMLCanvasElement;
  };
  lv3BossF2Portrait: HTMLCanvasElement;
  steelDagger: HTMLCanvasElement;
  palmLeft: HTMLCanvasElement;
  palmLeftTrunk: HTMLCanvasElement;
  palmLeftCanopy: HTMLCanvasElement;
  palmLeftRootRatio: number;
  palmRight: HTMLCanvasElement;
  palmRightTrunk: HTMLCanvasElement;
  palmRightCanopy: HTMLCanvasElement;
  palmRightRootRatio: number;
  bushCluster: HTMLCanvasElement;
  stoneGate: HTMLCanvasElement;
  dinoStatue: HTMLCanvasElement;
  eggshell: HTMLCanvasElement;
  keyItem: HTMLCanvasElement;
  bulbItem: HTMLCanvasElement;
  oldBook: HTMLCanvasElement;
  dvdItem: HTMLCanvasElement;
  backpackIcon: HTMLCanvasElement;
  pterodactylFlap: HTMLCanvasElement[];
  pterodactylSilhouettes: HTMLCanvasElement[];
  clouds: HTMLCanvasElement[];
  smokeWisps: HTMLCanvasElement[];
}

function resolveAssetUrl(src: string): string {
  if (typeof window !== 'undefined') {
    const inlineMap = (window as unknown as { __INLINE_ASSETS__?: Record<string, string> }).__INLINE_ASSETS__;
    if (inlineMap) {
      const normalized = src.replace(/^\.\//, '/');
      const relative = normalized.startsWith('/') ? `.${normalized}` : normalized;
      if (inlineMap[src]) return inlineMap[src];
      if (inlineMap[relative]) return inlineMap[relative];
      if (inlineMap[normalized]) return inlineMap[normalized];
    }
  }
  return src;
}

function loadImageSafe(src: string, timeoutMs = 15000): Promise<HTMLImageElement | null> {
  const resolved = resolveAssetUrl(src);
  const isDataUrl = resolved.startsWith('data:');

  const attempt = (allowRetry: boolean): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      let settled = false;
      const finish = (result: HTMLImageElement | null) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        img.onload = null;
        img.onerror = null;
        if (!result && allowRetry && !isDataUrl) {
          window.setTimeout(() => {
            void attempt(false).then(resolve);
          }, 250);
          return;
        }
        resolve(result);
      };

      const timer = window.setTimeout(() => {
        finish(null);
      }, timeoutMs);

      if (!isDataUrl) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        finish(img.naturalWidth > 0 && img.naturalHeight > 0 ? img : null);
      };
      img.onerror = () => {
        finish(null);
      };
      img.src = resolved;
    });

  return attempt(true);
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function isNearWhitePixel(r: number, g: number, b: number, threshold = 226): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= threshold && max - min <= 22;
}

/**
 * Un-blends white-background anti-aliasing fringe on pixels bordering transparency
 * so ink outlines remain crisp with zero pale halo against sage/olive backgrounds.
 */
function decontaminateSpriteEdges(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  darkInkEdge = true
): void {
  const borderMask = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (data[idx * 4 + 3] === 0) continue;
      const tLeft = x === 0 || data[(idx - 1) * 4 + 3] === 0;
      const tRight = x === w - 1 || data[(idx + 1) * 4 + 3] === 0;
      const tUp = y === 0 || data[(idx - w) * 4 + 3] === 0;
      const tDown = y === h - 1 || data[(idx + w) * 4 + 3] === 0;
      if (tLeft || tRight || tUp || tDown) {
        borderMask[idx] = 1;
      }
    }
  }

  const lumCutoff = darkInkEdge ? 148 : 198;
  const whiteCutoff = darkInkEdge ? 222 : 230;

  for (let idx = 0; idx < w * h; idx++) {
    if (!borderMask[idx]) continue;
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lum = (r + g + b) / 3;
    const chroma = max - min;

    if (lum > lumCutoff && chroma < 28) {
      if (lum >= whiteCutoff) {
        data[p + 3] = 0;
      } else {
        const t = (whiteCutoff - lum) / (whiteCutoff - lumCutoff);
        data[p + 3] = Math.round(data[p + 3] * t);
        if (darkInkEdge) {
          const inkFactor = 0.56;
          data[p] = Math.round(r * inkFactor);
          data[p + 1] = Math.round(g * inkFactor);
          data[p + 2] = Math.round(b * inkFactor);
        }
      }
    }
  }
}

interface ExtractOptions {
  whiteThreshold?: number;
  clearInteriorWhite?: boolean;
  clearInteriorNeutralWhite?: boolean;
  interiorWhiteThreshold?: number;
  softWarmHaloFade?: boolean;
  seed?: { x: number; y: number };
  darkInkEdge?: boolean;
  clearLocalRect?: SpriteRect;
  clearLocalRects?: SpriteRect[];
  decontaminatePasses?: number;
}

/**
 * Extracts a sprite sub-rectangle and removes the solid white outer background
 * using flood-fill, optional interior white/neutral-gray pocket cleanup, optional
 * single-component isolation, and multi-pass edge halo decontamination.
 */
function extractCleanSprite(
  source: HTMLImageElement,
  rect: SpriteRect,
  options: ExtractOptions = {}
): HTMLCanvasElement {
  const {
    whiteThreshold = 224,
    clearInteriorWhite = false,
    clearInteriorNeutralWhite = false,
    interiorWhiteThreshold = 212,
    softWarmHaloFade = false,
    seed,
    darkInkEdge = true,
    clearLocalRect,
    clearLocalRects,
    decontaminatePasses = 2,
  } = options;

  const canvas = makeCanvas(rect.w, rect.h);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
  if (clearLocalRect) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(clearLocalRect.x, clearLocalRect.y, clearLocalRect.w, clearLocalRect.h);
  }
  if (clearLocalRects) {
    ctx.fillStyle = '#ffffff';
    for (const cr of clearLocalRects) {
      ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
    }
  }

  const imgData = ctx.getImageData(0, 0, rect.w, rect.h);
  const data = imgData.data;
  const w = rect.w;
  const h = rect.h;

  // Step 1: Flood-fill outer near-white background from all 4 borders
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    const p = idx * 4;
    if (isNearWhitePixel(data[p], data[p + 1], data[p + 2], whiteThreshold)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x);
    enqueue((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    enqueue(y * w);
    enqueue(y * w + (w - 1));
  }

  while (head < tail) {
    const cur = queue[head++];
    data[cur * 4 + 3] = 0;
    const cx = cur % w;
    const cy = (cur / w) | 0;
    if (cx > 0) enqueue(cur - 1);
    if (cx < w - 1) enqueue(cur + 1);
    if (cy > 0) enqueue(cur - w);
    if (cy < h - 1) enqueue(cur + w);
  }

  // Step 2: Optionally isolate ONLY the single connected component containing `seed`
  if (seed) {
    const keep = new Uint8Array(w * h);
    const fgQueue = new Int32Array(w * h);
    let fgHead = 0;
    let fgTail = 0;
    const startIdx = seed.y * w + seed.x;
    if (startIdx >= 0 && startIdx < w * h && data[startIdx * 4 + 3] > 0) {
      keep[startIdx] = 1;
      fgQueue[fgTail++] = startIdx;
    }
    while (fgHead < fgTail) {
      const cur = fgQueue[fgHead++];
      const cx = cur % w;
      const cy = (cur / w) | 0;
      const nLeft = cx > 0 ? cur - 1 : -1;
      const nRight = cx < w - 1 ? cur + 1 : -1;
      const nUp = cy > 0 ? cur - w : -1;
      const nDown = cy < h - 1 ? cur + w : -1;
      for (const n of [nLeft, nRight, nUp, nDown]) {
        if (n >= 0 && !keep[n] && data[n * 4 + 3] > 0) {
          keep[n] = 1;
          fgQueue[fgTail++] = n;
        }
      }
    }
    for (let idx = 0; idx < w * h; idx++) {
      if (!keep[idx]) {
        data[idx * 4 + 3] = 0;
      }
    }
  }

  // Step 3: Remove enclosed pure white / pale neutral pockets (Key bow ring, Palm fronds, explosions, laser swirls)
  if (clearInteriorWhite || clearInteriorNeutralWhite) {
    const thresh = clearInteriorNeutralWhite ? interiorWhiteThreshold : 230;
    const maxChroma = clearInteriorNeutralWhite ? 26 : 22;
    for (let idx = 0; idx < w * h; idx++) {
      const p = idx * 4;
      if (data[p + 3] === 0) continue;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const min = Math.min(r, g, b);
      const max = Math.max(r, g, b);
      if (min >= thresh && max - min <= maxChroma) {
        data[p + 3] = 0;
      }
    }
  }

  // Step 3b: Fade pale warm cream glow fringes (e.g. Bone Sword aura) so no white cutout rim remains
  if (softWarmHaloFade) {
    for (let idx = 0; idx < w * h; idx++) {
      const p = idx * 4;
      if (data[p + 3] === 0) continue;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const lum = (r + g + b) / 3;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const chroma = max - min;
      if (lum > 208 && chroma < 72 && b > 140) {
        const fade = Math.max(0, Math.min(1, (242 - lum) / 34));
        data[p + 3] = Math.round(data[p + 3] * fade * 0.85);
      }
    }
  }

  // Step 4: Multi-pass edge halo decontamination removes 1px..3px white AA fringes cleanly
  for (let pass = 0; pass < decontaminatePasses; pass++) {
    decontaminateSpriteEdges(data, w, h, darkInkEdge);
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Prepares clean sclera for Meziu Rex's two asymmetrical eyes so live pupils & blinking
 * can track dynamically without showing a second static pupil underneath.
 */
function cleanRexEyeSclera(
  frameCanvas: HTMLCanvasElement,
  big: { cx: number; cy: number; rx: number; ry: number },
  small: { cx: number; cy: number; rx: number; ry: number }
): HTMLCanvasElement {
  const copy = makeCanvas(frameCanvas.width, frameCanvas.height);
  const ctx = copy.getContext('2d')!;
  ctx.drawImage(frameCanvas, 0, 0);

  // Fill interior sclera cleanly with warm off-white matching the artwork's eye shading
  ctx.save();
  ctx.fillStyle = '#e7eadf';
  ctx.beginPath();
  ctx.ellipse(big.cx, big.cy, big.rx, big.ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d4dacb';
  ctx.beginPath();
  ctx.ellipse(small.cx, small.cy, small.rx, small.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return copy;
}

/**
 * Builds a seamless 2330x698 panoramic background from the left and right reference scenes,
 * removing the Gemini 4-point star watermarks, static hanging items on the left palm tree,
 * and the static left eggshell so interactive world props animate cleanly without ghosting.
 */
function buildSeamlessPanorama(leftImg: HTMLImageElement, rightImg: HTMLImageElement): HTMLCanvasElement {
  const canvas = makeCanvas(WORLD_WIDTH, WORLD_HEIGHT);
  const ctx = canvas.getContext('2d')!;

  // 1. Draw left world cliff & ruined satellite dishes
  ctx.drawImage(leftImg, 0, 0, 1280, 698);

  // 2. Clone-stamp textured dark mossy rock over static left eggshell (x: 0..145, y: 425..535)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(64, 488, 76, 54, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(leftImg, 4, 325, 148, 108, -8, 434, 152, 112);
  ctx.restore();

  // Clone-stamp textured grass over tiny shell crumbs (x: 132..372, y: 532..574)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(252, 554, 122, 22, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(leftImg, 375, 532, 240, 44, 130, 532, 244, 44);
  ctx.restore();

  // 3. Softly remove the tiny left-canopy shake ticks (x: 758..788, y: 160..215) &
  // feathered elliptical sky patch over the static hanging key/bulb area (strictly below canopy y >= 218)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(772, 188, 16, 26, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(leftImg, 695, 160, 34, 56, 755, 160, 34, 56);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(925, 305, 86, 86, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(leftImg, 635, 218, 175, 175, 838, 218, 175, 175);
  ctx.restore();

  // 4. Prepare rightLayer (96ebf6d7.png scaled cleanly to WORLD_HEIGHT = 698)
  // At rightX = 691, the left palm trunk aligns to within 0.3px of leftImg's trunk at worldX = 771.
  const scale = WORLD_HEIGHT / rightImg.height;
  const rightDrawW = Math.round(rightImg.width * scale);
  const rightX = 691;

  const rightLayer = makeCanvas(rightDrawW, WORLD_HEIGHT);
  const rCtx = rightLayer.getContext('2d')!;
  rCtx.drawImage(rightImg, 0, 0, rightDrawW, WORLD_HEIGHT);

  // Remove Gemini 4-point star watermark in bottom-right of rightLayer (patch from adjacent dark bush)
  rCtx.save();
  rCtx.beginPath();
  rCtx.arc(rightDrawW - 58, WORLD_HEIGHT - 54, 46, 0, Math.PI * 2);
  rCtx.clip();
  rCtx.drawImage(
    rightLayer,
    rightDrawW - 165,
    WORLD_HEIGHT - 102,
    92,
    92,
    rightDrawW - 104,
    WORLD_HEIGHT - 100,
    92,
    92
  );
  rCtx.restore();

  // Smooth horizontal crossfade from rightLayer x = 95..295 (worldX = 786..986)
  // keeping left open sky pure and seamlessly blending across the palm trunk into the bridge.
  const maskCanvas = makeCanvas(rightDrawW, WORLD_HEIGHT);
  const mCtx = maskCanvas.getContext('2d')!;
  const seamStart = 95;
  const seamEnd = 295;
  const seamGrad = mCtx.createLinearGradient(seamStart, 0, seamEnd, 0);
  seamGrad.addColorStop(0, 'rgba(0,0,0,0)');
  seamGrad.addColorStop(1, 'rgba(0,0,0,1)');
  mCtx.fillStyle = seamGrad;
  mCtx.fillRect(seamStart, 0, seamEnd - seamStart, WORLD_HEIGHT);
  mCtx.fillStyle = '#000';
  mCtx.fillRect(seamEnd, 0, rightDrawW - seamEnd, WORLD_HEIGHT);

  rCtx.globalCompositeOperation = 'destination-in';
  rCtx.drawImage(maskCanvas, 0, 0);
  rCtx.globalCompositeOperation = 'source-over';

  ctx.drawImage(rightLayer, rightX, 0);

  return canvas;
}

function splitPalmParts(palm: HTMLCanvasElement, canopyCutoffRatio = 0.56): {
  trunk: HTMLCanvasElement;
  canopy: HTMLCanvasElement;
  rootXRatio: number;
} {
  const w = palm.width;
  const h = palm.height;
  const splitY = Math.round(h * canopyCutoffRatio);

  const trunk = makeCanvas(w, h);
  const tCtx = trunk.getContext('2d')!;
  tCtx.drawImage(palm, 0, Math.max(0, splitY - 12), w, h - Math.max(0, splitY - 12), 0, Math.max(0, splitY - 12), w, h - Math.max(0, splitY - 12));

  // Measure horizontal centroid of opaque trunk base pixels (bottom 18 rows with alpha > 40)
  const img = tCtx.getImageData(0, 0, w, h).data;
  let maxY = -1;
  for (let y = h - 1; y >= Math.max(0, splitY); y--) {
    let rowHasPixel = false;
    for (let x = 0; x < w; x++) {
      if (img[(y * w + x) * 4 + 3] > 40) {
        rowHasPixel = true;
        break;
      }
    }
    if (rowHasPixel) {
      maxY = y;
      break;
    }
  }
  let sumX = 0;
  let count = 0;
  if (maxY >= 0) {
    for (let y = Math.max(0, maxY - 18); y <= maxY; y++) {
      for (let x = 0; x < w; x++) {
        if (img[(y * w + x) * 4 + 3] > 40) {
          sumX += x;
          count++;
        }
      }
    }
  }
  const rootXRatio = count > 0 ? Math.min(0.88, Math.max(0.12, sumX / (count * w))) : 0.32;

  const canopy = makeCanvas(w, h);
  const cCtx = canopy.getContext('2d')!;
  cCtx.drawImage(palm, 0, 0, w, Math.min(h, splitY + 10), 0, 0, w, Math.min(h, splitY + 10));

  return { trunk, canopy, rootXRatio };
}

const DEFAULT_REX_EYE_CENTERS: GameAssets['rexEyeCenters'] = [
  { big: { cx: 100.5, cy: 24, rx: 7.5, ry: 8.5 }, small: { cx: 141, cy: 20, rx: 4.5, ry: 5.2 } },
  { big: { cx: 101, cy: 24, rx: 7.5, ry: 8.5 }, small: { cx: 141.5, cy: 20, rx: 4.5, ry: 5.2 } },
  { big: { cx: 94.5, cy: 23.8, rx: 7.5, ry: 8.5 }, small: { cx: 135.5, cy: 19.5, rx: 4.5, ry: 5.2 } },
  { big: { cx: 96.8, cy: 23.8, rx: 7.5, ry: 8.5 }, small: { cx: 137.5, cy: 19.8, rx: 4.5, ry: 5.2 } },
];

function drawProceduralPalm(w: number, h: number, leanRight: boolean): HTMLCanvasElement {
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d')!;
  const baseX = leanRight ? w * 0.34 : w * 0.42;
  const topX = leanRight ? w * 0.56 : w * 0.62;
  const topY = h * 0.24;

  // Trunk
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(baseX, h - 10);
  ctx.quadraticCurveTo(baseX + 18, h * 0.58, topX, topY);
  ctx.stroke();

  ctx.strokeStyle = '#5c4b37';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(baseX, h - 10);
  ctx.quadraticCurveTo(baseX + 18, h * 0.58, topX, topY);
  ctx.stroke();

  // Fronds
  const angles = [-2.6, -2.0, -1.35, -0.55, 0.12, 0.65, 2.75];
  for (const ang of angles) {
    ctx.save();
    ctx.translate(topX, topY);
    ctx.rotate(ang);
    ctx.fillStyle = '#4c6234';
    ctx.strokeStyle = '#1b2019';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(56, -26, 118, 6);
    ctx.quadraticCurveTo(64, 14, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  return c;
}

function drawProceduralBushCluster(): HTMLCanvasElement {
  const c = makeCanvas(156, 108);
  const ctx = c.getContext('2d')!;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawLobe = (cx: number, cy: number, rx: number, ry: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#192017';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  drawLobe(46, 70, 34, 24, '#344528');
  drawLobe(110, 72, 34, 22, '#344528');
  drawLobe(78, 56, 42, 30, '#445a33');
  drawLobe(56, 76, 26, 18, '#4e673b');
  drawLobe(100, 76, 25, 17, '#4c653a');
  drawLobe(78, 72, 32, 20, '#5a7644');

  // Crisp botanical fern blades & mossy highlights
  ctx.strokeStyle = '#739157';
  ctx.lineWidth = 2.2;
  const blades = [
    [32, 60, 22, 42],
    [48, 44, 42, 24],
    [78, 34, 78, 16],
    [106, 44, 114, 26],
    [126, 62, 136, 46],
  ];
  for (const [x1, y1, x2, y2] of blades) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, y2 - 4, x2, y2);
    ctx.stroke();
  }
  return c;
}

function normalizeHeldSword(rawUpRight45: HTMLCanvasElement): HTMLCanvasElement {
  const out = makeCanvas(128, 128);
  const ctx = out.getContext('2d')!;
  ctx.save();
  // Source sprite (Row 3 Col 1) has handle bottom-left pointing +45deg up-right; rotate -45deg to stand straight upright
  ctx.translate(64, 62);
  ctx.rotate(-Math.PI / 4);
  ctx.drawImage(rawUpRight45, -rawUpRight45.width * 0.5, -rawUpRight45.height * 0.5);
  ctx.restore();
  return out;
}

function drawProceduralStoneGate(): HTMLCanvasElement {
  const c = makeCanvas(312, 381);
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 4;

  // Pillars & arch
  ctx.fillStyle = '#6f7465';
  ctx.beginPath();
  ctx.roundRect(24, 130, 56, 240, 6);
  ctx.roundRect(232, 130, 56, 240, 6);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(156, 152, 116, Math.PI, 0);
  ctx.lineWidth = 36;
  ctx.strokeStyle = '#1b2019';
  ctx.stroke();
  ctx.lineWidth = 28;
  ctx.strokeStyle = '#7b8070';
  ctx.stroke();

  // Wooden door panels
  ctx.fillStyle = '#5b4b3a';
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(78, 128, 156, 240, [74, 74, 4, 4]);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(156, 128);
  ctx.lineTo(156, 368);
  ctx.stroke();

  // Lock
  ctx.fillStyle = '#9aa18f';
  ctx.beginPath();
  ctx.roundRect(142, 236, 28, 34, 6);
  ctx.fill();
  ctx.stroke();
  return c;
}

function drawProceduralStatue(): HTMLCanvasElement {
  const c = makeCanvas(127, 171);
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  ctx.fillStyle = '#7a8072';
  ctx.beginPath();
  ctx.ellipse(64, 150, 44, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(64, 102, 26, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(38, 28, 56, 42, 16);
  ctx.fill();
  ctx.stroke();
  return c;
}

function drawProceduralEggshell(): HTMLCanvasElement {
  const c = makeCanvas(108, 94);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d7ceb2';
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, 42);
  ctx.lineTo(28, 26);
  ctx.lineTo(44, 40);
  ctx.lineTo(60, 22);
  ctx.lineTo(76, 38);
  ctx.lineTo(94, 28);
  ctx.quadraticCurveTo(98, 84, 54, 86);
  ctx.quadraticCurveTo(10, 84, 14, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  return c;
}

function drawProceduralKey(): HTMLCanvasElement {
  const c = makeCanvas(91, 74);
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#1b2019';
  ctx.fillStyle = '#e5c158';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(68, 28, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(14, 24, 44, 10, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(18, 34, 8, 12);
  ctx.strokeRect(18, 34, 8, 12);
  return c;
}

function drawProceduralBulb(): HTMLCanvasElement {
  const c = makeCanvas(56, 68);
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 2.5;
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(28, 26, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6e756a';
  ctx.beginPath();
  ctx.roundRect(20, 42, 16, 14, 3);
  ctx.fill();
  ctx.stroke();
  return c;
}

function drawProceduralBook(): HTMLCanvasElement {
  const c = makeCanvas(148, 106);
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  ctx.fillStyle = '#734232';
  ctx.beginPath();
  ctx.roundRect(24, 34, 98, 52, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ded4b6';
  ctx.fillRect(32, 42, 82, 10);
  return c;
}

function drawProceduralDvd(): HTMLCanvasElement {
  const c = makeCanvas(95, 95);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cfd8dc';
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(47.5, 47.5, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5f6a5c';
  ctx.beginPath();
  ctx.arc(47.5, 47.5, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  return c;
}

function drawProceduralBackpack(): HTMLCanvasElement {
  const c = makeCanvas(98, 109);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5f5b49';
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(18, 22, 62, 72, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#474437';
  ctx.beginPath();
  ctx.roundRect(24, 26, 50, 30, 10);
  ctx.fill();
  ctx.stroke();
  return c;
}

function createFallbackRexFrames(): HTMLCanvasElement[] {
  return DEFAULT_REX_EYE_CENTERS.map((eyeCfg, idx) => {
    const c = makeCanvas(165, 176);
    const ctx = c.getContext('2d')!;
    const headDx = eyeCfg.big.cx - 100.5;
    const kickLift = idx === 2 ? -22 : 0;
    const walkShift = idx === 1 ? 8 : 0;
    const tailWhipLift = idx === 3 ? -26 : 0;

    ctx.strokeStyle = '#1b2019';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Tail
    ctx.fillStyle = '#627149';
    ctx.beginPath();
    ctx.moveTo(58, 114);
    ctx.quadraticCurveTo(22, 118 + tailWhipLift * 0.5, 10, 86 + tailWhipLift);
    ctx.quadraticCurveTo(32, 98 + tailWhipLift * 0.3, 62, 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Back leg
    ctx.fillStyle = '#52603d';
    ctx.beginPath();
    ctx.roundRect(62 - walkShift * 0.5, 128, 16, 36, 7);
    ctx.fill();
    ctx.stroke();

    // Torso
    ctx.fillStyle = '#6a7a50';
    ctx.beginPath();
    ctx.ellipse(84, 104, 28, 34, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly highlight
    ctx.fillStyle = '#89986d';
    ctx.beginPath();
    ctx.ellipse(94, 108, 14, 24, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Front leg
    ctx.fillStyle = '#6a7a50';
    ctx.save();
    ctx.translate(92 + walkShift * 0.6, 128);
    if (kickLift !== 0) ctx.rotate(-0.75);
    ctx.beginPath();
    ctx.roundRect(-8, 0, 17, 36, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Tiny T-Rex arm
    ctx.beginPath();
    ctx.moveTo(106, 86);
    ctx.lineTo(120, 92);
    ctx.lineTo(116, 98);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#6a7a50';
    ctx.beginPath();
    ctx.roundRect(74 + headDx, 16, 76, 54, 20);
    ctx.fill();
    ctx.stroke();

    // Snout teeth
    ctx.fillStyle = '#f1f0e2';
    ctx.beginPath();
    ctx.moveTo(132 + headDx, 56);
    ctx.lineTo(136 + headDx, 63);
    ctx.lineTo(140 + headDx, 56);
    ctx.fill();

    // Eye sockets outline
    ctx.strokeStyle = '#1b2019';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(eyeCfg.big.cx, eyeCfg.big.cy, eyeCfg.big.rx + 1.5, eyeCfg.big.ry + 1.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(eyeCfg.small.cx, eyeCfg.small.cy, eyeCfg.small.rx + 1.2, eyeCfg.small.ry + 1.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    return cleanRexEyeSclera(c, eyeCfg.big, eyeCfg.small);
  });
}

function createFallbackSkyAssets(): Pick<
  GameAssets,
  'pterodactylFlap' | 'pterodactylSilhouettes' | 'clouds' | 'smokeWisps'
> {
  const makePtero = (wingOffset: number, silhouette: boolean): HTMLCanvasElement => {
    const c = makeCanvas(164, 108);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = silhouette ? '#2b3228' : '#6c725c';
    ctx.strokeStyle = silhouette ? '#2b3228' : '#1b2019';
    ctx.lineWidth = 2.5;

    // Wing
    ctx.beginPath();
    ctx.moveTo(76, 56);
    ctx.quadraticCurveTo(44, 16 + wingOffset, 16, 28 + wingOffset);
    ctx.quadraticCurveTo(48, 52 + wingOffset * 0.4, 72, 64);
    ctx.closePath();
    ctx.fill();
    if (!silhouette) ctx.stroke();

    // Body + beak
    ctx.beginPath();
    ctx.ellipse(84, 62, 24, 10, 0.1, 0, Math.PI * 2);
    ctx.fill();
    if (!silhouette) ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(100, 56);
    ctx.lineTo(144, 68);
    ctx.lineTo(102, 68);
    ctx.closePath();
    ctx.fill();
    if (!silhouette) ctx.stroke();
    return c;
  };

  const makeCloud = (w: number, h: number, smoke = false): HTMLCanvasElement => {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = smoke ? 'rgba(148, 158, 140, 0.45)' : 'rgba(182, 191, 174, 0.65)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.58, w * 0.36, h * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.34, h * 0.52, w * 0.22, h * 0.24, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.66, h * 0.52, w * 0.22, h * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    return c;
  };

  return {
    pterodactylFlap: [-14, -4, 12, 2, -10, 8].map((off) => makePtero(off, false)),
    pterodactylSilhouettes: [-10, 4, 14].map((off) => makePtero(off, true)),
    clouds: [
      makeCloud(320, 110),
      makeCloud(270, 100),
      makeCloud(340, 120),
      makeCloud(250, 96),
      makeCloud(210, 84),
    ],
    smokeWisps: [makeCloud(190, 80, true), makeCloud(170, 74, true)],
  };
}

function createFallbackPanorama(
  leftImg?: HTMLImageElement | null,
  rightImg?: HTMLImageElement | null
): HTMLCanvasElement {
  const canvas = makeCanvas(WORLD_WIDTH, WORLD_HEIGHT);
  const ctx = canvas.getContext('2d')!;

  // Atmospheric gradient backdrop
  const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  skyGrad.addColorStop(0, '#727e6c');
  skyGrad.addColorStop(0.55, '#9ca894');
  skyGrad.addColorStop(1, '#4c5748');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Distant ruined towers
  ctx.fillStyle = '#626d5d';
  const towers = [190, 320, 470, 640, 1080, 1290, 1630, 1890, 2140];
  towers.forEach((tx, i) => {
    const tw = 64 + (i % 3) * 26;
    const th = 190 + (i % 4) * 58;
    ctx.fillRect(tx, 520 - th, tw, th);
  });

  // Left and right solid cliffs + ground road
  ctx.fillStyle = '#363f32';
  ctx.fillRect(0, ROAD_MIN_Y + 6, BRIDGE_START_X, WORLD_HEIGHT - ROAD_MIN_Y);
  ctx.fillRect(BRIDGE_END_X, ROAD_MIN_Y + 6, WORLD_WIDTH - BRIDGE_END_X, WORLD_HEIGHT - ROAD_MIN_Y);

  // Road top moss/dirt surface
  ctx.fillStyle = '#5c664e';
  ctx.fillRect(0, ROAD_MIN_Y - 4, BRIDGE_START_X, ROAD_MAX_Y - ROAD_MIN_Y + 12);
  ctx.fillRect(BRIDGE_END_X, ROAD_MIN_Y - 4, WORLD_WIDTH - BRIDGE_END_X, ROAD_MAX_Y - ROAD_MIN_Y + 12);

  // Narrow wooden plank bridge across abyss
  ctx.fillStyle = '#4e4132';
  ctx.fillRect(BRIDGE_START_X, ROAD_MIN_Y + 8, BRIDGE_END_X - BRIDGE_START_X, 46);
  ctx.strokeStyle = '#242921';
  ctx.lineWidth = 2;
  for (let x = BRIDGE_START_X; x < BRIDGE_END_X; x += 28) {
    ctx.strokeRect(x, ROAD_MIN_Y + 8, 28, 46);
  }

  // Landmarks so world puzzle remains visually grounded
  const palmL = drawProceduralPalm(321, 412, true);
  const palmR = drawProceduralPalm(254, 367, false);
  const gate = drawProceduralStoneGate();
  const statue = drawProceduralStatue();
  const book = drawProceduralBook();

  ctx.drawImage(palmL, LEFT_TREE_X - 108, LEFT_TREE_Y - 392);
  ctx.drawImage(palmR, RIGHT_TREE_X - 140, RIGHT_TREE_Y - 352);
  ctx.drawImage(statue, STATUE_X - 58, STATUE_Y - 150);
  ctx.drawImage(book, BOOK_X - 74, BOOK_Y - 82);
  ctx.drawImage(gate, GATE_X - 96, GATE_Y - 344);

  // Overlay whichever real background artwork succeeded
  if (leftImg) {
    ctx.drawImage(leftImg, 0, 0, 1280, WORLD_HEIGHT);
  }
  if (rightImg) {
    const scale = WORLD_HEIGHT / rightImg.height;
    const rightDrawW = Math.round(rightImg.width * scale);
    ctx.drawImage(rightImg, 691, 0, rightDrawW, WORLD_HEIGHT);
  }

  return canvas;
}

function createLevel2Panorama(
  lv2Img?: HTMLImageElement | null,
  leftImg?: HTMLImageElement | null,
  rightImg?: HTMLImageElement | null
): HTMLCanvasElement {
  const canvas = makeCanvas(LV2_WORLD_WIDTH, WORLD_HEIGHT);
  const ctx = canvas.getContext('2d')!;

  if (lv2Img) {
    // Draw the user's panoramic artwork 100% cleanly at native aspect ratio (2097x698)
    ctx.drawImage(lv2Img, 0, 0, LV2_WORLD_WIDTH, WORLD_HEIGHT);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    skyGrad.addColorStop(0, '#626f5e');
    skyGrad.addColorStop(0.55, '#82907b');
    skyGrad.addColorStop(1, '#2b3329');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, LV2_WORLD_WIDTH, WORLD_HEIGHT);

    if (leftImg && rightImg) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(leftImg, 0, 0, 565, leftImg.height, 0, 0, 620, WORLD_HEIGHT);
      const scaleR = WORLD_HEIGHT / rightImg.height;
      const rightDrawW = Math.round(rightImg.width * scaleR);
      ctx.drawImage(rightImg, 160, 0, rightImg.width - 160, rightImg.height, 500, 0, rightDrawW, WORLD_HEIGHT);
      ctx.restore();
    }

    ctx.fillStyle = '#4e5846';
    ctx.fillRect(0, LV2_ROAD_MIN_Y, LV2_WORLD_WIDTH, LV2_ROAD_MAX_Y - LV2_ROAD_MIN_Y + 8);
    ctx.fillStyle = '#252b23';
    ctx.fillRect(0, LV2_ROAD_MAX_Y + 8, LV2_WORLD_WIDTH, WORLD_HEIGHT - LV2_ROAD_MAX_Y);
  }

  return canvas;
}

function stripCornerStarWatermark(panelCanvas: HTMLCanvasElement): void {
  const ctx = panelCanvas.getContext('2d')!;
  const w = panelCanvas.width;
  const h = panelCanvas.height;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(w - 56, h - 50, 48, 42, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(panelCanvas, w - 188, h - 98, 96, 86, w - 104, h - 94, 96, 86);
  ctx.restore();
}

function createLevel3MainPanorama(
  img1?: HTMLImageElement | null,
  img2?: HTMLImageElement | null,
  img3?: HTMLImageElement | null
): HTMLCanvasElement {
  const canvas = makeCanvas(LV3_MAIN_WORLD_WIDTH, WORLD_HEIGHT);
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  grad.addColorStop(0, '#6c7763');
  grad.addColorStop(0.55, '#8a957e');
  grad.addColorStop(1, '#30362b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LV3_MAIN_WORLD_WIDTH, WORLD_HEIGHT);

  if (!img1 && !img2 && !img3) {
    ctx.fillStyle = '#53594a';
    ctx.fillRect(0, LV3_ROAD_MIN_Y, LV3_MAIN_WORLD_WIDTH, 32);
    ctx.fillStyle = '#383d36';
    ctx.fillRect(0, LV3_ROAD_MIN_Y + 32, LV3_MAIN_WORLD_WIDTH, LV3_ROAD_MAX_Y - LV3_ROAD_MIN_Y - 24);
    ctx.fillStyle = '#5a6050';
    ctx.fillRect(0, LV3_ROAD_MAX_Y, LV3_MAIN_WORLD_WIDTH, WORLD_HEIGHT - LV3_ROAD_MAX_Y);
    return canvas;
  }

  const makeCleanPanel = (img: HTMLImageElement, yShiftPx = 0): HTMLCanvasElement => {
    const p = makeCanvas(LV3_PANEL_WIDTH, WORLD_HEIGHT);
    const pCtx = p.getContext('2d')!;
    pCtx.drawImage(img, 0, yShiftPx, LV3_PANEL_WIDTH, WORLD_HEIGHT);
    if (yShiftPx < 0) {
      pCtx.drawImage(img, 0, img.height - 4, img.width, 4, 0, WORLD_HEIGHT + yShiftPx, LV3_PANEL_WIDTH, Math.abs(yShiftPx));
    }
    stripCornerStarWatermark(p);
    return p;
  };

  if (img1) {
    const p1 = makeCleanPanel(img1, 0);
    ctx.drawImage(p1, 0, 0);
  }

  const blendOverlapPanel = (panel: HTMLCanvasElement, destX: number, overlapPx: number) => {
    const mask = makeCanvas(panel.width, WORLD_HEIGHT);
    const mCtx = mask.getContext('2d')!;
    const seamStart = Math.round(overlapPx * 0.25);
    const seamEnd = Math.round(overlapPx * 0.78);
    const feather = mCtx.createLinearGradient(seamStart, 0, seamEnd, 0);
    feather.addColorStop(0, 'rgba(0,0,0,0)');
    feather.addColorStop(1, 'rgba(0,0,0,1)');
    mCtx.fillStyle = feather;
    mCtx.fillRect(seamStart, 0, seamEnd - seamStart, WORLD_HEIGHT);
    mCtx.fillStyle = '#000';
    mCtx.fillRect(seamEnd, 0, panel.width - seamEnd, WORLD_HEIGHT);

    const pCtx = panel.getContext('2d')!;
    pCtx.globalCompositeOperation = 'destination-in';
    pCtx.drawImage(mask, 0, 0);
    pCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(panel, destX, 0);
  };

  if (img2) {
    const p2 = makeCleanPanel(img2, -1);
    blendOverlapPanel(p2, LV3_PANEL2_X, LV3_OVERLAP_12_PX);
  }

  if (img3) {
    const p3 = makeCleanPanel(img3, -2);
    blendOverlapPanel(p3, LV3_PANEL3_X, LV3_OVERLAP_23_PX);
  }

  return canvas;
}

function createLevel3BranchPanorama(refPanel?: HTMLImageElement | null): HTMLCanvasElement {
  const w = LV3_BRANCH_WORLD_WIDTH;
  const h = WORLD_HEIGHT;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#6e7b63');
  sky.addColorStop(0.48, '#909b83');
  sky.addColorStop(0.82, '#4d5646');
  sky.addColorStop(1, '#262b22');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  if (refPanel) {
    const sliceW = 1240;
    const baseSlice = makeCanvas(sliceW, h);
    const bCtx = baseSlice.getContext('2d')!;
    bCtx.drawImage(refPanel, 0, 0, sliceW, refPanel.height, 0, 0, sliceW, h);
    ctx.drawImage(baseSlice, 0, 0);

    const extW = w - 1040;
    const ext = makeCanvas(extW, h);
    const eCtx = ext.getContext('2d')!;
    eCtx.save();
    eCtx.translate(extW, 0);
    eCtx.scale(-1, 1);
    eCtx.drawImage(baseSlice, 0, 0, Math.min(sliceW, extW), h, 0, 0, extW, h);
    eCtx.restore();

    const mask = makeCanvas(extW, h);
    const mCtx = mask.getContext('2d')!;
    const grad = mCtx.createLinearGradient(0, 0, 200, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,1)');
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, 0, 200, h);
    mCtx.fillStyle = '#000';
    mCtx.fillRect(200, 0, extW - 200, h);

    eCtx.globalCompositeOperation = 'destination-in';
    eCtx.drawImage(mask, 0, 0);
    eCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(ext, 1040, 0);

    const veil = ctx.createLinearGradient(0, 120, 0, 490);
    veil.addColorStop(0, 'rgba(130, 145, 122, 0.08)');
    veil.addColorStop(0.75, 'rgba(68, 82, 66, 0.36)');
    veil.addColorStop(1, 'rgba(42, 50, 40, 0.55)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 120, w, 370);
  } else {
    ctx.fillStyle = '#4e5947';
    ctx.fillRect(0, 220, w, 265);
    ctx.fillStyle = '#5a6050';
    ctx.fillRect(0, LV3_BRANCH_ROAD_MIN_Y - 12, w, 24);
    ctx.fillStyle = '#383d36';
    ctx.fillRect(0, LV3_BRANCH_ROAD_MIN_Y + 12, w, LV3_BRANCH_ROAD_MAX_Y - LV3_BRANCH_ROAD_MIN_Y - 14);
    ctx.fillStyle = '#545b4a';
    ctx.fillRect(0, LV3_BRANCH_ROAD_MAX_Y - 2, w, h - LV3_BRANCH_ROAD_MAX_Y + 2);
  }

  // Clean natural ancient valley clearing (stone pillars, rune monoliths & research bunker removed)
  for (const pd of LV3_BRANCH_PUDDLES) {
    const pGrad = ctx.createRadialGradient(pd.x, pd.y, 4, pd.x, pd.y, pd.rx);
    pGrad.addColorStop(0, 'rgba(136, 158, 150, 0.65)');
    pGrad.addColorStop(0.7, 'rgba(92, 110, 102, 0.45)');
    pGrad.addColorStop(1, 'rgba(55, 62, 56, 0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(186, 212, 200, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(pd.x - 4, pd.y - 2, pd.rx * 0.72, pd.ry * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  return canvas;
}

function drawProceduralSwordSprite(angleRad = 0.78, glow = false): HTMLCanvasElement {
  const c = makeCanvas(132, 132);
  const ctx = c.getContext('2d')!;
  ctx.save();
  ctx.translate(66, 66);
  ctx.rotate(angleRad);
  if (glow) {
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#1b2019';
  ctx.lineWidth = 3;
  // Bone blade
  ctx.fillStyle = '#d7ceb2';
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(-10, -42);
  ctx.lineTo(0, -56);
  ctx.lineTo(10, -42);
  ctx.lineTo(8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Guard
  ctx.fillStyle = '#5c4b37';
  ctx.fillRect(-16, 10, 32, 8);
  ctx.strokeRect(-16, 10, 32, 8);
  // Handle
  ctx.fillStyle = '#73573d';
  ctx.fillRect(-5, 18, 10, 22);
  ctx.strokeRect(-5, 18, 10, 22);
  ctx.restore();
  return c;
}

function drawProceduralBossFrame(
  variant: 'idle' | 'walk' | 'roar' | 'smash' | 'roll' | 'cyber' | 'laser',
  step = 0
): HTMLCanvasElement {
  const c = makeCanvas(250, 175);
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#181d16';
  ctx.lineWidth = 3.2;

  if (variant === 'roll') {
    ctx.save();
    ctx.translate(125, 96);
    ctx.rotate(step * 1.4);
    ctx.fillStyle = '#33423b';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = '#53685e';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.16) * 52, Math.sin(a - 0.16) * 52);
      ctx.lineTo(Math.cos(a) * 68, Math.sin(a) * 68);
      ctx.lineTo(Math.cos(a + 0.16) * 52, Math.sin(a + 0.16) * 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return c;
  }

  // Tail club (facing right in canonical orientation)
  const tailLift = variant === 'smash' ? -34 : 0;
  ctx.strokeStyle = '#181d16';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(76, 106);
  ctx.quadraticCurveTo(36, 98 + tailLift, 24, 72 + tailLift);
  ctx.stroke();
  ctx.fillStyle = '#6c7a6b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(24, 70 + tailLift, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Legs
  const walkOff = variant === 'walk' ? Math.sin(step * 1.8) * 8 : 0;
  ctx.fillStyle = '#4e5f48';
  ctx.fillRect(88 + walkOff, 118, 22, 40);
  ctx.strokeRect(88 + walkOff, 118, 22, 40);
  ctx.fillRect(142 - walkOff, 118, 22, 40);
  ctx.strokeRect(142 - walkOff, 118, 22, 40);

  // Armored shell
  ctx.fillStyle = variant === 'cyber' || variant === 'laser' ? '#3d4f59' : '#3a4a42';
  ctx.beginPath();
  ctx.ellipse(126, 98, 56, 36, 0, Math.PI, 0);
  ctx.lineTo(182, 122);
  ctx.lineTo(70, 122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back spikes
  ctx.fillStyle = variant === 'cyber' || variant === 'laser' ? '#7dd3fc' : '#65786c';
  for (let i = -2; i <= 2; i++) {
    const sx = 126 + i * 20;
    ctx.beginPath();
    ctx.moveTo(sx - 8, 66);
    ctx.lineTo(sx, 48);
    ctx.lineTo(sx + 8, 66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cyber turret
  if (variant === 'cyber' || variant === 'laser') {
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(104, 42, 68, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = variant === 'laser' ? '#fbbf24' : '#38bdf8';
    ctx.fillRect(172, 48, 34, 12);
    ctx.strokeRect(172, 48, 34, 12);
  }

  // Head
  ctx.fillStyle = '#4f6249';
  ctx.beginPath();
  ctx.roundRect(166, variant === 'roar' ? 76 : 86, 52, 34, 12);
  ctx.fill();
  ctx.stroke();

  // Glowing red eye
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(198, variant === 'roar' ? 90 : 98, 4, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

interface JonesFrameSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number; // character body center in sheet coordinates
  clipMinX: number;
  clipMaxX: number;
  clipMinY: number;
  clipMaxY: number;
  seedX: number;
  seedY: number;
  baselineBottom: number; // feet baseline in sheet coordinates
  preserveNeighborExclude?: boolean;
  clearSheetRects?: SpriteRect[];
}

function extractJonesSpriteBlackBg(
  sheet: HTMLImageElement,
  spec: JonesFrameSpec,
  outW: number,
  outH: number,
  outAnchorX: number,
  outBottomY: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const cw = Math.max(1, spec.clipMaxX - spec.clipMinX);
  const ch = Math.max(1, spec.clipMaxY - spec.clipMinY);
  const tmp = document.createElement('canvas');
  tmp.width = cw;
  tmp.height = ch;
  const tctx = tmp.getContext('2d');
  if (!tctx) return c;

  tctx.drawImage(sheet, spec.clipMinX, spec.clipMinY, cw, ch, 0, 0, cw, ch);
  const img = tctx.getImageData(0, 0, cw, ch);
  const data = img.data;
  const total = cw * ch;

  // Mask full bottom-right Gemini sparkle watermark (116x116) if present on final grid row
  if (spec.clipMaxX >= sheet.width - 120 && spec.clipMaxY >= sheet.height - 120) {
    const wmX = Math.max(0, sheet.width - 116 - spec.clipMinX);
    const wmY = Math.max(0, sheet.height - 116 - spec.clipMinY);
    for (let y = wmY; y < ch; y++) {
      for (let x = wmX; x < cw; x++) {
        const o = (y * cw + x) * 4;
        data[o] = 0;
        data[o + 1] = 0;
        data[o + 2] = 0;
      }
    }
  }

  // Step 1: border flood-fill pure black background (keeps dark interior ink outlines & eyes solid!)
  const bg = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgDark = (idx: number): boolean => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const mx = Math.max(r, g, b);
    const sat = mx - Math.min(r, g, b);
    return mx <= 32 && sat <= 18;
  };

  const pushBg = (x: number, y: number): void => {
    if (x < 0 || x >= cw || y < 0 || y >= ch) return;
    const idx = y * cw + x;
    if (bg[idx] || !isBgDark(idx)) return;
    bg[idx] = 1;
    q[tail++] = idx;
  };

  for (let x = 0; x < cw; x++) {
    pushBg(x, 0);
    pushBg(x, ch - 1);
  }
  for (let y = 0; y < ch; y++) {
    pushBg(0, y);
    pushBg(cw - 1, y);
  }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % cw;
    const y = (idx - x) / cw;
    pushBg(x - 1, y);
    pushBg(x + 1, y);
    pushBg(x, y - 1);
    pushBg(x, y + 1);
  }

  // Also knock out clearly black pockets inside fishing net area (very dark <= 10 pixels forming large flat clusters)
  // while sparing the head/eyes zone where black outlines/pupils live.
  const keep = new Uint8Array(total);
  if (spec.preserveNeighborExclude) {
    // Isolate connected foreground component(s) starting from character body seed so adjacent trident tips are dropped
    const sx = Math.max(0, Math.min(cw - 1, Math.round(spec.seedX - spec.clipMinX)));
    const sy = Math.max(0, Math.min(ch - 1, Math.round(spec.seedY - spec.clipMinY)));

    const fq = new Int32Array(total);
    let fh = 0;
    let ft = 0;
    const pushFg = (idx: number): void => {
      if (keep[idx] || bg[idx]) return;
      keep[idx] = 1;
      fq[ft++] = idx;
    };

    // Find a solid pixel right around the seed center
    for (let r = 0; r <= 18 && ft === 0; r++) {
      for (let dy = -r; dy <= r && ft === 0; dy++) {
        for (let dx = -r; dx <= r && ft === 0; dx++) {
          const nx = sx + dx;
          const ny = sy + dy;
          if (nx < 0 || nx >= cw || ny < 0 || ny >= ch) continue;
          const nIdx = ny * cw + nx;
          if (!bg[nIdx]) pushFg(nIdx);
        }
      }
    }

    while (fh < ft) {
      const idx = fq[fh++];
      const x = idx % cw;
      const y = (idx - x) / cw;
      // 8-connectivity with 1px bridge reach across thin dark outlines
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= ch) continue;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= cw) continue;
          pushFg(ny * cw + nx);
        }
      }
    }

    // Re-include any small foreground piece (like net strand/tip) strictly inside the sprite's core rect
    const coreMinX = Math.max(0, spec.x - spec.clipMinX);
    const coreMaxX = Math.min(cw - 1, spec.x + spec.w - spec.clipMinX);
    const coreMinY = Math.max(0, spec.y - spec.clipMinY);
    const coreMaxY = Math.min(ch - 1, spec.y + spec.h - spec.clipMinY);
    for (let y = coreMinY; y <= coreMaxY; y++) {
      for (let x = coreMinX; x <= coreMaxX; x++) {
        const idx = y * cw + x;
        if (!bg[idx] && !keep[idx]) {
          // Only drop pieces hugging outer clip margins that clearly belong to neighbors
          const nearEdge = x < 8 || x > cw - 9;
          if (!nearEdge) {
            keep[idx] = 1;
          }
        }
      }
    }
  } else {
    for (let i = 0; i < total; i++) {
      keep[i] = bg[i] ? 0 : 1;
    }
  }

  // Step 2: 2-pass outer black-halo decontamination (preserves crisp internal outlines)
  for (let pass = 0; pass < 2; pass++) {
    const toFade: number[] = [];
    for (let i = 0; i < total; i++) {
      const o = i * 4;
      if (!keep[i] || data[o + 3] === 0) continue;
      const mx = Math.max(data[o], data[o + 1], data[o + 2]);
      const sat = mx - Math.min(data[o], data[o + 1], data[o + 2]);
      if (mx <= (pass === 0 ? 48 : 34) && sat <= 20) {
        const x = i % cw;
        const y = (i - x) / cw;
        const touchesTransparent =
          x === 0 ||
          x === cw - 1 ||
          y === 0 ||
          y === ch - 1 ||
          !keep[i - 1] ||
          !keep[i + 1] ||
          !keep[i - cw] ||
          !keep[i + cw] ||
          data[(i - 1) * 4 + 3] === 0 ||
          data[(i + 1) * 4 + 3] === 0 ||
          data[(i - cw) * 4 + 3] === 0 ||
          data[(i + cw) * 4 + 3] === 0;
        if (touchesTransparent) {
          toFade.push(i);
        }
      }
    }
    for (const i of toFade) {
      const o = i * 4;
      const mx = Math.max(data[o], data[o + 1], data[o + 2]);
      if (mx <= 22) {
        data[o + 3] = 0;
        keep[i] = 0;
      } else {
        data[o + 3] = Math.round(((mx - 22) / 26) * 235);
      }
    }
  }
  for (let i = 0; i < total; i++) {
    if (!keep[i]) data[i * 4 + 3] = 0;
  }

  // Step 3: clear enclosed pure-black holes inside hanging fishing net & between limbs/legs (spares face/eyes/mouth!)
  const netLocalMinY = Math.round(spec.y + spec.h * 0.24 - spec.clipMinY);
  const netLocalMaxY = Math.round(spec.y + spec.h * 0.92 - spec.clipMinY);
  const bodyLocalCenterX = Math.round(spec.anchorX - spec.clipMinX);
  for (let y = Math.max(0, netLocalMinY); y < Math.min(ch, netLocalMaxY); y++) {
    for (let x = 0; x < cw; x++) {
      // Protect core helmet/face/eyes center band (upper torso only)
      const inFaceZone =
        Math.abs(x - bodyLocalCenterX) < 34 &&
        y < Math.round(spec.y + spec.h * 0.52 - spec.clipMinY);
      if (inFaceZone) continue;
      const idx = y * cw + x;
      if (!keep[idx] || data[idx * 4 + 3] === 0) continue;
      const o = idx * 4;
      const mx = Math.max(data[o], data[o + 1], data[o + 2]);
      if (mx <= 14) {
        data[o + 3] = 0;
      }
    }
  }

  tctx.putImageData(img, 0, 0);

  // Align onto normalized canvas anchored to body center & feet baseline (zero jitter between idle/run/attack!)
  const destX = Math.round(outAnchorX - (spec.anchorX - spec.clipMinX));
  const destY = Math.round(outBottomY - (spec.baselineBottom - spec.clipMinY));
  ctx.drawImage(tmp, destX, destY);
  return c;
}

function extractSpoonbillSpriteBlackBg(
  sheet: HTMLImageElement,
  rect: SpriteRect,
  outW: number,
  outH: number
): HTMLCanvasElement {
  const pad = 4;
  const clipMinX = Math.max(0, rect.x - pad);
  const clipMinY = Math.max(0, rect.y - pad);
  const clipMaxX = Math.min(sheet.width, rect.x + rect.w + pad);
  const clipMaxY = Math.min(sheet.height, rect.y + rect.h + pad);
  return extractJonesSpriteBlackBg(
    sheet,
    {
      x: rect.x,
      y: rect.y,
      w: rect.w,
      h: rect.h,
      anchorX: rect.x + rect.w * 0.5,
      clipMinX,
      clipMaxX,
      clipMinY,
      clipMaxY,
      seedX: rect.x + rect.w * 0.5,
      seedY: rect.y + rect.h * 0.5,
      baselineBottom: rect.y + rect.h * 0.5 + outH * 0.36,
      preserveNeighborExclude: false,
    },
    outW,
    outH,
    outW * 0.5,
    outH * 0.86
  );
}

function extractJonesSpriteWhiteBg(
  sheet: HTMLImageElement,
  spec: JonesFrameSpec,
  outW: number,
  outH: number,
  outAnchorX: number,
  outBottomY: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const cw = Math.max(1, spec.clipMaxX - spec.clipMinX);
  const ch = Math.max(1, spec.clipMaxY - spec.clipMinY);
  const tmp = document.createElement('canvas');
  tmp.width = cw;
  tmp.height = ch;
  const tctx = tmp.getContext('2d');
  if (!tctx) return c;

  tctx.drawImage(sheet, spec.clipMinX, spec.clipMinY, cw, ch, 0, 0, cw, ch);
  const img = tctx.getImageData(0, 0, cw, ch);
  const data = img.data;
  const total = cw * ch;

  // Step 0: erase adjacent sprite overlap zones cleanly to pure white before flood-fill
  if (spec.clearSheetRects) {
    for (const r of spec.clearSheetRects) {
      const x0 = Math.max(0, r.x - spec.clipMinX);
      const x1 = Math.min(cw, r.x + r.w - spec.clipMinX);
      const y0 = Math.max(0, r.y - spec.clipMinY);
      const y1 = Math.min(ch, r.y + r.h - spec.clipMinY);
      for (let ly = y0; ly < y1; ly++) {
        for (let lx = x0; lx < x1; lx++) {
          const o = (ly * cw + lx) * 4;
          data[o] = 255;
          data[o + 1] = 255;
          data[o + 2] = 255;
          data[o + 3] = 255;
        }
      }
    }
  }

  // Step 1: border flood-fill outer white paper & JPEG chroma fringe (keeps thin dark net threads solid)
  const bg = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx: number): boolean => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const sat = maxC - minC;
    const lum = (r + g + b) / 3;
    return (lum >= 237 && sat <= 16) || (lum >= 242 && sat <= 24 && minC >= 220);
  };
  const pushBg = (x: number, y: number): void => {
    if (x < 0 || x >= cw || y < 0 || y >= ch) return;
    const idx = y * cw + x;
    if (bg[idx] || !isBgWhite(idx)) return;
    bg[idx] = 1;
    q[tail++] = idx;
  };

  for (let x = 0; x < cw; x++) {
    pushBg(x, 0);
    pushBg(x, ch - 1);
  }
  for (let y = 0; y < ch; y++) {
    pushBg(0, y);
    pushBg(cw - 1, y);
  }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % cw;
    const y = (idx - x) / cw;
    pushBg(x - 1, y);
    pushBg(x + 1, y);
    pushBg(x, y - 1);
    pushBg(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) data[i * 4 + 3] = 0;
  }

  // Step 2: isolate Jones body + full fishing net via 2px-bridge connectivity (zero neighbor debris)
  const keep = new Uint8Array(total);
  if (spec.preserveNeighborExclude) {
    const sx = Math.max(0, Math.min(cw - 1, Math.round(spec.seedX - spec.clipMinX)));
    const sy = Math.max(0, Math.min(ch - 1, Math.round(spec.seedY - spec.clipMinY)));
    const fq = new Int32Array(total);
    let fh = 0;
    let ft = 0;
    const pushFg = (idx: number): void => {
      if (keep[idx] || bg[idx]) return;
      keep[idx] = 1;
      fq[ft++] = idx;
    };
    for (let r = 0; r <= 18 && ft === 0; r++) {
      for (let dy = -r; dy <= r && ft === 0; dy++) {
        for (let dx = -r; dx <= r && ft === 0; dx++) {
          const nx = sx + dx;
          const ny = sy + dy;
          if (nx < 0 || nx >= cw || ny < 0 || ny >= ch) continue;
          const nIdx = ny * cw + nx;
          if (!bg[nIdx]) pushFg(nIdx);
        }
      }
    }
    while (fh < ft) {
      const idx = fq[fh++];
      const x = idx % cw;
      const y = (idx - x) / cw;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= ch) continue;
        for (let dx = -2; dx <= 2; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          if (nx < 0 || nx >= cw) continue;
          pushFg(ny * cw + nx);
        }
      }
    }
  } else {
    // Drop tiny detached specks (< 24px) while preserving all real foreground components
    const vis = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (bg[i] || vis[i]) continue;
      let qt = 0;
      let qh = 0;
      q[qt++] = i;
      vis[i] = 1;
      while (qh < qt) {
        const cur = q[qh++];
        const cx = cur % cw;
        const cy = (cur - cx) / cw;
        for (let dy = -2; dy <= 2; dy++) {
          const ny = cy + dy;
          if (ny < 0 || ny >= ch) continue;
          for (let dx = -2; dx <= 2; dx++) {
            const nx = cx + dx;
            if (nx < 0 || nx >= cw) continue;
            const ni = ny * cw + nx;
            if (!bg[ni] && !vis[ni]) {
              vis[ni] = 1;
              q[qt++] = ni;
            }
          }
        }
      }
      if (qt >= 24) {
        for (let k = 0; k < qt; k++) keep[q[k]] = 1;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    if (!keep[i]) data[i * 4 + 3] = 0;
  }

  // Step 3: clear enclosed neutral-white holes trapped inside fishing net mesh, between legs,
  // under perched bird legs (`y = 97..136`), and between trident prongs — strictly protecting
  // the perched Spoonbill's white feathers (`y < 97` on idle) and Jones's face/eyes/teeth!
  if (spec.w >= 145) {
    const faceCenterX = Math.round(spec.anchorX - spec.clipMinX);
    const faceEyesTopY = Math.round((spec.preserveNeighborExclude ? spec.y + 12 : 140) - spec.clipMinY);
    const faceEyesBotY = Math.round((spec.preserveNeighborExclude ? spec.y + 58 : 176) - spec.clipMinY);
    const birdBodyMaxY = Math.round(97 - spec.clipMinY);
    const isProtected = (x: number, y: number): boolean => {
      if (!spec.preserveNeighborExclude && y < birdBodyMaxY) return true;
      return Math.abs(x - faceCenterX) <= 32 && y >= faceEyesTopY && y <= faceEyesBotY;
    };

    const vis = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (!keep[i] || vis[i] || data[i * 4 + 3] === 0) continue;
      const sx0 = i % cw;
      const sy0 = (i - sx0) / cw;
      if (isProtected(sx0, sy0)) continue;
      const o = i * 4;
      const minC = Math.min(data[o], data[o + 1], data[o + 2]);
      const maxC = Math.max(data[o], data[o + 1], data[o + 2]);
      const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
      if (!(minC >= 232 && maxC - minC <= 18 && lum >= 236)) continue;
      let qh = 0;
      let qt = 0;
      let touchesProtected = false;
      q[qt++] = i;
      vis[i] = 1;
      while (qh < qt) {
        const cur = q[qh++];
        const cx = cur % cw;
        const cy = (cur - cx) / cw;
        if (isProtected(cx, cy)) touchesProtected = true;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= cw || ny < 0 || ny >= ch) continue;
          const ni = ny * cw + nx;
          if (!keep[ni] || vis[ni] || data[ni * 4 + 3] === 0) continue;
          const no = ni * 4;
          const nMin = Math.min(data[no], data[no + 1], data[no + 2]);
          const nMax = Math.max(data[no], data[no + 1], data[no + 2]);
          const nLum = (data[no] + data[no + 1] + data[no + 2]) / 3;
          if (nMin >= 226 && nMax - nMin <= 20 && nLum >= 231) {
            vis[ni] = 1;
            q[qt++] = ni;
          }
        }
      }
      if (!touchesProtected && qt >= 3) {
        for (let k = 0; k < qt; k++) {
          const idx = q[k];
          data[idx * 4 + 3] = 0;
          keep[idx] = 0;
        }
      }
    }
  }

  // Step 4: 2-pass white-background color un-premultiplication & edge decontamination
  // Preserves warm/cream feather colors while removing outer white/gray paper rim
  for (let pass = 0; pass < 2; pass++) {
    const mod: number[] = [];
    const alphaThresh = pass === 0 ? 0 : 40;
    const minNeutralLum = pass === 0 ? 140 : 204;
    const maxNeutralSat = pass === 0 ? 24 : 18;
    for (let y = 1; y < ch - 1; y++) {
      for (let x = 1; x < cw - 1; x++) {
        const idx = y * cw + x;
        const o = idx * 4;
        if (data[o + 3] === 0) continue;
        const nearBg =
          data[(idx - 1) * 4 + 3] <= alphaThresh ||
          data[(idx + 1) * 4 + 3] <= alphaThresh ||
          data[(idx - cw) * 4 + 3] <= alphaThresh ||
          data[(idx + cw) * 4 + 3] <= alphaThresh;
        if (!nearBg) continue;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const lum = (r + g + b) / 3;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if ((lum >= minNeutralLum && sat <= maxNeutralSat) || (pass === 0 && lum >= 232 && sat <= 42)) {
          mod.push(idx);
        }
      }
    }
    for (const idx of mod) {
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum >= 236 && sat <= 20) {
        data[o + 3] = 0;
        keep[idx] = 0;
      } else if (sat <= maxNeutralSat) {
        const aFrac = clamp((239 - lum) / 138, 0.08, 1);
        const newA = Math.round(data[o + 3] * aFrac);
        data[o] = clamp(Math.round((r - (1 - aFrac) * 255) / aFrac), 0, 255);
        data[o + 1] = clamp(Math.round((g - (1 - aFrac) * 255) / aFrac), 0, 255);
        data[o + 2] = clamp(Math.round((b - (1 - aFrac) * 255) / aFrac), 0, 255);
        data[o + 3] = newA;
      } else {
        const aFrac = clamp((252 - lum) / 36, 0.42, 1);
        data[o] = clamp(Math.round((r - (1 - aFrac) * 255) / aFrac), 0, 255);
        data[o + 1] = clamp(Math.round((g - (1 - aFrac) * 255) / aFrac), 0, 255);
        data[o + 2] = clamp(Math.round((b - (1 - aFrac) * 255) / aFrac), 0, 255);
        data[o + 3] = Math.round(data[o + 3] * aFrac);
      }
    }
  }

  tctx.putImageData(img, 0, 0);
  const destX = Math.round(outAnchorX - (spec.anchorX - spec.clipMinX));
  const destY = Math.round(outBottomY - (spec.baselineBottom - spec.clipMinY));
  ctx.drawImage(tmp, destX, destY);
  return c;
}

interface SpoonbillWhiteBgSpec {
  rect: SpriteRect;
  clipMinX?: number;
  clipMaxX?: number;
  clipMinY?: number;
  clipMaxY?: number;
  clearSheetRects?: SpriteRect[];
}

function extractSpoonbillSpriteWhiteBg(
  sheet: HTMLImageElement,
  entry: SpoonbillWhiteBgSpec,
  outW: number,
  outH: number
): HTMLCanvasElement {
  const pad = 8;
  const { rect } = entry;
  const clipMinX = Math.max(0, entry.clipMinX ?? rect.x - pad);
  const clipMinY = Math.max(0, entry.clipMinY ?? rect.y - pad);
  const clipMaxX = Math.min(sheet.width, entry.clipMaxX ?? rect.x + rect.w + pad);
  const clipMaxY = Math.min(sheet.height, entry.clipMaxY ?? rect.y + rect.h + pad);
  return extractJonesSpriteWhiteBg(
    sheet,
    {
      x: rect.x,
      y: rect.y,
      w: rect.w,
      h: rect.h,
      anchorX: rect.x + rect.w * 0.5,
      clipMinX,
      clipMaxX,
      clipMinY,
      clipMaxY,
      seedX: rect.x + rect.w * 0.5,
      seedY: rect.y + rect.h * 0.5,
      baselineBottom: rect.y + rect.h * 0.5 + outH * 0.36,
      preserveNeighborExclude: false,
      clearSheetRects: entry.clearSheetRects,
    },
    outW,
    outH,
    outW * 0.5,
    outH * 0.86
  );
}

function extractJonesAssetPack(sheet: HTMLImageElement, isWhiteBg = true): GameAssets['jones'] {
  // Normalized frame canvas so feet & torso stay perfectly locked across idle (with perched bird), run, and attack
  const OUT_W = 280;
  const OUT_H = 304;
  const OUT_ANCHOR_X = 140;
  const OUT_BOTTOM_Y = 292;

  const idleSpecs: JonesFrameSpec[] = [
    { x: 35, y: 35, w: 195, h: 281, anchorX: 126, clipMinX: 20, clipMaxX: 242, clipMinY: 18, clipMaxY: 328, seedX: 126, seedY: 190, baselineBottom: 316 },
    { x: 258, y: 58, w: 193, h: 258, anchorX: 348, clipMinX: 244, clipMaxX: 462, clipMinY: 40, clipMaxY: 328, seedX: 348, seedY: 195, baselineBottom: 316 },
    { x: 476, y: 67, w: 194, h: 249, anchorX: 567, clipMinX: 464, clipMaxX: 682, clipMinY: 48, clipMaxY: 328, seedX: 567, seedY: 198, baselineBottom: 316 },
    { x: 695, y: 50, w: 195, h: 266, anchorX: 788, clipMinX: 682, clipMaxX: 902, clipMinY: 32, clipMaxY: 328, seedX: 788, seedY: 192, baselineBottom: 316 },
    { x: 914, y: 37, w: 195, h: 279, anchorX: 1006, clipMinX: 902, clipMaxX: 1126, clipMinY: 20, clipMaxY: 328, seedX: 1006, seedY: 190, baselineBottom: 316 },
  ];

  const runSpecs: JonesFrameSpec[] = [
    {
      x: 33, y: 377, w: 228, h: 191, anchorX: 130,
      clipMinX: 10, clipMaxX: 276, clipMinY: 362, clipMaxY: 578,
      seedX: 130, seedY: 468, baselineBottom: 568, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 236, y: 455, w: 42, h: 124 }],
    },
    {
      x: 242, y: 378, w: 243, h: 189, anchorX: 358,
      clipMinX: 230, clipMaxX: 498, clipMinY: 362, clipMaxY: 578,
      seedX: 358, seedY: 468, baselineBottom: 568, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 228, y: 362, w: 48, h: 94 }, { x: 448, y: 457, w: 52, h: 122 }],
    },
    {
      x: 454, y: 377, w: 243, h: 189, anchorX: 572,
      clipMinX: 444, clipMaxX: 712, clipMinY: 362, clipMaxY: 578,
      seedX: 572, seedY: 468, baselineBottom: 568, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 442, y: 362, w: 52, h: 96 }, { x: 678, y: 454, w: 38, h: 124 }],
    },
    {
      x: 685, y: 377, w: 234, h: 191, anchorX: 799,
      clipMinX: 674, clipMaxX: 934, clipMinY: 362, clipMaxY: 578,
      seedX: 799, seedY: 468, baselineBottom: 568, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 672, y: 362, w: 42, h: 94 }, { x: 890, y: 454, w: 48, h: 124 }],
    },
    {
      x: 897, y: 376, w: 241, h: 192, anchorX: 1013,
      clipMinX: 886, clipMaxX: 1148, clipMinY: 362, clipMaxY: 578,
      seedX: 1013, seedY: 468, baselineBottom: 568, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 884, y: 362, w: 52, h: 94 }],
    },
  ];

  const attackSpecs: JonesFrameSpec[] = [
    {
      x: 16, y: 634, w: 238, h: 192, anchorX: 115,
      clipMinX: 2, clipMaxX: 266, clipMinY: 622, clipMaxY: 836,
      seedX: 115, seedY: 726, baselineBottom: 825, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 240, y: 714, w: 30, h: 124 }],
    },
    {
      x: 250, y: 638, w: 229, h: 187, anchorX: 324,
      clipMinX: 230, clipMaxX: 490, clipMinY: 622, clipMaxY: 836,
      seedX: 324, seedY: 726, baselineBottom: 825, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 228, y: 622, w: 34, h: 94 }, { x: 452, y: 716, w: 40, h: 122 }],
    },
    {
      x: 459, y: 640, w: 252, h: 185, anchorX: 534,
      clipMinX: 446, clipMaxX: 716, clipMinY: 622, clipMaxY: 836,
      seedX: 534, seedY: 726, baselineBottom: 825, preserveNeighborExclude: true,
      clearSheetRects: [{ x: 444, y: 622, w: 44, h: 94 }, { x: 696, y: 620, w: 26, h: 96 }],
    },
  ];

  const spoonbillSpecs: SpoonbillWhiteBgSpec[] = [
    {
      rect: { x: 698, y: 620, w: 136, h: 136 }, // wing flap up (masks attack2 trident tip on bottom-left)
      clipMinX: 692, clipMaxX: 842, clipMinY: 614, clipMaxY: 762,
      clearSheetRects: [{ x: 690, y: 716, w: 26, h: 48 }],
    },
    { rect: { x: 853, y: 674, w: 127, h: 72 } },  // wing glide down
    { rect: { x: 996, y: 681, w: 119, h: 81 } },  // diving peck attack
  ];

  if (isWhiteBg) {
    return {
      idle: idleSpecs.map((s) => extractJonesSpriteWhiteBg(sheet, s, OUT_W, OUT_H, OUT_ANCHOR_X, OUT_BOTTOM_Y)),
      run: runSpecs.map((s) => extractJonesSpriteWhiteBg(sheet, s, OUT_W, OUT_H, OUT_ANCHOR_X, OUT_BOTTOM_Y)),
      attack: attackSpecs.map((s) => extractJonesSpriteWhiteBg(sheet, s, OUT_W, OUT_H, OUT_ANCHOR_X, OUT_BOTTOM_Y)),
      spoonbill: spoonbillSpecs.map((s) => extractSpoonbillSpriteWhiteBg(sheet, s, 152, 146)),
    };
  }

  return {
    idle: idleSpecs.map((s) => extractJonesSpriteBlackBg(sheet, s, OUT_W, OUT_H, OUT_ANCHOR_X, OUT_BOTTOM_Y)),
    run: runSpecs.map((s) => extractJonesSpriteBlackBg(sheet, s, OUT_W, OUT_H, OUT_ANCHOR_X, OUT_BOTTOM_Y)),
    attack: attackSpecs.map((s) => extractJonesSpriteBlackBg(sheet, s, OUT_W, OUT_H, OUT_ANCHOR_X, OUT_BOTTOM_Y)),
    spoonbill: spoonbillSpecs.map((s) => extractSpoonbillSpriteBlackBg(sheet, s.rect, 152, 146)),
  };
}

function drawProceduralJonesFrame(isAttack: boolean, step: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 280;
  c.height = 304;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#14171c';
  const bob = step % 2 === 0 ? 0 : 6;
  // Legs
  ctx.fillStyle = '#6d7f91';
  ctx.fillRect(108, 224 + bob, 22, 62 - bob);
  ctx.strokeRect(108, 224 + bob, 22, 62 - bob);
  ctx.fillRect(150, 224 + bob, 22, 62 - bob);
  ctx.strokeRect(150, 224 + bob, 22, 62 - bob);
  // Gold skirt armor
  ctx.fillStyle = '#d19b32';
  ctx.beginPath();
  ctx.roundRect(96, 188 + bob, 88, 42, 10);
  ctx.fill();
  ctx.stroke();
  // Slate chest armor
  ctx.fillStyle = '#5e7386';
  ctx.beginPath();
  ctx.roundRect(98, 126 + bob, 84, 68, 16);
  ctx.fill();
  ctx.stroke();
  // Shark fin helmet head
  ctx.fillStyle = '#5b6f81';
  ctx.beginPath();
  ctx.arc(140, 104 + bob, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Eyes
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(130, 100 + bob, 6, 0, Math.PI * 2);
  ctx.arc(150, 100 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(131, 100 + bob, 2.5, 0, Math.PI * 2);
  ctx.arc(151, 100 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Trident
  ctx.strokeStyle = '#6b4238';
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (isAttack) {
    ctx.moveTo(64, 184 + bob);
    ctx.lineTo(246, 184 + bob);
  } else {
    ctx.moveTo(86, 226 + bob);
    ctx.lineTo(222, 118 + bob);
  }
  ctx.stroke();
  ctx.restore();
  return c;
}

function drawProceduralSpoonbillFrame(frameIdx: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 152;
  c.height = 146;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.save();
  ctx.fillStyle = '#efe9dc';
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 3;
  const wingLift = frameIdx === 0 ? -24 : frameIdx === 1 ? 8 : 2;
  // Body
  ctx.beginPath();
  ctx.ellipse(76, 78, 30, 16, frameIdx === 2 ? 0.35 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Wing
  ctx.beginPath();
  ctx.moveTo(62, 74);
  ctx.quadraticCurveTo(80, 48 + wingLift, 104, 62 + wingLift);
  ctx.lineTo(84, 80);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spoon beak
  ctx.fillStyle = '#27272a';
  ctx.beginPath();
  ctx.moveTo(100, 74);
  ctx.lineTo(132, frameIdx === 2 ? 104 : 78);
  ctx.lineTo(98, 82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  return c;
}

function extractBlackBgCell(
  sheet: HTMLImageElement,
  clipX: number,
  clipY: number,
  clipW: number,
  clipH: number,
  outW: number,
  outH: number,
  alignMode: 'bottom' | 'center',
  darkThreshold = 34,
  dropWatermarkCorner = false,
  options?: {
    clearInteriorBlack?: boolean;
    unpremultiplyBlackGlow?: boolean;
    dropTinySpecks?: boolean;
  }
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const tmp = document.createElement('canvas');
  tmp.width = clipW;
  tmp.height = clipH;
  const tctx = tmp.getContext('2d');
  if (!tctx) return c;

  tctx.drawImage(sheet, clipX, clipY, clipW, clipH, 0, 0, clipW, clipH);
  const img = tctx.getImageData(0, 0, clipW, clipH);
  const data = img.data;
  const total = clipW * clipH;

  // Mask off full bottom-right Gemini sparkle watermark (116x116) if present
  if (dropWatermarkCorner) {
    const wmX = Math.max(0, clipW - 116);
    const wmY = Math.max(0, clipH - 116);
    for (let y = wmY; y < clipH; y++) {
      for (let x = wmX; x < clipW; x++) {
        const o = (y * clipW + x) * 4;
        data[o] = 0;
        data[o + 1] = 0;
        data[o + 2] = 0;
      }
    }
  }

  // Border flood-fill black/dark neutral background (preserves interior ink outlines & red/cyan eyes!)
  const bg = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const isBg = (idx: number): boolean => {
    const o = idx * 4;
    const mx = Math.max(data[o], data[o + 1], data[o + 2]);
    const sat = mx - Math.min(data[o], data[o + 1], data[o + 2]);
    return mx <= darkThreshold && sat <= 20;
  };
  const pushBg = (x: number, y: number): void => {
    if (x < 0 || x >= clipW || y < 0 || y >= clipH) return;
    const idx = y * clipW + x;
    if (bg[idx] || !isBg(idx)) return;
    bg[idx] = 1;
    q[tail++] = idx;
  };
  for (let x = 0; x < clipW; x++) {
    pushBg(x, 0);
    pushBg(x, clipH - 1);
  }
  for (let y = 0; y < clipH; y++) {
    pushBg(0, y);
    pushBg(clipW - 1, y);
  }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % clipW;
    const y = (idx - x) / clipW;
    pushBg(x - 1, y);
    pushBg(x + 1, y);
    pushBg(x, y - 1);
    pushBg(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) data[i * 4 + 3] = 0;
  }

  // Optional: remove enclosed pure-black background pockets (>= 18px, maxRGB <= 10)
  // e.g. gaps trapped between snowy Christmas tree branches or bent monster limbs
  if (options?.clearInteriorBlack) {
    const vis = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (bg[i] || vis[i] || data[i * 4 + 3] === 0) continue;
      const o = i * 4;
      if (Math.max(data[o], data[o + 1], data[o + 2]) > 10) continue;
      let qh = 0;
      let qt = 0;
      q[qt++] = i;
      vis[i] = 1;
      while (qh < qt) {
        const cur = q[qh++];
        const cx = cur % clipW;
        const cy = (cur - cx) / clipW;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= clipW || ny < 0 || ny >= clipH) continue;
          const ni = ny * clipW + nx;
          if (bg[ni] || vis[ni] || data[ni * 4 + 3] === 0) continue;
          const no = ni * 4;
          if (Math.max(data[no], data[no + 1], data[no + 2]) <= 10) {
            vis[ni] = 1;
            q[qt++] = ni;
          }
        }
      }
      if (qt >= 18) {
        for (let k = 0; k < qt; k++) {
          bg[q[k]] = 1;
          data[q[k] * 4 + 3] = 0;
        }
      }
    }
  }

  // Optional: convert black-mixed warm golden glow halo (hatGlow!) into pure translucent gold (zero muddy black smudge)
  if (options?.unpremultiplyBlackGlow) {
    for (let i = 0; i < total; i++) {
      const o = i * 4;
      if (data[o + 3] === 0) continue;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const mx = Math.max(r, g, b);
      // Warm glow rays fading toward black: un-premultiply onto transparent alpha!
      if (mx < 220 && r >= g * 0.9 && g >= b * 1.15 && mx - b > 14) {
        const a = clamp((mx - 16) / 185, 0, 1);
        data[o + 3] = Math.round(a * 255);
        if (a > 0.04) {
          data[o] = Math.min(255, Math.round(r / Math.max(0.28, a)));
          data[o + 1] = Math.min(255, Math.round(g / Math.max(0.28, a)));
          data[o + 2] = Math.min(255, Math.round(b / Math.max(0.28, a)));
        }
      }
    }
  }

  // 2-pass outer dark-halo decontamination (removes fuzzy dark compression rim on snow/hat/Boss edges!)
  for (let pass = 0; pass < 2; pass++) {
    const toFade: number[] = [];
    for (let y = 1; y < clipH - 1; y++) {
      for (let x = 1; x < clipW - 1; x++) {
        const idx = y * clipW + x;
        const o = idx * 4;
        if (bg[idx] || data[o + 3] === 0) continue;
        const mx = Math.max(data[o], data[o + 1], data[o + 2]);
        const sat = mx - Math.min(data[o], data[o + 1], data[o + 2]);
        if (mx <= (pass === 0 ? 50 : 34) && sat <= 20) {
          const edge =
            bg[idx - 1] ||
            bg[idx + 1] ||
            bg[idx - clipW] ||
            bg[idx + clipW] ||
            data[(idx - 1) * 4 + 3] === 0 ||
            data[(idx + 1) * 4 + 3] === 0 ||
            data[(idx - clipW) * 4 + 3] === 0 ||
            data[(idx + clipW) * 4 + 3] === 0;
          if (edge) toFade.push(idx);
        }
      }
    }
    for (const idx of toFade) {
      const o = idx * 4;
      const mx = Math.max(data[o], data[o + 1], data[o + 2]);
      if (mx <= 22) {
        data[o + 3] = 0;
        bg[idx] = 1;
      } else {
        data[o + 3] = Math.round(((mx - 22) / 28) * 235);
      }
    }
  }

  // Optional: strip tiny detached floating specks (< 24px)
  if (options?.dropTinySpecks) {
    const vis = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (vis[i] || data[i * 4 + 3] === 0) continue;
      let qh = 0;
      let qt = 0;
      q[qt++] = i;
      vis[i] = 1;
      while (qh < qt) {
        const cur = q[qh++];
        const cx = cur % clipW;
        const cy = (cur - cx) / clipW;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= clipW || ny < 0 || ny >= clipH) continue;
          const ni = ny * clipW + nx;
          if (!vis[ni] && data[ni * 4 + 3] > 0) {
            vis[ni] = 1;
            q[qt++] = ni;
          }
        }
      }
      if (qt < 24) {
        for (let k = 0; k < qt; k++) data[q[k] * 4 + 3] = 0;
      }
    }
  }

  let minX = clipW;
  let maxX = 0;
  let minY = clipH;
  let maxY = 0;
  for (let y = 0; y < clipH; y++) {
    for (let x = 0; x < clipW; x++) {
      const idx = y * clipW + x;
      if (data[idx * 4 + 3] <= 18) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  tctx.putImageData(img, 0, 0);
  if (maxX >= minX && maxY >= minY) {
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const padX = alignMode === 'center' ? 2 : 4;
    const padY = alignMode === 'center' ? 2 : 12;
    const availW = Math.max(1, outW - padX * 2);
    const availH = Math.max(1, outH - padY - (alignMode === 'center' ? padY : 4));
    const scale = Math.min(1, availW / bw, availH / bh);
    const dw = Math.round(bw * scale);
    const dh = Math.round(bh * scale);
    const dx = Math.round((outW - dw) * 0.5);
    const dy = alignMode === 'center' ? Math.round((outH - dh) * 0.5) : outH - padY - dh;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tmp, minX, minY, bw, bh, dx, dy, dw, dh);
  }
  return c;
}

/**
 * Extracts a sprite cell on pure/near-white background using edge flood-fill,
 * enclosed pure-white pocket cleanup, 2-pass anti-fringe RGB decontamination,
 * and floating-speck/neighbor-sliver cleanup so zero white halos or pockets remain.
 */
function extractWhiteBgCell(
  sheet: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  outW: number,
  outH: number,
  alignMode: 'bottom' | 'center' = 'bottom',
  marginPx = 12,
  dropTinyNeighborSlivers = false,
  clearInteriorWhite = false
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext('2d');
  if (!ctx || sw <= 0 || sh <= 0) return c;

  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext('2d');
  if (!tctx) return c;
  tctx.drawImage(sheet, sx, sy, sw, sh, 0, 0, sw, sh);

  const im = tctx.getImageData(0, 0, sw, sh);
  const data = im.data;
  const total = sw * sh;
  const bg = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx: number): boolean => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const lum = (r + g + b) / 3;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    return lum >= 224 && sat <= 26;
  };
  const push = (x: number, y: number): void => {
    if (x < 0 || x >= sw || y < 0 || y >= sh) return;
    const idx = y * sw + x;
    if (bg[idx] || !isBgWhite(idx)) return;
    bg[idx] = 1;
    q[tail++] = idx;
  };

  for (let x = 0; x < sw; x++) {
    push(x, 0);
    push(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    push(0, y);
    push(sw - 1, y);
  }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % sw;
    const y = (idx - x) / sw;
    push(x - 1, y);
    push(x + 1, y);
    push(x, y - 1);
    push(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) data[i * 4 + 3] = 0;
  }

  // Enclosed pure-white background pocket cleanup (clears white triangles trapped between legs, arms, puddles, blades)
  // Uses strict neutral-paper whiteness so glowing cyan eyes, metallic blue-gray blades & warm teeth stay intact!
  if (clearInteriorWhite) {
    const vis = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (bg[i] || vis[i] || data[i * 4 + 3] === 0) continue;
      const o = i * 4;
      const min = Math.min(data[o], data[o + 1], data[o + 2]);
      const max = Math.max(data[o], data[o + 1], data[o + 2]);
      const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
      if (!(min >= 238 && max - min <= 12 && lum >= 242)) continue;
      let qh = 0;
      let qt = 0;
      q[qt++] = i;
      vis[i] = 1;
      while (qh < qt) {
        const cur = q[qh++];
        const cx = cur % sw;
        const cy = (cur - cx) / sw;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= sw || ny < 0 || ny >= sh) continue;
          const ni = ny * sw + nx;
          if (bg[ni] || vis[ni] || data[ni * 4 + 3] === 0) continue;
          const no = ni * 4;
          const nMin = Math.min(data[no], data[no + 1], data[no + 2]);
          const nMax = Math.max(data[no], data[no + 1], data[no + 2]);
          const nLum = (data[no] + data[no + 1] + data[no + 2]) / 3;
          if (nMin >= 234 && nMax - nMin <= 14 && nLum >= 238) {
            vis[ni] = 1;
            q[qt++] = ni;
          }
        }
      }
      if (qt >= 18) {
        for (let k = 0; k < qt; k++) {
          bg[q[k]] = 1;
          data[q[k] * 4 + 3] = 0;
        }
      }
    }
  }

  // Optional neighbor-sliver & floating-speck cleanup
  if (dropTinyNeighborSlivers) {
    const comp = new Int32Array(total);
    let cid = 0;
    const sizes: number[] = [0];
    const touchEdge: boolean[] = [false];
    for (let i = 0; i < total; i++) {
      if (data[i * 4 + 3] === 0 || comp[i]) continue;
      cid++;
      let sz = 0;
      let edge = false;
      let qh = 0;
      let qt = 0;
      q[qt++] = i;
      comp[i] = cid;
      while (qh < qt) {
        const cur = q[qh++];
        sz++;
        const cx = cur % sw;
        const cy = (cur - cx) / sw;
        if (cx <= 2 || cx >= sw - 3) edge = true;
        const nbrs = [
          cx > 0 ? cur - 1 : -1,
          cx < sw - 1 ? cur + 1 : -1,
          cy > 0 ? cur - sw : -1,
          cy < sh - 1 ? cur + sw : -1,
        ];
        for (const n of nbrs) {
          if (n >= 0 && !comp[n] && data[n * 4 + 3] > 0) {
            comp[n] = cid;
            q[qt++] = n;
          }
        }
      }
      sizes[cid] = sz;
      touchEdge[cid] = edge;
    }
    let bestCid = 0;
    let bestSz = 0;
    for (let k = 1; k <= cid; k++) {
      if (sizes[k] > bestSz) {
        bestSz = sizes[k];
        bestCid = k;
      }
    }
    for (let i = 0; i < total; i++) {
      const k = comp[i];
      if (k > 0 && k !== bestCid && (sizes[k] < 64 || (touchEdge[k] && sizes[k] < bestSz * 0.18))) {
        data[i * 4 + 3] = 0;
        bg[i] = 1;
      }
    }
  }

  // 2-pass anti-fringe decontamination: strips bright white cutout rims AND darkens halo RGB cleanly
  for (let pass = 0; pass < 2; pass++) {
    const edgeIdx: number[] = [];
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        const idx = y * sw + x;
        const o = idx * 4;
        if (data[o + 3] === 0) continue;
        const nearBg =
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - sw) * 4 + 3] === 0 ||
          data[(idx + sw) * 4 + 3] === 0;
        if (nearBg) {
          const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
          const sat = Math.max(data[o], data[o + 1], data[o + 2]) - Math.min(data[o], data[o + 1], data[o + 2]);
          if (lum > (pass === 0 ? 182 : 196) && sat < 36) {
            edgeIdx.push(idx);
          }
        }
      }
    }
    for (const idx of edgeIdx) {
      const o = idx * 4;
      const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
      if (lum >= 224) {
        data[o + 3] = 0;
      } else {
        const factor = clamp((224 - lum) / 44, 0.08, 1);
        data[o + 3] = Math.round(data[o + 3] * factor);
        // Darken residual white bleed so outline reads crisp ink instead of pale gray halo
        data[o] = Math.round(data[o] * 0.72);
        data[o + 1] = Math.round(data[o + 1] * 0.72);
        data[o + 2] = Math.round(data[o + 2] * 0.72);
      }
    }
  }

  tctx.putImageData(im, 0, 0);

  let minX = sw;
  let maxX = 0;
  let minY = sh;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return c;

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const availW = outW - marginPx * 2;
  const availH = outH - marginPx * 2;
  const scale = Math.min(availW / bw, availH / bh);
  const dw = bw * scale;
  const dh = bh * scale;
  const dx = (outW - dw) * 0.5;
  const dy = alignMode === 'center' ? (outH - dh) * 0.5 : outH - marginPx - dh;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tmp, minX, minY, bw, bh, dx, dy, dw, dh);
  return c;
}

function extractLv3MinionPack(sheet: HTMLImageElement, isWhiteBg = true): GameAssets['lv3Minion'] {
  const cols = 5;
  const rows = 2;
  const cellW = Math.floor(sheet.width / cols);
  const cellH = Math.floor(sheet.height / rows);
  const OUT_W = 280;
  const OUT_H = 228;

  const extractRow = (row: number): HTMLCanvasElement[] => {
    const out: HTMLCanvasElement[] = [];
    for (let col = 0; col < cols; col++) {
      const clipX = col * cellW;
      const clipY = row * cellH;
      if (isWhiteBg) {
        out.push(extractWhiteBgCell(sheet, clipX, clipY, cellW, cellH, OUT_W, OUT_H, 'bottom', 16, true, true));
      } else {
        const clipH = row === 1 && col === 4 ? Math.min(cellH, 656 - clipY) : cellH;
        out.push(
          extractBlackBgCell(sheet, clipX, clipY, cellW, clipH, OUT_W, OUT_H, 'bottom', 34, row === 1 && col === 4, {
            clearInteriorBlack: true,
            dropTinySpecks: true,
          })
        );
      }
    }
    return out;
  };

  return {
    emerge: extractRow(0),
    action: extractRow(1),
  };
}

function extractLv3RunRow(sheet: HTMLImageElement, row: 0 | 1): HTMLCanvasElement[] {
  const splits = [0, 238, 456, 671, 889, 1108, sheet.width];
  const y0 = row === 0 ? 56 : 412;
  const y1 = row === 0 ? 386 : 736;
  const OUT_W = 276;
  const OUT_H = 204;
  const out: HTMLCanvasElement[] = [];
  for (let c = 0; c < 6; c++) {
    const x0 = splits[c];
    const x1 = splits[c + 1];
    out.push(extractWhiteBgCell(sheet, x0, y0, x1 - x0, y1 - y0, OUT_W, OUT_H, 'bottom', 12, true, true));
  }
  return out;
}

function extractLv3BossPack(
  sheet: HTMLImageElement,
  isWhiteBg: boolean,
  runFrames: HTMLCanvasElement[],
  readyFrame?: HTMLCanvasElement
): GameAssets['lv3BossP1'] {
  const OUT_W = 276;
  const OUT_H = 204;
  const colSplits = isWhiteBg ? [0, 239, 525, 800, 1045, sheet.width] : null;
  const rowBounds = isWhiteBg
    ? [
        [8, 192],
        [196, 378],
        [380, 574],
        [576, sheet.height - 2],
      ]
    : null;
  const cellW = Math.floor(sheet.width / 5);
  const cellH = Math.floor(sheet.height / 4);

  const extractRow = (row: number, centerIndices: number[] = []): HTMLCanvasElement[] => {
    const out: HTMLCanvasElement[] = [];
    for (let col = 0; col < 5; col++) {
      const alignMode = centerIndices.includes(col) ? 'center' : 'bottom';
      if (isWhiteBg && colSplits && rowBounds) {
        const sx = colSplits[col];
        const sw = colSplits[col + 1] - sx;
        const sy = rowBounds[row][0];
        const sh = rowBounds[row][1] - sy;
        out.push(extractWhiteBgCell(sheet, sx, sy, sw, sh, OUT_W, OUT_H, alignMode, 12, true, true));
      } else {
        out.push(
          extractBlackBgCell(
            sheet,
            col * cellW,
            row * cellH,
            cellW,
            cellH,
            OUT_W,
            OUT_H,
            alignMode,
            34,
            row === 3 && col === 4,
            { clearInteriorBlack: true, dropTinySpecks: true }
          )
        );
      }
    }
    return out;
  };

  const disarm = extractRow(3);
  return {
    pain: extractRow(0),
    slash: extractRow(1),
    // Somersault mid-air upside-down frames (cols 2 & 3) center cleanly around mass!
    jump: extractRow(2, [2, 3]),
    disarm,
    run: runFrames.length > 0 ? runFrames : [disarm[4]],
    ready: readyFrame ?? disarm[4],
  };
}

function extractXmasPack(
  xmasSheet: HTMLImageElement | null,
  giftSheetWhite: HTMLImageElement | null,
  singleTreeBlack: HTMLImageElement | null,
  singleHatBlack: HTMLImageElement | null
): GameAssets['xmas'] {
  const treeOpts = { clearInteriorBlack: true, dropTinySpecks: false };
  const treeIdle = xmasSheet
    ? extractBlackBgCell(xmasSheet, 180, 12, 320, 355, 290, 360, 'bottom', 30, false, treeOpts)
    : singleTreeBlack
      ? extractBlackBgCell(singleTreeBlack, 0, 0, singleTreeBlack.width, singleTreeBlack.height, 290, 360, 'bottom', 30, true, treeOpts)
      : drawProceduralXmasTree('idle');

  const treeKick = xmasSheet
    ? extractBlackBgCell(xmasSheet, 500, 12, 340, 355, 290, 360, 'bottom', 30, false, treeOpts)
    : singleTreeBlack
      ? treeIdle
      : drawProceduralXmasTree('kick');

  const treeEmpty = xmasSheet
    ? extractBlackBgCell(xmasSheet, 845, 12, 330, 355, 290, 360, 'bottom', 30, false, treeOpts)
    : singleTreeBlack
      ? treeIdle
      : drawProceduralXmasTree('empty');

  const giftFrames: HTMLCanvasElement[] = [];
  if (giftSheetWhite) {
    // Ultra-clean 4-frame white-bg gift opening sheet (image_0aa23e5c.png) — keep Santa hat white fur intact!
    const boxes: Array<[number, number]> = [
      [40, 330],
      [332, 656],
      [656, 1000],
      [1000, 1320],
    ];
    for (const [x0, x1] of boxes) {
      giftFrames.push(extractWhiteBgCell(giftSheetWhite, x0, 110, x1 - x0, 520, 180, 210, 'bottom', 12, false, false));
    }
  } else if (xmasSheet) {
    const boxes: Array<[number, number]> = [
      [215, 445],
      [450, 668],
      [672, 910],
      [915, 1135],
    ];
    for (const [x0, x1] of boxes) {
      giftFrames.push(extractBlackBgCell(xmasSheet, x0, 366, x1 - x0, 194, 180, 210, 'bottom', 30, false, treeOpts));
    }
  } else {
    for (let i = 0; i < 4; i++) giftFrames.push(drawProceduralGiftFrame(i));
  }

  const hatIdle = xmasSheet
    ? extractBlackBgCell(xmasSheet, 225, 560, 250, 194, 160, 126, 'center', 30, false, { dropTinySpecks: true })
    : singleHatBlack
      ? extractBlackBgCell(singleHatBlack, 0, 0, singleHatBlack.width, singleHatBlack.height, 160, 126, 'center', 30, true, { dropTinySpecks: true })
      : drawProceduralSantaHat(false);

  const hatBounce = xmasSheet
    ? extractBlackBgCell(xmasSheet, 535, 560, 275, 194, 160, 126, 'center', 30, false, { dropTinySpecks: true })
    : hatIdle;

  const hatGlow = xmasSheet
    ? extractBlackBgCell(xmasSheet, 845, 558, 365, 196, 192, 148, 'center', 24, false, {
        unpremultiplyBlackGlow: true,
        dropTinySpecks: false,
      })
    : singleHatBlack
      ? hatIdle
      : drawProceduralSantaHat(true);

  return { treeIdle, treeKick, treeEmpty, giftFrames, hatIdle, hatBounce, hatGlow };
}

function drawProceduralXmasTree(mode: 'idle' | 'kick' | 'empty'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 300;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.save();
  if (mode === 'kick') ctx.rotate(0.08);
  ctx.fillStyle = '#4a321f';
  ctx.fillRect(108, 240, 24, 38);
  ctx.fillStyle = '#1f5a38';
  ctx.beginPath();
  ctx.moveTo(120, 32);
  ctx.lineTo(42, 248);
  ctx.lineTo(198, 248);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(120, 28, 12, 0, Math.PI * 2);
  ctx.fill();
  if (mode === 'idle') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(72, 244, 34, 30);
    ctx.fillRect(138, 248, 32, 26);
  }
  ctx.restore();
  return c;
}

function drawProceduralGiftFrame(idx: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 140;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(36, 76, 68, 56);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(65, 76, 10, 56);
  if (idx < 3) {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(30, 56 - idx * 14, 80, 22);
  }
  return c;
}

function drawProceduralSantaHat(glow: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 140;
  c.height = 110;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  if (glow) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.beginPath();
    ctx.arc(70, 56, 50, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(28, 72);
  ctx.quadraticCurveTo(60, 14, 112, 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(24, 68, 92, 18);
  ctx.beginPath();
  ctx.arc(24, 74, 12, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function extractBlackBgPortrait(img: HTMLImageElement): HTMLCanvasElement {
  return extractBlackBgCell(img, 0, 0, img.width, img.height, 840, 860, 'center', 24, true);
}

function extractWhiteBgDagger(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.width;
  const h = img.height;
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext('2d');
  if (!tctx) return tmp;
  tctx.drawImage(img, 0, 0);
  const im = tctx.getImageData(0, 0, w, h);
  const data = im.data;
  const total = w * h;

  const bg = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const isWhite = (idx: number): boolean => {
    const o = idx * 4;
    const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
    const sat = Math.max(data[o], data[o + 1], data[o + 2]) - Math.min(data[o], data[o + 1], data[o + 2]);
    return lum >= 224 && sat <= 24;
  };
  const push = (x: number, y: number): void => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (bg[idx] || !isWhite(idx)) return;
    bg[idx] = 1;
    q[tail++] = idx;
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (head < tail) {
    const idx = q[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    push(x - 1, y);
    push(x + 1, y);
    push(x, y - 1);
    push(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (bg[i]) data[i * 4 + 3] = 0;
  }

  // 2-pass anti-fringe cleanup on Steel Dagger edges
  for (let pass = 0; pass < 2; pass++) {
    const fade: number[] = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const o = idx * 4;
        if (data[o + 3] === 0) continue;
        const nearBg =
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - w) * 4 + 3] === 0 ||
          data[(idx + w) * 4 + 3] === 0;
        if (!nearBg) continue;
        const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
        const sat = Math.max(data[o], data[o + 1], data[o + 2]) - Math.min(data[o], data[o + 1], data[o + 2]);
        if (lum > 186 && sat < 34) fade.push(idx);
      }
    }
    for (const idx of fade) {
      const o = idx * 4;
      const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
      if (lum >= 224) {
        data[o + 3] = 0;
      } else {
        data[o + 3] = Math.round(data[o + 3] * clamp((224 - lum) / 40, 0.1, 1));
        data[o] = Math.round(data[o] * 0.72);
        data[o + 1] = Math.round(data[o + 1] * 0.72);
        data[o + 2] = Math.round(data[o + 2] * 0.72);
      }
    }
  }

  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (data[idx * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  tctx.putImageData(im, 0, 0);

  // Crop tightly & scale down to a crisp upright dagger sprite (pommel bottom, tip top)
  const cw = Math.max(1, maxX - minX + 1);
  const ch = Math.max(1, maxY - minY + 1);
  const out = document.createElement('canvas');
  out.width = 96;
  out.height = 240;
  const octx = out.getContext('2d');
  if (octx) {
    const scale = Math.min(82 / cw, 226 / ch);
    const dw = cw * scale;
    const dh = ch * scale;
    octx.drawImage(tmp, minX, minY, cw, ch, (out.width - dw) * 0.5, (out.height - dh) * 0.5, dw, dh);
  }
  return out;
}

function drawProceduralLv3MinionFrame(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 280;
  c.height = 228;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#5c7238';
  ctx.strokeStyle = '#141711';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(140, 146, 68, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e07a5f';
  ctx.beginPath();
  ctx.ellipse(126, 168, 44, 24, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(98, 126, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(95, 126, 4.5, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function drawProceduralLv3BossFrame(isPhase2: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 276;
  c.height = 204;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#6f8f5a';
  ctx.strokeStyle = '#111610';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(100, 56, 76, 86, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5c4d3c';
  ctx.fillRect(108, 140, 24, 52);
  ctx.fillRect(144, 140, 24, 52);
  ctx.fillStyle = isPhase2 ? '#ef4444' : '#e2f1f8';
  ctx.beginPath();
  ctx.arc(154, 78, 9, 0, Math.PI * 2);
  ctx.fill();
  if (isPhase2) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(116, 70);
    ctx.lineTo(132, 102);
    ctx.stroke();
  }
  return c;
}

function drawProceduralSteelDagger(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 240;
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(48, 14);
  ctx.lineTo(66, 152);
  ctx.lineTo(30, 152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.fillRect(18, 152, 60, 14);
  ctx.strokeRect(18, 152, 60, 14);
  ctx.fillStyle = '#3f3026';
  ctx.fillRect(40, 166, 16, 56);
  ctx.strokeRect(40, 166, 16, 56);
  return c;
}

export function createFallbackGameAssets(): GameAssets {
  const sky = createFallbackSkyAssets();
  const rexFrames = createFallbackRexFrames();
  const panorama = createFallbackPanorama(null, null);
  const lv2Panorama = createLevel2Panorama(null, null, null);
  const lv3MainPanorama = createLevel3MainPanorama(null, null, null);
  const lv3BranchPanorama = createLevel3BranchPanorama(null);
  const palmLeft = drawProceduralPalm(321, 412, true);
  const palmRight = drawProceduralPalm(254, 367, false);
  const palmLeftParts = splitPalmParts(palmLeft);
  const palmRightParts = splitPalmParts(palmRight);
  const bushCluster = drawProceduralBushCluster();
  const stoneGate = drawProceduralStoneGate();
  return {
    panorama,
    lv2Panorama,
    lv3MainPanorama,
    lv3BranchPanorama,
    rexFrames,
    rexEyeCenters: DEFAULT_REX_EYE_CENTERS,
    boneSword: {
      heldClean: drawProceduralSwordSprite(0),
      dropped: [drawProceduralSwordSprite(1.15), drawProceduralSwordSprite(1.5, true)],
      pickupGlow: [drawProceduralSwordSprite(0.45, true), drawProceduralSwordSprite(0.1, true)],
      thrown: [drawProceduralSwordSprite(0.6), drawProceduralSwordSprite(2.2), drawProceduralSwordSprite(3.0)],
    },
    bossPrimal: {
      idle: [drawProceduralBossFrame('idle', 0), drawProceduralBossFrame('idle', 1)],
      walk: [drawProceduralBossFrame('walk', 0), drawProceduralBossFrame('walk', 1)],
      roar: [drawProceduralBossFrame('roar', 0), drawProceduralBossFrame('roar', 1)],
      tailSmash: [drawProceduralBossFrame('idle', 0), drawProceduralBossFrame('smash', 1)],
      roll: [drawProceduralBossFrame('roll', 0), drawProceduralBossFrame('roll', 1), drawProceduralBossFrame('roll', 2)],
    },
    bossCyber: {
      transform: [drawProceduralBossFrame('idle', 0), drawProceduralBossFrame('cyber', 1)],
      gunIdle: drawProceduralBossFrame('cyber', 0),
      laserCharge: drawProceduralBossFrame('laser', 0),
      laserFire: drawProceduralBossFrame('laser', 1),
      laserRecoil: drawProceduralBossFrame('cyber', 1),
    },
    jones: {
      idle: [drawProceduralJonesFrame(false, 0)],
      run: [drawProceduralJonesFrame(false, 1)],
      attack: [drawProceduralJonesFrame(true, 0)],
      spoonbill: [drawProceduralSpoonbillFrame(0), drawProceduralSpoonbillFrame(1), drawProceduralSpoonbillFrame(2)],
    },
    lv3Minion: {
      emerge: [drawProceduralLv3MinionFrame()],
      action: [drawProceduralLv3MinionFrame()],
    },
    lv3BossP1: {
      pain: [drawProceduralLv3BossFrame(false)],
      slash: [drawProceduralLv3BossFrame(false)],
      jump: [drawProceduralLv3BossFrame(false)],
      disarm: [drawProceduralLv3BossFrame(false)],
      run: [drawProceduralLv3BossFrame(false)],
      ready: drawProceduralLv3BossFrame(false),
    },
    lv3BossP2: {
      pain: [drawProceduralLv3BossFrame(true)],
      slash: [drawProceduralLv3BossFrame(true)],
      jump: [drawProceduralLv3BossFrame(true)],
      disarm: [drawProceduralLv3BossFrame(true)],
      run: [drawProceduralLv3BossFrame(true)],
      ready: drawProceduralLv3BossFrame(true),
    },
    xmas: extractXmasPack(null, null, null, null),
    lv3BossF2Portrait: drawProceduralLv3BossFrame(true),
    steelDagger: drawProceduralSteelDagger(),
    palmLeft,
    palmLeftTrunk: palmLeftParts.trunk,
    palmLeftCanopy: palmLeftParts.canopy,
    palmLeftRootRatio: palmLeftParts.rootXRatio,
    palmRight,
    palmRightTrunk: palmRightParts.trunk,
    palmRightCanopy: palmRightParts.canopy,
    palmRightRootRatio: palmRightParts.rootXRatio,
    bushCluster,
    stoneGate,
    dinoStatue: drawProceduralStatue(),
    eggshell: drawProceduralEggshell(),
    keyItem: drawProceduralKey(),
    bulbItem: drawProceduralBulb(),
    oldBook: drawProceduralBook(),
    dvdItem: drawProceduralDvd(),
    backpackIcon: drawProceduralBackpack(),
    ...sky,
  };
}

let cachedAssetsPromise: Promise<GameAssets> | null = null;

export function loadGameAssets(): Promise<GameAssets> {
  if (cachedAssetsPromise) return cachedAssetsPromise;

  cachedAssetsPromise = (async () => {
    const [
      sheetProps,
      sheetSky,
      bgLeft,
      bgRight,
      sheetBossPrimal,
      sheetBossCyber,
      sheetBoneSword,
      lv2UserPanoramaImg,
      lv3Panel1Img,
      lv3Panel2Img,
      lv3Panel3Img,
      sheetJones,
      sheetLv3Minion,
      sheetLv3BossP1,
      sheetLv3BossP2,
      imgLv3BossF2Portrait,
      imgSteelDagger,
      sheetLv3BossRun,
      imgLv3BossP2Ready,
      sheetXmas,
      sheetGiftWhite,
      imgXmasTreeSingle,
      imgXmasHatSingle,
    ] = await Promise.all([
      loadImageSafe('./assets/aistudio/image_bfcdf26e.png'),
      loadImageSafe('./assets/aistudio/image_d81caafc.png'),
      loadImageSafe('./assets/aistudio/image_d53618c1.png'),
      loadImageSafe('./assets/aistudio/image_96ebf6d7.png'),
      loadImageSafe('./assets/aistudio/image_c81d6925.png'),
      loadImageSafe('./assets/aistudio/image_cefdf98a.png'),
      loadImageSafe('./assets/aistudio/image_06f8470a.png'),
      loadImageSafe('./assets/aistudio/1795785049297_57213577056103719_516747460719102663_d587c92f3e2ed10c3a29c929870945e9_05bfc9b6.jpg'),
      loadImageSafe('./assets/aistudio/image_01154f0d.png'),
      loadImageSafe('./assets/aistudio/image_0ad88588.png'),
      loadImageSafe('./assets/aistudio/image_5876e470.png'),
      loadImageSafe('./assets/aistudio/image_6591ef6e.png'), // Clean white-bg Jones & Spoonbill (no watermark!)
      loadImageSafe('./assets/aistudio/image_0a9175c0.png'), // Clean white-bg Minion 2x5
      loadImageSafe('./assets/aistudio/image_5f472d1f.png'), // Clean white-bg Boss P1 4x5
      loadImageSafe('./assets/aistudio/image_40c90bca.png'), // Boss P2 4x5
      loadImageSafe('./assets/aistudio/image_390fdfa6.png'), // Boss F2 Close-up portrait
      loadImageSafe('./assets/aistudio/image_25761158.png'), // Clean white-bg Steel Dagger
      loadImageSafe('./assets/aistudio/image_f3da75a9.png'), // Clean white-bg Boss Run 2x6 (P1 & P2)
      loadImageSafe('./assets/aistudio/image_55bf0a42.png'), // Clean white-bg Boss F2 ready pose
      loadImageSafe('./assets/aistudio/image_03de6efb.png'), // Christmas Event Sheet (Trees/Gifts/Hats)
      loadImageSafe('./assets/aistudio/image_0aa23e5c.png'), // Clean white-bg Gift Opening 4-frame sheet
      loadImageSafe('./assets/aistudio/image_7d6bb749.png'), // Single high-res Christmas Tree
      loadImageSafe('./assets/aistudio/image_be271452.png'), // Single high-res Santa Hat
    ]);

    const panorama =
      bgLeft && bgRight
        ? buildSeamlessPanorama(bgLeft, bgRight)
        : createFallbackPanorama(bgLeft, bgRight);

    const rexEyeCenters = DEFAULT_REX_EYE_CENTERS;

    let rexFrames: HTMLCanvasElement[];
    let palmLeft: HTMLCanvasElement;
    let palmRight: HTMLCanvasElement;
    let stoneGate: HTMLCanvasElement;
    let dinoStatue: HTMLCanvasElement;
    let eggshell: HTMLCanvasElement;
    let keyItem: HTMLCanvasElement;
    let bulbItem: HTMLCanvasElement;
    let oldBook: HTMLCanvasElement;
    let dvdItem: HTMLCanvasElement;
    let backpackIcon: HTMLCanvasElement;

    if (sheetProps) {
      const rawRexRects: SpriteRect[] = [
        { x: 24, y: 69, w: 165, h: 176 },
        { x: 177, y: 68, w: 166, h: 176 },
        { x: 325, y: 66, w: 165, h: 179 },
        { x: 513, y: 68, w: 163, h: 176 },
      ];

      rexFrames = rawRexRects.map((rect, idx) => {
        const raw = extractCleanSprite(sheetProps, rect, {
          seed: { x: 85, y: 110 },
          whiteThreshold: 218,
          darkInkEdge: true,
          decontaminatePasses: 3,
        });
        return cleanRexEyeSclera(raw, rexEyeCenters[idx].big, rexEyeCenters[idx].small);
      });

      palmLeft = extractCleanSprite(sheetProps, { x: 686, y: 9, w: 321, h: 412 }, {
        seed: { x: 160, y: 150 },
        whiteThreshold: 214,
        clearInteriorWhite: true,
        clearInteriorNeutralWhite: true,
        interiorWhiteThreshold: 198,
        decontaminatePasses: 3,
      });
      palmRight = extractCleanSprite(sheetProps, { x: 1000, y: 25, w: 254, h: 367 }, {
        seed: { x: 150, y: 120 },
        whiteThreshold: 214,
        clearInteriorWhite: true,
        clearInteriorNeutralWhite: true,
        interiorWhiteThreshold: 198,
        decontaminatePasses: 3,
      });
      stoneGate = extractCleanSprite(sheetProps, { x: 35, y: 302, w: 312, h: 381 }, {
        clearInteriorWhite: true,
      });
      dinoStatue = extractCleanSprite(sheetProps, { x: 374, y: 345, w: 127, h: 171 }, {
        clearInteriorWhite: true,
      });
      eggshell = extractCleanSprite(sheetProps, { x: 530, y: 400, w: 108, h: 94 }, {
        clearInteriorWhite: false,
        darkInkEdge: false,
      });
      keyItem = extractCleanSprite(sheetProps, { x: 592, y: 469, w: 91, h: 74 }, {
        seed: { x: 56, y: 34 },
        clearInteriorWhite: true,
      });
      bulbItem = extractCleanSprite(sheetProps, { x: 515, y: 507, w: 56, h: 68 }, {
        clearInteriorWhite: false,
        darkInkEdge: false,
      });
      oldBook = extractCleanSprite(sheetProps, { x: 376, y: 558, w: 148, h: 106 }, {
        clearInteriorWhite: false,
      });
      dvdItem = extractCleanSprite(sheetProps, { x: 560, y: 562, w: 95, h: 95 }, {
        clearInteriorWhite: false,
        darkInkEdge: false,
      });
      backpackIcon = extractCleanSprite(sheetProps, { x: 909, y: 408, w: 98, h: 109 }, {
        clearInteriorWhite: true,
      });
    } else {
      rexFrames = createFallbackRexFrames();
      palmLeft = drawProceduralPalm(321, 412, true);
      palmRight = drawProceduralPalm(254, 367, false);
      stoneGate = drawProceduralStoneGate();
      dinoStatue = drawProceduralStatue();
      eggshell = drawProceduralEggshell();
      keyItem = drawProceduralKey();
      bulbItem = drawProceduralBulb();
      oldBook = drawProceduralBook();
      dvdItem = drawProceduralDvd();
      backpackIcon = drawProceduralBackpack();
    }

    let pterodactylFlap: HTMLCanvasElement[];
    let pterodactylSilhouettes: HTMLCanvasElement[];
    let clouds: HTMLCanvasElement[];
    let smokeWisps: HTMLCanvasElement[];

    if (sheetSky) {
      pterodactylFlap = [
        extractCleanSprite(sheetSky, { x: 34, y: 26, w: 160, h: 108 }, { seed: { x: 65, y: 40 }, clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 188, y: 34, w: 164, h: 97 }, { seed: { x: 69, y: 40 }, clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 360, y: 25, w: 144, h: 110 }, { clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 518, y: 45, w: 166, h: 69 }, { clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 28, y: 173, w: 214, h: 63 }, { clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 467, y: 166, w: 191, h: 79 }, { clearInteriorWhite: true }),
      ];

      pterodactylSilhouettes = [
        extractCleanSprite(sheetSky, { x: 38, y: 265, w: 168, h: 101 }, { clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 230, y: 265, w: 152, h: 103 }, { clearInteriorWhite: true }),
        extractCleanSprite(sheetSky, { x: 413, y: 280, w: 160, h: 74 }, { clearInteriorWhite: true }),
      ];

      clouds = [
        extractCleanSprite(sheetSky, { x: 35, y: 402, w: 380, h: 121 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
        extractCleanSprite(sheetSky, { x: 448, y: 413, w: 310, h: 119 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
        extractCleanSprite(sheetSky, { x: 41, y: 542, w: 379, h: 145 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
        extractCleanSprite(sheetSky, { x: 468, y: 576, w: 270, h: 109 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
        extractCleanSprite(sheetSky, { x: 1017, y: 585, w: 223, h: 87 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
      ];

      smokeWisps = [
        extractCleanSprite(sheetSky, { x: 808, y: 427, w: 204, h: 89 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
        extractCleanSprite(sheetSky, { x: 1046, y: 430, w: 180, h: 81 }, { whiteThreshold: 214, clearInteriorWhite: true, darkInkEdge: true }),
      ];
    } else {
      const skyFallback = createFallbackSkyAssets();
      pterodactylFlap = skyFallback.pterodactylFlap;
      pterodactylSilhouettes = skyFallback.pterodactylSilhouettes;
      clouds = skyFallback.clouds;
      smokeWisps = skyFallback.smokeWisps;
    }

    const lv2Panorama = createLevel2Panorama(lv2UserPanoramaImg, bgLeft, bgRight);
    const lv3MainPanorama = createLevel3MainPanorama(lv3Panel1Img, lv3Panel2Img, lv3Panel3Img);
    const lv3BranchPanorama = createLevel3BranchPanorama(lv3Panel2Img);
    const bushCluster = drawProceduralBushCluster();
    const palmLeftParts = splitPalmParts(palmLeft);
    const palmRightParts = splitPalmParts(palmRight);

    // Level 2: Bone Sword Pickup / Drop / Throw / Hand-Held Sprites (image_06f8470a.png)
    const boneSword: GameAssets['boneSword'] = sheetBoneSword
      ? {
          heldClean: normalizeHeldSword(
            extractCleanSprite(sheetBoneSword, { x: 82, y: 567, w: 106, h: 116 }, {
              clearInteriorWhite: true,
              softWarmHaloFade: true,
              darkInkEdge: true,
              decontaminatePasses: 3,
            })
          ),
          dropped: [
            extractCleanSprite(sheetBoneSword, { x: 96, y: 87, w: 107, h: 113 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 864, y: 170, w: 152, h: 84 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 1058, y: 165, w: 155, h: 89 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
          ],
          pickupGlow: [
            extractCleanSprite(sheetBoneSword, { x: 81, y: 371, w: 159, h: 112 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 309, y: 344, w: 130, h: 132 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 521, y: 312, w: 110, h: 144 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 709, y: 303, w: 129, h: 144 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
          ],
          thrown: [
            extractCleanSprite(sheetBoneSword, { x: 82, y: 567, w: 106, h: 116 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 230, y: 558, w: 219, h: 119 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 464, y: 553, w: 172, h: 108 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 678, y: 522, w: 155, h: 158 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
            extractCleanSprite(sheetBoneSword, { x: 847, y: 551, w: 214, h: 145 }, { clearInteriorWhite: true, softWarmHaloFade: true, darkInkEdge: true }),
          ],
        }
      : {
          heldClean: drawProceduralSwordSprite(0),
          dropped: [drawProceduralSwordSprite(1.15), drawProceduralSwordSprite(1.5, true)],
          pickupGlow: [drawProceduralSwordSprite(0.45, true), drawProceduralSwordSprite(0.1, true)],
          thrown: [drawProceduralSwordSprite(0.6), drawProceduralSwordSprite(2.2), drawProceduralSwordSprite(3.0)],
        };

    // Level 2: Boss Giáp Sắt 1.3 Phase 1 Primal (image_c81d6925.png) — 100% intact head & tail, zero white halos
    const bossPrimal: GameAssets['bossPrimal'] = sheetBossPrimal
      ? (() => {
          const smash0 = extractCleanSprite(sheetBossPrimal, { x: 18, y: 656, w: 202, h: 146 }, {
            seed: { x: 110, y: 80 },
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
          });
          const smash1 = extractCleanSprite(sheetBossPrimal, { x: 225, y: 654, w: 182, h: 148 }, {
            seed: { x: 100, y: 80 },
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
          });
          const smash2 = extractCleanSprite(sheetBossPrimal, { x: 408, y: 652, w: 232, h: 150 }, {
            seed: { x: 110, y: 80 },
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
          });
          // Clean 4th tail-smash impact frame derived from clean smash2 + crisp painted tail-club impact wave
          const smash3 = makeCanvas(280, 168);
          const sCtx = smash3.getContext('2d')!;
          sCtx.drawImage(smash2, 8, 16);
          const arcGrad = sCtx.createRadialGradient(212, 118, 8, 212, 118, 62);
          arcGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
          arcGrad.addColorStop(0.45, 'rgba(125, 211, 252, 0.72)');
          arcGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          sCtx.fillStyle = arcGrad;
          sCtx.beginPath();
          sCtx.arc(212, 118, 62, 0, Math.PI * 2);
          sCtx.fill();

          return {
            idle: [
              extractCleanSprite(sheetBossPrimal, { x: 20, y: 72, w: 252, h: 162 }, { seed: { x: 130, y: 98 }, whiteThreshold: 220, clearInteriorWhite: true, decontaminatePasses: 3 }),
              extractCleanSprite(sheetBossPrimal, { x: 266, y: 72, w: 244, h: 162 }, { seed: { x: 130, y: 98 }, whiteThreshold: 220, clearInteriorWhite: true, decontaminatePasses: 3 }),
              extractCleanSprite(sheetBossPrimal, { x: 504, y: 72, w: 234, h: 162 }, { seed: { x: 120, y: 98 }, whiteThreshold: 220, clearInteriorWhite: true, decontaminatePasses: 3 }),
              extractCleanSprite(sheetBossPrimal, { x: 734, y: 72, w: 268, h: 162 }, { seed: { x: 130, y: 98 }, whiteThreshold: 220, clearInteriorWhite: true, decontaminatePasses: 3 }),
            ],
            walk: [
              extractCleanSprite(sheetBossPrimal, { x: 8, y: 286, w: 252, h: 124 }, {
                seed: { x: 120, y: 75 },
                whiteThreshold: 220,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 258, y: 286, w: 268, h: 124 }, {
                seed: { x: 130, y: 75 },
                clearLocalRects: [{ x: 242, y: 0, w: 26, h: 46 }],
                whiteThreshold: 220,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 500, y: 286, w: 266, h: 124 }, {
                seed: { x: 135, y: 75 },
                clearLocalRects: [
                  { x: 0, y: 48, w: 28, h: 76 },
                  { x: 242, y: 0, w: 24, h: 46 },
                ],
                whiteThreshold: 220,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 742, y: 286, w: 264, h: 124 }, {
                seed: { x: 135, y: 75 },
                clearLocalRects: [{ x: 0, y: 48, w: 26, h: 76 }],
                whiteThreshold: 220,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
            ],
            roar: [
              extractCleanSprite(sheetBossPrimal, { x: 13, y: 455, w: 243, h: 148 }, {
                seed: { x: 120, y: 82 },
                whiteThreshold: 216,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 254, y: 455, w: 278, h: 148 }, {
                seed: { x: 118, y: 82 },
                whiteThreshold: 216,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 534, y: 455, w: 238, h: 148 }, {
                seed: { x: 112, y: 82 },
                whiteThreshold: 216,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 774, y: 455, w: 224, h: 148 }, {
                seed: { x: 115, y: 82 },
                whiteThreshold: 216,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
            ],
            tailSmash: [smash0, smash1, smash2, smash3],
            roll: [
              extractCleanSprite(sheetBossPrimal, { x: 24, y: 848, w: 242, h: 166 }, {
                seed: { x: 120, y: 90 },
                whiteThreshold: 218,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 278, y: 848, w: 232, h: 166 }, {
                seed: { x: 116, y: 90 },
                whiteThreshold: 218,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 520, y: 848, w: 204, h: 166 }, {
                seed: { x: 102, y: 90 },
                whiteThreshold: 218,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
              extractCleanSprite(sheetBossPrimal, { x: 740, y: 848, w: 232, h: 166 }, {
                seed: { x: 116, y: 90 },
                whiteThreshold: 218,
                clearInteriorWhite: true,
                decontaminatePasses: 3,
              }),
            ],
          };
        })()
      : {
          idle: [drawProceduralBossFrame('idle', 0), drawProceduralBossFrame('idle', 1)],
          walk: [drawProceduralBossFrame('walk', 0), drawProceduralBossFrame('walk', 1)],
          roar: [drawProceduralBossFrame('roar', 0), drawProceduralBossFrame('roar', 1)],
          tailSmash: [drawProceduralBossFrame('idle', 0), drawProceduralBossFrame('smash', 1)],
          roll: [drawProceduralBossFrame('roll', 0), drawProceduralBossFrame('roll', 1), drawProceduralBossFrame('roll', 2)],
        };

    // Level 2: Boss Giáp Sắt 1.3 Phase 2 Cyber Armor & Laser (image_cefdf98a.png)
    const bossCyber: GameAssets['bossCyber'] = sheetBossCyber
      ? {
          transform: [
            extractCleanSprite(sheetBossCyber, { x: 6, y: 284, w: 256, h: 125 }, {
              seed: { x: 130, y: 74 },
              whiteThreshold: 220,
              clearInteriorWhite: true,
              decontaminatePasses: 3,
            }),
            extractCleanSprite(sheetBossCyber, { x: 258, y: 284, w: 268, h: 125 }, {
              seed: { x: 130, y: 74 },
              clearLocalRects: [{ x: 242, y: 0, w: 26, h: 46 }],
              whiteThreshold: 220,
              clearInteriorWhite: true,
              decontaminatePasses: 3,
            }),
            extractCleanSprite(sheetBossCyber, { x: 500, y: 284, w: 266, h: 125 }, {
              seed: { x: 135, y: 74 },
              clearLocalRects: [
                { x: 0, y: 48, w: 28, h: 77 },
                { x: 242, y: 0, w: 24, h: 46 },
              ],
              whiteThreshold: 220,
              clearInteriorWhite: true,
              decontaminatePasses: 3,
            }),
            extractCleanSprite(sheetBossCyber, { x: 742, y: 284, w: 264, h: 125 }, {
              seed: { x: 135, y: 74 },
              clearLocalRects: [{ x: 0, y: 48, w: 26, h: 77 }],
              whiteThreshold: 220,
              clearInteriorWhite: true,
              decontaminatePasses: 3,
            }),
          ],
          gunIdle: extractCleanSprite(sheetBossCyber, { x: 14, y: 454, w: 242, h: 148 }, {
            seed: { x: 120, y: 80 },
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
          }),
          laserCharge: extractCleanSprite(sheetBossCyber, { x: 256, y: 454, w: 286, h: 148 }, {
            seed: { x: 120, y: 80 },
            clearLocalRects: [{ x: 268, y: 0, w: 18, h: 72 }],
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
          }),
          laserFire: extractCleanSprite(sheetBossCyber, { x: 534, y: 454, w: 234, h: 148 }, {
            seed: { x: 118, y: 80 },
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
          }),
          laserRecoil: extractCleanSprite(sheetBossCyber, { x: 766, y: 454, w: 248, h: 148 }, {
            seed: { x: 120, y: 80 },
            whiteThreshold: 220,
            clearInteriorWhite: true,
            decontaminatePasses: 3,
            clearLocalRect: { x: 40, y: 0, w: 208, h: 28 },
          }),
        }
      : {
          transform: [drawProceduralBossFrame('idle', 0), drawProceduralBossFrame('cyber', 1)],
          gunIdle: drawProceduralBossFrame('cyber', 0),
          laserCharge: drawProceduralBossFrame('laser', 0),
          laserFire: drawProceduralBossFrame('laser', 1),
          laserRecoil: drawProceduralBossFrame('cyber', 1),
        };

    const jones: GameAssets['jones'] = sheetJones
      ? extractJonesAssetPack(sheetJones, true)
      : {
          idle: [drawProceduralJonesFrame(false, 0)],
          run: [drawProceduralJonesFrame(false, 1)],
          attack: [drawProceduralJonesFrame(true, 0)],
          spoonbill: [drawProceduralSpoonbillFrame(0), drawProceduralSpoonbillFrame(1), drawProceduralSpoonbillFrame(2)],
        };

    const lv3Minion: GameAssets['lv3Minion'] = sheetLv3Minion
      ? extractLv3MinionPack(sheetLv3Minion, true)
      : {
          emerge: [drawProceduralLv3MinionFrame()],
          action: [drawProceduralLv3MinionFrame()],
        };

    const p1RunFrames = sheetLv3BossRun ? extractLv3RunRow(sheetLv3BossRun, 0) : [];
    const p2RunFrames = sheetLv3BossRun ? extractLv3RunRow(sheetLv3BossRun, 1) : [];
    const p2ReadyFrame = imgLv3BossP2Ready
      ? extractWhiteBgCell(imgLv3BossP2Ready, 0, 0, imgLv3BossP2Ready.width, imgLv3BossP2Ready.height, 276, 204, 'bottom', 10, true, true)
      : undefined;

    const lv3BossP1: GameAssets['lv3BossP1'] = sheetLv3BossP1
      ? extractLv3BossPack(sheetLv3BossP1, true, p1RunFrames)
      : {
          pain: [drawProceduralLv3BossFrame(false)],
          slash: [drawProceduralLv3BossFrame(false)],
          jump: [drawProceduralLv3BossFrame(false)],
          disarm: [drawProceduralLv3BossFrame(false)],
          run: p1RunFrames.length > 0 ? p1RunFrames : [drawProceduralLv3BossFrame(false)],
          ready: drawProceduralLv3BossFrame(false),
        };

    const lv3BossP2: GameAssets['lv3BossP2'] = sheetLv3BossP2
      ? extractLv3BossPack(sheetLv3BossP2, false, p2RunFrames, p2ReadyFrame)
      : {
          pain: [drawProceduralLv3BossFrame(true)],
          slash: [drawProceduralLv3BossFrame(true)],
          jump: [drawProceduralLv3BossFrame(true)],
          disarm: [drawProceduralLv3BossFrame(true)],
          run: p2RunFrames.length > 0 ? p2RunFrames : [drawProceduralLv3BossFrame(true)],
          ready: p2ReadyFrame ?? drawProceduralLv3BossFrame(true),
        };

    const xmas = extractXmasPack(sheetXmas, sheetGiftWhite, imgXmasTreeSingle, imgXmasHatSingle);

    const lv3BossF2Portrait = imgLv3BossF2Portrait
      ? extractBlackBgPortrait(imgLv3BossF2Portrait)
      : drawProceduralLv3BossFrame(true);

    const steelDagger = imgSteelDagger
      ? extractWhiteBgDagger(imgSteelDagger)
      : drawProceduralSteelDagger();

    return {
      panorama,
      lv2Panorama,
      lv3MainPanorama,
      lv3BranchPanorama,
      rexFrames,
      rexEyeCenters,
      boneSword,
      bossPrimal,
      bossCyber,
      jones,
      lv3Minion,
      lv3BossP1,
      lv3BossP2,
      xmas,
      lv3BossF2Portrait,
      steelDagger,
      palmLeft,
      palmLeftTrunk: palmLeftParts.trunk,
      palmLeftCanopy: palmLeftParts.canopy,
      palmLeftRootRatio: palmLeftParts.rootXRatio,
      palmRight,
      palmRightTrunk: palmRightParts.trunk,
      palmRightCanopy: palmRightParts.canopy,
      palmRightRootRatio: palmRightParts.rootXRatio,
      bushCluster,
      stoneGate,
      dinoStatue,
      eggshell,
      keyItem,
      bulbItem,
      oldBook,
      dvdItem,
      backpackIcon,
      pterodactylFlap,
      pterodactylSilhouettes,
      clouds,
      smokeWisps,
    };
  })();

  return cachedAssetsPromise;
}


