import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Language } from '../types';
import {
  createPlunzMaterials,
  createRoundedRectShape,
  createStudioTextures,
  detectRenderProfile,
  scheduleAfterDraw,
  setupStudioLighting,
} from '../three/studioSetup';

interface IntroShowcaseCanvasProps {
  step: number; // 0 = Who we are, 1 = What we build, 2 = How we deliver
  language: Language;
  className?: string;
}

/**
 * Draws a crisp live UI wireframe onto the miniature Studio Slate screen inside Step 2 & Step 3.
 */
function drawIntroSlateDisplay(
  ctx: CanvasRenderingContext2D,
  step: number,
  lang: Language
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural header bar
  ctx.fillStyle = '#F4F3EF';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillStyle = '#534D5B';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('plunz labs', 24, 34);

  ctx.fillStyle = '#FFEA8A';
  ctx.beginPath();
  ctx.roundRect(w - 118, 15, 94, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#534D5B';
  ctx.font = '700 12px "Rajdhani", sans-serif';
  const badge =
    step === 0
      ? lang === 'tr'
        ? 'STÜDYO'
        : 'STUDIO'
      : step === 1
      ? lang === 'tr'
        ? 'MODÜLER'
        : 'MODULAR'
      : lang === 'tr'
      ? 'CANLI TESLİM'
      : 'DELIVERED';
  ctx.fillText(badge, w - 106, 31);

  // Clean architectural grid preview
  ctx.strokeStyle = 'rgba(83, 77, 91, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 24; x < w - 24; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 72);
    ctx.lineTo(x, h - 24);
    ctx.stroke();
  }

  // Left sidebar nav wireframe
  ctx.fillStyle = '#F4F3EF';
  ctx.beginPath();
  ctx.roundRect(24, 74, 96, h - 98, 10);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === step ? '#FFEA8A' : 'rgba(83, 77, 91, 0.14)';
    ctx.beginPath();
    ctx.roundRect(36, 94 + i * 32, 72, 16, 4);
    ctx.fill();
  }

  // Main workspace cards
  ctx.fillStyle = '#534D5B';
  ctx.beginPath();
  ctx.roundRect(136, 74, w - 160, 88, 12);
  ctx.fill();

  ctx.fillStyle = '#FFEA8A';
  ctx.font = '700 13px "Rajdhani", sans-serif';
  ctx.fillText(
    step === 1
      ? lang === 'tr'
        ? '01 / ÖZEL YAZILIM · SAAS · ARAYÜZ'
        : '01 / BESPOKE · SAAS · DESIGN'
      : lang === 'tr'
      ? '100% KOD SAHİPLİĞİ · ŞEFFAF SÜREÇ'
      : '100% CODE OWNERSHIP · TRANSPARENT FLOW',
    154,
    102
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    step === 1
      ? lang === 'tr'
        ? 'İşe Özel Mimari Sistem'
        : 'Tailored System Architecture'
      : lang === 'tr'
      ? 'Sade ve Eksiksiz Teslimat'
      : 'Calm & Complete Delivery',
    154,
    134
  );

  // Two bottom clean architectural metric panels
  const panelW = (w - 172) / 2;
  ctx.fillStyle = '#F4F3EF';
  ctx.beginPath();
  ctx.roundRect(136, 176, panelW, 98, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(148 + panelW, 176, panelW, 98, 10);
  ctx.fill();

  // Subtle bar chart inside left panel
  const bars = [26, 44, 34, 56, 48, 62];
  bars.forEach((bh, idx) => {
    ctx.fillStyle = idx === 5 ? '#FFEA8A' : '#534D5B';
    ctx.beginPath();
    ctx.roundRect(152 + idx * 24, 256 - bh, 14, bh, 3);
    ctx.fill();
  });

  // Clean progress rows inside right panel
  const rx = 164 + panelW;
  for (let r = 0; r < 3; r++) {
    ctx.fillStyle = 'rgba(83, 77, 91, 0.14)';
    ctx.beginPath();
    ctx.roundRect(rx, 196 + r * 24, panelW - 32, 10, 4);
    ctx.fill();
    ctx.fillStyle = r === 0 ? '#FFEA8A' : '#534D5B';
    ctx.beginPath();
    ctx.roundRect(rx, 196 + r * 24, (panelW - 32) * (0.9 - r * 0.2), 10, 4);
    ctx.fill();
  }
}

