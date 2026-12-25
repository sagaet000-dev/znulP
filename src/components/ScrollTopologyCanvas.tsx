import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPlunzMaterials,
  createStudioTextures,
  detectSoftwareGl,
  setupStudioLighting,
} from '../three/studioSetup';

export type TopologyMode = 'modularity' | 'concurrency' | 'dataflow' | 'calm';

interface ScrollTopologyCanvasProps {
  mode: TopologyMode;
  scrollProgressRef?: React.RefObject<number>;
  className?: string;
}

interface PillarCell {
  group: THREE.Group;
  cap: THREE.Mesh;
  gx: number;
  gz: number;
  baseX: number;
  baseZ: number;
  height: number;
  heightVel: number;
  tiltX: number;
  tiltZ: number;
  distFromCenter: number;
}

const GRID = 5;
const SPACING = 0.56;
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _cursor3D = new THREE.Vector3(99, 0, 99);

/**
 * Interactive 3D Ceramic Architectural Lattice:
 * 25 precision-machined ceramic & brass columns surrounding a floating sunlit focal prism.
 * Responds fluidly to scroll choreography, 3D cursor proximity waves, clicks, and 4 architectural topologies.
 */
export const ScrollTopologyCanvas: React.FC<ScrollTopologyCanvasProps> = ({
  mode,
  scrollProgressRef,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<TopologyMode>(mode);
  const scrollRef = useRef<React.RefObject<number> | undefined>(scrollProgressRef);
  const rippleTriggerRef = useRef<((x: number, z: number) => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    rippleTriggerRef.current?.(0, 0);
  }, [mode]);

  useEffect(() => {
    scrollRef.current = scrollProgressRef;
  }, [scrollProgressRef]);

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
    renderer.toneMappingExposure = 1.07;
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
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 45);
    camera.position.set(3.4, 3.35, 3.8);
    camera.lookAt(0, 0.12, 0);

    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures);
    const lighting = setupStudioLighting(scene, renderer, isSoftwareGl);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const stage = new THREE.Group();
    scene.add(stage);

    // Architectural stone plinth framing the 5x5 matrix
    const baseShape = new THREE.Shape();
    const bs = 1.62;
    const br = 0.24;
    baseShape.moveTo(-bs + br, -bs);
    baseShape.lineTo(bs - br, -bs);
    baseShape.quadraticCurveTo(bs, -bs, bs, -bs + br);
    baseShape.lineTo(bs, bs - br);
    baseShape.quadraticCurveTo(bs, bs, bs - br, bs);
    baseShape.lineTo(-bs + br, bs);
    baseShape.quadraticCurveTo(-bs, bs, -bs, bs - br);
    baseShape.lineTo(-bs, -bs + br);
    baseShape.quadraticCurveTo(-bs, -bs, -bs + br, -bs);

    const plinthGeo = track(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        curveSegments: 16,
      })
    );
    plinthGeo.rotateX(Math.PI / 2);
    plinthGeo.center();
    const plinth = new THREE.Mesh(plinthGeo, materials.warmLimestone);
    plinth.position.y = -0.58;
    plinth.receiveShadow = true;
    stage.add(plinth);

    // Precision chamfered square column + satin cap geometry
    const colShape = new THREE.Shape();
    const cs = 0.19;
    const cr = 0.055;
    colShape.moveTo(-cs + cr, -cs);
    colShape.lineTo(cs - cr, -cs);
    colShape.quadraticCurveTo(cs, -cs, cs, -cs + cr);
    colShape.lineTo(cs, cs - cr);
    colShape.quadraticCurveTo(cs, cs, cs - cr, cs);
    colShape.lineTo(-cs + cr, cs);
    colShape.quadraticCurveTo(-cs, cs, -cs, cs - cr);
    colShape.lineTo(-cs, -cs + cr);
    colShape.quadraticCurveTo(-cs, -cs, -cs + cr, -cs);

    const pillarGeo = track(
      new THREE.ExtrudeGeometry(colShape, {
        depth: 0.85,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.024,
        bevelThickness: 0.024,
        curveSegments: 12,
      })
    );
    pillarGeo.rotateX(-Math.PI / 2);
    pillarGeo.translate(0, -0.42, 0);

    const capGeo = track(new THREE.CylinderGeometry(0.115, 0.135, 0.045, 24));
    const brassRingGeo = track(new THREE.TorusGeometry(0.125, 0.009, 10, 28));

    const cells: PillarCell[] = [];
    const half = (GRID - 1) * 0.5;
    for (let gx = 0; gx < GRID; gx++) {
      for (let gz = 0; gz < GRID; gz++) {
        const bx = (gx - half) * SPACING;
        const bz = (gz - half) * SPACING;
        const isCenter = gx === 2 && gz === 2;
        const isDiag = Math.abs(gx - 2) === Math.abs(gz - 2);

        const group = new THREE.Group();
        const bodyMat = isCenter
          ? materials.sunAlabaster
          : isDiag
          ? materials.plumCeramic
          : materials.bonePorcelain;
        const body = new THREE.Mesh(pillarGeo, bodyMat);
        body.castShadow = true;
        body.receiveShadow = true;

        const capMat = isCenter
          ? materials.sunBrassTrim
          : isDiag
          ? materials.sunAlabaster
          : materials.plumAnodized;
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 0.46;
        cap.castShadow = true;

        const ring = new THREE.Mesh(brassRingGeo, materials.sunBrassTrim);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.445;

        group.add(body, cap, ring);
        group.position.set(bx, -0.42, bz);
        stage.add(group);

        cells.push({
          group,
          cap,
          gx,
          gz,
          baseX: bx,
          baseZ: bz,
          height: 0.2,
          heightVel: 0,
          tiltX: 0,
          tiltZ: 0,
          distFromCenter: Math.hypot(gx - 2, gz - 2),
        });
      }
    }

    // Floating sunlit studio beacon above the center column
    const beaconGroup = new THREE.Group();
    const beaconCore = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.22, 3)),
      materials.sunAlabaster
    );
    beaconCore.castShadow = true;
    const beaconHalo = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.36, 0.012, 12, 48)),
      materials.sunBrassTrim
    );
    beaconHalo.rotation.x = Math.PI * 0.42;
    const beaconLight = new THREE.PointLight(0xffea8a, 1.8, 5, 2);
    beaconGroup.add(beaconCore, beaconHalo, beaconLight);
    beaconGroup.position.set(0, 1.05, 0);
    stage.add(beaconGroup);

    // Contact shadow disc
    const shadowGeo = track(new THREE.PlaneGeometry(5.2, 5.2));
    const shadowMat = track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -0.7;
    scene.add(shadowDisc);

    // Click/mode ripple impulse
    rippleTriggerRef.current = (ox: number, oz: number) => {
      for (const c of cells) {
        const d = Math.hypot(c.baseX - ox, c.baseZ - oz);
        c.heightVel += Math.max(0.03, 0.14 - d * 0.045);
      }
    };

    let isVisible = true;
    let pointerInside = false;
    let isDragging = false;
    let dragMoved = false;
    let lastX = 0;
    let orbitYaw = 0;
    let targetYaw = 0;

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

    const updatePointer3D = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      _raycaster.ray.intersectPlane(_hitPlane, _cursor3D);
    };

    const onPointerEnter = () => {
      pointerInside = true;
    };
    const onPointerLeave = () => {
      pointerInside = false;
      isDragging = false;
      _cursor3D.set(99, 0, 99);
    };
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      lastX = e.clientX;
      updatePointer3D(e);
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      updatePointer3D(e);
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 4) dragMoved = true;
      lastX = e.clientX;
      targetYaw += dx * 0.008;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (isDragging) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        isDragging = false;
      }
      if (!dragMoved) {
        updatePointer3D(e);
        rippleTriggerRef.current?.(_cursor3D.x, _cursor3D.z);
      }
    };

    canvas.addEventListener('pointerenter', onPointerEnter);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastMs = performance.now();
    let elapsed = 0;
    let smoothScroll = scrollRef.current?.current ?? 0.5;

    const animate = (nowMs: number) => {
      if (disposed) return;
      const dt = Math.min((nowMs - lastMs) * 0.001, 0.05);
      lastMs = nowMs;
      if (!prefersReducedMotion) elapsed += dt;

      if (isVisible) {
        const rawScroll = scrollRef.current?.current ?? 0.5;
        smoothScroll += (rawScroll - smoothScroll) * 0.09;

        orbitYaw += (targetYaw - orbitYaw) * 0.1;
        const scrollTurn = (smoothScroll - 0.5) * 0.95;
        stage.rotation.y = orbitYaw + scrollTurn + Math.sin(elapsed * 0.25) * 0.08;

        // Transform cursor into stage local space for accurate proximity lift
        const cosY = Math.cos(-stage.rotation.y);
        const sinY = Math.sin(-stage.rotation.y);
        const localCurX = _cursor3D.x * cosY - _cursor3D.z * sinY;
        const localCurZ = _cursor3D.x * sinY + _cursor3D.z * cosY;

        const m = modeRef.current;

        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          let targetH = 0.15;

          if (m === 'modularity') {
            // Stepped isometric terrace rising smoothly toward center
            const terrace = 0.56 - c.distFromCenter * 0.19;
            targetH = terrace + Math.sin(elapsed * 1.4 + c.gx * 0.7 + c.gz * 0.7 + smoothScroll * 3.0) * 0.09;
          } else if (m === 'concurrency') {
            // Energetic multi-peak wave propagation
            targetH =
              0.24 +
              Math.sin(elapsed * 2.8 - c.distFromCenter * 1.7 + smoothScroll * 4.0) * 0.28;
          } else if (m === 'dataflow') {
            // Directional diagonal pipeline streams
            targetH =
              0.22 +
              Math.sin(elapsed * 2.4 - (c.gx + c.gz) * 0.85 + smoothScroll * 3.6) * 0.25 +
              (c.gx === c.gz ? 0.14 : 0);
          } else {
            // Calm minimalist equilibrium dome
            targetH =
              0.12 +
              Math.exp(-c.distFromCenter * c.distFromCenter * 0.35) * 0.42 +
              Math.sin(elapsed * 0.9 + c.distFromCenter) * 0.04;
          }

          // Cursor proximity magnetic lift
          if (pointerInside) {
            const dCur = Math.hypot(c.baseX - localCurX, c.baseZ - localCurZ);
            if (dCur < 1.15) {
              const boost = Math.pow(1 - dCur / 1.15, 2) * 0.42;
              targetH += boost;
              const ttx = (c.baseZ - localCurZ) * boost * 0.3;
              const ttz = -(c.baseX - localCurX) * boost * 0.3;
              c.tiltX += (ttx - c.tiltX) * 0.18;
              c.tiltZ += (ttz - c.tiltZ) * 0.18;
            } else {
              c.tiltX *= 0.88;
              c.tiltZ *= 0.88;
            }
          } else {
            c.tiltX *= 0.88;
            c.tiltZ *= 0.88;
          }

          c.heightVel += (targetH - c.height) * 0.12;
          c.heightVel *= 0.78;
          c.height += c.heightVel;

          c.group.position.y = -0.35 + c.height;
          c.group.rotation.x = c.tiltX;
          c.group.rotation.z = c.tiltZ;
        }

        // Beacon hovers over center column height
        const centerCell = cells[12];
        const beaconY = (centerCell ? centerCell.group.position.y : 0) + 1.08 + Math.sin(elapsed * 2.1) * 0.07;
        beaconGroup.position.y += (beaconY - beaconGroup.position.y) * 0.14;
        beaconCore.rotation.y = elapsed * 0.6;
        beaconCore.rotation.x = Math.sin(elapsed * 0.8) * 0.2;
        beaconHalo.rotation.z = elapsed * 1.1;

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
      canvas.removeEventListener('pointerenter', onPointerEnter);
      canvas.removeEventListener('pointerleave', onPointerLeave);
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
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D architectural topology matrix"
      className={`w-full h-full select-none touch-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
};
