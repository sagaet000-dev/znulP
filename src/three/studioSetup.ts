import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export interface RenderProfile {
  isSoftwareGl: boolean;
  isMobile: boolean;
  isLowEnd: boolean;
  maxPixelRatio: number;
  shadowMapSize: number;
  enableShadows: boolean;
  enableTransmission: boolean;
  enableRectLights: boolean;
  prefersReducedMotion: boolean;
}

let cachedProfile: RenderProfile | null = null;

/**
 * Detects device rendering capabilities cleanly:
 * - isSoftwareGl is detected strictly from the GPU renderer string (never user-agent).
 * - Mobile / low-end detection calibrates pixel ratio, shadow map resolution, and expensive multi-pass
 *   shaders so even budget phones stay smooth while keeping 100% of 3D geometry & detail identical.
 */
export function detectRenderProfile(): RenderProfile {
  if (cachedProfile) return cachedProfile;

  let isSoftwareGl = false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      isSoftwareGl = true;
    } else {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    }
  } catch {
    isSoftwareGl = true;
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

  const isCoarsePointer =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)').matches === true;
  const smallViewport = typeof window !== 'undefined' && window.innerWidth <= 900;
  const isMobile = isCoarsePointer || smallViewport;

  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const mem =
    typeof navigator !== 'undefined' && 'deviceMemory' in navigator
      ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4)
      : 4;
  const isLowEnd = isSoftwareGl || (isMobile && (cores <= 4 || mem <= 4));

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const maxPixelRatio = isSoftwareGl
    ? 1
    : isLowEnd
    ? Math.min(dpr, 1.25)
    : isMobile
    ? Math.min(dpr, 1.5)
    : Math.min(dpr, 1.85);

  cachedProfile = {
    isSoftwareGl,
    isMobile,
    isLowEnd,
    maxPixelRatio,
    shadowMapSize: isMobile ? 1024 : 2048,
    enableShadows: !isSoftwareGl,
    enableTransmission: !isSoftwareGl && !isLowEnd,
    enableRectLights: !isSoftwareGl && !isLowEnd,
    prefersReducedMotion,
  };

  return cachedProfile;
}

/**
 * Deterministic 2D value noise for seamless procedural stoneware, aluminum, and knurled textures.
 */
