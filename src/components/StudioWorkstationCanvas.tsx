import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Language } from '../types';
import {
  createPlunzMaterials,
  createRoundedRectShape,
  createStudioTextures,
  detectRenderProfile,
  drawWorkstationLaptopScreen,
  scheduleAfterDraw,
  setupStudioLighting,
} from '../three/studioSetup';

export type WorkstationFocus = 'bespoke' | 'saas' | 'design';

interface StudioWorkstationCanvasProps {
  language?: Language;
  className?: string;
  focusMode: WorkstationFocus;
  onFocusModeChange?: (mode: WorkstationFocus) => void;
  scrollProgressRef?: React.RefObject<number>;
  paused?: boolean;
}

interface ExplodablePart {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  delta: THREE.Vector3;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _colorTmp = new THREE.Color();

export const StudioWorkstationCanvas: React.FC<StudioWorkstationCanvasProps> = ({
  language = 'tr',
  className = '',
  focusMode,
  onFocusModeChange,
  scrollProgressRef,
  paused = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [macro, setMacro] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const focusRef = useRef<WorkstationFocus>(focusMode);
  const langRef = useRef<Language>(language);
  const explodedRef = useRef<boolean>(false);
  const macroRef = useRef<boolean>(false);
  const pausedRef = useRef<boolean>(paused);
  const scrollRef = useRef<React.RefObject<number> | undefined>(scrollProgressRef);
  const onFocusChangeRef = useRef(onFocusModeChange);
  const redrawScreenRef = useRef<(() => void) | null>(null);
  const keyPulseRef = useRef<number>(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    focusRef.current = focusMode;
    keyPulseRef.current = 1;
    redrawScreenRef.current?.();
  }, [focusMode]);

  useEffect(() => {
    langRef.current = language;
    redrawScreenRef.current?.();
  }, [language]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    macroRef.current = macro;
  }, [macro]);

  useEffect(() => {
    scrollRef.current = scrollProgressRef;
  }, [scrollProgressRef]);

