import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

let cachedSoftwareGl: boolean | null = null;

/**
 * Detect software WebGL renderers (SwiftShader, llvmpipe, WARP) purely from the GPU renderer string.
 * Used strictly for rendering cost calibration without altering scene composition or app logic.
 */
export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    cachedSoftwareGl = true;
  }
  return cachedSoftwareGl;
}

/**
 * Deterministic 2D value noise for seamless procedural stoneware & bisque ceramic micro-textures.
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

export interface StudioTextureBundle {
  ceramicNormal: THREE.DataTexture;
  ceramicRoughness: THREE.DataTexture;
  brushedRoughness: THREE.DataTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates seamless tileable micro-ceramic normal maps, organic roughness maps,
 * brushed anodized roughness maps, and a feathered contact shadow texture procedurally.
 */
export function createStudioTextures(maxAnisotropy: number): StudioTextureBundle {
  const size = 256;
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      // Blend fine bisque stoneware pores with broader tactile clay undulations
      const broad = fbmTileable(u, v, 8);
      const fine = hash2(x * 1.37, y * 1.73) * 0.22;
      heights[y * size + x] = broad * 0.78 + fine;
    }
  }

  // Convert heightfield into crisp tangent-space Normal Map (Linear / NoColorSpace)
  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const strength = 2.6;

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

      // Subtle organic roughness clouding (185..245) for lifelike ceramic surface break-up
      const rVal = Math.round(188 + heights[y * size + x] * 58);
      roughData[idx] = rVal;
      roughData[idx + 1] = rVal;
      roughData[idx + 2] = rVal;
      roughData[idx + 3] = 255;
    }
  }

  const ceramicNormal = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat);
  ceramicNormal.wrapS = THREE.RepeatWrapping;
  ceramicNormal.wrapT = THREE.RepeatWrapping;
  ceramicNormal.repeat.set(3, 3);
  ceramicNormal.anisotropy = Math.min(8, maxAnisotropy);
  ceramicNormal.needsUpdate = true;

  const ceramicRoughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  ceramicRoughness.wrapS = THREE.RepeatWrapping;
  ceramicRoughness.wrapT = THREE.RepeatWrapping;
  ceramicRoughness.repeat.set(2, 2);
  ceramicRoughness.anisotropy = Math.min(8, maxAnisotropy);
  ceramicRoughness.needsUpdate = true;

  // Fine directional brushed anodized roughness map for precision metal seams
  const brushedData = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const streak = smoothNoise(0.5, (y / size) * 48, 48);
    for (let x = 0; x < size; x++) {
      const micro = hash2(x * 0.15, y * 4.3) * 0.35;
      const v = Math.round(110 + (streak * 0.65 + micro) * 95);
      const idx = (y * size + x) * 4;
      brushedData[idx] = v;
      brushedData[idx + 1] = v;
      brushedData[idx + 2] = v;
      brushedData[idx + 3] = 255;
    }
  }
  const brushedRoughness = new THREE.DataTexture(brushedData, size, size, THREE.RGBAFormat);
  brushedRoughness.wrapS = THREE.RepeatWrapping;
  brushedRoughness.wrapT = THREE.RepeatWrapping;
  brushedRoughness.repeat.set(2, 2);
  brushedRoughness.anisotropy = Math.min(8, maxAnisotropy);
  brushedRoughness.needsUpdate = true;

  // Feathered radial ambient occlusion contact shadow plane
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext('2d');
  if (sctx) {
    const grad = sctx.createRadialGradient(128, 128, 8, 128, 128, 122);
    grad.addColorStop(0, 'rgba(83, 77, 91, 0.34)');
    grad.addColorStop(0.42, 'rgba(83, 77, 91, 0.14)');
    grad.addColorStop(0.75, 'rgba(83, 77, 91, 0.04)');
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
    brushedRoughness,
    contactShadow,
    dispose: () => {
      ceramicNormal.dispose();
      ceramicRoughness.dispose();
      brushedRoughness.dispose();
      contactShadow.dispose();
    },
  };
}

