import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPlunzMaterials,
  createStudioTextures,
  detectSoftwareGl,
  setupStudioLighting,
} from '../three/studioSetup';

interface ProcessSculptureCanvasProps {
  stageIndex: number; // 0..3
  scrollProgressRef?: React.RefObject<number>;
  className?: string;
}

interface ArchModule {
  group: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  phase: number;
}

const MODULE_COUNT = 9;
const _targetPos = new THREE.Vector3();
const _targetRot = new THREE.Vector3();
const _deltaVec = new THREE.Vector3();

/**
 * Computes sculptural 3D architectural positions for each of the 4 Plunz Labs process stages:
 * 0: Discovery (Exploratory spatial constellation)
 * 1: Architecture (Crisp 3x3 isometric 3D blueprint grid)
 * 2: Craftsman Development (Tightly interlocked 3D ceramic monolith)
 * 3: Delivery & Continuous Support (Poised concentric 3D orbital equilibrium)
 */
function computeStageTransform(
  stage: number,
  i: number,
  elapsed: number,
  outPos: THREE.Vector3,
  outRot: THREE.Vector3
): number {
  const col = (i % 3) - 1;
  const row = Math.floor(i / 3) - 1;

  if (stage === 0) {
    // 01. Listening & Analysis: Suspended asymmetric signals slowly aligning along a studio horizon
    const angle = (i / MODULE_COUNT) * Math.PI * 2 + elapsed * 0.16;
    const radius = 0.85 + (i % 3) * 0.42;
    outPos.set(
      Math.cos(angle) * radius,
      Math.sin(i * 1.7 + elapsed * 0.75) * 0.62,
      Math.sin(angle) * radius * 0.72
    );
    outRot.set(
      Math.sin(elapsed * 0.5 + i) * 0.4,
      elapsed * 0.22 + i * 0.5,
      Math.cos(elapsed * 0.4 + i) * 0.3
    );
    return i === 4 ? 1.15 : 0.82;
  }

  if (stage === 1) {
    // 02. Architecture & Prototype: Clean exploded 3x3 architectural elevation grid
    const zWave = Math.abs(col) + Math.abs(row) === 0 ? 0.28 : (col * row) * 0.14;
    outPos.set(col * 0.86, row * 0.76, zWave);
    outRot.set(0.06, 0.08, 0);
    return i === 4 ? 1.08 : 0.92;
  }

  if (stage === 2) {
    // 03. Craftsman Development: Precision-interlocked matte ceramic cube monolith
    const breath = Math.sin(elapsed * 1.1) * 0.025;
    const step = 0.49 + breath;
    const layer = i < 3 ? -1 : i < 6 ? 0 : 1;
    const localIdx = i % 3;
    const angle = (localIdx / 3) * Math.PI * 2 + layer * 0.52;
    if (i === 4) {
      outPos.set(0, 0, 0);
      outRot.set(0, elapsed * 0.2, 0);
      return 1.15;
    }
    outPos.set(Math.cos(angle) * step * 1.08, layer * step, Math.sin(angle) * step * 1.08);
    outRot.set(0, -angle, 0);
    return 0.98;
  }

  // 04. Delivery & Continuous Support: Calm poised 3D kinetic ring around central sun core
  if (i === 4) {
    outPos.set(0, 0, 0);
    outRot.set(0.18, elapsed * 0.3, 0.12);
    return 1.28;
  }
  const ringIdx = i > 4 ? i - 1 : i;
  const angle = (ringIdx / 8) * Math.PI * 2 + elapsed * 0.28;
  const rad = 1.24;
  outPos.set(Math.cos(angle) * rad, Math.sin(angle * 2) * 0.24, Math.sin(angle) * rad);
  outRot.set(0.25, -angle + Math.PI / 2, 0.15);
  return 0.84;
}

/**
 * Builds a beveled rounded-square ceramic architectural block via ExtrudeGeometry
 * paired with a precision brushed anodized equatorial band (multi-part industrial object).
 */
