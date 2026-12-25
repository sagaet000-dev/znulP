import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPlunzMaterials,
  createRoundedRectShape,
  createStudioTextures,
  detectRenderProfile,
  drawWorkstationLaptopScreen,
  scheduleAfterDraw,
  setupStudioLighting,
} from '../three/studioSetup';

export type ClusterMode = 'bespoke' | 'saas' | 'design';

interface ServerClusterCanvasProps {
  activeServiceId: string;
  scrollProgressRef: React.RefObject<number>;
  pulseNonce?: number;
  className?: string;
}

function mapServiceId(id: string): ClusterMode {
  if (id === 'saas') return 'saas';
  if (id === 'design') return 'design';
  return 'bespoke';
}

/**
 * Frameless, Mobile-Optimized Real-World 3D Modular Compute Tower & Reference Display Station.
 * Directly synchronized with the Capabilities / Services accordion:
 * - bespoke: Slides out the Primary Core Compute Blade exposing brass CPU core & heatsink fins.
 * - saas: Staggers all 3 Multi-Tenant Blades in cascade & spins dual axial cooling fans faster.
 * - design: Retracts blades flush & swings forward the Articulated Studio UI Reference Tablet.
 */
export const ServerClusterCanvas: React.FC<ServerClusterCanvasProps> = ({
  activeServiceId,
  scrollProgressRef,
  pulseNonce = 0,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<ClusterMode>(mapServiceId(activeServiceId));
  const scrollRef = useRef(scrollProgressRef);
  const pulseImpulseRef = useRef<number>(0);

  useEffect(() => {
    modeRef.current = mapServiceId(activeServiceId);
    pulseImpulseRef.current = 1;
  }, [activeServiceId]);

  useEffect(() => {
    if (pulseNonce > 0) pulseImpulseRef.current = 1;
  }, [pulseNonce]);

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
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(1.85, 1.35, 4.7);
    camera.lookAt(0.1, 0.02, 0);

    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures, profile);
    const lighting = setupStudioLighting(scene, renderer, profile);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const stage = new THREE.Group();
    stage.position.set(-0.15, -0.1, 0);
    scene.add(stage);

    // =========================================================================
    // 1. OPEN-FRAME CNC ARCHITECTURAL SERVER / COMPUTE CHASSIS
    // =========================================================================
    const towerGroup = new THREE.Group();
    stage.add(towerGroup);

    // Heavy machined lower pedestal + 4 brass leveling feet
    const plinthGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(1.56, 1.36, 0.12), {
        depth: 0.12,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.022,
        bevelThickness: 0.02,
        curveSegments: 14,
      })
    );
    plinthGeo.rotateX(Math.PI / 2);
    plinthGeo.center();
    const basePlinth = new THREE.Mesh(plinthGeo, materials.plumCeramic);
    basePlinth.position.y = -0.96;
    basePlinth.castShadow = true;
    basePlinth.receiveShadow = true;
    towerGroup.add(basePlinth);

    const footGeo = track(new THREE.CylinderGeometry(0.08, 0.095, 0.06, 20));
    const cornerXZ: [number, number][] = [
      [-0.64, -0.54],
      [0.64, -0.54],
      [-0.64, 0.54],
      [0.64, 0.54],
    ];
    cornerXZ.forEach(([cx, cz]) => {
      const foot = new THREE.Mesh(footGeo, materials.sunBrassTrim);
      foot.position.set(cx, -1.06, cz);
      foot.castShadow = true;
      towerGroup.add(foot);
    });

    // 4 Vertical Chamfered Anodized Structural Rack Pillars + Brass Gusset Collars
    const postGeo = track(new THREE.CylinderGeometry(0.056, 0.056, 1.92, 20));
    const gussetGeo = track(new THREE.CylinderGeometry(0.072, 0.072, 0.06, 20));
    cornerXZ.forEach(([cx, cz]) => {
      const post = new THREE.Mesh(postGeo, materials.plumAnodized);
      post.position.set(cx, 0, cz);
      post.castShadow = true;
      towerGroup.add(post);

      [-0.82, 0.82].forEach((gy) => {
        const gusset = new THREE.Mesh(gussetGeo, materials.sunBrassTrim);
        gusset.position.set(cx, gy, cz);
        towerGroup.add(gusset);
      });
    });

    // Machined brushed-aluminum side perforated panels (via InstancedMesh ventilation slots)
    const sidePanelGeo = track(new THREE.BoxGeometry(0.036, 1.66, 0.96));
    const leftPanel = new THREE.Mesh(sidePanelGeo, materials.brushedSilverStone);
    leftPanel.position.set(-0.7, 0, 0);
    leftPanel.castShadow = true;
    leftPanel.receiveShadow = true;
    const rightPanel = new THREE.Mesh(sidePanelGeo, materials.brushedSilverStone);
    rightPanel.position.set(0.7, 0, 0);
    rightPanel.castShadow = true;
    rightPanel.receiveShadow = true;
    towerGroup.add(leftPanel, rightPanel);

    // 16 instanced side ventilation louver bars (8 per side)
    const louverGeo = track(new THREE.BoxGeometry(0.048, 0.036, 0.62));
    const louverMesh = new THREE.InstancedMesh(louverGeo, materials.darkRecess, 16);
    const dummy = new THREE.Object3D();
    let lIdx = 0;
    [-0.7, 0.7].forEach((sx) => {
      for (let r = 0; r < 8; r++) {
        dummy.position.set(sx, -0.58 + r * 0.165, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        louverMesh.setMatrixAt(lIdx++, dummy.matrix);
      }
    });
    louverMesh.instanceMatrix.needsUpdate = true;
    louverMesh.computeBoundingSphere();
    towerGroup.add(louverMesh);

    // Top Shroud Deck + Dual Counter-Rotating 7-Blade Precision Axial Cooling Fans
    const topDeck = new THREE.Mesh(plinthGeo, materials.brushedSilverStone);
    topDeck.position.y = 0.96;
    topDeck.castShadow = true;
    topDeck.receiveShadow = true;
    towerGroup.add(topDeck);

    const fanRotors: THREE.Group[] = [];
    const fanWellGeo = track(new THREE.CylinderGeometry(0.31, 0.31, 0.04, 32));
    const fanBezelGeo = track(new THREE.TorusGeometry(0.315, 0.018, 12, 36));
    fanBezelGeo.rotateX(Math.PI / 2);
    const fanHubGeo = track(new THREE.CylinderGeometry(0.085, 0.085, 0.045, 20));
    const fanBladeGeo = track(new THREE.BoxGeometry(0.075, 0.012, 0.21));
    fanBladeGeo.translate(0, 0, 0.14);

    [-0.35, 0.35].forEach((fx) => {
      const well = new THREE.Mesh(fanWellGeo, materials.darkRecess);
      well.position.set(fx, 1.022, 0);
      const bezel = new THREE.Mesh(fanBezelGeo, materials.sunBrassTrim);
      bezel.position.set(fx, 1.045, 0);
      towerGroup.add(well, bezel);

      const rotor = new THREE.Group();
      rotor.position.set(fx, 1.032, 0);
      const hub = new THREE.Mesh(fanHubGeo, materials.sunBrassTrim);
      rotor.add(hub);

      for (let b = 0; b < 7; b++) {
        const ang = (b / 7) * Math.PI * 2;
        const bladeHolder = new THREE.Group();
        bladeHolder.rotation.y = ang;
        const blade = new THREE.Mesh(fanBladeGeo, materials.plumAnodized);
        blade.rotation.z = 0.34;
        bladeHolder.add(blade);
        rotor.add(bladeHolder);
      }
      towerGroup.add(rotor);
      fanRotors.push(rotor);
    });

    // Rear curved braided fiber-optic & power conduit tubes + brass strain collars
    const cableCollarGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.05, 16));
    cableCollarGeo.rotateX(Math.PI / 2);
    [-0.38, 0, 0.38].forEach((cx, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx, 0.52 - idx * 0.14, -0.58),
        new THREE.Vector3(cx * 1.15, 0.25 - idx * 0.22, -0.94),
        new THREE.Vector3(cx * 0.9, -0.38, -0.92),
        new THREE.Vector3(cx * 0.72, -0.78, -0.62),
      ]);
      const tubeGeo = track(new THREE.TubeGeometry(curve, 28, 0.022, 10, false));
      const tube = new THREE.Mesh(
        tubeGeo,
        idx === 1 ? materials.sunBrassTrim : materials.plumAnodized
      );
      tube.castShadow = true;
      towerGroup.add(tube);

      const cTop = new THREE.Mesh(cableCollarGeo, materials.sunBrassTrim);
      cTop.position.set(cx, 0.52 - idx * 0.14, -0.6);
      const cBot = new THREE.Mesh(cableCollarGeo, materials.sunBrassTrim);
      cBot.position.set(cx * 0.72, -0.78, -0.6);
      towerGroup.add(cTop, cBot);
    });

    // =========================================================================
    // 2. THREE HOT-SWAP SLIDE-OUT COMPUTE BLADES (with Instanced Heatsink Fins!)
    // =========================================================================
    const blades: THREE.Group[] = [];
    const bladeTrayGeo = track(new THREE.BoxGeometry(1.24, 0.045, 1.06));
    const faceplateGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(1.24, 0.42, 0.05), {
        depth: 0.06,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.015,
        bevelThickness: 0.012,
        curveSegments: 12,
      })
    );
    faceplateGeo.center();

    const handleBarGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 14));
    handleBarGeo.rotateZ(Math.PI / 2);
    const handlePostGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.09, 12));
    handlePostGeo.rotateX(Math.PI / 2);
    const latchGeo = track(new THREE.BoxGeometry(0.055, 0.14, 0.045));
    const cpuPlateGeo = track(new THREE.BoxGeometry(0.36, 0.065, 0.36));
    const finGeo = track(new THREE.BoxGeometry(0.016, 0.15, 0.52));
    const jewelGeo = track(new THREE.SphereGeometry(0.032, 16, 12));
    const capBankGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 14));

    const bladeYPositions = [0.5, 0.0, -0.5];
    bladeYPositions.forEach((by, bIdx) => {
      const bladeGrp = new THREE.Group();
      bladeGrp.position.set(0, by, 0);
      towerGroup.add(bladeGrp);

      // Machined internal PCB / aluminum tray
      const tray = new THREE.Mesh(bladeTrayGeo, materials.plumAnodized);
      tray.position.set(0, -0.15, 0);
      tray.castShadow = true;
      tray.receiveShadow = true;
      bladeGrp.add(tray);

      // Front tactile faceplate (porcelain / warm limestone / plum ceramic)
      const faceMat =
        bIdx === 0
          ? materials.bonePorcelain
          : bIdx === 1
          ? materials.warmLimestone
          : materials.plumCeramic;
      const face = new THREE.Mesh(faceplateGeo, faceMat);
      face.position.set(0, 0, 0.54);
      face.castShadow = true;
      face.receiveShadow = true;
      bladeGrp.add(face);

      // Machined pull-handle + brass lock latch + static alabaster status jewel
      const hBar = new THREE.Mesh(handleBarGeo, materials.plumAnodized);
      hBar.position.set(-0.08, 0, 0.65);
      const hLeft = new THREE.Mesh(handlePostGeo, materials.sunBrassTrim);
      hLeft.position.set(-0.35, 0, 0.6);
      const hRight = new THREE.Mesh(handlePostGeo, materials.sunBrassTrim);
      hRight.position.set(0.19, 0, 0.6);

      const latch = new THREE.Mesh(latchGeo, materials.sunBrassKnurled);
      latch.position.set(0.46, 0, 0.59);

      const jewel = new THREE.Mesh(jewelGeo, materials.sunAlabaster);
      jewel.position.set(-0.48, 0.09, 0.575);
      bladeGrp.add(hBar, hLeft, hRight, latch, jewel);

      // Internal Brushed Brass CPU Core + 12 Instanced Heatsink Cooling Fins (visible on slide-out!)
      const cpu = new THREE.Mesh(cpuPlateGeo, materials.sunBrassTrim);
      cpu.position.set(-0.24, -0.09, 0.02);
      cpu.castShadow = true;
      bladeGrp.add(cpu);

      const fins = new THREE.InstancedMesh(finGeo, materials.brushedSilverStone, 12);
      for (let f = 0; f < 12; f++) {
        dummy.position.set(0.06 + f * 0.044, -0.055, 0.02);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        fins.setMatrixAt(f, dummy.matrix);
      }
      fins.instanceMatrix.needsUpdate = true;
      fins.computeBoundingSphere();
      bladeGrp.add(fins);

      // 4 Micro Brass Power Capacitors next to CPU core
      [-0.48, -0.4, -0.32, -0.24].forEach((cx) => {
        const cap = new THREE.Mesh(capBankGeo, materials.sunBrassTrim);
        cap.position.set(cx, -0.08, -0.32);
        bladeGrp.add(cap);
      });

      blades.push(bladeGrp);
    });

    // Warm internal rack illumination
    const coreLight = new THREE.PointLight(0xffea8a, 1.5, 4.2, 2);
    coreLight.position.set(0, 0.1, 0.9);
    towerGroup.add(coreLight);

    // =========================================================================
    // 3. ARTICULATED BRASS ARM + HIGH-DPI STUDIO UI REFERENCE TABLET (Design Tab)
    // =========================================================================
    const armPivot = new THREE.Group();
    armPivot.position.set(0.74, 0.15, 0.25);
    towerGroup.add(armPivot);

    const clampGeo = track(new THREE.CylinderGeometry(0.082, 0.082, 0.14, 20));
    const clamp = new THREE.Mesh(clampGeo, materials.plumAnodized);
    const armRodGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 0.56, 16));
    armRodGeo.rotateZ(Math.PI / 2);
    const armRod = new THREE.Mesh(armRodGeo, materials.sunBrassTrim);
    armRod.position.set(0.28, 0, 0);
    armRod.castShadow = true;
    armPivot.add(clamp, armRod);

    // Reference Tablet Slate mounted on the arm end
    const tabletGroup = new THREE.Group();
    tabletGroup.position.set(0.62, 0.05, 0.08);
    tabletGroup.rotation.y = -0.32;
    armPivot.add(tabletGroup);

    const tabletBodyGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(0.86, 1.14, 0.065), {
        depth: 0.035,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.012,
        bevelThickness: 0.01,
        curveSegments: 14,
      })
    );
    tabletBodyGeo.center();
    const tabletBody = new THREE.Mesh(tabletBodyGeo, materials.bonePorcelain);
    tabletBody.castShadow = true;
    tabletBody.receiveShadow = true;

    const tabletCanvas = document.createElement('canvas');
    tabletCanvas.width = 512;
    tabletCanvas.height = 320;
    const tCtx = tabletCanvas.getContext('2d');
    if (tCtx) {
      drawWorkstationLaptopScreen(tCtx, 'design', 'en');
    }
    const tabletTex = track(new THREE.CanvasTexture(tabletCanvas));
    tabletTex.colorSpace = THREE.SRGBColorSpace;
    tabletTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    tabletTex.needsUpdate = true;

    const tabletScreenMat = track(
      new THREE.MeshStandardMaterial({
        map: tabletTex,
        emissiveMap: tabletTex,
        emissive: new THREE.Color('#FFFFFF'),
        emissiveIntensity: 0.28,
        roughness: 0.16,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const tabletScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.76, 1.02)), tabletScreenMat);
    tabletScreen.position.z = 0.03;

    // Magnetically docked mini brass stylus on tablet side
    const miniPenGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 12));
    const miniPen = new THREE.Mesh(miniPenGeo, materials.sunBrassTrim);
    miniPen.position.set(0.46, 0, 0.01);

    tabletGroup.add(tabletBody, tabletScreen, miniPen);

    // Grounded soft shadow catcher + AO disc directly on page surface
    const floorGeo = track(new THREE.PlaneGeometry(10, 10));
    const floorMat = track(new THREE.ShadowMaterial({ opacity: 0.12, color: 0x534d5b }));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.2;
    floor.receiveShadow = true;
    scene.add(floor);

    const aoGeo = track(new THREE.PlaneGeometry(3.8, 3.8));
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
    aoDisc.position.set(-0.15, -1.19, 0);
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

    // Drag to orbit horizontally (never blocking vertical touch scroll!)
    let dragging = false;
    let lastX = 0;
    let orbitYaw = 0;
    let targetYaw = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      targetYaw += dx * 0.009;
    };
    const onUp = () => {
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
    let smoothScroll = scrollRef.current.current ?? 0.5;
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = profile.prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (isVisible && !contextLost) {
        const rawScroll = scrollRef.current.current ?? 0.5;
        smoothScroll = THREE.MathUtils.damp(smoothScroll, rawScroll, 5.5, dt);
        orbitYaw = THREE.MathUtils.damp(orbitYaw, targetYaw, 6, dt);

        const m = modeRef.current;
        const modeYaw = m === 'design' ? -0.44 : m === 'saas' ? 0.14 : -0.14;
        stage.rotation.y =
          orbitYaw +
          modeYaw +
          (smoothScroll - 0.5) * 0.72 +
          Math.sin(elapsed * 0.35) * 0.06;
        stage.position.y = -0.12 + (0.5 - smoothScroll) * 0.14;

        // Smooth hardware blade slide-outs directly coupled to active service
        const bladeTargets =
          m === 'bespoke'
            ? [0.64, 0.08, 0.0]
            : m === 'saas'
            ? [0.46, 0.32, 0.2]
            : [0.0, 0.0, 0.0];

        pulseImpulseRef.current = THREE.MathUtils.damp(pulseImpulseRef.current, 0, 5, dt);
        blades.forEach((b, idx) => {
          const targetZ = bladeTargets[idx] + pulseImpulseRef.current * 0.08;
          b.position.z = THREE.MathUtils.damp(b.position.z, targetZ, 6.2, dt);
        });

        // Articulated studio design tablet arm swings forward when 'design' is active
        const targetArmYaw = m === 'design' ? 0.65 : -0.22;
        armPivot.rotation.y = THREE.MathUtils.damp(armPivot.rotation.y, targetArmYaw, 5.5, dt);
        const targetTabletYaw = m === 'design' ? -0.18 : -0.45;
        tabletGroup.rotation.y = THREE.MathUtils.damp(
          tabletGroup.rotation.y,
          targetTabletYaw,
          5.5,
          dt
        );

        // Counter-rotating dual axial cooling fans spin faster under SaaS multi-tenant load
        const fanSpeed = m === 'saas' ? 5.2 : 2.1;
        if (!profile.prefersReducedMotion) {
          fanRotors[0].rotation.y += dt * fanSpeed;
          fanRotors[1].rotation.y -= dt * fanSpeed * 1.05;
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
      aria-label="Interactive 3D Plunz Labs modular compute tower and UI display station"
      className={`w-full h-full select-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
};
