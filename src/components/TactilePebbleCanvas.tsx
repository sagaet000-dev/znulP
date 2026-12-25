import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Language } from '../types';
import {
  createPlunzMaterials,
  createStudioTextures,
  detectSoftwareGl,
  setupStudioLighting,
} from '../three/studioSetup';
import { createHeroSculptureActors, SculptedActor } from '../three/sculptures';

export type SculptureMode = 'equilibrium' | 'emblem' | 'orbit';

interface TargetPose {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

const MODE_POSES: Record<SculptureMode, Record<string, TargetPose>> = {
  equilibrium: {
    'limestone-base': { pos: [-0.05, -1.16, -0.14], rot: [0.08, -0.24, -0.04], scale: 1.0 },
    'plunz-cradle': { pos: [-0.46, 0.14, 0.08], rot: [0.06, 0.28, -0.1], scale: 1.0 },
    'sun-droplet': { pos: [0.88, 0.22, 0.3], rot: [0.08, -0.24, -0.14], scale: 1.0 },
    'porcelain-capsule': { pos: [-0.14, 1.32, -0.06], rot: [0.16, -0.35, 1.32], scale: 1.0 },
    'basalt-counterweight': { pos: [-1.46, -0.52, 0.36], rot: [0.26, 0.44, -0.18], scale: 1.0 },
  },
  emblem: {
    // True 3D Plunz Labs emblem formation: droplet nestles cleanly inside the open crescent hollow with zero clipping
    'plunz-cradle': { pos: [-0.24, 0.08, 0.14], rot: [0.04, 0.14, 0.02], scale: 1.18 },
    'sun-droplet': { pos: [0.46, 0.12, 0.22], rot: [0.02, -0.08, 0.02], scale: 1.04 },
    'limestone-base': { pos: [0.04, -1.36, -0.36], rot: [0.06, -0.18, 0.0], scale: 0.9 },
    'porcelain-capsule': { pos: [-1.42, 1.08, -0.54], rot: [0.22, 0.4, 0.95], scale: 0.72 },
    'basalt-counterweight': { pos: [1.46, -0.82, -0.36], rot: [0.35, -0.4, 0.25], scale: 0.78 },
  },
  orbit: {
    'limestone-base': { pos: [0.0, -0.14, -0.32], rot: [0.22, 0.15, -0.08], scale: 0.86 },
    'plunz-cradle': { pos: [-1.06, 0.48, 0.26], rot: [0.18, 0.55, -0.24], scale: 0.9 },
    'sun-droplet': { pos: [1.1, 0.48, 0.36], rot: [-0.12, -0.35, 0.2], scale: 1.0 },
    'porcelain-capsule': { pos: [0.68, -0.96, 0.24], rot: [0.32, 0.6, 1.12], scale: 0.9 },
    'basalt-counterweight': { pos: [-1.02, -0.92, 0.48], rot: [0.48, -0.3, 0.36], scale: 0.94 },
  },
};

// Pre-allocated scratch math helpers — zero GC allocations in render loop
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _worldA = new THREE.Vector3();
const _worldB = new THREE.Vector3();
const _relVel = new THREE.Vector3();
const _contactPt = new THREE.Vector3();
const _armA = new THREE.Vector3();
const _armB = new THREE.Vector3();
const _torque = new THREE.Vector3();
const _quatA = new THREE.Quaternion();
const _quatB = new THREE.Quaternion();
const _planeNormal = new THREE.Vector3();
const _dragPlane = new THREE.Plane();
const _hitPoint = new THREE.Vector3();
const _ndc = new THREE.Vector2();

interface TactilePebbleCanvasProps {
  language?: Language;
  className?: string;
  showControls?: boolean;
  externalMode?: SculptureMode;
  onModeChange?: (mode: SculptureMode) => void;
  scrollProgressRef?: React.RefObject<number>;
}

export const TactilePebbleCanvas: React.FC<TactilePebbleCanvasProps> = ({
  language = 'tr',
  className = '',
  showControls = true,
  externalMode,
  onModeChange,
  scrollProgressRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [internalMode, setInternalMode] = useState<SculptureMode>('equilibrium');
  const mode = externalMode ?? internalMode;
  const setMode = (next: SculptureMode) => {
    setInternalMode(next);
    onModeChange?.(next);
  };
  const [cursorStyle, setCursorStyle] = useState<'grab' | 'grabbing' | 'default'>('default');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const modeRef = useRef<SculptureMode>('equilibrium');
  const scrollRef = useRef<React.RefObject<number> | undefined>(scrollProgressRef);
  const pulseTriggerRef = useRef<(() => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scrollRef.current = scrollProgressRef;
  }, [scrollProgressRef]);

  useEffect(() => {
    modeRef.current = mode;
    if (mode === 'emblem') {
      resetCameraRef.current?.();
    }
  }, [mode]);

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
      setWebglUnavailable(true);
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
    canvas.style.touchAction = 'none';
    container.appendChild(canvas);

    // Scene & Architectural Camera (portrait lens 32deg FOV for zero wide-angle distortion)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);

    // Camera spherical orbit coordinates for smooth 3D inspection
    const camState = {
      azimuth: 0.12,
      polar: 1.46,
      targetAzimuth: 0.12,
      targetPolar: 1.46,
      radius: 6.4,
    };

    resetCameraRef.current = () => {
      camState.targetAzimuth = 0.08;
      camState.targetPolar = 1.5;
    };

    // Studio IBL + Lights + Procedural Textures + Materials
    const studioLight = setupStudioLighting(scene, renderer, isSoftwareGl);
    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures);

