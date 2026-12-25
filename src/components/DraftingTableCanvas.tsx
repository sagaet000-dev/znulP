import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPlunzMaterials,
  createRoundedRectShape,
  createStudioTextures,
  detectRenderProfile,
  drawDraftingBlueprintSheet,
  scheduleAfterDraw,
  setupStudioLighting,
} from '../three/studioSetup';

interface DraftingTableCanvasProps {
  stageIndex: number; // 0..3
  scrollProgressRef?: React.RefObject<number>;
  className?: string;
}

/**
 * Frameless, Mobile-Optimized Real-World 3D Architectural Drafting & Prototyping Table.
 * Connected directly to the 4 Engineering Process Stages:
 * - Redraws the pinned architectural blueprint sheet on the board for Stages 01..04.
 * - Glides the full-width parallel drafting straightedge bar along its edge tracks.
 * - Physically builds a 4-tier hardware/product prototype enclosure layer by layer on the board!
 */
export const DraftingTableCanvas: React.FC<DraftingTableCanvasProps> = ({
  stageIndex,
  scrollProgressRef,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<number>(stageIndex);
  const scrollRef = useRef<React.RefObject<number> | undefined>(scrollProgressRef);
  const redrawSheetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stageRef.current = stageIndex;
    redrawSheetRef.current?.();
  }, [stageIndex]);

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
    renderer.toneMappingExposure = 1.07;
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
    camera.position.set(1.9, 2.35, 4.1);
    camera.lookAt(0, 0.04, 0);

    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures, profile);
    const lighting = setupStudioLighting(scene, renderer, profile);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const tableRoot = new THREE.Group();
    tableRoot.position.set(0, -0.3, 0);
    scene.add(tableRoot);

    // =========================================================================
    // 1. ARCHITECTURAL CANTILEVERED T-FRAME DRAFTING DESK LEGS & BRASS BRACING
    // =========================================================================
    const legGeo = track(new THREE.BoxGeometry(0.085, 0.96, 0.12));
    const footBarGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(0.11, 1.38, 0.04), {
        depth: 0.065,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.012,
        bevelThickness: 0.012,
      })
    );
    footBarGeo.rotateX(Math.PI / 2);
    footBarGeo.center();

    const tiltKnobGeo = track(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 24));
    tiltKnobGeo.rotateZ(Math.PI / 2);

    [-1.08, 1.08].forEach((lx) => {
      const leg = new THREE.Mesh(legGeo, materials.plumAnodized);
      leg.position.set(lx, -0.32, 0.05);
      leg.castShadow = true;
      const foot = new THREE.Mesh(footBarGeo, materials.plumCeramic);
      foot.position.set(lx, -0.82, 0.05);
      foot.castShadow = true;
      foot.receiveShadow = true;
      const knob = new THREE.Mesh(tiltKnobGeo, materials.sunBrassKnurled);
      knob.position.set(lx + (lx > 0 ? 0.065 : -0.065), 0.16, 0.05);
      tableRoot.add(leg, foot, knob);
    });

    // Horizontal brushed brass stabilizer cross-bar & anodized footrest rod
    const crossBarGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 2.2, 20));
    crossBarGeo.rotateZ(Math.PI / 2);
    const crossBar = new THREE.Mesh(crossBarGeo, materials.sunBrassTrim);
    crossBar.position.set(0, -0.45, -0.24);
    crossBar.castShadow = true;
    const footRod = new THREE.Mesh(crossBarGeo, materials.plumAnodized);
    footRod.position.set(0, -0.66, 0.28);
    tableRoot.add(crossBar, footRod);

    // =========================================================================
    // 2. TILTED DRAFTING BOARD + LIVE BLUEPRINT SHEET + SLIDING STRAIGHTEDGE
    // =========================================================================
    const boardPivot = new THREE.Group();
    boardPivot.position.set(0, 0.24, 0);
    boardPivot.rotation.x = 0.26; // Classic ergonomic 15-degree drafting tilt
    tableRoot.add(boardPivot);

    const boardGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(2.75, 1.88, 0.1), {
        depth: 0.075,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.018,
        bevelThickness: 0.016,
        curveSegments: 14,
      })
    );
    boardGeo.rotateX(Math.PI / 2);
    boardGeo.center();
    const boardMesh = new THREE.Mesh(boardGeo, materials.brushedSilverStone);
    boardMesh.castShadow = true;
    boardMesh.receiveShadow = true;
    boardPivot.add(boardMesh);

    // Recessed anodized lower pencil trough lip
    const lipGeo = track(new THREE.BoxGeometry(2.68, 0.048, 0.085));
    const lip = new THREE.Mesh(lipGeo, materials.plumAnodized);
    lip.position.set(0, 0.055, 0.91);
    lip.castShadow = true;
    boardPivot.add(lip);

    // Live 512x384 Architectural Blueprint Sheet CanvasTexture
    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = 512;
    sheetCanvas.height = 384;
    const sCtx = sheetCanvas.getContext('2d');
    if (sCtx) drawDraftingBlueprintSheet(sCtx, stageRef.current);
    const sheetTex = track(new THREE.CanvasTexture(sheetCanvas));
    sheetTex.colorSpace = THREE.SRGBColorSpace;
    sheetTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    sheetTex.needsUpdate = true;

    redrawSheetRef.current = () => {
      if (sCtx) {
        drawDraftingBlueprintSheet(sCtx, stageRef.current);
        sheetTex.needsUpdate = true;
      }
    };

    const sheetMat = track(
      new THREE.MeshStandardMaterial({
        map: sheetTex,
        roughness: 0.82,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const sheetGeo = track(new THREE.PlaneGeometry(1.78, 1.34));
    sheetGeo.rotateX(-Math.PI / 2);
    const sheetMesh = new THREE.Mesh(sheetGeo, sheetMat);
    sheetMesh.position.set(-0.32, 0.056, 0.02);
    sheetMesh.receiveShadow = true;
    boardPivot.add(sheetMesh);

    // 4 Magnetic Brushed Brass Corner Paperweight Discs
    const weightGeo = track(new THREE.CylinderGeometry(0.055, 0.062, 0.028, 22));
    const weightPos: [number, number][] = [
      [-1.14, -0.58],
      [0.5, -0.58],
      [-1.14, 0.62],
      [0.5, 0.62],
    ];
    weightPos.forEach(([wx, wz]) => {
      const wt = new THREE.Mesh(weightGeo, materials.sunBrassTrim);
      wt.position.set(wx, 0.072, wz);
      wt.castShadow = true;
      boardPivot.add(wt);
    });

    // Motorized Full-Width Sliding Parallel Drafting Straightedge Bar + Side Pulley Guides
    const trackRailGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 1.72, 12));
    trackRailGeo.rotateX(Math.PI / 2);
    [-1.36, 1.36].forEach((rx) => {
      const rail = new THREE.Mesh(trackRailGeo, materials.sunBrassTrim);
      rail.position.set(rx, 0.072, 0);
      boardPivot.add(rail);
    });

    const straightedgeGroup = new THREE.Group();
    straightedgeGroup.position.set(0, 0.088, 0.25);
    boardPivot.add(straightedgeGroup);

    const rulerBodyGeo = track(new THREE.BoxGeometry(2.8, 0.022, 0.12));
    const rulerBody = new THREE.Mesh(rulerBodyGeo, materials.plumAnodized);
    rulerBody.castShadow = true;
    const rulerEdgeGeo = track(new THREE.BoxGeometry(2.74, 0.012, 0.036));
    const rulerEdge = new THREE.Mesh(rulerEdgeGeo, materials.sunBrassTrim);
    rulerEdge.position.set(0, -0.004, -0.068);
    const sliderCapGeo = track(new THREE.BoxGeometry(0.095, 0.055, 0.16));
    const capL = new THREE.Mesh(sliderCapGeo, materials.sunBrassKnurled);
    capL.position.x = -1.36;
    const capR = new THREE.Mesh(sliderCapGeo, materials.sunBrassKnurled);
    capR.position.x = 1.36;
    straightedgeGroup.add(rulerBody, rulerEdge, capL, capR);

    // =========================================================================
    // 3. REAL-WORLD STUDIO DRAFTING TOOLS (Blueprint Scroll, Scale Triangle, Compass)
    // =========================================================================
    // Rolled Architectural Blueprint Parchment Cylinder with Brass End Caps (Top-Left)
    const scrollGroup = new THREE.Group();
    scrollGroup.position.set(-0.56, 0.14, -0.78);
    scrollGroup.rotation.z = Math.PI / 2;
    scrollGroup.rotation.y = 0.06;
    boardPivot.add(scrollGroup);

    const scrollPaperGeo = track(new THREE.CylinderGeometry(0.082, 0.082, 1.18, 28));
    const scrollPaper = new THREE.Mesh(scrollPaperGeo, materials.bonePorcelain);
    scrollPaper.castShadow = true;
    const scrollBandGeo = track(new THREE.CylinderGeometry(0.088, 0.088, 0.06, 28));
    const scrollBand = new THREE.Mesh(scrollBandGeo, materials.sunAlabaster);
    const scrollCapGeo = track(new THREE.TorusGeometry(0.083, 0.011, 10, 28));
    scrollCapGeo.rotateX(Math.PI / 2);
    const sCapL = new THREE.Mesh(scrollCapGeo, materials.sunBrassTrim);
    sCapL.position.y = 0.58;
    const sCapR = new THREE.Mesh(scrollCapGeo, materials.sunBrassTrim);
    sCapR.position.y = -0.58;
    scrollGroup.add(scrollPaper, scrollBand, sCapL, sCapR);

    // Hollow 30/60° Architectural Set-Square Triangle (ExtrudeGeometry with triangular hole!)
    const triOuter = new THREE.Shape();
    triOuter.moveTo(0, 0);
    triOuter.lineTo(0.56, 0);
    triOuter.lineTo(0, 0.42);
    triOuter.closePath();
    const triHole = new THREE.Path();
    triHole.moveTo(0.09, 0.08);
    triHole.lineTo(0.36, 0.08);
    triHole.lineTo(0.09, 0.27);
    triHole.closePath();
    triOuter.holes.push(triHole);

    const triGeo = track(
      new THREE.ExtrudeGeometry(triOuter, {
        depth: 0.016,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.004,
        bevelThickness: 0.004,
      })
    );
    triGeo.rotateX(-Math.PI / 2);
    const setSquare = new THREE.Mesh(triGeo, materials.sunAlabaster);
    setSquare.position.set(-1.02, 0.064, 0.46);
    setSquare.rotation.y = 0.22;
    setSquare.castShadow = true;
    boardPivot.add(setSquare);

    // Precision Brass Architect's Compass Divider resting along the lower edge
    const compassGroup = new THREE.Group();
    compassGroup.position.set(0.24, 0.072, 0.74);
    compassGroup.rotation.y = -0.45;
    boardPivot.add(compassGroup);
    const legCGeo = track(new THREE.CylinderGeometry(0.012, 0.005, 0.56, 12));
    legCGeo.rotateZ(Math.PI / 2);
    const cLegA = new THREE.Mesh(legCGeo, materials.sunBrassTrim);
    cLegA.position.set(0.24, 0, -0.055);
    cLegA.rotation.y = 0.22;
    const cLegB = new THREE.Mesh(legCGeo, materials.sunBrassTrim);
    cLegB.position.set(0.24, 0, 0.055);
    cLegB.rotation.y = -0.22;
    const cHeadGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 20));
    const cHead = new THREE.Mesh(cHeadGeo, materials.plumAnodized);
    compassGroup.add(cLegA, cLegB, cHead);

    // =========================================================================
    // 4. STAGE-ASSEMBLING 3D PRODUCT PROTOTYPE MOCKUP (Right Corner of Desk!)
    //    Stage 01: Base plinth -> Stage 02: Chassis -> Stage 03: Brass Core -> Stage 04: Crown Lens!
    // =========================================================================
    const protoGroup = new THREE.Group();
    protoGroup.position.set(0.92, 0.06, -0.08);
    boardPivot.add(protoGroup);

    // Layer 0 (Always seated): Honed warm limestone prototype base pad
    const pBaseGeo = track(new THREE.CylinderGeometry(0.32, 0.36, 0.09, 36));
    const pBase = new THREE.Mesh(pBaseGeo, materials.warmLimestone);
    pBase.position.y = 0.045;
    pBase.castShadow = true;
    pBase.receiveShadow = true;
    protoGroup.add(pBase);

    // Layer 1 (Stage >= 1): Machined anodized plum lower chassis housing
    const pChassisGroup = new THREE.Group();
    const pChassisGeo = track(new THREE.CylinderGeometry(0.27, 0.29, 0.22, 36));
    const pChassis = new THREE.Mesh(pChassisGeo, materials.plumCeramic);
    pChassis.castShadow = true;
    const pBeltGeo = track(new THREE.TorusGeometry(0.285, 0.015, 12, 36));
    pBeltGeo.rotateX(Math.PI / 2);
    const pBelt = new THREE.Mesh(pBeltGeo, materials.sunBrassTrim);
    pBelt.position.y = 0.09;
    pChassisGroup.add(pChassis, pBelt);
    protoGroup.add(pChassisGroup);

    // Layer 2 (Stage >= 2): Internal brass engineering core & satin alabaster ring
    const pCoreGroup = new THREE.Group();
    const pCoreGeo = track(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 32));
    const pCore = new THREE.Mesh(pCoreGeo, materials.sunAlabaster);
    pCore.castShadow = true;
    const pKnurlGeo = track(new THREE.CylinderGeometry(0.25, 0.25, 0.055, 36));
    const pKnurl = new THREE.Mesh(pKnurlGeo, materials.sunBrassKnurled);
    pCoreGroup.add(pCore, pKnurl);
    protoGroup.add(pCoreGroup);

    // Layer 3 (Stage >= 3): Glazed porcelain dome crown + optical sapphire crystal top cap
    const pCrownGroup = new THREE.Group();
    const pDomeGeo = track(new THREE.SphereGeometry(0.23, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5));
    const pDome = new THREE.Mesh(pDomeGeo, materials.bonePorcelain);
    pDome.castShadow = true;
    const pCrownBezelGeo = track(new THREE.TorusGeometry(0.11, 0.014, 12, 32));
    pCrownBezelGeo.rotateX(Math.PI / 2);
    const pCrownBezel = new THREE.Mesh(pCrownBezelGeo, materials.sunBrassTrim);
    pCrownBezel.position.y = 0.21;
    const pLensGeo = track(new THREE.SphereGeometry(0.105, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45));
    const pLens = new THREE.Mesh(pLensGeo, materials.opticalCrystal);
    pLens.position.y = 0.19;
    pLens.renderOrder = 5;
    pCrownGroup.add(pDome, pCrownBezel, pLens);
    protoGroup.add(pCrownGroup);

    const protoLayers = [
      { grp: pChassisGroup, assembledY: 0.2, hiddenY: 0.72, minStage: 1 },
      { grp: pCoreGroup, assembledY: 0.37, hiddenY: 1.05, minStage: 2 },
      { grp: pCrownGroup, assembledY: 0.45, hiddenY: 1.38, minStage: 3 },
    ];

    // Warm studio highlight above blueprint sheet
    const boardLight = new THREE.PointLight(0xffea8a, 1.35, 4.4, 2);
    boardLight.position.set(0.2, 1.2, 0.4);
    tableRoot.add(boardLight);

    // Frameless grounded shadow catcher directly on the #F4F3EF Process section!
    const shadowFloorGeo = track(new THREE.PlaneGeometry(12, 12));
    const shadowFloorMat = track(new THREE.ShadowMaterial({ opacity: 0.12, color: 0x534d5b }));
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.16;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const aoGeo = track(new THREE.PlaneGeometry(4.4, 3.2));
    const aoMat = track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    );
    const aoDisc = new THREE.Mesh(aoGeo, aoMat);
    aoDisc.rotation.x = -Math.PI / 2;
    aoDisc.position.set(0, -1.15, 0);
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
      targetYaw += dx * 0.0085;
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
    let smoothScroll = scrollRef.current?.current ?? 0.5;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = profile.prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (isVisible && !contextLost) {
        const rawScroll = scrollRef.current?.current ?? 0.5;
        smoothScroll = THREE.MathUtils.damp(smoothScroll, rawScroll, 5, dt);
        orbitYaw = THREE.MathUtils.damp(orbitYaw, targetYaw, 6, dt);

        const st = stageRef.current;

        // Smooth scroll-linked studio angle
        tableRoot.rotation.y =
          orbitYaw + (smoothScroll - 0.5) * 0.62 + Math.sin(elapsed * 0.3) * 0.04;

        // Parallel straightedge bar glides cleanly to match the active stage!
        const barTargets = [-0.42, -0.06, 0.26, 0.52];
        const targetBarZ = barTargets[st] ?? 0;
        straightedgeGroup.position.z = THREE.MathUtils.damp(
          straightedgeGroup.position.z,
          targetBarZ,
          5.5,
          dt
        );

        // Animate layer-by-layer prototype assembly on the right drafting mat!
        protoLayers.forEach((layer) => {
          const active = st >= layer.minStage;
          const targetY = active ? layer.assembledY : layer.hiddenY;
          const targetScale = active ? 1 : 0.001;
          layer.grp.position.y = THREE.MathUtils.damp(layer.grp.position.y, targetY, 6, dt);
          const nextS = THREE.MathUtils.damp(layer.grp.scale.x, targetScale, 7, dt);
          layer.grp.scale.setScalar(nextS);
          layer.grp.visible = nextS > 0.02;
        });

        // Subtle rotation of the assembled prototype when complete
        protoGroup.rotation.y = st === 3 ? elapsed * 0.45 : THREE.MathUtils.damp(protoGroup.rotation.y, 0, 5, dt);

        renderer.render(scene, camera);
      }

      if (profile.isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, () => disposed, (id) => {
          frameId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (profile.isSoftwareGl) {
      renderer.render(scene, camera);
      scheduleAfterDraw(renderer, tick, () => disposed, (id) => {
        frameId = id;
      });
    } else {
      frameId = requestAnimationFrame(tick);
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
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D architectural drafting table and stage-building prototype"
      className={`w-full h-full select-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
};