export interface StudioMaterialPalette {
  plumCeramic: THREE.MeshPhysicalMaterial;
  plumAnodized: THREE.MeshPhysicalMaterial;
  sunAlabaster: THREE.MeshPhysicalMaterial;
  sunBrassTrim: THREE.MeshPhysicalMaterial;
  warmLimestone: THREE.MeshPhysicalMaterial;
  bonePorcelain: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Curated industrial-design PBR materials strictly honoring the Plunz Labs palette
 * (#534D5B, #FFEA8A, #F4F3EF, #FFFFFF) with intentional >=0.30 roughness contrast between adjacent parts.
 */
export function createPlunzMaterials(textures: StudioTextureBundle): StudioMaterialPalette {
  // Hand-turned velvet matte plum stoneware (#534D5B)
  const plumCeramic = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#534D5B'),
    roughness: 0.84,
    metalness: 0.04,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.18, 0.18),
    sheen: 0.42,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color('#8A8296'),
    envMapIntensity: 0.85,
  });

  // Precision machined satin-anodized plum collar/trim (contrasting roughness/metalness)
  const plumAnodized = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3F3A47'),
    roughness: 0.28,
    metalness: 0.78,
    roughnessMap: textures.brushedRoughness,
    clearcoat: 0.25,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.25,
  });

  // Luminous satin-alabaster pastel sun yellow (#FFEA8A) — warm tactile depth, never plastic
  const sunAlabaster = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFEA8A'),
    emissive: new THREE.Color('#FFEA8A'),
    emissiveIntensity: 0.08,
    roughness: 0.34,
    metalness: 0.02,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
    sheen: 0.35,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#FFF7CE'),
    envMapIntensity: 1.0,
  });

  // Subtle champagne-gold satin trim collar for the droplet base
  const sunBrassTrim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E3CC6E'),
    roughness: 0.26,
    metalness: 0.82,
    roughnessMap: textures.brushedRoughness,
    envMapIntensity: 1.25,
  });

  // Architectural honed warm limestone (#F4F3EF)
  const warmLimestone = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F4F3EF'),
    roughness: 0.92,
    metalness: 0.0,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    sheen: 0.22,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color('#FFFFFF'),
    envMapIntensity: 0.75,
  });

  // Satin glazed bone porcelain (#FFFFFF)
  const bonePorcelain = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.36,
    metalness: 0.02,
    roughnessMap: textures.ceramicRoughness,
    normalMap: textures.ceramicNormal,
    normalScale: new THREE.Vector2(0.07, 0.07),
    clearcoat: 0.55,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.95,
  });

  return {
    plumCeramic,
    plumAnodized,
    sunAlabaster,
    sunBrassTrim,
    warmLimestone,
    bonePorcelain,
    dispose: () => {
      plumCeramic.dispose();
      plumAnodized.dispose();
      sunAlabaster.dispose();
      sunBrassTrim.dispose();
      warmLimestone.dispose();
      bonePorcelain.dispose();
    },
  };
}

/**
 * Configures balanced three-point architectural studio lighting + RoomEnvironment IBL
 * + studio RectAreaLight softboxes (skipped cleanly on software WebGL).
 */
export function setupStudioLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): {
  envTexture: THREE.Texture;
  keyLight: THREE.DirectionalLight;
  dispose: () => void;
} {
  // Mandatory procedural RoomEnvironment IBL for rich, realistic PBR reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmrem.dispose();

  // Warm/Cool color-temperature balanced hemisphere fill (never flat white ambient)
  const hemi = new THREE.HemisphereLight(0xfafbff, 0xf2e9d2, 1.05);
  scene.add(hemi);

  // Warm key directional studio light with tight shadow frustum
  const keyLight = new THREE.DirectionalLight(0xfff7e8, 1.95);
  keyLight.position.set(-4.2, 6.8, 5.2);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 4;
  }
  scene.add(keyLight);

  // Cool architectural rim light from back-right to carve sculptural silhouettes
  const rimLight = new THREE.DirectionalLight(0xeef1fa, 0.95);
  rimLight.position.set(5.0, 3.2, -4.8);
  scene.add(rimLight);

  // Subtle warm ground-bounce fill reflecting the #FFEA8A editorial horizon below
  const bounceLight = new THREE.DirectionalLight(0xffea8a, 0.42);
  bounceLight.position.set(0.8, -4.2, 2.2);
  scene.add(bounceLight);

  // Authentic photographic overhead & side softboxes (skipped on software WebGL)
  const rectLights: THREE.RectAreaLight[] = [];
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const overheadSoftbox = new THREE.RectAreaLight(0xffffff, 2.4, 5.5, 3.5);
    overheadSoftbox.position.set(-1.5, 5.2, 2.4);
    overheadSoftbox.lookAt(0, 0, 0);
    scene.add(overheadSoftbox);
    rectLights.push(overheadSoftbox);

    const warmSideBounce = new THREE.RectAreaLight(0xffea8a, 1.4, 3.6, 2.4);
    warmSideBounce.position.set(4.0, -0.6, 2.8);
    warmSideBounce.lookAt(0, 0, 0);
    scene.add(warmSideBounce);
    rectLights.push(warmSideBounce);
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