/**
 * Interactive, mobile-optimized 3D Onboarding Showcase for Plunz Labs.
 * Morphs physically between 3 architectural studio states matching the 3 intro chapters:
 *  - Step 0: Sculpted 3D Plunz Emblem & Brass Calibration Turntable
 *  - Step 1: 3 Articulated Engineering Modules (Compute Core, Live UI Slate, SaaS Brass Cluster)
 *  - Step 2: Assembled Precision Studio Monolith with Orbiting Brass Rings & Glowing Sun-Drop Core
 */
export const IntroShowcaseCanvas: React.FC<IntroShowcaseCanvasProps> = ({
  step,
  language,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stepRef = useRef(step);
  const langRef = useRef(language);
  const pulseRef = useRef(0);
  const redrawSlateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stepRef.current = step;
    pulseRef.current = 1;
    redrawSlateRef.current?.();
  }, [step]);

  useEffect(() => {
    langRef.current = language;
    redrawSlateRef.current?.();
  }, [language]);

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
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(profile.maxPixelRatio);
    renderer.shadowMap.enabled = profile.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'pan-y';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40);
    camera.position.set(0.2, 2.35, 6.2);
    camera.lookAt(0, 0.45, 0);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures, profile);
    const lighting = setupStudioLighting(scene, renderer, profile);

    // Subtle warm point light emanating from the signature #FFEA8A Plunz sun-drop
    const coreWarmLight = new THREE.PointLight(0xffea8a, 1.35, 6.5, 1.8);
    coreWarmLight.position.set(0, 1.25, 0.35);
    scene.add(coreWarmLight);

    const root = new THREE.Group();
    root.position.set(0, -0.35, 0);
    scene.add(root);

    // Soft grounded shadow plane sitting seamlessly on the intro backdrop
    const shadowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.6, 5.6)),
      track(
        new THREE.MeshBasicMaterial({
          map: textures.contactShadow,
          transparent: true,
          opacity: 0.44,
          depthWrite: false,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    root.add(shadowPlane);

    // =========================================================================
    // 1. MACHINED STUDIO TURNTABLE BASE (Always grounded at bottom-center)
    // =========================================================================
    const baseGroup = new THREE.Group();
    root.add(baseGroup);

    // Stepped warm limestone plinth (LatheGeometry with crisp chamfers)
    const plinthProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.52, 0.0),
      new THREE.Vector2(1.56, 0.04),
      new THREE.Vector2(1.54, 0.12),
      new THREE.Vector2(1.42, 0.17),
      new THREE.Vector2(1.36, 0.17),
      new THREE.Vector2(1.32, 0.22),
      new THREE.Vector2(0.0, 0.22),
    ];
    const plinthGeo = track(new THREE.LatheGeometry(plinthProfile, 48));
    const plinthMesh = new THREE.Mesh(plinthGeo, materials.warmLimestone);
    plinthMesh.castShadow = profile.enableShadows;
    plinthMesh.receiveShadow = true;
    baseGroup.add(plinthMesh);

    // Precision brushed brass bezel ring inlaid on turntable rim
    const brassRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.42, 0.028, 16, 64)),
      materials.sunBrassTrim
    );
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.y = 0.172;
    baseGroup.add(brassRim);

    // 36 instanced precision degree calibration ticks around the plinth dial
    const tickCount = 36;
    const tickGeo = track(new THREE.BoxGeometry(0.016, 0.012, 0.075));
    const tickInst = new THREE.InstancedMesh(tickGeo, materials.plumAnodized, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 3 === 0;
      const r = 1.24;
      dummy.position.set(Math.sin(a) * r, 0.224, Math.cos(a) * r);
      dummy.rotation.set(0, a, 0);
      dummy.scale.set(isMajor ? 1.5 : 1, 1, isMajor ? 1.45 : 0.8);
      dummy.updateMatrix();
      tickInst.setMatrixAt(i, dummy.matrix);
    }
    tickInst.instanceMatrix.needsUpdate = true;
    tickInst.computeBoundingSphere();
    baseGroup.add(tickInst);

    // Recessed anodized inner turntable platter
    const platter = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.12, 1.15, 0.04, 48)),
      materials.plumAnodized
    );
    platter.position.y = 0.23;
    platter.receiveShadow = true;
    baseGroup.add(platter);

    // =========================================================================
    // 2. SIGNATURE 3D PLUNZ CRESCENT & SUN-DROP MONOGRAM (Hero of Step 0, Crown of Step 2)
    // =========================================================================
    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(0, 1.12, 0);
    root.add(emblemGroup);

    // Sculpted Plunz Pebble-Crescent (ExtrudeGeometry with deep smooth bevels)
    const crescentShape = new THREE.Shape();
    crescentShape.moveTo(-0.08, 0.72);
    crescentShape.bezierCurveTo(0.28, 0.78, 0.42, 0.42, 0.18, 0.2);
    crescentShape.bezierCurveTo(-0.08, -0.02, -0.1, -0.34, 0.18, -0.44);
    crescentShape.bezierCurveTo(0.42, -0.52, 0.54, -0.36, 0.58, -0.26);
    crescentShape.bezierCurveTo(0.56, -0.68, 0.14, -0.84, -0.26, -0.74);
    crescentShape.bezierCurveTo(-0.72, -0.62, -0.82, -0.05, -0.62, 0.36);
    crescentShape.bezierCurveTo(-0.48, 0.62, -0.3, 0.68, -0.08, 0.72);

    const crescentGeo = track(
      new THREE.ExtrudeGeometry(crescentShape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.085,
        bevelSize: 0.07,
        bevelSegments: 7,
        curveSegments: 24,
      })
    );
    crescentGeo.center();
    const crescentMesh = new THREE.Mesh(crescentGeo, materials.plumCeramic);
    crescentMesh.position.set(-0.14, 0, 0);
    crescentMesh.castShadow = profile.enableShadows;
    crescentMesh.receiveShadow = true;
    emblemGroup.add(crescentMesh);

    // Signature #FFEA8A Sun-Drop sculpted via LatheGeometry (warm luminous alabaster + brass base pin)
    const dropPoints: THREE.Vector2[] = [];
    const dropSteps = 22;
    for (let i = 0; i <= dropSteps; i++) {
      const t = i / dropSteps; // 0 = bottom round, 1 = soft tapered top
      const y = (t - 0.42) * 0.78;
      const r =
        t < 0.35
          ? Math.sin((t / 0.35) * (Math.PI / 2)) * 0.26
          : Math.pow(1 - (t - 0.35) / 0.65, 1.35) * 0.26;
      dropPoints.push(new THREE.Vector2(Math.max(0.002, r), y));
    }
    const dropGeo = track(new THREE.LatheGeometry(dropPoints, 32));
    const dropGroup = new THREE.Group();
    dropGroup.position.set(0.38, 0.04, 0.06);
    const dropMesh = new THREE.Mesh(dropGeo, materials.sunAlabaster);
    dropMesh.castShadow = profile.enableShadows;
    dropGroup.add(dropMesh);

    // Fine brushed brass collar at base of sun-drop
    const dropCollar = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.16, 0.018, 12, 32)),
      materials.sunBrassTrim
    );
    dropCollar.rotation.x = Math.PI / 2;
    dropCollar.position.y = -0.28;
    dropGroup.add(dropCollar);
    emblemGroup.add(dropGroup);

    // Tilted brushed brass orbital calibration rings around the emblem
    const orbitRingA = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.06, 0.018, 14, 64)),
      materials.sunBrassTrim
    );
    orbitRingA.rotation.set(Math.PI * 0.36, 0.2, 0.15);
    emblemGroup.add(orbitRingA);

    const orbitRingB = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.24, 0.012, 12, 64)),
      materials.brushedSilverStone
    );
    orbitRingB.rotation.set(-Math.PI * 0.28, -0.35, 0.4);
    emblemGroup.add(orbitRingB);

    // =========================================================================
    // 3. THREE ARTICULATED ENGINEERING MODULES (Fan out in Step 1, Snap into Monolith in Step 2)
    // =========================================================================
    // MODULE A: Bespoke Software CNC Compute Core (with 10 instanced heatsink fins & brass pins)
    const modBespoke = new THREE.Group();
    root.add(modBespoke);

    const coreShape = createRoundedRectShape(0.92, 0.72, 0.1);
    const coreBodyGeo = track(
      new THREE.ExtrudeGeometry(coreShape, {
        depth: 0.28,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.025,
        bevelSegments: 4,
      })
    );
    coreBodyGeo.center();
    const coreBody = new THREE.Mesh(coreBodyGeo, materials.plumAnodized);
    coreBody.rotation.x = Math.PI / 2;
    coreBody.castShadow = profile.enableShadows;
    coreBody.receiveShadow = true;
    modBespoke.add(coreBody);

    // 10 instanced precision cooling fins on top of the compute core
    const finGeo = track(new THREE.BoxGeometry(0.03, 0.09, 0.56));
    const finInst = new THREE.InstancedMesh(finGeo, materials.brushedSilverStone, 10);
    for (let i = 0; i < 10; i++) {
      dummy.position.set(-0.34 + i * 0.076, 0.19, 0);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      finInst.setMatrixAt(i, dummy.matrix);
    }
    finInst.instanceMatrix.needsUpdate = true;
    finInst.computeBoundingSphere();
    modBespoke.add(finInst);

    // Brass interconnect pins + front knurled thumbscrew
    const pinGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.14, 16));
    [-0.24, 0.24].forEach((px) => {
      const pin = new THREE.Mesh(pinGeo, materials.sunBrassTrim);
      pin.position.set(px, 0.19, 0.34);
      modBespoke.add(pin);
    });
    const thumbDial = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 24)),
      materials.sunBrassKnurled
    );
    thumbDial.rotation.x = Math.PI / 2;
    thumbDial.position.set(0, 0, 0.4);
    modBespoke.add(thumbDial);

    // MODULE B: Live Interface & Design Slate (Porcelain CNC tablet with crisp CanvasTexture UI)
    const modDesign = new THREE.Group();
    root.add(modDesign);

    const slateShape = createRoundedRectShape(1.12, 0.76, 0.09);
    const slateGeo = track(
      new THREE.ExtrudeGeometry(slateShape, {
        depth: 0.055,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.016,
        bevelSegments: 4,
      })
    );
    slateGeo.center();
    const slateFrame = new THREE.Mesh(slateGeo, materials.bonePorcelain);
    slateFrame.castShadow = profile.enableShadows;
    slateFrame.receiveShadow = true;
    modDesign.add(slateFrame);

    // Live UI Screen CanvasTexture
    const slateCanvas = document.createElement('canvas');
    slateCanvas.width = 512;
    slateCanvas.height = 320;
    const slateCtx = slateCanvas.getContext('2d');
    if (slateCtx) {
      drawIntroSlateDisplay(slateCtx, stepRef.current, langRef.current);
    }
    const slateTex = track(new THREE.CanvasTexture(slateCanvas));
    slateTex.colorSpace = THREE.SRGBColorSpace;
    slateTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

    redrawSlateRef.current = () => {
      if (!slateCtx) return;
      drawIntroSlateDisplay(slateCtx, stepRef.current, langRef.current);
      slateTex.needsUpdate = true;
    };

    const slateScreen = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.98, 0.61)),
      track(
        new THREE.MeshBasicMaterial({
          map: slateTex,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    slateScreen.position.z = 0.047;
    modDesign.add(slateScreen);

    // Precision brass drafting stylus docked along the top edge of the slate
    const stylus = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 6)),
      materials.sunBrassTrim
    );
    stylus.rotation.z = Math.PI / 2;
    stylus.position.set(0, 0.42, 0.02);
    modDesign.add(stylus);

    // MODULE C: SaaS Multi-Tenant Cloud Cluster (3 stepped anodized & brass cartridges + optical glass shield)
    const modSaas = new THREE.Group();
    root.add(modSaas);

    const cardShape = createRoundedRectShape(0.84, 0.62, 0.08);
    const cardGeo = track(
      new THREE.ExtrudeGeometry(cardShape, {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.014,
        bevelSegments: 3,
      })
    );
    cardGeo.center();

    const saasCartridges: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const mat = i === 1 ? materials.sunAlabaster : materials.warmLimestone;
      const card = new THREE.Mesh(cardGeo, mat);
      card.rotation.x = Math.PI / 2;
      card.position.y = (i - 1) * 0.14;
      card.castShadow = profile.enableShadows;
      card.receiveShadow = true;
      modSaas.add(card);
      saasCartridges.push(card);

      // Machined front handle bar on each tenant slice
      const handle = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.36, 0.024, 0.024)),
        materials.plumAnodized
      );
      handle.position.set(0, 0, 0.34);
      card.add(handle);
    }

    // Dual brass guide rods piercing the 3 multi-tenant cartridges
    const rodGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 16));
    [-0.3, 0.3].forEach((rx) => {
      const rod = new THREE.Mesh(rodGeo, materials.sunBrassTrim);
      rod.position.set(rx, 0, -0.18);
      modSaas.add(rod);
    });

    // Optical crystal cap resting over the assembled core in Step 2
    const crystalCap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.54, 0.62, 0.12, 36)),
      materials.opticalCrystal
    );
    crystalCap.position.set(0, 0.42, 0);
    crystalCap.renderOrder = 3;
    root.add(crystalCap);

    // Pre-warm shaders once on real GPUs
    if (!profile.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize observer
    const updateSize = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.fov = w < 480 ? 37 : 31;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    // Tactile horizontal drag-to-orbit + click pulse
    let dragging = false;
    let lastX = 0;
    let dragDist = 0;
    let orbitYaw = 0;
    let targetYaw = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      dragDist = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragDist += Math.abs(dx);
      targetYaw += dx * 0.01;
    };
    const onUp = () => {
      if (dragging && dragDist < 6) {
        pulseRef.current = 1;
        targetYaw += 0.55;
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
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = profile.prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (!contextLost) {
        const s = stepRef.current;
        orbitYaw = THREE.MathUtils.damp(orbitYaw, targetYaw, 6, dt);
        pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 5.5, dt);

        // Gentle studio turntable motion + user drag yaw
        const autoTurn = profile.prefersReducedMotion ? 0 : elapsed * 0.22;
        root.rotation.y = orbitYaw + autoTurn;

        // -----------------------------------------------------------------
        // CHOREOGRAPHED 3-STATE MORPHING (Smooth exponential damping!)
        // -----------------------------------------------------------------
        // 1. Emblem Group: Hero centerpiece in Step 0, rises as crown in Step 2, tucked softly high in Step 1
        const embTargetY = s === 0 ? 1.16 : s === 1 ? 2.15 : 1.56;
        const embTargetScale = s === 0 ? 1.04 : s === 1 ? 0.36 : 0.62;
        emblemGroup.position.y = THREE.MathUtils.damp(
          emblemGroup.position.y,
          embTargetY + Math.sin(elapsed * 1.6) * 0.045,
          5.8,
          dt
        );
        const curEmbS = THREE.MathUtils.damp(emblemGroup.scale.x, embTargetScale, 6, dt);
        emblemGroup.scale.setScalar(curEmbS);
        emblemGroup.rotation.y = THREE.MathUtils.damp(
          emblemGroup.rotation.y,
          s === 0 ? Math.sin(elapsed * 0.6) * 0.28 : elapsed * 0.4,
          5,
          dt
        );

        // Floating #FFEA8A sun-drop subtle breath & click pulse
        dropGroup.position.y = 0.04 + Math.sin(elapsed * 2.3) * 0.05 + pulseRef.current * 0.08;
        orbitRingA.rotation.z += dt * (s === 2 ? 0.85 : 0.35);
        orbitRingB.rotation.z -= dt * (s === 2 ? 0.65 : 0.25);

        // 2. Module A — Bespoke Compute Core
        const mATargetX = s === 0 ? -0.95 : s === 1 ? -1.08 : 0.0;
        const mATargetY = s === 0 ? 0.16 : s === 1 ? 0.68 : 0.44;
        const mATargetZ = s === 0 ? -0.35 : s === 1 ? 0.15 : 0.0;
        const mATargetS = s === 0 ? 0.001 : s === 1 ? 0.94 : 0.98;
        modBespoke.position.x = THREE.MathUtils.damp(modBespoke.position.x, mATargetX, 5.5, dt);
        modBespoke.position.y = THREE.MathUtils.damp(
          modBespoke.position.y,
          mATargetY + (s === 1 ? Math.sin(elapsed * 1.7) * 0.04 : 0),
          5.5,
          dt
        );
        modBespoke.position.z = THREE.MathUtils.damp(modBespoke.position.z, mATargetZ, 5.5, dt);
        const sA = THREE.MathUtils.damp(modBespoke.scale.x, mATargetS, 6.2, dt);
        modBespoke.scale.setScalar(sA);
        modBespoke.visible = sA > 0.02;
        modBespoke.rotation.y = THREE.MathUtils.damp(
          modBespoke.rotation.y,
          s === 1 ? 0.38 : 0,
          5.5,
          dt
        );

        // 3. Module B — Live UI Design Slate
        const mBTargetX = s === 0 ? 0 : s === 1 ? 0.02 : 0.0;
        const mBTargetY = s === 0 ? 0.15 : s === 1 ? 1.06 : 0.98;
        const mBTargetZ = s === 0 ? 0.4 : s === 1 ? 0.48 : 0.52;
        const mBTargetS = s === 0 ? 0.001 : s === 1 ? 1.0 : 0.84;
        modDesign.position.x = THREE.MathUtils.damp(modDesign.position.x, mBTargetX, 5.5, dt);
        modDesign.position.y = THREE.MathUtils.damp(
          modDesign.position.y,
          mBTargetY + (s === 1 ? Math.sin(elapsed * 1.7 + 1.2) * 0.04 : 0),
          5.5,
          dt
        );
        modDesign.position.z = THREE.MathUtils.damp(modDesign.position.z, mBTargetZ, 5.5, dt);
        const sB = THREE.MathUtils.damp(modDesign.scale.x, mBTargetS, 6.2, dt);
        modDesign.scale.setScalar(sB);
        modDesign.visible = sB > 0.02;
        modDesign.rotation.x = THREE.MathUtils.damp(
          modDesign.rotation.x,
          s === 1 ? -0.18 : -0.26,
          5.5,
          dt
        );

        // 4. Module C — SaaS Multi-Tenant Cluster
        const mCTargetX = s === 0 ? 0.95 : s === 1 ? 1.1 : 0.0;
        const mCTargetY = s === 0 ? 0.16 : s === 1 ? 0.72 : 0.86;
        const mCTargetZ = s === 0 ? -0.35 : s === 1 ? -0.12 : -0.05;
        const mCTargetS = s === 0 ? 0.001 : s === 1 ? 0.94 : 0.92;
        modSaas.position.x = THREE.MathUtils.damp(modSaas.position.x, mCTargetX, 5.5, dt);
        modSaas.position.y = THREE.MathUtils.damp(
          modSaas.position.y,
          mCTargetY + (s === 1 ? Math.sin(elapsed * 1.7 + 2.4) * 0.04 : 0),
          5.5,
          dt
        );
        modSaas.position.z = THREE.MathUtils.damp(modSaas.position.z, mCTargetZ, 5.5, dt);
        const sC = THREE.MathUtils.damp(modSaas.scale.x, mCTargetS, 6.2, dt);
        modSaas.scale.setScalar(sC);
        modSaas.visible = sC > 0.02;
        modSaas.rotation.y = THREE.MathUtils.damp(
          modSaas.rotation.y,
          s === 1 ? -0.38 : 0,
          5.5,
          dt
        );

        // Fan the 3 SaaS tenant slices gently when Step 1 is active
        saasCartridges.forEach((card, idx) => {
          const spread = s === 1 ? 0.18 : 0.125;
          card.position.y = THREE.MathUtils.damp(card.position.y, (idx - 1) * spread, 6, dt);
          const slide = s === 1 ? (idx === 1 ? 0.14 : 0) : 0;
          card.position.z = THREE.MathUtils.damp(card.position.z, slide, 6, dt);
        });

        // Optical crystal collar settles cleanly in Step 0 & Step 2
        const capTargetY = s === 2 ? 1.12 : 0.3;
        const capTargetS = s === 1 ? 0.001 : s === 2 ? 1.05 : 1.25;
        crystalCap.position.y = THREE.MathUtils.damp(crystalCap.position.y, capTargetY, 5.5, dt);
        const capS = THREE.MathUtils.damp(crystalCap.scale.x, capTargetS, 6, dt);
        crystalCap.scale.setScalar(capS);
        crystalCap.visible = capS > 0.02;

        coreWarmLight.intensity = 1.25 + Math.sin(elapsed * 2.2) * 0.22 + pulseRef.current * 0.6;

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

  if (webglUnavailable) {
    return (
      <div className={`w-full h-full flex items-center justify-center ${className}`}>
        <div className="w-40 h-40 rounded-full bg-[#FFEA8A] flex items-center justify-center text-[#534D5B] font-display font-semibold text-xl">
          plunz labs
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Plunz Labs studio introduction sculpture"
      className={`w-full h-full select-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
};