  useEffect(() => {
    onFocusChangeRef.current = onFocusModeChange;
  }, [onFocusModeChange]);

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
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    // Critical for mobile UX: never block vertical page scrolling!
    canvas.style.touchAction = 'pan-y';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 45);

    const studioLight = setupStudioLighting(scene, renderer, profile);
    const textures = createStudioTextures(renderer.capabilities.getMaxAnisotropy());
    const materials = createPlunzMaterials(textures, profile);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const explodables: ExplodablePart[] = [];
    const addExplodable = (object: THREE.Object3D, dx: number, dy: number, dz: number) => {
      explodables.push({
        object,
        basePos: object.position.clone(),
        delta: new THREE.Vector3(dx, dy, dz),
      });
    };

    const deskRoot = new THREE.Group();
    deskRoot.position.set(0, -0.32, 0);
    scene.add(deskRoot);

    // Subtle grounded architectural desk mat (flush ultra-thin stone suede pad, frameless on page)
    const matGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(3.55, 2.25, 0.18), {
        depth: 0.022,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        curveSegments: 16,
      })
    );
    matGeo.rotateX(Math.PI / 2);
    matGeo.center();
    const deskMat = new THREE.Mesh(matGeo, materials.warmLimestone);
    deskMat.position.set(0, -0.02, 0.06);
    deskMat.receiveShadow = true;
    deskRoot.add(deskMat);

    // Subtle hairline brass inlay framing the desk mat corner
    const matTrimGeo = track(new THREE.BoxGeometry(3.26, 0.008, 0.014));
    const matTrimFront = new THREE.Mesh(matTrimGeo, materials.sunBrassTrim);
    matTrimFront.position.set(0, -0.004, 1.11);
    deskRoot.add(matTrimFront);

    // =========================================================================
    // 1. CNC UNIBODY STUDIO LAPTOP (Centerpiece — Bespoke / SaaS / Design Live Display)
    // =========================================================================
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-0.08, 0.0, 0.05);
    laptopGroup.rotation.y = 0.08;
    laptopGroup.userData.focusTarget = 'bespoke';
    deskRoot.add(laptopGroup);

    // Lower unibody base deck
    const baseDeckGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(1.92, 1.32, 0.09), {
        depth: 0.068,
        bevelEnabled: true,
        bevelSegments: 5,
        bevelSize: 0.018,
        bevelThickness: 0.014,
        curveSegments: 14,
      })
    );
    baseDeckGeo.rotateX(Math.PI / 2);
    baseDeckGeo.center();
    const baseDeck = new THREE.Mesh(baseDeckGeo, materials.brushedSilverStone);
    baseDeck.position.y = 0.048;
    baseDeck.castShadow = true;
    baseDeck.receiveShadow = true;
    laptopGroup.add(baseDeck);

    // 4 machined dark plum rubber feet under laptop
    const footGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 16));
    const footPos: [number, number][] = [
      [-0.78, -0.48],
      [0.78, -0.48],
      [-0.78, 0.48],
      [0.78, 0.48],
    ];
    footPos.forEach(([fx, fz]) => {
      const f = new THREE.Mesh(footGeo, materials.plumAnodized);
      f.position.set(fx, 0.008, fz);
      laptopGroup.add(f);
    });

    // Machined side USB-C / power port recesses with brass rings
    const portGeo = track(new THREE.CapsuleGeometry(0.011, 0.036, 6, 8));
    portGeo.rotateX(Math.PI / 2);
    [-0.36, -0.24].forEach((pz) => {
      const port = new THREE.Mesh(portGeo, materials.darkRecess);
      port.position.set(-0.978, 0.048, pz);
      laptopGroup.add(port);
    });

    // Recessed keyboard well + 44 sculpted keycaps (1 single InstancedMesh draw call!)
    const kbAssembly = new THREE.Group();
    kbAssembly.position.set(0, 0.092, -0.14);
    laptopGroup.add(kbAssembly);
    addExplodable(kbAssembly, 0, 0.24, 0);

    const kbWellGeo = track(new THREE.BoxGeometry(1.64, 0.012, 0.66));
    const kbWell = new THREE.Mesh(kbWellGeo, materials.darkRecess);
    kbAssembly.add(kbWell);

    const keycapGeo = track(new THREE.BoxGeometry(0.115, 0.022, 0.11));
    const keycapMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.48,
        metalness: 0.05,
        envMapIntensity: 0.85,
      })
    );
    const keyCount = 44; // 4 rows x 11 columns
    const keyMesh = new THREE.InstancedMesh(keycapGeo, keycapMat, keyCount);
    keyMesh.castShadow = true;
    keyMesh.receiveShadow = true;
    const dummy = new THREE.Object3D();
    let kIdx = 0;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 11; col++) {
        const kx = (col - 5) * 0.142;
        const kz = (row - 1.5) * 0.142;
        const isSpace = row === 3 && col >= 3 && col <= 7;
        dummy.position.set(kx, 0.012, kz);
        dummy.scale.set(isSpace ? 1.18 : 1, 1, 1);
        dummy.updateMatrix();
        keyMesh.setMatrixAt(kIdx, dummy.matrix);

        // Editorial keycap colorway: plum keys with #FFEA8A Esc & Enter accents
        const isAccent = (row === 0 && col === 0) || (row === 2 && col === 10);
        const isLightMod = row === 3 && (col < 3 || col > 7);
        _colorTmp.set(isAccent ? '#FFEA8A' : isLightMod ? '#F4F3EF' : '#534D5B');
        keyMesh.setColorAt(kIdx, _colorTmp);
        kIdx++;
      }
    }
    keyMesh.instanceMatrix.needsUpdate = true;
    if (keyMesh.instanceColor) keyMesh.instanceColor.needsUpdate = true;
    keyMesh.computeBoundingSphere();
    kbAssembly.add(keyMesh);

    // Chamfered precision trackpad + hairline brass inlay border
    const trackpadGeo = track(new THREE.BoxGeometry(0.68, 0.01, 0.36));
    const trackpad = new THREE.Mesh(trackpadGeo, materials.bonePorcelain);
    trackpad.position.set(0, 0.09, 0.41);
    trackpad.receiveShadow = true;
    const tpRimGeo = track(new THREE.BoxGeometry(0.7, 0.008, 0.38));
    const tpRim = new THREE.Mesh(tpRimGeo, materials.sunBrassTrim);
    tpRim.position.set(0, 0.088, 0.41);
    laptopGroup.add(trackpad, tpRim);

    // Anodized plum hinge barrel
    const hingeGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 1.46, 24));
    hingeGeo.rotateZ(Math.PI / 2);
    const hinge = new THREE.Mesh(hingeGeo, materials.plumAnodized);
    hinge.position.set(0, 0.092, -0.63);
    hinge.castShadow = true;
    laptopGroup.add(hinge);

    // Live procedural 512x320 Laptop Display CanvasTexture
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 320;
    const screenCtx = screenCanvas.getContext('2d');
    if (screenCtx) {
      drawWorkstationLaptopScreen(screenCtx, focusRef.current, langRef.current);
    }
    const screenTex = track(new THREE.CanvasTexture(screenCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    screenTex.needsUpdate = true;

    redrawScreenRef.current = () => {
      if (screenCtx) {
        drawWorkstationLaptopScreen(screenCtx, focusRef.current, langRef.current);
        screenTex.needsUpdate = true;
      }
    };

    // Hinged Display Lid Assembly
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.098, -0.635);
    lidPivot.rotation.x = -0.26; // Natural ergonomic 105-deg open angle
    laptopGroup.add(lidPivot);
    addExplodable(lidPivot, 0, 0.32, -0.22);

    const lidShellGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(1.9, 1.24, 0.085), {
        depth: 0.032,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.014,
        bevelThickness: 0.01,
        curveSegments: 14,
      })
    );
    lidShellGeo.center();
    const lidShell = new THREE.Mesh(lidShellGeo, materials.plumCeramic);
    lidShell.position.set(0, 0.64, -0.015);
    lidShell.castShadow = true;
    lidShell.receiveShadow = true;
    lidPivot.add(lidShell);

    // Subtle brass Plunz emblem inlay on the back of the laptop lid
    const backBadgeGeo = track(new THREE.TorusGeometry(0.11, 0.014, 12, 32));
    const backBadge = new THREE.Mesh(backBadgeGeo, materials.sunBrassTrim);
    backBadge.position.set(0, 0.64, -0.044);
    const backDotGeo = track(new THREE.SphereGeometry(0.036, 16, 12));
    const backDot = new THREE.Mesh(backDotGeo, materials.sunAlabaster);
    backDot.position.set(0.04, 0.64, -0.044);
    lidPivot.add(backBadge, backDot);

    // Dark anodized screen bezel
    const bezelGeo = track(new THREE.BoxGeometry(1.84, 1.18, 0.012));
    const bezel = new THREE.Mesh(bezelGeo, materials.darkRecess);
    bezel.position.set(0, 0.64, 0.008);
    lidPivot.add(bezel);

    // Crisp illuminated display panel
    const panelMat = track(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color('#FFFFFF'),
        emissiveIntensity: 0.32,
        roughness: 0.16,
        metalness: 0.05,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const panelGeo = track(new THREE.PlaneGeometry(1.74, 1.08));
    const panel = new THREE.Mesh(panelGeo, panelMat);
    panel.position.set(0, 0.635, 0.016);
    lidPivot.add(panel);

    // Top-center sapphire webcam micro-lens
    const camLensGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 16));
    camLensGeo.rotateX(Math.PI / 2);
    const camLens = new THREE.Mesh(camLensGeo, materials.sunBrassTrim);
    camLens.position.set(0, 1.2, 0.015);
    lidPivot.add(camLens);

    // =========================================================================
    // 2. TACTILE MECHANICAL STUDIO MACRO PAD & KNURLED ROTARY DIAL (Front-Right)
    // =========================================================================
    const padGroup = new THREE.Group();
    padGroup.position.set(1.26, 0.0, 0.42);
    padGroup.rotation.y = -0.26;
    padGroup.userData.focusTarget = 'saas';
    deskRoot.add(padGroup);
    addExplodable(padGroup, 0.28, 0.14, 0.16);

    const padChassisGeo = track(
      new THREE.ExtrudeGeometry(createRoundedRectShape(0.68, 0.78, 0.09), {
        depth: 0.09,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.018,
        bevelThickness: 0.016,
        curveSegments: 14,
      })
    );
    padChassisGeo.rotateX(Math.PI / 2);
    padChassisGeo.center();
    const padChassis = new THREE.Mesh(padChassisGeo, materials.plumCeramic);
    padChassis.position.y = 0.06;
    padChassis.castShadow = true;
    padChassis.receiveShadow = true;
    padGroup.add(padChassis);

    // Top anodized faceplate inlay
    const padPlateGeo = track(new THREE.BoxGeometry(0.58, 0.012, 0.68));
    const padPlate = new THREE.Mesh(padPlateGeo, materials.plumAnodized);
    padPlate.position.y = 0.118;
    padGroup.add(padPlate);

    // Motorized Diamond-Knurled Champagne-Brass Rotary Encoder Knob
    const rotaryKnobGroup = new THREE.Group();
    rotaryKnobGroup.position.set(0, 0.14, -0.17);
    padGroup.add(rotaryKnobGroup);
    addExplodable(rotaryKnobGroup, 0, 0.28, 0);

    const knobCollarGeo = track(new THREE.TorusGeometry(0.15, 0.014, 12, 36));
    knobCollarGeo.rotateX(Math.PI / 2);
    const knobCollar = new THREE.Mesh(knobCollarGeo, materials.sunBrassTrim);
    knobCollar.position.y = -0.01;

    const knobDrumGeo = track(new THREE.CylinderGeometry(0.135, 0.142, 0.115, 40));
    const knobDrum = new THREE.Mesh(knobDrumGeo, materials.sunBrassKnurled);
    knobDrum.position.y = 0.055;
    knobDrum.castShadow = true;

    const knobTopGeo = track(new THREE.CylinderGeometry(0.125, 0.135, 0.018, 36));
    const knobTop = new THREE.Mesh(knobTopGeo, materials.sunBrassTrim);
    knobTop.position.y = 0.118;

    const knobPointerGeo = track(new THREE.BoxGeometry(0.018, 0.014, 0.075));
    const knobPointer = new THREE.Mesh(knobPointerGeo, materials.plumAnodized);
    knobPointer.position.set(0, 0.128, -0.045);

    rotaryKnobGroup.add(knobCollar, knobDrum, knobTop, knobPointer);

    // 4 Tactile Mechanical Macro Keys (animated subtle press on mode change)
    const macroKeyMeshes: THREE.Mesh[] = [];
    const macroCapGeo = track(new THREE.BoxGeometry(0.18, 0.055, 0.16));
    const macroCollarGeo = track(new THREE.BoxGeometry(0.2, 0.02, 0.18));
    const macroCoords: [number, number, boolean][] = [
      [-0.13, 0.08, true],
      [0.13, 0.08, false],
      [-0.13, 0.27, false],
      [0.13, 0.27, true],
    ];
    macroCoords.forEach(([mx, mz, isYellow]) => {
      const collar = new THREE.Mesh(macroCollarGeo, materials.darkRecess);
      collar.position.set(mx, 0.125, mz);
      const cap = new THREE.Mesh(macroCapGeo, isYellow ? materials.sunAlabaster : materials.bonePorcelain);
      cap.position.set(mx, 0.156, mz);
      cap.castShadow = true;
      padGroup.add(collar, cap);
      macroKeyMeshes.push(cap);
    });

    // =========================================================================
    // 3. ARTICULATED CERAMIC & BRASS ARCHITECT'S DESK LAMP (Back-Left)
    // =========================================================================
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-1.34, 0.0, -0.44);
    lampGroup.rotation.y = 0.56;
    lampGroup.userData.focusTarget = 'design';
    deskRoot.add(lampGroup);
    addExplodable(lampGroup, -0.26, 0.1, -0.14);

    // Weighted matte plum stoneware circular base + brass trim collar + tactile toggle switch
    const lampBaseGeo = track(new THREE.CylinderGeometry(0.29, 0.34, 0.095, 40));
    const lampBase = new THREE.Mesh(lampBaseGeo, materials.plumCeramic);
    lampBase.position.y = 0.048;
    lampBase.castShadow = true;
    lampBase.receiveShadow = true;

    const lampBaseRingGeo = track(new THREE.TorusGeometry(0.305, 0.014, 12, 40));
    lampBaseRingGeo.rotateX(Math.PI / 2);
    const lampBaseRing = new THREE.Mesh(lampBaseRingGeo, materials.sunBrassTrim);
    lampBaseRing.position.y = 0.094;

    const lampSwitchGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 20));
    const lampSwitch = new THREE.Mesh(lampSwitchGeo, materials.sunAlabaster);
    lampSwitch.position.set(0.16, 0.105, 0.08);
    lampGroup.add(lampBase, lampBaseRing, lampSwitch);

    // Lower cantilevered brushed-brass twin-rod arm
    const lowerArmGeo = track(new THREE.CylinderGeometry(0.022, 0.024, 1.05, 18));
    const lowerArm = new THREE.Mesh(lowerArmGeo, materials.sunBrassTrim);
    lowerArm.position.set(-0.08, 0.56, 0);
    lowerArm.rotation.z = 0.22;
    lowerArm.castShadow = true;
    lampGroup.add(lowerArm);

    // Machined anodized elbow pivot drum + brass center bolt
    const elbowGroup = new THREE.Group();
    elbowGroup.position.set(-0.2, 1.04, 0);
    lampGroup.add(elbowGroup);

    const elbowDrumGeo = track(new THREE.CylinderGeometry(0.064, 0.064, 0.09, 24));
    elbowDrumGeo.rotateX(Math.PI / 2);
    const elbowDrum = new THREE.Mesh(elbowDrumGeo, materials.plumAnodized);
    const elbowBoltGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.11, 20));
    elbowBoltGeo.rotateX(Math.PI / 2);
    const elbowBolt = new THREE.Mesh(elbowBoltGeo, materials.sunBrassTrim);
    elbowGroup.add(elbowDrum, elbowBolt);

    // Upper forward-reaching brushed-brass arm
    const upperArmGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 18));
    const upperArm = new THREE.Mesh(upperArmGeo, materials.sunBrassTrim);
    upperArm.position.set(0.32, 0.24, 0);
    upperArm.rotation.z = -1.0;
    upperArm.castShadow = true;
    elbowGroup.add(upperArm);

    // Articulated Matte Porcelain Shade + Luminous #FFEA8A Diffuser Bulb + Real Warm PointLight
    const lampHeadGroup = new THREE.Group();
    lampHeadGroup.position.set(0.68, 0.44, 0);
    lampHeadGroup.rotation.z = -0.35;
    elbowGroup.add(lampHeadGroup);
    addExplodable(lampHeadGroup, 0.12, 0.24, 0);

    const shadePoints = [
      new THREE.Vector2(0.06, 0.18),
      new THREE.Vector2(0.11, 0.16),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.32, -0.14),
      new THREE.Vector2(0.30, -0.15),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.06, 0.15),
    ];
    const shadeGeo = track(new THREE.LatheGeometry(shadePoints, 40));
    shadeGeo.computeVertexNormals();
    const shadeMesh = new THREE.Mesh(shadeGeo, materials.bonePorcelain);
    shadeMesh.castShadow = true;

    const shadeCrownGeo = track(new THREE.CylinderGeometry(0.072, 0.072, 0.06, 24));
    const shadeCrown = new THREE.Mesh(shadeCrownGeo, materials.plumAnodized);
    shadeCrown.position.y = 0.18;

    const bulbGeo = track(new THREE.SphereGeometry(0.105, 24, 18));
    const bulb = new THREE.Mesh(bulbGeo, materials.sunAlabaster);
    bulb.position.y = -0.02;

    const lampLight = new THREE.PointLight(0xffea8a, 2.1, 4.6, 1.8);
    lampLight.position.set(0.08, -0.16, 0.1);
    lampHeadGroup.add(shadeMesh, shadeCrown, bulb, lampLight);

    // =========================================================================
    // 4. PORCELAIN ESPRESSO CUP, SAUCER & HEX BRASS DRAFTING STYLUS (Front-Left)
    // =========================================================================
    const cupGroup = new THREE.Group();
    cupGroup.position.set(-1.26, 0.0, 0.56);
    cupGroup.userData.focusTarget = 'design';
    deskRoot.add(cupGroup);
    addExplodable(cupGroup, -0.22, 0.16, 0.2);

    // Sculpted saucer (LatheGeometry)
    const saucerPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.33, 0.036),
      new THREE.Vector2(0.335, 0.048),
      new THREE.Vector2(0.22, 0.022),
      new THREE.Vector2(0.14, 0.014),
      new THREE.Vector2(0.0, 0.014),
    ];
    const saucerGeo = track(new THREE.LatheGeometry(saucerPts, 36));
    saucerGeo.computeVertexNormals();
    const saucer = new THREE.Mesh(saucerGeo, materials.bonePorcelain);
    saucer.castShadow = true;
    saucer.receiveShadow = true;
    cupGroup.add(saucer);

    // Espresso cup body + C-handle + brass lip rim + rich crema surface
    const cupBodyGroup = new THREE.Group();
    cupBodyGroup.position.y = 0.02;
    cupGroup.add(cupBodyGroup);
    addExplodable(cupBodyGroup, 0, 0.24, 0);

    const cupPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.135, 0.0),
      new THREE.Vector2(0.185, 0.09),
      new THREE.Vector2(0.205, 0.24),
      new THREE.Vector2(0.182, 0.245),
      new THREE.Vector2(0.162, 0.09),
      new THREE.Vector2(0.115, 0.02),
      new THREE.Vector2(0.0, 0.02),
    ];
    const cupGeo = track(new THREE.LatheGeometry(cupPts, 36));
    cupGeo.computeVertexNormals();
    const cupMesh = new THREE.Mesh(cupGeo, materials.bonePorcelain);
    cupMesh.castShadow = true;
    cupMesh.receiveShadow = true;

    const cupLipGeo = track(new THREE.TorusGeometry(0.194, 0.008, 10, 36));
    cupLipGeo.rotateX(Math.PI / 2);
    const cupLip = new THREE.Mesh(cupLipGeo, materials.sunBrassTrim);
    cupLip.position.y = 0.243;

    const cremaGeo = track(new THREE.CircleGeometry(0.175, 28));
    cremaGeo.rotateX(-Math.PI / 2);
    const crema = new THREE.Mesh(cremaGeo, materials.espressoCrema);
    crema.position.y = 0.205;

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.185, 0.2, 0),
      new THREE.Vector3(0.285, 0.195, 0),
      new THREE.Vector3(0.285, 0.085, 0),
      new THREE.Vector3(0.175, 0.075, 0),
    ]);
    const handleGeo = track(new THREE.TubeGeometry(handleCurve, 22, 0.019, 10, false));
    const handle = new THREE.Mesh(handleGeo, materials.bonePorcelain);
    handle.castShadow = true;

    cupBodyGroup.add(cupMesh, cupLip, crema, handle);

    // Precision Hexagonal Brass Drafting Stylus on Porcelain Cradle (Front-Center)
    const stylusGroup = new THREE.Group();
    stylusGroup.position.set(-0.22, 0.024, 0.92);
    stylusGroup.rotation.y = 0.08;
    deskRoot.add(stylusGroup);
    addExplodable(stylusGroup, 0, 0.18, 0.22);

    const penBodyGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6));
    penBodyGeo.rotateZ(Math.PI / 2);
    const penBody = new THREE.Mesh(penBodyGeo, materials.sunBrassTrim);
    penBody.castShadow = true;

    const penGripGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 20));
    penGripGeo.rotateZ(Math.PI / 2);
    const penGrip = new THREE.Mesh(penGripGeo, materials.plumKnurled);
    penGrip.position.x = 0.2;

    const penTipGeo = track(new THREE.ConeGeometry(0.021, 0.095, 16));
    penTipGeo.rotateZ(-Math.PI / 2);
    const penTip = new THREE.Mesh(penTipGeo, materials.plumAnodized);
    penTip.position.x = 0.4;

    const penTailGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.045, 16));
    penTailGeo.rotateZ(Math.PI / 2);
    const penTail = new THREE.Mesh(penTailGeo, materials.sunAlabaster);
    penTail.position.x = -0.375;

    stylusGroup.add(penBody, penGrip, penTip, penTail);

    // Grounded frameless soft shadow catcher + radial AO shadow directly on the white page!
    const shadowFloorGeo = track(new THREE.PlaneGeometry(14, 14));
    const shadowFloorMat = track(new THREE.ShadowMaterial({ opacity: 0.13, color: 0x534d5b }));
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.35;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const aoGeo = track(new THREE.PlaneGeometry(5.2, 3.8));
    const aoMat = track(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    const aoDisc = new THREE.Mesh(aoGeo, aoMat);
    aoDisc.rotation.x = -Math.PI / 2;
    aoDisc.position.set(0, -0.345, 0.04);
    scene.add(aoDisc);

    if (!profile.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Camera spherical orbit state
    const camState = {
      az: 0.36,
      pol: 1.06,
      targetAz: 0.36,
      targetPol: 1.06,
      baseRadius: 5.55,
      radius: 5.55,
    };

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      camera.aspect = w / h;
      camState.baseRadius = w < 440 ? 6.5 : w < 640 ? 5.95 : 5.45;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Strict visibility pausing so off-screen scenes consume 0% GPU/CPU on mobile!
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    // Pointer drag orbit + direct object tap to switch Hero focus mode
    let dragging = false;
    let dragMoved = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let pointerNx = 0;
    let pointerNy = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragMoved = false;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerNx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      pointerNy = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));

      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 6) {
        dragMoved = true;
      }
      lastX = e.clientX;
      lastY = e.clientY;
      camState.targetAz -= dx * 0.008;
      camState.targetPol = Math.max(0.68, Math.min(1.36, camState.targetPol - dy * 0.0045));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragging && !dragMoved) {
        const rect = canvas.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_ndc, camera);
        const hits = _raycaster.intersectObjects(deskRoot.children, true);
        let tappedFocus: WorkstationFocus | null = null;
        if (hits.length > 0) {
          let cur: THREE.Object3D | null = hits[0].object;
          while (cur) {
            if (cur.userData?.focusTarget) {
              tappedFocus = cur.userData.focusTarget as WorkstationFocus;
              break;
            }
            cur = cur.parent;
          }
        }
        const order: WorkstationFocus[] = ['bespoke', 'saas', 'design'];
        const next =
          tappedFocus && tappedFocus !== focusRef.current
            ? tappedFocus
            : order[(order.indexOf(focusRef.current) + 1) % order.length];
        onFocusChangeRef.current?.(next);
        keyPulseRef.current = 1;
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

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    let frameId = 0;
    let disposed = false;
    let explodeFactor = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = profile.prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (isVisible && !contextLost && !pausedRef.current) {
        // Focus-driven framing azimuth & hardware response
        const focusAzOffset =
          focusRef.current === 'bespoke' ? 0 : focusRef.current === 'saas' ? 0.34 : -0.34;
        const rawScroll = scrollRef.current?.current ?? 0;
        const scrollAz = profile.prefersReducedMotion ? 0 : rawScroll * 0.42;

        camState.az = THREE.MathUtils.damp(camState.az, camState.targetAz, 4.8, dt);
        camState.pol = THREE.MathUtils.damp(camState.pol, camState.targetPol, 4.8, dt);
        const targetRad = macroRef.current ? camState.baseRadius * 0.66 : camState.baseRadius;
        camState.radius = THREE.MathUtils.damp(camState.radius, targetRad, 5.2, dt);

        const finalAz =
          camState.az +
          focusAzOffset * 0.45 +
          scrollAz +
          (profile.prefersReducedMotion ? 0 : pointerNx * 0.08);
        const finalPol = Math.max(
          0.62,
          Math.min(1.38, camState.pol + (profile.prefersReducedMotion ? 0 : pointerNy * 0.05))
        );

        camera.position.set(
          Math.sin(finalPol) * Math.sin(finalAz) * camState.radius,
          Math.cos(finalPol) * camState.radius + 0.14,
          Math.sin(finalPol) * Math.cos(finalAz) * camState.radius
        );
        camera.lookAt(0, 0.14, 0);

        // Smooth studio light tracking
        studioLight.keyLight.position.x = -4.2 + pointerNx * 0.9;
        studioLight.keyLight.position.y = 6.6 - pointerNy * 0.5;

        // Rotary brass encoder smoothly turns to detent per discipline
        const targetKnobRot =
          focusRef.current === 'bespoke' ? -0.9 : focusRef.current === 'saas' ? 0 : 0.9;
        rotaryKnobGroup.rotation.y = THREE.MathUtils.damp(
          rotaryKnobGroup.rotation.y,
          targetKnobRot,
          7,
          dt
        );

        // Articulated architect's lamp gently turns toward the active workspace object
        const targetLampYaw =
          focusRef.current === 'bespoke' ? 0.56 : focusRef.current === 'saas' ? 0.4 : 0.82;
        lampGroup.rotation.y = THREE.MathUtils.damp(lampGroup.rotation.y, targetLampYaw, 4.5, dt);
        lampHeadGroup.rotation.z = -0.35 + Math.sin(elapsed * 0.9) * 0.025;

        // Laptop lid subtle ergonomic micro-angle response
        const targetLidAngle =
          focusRef.current === 'bespoke' ? -0.25 : focusRef.current === 'saas' ? -0.32 : -0.2;
        lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetLidAngle, 5, dt);

        // Tactile macro key press ripple when focus changes
        keyPulseRef.current = THREE.MathUtils.damp(keyPulseRef.current, 0, 8, dt);
        macroKeyMeshes.forEach((km, idx) => {
          const dip =
            (idx === (focusRef.current === 'bespoke' ? 0 : focusRef.current === 'saas' ? 1 : 3)
              ? 0.018
              : 0.006) * keyPulseRef.current;
          km.position.y = 0.156 - dip;
        });

        // Smooth CAD exploded assembly transition
        explodeFactor = THREE.MathUtils.damp(explodeFactor, explodedRef.current ? 1 : 0, 5.5, dt);
        for (let i = 0; i < explodables.length; i++) {
          const ex = explodables[i];
          ex.object.position.set(
            ex.basePos.x + ex.delta.x * explodeFactor,
            ex.basePos.y + ex.delta.y * explodeFactor,
            ex.basePos.z + ex.delta.z * explodeFactor
          );
        }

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
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);

      disposables.forEach((d) => d.dispose());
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
          bespoke: 'Özel Yazılım',
          saas: 'SaaS Çekirdek',
          design: 'Arayüz & Sistem',
          explode: 'Katmanlar',
          macro: 'Makro',
          hint: 'Eşyalara dokunun veya yana sürükleyip 3B inceleyin',
        }
      : {
          bespoke: 'Bespoke Code',
          saas: 'SaaS Core',
          design: 'UI System',
          explode: 'Explode',
          macro: 'Macro',
          hint: 'Tap desk items or drag horizontally to orbit in 3D',
        };

  return (
    <div className={`relative flex flex-col h-full ${className}`}>
      <div
        ref={mountRef}
        className="relative flex-1 min-h-[340px] sm:min-h-[430px] select-none cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Plunz Labs software studio desk workstation"
      >
        {webglUnavailable && (
          <div className="w-full h-full flex items-center justify-center text-[14px] text-[#534D5B]/55">
            plunz labs · 3D studio workstation
          </div>
        )}
      </div>

      {/* Minimal Frameless Bottom Studio Controls */}
      <div className="pt-3 flex flex-wrap items-center justify-between gap-3 hairline-t">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="3D Studio focus">
          {(['bespoke', 'saas', 'design'] as WorkstationFocus[]).map((m) => {
            const active = focusMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onFocusModeChange?.(m)}
                className={`px-2.5 py-1.5 text-[11px] font-tech font-semibold tracking-[0.08em] rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#FFEA8A] text-[#534D5B]'
                    : 'text-[#534D5B]/60 hover:text-[#534D5B] hover:bg-[#F4F3EF]'
                }`}
              >
                {labels[m].toUpperCase()}
              </button>
            );
          })}
          <span className="mx-1 h-3.5 w-px bg-[#534D5B]/15" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`px-2.5 py-1.5 text-[11px] font-tech font-semibold tracking-[0.08em] rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              exploded
                ? 'bg-[#534D5B] text-white'
                : 'text-[#534D5B]/60 hover:text-[#534D5B] hover:bg-[#F4F3EF]'
            }`}
          >
            {labels.explode.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => setMacro((v) => !v)}
            className={`px-2.5 py-1.5 text-[11px] font-tech font-semibold tracking-[0.08em] rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              macro
                ? 'bg-[#534D5B] text-white'
                : 'text-[#534D5B]/60 hover:text-[#534D5B] hover:bg-[#F4F3EF]'
            }`}
          >
            {labels.macro.toUpperCase()}
          </button>
        </div>
        <span className="text-[12px] text-[#534D5B]/45 hidden xl:inline">{labels.hint}</span>
      </div>
    </div>
  );
};