    // Sculpted 5-piece composite 3D hero actors
    const sculptureRoot = new THREE.Group();
    scene.add(sculptureRoot);
    const { actors, dispose: disposeGeometries } = createHeroSculptureActors(materials);
    actors.forEach((a) => sculptureRoot.add(a.group));

    // Grounded studio floor shadow catcher + subtle feathered AO contact disc
    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.13, color: 0x534d5b });
    const shadowFloor = new THREE.Mesh(floorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.68;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const aoGeo = new THREE.PlaneGeometry(4.2, 4.2);
    const aoMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const aoDisc = new THREE.Mesh(aoGeo, aoMat);
    aoDisc.rotation.x = -Math.PI / 2;
    aoDisc.position.y = -1.66;
    scene.add(aoDisc);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize observer
    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      camera.aspect = w / h;
      // Gently adjust framing distance on narrower viewports so nothing ever clips
      camState.radius = w < 420 ? 7.2 : 6.35;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Interaction state (Raycasting + 3D Drag + Background 3D Orbit)
    const raycaster = new THREE.Raycaster();
    const pointer = { nx: 0, ny: 0, tx: 0, ty: 0 };
    let hoveredActor: SculptedActor | null = null;
    let draggedActor: SculptedActor | null = null;
    let orbitingCamera = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let dragStartTime = 0;
    let dragMoved = false;
    let lastHoverRaycast = 0;
    const dragOffset = new THREE.Vector3();

    const findActorByObject = (obj: THREE.Object3D | null): SculptedActor | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData && typeof cur.userData.actorId === 'string') {
          return actors.find((a) => a.id === cur!.userData.actorId) ?? null;
        }
        cur = cur.parent;
      }
      return null;
    };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    pulseTriggerRef.current = () => {
      actors.forEach((a, idx) => {
        const angle = (idx / actors.length) * Math.PI * 2 + 0.5;
        a.vel.x += Math.cos(angle) * 0.14;
        a.vel.y += 0.08 + Math.sin(angle) * 0.06;
        a.vel.z += Math.sin(angle * 1.4) * 0.1;
        a.rotVel.set(
          (idx % 2 === 0 ? 1 : -1) * 0.14,
          (idx % 3 === 0 ? -1 : 1) * 0.18,
          (idx % 2 === 0 ? -1 : 1) * 0.12
        );
        a.scaleVel -= 0.06;
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(sculptureRoot.children, true);
      const hitActor = hits.length > 0 ? findActorByObject(hits[0].object) : null;

      lastClientX = e.clientX;
      lastClientY = e.clientY;
      dragStartTime = performance.now();
      dragMoved = false;

      if (hitActor) {
        draggedActor = hitActor;
        hoveredActor = hitActor;
        // Build camera-facing drag plane passing through the grabbed 3D actor
        camera.getWorldDirection(_planeNormal).negate();
        _dragPlane.setFromNormalAndCoplanarPoint(_planeNormal, hitActor.pos);
        if (raycaster.ray.intersectPlane(_dragPlane, _hitPoint)) {
          dragOffset.copy(hitActor.pos).sub(_hitPoint);
        } else {
          dragOffset.set(0, 0, 0);
        }
        hitActor.scaleVel += 0.04;
        setCursorStyle('grabbing');
      } else {
        orbitingCamera = true;
        setCursorStyle('grabbing');
      }

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic events
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Subtle global studio light & parallax response
      pointer.tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      pointer.ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));

      if (draggedActor) {
        dragMoved = true;
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(_ndc, camera);
        if (raycaster.ray.intersectPlane(_dragPlane, _hitPoint)) {
          _vecA.copy(_hitPoint).add(dragOffset);
          // Softly bound inside studio stage
          _vecA.x = Math.max(-2.1, Math.min(2.1, _vecA.x));
          _vecA.y = Math.max(-1.25, Math.min(1.65, _vecA.y));
          _vecA.z = Math.max(-1.4, Math.min(1.4, _vecA.z));

          _vecB.copy(_vecA).sub(draggedActor.pos);
          draggedActor.vel.copy(_vecB).multiplyScalar(0.45);
          draggedActor.pos.addScaledVector(_vecB, 0.52);

          // Real angular momentum from 3D drag motion
          draggedActor.rotVel.y += _vecB.x * 0.45;
          draggedActor.rotVel.x -= _vecB.y * 0.45;
        }
        return;
      }

      if (orbitingCamera) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        dragMoved = true;

        camState.targetAzimuth -= dx * 0.0085;
        camState.targetPolar = Math.max(0.82, Math.min(1.88, camState.targetPolar - dy * 0.0065));
        return;
      }

      // Throttled hover raycast (max ~24Hz)
      const now = performance.now();
      if (now - lastHoverRaycast < 42) return;
      lastHoverRaycast = now;

      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        if (hoveredActor) {
          hoveredActor = null;
          setCursorStyle('default');
        }
        return;
      }

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(sculptureRoot.children, true);
      const nextHover = hits.length > 0 ? findActorByObject(hits[0].object) : null;
      if (nextHover !== hoveredActor) {
        hoveredActor = nextHover;
        setCursorStyle(nextHover ? 'grab' : 'default');
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (draggedActor) {
        const elapsed = performance.now() - dragStartTime;
        // Quick tactile tap imparts satisfying 3D buoyant spin & pop
        if (!dragMoved || elapsed < 170) {
          draggedActor.vel.y += 0.11;
          draggedActor.rotVel.y += 0.24;
          draggedActor.rotVel.x += 0.1;
          draggedActor.scaleVel -= 0.12;
        }
        draggedActor = null;
        setCursorStyle(hoveredActor ? 'grab' : 'default');
      }
      if (orbitingCamera) {
        orbitingCamera = false;
        setCursorStyle('default');
      }
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Animation loop with software-WebGL afterDraw pacing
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
      const elapsed = clock.getElapsedTime();
      const stepScale = dt * 60;

      // Smooth pointer parallax & studio key-light drift
      pointer.nx = THREE.MathUtils.damp(pointer.nx, pointer.tx, 4.5, dt);
      pointer.ny = THREE.MathUtils.damp(pointer.ny, pointer.ty, 4.5, dt);

      studioLight.keyLight.position.x = -4.2 + pointer.nx * 1.1;
      studioLight.keyLight.position.y = 6.8 - pointer.ny * 0.65;

      // Smooth camera spherical orbit + gentle pointer framing parallax + scroll choreography
      camState.azimuth = THREE.MathUtils.damp(camState.azimuth, camState.targetAzimuth, 5.2, dt);
      camState.polar = THREE.MathUtils.damp(camState.polar, camState.targetPolar, 5.2, dt);

      const rawScroll = scrollRef.current?.current ?? 0;
      const scrollOrbit = prefersReducedMotion ? 0 : rawScroll * 0.44;
      const scrollTilt = prefersReducedMotion ? 0 : -rawScroll * 0.13;

      const finalAz = camState.azimuth + scrollOrbit + (prefersReducedMotion ? 0 : pointer.nx * 0.14);
      const finalPol = Math.max(
        0.55,
        Math.min(1.85, camState.polar + scrollTilt + (prefersReducedMotion ? 0 : pointer.ny * 0.08))
      );

      camera.position.set(
        Math.sin(finalPol) * Math.sin(finalAz) * camState.radius,
        Math.cos(finalPol) * camState.radius + 0.08 + rawScroll * 0.28,
        Math.sin(finalPol) * Math.cos(finalAz) * camState.radius
      );
      camera.lookAt(0, -0.06 + rawScroll * 0.12, 0);

      const activeMode = modeRef.current;
      const targets = MODE_POSES[activeMode];

      // 1. Update spring kinematics for each 3D ceramic actor
      for (const a of actors) {
        const pose = targets[a.id];
        _vecA.set(pose.pos[0], pose.pos[1], pose.pos[2]);

        if (!prefersReducedMotion) {
          if (activeMode === 'orbit') {
            a.orbitAngle += dt * a.orbitSpeed;
            _vecA.x += Math.cos(a.orbitAngle) * a.orbitRadius;
            _vecA.y += Math.sin(a.orbitAngle * 1.15) * a.orbitRadius * 0.55;
            _vecA.z += Math.sin(a.orbitAngle) * a.orbitRadius * 0.7;
          } else {
            // Subtle breathing micro-levitation
            _vecA.y += Math.sin(elapsed * 0.95 + a.phase) * 0.045;
            _vecA.x += Math.cos(elapsed * 0.65 + a.phase) * 0.02;
          }
        }

        const isDragged = draggedActor === a;
        const isHovered = hoveredActor === a;
        a.elevation = THREE.MathUtils.damp(a.elevation, isDragged ? 1 : isHovered ? 0.35 : 0, 10, dt);

        if (!isDragged) {
          const stiffness = activeMode === 'emblem' ? 0.062 : 0.048;
          const damping = Math.pow(0.84, stepScale);

          _vecB.copy(_vecA).sub(a.pos).multiplyScalar(stiffness * stepScale);
          a.vel.add(_vecB).multiplyScalar(damping);
          a.pos.addScaledVector(a.vel, stepScale);
        }

        // Smooth 3D angular spring toward target orientation + gentle sculptural spin in orbit mode
        const targetRx = pose.rot[0] + (activeMode === 'orbit' ? Math.sin(elapsed * 0.5 + a.phase) * 0.25 : 0);
        const targetRy = pose.rot[1] + (activeMode === 'orbit' ? elapsed * 0.35 * a.orbitSpeed : 0);
        const targetRz = pose.rot[2];

        const rotDamp = Math.pow(0.84, stepScale);
        a.rotVel.x = (a.rotVel.x + (targetRx - a.rot.x) * 0.055 * stepScale) * rotDamp;
        a.rotVel.y = (a.rotVel.y + (targetRy - a.rot.y) * 0.055 * stepScale) * rotDamp;
        a.rotVel.z = (a.rotVel.z + (targetRz - a.rot.z) * 0.055 * stepScale) * rotDamp;

        a.rot.x += a.rotVel.x * stepScale;
        a.rot.y += a.rotVel.y * stepScale;
        a.rot.z += a.rotVel.z * stepScale;

        // Subtle tactile hover/grab scale spring
        const targetScale = pose.scale * (isDragged ? 1.055 : isHovered ? 1.03 : 1.0);
        a.scaleVel = (a.scaleVel + (targetScale - a.scale) * 0.12 * stepScale) * Math.pow(0.78, stepScale);
        a.scale += a.scaleVel * stepScale;
      }

      // 2. Hard 3D rigid-body compound-sphere collision + elastic bounce solver (4 iterations -> zero clipping!)
      const COLLISION_PADDING = 0.035;
      const RESTITUTION = 0.78;
      const FLOOR_Y = -1.66;

      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < actors.length; i++) {
          const a = actors[i];
          _quatA.setFromEuler(a.rot);

          for (let j = i + 1; j < actors.length; j++) {
            const b = actors[j];
            _quatB.setFromEuler(b.rot);

            for (let si = 0; si < a.localSpheres.length; si++) {
              const spA = a.localSpheres[si];
              _worldA
                .copy(spA.offset)
                .multiplyScalar(a.scale)
                .applyQuaternion(_quatA)
                .add(a.pos);
              const rA = spA.radius * a.scale;

              for (let sj = 0; sj < b.localSpheres.length; sj++) {
                const spB = b.localSpheres[sj];
                _worldB
                  .copy(spB.offset)
                  .multiplyScalar(b.scale)
                  .applyQuaternion(_quatB)
                  .add(b.pos);
                const rB = spB.radius * b.scale;

                _vecC.copy(_worldB).sub(_worldA);
                const distSq = _vecC.lengthSq();
                const minDist = rA + rB + COLLISION_PADDING;

                if (distSq < minDist * minDist) {
                  const dist = Math.sqrt(distSq) || 0.0001;
                  // Collision normal pointing from A -> B
                  _vecC.divideScalar(dist);
                  const penetration = minDist - dist;

                  const aDragged = draggedActor === a;
                  const bDragged = draggedActor === b;
                  const invMassA = aDragged ? 0.14 / a.mass : 1 / a.mass;
                  const invMassB = bDragged ? 0.14 / b.mass : 1 / b.mass;
                  const invMassSum = invMassA + invMassB;

                  // (a) Immediate hard positional de-penetration so meshes NEVER clip into each other
                  const pushA = penetration * (invMassA / invMassSum);
                  const pushB = penetration * (invMassB / invMassSum);
                  a.pos.addScaledVector(_vecC, -pushA);
                  b.pos.addScaledVector(_vecC, pushB);

                  // (b) True Newton elastic bounce impulse on the first contact pass
                  if (iter === 0) {
                    _relVel.copy(b.vel).sub(a.vel);
                    const velAlongNormal = _relVel.dot(_vecC);

                    if (velAlongNormal < 0.002) {
                      // Ensure even gentle touches bounce crisply like hard ceramic
                      const approachSpeed = Math.min(velAlongNormal, -0.014);
                      const impulseMag = (-(1 + RESTITUTION) * approachSpeed) / invMassSum;

                      if (!aDragged) {
                        a.vel.addScaledVector(_vecC, -impulseMag * invMassA);
                      }
                      if (!bDragged) {
                        b.vel.addScaledVector(_vecC, impulseMag * invMassB);
                      }

                      // (c) Realistic grazing-impact spin torque (lever arm × impulse)
                      _contactPt
                        .copy(_worldA)
                        .addScaledVector(_vecC, rA);
                      _armA.copy(_contactPt).sub(a.pos);
                      _armB.copy(_contactPt).sub(b.pos);

                      const torqueStrength = Math.min(0.22, impulseMag * 0.85);
                      _torque.crossVectors(_armA, _vecC).multiplyScalar(-torqueStrength * invMassA);
                      a.rotVel.add(_torque);

                      _torque.crossVectors(_armB, _vecC).multiplyScalar(torqueStrength * invMassB);
                      b.rotVel.add(_torque);

                      // Tactile ceramic impact micro-rebound
                      const hitEnergy = Math.min(0.06, Math.abs(approachSpeed) * 0.45);
                      a.scaleVel -= hitEnergy * 0.5;
                      b.scaleVel -= hitEnergy * 0.5;
                    }
                  }
                }
              }
            }
          }
        }

        // Studio floor contact & crisp bounce (never sink beneath floor shadow plane)
        for (let i = 0; i < actors.length; i++) {
          const a = actors[i];
          _quatA.setFromEuler(a.rot);
          for (let si = 0; si < a.localSpheres.length; si++) {
            const sp = a.localSpheres[si];
            _worldA
              .copy(sp.offset)
              .multiplyScalar(a.scale)
              .applyQuaternion(_quatA)
              .add(a.pos);
            const bottomY = _worldA.y - sp.radius * a.scale;
            if (bottomY < FLOOR_Y) {
              a.pos.y += FLOOR_Y - bottomY;
              if (a.vel.y < 0) {
                a.vel.y = -a.vel.y * 0.62;
              }
            }
          }
        }
      }

      // 3. Apply transforms to Three.js Groups
      for (const a of actors) {
        a.group.position.set(a.pos.x, a.pos.y + a.elevation * 0.08, a.pos.z);
        a.group.rotation.copy(a.rot);
        a.group.scale.setScalar(a.scale);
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
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      disposeGeometries();
      floorGeo.dispose();
      shadowFloorMat.dispose();
      aoGeo.dispose();
      aoMat.dispose();
      materials.dispose();
      textures.dispose();
      studioLight.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const labels =
    language === 'tr'
      ? {
          equilibrium: 'Denge',
          emblem: 'Amblem',
          orbit: 'Yörünge',
          pulse: 'Hareketlendir',
          hint: 'Parçaları sürükleyin · Boş alandan 3B döndürün',
        }
      : {
          equilibrium: 'Equilibrium',
          emblem: 'Emblem',
          orbit: 'Orbit',
          pulse: 'Pulse',
          hint: 'Drag sculptures · Orbit in 3D space',
        };

  return (
    <div className={`relative flex flex-col h-full ${className}`}>
      <div
        ref={mountRef}
        style={{ cursor: cursorStyle }}
        className="relative flex-1 min-h-[340px] sm:min-h-[430px] select-none"
        aria-label="Interactive Three.js 3D matte ceramic sculpture"
      >
        {webglUnavailable && (
          <div className="w-full h-full flex items-center justify-center rounded-3xl bg-[#F4F3EF] text-[14px] text-[#534D5B]/60">
            plunz labs · 3D studio
          </div>
        )}
      </div>

      {showControls && (
        <div className="pt-3 flex flex-wrap items-center justify-between gap-3 hairline-t">
          <div className="flex items-center gap-1" role="group" aria-label="3D Sculpture mode">
            {(['equilibrium', 'emblem', 'orbit'] as SculptureMode[]).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`px-3 py-1.5 text-[12px] font-tech font-semibold tracking-[0.08em] rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#FFEA8A] text-[#534D5B]'
                      : 'text-[#534D5B]/55 hover:text-[#534D5B] hover:bg-[#F4F3EF]'
                  }`}
                >
                  {labels[m].toUpperCase()}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => pulseTriggerRef.current?.()}
              className="px-3 py-1.5 text-[12px] font-tech font-semibold tracking-[0.08em] text-[#534D5B]/55 hover:text-[#534D5B] hover:bg-[#F4F3EF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {labels.pulse.toUpperCase()}
            </button>
          </div>
          <span className="text-[12px] text-[#534D5B]/45 hidden sm:inline">{labels.hint}</span>
        </div>
      )}
    </div>
  );
};