function hash2(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

function smoothNoise(x: number, y: number, period: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const y0 = ((yi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2(x0, y0);
  const b = hash2(x1, y0);
  const c = hash2(x0, y1);
  const d = hash2(x1, y1);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbmTileable(u: number, v: number, baseFreq: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = baseFreq;
  for (let o = 0; o < 4; o++) {
    value += amp * smoothNoise(u * freq, v * freq, freq);
    freq *= 2;
    amp *= 0.5;
  }
  return value;
}

function heightfieldToNormalData(
  heights: Float32Array,
  size: number,
  strength: number
): Uint8Array {
  const normalData = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const hL = heights[y * size + xm];
      const hR = heights[y * size + xp];
      const hU = heights[ym * size + x];
      const hD = heights[yp * size + x];

      const dx = (hL - hR) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      normalData[idx] = Math.round(((dx * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round(((dy * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;
    }
  }
  return normalData;
}

export interface StudioTextureBundle {
  ceramicNormal: THREE.DataTexture;
  ceramicRoughness: THREE.DataTexture;
  brushedNormal: THREE.DataTexture;
  brushedRoughness: THREE.DataTexture;
  knurlNormal: THREE.DataTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates compact, high-craft seamless procedural PBR textures (256px for fast upload
 * and low VRAM footprint on budget phones, with full anisotropic filtering).
 */
export function createStudioTextures(maxAnisotropy: number): StudioTextureBundle {
  const size = 256;
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Stoneware / ceramic micro-grain normal & roughness
  const ceramicHeights = new Float32Array(size * size);
  const roughData = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const latheRing = Math.sin(v * Math.PI * 2 * 36) * 0.035;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const broad = fbmTileable(u, v, 8);
      const fine = (hash2(x * 1.37, y * 1.73) - 0.5) * 0.14;
      const h = broad * 0.82 + fine + latheRing;
      ceramicHeights[y * size + x] = h;
      const rVal = Math.max(172, Math.min(248, Math.round(188 + h * 58)));
      const idx = (y * size + x) * 4;
      roughData[idx] = rVal;
      roughData[idx + 1] = rVal;
      roughData[idx + 2] = rVal;
      roughData[idx + 3] = 255;
    }
  }

  const ceramicNormal = new THREE.DataTexture(
    heightfieldToNormalData(ceramicHeights, size, 2.4),
    size,
    size,
    THREE.RGBAFormat
  );
  ceramicNormal.wrapS = THREE.RepeatWrapping;
  ceramicNormal.wrapT = THREE.RepeatWrapping;
  ceramicNormal.repeat.set(3, 3);
  ceramicNormal.anisotropy = aniso;
  ceramicNormal.needsUpdate = true;

  const ceramicRoughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  ceramicRoughness.wrapS = THREE.RepeatWrapping;
  ceramicRoughness.wrapT = THREE.RepeatWrapping;
  ceramicRoughness.repeat.set(2, 2);
  ceramicRoughness.anisotropy = aniso;
  ceramicRoughness.needsUpdate = true;

  // 2. CNC brushed anodized metal normal & roughness
  const brushedHeights = new Float32Array(size * size);
  const brushedData = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const streak = smoothNoise(0.5, (y / size) * 56, 56);
    const fineStreak = hash2(2.7, y * 2.13) * 0.3;
    for (let x = 0; x < size; x++) {
      const micro = hash2(x * 0.14, y * 4.5) * 0.22;
      const h = streak * 0.6 + fineStreak + micro * 0.25;
      brushedHeights[y * size + x] = h;
      const v = Math.max(90, Math.min(215, Math.round(108 + h * 88)));
      const idx = (y * size + x) * 4;
      brushedData[idx] = v;
      brushedData[idx + 1] = v;
      brushedData[idx + 2] = v;
      brushedData[idx + 3] = 255;
    }
  }
  const brushedNormal = new THREE.DataTexture(
    heightfieldToNormalData(brushedHeights, size, 1.7),
    size,
    size,
    THREE.RGBAFormat
  );
  brushedNormal.wrapS = THREE.RepeatWrapping;
  brushedNormal.wrapT = THREE.RepeatWrapping;
  brushedNormal.repeat.set(3, 3);
  brushedNormal.anisotropy = aniso;
  brushedNormal.needsUpdate = true;

  const brushedRoughness = new THREE.DataTexture(brushedData, size, size, THREE.RGBAFormat);
  brushedRoughness.wrapS = THREE.RepeatWrapping;
  brushedRoughness.wrapT = THREE.RepeatWrapping;
  brushedRoughness.repeat.set(3, 3);
  brushedRoughness.anisotropy = aniso;
  brushedRoughness.needsUpdate = true;

  // 3. Precision diamond-knurled metal normal map for rotary encoders & collars
  const knurlSize = 128;
  const knurlHeights = new Float32Array(knurlSize * knurlSize);
  const teeth = 24;
  for (let y = 0; y < knurlSize; y++) {
    const v = (y / knurlSize) * teeth;
    for (let x = 0; x < knurlSize; x++) {
      const u = (x / knurlSize) * teeth;
      const d1 = Math.abs(((u + v) % 1 + 1) % 1 - 0.5) * 2;
      const d2 = Math.abs(((u - v) % 1 + 1) % 1 - 0.5) * 2;
      knurlHeights[y * knurlSize + x] = Math.min(1, Math.min(d1, d2) * 1.3);
    }
  }
  const knurlNormal = new THREE.DataTexture(
    heightfieldToNormalData(knurlHeights, knurlSize, 5.0),
    knurlSize,
    knurlSize,
    THREE.RGBAFormat
  );
  knurlNormal.wrapS = THREE.RepeatWrapping;
  knurlNormal.wrapT = THREE.RepeatWrapping;
  knurlNormal.repeat.set(4, 1);
  knurlNormal.anisotropy = aniso;
  knurlNormal.needsUpdate = true;

  // 4. Feathered ambient occlusion grounding shadow disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext('2d');
  if (sctx) {
    const grad = sctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(83, 77, 91, 0.28)');
    grad.addColorStop(0.45, 'rgba(83, 77, 91, 0.12)');
    grad.addColorStop(0.78, 'rgba(83, 77, 91, 0.03)');
    grad.addColorStop(1, 'rgba(83, 77, 91, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 256, 256);
  }
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;

  return {
    ceramicNormal,
    ceramicRoughness,
    brushedNormal,
    brushedRoughness,
    knurlNormal,
    contactShadow,
    dispose: () => {
      ceramicNormal.dispose();
      ceramicRoughness.dispose();
      brushedNormal.dispose();
      brushedRoughness.dispose();
      knurlNormal.dispose();
      contactShadow.dispose();
    },
  };
}

export interface StudioMaterialPalette {
  plumCeramic: THREE.MeshPhysicalMaterial;
  plumAnodized: THREE.MeshPhysicalMaterial;
  plumKnurled: THREE.MeshPhysicalMaterial;
  darkRecess: THREE.MeshStandardMaterial;
  sunAlabaster: THREE.MeshPhysicalMaterial;
  sunBrassTrim: THREE.MeshPhysicalMaterial;
  sunBrassKnurled: THREE.MeshPhysicalMaterial;
  warmLimestone: THREE.MeshPhysicalMaterial;
  bonePorcelain: THREE.MeshPhysicalMaterial;
  brushedSilverStone: THREE.MeshPhysicalMaterial;
  opticalCrystal: THREE.MeshPhysicalMaterial;
  espressoCrema: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Tactile industrial-design PBR material library honoring the strict 4-color Plunz Labs
 * Swiss editorial palette (#534D5B, #FFEA8A, #F4F3EF, #FFFFFF).
 */
export function createPlunzMaterials(
  textures: StudioTextureBundle,
  profile: RenderProfile = detectRenderProfile()
): StudioMaterialPalette {
  const plumCeramic = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#534D5B'),
    roughness: 0.82,
    metalness: 0.05,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.22, 0.22),
    sheen: 0.42,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color('#8E869B'),
    envMapIntensity: 0.9,
  });

  const plumAnodized = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3F3A47'),
    roughness: 0.24,
    metalness: 0.86,
    anisotropy: profile.isLowEnd ? 0 : 0.75,
    roughnessMap: textures.brushedRoughness,
    normalMap: textures.brushedNormal,
    normalScale: new THREE.Vector2(0.16, 0.16),
    clearcoat: 0.25,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.35,
  });

  const plumKnurled = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#474150'),
    roughness: 0.34,
    metalness: 0.82,
    normalMap: textures.knurlNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: textures.brushedRoughness,
    envMapIntensity: 1.25,
  });

  const darkRecess = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2B2732'),
    roughness: 0.9,
    metalness: 0.18,
    envMapIntensity: 0.4,
  });

  const sunAlabaster = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFEA8A'),
    emissive: new THREE.Color('#FFEA8A'),
    emissiveIntensity: 0.12,
    roughness: 0.32,
    metalness: 0.02,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.1,
  });

  const sunBrassTrim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E6CE70'),
    roughness: 0.2,
    metalness: 0.9,
    anisotropy: profile.isLowEnd ? 0 : 0.8,
    roughnessMap: textures.brushedRoughness,
    normalMap: textures.brushedNormal,
    normalScale: new THREE.Vector2(0.12, 0.12),
    clearcoat: 0.2,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.45,
  });

  const sunBrassKnurled = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DFC665'),
    roughness: 0.28,
    metalness: 0.88,
    normalMap: textures.knurlNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: textures.brushedRoughness,
    envMapIntensity: 1.38,
  });

  const warmLimestone = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F4F3EF'),
    roughness: 0.88,
    metalness: 0.02,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.24, 0.24),
    envMapIntensity: 0.8,
  });

  const bonePorcelain = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.28,
    metalness: 0.02,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.06, 0.06),
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.0,
  });

  // Machined warm bead-blasted aluminum (for laptop unibody & server chassis)
  const brushedSilverStone = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EAE8E2'),
    roughness: 0.28,
    metalness: 0.68,
    roughnessMap: textures.brushedRoughness,
    normalMap: textures.brushedNormal,
    normalScale: new THREE.Vector2(0.1, 0.1),
    clearcoat: 0.15,
    envMapIntensity: 1.25,
  });

  // Optical glass with automatic lightweight fallback on low-end phones & software WebGL
  const opticalCrystal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.06,
    metalness: 0.0,
    transmission: profile.enableTransmission ? 0.88 : 0,
    transparent: true,
    opacity: profile.enableTransmission ? 1.0 : 0.28,
    ior: 1.54,
    thickness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
    envMapIntensity: 1.4,
  });

  // Rich matte plum-roast espresso crema for studio cup
  const espressoCrema = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#473F4A'),
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.1,
  });

  return {
    plumCeramic,
    plumAnodized,
    plumKnurled,
    darkRecess,
    sunAlabaster,
    sunBrassTrim,
    sunBrassKnurled,
    warmLimestone,
    bonePorcelain,
    brushedSilverStone,
    opticalCrystal,
    espressoCrema,
    dispose: () => {
      plumCeramic.dispose();
      plumAnodized.dispose();
      plumKnurled.dispose();
      darkRecess.dispose();
      sunAlabaster.dispose();
      sunBrassTrim.dispose();
      sunBrassKnurled.dispose();
      warmLimestone.dispose();
      bonePorcelain.dispose();
      brushedSilverStone.dispose();
      opticalCrystal.dispose();
      espressoCrema.dispose();
    },
  };
}