function buildBeveledBlockGeometry(
  size: number,
  depth: number,
  radius: number
): THREE.ExtrudeGeometry {
  const s = size * 0.5;
  const r = Math.min(radius, s * 0.8);
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.05,
    bevelSegments: 8,
    curveSegments: 16,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export const ProcessSculptureCanvas: React.FC<ProcessSculptureCanvasProps> = ({
  stageIndex,
  scrollProgressRef,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<number>(stageIndex);
  const scrollRef = useRef<React.RefObject<number> | undefined>(scrollProgressRef);

  useEffect(() => {
    stageRef.current = stageIndex;
  }, [stageIndex]);

  useEffect(() => {
    scrollRef.current = scrollProgressRef;
  }, [scrollProgressRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 35);

    const studioLight = setupStudioLighting(scene, renderer, isSoftwareGl);
    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures);

    // Shared sculptural geometries for clean draw calls and consistent bevel craftsmanship
    const blockGeo = buildBeveledBlockGeometry(0.38, 0.24, 0.11);
    const coreGeo = buildBeveledBlockGeometry(0.46, 0.36, 0.15);
    const bandGeo = new THREE.TorusGeometry(0.22, 0.014, 12, 40);
    const guideRingGeo = new THREE.TorusGeometry(1.24, 0.008, 12, 96);
    guideRingGeo.rotateX(Math.PI / 2);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Precision architectural reference ring (visible cleanly in Stage 3 Delivery / subtle in others)
    const guideRing = new THREE.Mesh(guideRingGeo, materials.plumAnodized);
    guideRing.scale.setScalar(0.01);
    rootGroup.add(guideRing);

    const modules: ArchModule[] = [];
    for (let i = 0; i < MODULE_COUNT; i++) {
      const grp = new THREE.Group();
      const isCore = i === 4;

      if (isCore) {
        const coreMesh = new THREE.Mesh(coreGeo, materials.sunAlabaster);
        coreMesh.castShadow = true;
        coreMesh.receiveShadow = true;
        grp.add(coreMesh);

        const collar = new THREE.Mesh(bandGeo, materials.sunBrassTrim);
        collar.rotation.x = Math.PI / 2;
        collar.scale.setScalar(1.25);
        grp.add(collar);

        const coreLight = new THREE.PointLight(0xffea8a, 1.6, 4.5, 2);
        grp.add(coreLight);
      } else {
        const bodyMat =
          i % 3 === 0
            ? materials.plumCeramic
            : i % 3 === 1
            ? materials.warmLimestone
            : materials.bonePorcelain;
        const blockMesh = new THREE.Mesh(blockGeo, bodyMat);
        blockMesh.castShadow = true;
        blockMesh.receiveShadow = true;
        grp.add(blockMesh);

        // Recessed brushed anodized precision trim inset
        const trimMesh = new THREE.Mesh(bandGeo, materials.plumAnodized);
        trimMesh.position.z = 0.0;
        trimMesh.scale.setScalar(0.92);
        grp.add(trimMesh);
      }

      const initPos = new THREE.Vector3();
      const initRotVec = new THREE.Vector3();
      const initScale = computeStageTransform(stageRef.current, i, 0, initPos, initRotVec);

      grp.position.copy(initPos);
      grp.rotation.set(initRotVec.x, initRotVec.y, initRotVec.z);
      grp.scale.setScalar(initScale);
      rootGroup.add(grp);

      modules.push({
        group: grp,
        pos: initPos.clone(),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(initRotVec.x, initRotVec.y, initRotVec.z),
        rotVel: new THREE.Vector3(),
        scale: initScale,
        phase: i * 0.65,
      });
    }

    // Subtle grounded floor shadow catcher
    const floorGeo = new THREE.PlaneGeometry(10, 10);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.11, color: 0x534d5b });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.65;
    floor.receiveShadow = true;
    scene.add(floor);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Camera orbit & kinetic click impulse
    const camOrbit = {
      az: 0.42,
      pol: 1.24,
      targetAz: 0.42,
      targetPol: 1.24,
      radius: 5.5,
    };

    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      lastX = e.clientX;
      lastY = e.clientY;
      camOrbit.targetAz -= dx * 0.009;
      camOrbit.targetPol = Math.max(0.75, Math.min(1.85, camOrbit.targetPol - dy * 0.007));
    };

    const onUp = (e: PointerEvent) => {
      if (dragging && !moved) {
        // Crisp tactile harmonic ripple impulse through the 9 3D ceramic blocks
        modules.forEach((m, idx) => {
          const ang = (idx / MODULE_COUNT) * Math.PI * 2;
          m.vel.x += Math.cos(ang) * 0.1;
          m.vel.y += 0.06;
          m.vel.z += Math.sin(ang) * 0.1;
          m.rotVel.set(0.08, 0.14, -0.06);
        });
      }
      dragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) {
        gl.flush();
        const poll = () => {
          if (disposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const stepScale = dt * 60;
      const st = stageRef.current;

      // Gentle auto-orbit + smooth scroll-driven sweep
      if (!dragging && !prefersReducedMotion) {
        camOrbit.targetAz += dt * 0.14;
      }

      camOrbit.az = THREE.MathUtils.damp(camOrbit.az, camOrbit.targetAz, 5.5, dt);
      camOrbit.pol = THREE.MathUtils.damp(camOrbit.pol, camOrbit.targetPol, 5.5, dt);

      const scrollVal = scrollRef.current?.current ?? 0.5;
      const scrollSweepAz = prefersReducedMotion ? 0 : (scrollVal - 0.5) * 0.9;
      const scrollSweepPol = prefersReducedMotion ? 0 : (0.5 - scrollVal) * 0.18;
      const finalAz = camOrbit.az + scrollSweepAz;
      const finalPol = Math.max(0.55, Math.min(1.9, camOrbit.pol + scrollSweepPol));

      camera.position.set(
        Math.sin(finalPol) * Math.sin(finalAz) * camOrbit.radius,
        Math.cos(finalPol) * camOrbit.radius,
        Math.sin(finalPol) * Math.cos(finalAz) * camOrbit.radius
      );
      camera.lookAt(0, 0, 0);

      // Smoothly scale architectural guide ring for Delivery stage
      const targetRingScale = st === 3 ? 1 : 0.001;
      const nextRingScale = THREE.MathUtils.damp(guideRing.scale.x, targetRingScale, 6, dt);
      guideRing.scale.setScalar(nextRingScale);
      guideRing.visible = nextRingScale > 0.02;
      guideRing.rotation.y = elapsed * 0.12;

      const damp = Math.pow(0.84, stepScale);
      for (let i = 0; i < modules.length; i++) {
        const m = modules[i];
        const targetScale = computeStageTransform(st, i, elapsed, _targetPos, _targetRot);

        _deltaVec.copy(_targetPos).sub(m.pos).multiplyScalar(0.062 * stepScale);
        m.vel.add(_deltaVec).multiplyScalar(damp);
        m.pos.addScaledVector(m.vel, stepScale);

        m.rotVel.x = (m.rotVel.x + (_targetRot.x - m.rot.x) * 0.062 * stepScale) * damp;
        m.rotVel.y = (m.rotVel.y + (_targetRot.y - m.rot.y) * 0.062 * stepScale) * damp;
        m.rotVel.z = (m.rotVel.z + (_targetRot.z - m.rot.z) * 0.062 * stepScale) * damp;
        m.rot.x += m.rotVel.x * stepScale;
        m.rot.y += m.rotVel.y * stepScale;
        m.rot.z += m.rotVel.z * stepScale;

        m.scale = THREE.MathUtils.damp(m.scale, targetScale, 7, dt);
      }

      // 3-pass rigid-body collision & ceramic bounce so modules never clip into one another
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < modules.length; i++) {
          const a = modules[i];
          const rA = (i === 4 ? 0.34 : 0.28) * a.scale;
          for (let j = i + 1; j < modules.length; j++) {
            const b = modules[j];
            const rB = (j === 4 ? 0.34 : 0.28) * b.scale;
            const minDist = rA + rB + 0.04;

            _deltaVec.copy(b.pos).sub(a.pos);
            const distSq = _deltaVec.lengthSq();
            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq) || 0.0001;
              _deltaVec.divideScalar(dist);
              const pen = (minDist - dist) * 0.5;
              a.pos.addScaledVector(_deltaVec, -pen);
              b.pos.addScaledVector(_deltaVec, pen);

              if (iter === 0) {
                const relVx = b.vel.x - a.vel.x;
                const relVy = b.vel.y - a.vel.y;
                const relVz = b.vel.z - a.vel.z;
                const velN = relVx * _deltaVec.x + relVy * _deltaVec.y + relVz * _deltaVec.z;
                if (velN < 0) {
                  const jImp = -0.86 * velN;
                  a.vel.addScaledVector(_deltaVec, -jImp);
                  b.vel.addScaledVector(_deltaVec, jImp);
                  a.rotVel.y -= jImp * 0.9;
                  b.rotVel.y += jImp * 0.9;
                }
              }
            }
          }
        }
      }

      for (let i = 0; i < modules.length; i++) {
        const m = modules[i];
        m.group.position.copy(m.pos);
        m.group.rotation.copy(m.rot);
        m.group.scale.setScalar(m.scale);
      }

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);

      blockGeo.dispose();
      coreGeo.dispose();
      bandGeo.dispose();
      guideRingGeo.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      materials.dispose();
      textures.dispose();
      studioLight.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D architectural process sculpture"
      className={`w-full h-full cursor-grab active:cursor-grabbing select-none ${className}`}
    />
  );
};
