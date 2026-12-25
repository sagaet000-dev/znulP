import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPlunzMaterials,
  createStudioTextures,
  detectSoftwareGl,
  setupStudioLighting,
} from '../three/studioSetup';

export type CapabilityFormation = 'bespoke' | 'saas' | 'design';

interface ScrollCapabilityCanvasProps {
  activeServiceId: string;
  scrollProgressRef: React.RefObject<number>;
  pulseNonce?: number;
  className?: string;
}

interface CapNode {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  radius: number;
}

const NODE_COUNT = 7;
const _tPos = new THREE.Vector3();
const _tRot = new THREE.Vector3();
const _diff = new THREE.Vector3();

function mapServiceId(id: string): CapabilityFormation {
  if (id === 'saas') return 'saas';
  if (id === 'design') return 'design';
  return 'bespoke';
}

/**
 * Computes scroll-choreographed 3D poses for the 3 real Plunz Labs capabilities:
 * - bespoke: Precision custom-fitted interlocking ceramic core + tailored strata
 * - saas: Multi-tenant central sunlit core orbited by modular service capsules
 * - design: Layered architectural porcelain interface planes in crisp spatial depth
 * Scroll progress (0..1) smoothly unfolds from an exploded elevation into assembled harmony.
 */
function computeCapabilityPose(
  formation: CapabilityFormation,
  idx: number,
  elapsed: number,
  scrollP: number,
  outPos: THREE.Vector3,
  outRot: THREE.Vector3
): number {
  // Explosion factor driven by scroll entry (unfolds as user scrolls into section)
  const entrySpread = Math.pow(Math.max(0, 1 - scrollP * 2.1), 1.6);
  const exitDrift = Math.max(0, (scrollP - 0.78) * 2.2);
  const spread = 1 + entrySpread * 0.95 + exitDrift * 0.4;

  if (formation === 'bespoke') {
    // 0: central sunlit core; 1..6: tailored precision-fitted ceramic slabs & counterweights
    if (idx === 0) {
      outPos.set(0, Math.sin(elapsed * 1.4) * 0.04, 0);
      outRot.set(0.12, elapsed * 0.35, 0.08);
      return 1.12;
    }
    const ring = idx - 1;
    const angle = (ring / 6) * Math.PI * 2 + 0.35;
    const tier = ring % 2 === 0 ? 0.42 : -0.42;
    const rad = 0.86 * spread;
    outPos.set(
      Math.cos(angle) * rad,
      tier * (1 + entrySpread * 0.75) + Math.sin(elapsed * 1.2 + idx) * 0.03,
      Math.sin(angle) * rad * 0.78
    );
    outRot.set(0.14 * (ring % 2 === 0 ? 1 : -1), -angle + Math.PI / 2, 0.08);
    return 0.88;
  }

  if (formation === 'saas') {
    // Central scalable core + 6 synchronized multi-tenant orbital capsules
    if (idx === 0) {
      outPos.set(0, 0, 0);
      outRot.set(0.2, elapsed * 0.45, 0.15);
      return 1.2;
    }
    const orbitIdx = idx - 1;
    const angle = (orbitIdx / 6) * Math.PI * 2 + elapsed * 0.32 + scrollP * 1.4;
    const rad = 1.22 * spread;
    const yWave = Math.sin(angle * 2) * 0.36;
    outPos.set(
      Math.cos(angle) * rad,
      yWave + entrySpread * (orbitIdx - 2.5) * 0.25,
      Math.sin(angle) * rad * 0.86
    );
    outRot.set(0.22, -angle, Math.cos(angle) * 0.24);
    return 0.78;
  }

  // 'design': Layered floating porcelain UI planes & focal sun-yellow anchor
  if (idx === 0) {
    outPos.set(0.55 * spread, 0.32, 0.56);
    outRot.set(0.08, -0.22 + Math.sin(elapsed * 1.1) * 0.14, 0.06);
    return 0.92;
  }
  const layer = idx - 1;
  const col = (layer % 3) - 1;
  const row = Math.floor(layer / 3) - 0.5;
  const zStep = (layer - 2.5) * 0.26 * spread;
  outPos.set(
    col * 0.78 * spread,
    row * 0.72 * spread + Math.sin(elapsed * 1.3 + layer) * 0.03,
    zStep
  );
  outRot.set(-0.08, 0.26 - scrollP * 0.35, 0);
  return 0.86;
}