/**
 * Balanced 3-point architectural studio lighting + RoomEnvironment IBL + optional softboxes.
 */
export function setupStudioLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  profile: RenderProfile
): {
  envTexture: THREE.Texture;
  keyLight: THREE.DirectionalLight;
  dispose: () => void;
} {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xfbfcff, 0xf2ead5, 1.15);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff8ec, 2.05);
  keyLight.position.set(-4.2, 6.6, 5.2);
  if (profile.enableShadows) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 19;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.022;
    keyLight.shadow.radius = profile.isMobile ? 2.2 : 3.5;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xeef2fc, 1.1);
  rimLight.position.set(5.2, 3.8, -4.6);
  scene.add(rimLight);

  const bounceLight = new THREE.DirectionalLight(0xffea8a, 0.44);
  bounceLight.position.set(1.0, -4.0, 2.4);
  scene.add(bounceLight);

  const rectLights: THREE.RectAreaLight[] = [];
  if (profile.enableRectLights) {
    RectAreaLightUniformsLib.init();
    const overhead = new THREE.RectAreaLight(0xffffff, 2.6, 5.6, 3.6);
    overhead.position.set(-1.4, 5.2, 2.4);
    overhead.lookAt(0, 0, 0);
    scene.add(overhead);
    rectLights.push(overhead);

    const warmSide = new THREE.RectAreaLight(0xffea8a, 1.45, 3.6, 2.4);
    warmSide.position.set(4.0, -0.3, 2.8);
    warmSide.lookAt(0, 0, 0);
    scene.add(warmSide);
    rectLights.push(warmSide);
  }

  return {
    envTexture: envRT.texture,
    keyLight,
    dispose: () => {
      envRT.dispose();
      scene.environment = null;
      rectLights.forEach((l) => scene.remove(l));
    },
  };
}

