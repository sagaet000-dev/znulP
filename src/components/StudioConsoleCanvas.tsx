import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPlunzMaterials,
  createRoundedRectShape,
  createStudioTextures,
  detectRenderProfile,
  drawConsoleDisplay,
  scheduleAfterDraw,
  setupStudioLighting,
} from '../three/studioSetup';

export type TopologyMode = 'modularity' | 'concurrency' | 'dataflow' | 'calm';

interface StudioConsoleCanvasProps {
  mode: TopologyMode;
  scrollProgressRef?: React.RefObject<number>;
  className?: string;
}

const _colorTmp = new THREE.Color();

/**
 * Frameless, Mobile-Optimized Real-World 3D Swiss Architectural Hardware Control Console.
 * Directly synchronized with the 4 Engineering Topology modes (Modularity, Concurrency, Data Flow, Calm):
 * - Live editorial OLED graphic display redrawing in sync with mode
 * - 4 motorized diamond-knurled brass rotary encoders turning to calibrated detents
 * - 6 motorized linear architectural faders gliding smoothly across recessed tracks
 * - 12 tactile mechanical keys (InstancedMesh) with ripple press feedback on click
 * - Machined brass patch-bay jacks with curved braided patch cables
 */
export const StudioConsoleCanvas: React.FC<StudioConsoleCanvasProps> = ({
  mode,
  scrollProgressRef,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<TopologyMode>(mode);
  const scrollRef = useRef<React.RefObject<number> | undefined>(scrollProgressRef);
  const keyWaveRef = useRef<number>(0);

  useEffect(() => {
    modeRef.current = mode;
    keyWaveRef.current = 1;
  }, [mode]);

  useEffect(() => {
    scrollRef.current = scrollProgressRef;
  }, [scrollProgressRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const profile = detectRenderProfile();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !profile.isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(profile.maxPixelRatio);
    renderer.shadowMap.enabled = profile.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40);
    camera.position.set(1.65, 2.75, 3.85);
    camera.lookAt(0, 0.02, 0.05);

    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures, profile);
    const lighting = setupStudioLighting(scene, renderer, profile);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const consoleRoot = new THREE.Group();
    consoleRoot.position.set(0, -0.18, 0);
    scene.add(consoleRoot);

    // =========================================================================
    // 1. CNC UNIBODY CONSOLE CHASSIS (Angled Plum Tub + Porcelain Faceplate + Brass Trim)
    // =========================================================================
    const deckTiltGroup = new THREE.Group();
    deckTiltGroup.rotation.x = 0.16; // Ergonomic 9-degree studio tabletop slope
    consoleRoot.add(deckTiltGroup);

    const lowerTubGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(3.26, 2.02, 0.16), {
        depth: 0.22,
        bevelEnabled: true,
        bevelSegments: 5,
        bevelSize: 0.032,
        bevelThickness: 0.026,
        curveSegments: 16,
      })
    );
    lowerTubGeo.rotateX(Math.PI / 2);
    lowerTubGeo.center();
    const lowerTub = new THREE.Mesh(lowerTubGeo, materials.plumCeramic);
    lowerTub.position.y = 0.08;
    lowerTub.castShadow = true;
    lowerTub.receiveShadow = true;
    deckTiltGroup.add(lowerTub);

    const topPlateGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(3.12, 1.88, 0.12), {
        depth: 0.038,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.012,
        bevelThickness: 0.01,
        curveSegments: 14,
      })
    );
    topPlateGeo.rotateX(Math.PI / 2);
    topPlateGeo.center();
    const topPlate = new THREE.Mesh(topPlateGeo, materials.bonePorcelain);
    topPlate.position.y = 0.22;
    topPlate.castShadow = true;
    topPlate.receiveShadow = true;
    deckTiltGroup.add(topPlate);

    // Recessed brushed brass hairline trim strips framing the deck
    const sideStripGeo = track(new THREE.BoxGeometry(2.86, 0.012, 0.018));
    [-0.9, 0.9].forEach((sz) => {
      const strip = new THREE.Mesh(sideStripGeo, materials.sunBrassTrim);
      strip.position.set(0, 0.246, sz);
      deckTiltGroup.add(strip);
    });

    // 4 Corner Micro Brass Fastener Screws + 4 Rubber Feet
    const screwGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 16));
    const footGeo = track(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 20));
    const corners: [number, number][] = [
      [-1.44, -0.82],
      [1.44, -0.82],
      [-1.44, 0.82],
      [1.44, 0.82],
    ];
    corners.forEach(([cx, cz]) => {
      const screw = new THREE.Mesh(screwGeo, materials.sunBrassTrim);
      screw.position.set(cx, 0.252, cz);
      const foot = new THREE.Mesh(footGeo, materials.plumAnodized);
      foot.position.set(cx * 0.9, -0.075, cz * 0.85);
      deckTiltGroup.add(screw, foot);
    });

    // =========================================================================
    // 2. RECESSED LIVE EDITORIAL OLED TELEMETRY DISPLAY (Top-Left of Console)
    // =========================================================================
    const screenBezelGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(1.52, 0.78, 0.06), {
        depth: 0.026,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.01,
        bevelThickness: 0.008,
      })
    );
    screenBezelGeo.rotateX(Math.PI / 2);
    screenBezelGeo.center();
    const screenBezel = new THREE.Mesh(screenBezelGeo, materials.plumAnodized);
    screenBezel.position.set(-0.68, 0.25, -0.42);
    deckTiltGroup.add(screenBezel);

    const dispCanvas = document.createElement('canvas');
    dispCanvas.width = 512;
    dispCanvas.height = 256;
    const dispCtx = dispCanvas.getContext('2d');
    if (dispCtx) drawConsoleDisplay(dispCtx, modeRef.current, 0);
    const dispTex = track(new THREE.CanvasTexture(dispCanvas));
    dispTex.colorSpace = THREE.SRGBColorSpace;
    dispTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    dispTex.needsUpdate = true;

    const dispMat = track(
      new THREE.MeshStandardMaterial({
        map: dispTex,
        emissiveMap: dispTex,
        emissive: new THREE.Color('#FFFFFF'),
        emissiveIntensity: 0.48,
        roughness: 0.14,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const dispPlaneGeo = track(new THREE.PlaneGeometry(1.4, 0.68));
    dispPlaneGeo.rotateX(-Math.PI / 2);
    const dispPlane = new THREE.Mesh(dispPlaneGeo, dispMat);
    dispPlane.position.set(-0.68, 0.272, -0.42);
    deckTiltGroup.add(dispPlane);

    // =========================================================================
    // 3. FOUR MOTORIZED DIAMOND-KNURLED BRASS ROTARY ENCODERS (Top-Right)
    // =========================================================================
    const encoders: THREE.Group[] = [];
    const encRingGeo = track(new THREE.TorusGeometry(0.145, 0.014, 12, 32));
    encRingGeo.rotateX(Math.PI / 2);
    const encDrumGeo = track(new THREE.CylinderGeometry(0.122, 0.132, 0.12, 36));
    const encCapGeo = track(new THREE.CylinderGeometry(0.112, 0.122, 0.02, 32));
    const encTickGeo = track(new THREE.BoxGeometry(0.018, 0.016, 0.068));

    const encCoords: [number, number][] = [
      [0.36, -0.58],
      [0.74, -0.58],
      [1.12, -0.58],
      [1.12, -0.22],
    ];
    encCoords.forEach(([ex, ez], idx) => {
      const collar = new THREE.Mesh(encRingGeo, materials.plumAnodized);
      collar.position.set(ex, 0.252, ez);
      deckTiltGroup.add(collar);

      const knob = new THREE.Group();
      knob.position.set(ex, 0.255, ez);
      const drum = new THREE.Mesh(
        encDrumGeo,
        idx === 0 ? materials.sunBrassKnurled : materials.plumKnurled
      );
      drum.position.y = 0.06;
      drum.castShadow = true;
      const cap = new THREE.Mesh(encCapGeo, idx === 0 ? materials.sunBrassTrim : materials.plumAnodized);
      cap.position.y = 0.128;
      const tick = new THREE.Mesh(
        encTickGeo,
        idx === 0 ? materials.plumAnodized : materials.sunAlabaster
      );
      tick.position.set(0, 0.138, -0.042);
      knob.add(drum, cap, tick);
      deckTiltGroup.add(knob);
      encoders.push(knob);
    });

    // =========================================================================
    // 4. SIX MOTORIZED LINEAR ARCHITECTURE FADERS (Bottom-Left)
    // =========================================================================
    const faderCaps: THREE.Group[] = [];
    const slotGeo = track(new THREE.BoxGeometry(0.036, 0.016, 0.68));
    const railGeo = track(new THREE.BoxGeometry(0.012, 0.022, 0.64));
    const faderBodyGeo = track(new THREE.BoxGeometry(0.14, 0.065, 0.11));
    const faderLineGeo = track(new THREE.BoxGeometry(0.146, 0.014, 0.016));

    for (let f = 0; f < 6; f++) {
      const fx = -1.28 + f * 0.24;
      const fz = 0.42;

      const slot = new THREE.Mesh(slotGeo, materials.darkRecess);
      slot.position.set(fx, 0.246, fz);
      const rail = new THREE.Mesh(railGeo, materials.sunBrassTrim);
      rail.position.set(fx, 0.248, fz);
      deckTiltGroup.add(slot, rail);

      const capGrp = new THREE.Group();
      capGrp.position.set(fx, 0.285, fz);
      const isHighlight = f === 2 || f === 3;
      const body = new THREE.Mesh(
        faderBodyGeo,
        isHighlight ? materials.sunAlabaster : materials.plumCeramic
      );
      body.castShadow = true;
      const line = new THREE.Mesh(
        faderLineGeo,
        isHighlight ? materials.plumAnodized : materials.sunBrassTrim
      );
      line.position.y = 0.032;
      capGrp.add(body, line);
      deckTiltGroup.add(capGrp);
      faderCaps.push(capGrp);
    }

    // =========================================================================
    // 5. TWELVE TACTILE MECHANICAL KEYS (1 Single InstancedMesh Draw Call!)
    // =========================================================================
    const keyBaseGeo = track(new THREE.BoxGeometry(0.2, 0.055, 0.18));
    const keyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.04,
        clearcoat: 0.3,
        envMapIntensity: 0.95,
      })
    );
    const keyCount = 12; // 3 rows x 4 columns
    const keyInstanced = new THREE.InstancedMesh(keyBaseGeo, keyMat, keyCount);
    keyInstanced.castShadow = true;
    keyInstanced.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const keyCoords: { x: number; z: number }[] = [];

    let kIdx = 0;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const kx = 0.34 + col * 0.265;
        const kz = 0.16 + row * 0.24;
        keyCoords.push({ x: kx, z: kz });
        dummy.position.set(kx, 0.278, kz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        keyInstanced.setMatrixAt(kIdx, dummy.matrix);

        const isSun = (row === 0 && col === 0) || (row === 2 && col === 3);
        const isPlum = row === 1 && (col === 1 || col === 2);
        _colorTmp.set(isSun ? '#FFEA8A' : isPlum ? '#534D5B' : '#F4F3EF');
        keyInstanced.setColorAt(kIdx, _colorTmp);
        kIdx++;
      }
    }
    keyInstanced.instanceMatrix.needsUpdate = true;
    if (keyInstanced.instanceColor) keyInstanced.instanceColor.needsUpdate = true;
    keyInstanced.computeBoundingSphere();
    deckTiltGroup.add(keyInstanced);

    // =========================================================================
    // 6. SIDE BRASS PATCH-BAY JACKS & CURVED BRAIDED PATCH CABLES
    // =========================================================================
    const jackNutGeo = track(new THREE.CylinderGeometry(0.052, 0.052, 0.045, 6));
    const plugBarrelGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 18));
    const jackPos: [number, number][] = [
      [0.36, -0.22],
      [0.74, -0.22],
    ];
    jackPos.forEach(([jx, jz]) => {
      const nut = new THREE.Mesh(jackNutGeo, materials.sunBrassTrim);
      nut.position.set(jx, 0.258, jz);
      const plug = new THREE.Mesh(plugBarrelGeo, materials.plumKnurled);
      plug.position.set(jx, 0.33, jz);
      plug.castShadow = true;
      deckTiltGroup.add(nut, plug);
    });

    // Graceful braided patch cable arching from Jack A to Jack B
    const patchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.36, 0.39, -0.22),
      new THREE.Vector3(0.42, 0.64, -0.34),
      new THREE.Vector3(0.68, 0.64, -0.34),
      new THREE.Vector3(0.74, 0.39, -0.22),
    ]);
    const patchGeo = track(new THREE.TubeGeometry(patchCurve, 28, 0.018, 10, false));
    const patchCable = new THREE.Mesh(patchGeo, materials.sunAlabaster);
    patchCable.castShadow = true;
    deckTiltGroup.add(patchCable);

    // Rear power/data braided umbilical cable exiting the back left
    const rearPlug = new THREE.Mesh(plugBarrelGeo, materials.sunBrassTrim);
    rearPlug.rotation.x = Math.PI / 2;
    rearPlug.position.set(-1.12, 0.09, -1.08);
    deckTiltGroup.add(rearPlug);

    const rearCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.12, 0.09, -1.14),
      new THREE.Vector3(-1.18, 0.06, -1.48),
      new THREE.Vector3(-0.82, -0.04, -1.62),
    ]);
    const rearCableGeo = track(new THREE.TubeGeometry(rearCurve, 22, 0.022, 10, false));
    const rearCable = new THREE.Mesh(rearCableGeo, materials.plumAnodized);
    deckTiltGroup.add(rearCable);

    // Grounded soft shadow catcher + AO disc directly on page surface
    const floorGeo = track(new THREE.PlaneGeometry(12, 12));
    const floorMat = track(new THREE.ShadowMaterial({ opacity: 0.12, color: 0x534d5b }));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.36;
    floor.receiveShadow = true;
    scene.add(floor);

    const aoGeo = track(new THREE.PlaneGeometry(4.8, 3.2));
    const aoMat = track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    );
    const aoDisc = new THREE.Mesh(aoGeo, aoMat);
    aoDisc.rotation.x = -Math.PI / 2;
    aoDisc.position.set(0, -0.355, 0);
    scene.add(aoDisc);

    if (!profile.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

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

    let dragging = false;
    let moved = false;
    let lastX = 0;
    let orbitYaw = 0;
    let targetYaw = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 4) moved = true;
      lastX = e.clientX;
      targetYaw += dx * 0.0085;
    };
    const onUp = () => {
      if (dragging && !moved) {
        keyWaveRef.current = 1;
      }
      dragging = false;
    };

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    let frameId = 0;
    let disposed = false;
    let smoothScroll = scrollRef.current?.current ?? 0.5;
    let lastDisplayUpdate = 0;
    const clock = new THREE.Clock();

    const faderPresets: Record<TopologyMode, number[]> = {
      modularity: [-0.22, -0.1, 0.14, 0.14, -0.1, -0.22],
      concurrency: [0.2, -0.18, 0.24, -0.14, 0.22, -0.16],
      dataflow: [-0.24, -0.14, -0.04, 0.06, 0.16, 0.24],
      calm: [-0.14, -0.04, 0.08, 0.08, -0.04, -0.14],
    };

    const encoderPresets: Record<TopologyMode, number[]> = {
      modularity: [-0.9, -0.3, 0.4, 0.8],
      concurrency: [0.9, -1.1, 1.2, -0.6],
      dataflow: [-0.4, 0.6, 1.1, 1.5],
      calm: [0, 0, 0, 0],
    };

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = profile.prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (isVisible && !contextLost) {
        const rawScroll = scrollRef.current?.current ?? 0.5;
        smoothScroll = THREE.MathUtils.damp(smoothScroll, rawScroll, 5, dt);
        orbitYaw = THREE.MathUtils.damp(orbitYaw, targetYaw, 6, dt);

        consoleRoot.rotation.y =
          orbitYaw + (smoothScroll - 0.5) * 0.55 + Math.sin(elapsed * 0.25) * 0.04;

        const m = modeRef.current;

        // Throttle OLED screen canvas redraw to ~14fps so low-end mobile GPUs stay featherlight!
        if (dispCtx && now - lastDisplayUpdate > 72) {
          lastDisplayUpdate = now;
          drawConsoleDisplay(dispCtx, m, elapsed);
          dispTex.needsUpdate = true;
        }

        // Smoothly motorize the 6 linear faders
        const fPreset = faderPresets[m];
        for (let i = 0; i < faderCaps.length; i++) {
          const wave =
            m === 'concurrency'
              ? Math.sin(elapsed * 2.6 + i * 1.1) * 0.06
              : m === 'dataflow'
              ? Math.sin(elapsed * 2.0 - i * 0.8) * 0.05
              : Math.sin(elapsed * 0.9 + i) * 0.015;
          const targetZ = 0.42 + fPreset[i] + (profile.prefersReducedMotion ? 0 : wave);
          faderCaps[i].position.z = THREE.MathUtils.damp(faderCaps[i].position.z, targetZ, 6.5, dt);
        }

        // Smoothly rotate the 4 diamond-knurled rotary encoders to calibrated angles
        const ePreset = encoderPresets[m];
        for (let i = 0; i < encoders.length; i++) {
          encoders[i].rotation.y = THREE.MathUtils.damp(encoders[i].rotation.y, ePreset[i], 6.5, dt);
        }

        // Tactile wave press animation on the 12 mechanical keys when clicked/switched
        if (keyWaveRef.current > 0.004) {
          keyWaveRef.current = THREE.MathUtils.damp(keyWaveRef.current, 0, 5.5, dt);
          for (let k = 0; k < keyCount; k++) {
            const c = keyCoords[k];
            const dip =
              Math.max(0, Math.sin(keyWaveRef.current * Math.PI * 2 - k * 0.35)) * 0.022;
            dummy.position.set(c.x, 0.278 - dip, c.z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar(1);
            dummy.updateMatrix();
            keyInstanced.setMatrixAt(k, dummy.matrix);
          }
          keyInstanced.instanceMatrix.needsUpdate = true;
        }

        renderer.render(scene, camera);
      }

      if (profile.isSoftwareGl) {
        scheduleAfterDraw(renderer, animate, () => disposed, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    if (profile.isSoftwareGl) {
      renderer.render(scene, camera);
      scheduleAfterDraw(renderer, animate, () => disposed, (id) => {
        frameId = id;
      });
    } else {
      frameId = requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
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
      aria-label="Interactive 3D Swiss hardware telemetry control console"
      className={`w-full h-full select-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
};