export const ScrollCapabilityCanvas: React.FC<ScrollCapabilityCanvasProps> = ({
  activeServiceId,
  scrollProgressRef,
  pulseNonce = 0,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const formationRef = useRef<CapabilityFormation>(mapServiceId(activeServiceId));
  const triggerWaveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    formationRef.current = mapServiceId(activeServiceId);
    triggerWaveRef.current?.();
  }, [activeServiceId]);

  useEffect(() => {
    if (pulseNonce > 0) {
      triggerWaveRef.current?.();
    }
  }, [pulseNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.45, 5.25);
    camera.lookAt(0, 0, 0);

    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures);
    const lighting = setupStudioLighting(scene, renderer, isSoftwareGl);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const stage = new THREE.Group();
    scene.add(stage);

    // Subtle precision orbital architectural brass reference ring
    const ringGeo = track(new THREE.TorusGeometry(1.48, 0.011, 14, 72));
    const guideRing = new THREE.Mesh(ringGeo, materials.sunBrassTrim);
    guideRing.rotation.x = Math.PI / 2 - 0.18;
    stage.add(guideRing);

    // Build 7 distinct architectural ceramic pieces (core + 6 modular components)
    const coreGeo = track(new THREE.OctahedronGeometry(0.42, 3));
    const coreCollarGeo = track(new THREE.TorusGeometry(0.43, 0.022, 14, 48));
    const slabShape = new THREE.Shape();
    const sw = 0.32;
    const sh = 0.22;
    const sr = 0.08;
    slabShape.moveTo(-sw + sr, -sh);
    slabShape.lineTo(sw - sr, -sh);
    slabShape.quadraticCurveTo(sw, -sh, sw, -sh + sr);
    slabShape.lineTo(sw, sh - sr);
    slabShape.quadraticCurveTo(sw, sh, sw - sr, sh);
    slabShape.lineTo(-sw + sr, sh);
    slabShape.quadraticCurveTo(-sw, sh, -sw, sh - sr);
    slabShape.lineTo(-sw, -sh + sr);
    slabShape.quadraticCurveTo(-sw, -sh, -sw + sr, -sh);

    const slabGeo = track(
      new THREE.ExtrudeGeometry(slabShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelSegments: 5,
        steps: 1,
        bevelSize: 0.035,
        bevelThickness: 0.035,
        curveSegments: 16,
      })
    );
    slabGeo.center();

    const capsuleGeo = track(new THREE.CapsuleGeometry(0.18, 0.22, 14, 24));
    const seamBandGeo = track(new THREE.TorusGeometry(0.185, 0.014, 10, 32));
    const studGeo = track(new THREE.SphereGeometry(0.045, 16, 14));

    const nodes: CapNode[] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const group = new THREE.Group();
      if (i === 0) {
        const core = new THREE.Mesh(coreGeo, materials.sunAlabaster);
        core.castShadow = true;
        core.receiveShadow = true;
        const collar = new THREE.Mesh(coreCollarGeo, materials.plumAnodized);
        collar.rotation.x = Math.PI / 2;
        const glow = new THREE.PointLight(0xffea8a, 1.4, 3.6, 2);
        group.add(core, collar, glow);
      } else if (i % 2 === 1) {
        const mat = i === 1 ? materials.plumCeramic : materials.bonePorcelain;
        const slab = new THREE.Mesh(slabGeo, mat);
        slab.castShadow = true;
        slab.receiveShadow = true;
        const stud = new THREE.Mesh(studGeo, i === 1 ? materials.sunBrassTrim : materials.plumAnodized);
        stud.position.set(0.22, 0.12, 0.11);
        group.add(slab, stud);
      } else {
        const mat = i === 2 ? materials.warmLimestone : materials.plumCeramic;
        const cap = new THREE.Mesh(capsuleGeo, mat);
        cap.castShadow = true;
        cap.receiveShadow = true;
        const band = new THREE.Mesh(seamBandGeo, materials.sunBrassTrim);
        band.rotation.x = Math.PI / 2;
        group.add(cap, band);
      }

      const initPos = new THREE.Vector3();
      const initRot = new THREE.Vector3();
      const initScale = computeCapabilityPose(
        formationRef.current,
        i,
        0,
        scrollProgressRef.current ?? 0.5,
        initPos,
        initRot
      );
      group.position.copy(initPos);
      group.rotation.set(initRot.x, initRot.y, initRot.z);
      group.scale.setScalar(initScale);
      stage.add(group);

      nodes.push({
        mesh: group,
        pos: initPos,
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(initRot.x, initRot.y, initRot.z),
        rotVel: new THREE.Vector3(),
        scale: initScale,
        radius: i === 0 ? 0.46 : 0.34,
      });
    }

    // Feathered contact shadow under assembly
    const shadowGeo = track(new THREE.PlaneGeometry(3.8, 3.8));
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -1.48, 0);
    scene.add(shadowDisc);

    // Tactile wave impulse
    triggerWaveRef.current = () => {
      nodes.forEach((n, idx) => {
        const angle = (idx / NODE_COUNT) * Math.PI * 2;
        n.vel.x += Math.cos(angle) * 0.045;
        n.vel.y += (idx % 2 === 0 ? 1 : -1) * 0.04;
        n.vel.z += Math.sin(angle) * 0.045;
        n.rotVel.set(0.04, 0.06, -0.03);
      });
    };

    // Drag to orbit + click to pulse
    let dragActive = false;
    let dragMoved = false;
    let lastX = 0;
    let lastY = 0;
    let orbitYaw = 0;
    let orbitPitch = 0.08;
    let targetYaw = 0;
    let targetPitch = 0.08;
    let isVisible = true;

    const resize = () => {
      const w = Math.max(container.clientWidth, 40);
      const h = Math.max(container.clientHeight, 40);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      dragActive = true;
      dragMoved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragActive) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw += dx * 0.008;
      targetPitch = Math.max(-0.55, Math.min(0.65, targetPitch + dy * 0.006));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dragActive) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        dragActive = false;
      }
      if (!dragMoved) {
        triggerWaveRef.current?.();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastMs = performance.now();
    let elapsed = 0;
    let smoothScroll = scrollProgressRef.current ?? 0.5;

    const animate = (nowMs: number) => {
      if (disposed) return;
      const dt = Math.min((nowMs - lastMs) * 0.001, 0.05);
      lastMs = nowMs;
      if (!prefersReducedMotion) elapsed += dt;

      if (isVisible) {
        const rawScroll = scrollProgressRef.current ?? 0.5;
        smoothScroll += (rawScroll - smoothScroll) * 0.1;

        orbitYaw += (targetYaw - orbitYaw) * 0.1;
        orbitPitch += (targetPitch - orbitPitch) * 0.1;

        // Scroll drives gentle studio turn & vertical poise
        const scrollYaw = (smoothScroll - 0.5) * 1.15;
        const scrollLift = (0.5 - smoothScroll) * 0.45;
        stage.rotation.y = orbitYaw + scrollYaw + Math.sin(elapsed * 0.35) * 0.12;
        stage.rotation.x = orbitPitch + (smoothScroll - 0.5) * 0.22;
        stage.position.y = scrollLift * 0.35;

        guideRing.rotation.z = elapsed * 0.22 + smoothScroll * 1.8;
        const ringScale = 0.88 + Math.sin(smoothScroll * Math.PI) * 0.16;
        guideRing.scale.setScalar(ringScale);

        const form = formationRef.current;

        // Spring motion toward target poses
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const targetScale = computeCapabilityPose(
            form,
            i,
            elapsed,
            smoothScroll,
            _tPos,
            _tRot
          );
          n.vel.x += (_tPos.x - n.pos.x) * 0.085;
          n.vel.y += (_tPos.y - n.pos.y) * 0.085;
          n.vel.z += (_tPos.z - n.pos.z) * 0.085;
          n.vel.multiplyScalar(0.8);
          n.pos.add(n.vel);

          n.rotVel.x += (_tRot.x - n.rot.x) * 0.08;
          n.rotVel.y += (_tRot.y - n.rot.y) * 0.08;
          n.rotVel.z += (_tRot.z - n.rot.z) * 0.08;
          n.rotVel.multiplyScalar(0.8);
          n.rot.x += n.rotVel.x;
          n.rot.y += n.rotVel.y;
          n.rot.z += n.rotVel.z;

          n.scale += (targetScale - n.scale) * 0.12;
        }

        // 3-pass rigid-body separation + elastic bounce so modules never clip into each other
        for (let pass = 0; pass < 3; pass++) {
          for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
              const b = nodes[j];
              _diff.subVectors(b.pos, a.pos);
              const dist = _diff.length();
              const minDist = a.radius * a.scale + b.radius * b.scale + 0.03;
              if (dist < minDist && dist > 0.0001) {
                const overlap = minDist - dist;
                _diff.multiplyScalar(1 / dist);
                a.pos.addScaledVector(_diff, -overlap * 0.5);
                b.pos.addScaledVector(_diff, overlap * 0.5);

                const relVelN =
                  (b.vel.x - a.vel.x) * _diff.x +
                  (b.vel.y - a.vel.y) * _diff.y +
                  (b.vel.z - a.vel.z) * _diff.z;
                if (relVelN < 0) {
                  const imp = -(1 + 0.72) * relVelN * 0.5;
                  a.vel.addScaledVector(_diff, -imp);
                  b.vel.addScaledVector(_diff, imp);
                }
              }
            }
          }
        }

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.mesh.position.copy(n.pos);
          n.mesh.rotation.copy(n.rot);
          n.mesh.scale.setScalar(n.scale);
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        timerId = window.setTimeout(() => {
          rafId = window.requestAnimationFrame(animate);
        }, 42);
      } else {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      disposables.forEach((d) => d.dispose());
      lighting.dispose();
      materials.dispose();
      textures.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      className={`w-full h-full select-none touch-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
};