/**
 * Software-WebGL fenceSync frame pacer so CPU renderers never starve page layout/scrolling.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  isDisposed: () => boolean,
  setTimer: (id: number) => void
) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
  if (sync) {
    gl.flush();
    const poll = () => {
      if (isDisposed()) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        setTimer(window.setTimeout(poll, 6));
      } else {
        gl.deleteSync(sync);
        setTimer(window.setTimeout(cb, 80));
      }
    };
    setTimer(window.setTimeout(poll, 6));
  } else {
    setTimer(window.setTimeout(cb, 80));
  }
}

/**
 * Helper to create rounded-rectangle ExtrudeGeometry shapes cleanly across all studio hardware models.
 */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Procedural 512x320 crisp Swiss editorial screen artwork for the 3D Studio Laptop display.
 * Redraws instantly when the user selects any Hero Pillar (bespoke / saas / design).
 */
export function drawWorkstationLaptopScreen(
  ctx: CanvasRenderingContext2D,
  mode: 'bespoke' | 'saas' | 'design',
  language: 'tr' | 'en'
) {
  const w = 512;
  const h = 320;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Subtle top Swiss studio window chrome
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(0, 0, w, 34);
  ctx.strokeStyle = 'rgba(83, 77, 91, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 34.5);
  ctx.lineTo(w, 34.5);
  ctx.stroke();

  // Window dots in studio tones
  ['#534D5B', '#B8B3BE', '#FFEA8A'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(18 + i * 14, 17, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#534D5B';
  ctx.font = '700 11px monospace';
  ctx.textAlign = 'right';
  const badge =
    mode === 'bespoke'
      ? language === 'tr'
        ? '01 / ÖZEL YAZILIM MİMARİSİ'
        : '01 / BESPOKE ARCHITECTURE'
      : mode === 'saas'
      ? language === 'tr'
        ? '02 / ÇOK KİRACILI SAAS'
        : '02 / MULTI-TENANT SAAS'
      : language === 'tr'
      ? '03 / ARAYÜZ & TASARIM SİSTEMİ'
      : '03 / INTERFACE SYSTEM';
  ctx.fillText(badge, w - 16, 21);

  ctx.textAlign = 'left';

  if (mode === 'bespoke') {
    // Left file tree rail
    ctx.fillStyle = '#F4F3EF';
    ctx.fillRect(0, 35, 118, h - 35);
    ctx.fillStyle = '#534D5B';
    ctx.font = '600 10px monospace';
    const files = ['core/domain.ts', 'api/router.ts', 'db/ledger.sql', 'auth/rbac.ts', 'ui/tokens.ts'];
    files.forEach((f, idx) => {
      if (idx === 0) {
        ctx.fillStyle = '#FFEA8A';
        ctx.fillRect(8, 52 + idx * 24, 102, 18);
      }
      ctx.fillStyle = '#534D5B';
      ctx.fillText(f, 14, 65 + idx * 24);
    });

    // Clean structured TypeScript engineering blocks on right
    const codeLines = [
      { indent: 0, w: 170, accent: true },
      { indent: 1, w: 220, accent: false },
      { indent: 1, w: 195, accent: false },
      { indent: 2, w: 240, accent: false },
      { indent: 2, w: 145, accent: true },
      { indent: 1, w: 110, accent: false },
      { indent: 0, w: 90, accent: false },
    ];
    codeLines.forEach((l, i) => {
      ctx.fillStyle = l.accent ? '#FFEA8A' : 'rgba(83, 77, 91, 0.16)';
      ctx.fillRect(140 + l.indent * 18, 56 + i * 22, l.w, 10);
      ctx.fillStyle = 'rgba(83, 77, 91, 0.6)';
      ctx.fillRect(140 + l.indent * 18, 56 + i * 22, Math.min(48, l.w * 0.4), 10);
    });

    // Bottom clean latency/status metrics strip
    ctx.fillStyle = '#F4F3EF';
    ctx.fillRect(136, 232, 356, 66);
    ctx.strokeStyle = 'rgba(83, 77, 91, 0.12)';
    ctx.strokeRect(136, 232, 356, 66);
    ['DOMAIN CORE', 'API GATEWAY', 'POSTGRESQL'].forEach((lbl, idx) => {
      const bx = 152 + idx * 116;
      ctx.fillStyle = idx === 0 ? '#FFEA8A' : '#FFFFFF';
      ctx.fillRect(bx, 246, 98, 38);
      ctx.strokeRect(bx, 246, 98, 38);
      ctx.fillStyle = '#534D5B';
      ctx.font = '700 9px monospace';
      ctx.fillText(lbl, bx + 8, 269);
    });
  } else if (mode === 'saas') {
    // Multi-tenant SaaS hub-and-spoke schematic
    const cx = 256;
    const cy = 174;
    ctx.strokeStyle = 'rgba(83, 77, 91, 0.25)';
    ctx.lineWidth = 2;
    const tenants = [
      [110, 108],
      [402, 108],
      [110, 242],
      [402, 242],
    ];
    tenants.forEach(([tx, ty], i) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.fillStyle = i % 2 === 0 ? '#F4F3EF' : '#FFFFFF';
      ctx.fillRect(tx - 56, ty - 24, 112, 48);
      ctx.strokeStyle = '#534D5B';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(tx - 56, ty - 24, 112, 48);
      ctx.fillStyle = '#534D5B';
      ctx.font = '700 10px monospace';
      ctx.fillText(`TENANT 0${i + 1}`, tx - 42, ty + 4);
    });

    // Central sunlit core node
    ctx.fillStyle = '#FFEA8A';
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#534D5B';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#534D5B';
    ctx.font = '700 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SAAS CORE', cx, cy + 4);
    ctx.textAlign = 'left';
  } else {
    // Swiss editorial UI & Design System grid specimen
    ctx.fillStyle = '#FFEA8A';
    ctx.fillRect(24, 54, 198, 128);
    ctx.fillStyle = '#534D5B';
    ctx.font = '700 22px sans-serif';
    ctx.fillText('Aa', 42, 108);
    ctx.font = '600 11px monospace';
    ctx.fillText('SWISS GRID · 12 COL', 42, 158);

    // Modular interface cards
    ctx.fillStyle = '#F4F3EF';
    ctx.fillRect(238, 54, 250, 58);
    ctx.fillRect(238, 124, 118, 58);
    ctx.fillStyle = '#534D5B';
    ctx.fillRect(370, 124, 118, 58);

    // Bottom palette swatches & typography bars
    const swatches = ['#FFEA8A', '#534D5B', '#F4F3EF', '#FFFFFF'];
    swatches.forEach((sw, i) => {
      ctx.fillStyle = sw;
      ctx.fillRect(24 + i * 118, 204, 104, 88);
      ctx.strokeStyle = 'rgba(83, 77, 91, 0.2)';
      ctx.strokeRect(24 + i * 118, 204, 104, 88);
      ctx.fillStyle = i === 1 ? '#FFFFFF' : '#534D5B';
      ctx.font = '700 10px monospace';
      ctx.fillText(sw, 34 + i * 118, 278);
    });
  }
}

/**
 * Procedural 512x384 architectural drafting blueprint sheet for the 3D Process Drafting Table.
 */
export function drawDraftingBlueprintSheet(ctx: CanvasRenderingContext2D, stageIndex: number) {
  const w = 512;
  const h = 384;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Fine architectural drafting grid
  ctx.strokeStyle = 'rgba(83, 77, 91, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 24; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, h - 16);
    ctx.stroke();
  }
  for (let y = 24; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(w - 16, y);
    ctx.stroke();
  }

  // Title block frame
  ctx.strokeStyle = '#534D5B';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Header corner stamp
  ctx.fillStyle = '#FFEA8A';
  ctx.fillRect(19, 19, 162, 34);
  ctx.fillStyle = '#534D5B';
  ctx.font = '700 13px monospace';
  const stageTitles = ['01 / DISCOVERY', '02 / ARCHITECTURE', '03 / ENGINEERING', '04 / DELIVERY'];
  ctx.fillText(stageTitles[stageIndex] ?? stageTitles[0], 30, 41);

  if (stageIndex === 0) {
    // Stage 01: Discovery workflow nodes & scope callouts
    const pts = [
      [100, 140],
      [230, 110],
      [360, 155],
      [170, 260],
      [340, 265],
    ];
    ctx.strokeStyle = 'rgba(83, 77, 91, 0.45)';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.setLineDash([]);

    pts.forEach(([x, y], i) => {
      ctx.fillStyle = i === 1 ? '#FFEA8A' : '#F4F3EF';
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#534D5B';
      ctx.stroke();
      ctx.fillStyle = '#534D5B';
      ctx.font = '700 12px monospace';
      ctx.fillText(`0${i + 1}`, x - 8, y + 4);
    });
  } else if (stageIndex === 1) {
    // Stage 02: Architectural blueprint elevation & schematic boxes
    ctx.fillStyle = '#F4F3EF';
    ctx.fillRect(48, 86, 416, 56);
    ctx.strokeRect(48, 86, 416, 56);
    ctx.fillStyle = '#FFEA8A';
    ctx.fillRect(48, 168, 196, 86);
    ctx.strokeRect(48, 168, 196, 86);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(268, 168, 196, 86);
    ctx.strokeRect(268, 168, 196, 86);
    ctx.fillStyle = '#534D5B';
    ctx.fillRect(48, 280, 416, 46);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 12px monospace';
    ctx.fillText('DATA & SECURITY FOUNDATION', 64, 308);
  } else if (stageIndex === 2) {
    // Stage 03: CAD orthographic component cross-section
    ctx.strokeStyle = '#534D5B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(210, 200, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FFEA8A';
    ctx.beginPath();
    ctx.arc(210, 200, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Dimension crosshairs
    ctx.beginPath();
    ctx.moveTo(100, 200);
    ctx.lineTo(320, 200);
    ctx.moveTo(210, 90);
    ctx.lineTo(210, 310);
    ctx.stroke();

    // Right sprint telemetry bars
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#F4F3EF';
      ctx.fillRect(344, 108 + i * 38, 118, 22);
      ctx.fillStyle = i < 4 ? '#534D5B' : '#FFEA8A';
      ctx.fillRect(344, 108 + i * 38, 92 - i * 8, 22);
    }
  } else {
    // Stage 04: Launch readiness & zero-downtime release verification
    ctx.fillStyle = '#FFEA8A';
    ctx.fillRect(48, 88, 416, 74);
    ctx.strokeRect(48, 88, 416, 74);
    ctx.fillStyle = '#534D5B';
    ctx.font = '700 18px sans-serif';
    ctx.fillText('RELEASE READY · v1.0', 68, 132);

    const checks = ['CI / CD VERIFIED', 'SECURITY AUDIT PASS', 'DOCS & HANDOFF COMPLETE'];
    checks.forEach((c, idx) => {
      const y = 192 + idx * 46;
      ctx.fillStyle = '#F4F3EF';
      ctx.fillRect(48, y, 416, 34);
      ctx.fillStyle = '#534D5B';
      ctx.fillRect(58, y + 8, 18, 18);
      ctx.font = '700 12px monospace';
      ctx.fillText(c, 90, y + 21);
    });
  }
}

/**
 * Procedural 512x256 Swiss editorial graphic display for the 3D Hardware Control Console.
 */
export function drawConsoleDisplay(
  ctx: CanvasRenderingContext2D,
  mode: 'modularity' | 'concurrency' | 'dataflow' | 'calm',
  phase: number
) {
  const w = 512;
  const h = 256;
  ctx.fillStyle = '#2B2732';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid inside dark plum OLED screen
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 32; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 32; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top header line
  ctx.fillStyle = '#FFEA8A';
  ctx.font = '700 14px monospace';
  ctx.fillText(`PLUNZ LABS // ${mode.toUpperCase()}`, 22, 30);

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '600 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('60HZ · NOMINAL', w - 22, 30);
  ctx.textAlign = 'left';

  if (mode === 'modularity') {
    // 6 clean modular column spectrum bars
    for (let i = 0; i < 6; i++) {
      const val = 0.42 + 0.36 * Math.sin(phase * 1.3 + i * 0.9);
      const bh = val * 145;
      const bx = 36 + i * 76;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(bx, 62, 48, 156);
      ctx.fillStyle = i % 2 === 0 ? '#FFEA8A' : '#F4F3EF';
      ctx.fillRect(bx, 218 - bh, 48, bh);
    }
  } else if (mode === 'concurrency') {
    // Dual synchronized high-frequency sine waves
    [
      { color: '#FFEA8A', amp: 52, freq: 0.032, offset: 0 },
      { color: '#F4F3EF', amp: 34, freq: 0.048, offset: 1.5 },
    ].forEach((wave) => {
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 22; x <= w - 22; x += 6) {
        const y = 142 + Math.sin(x * wave.freq + phase * 2.2 + wave.offset) * wave.amp;
        if (x === 22) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
  } else if (mode === 'dataflow') {
    // Directional pipeline bus with moving packets
    const lanes = [92, 142, 192];
    lanes.forEach((ly, idx) => {
      ctx.strokeStyle = 'rgba(244, 243, 239, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, ly);
      ctx.lineTo(w - 28, ly);
      ctx.stroke();

      const px = 28 + (((phase * 95 + idx * 140) % (w - 86)) + (w - 86)) % (w - 86);
      ctx.fillStyle = idx === 1 ? '#FFEA8A' : '#FFFFFF';
      ctx.fillRect(px, ly - 8, 36, 16);
    });
  } else {
    // Calm bell-curve equilibrium horizon
    ctx.strokeStyle = '#FFEA8A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 24; x <= w - 24; x += 6) {
      const nx = (x - w * 0.5) / 130;
      const bell = Math.exp(-nx * nx) * (88 + Math.sin(phase) * 8);
      const y = 205 - bell;
      if (x === 24) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
