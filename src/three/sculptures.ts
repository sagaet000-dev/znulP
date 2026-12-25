import * as THREE from 'three';
import { StudioMaterialPalette } from './studioSetup';

export interface LocalColliderSphere {
  offset: THREE.Vector3;
  radius: number;
}

export interface SculptedActor {
  id: string;
  group: THREE.Group;
  colliderRadius: number;
  localSpheres: LocalColliderSphere[];
  mass: number;
  // Dynamic 3D physics state
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  scaleVel: number;
  elevation: number;
  phase: number;
  orbitRadius: number;
  orbitSpeed: number;
  orbitAngle: number;
  orbitTilt: number;
}

/**
 * Helper to create a smooth organically river-worn superellipsoid pebble BufferGeometry
 * with asymmetric sculptural faceting and seamless UV coordinates.
 */
function createOrganicPebbleGeometry(
  rx: number,
  ry: number,
  rz: number,
  asymmetry = 0.12,
  segments = 56
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.72));
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    // Superellipsoid soft flattening + subtle natural river-stone asymmetry
    const softFlat = 1 - 0.14 * Math.pow(Math.abs(ny), 2.4);
    const organic =
      1 +
      asymmetry * Math.sin(nx * 2.1 + 0.4) * Math.cos(nz * 1.8) +
      asymmetry * 0.55 * Math.cos(ny * 2.6 - nx * 1.3);

    const px = nx * rx * softFlat * organic;
    const py = ny * ry * (1 + asymmetry * 0.35 * Math.sin(nx * 1.7));
    const pz = nz * rz * softFlat * organic;

    pos.setXYZ(i, px, py, pz);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * 1. PRIMARY HERO SCULPTURE: The Plunz Crescent Cradle (3-part composite industrial sculpture)
 * Sculpted via multi-segment beveled organic ExtrudeGeometry with gentle Z-doming,
 * paired with a precision recessed satin-anodized inner contour bezel and subtle base foot.
 */
function buildPlunzCradle(
  materials: StudioMaterialPalette,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const group = new THREE.Group();

  // Trace the iconic organic Plunz Labs cradle curve in centered coordinates
  const shape = new THREE.Shape();
  shape.moveTo(0.05, 0.92);
  shape.bezierCurveTo(-0.22, 0.94, -0.44, 0.76, -0.62, 0.48);
  shape.bezierCurveTo(-0.9, 0.02, -1.08, -0.42, -0.96, -0.82);
  shape.bezierCurveTo(-0.82, -1.26, -0.34, -1.48, 0.12, -1.46);
  shape.bezierCurveTo(0.52, -1.44, 0.86, -1.2, 1.0, -0.78);
  shape.bezierCurveTo(1.03, -0.7, 0.96, -0.64, 0.89, -0.7);
  shape.bezierCurveTo(0.7, -0.86, 0.48, -0.94, 0.25, -0.86);
  shape.bezierCurveTo(-0.02, -0.76, -0.14, -0.48, -0.06, -0.2);
  shape.bezierCurveTo(0.01, 0.04, 0.2, 0.2, 0.36, 0.42);
  shape.bezierCurveTo(0.49, 0.6, 0.46, 0.84, 0.28, 0.92);
  shape.bezierCurveTo(0.21, 0.95, 0.13, 0.93, 0.05, 0.92);

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.19,
    bevelSegments: 16,
    curveSegments: 48,
  });
  extrudeGeo.center();

  // Apply gentle pillowed 3D doming so front/back faces curve like hand-turned ceramic
  const pos = extrudeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const radial = Math.min(1, Math.hypot(x * 0.72, y * 0.56));
    const dome = 1 + (1 - radial * radial) * 0.16;
    pos.setZ(i, z * dome);
  }
  pos.needsUpdate = true;
  extrudeGeo.computeVertexNormals();
  geometriesToDispose.push(extrudeGeo);

  const mainMesh = new THREE.Mesh(extrudeGeo, materials.plumCeramic);
  mainMesh.castShadow = true;
  mainMesh.receiveShadow = true;
  mainMesh.scale.setScalar(0.68);
  group.add(mainMesh);

  // Secondary precision detail: recessed anodized contour ring along the inner concave hollow
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.25, 0),
    new THREE.Vector3(-0.02, -0.06, 0),
    new THREE.Vector3(-0.01, -0.38, 0),
    new THREE.Vector3(0.24, -0.56, 0),
    new THREE.Vector3(0.55, -0.52, 0),
  ]);
  const trimGeo = new THREE.TubeGeometry(arcCurve, 44, 0.032, 16, false);
  geometriesToDispose.push(trimGeo);
  const trimMesh = new THREE.Mesh(trimGeo, materials.plumAnodized);
  trimMesh.castShadow = true;
  trimMesh.receiveShadow = true;
  group.add(trimMesh);

  // Tertiary tactile detail: subtle anodized chamfer button recessed near top-left shoulder
  const studGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.58, 32);
  studGeo.rotateX(Math.PI / 2);
  geometriesToDispose.push(studGeo);
  const studMesh = new THREE.Mesh(studGeo, materials.plumAnodized);
  studMesh.position.set(-0.24, 0.24, 0);
  studMesh.castShadow = true;
  studMesh.receiveShadow = true;
  group.add(studMesh);

  return group;
}

/**
 * 2. LUMINOUS SUN DROPLET: Smooth parametric LatheGeometry teardrop with champagne-brass collar
 * + real physical PointLight that bathes nearby ceramic pieces in warm #FFEA8A bounce!
 */
function buildSunDroplet(
  materials: StudioMaterialPalette,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const group = new THREE.Group();

  // Custom smooth Bezier-sampled teardrop profile for LatheGeometry (no pinched sharp pole)
  const points: THREE.Vector2[] = [];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = bottom pole, 1 = rounded teardrop apex
    const y = -0.56 + t * 1.18;
    // Smooth pear/droplet radius profile
    const sinPart = Math.sin(Math.pow(t, 0.68) * Math.PI);
    const bulge = Math.pow(1 - t * 0.52, 0.65);
    const r = Math.max(0.0008, sinPart * bulge * 0.44);
    points.push(new THREE.Vector2(r, y));
  }
  const dropletGeo = new THREE.LatheGeometry(points, 56);
  dropletGeo.computeVertexNormals();
  geometriesToDispose.push(dropletGeo);

  const dropletMesh = new THREE.Mesh(dropletGeo, materials.sunAlabaster);
  dropletMesh.castShadow = true;
  dropletMesh.receiveShadow = true;
  group.add(dropletMesh);

  // Subtle machined champagne-brass equatorial micro-collar near lower third
  const collarGeo = new THREE.TorusGeometry(0.365, 0.016, 16, 56);
  collarGeo.rotateX(Math.PI / 2);
  geometriesToDispose.push(collarGeo);
  const collarMesh = new THREE.Mesh(collarGeo, materials.sunBrassTrim);
  collarMesh.position.y = -0.22;
  collarMesh.castShadow = true;
  group.add(collarMesh);

  // Precision finial cap on underside
  const capGeo = new THREE.CylinderGeometry(0.11, 0.08, 0.04, 32);
  geometriesToDispose.push(capGeo);
  const capMesh = new THREE.Mesh(capGeo, materials.sunBrassTrim);
  capMesh.position.y = -0.555;
  group.add(capMesh);

  // Real physical PointLight radiating gentle warm golden bounce onto neighboring 3D stones
  const warmBounce = new THREE.PointLight(0xffea8a, 1.85, 5.2, 1.8);
  warmBounce.position.set(0, -0.05, 0.12);
  group.add(warmBounce);

  return group;
}

/**
 * 3. HONED LIMESTONE BASE PEBBLE: Grounding warm stone sculpture with subtle recessed anodized groove
 */
function buildLimestoneBase(
  materials: StudioMaterialPalette,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const group = new THREE.Group();

  const stoneGeo = createOrganicPebbleGeometry(0.92, 0.42, 0.68, 0.08, 56);
  geometriesToDispose.push(stoneGeo);
  const stoneMesh = new THREE.Mesh(stoneGeo, materials.warmLimestone);
  stoneMesh.castShadow = true;
  stoneMesh.receiveShadow = true;
  group.add(stoneMesh);

  // Subtle machined anodized base pedestal ring seated underneath
  const ringGeo = new THREE.TorusGeometry(0.56, 0.022, 16, 64);
  ringGeo.rotateX(Math.PI / 2);
  geometriesToDispose.push(ringGeo);
  const ringMesh = new THREE.Mesh(ringGeo, materials.plumAnodized);
  ringMesh.position.y = -0.28;
  ringMesh.castShadow = true;
  group.add(ringMesh);

  // Small polished porcelain dish inlay on upper surface
  const inlayGeo = new THREE.CylinderGeometry(0.24, 0.27, 0.05, 40);
  geometriesToDispose.push(inlayGeo);
  const inlayMesh = new THREE.Mesh(inlayGeo, materials.bonePorcelain);
  inlayMesh.position.set(0.08, 0.38, 0.02);
  inlayMesh.receiveShadow = true;
  group.add(inlayMesh);

  return group;
}

/**
 * 4. COMPOSITE PORCELAIN CAPSULE: Braun/Apple industrial craft capsule —
 * porcelain top dome + brushed plum anodized equatorial band + warm stone lower dome.
 */
function buildPorcelainCapsule(
  materials: StudioMaterialPalette,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const group = new THREE.Group();

  // Upper satin porcelain hemisphere + cylinder shoulder
  const topDomeGeo = new THREE.SphereGeometry(0.36, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.5);
  geometriesToDispose.push(topDomeGeo);
  const topDome = new THREE.Mesh(topDomeGeo, materials.bonePorcelain);
  topDome.position.y = 0.18;
  topDome.castShadow = true;
  topDome.receiveShadow = true;
  group.add(topDome);

  const upperBodyGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.18, 48, 1, false);
  geometriesToDispose.push(upperBodyGeo);
  const upperBody = new THREE.Mesh(upperBodyGeo, materials.bonePorcelain);
  upperBody.position.y = 0.09;
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  group.add(upperBody);

  // Recessed machined plum-anodized precision seam ring
  const seamGeo = new THREE.CylinderGeometry(0.348, 0.348, 0.065, 48);
  geometriesToDispose.push(seamGeo);
  const seamMesh = new THREE.Mesh(seamGeo, materials.plumAnodized);
  seamMesh.castShadow = true;
  seamMesh.receiveShadow = true;
  group.add(seamMesh);

  // Lower warm limestone shell
  const lowerBodyGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.16, 48, 1, false);
  geometriesToDispose.push(lowerBodyGeo);
  const lowerBody = new THREE.Mesh(lowerBodyGeo, materials.warmLimestone);
  lowerBody.position.y = -0.09;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  group.add(lowerBody);

  const bottomDomeGeo = new THREE.SphereGeometry(
    0.36,
    48,
    28,
    0,
    Math.PI * 2,
    Math.PI * 0.5,
    Math.PI * 0.5
  );
  geometriesToDispose.push(bottomDomeGeo);
  const bottomDome = new THREE.Mesh(bottomDomeGeo, materials.warmLimestone);
  bottomDome.position.y = -0.17;
  bottomDome.castShadow = true;
  bottomDome.receiveShadow = true;
  group.add(bottomDome);

  // Subtle horizontal orientation by default
  group.rotation.z = Math.PI * 0.42;
  return group;
}

/**
 * 5. BASALT COUNTERWEIGHT PEBBLE: Small smooth matte plum stone with a flush recessed #FFEA8A ceramic dot
 */
function buildBasaltCounterweight(
  materials: StudioMaterialPalette,
  geometriesToDispose: THREE.BufferGeometry[]
): THREE.Group {
  const group = new THREE.Group();

  const pebbleGeo = createOrganicPebbleGeometry(0.36, 0.29, 0.33, 0.1, 44);
  geometriesToDispose.push(pebbleGeo);
  const pebbleMesh = new THREE.Mesh(pebbleGeo, materials.plumCeramic);
  pebbleMesh.castShadow = true;
  pebbleMesh.receiveShadow = true;
  group.add(pebbleMesh);

  // Recessed sun-yellow satin inlay pin on upper crown
  const inlayGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.04, 32);
  geometriesToDispose.push(inlayGeo);
  const inlayMesh = new THREE.Mesh(inlayGeo, materials.sunAlabaster);
  inlayMesh.position.set(0, 0.275, 0);
  inlayMesh.castShadow = true;
  group.add(inlayMesh);

  // Precision brass bezel around the inlay
  const bezelGeo = new THREE.TorusGeometry(0.088, 0.01, 12, 32);
  bezelGeo.rotateX(Math.PI / 2);
  geometriesToDispose.push(bezelGeo);
  const bezelMesh = new THREE.Mesh(bezelGeo, materials.sunBrassTrim);
  bezelMesh.position.set(0, 0.285, 0);
  group.add(bezelMesh);

  return group;
}

export function createHeroSculptureActors(
  materials: StudioMaterialPalette
): { actors: SculptedActor[]; dispose: () => void } {
  const geometries: THREE.BufferGeometry[] = [];

  const cradleGroup = buildPlunzCradle(materials, geometries);
  const dropletGroup = buildSunDroplet(materials, geometries);
  const baseGroup = buildLimestoneBase(materials, geometries);
  const capsuleGroup = buildPorcelainCapsule(materials, geometries);
  const basaltGroup = buildBasaltCounterweight(materials, geometries);

  const actors: SculptedActor[] = [
    {
      id: 'limestone-base',
      group: baseGroup,
      colliderRadius: 0.92,
      // 3-sphere wide flat limestone silhouette
      localSpheres: [
        { offset: new THREE.Vector3(-0.46, 0, 0), radius: 0.48 },
        { offset: new THREE.Vector3(0, 0, 0), radius: 0.54 },
        { offset: new THREE.Vector3(0.46, 0, 0), radius: 0.48 },
      ],
      mass: 2.4,
      pos: new THREE.Vector3(-0.08, -1.16, -0.15),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(0.12, -0.25, -0.05),
      rotVel: new THREE.Vector3(),
      scale: 1,
      scaleVel: 0,
      elevation: 0,
      phase: 0.3,
      orbitRadius: 0.22,
      orbitSpeed: 0.26,
      orbitAngle: 0.4,
      orbitTilt: 0.2,
    },
    {
      id: 'plunz-cradle',
      group: cradleGroup,
      colliderRadius: 0.86,
      // 4-sphere organic crescent contour leaving the concave right pocket genuinely open for the sun droplet!
      localSpheres: [
        { offset: new THREE.Vector3(0.02, 0.52, 0), radius: 0.35 },
        { offset: new THREE.Vector3(-0.34, 0.08, 0), radius: 0.42 },
        { offset: new THREE.Vector3(-0.22, -0.44, 0), radius: 0.42 },
        { offset: new THREE.Vector3(0.28, -0.58, 0), radius: 0.34 },
      ],
      mass: 1.9,
      pos: new THREE.Vector3(-0.46, 0.06, 0.1),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(0.08, 0.32, -0.12),
      rotVel: new THREE.Vector3(),
      scale: 1,
      scaleVel: 0,
      elevation: 0,
      phase: 1.5,
      orbitRadius: 0.45,
      orbitSpeed: -0.34,
      orbitAngle: 1.6,
      orbitTilt: -0.25,
    },
    {
      id: 'sun-droplet',
      group: dropletGroup,
      colliderRadius: 0.52,
      // 2-sphere exact teardrop profile
      localSpheres: [
        { offset: new THREE.Vector3(0, -0.18, 0), radius: 0.41 },
        { offset: new THREE.Vector3(0, 0.26, 0), radius: 0.26 },
      ],
      mass: 1.1,
      pos: new THREE.Vector3(0.84, 0.22, 0.32),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(0.1, -0.28, -0.16),
      rotVel: new THREE.Vector3(),
      scale: 1,
      scaleVel: 0,
      elevation: 0,
      phase: 2.7,
      orbitRadius: 0.62,
      orbitSpeed: 0.42,
      orbitAngle: 2.8,
      orbitTilt: 0.34,
    },
    {
      id: 'porcelain-capsule',
      group: capsuleGroup,
      colliderRadius: 0.56,
      // 2-sphere exact capsule collider matching the two hemispherical caps
      localSpheres: [
        { offset: new THREE.Vector3(0, 0.18, 0), radius: 0.38 },
        { offset: new THREE.Vector3(0, -0.18, 0), radius: 0.38 },
      ],
      mass: 1.2,
      pos: new THREE.Vector3(-0.14, 1.32, -0.08),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(0.18, -0.38, 1.32),
      rotVel: new THREE.Vector3(),
      scale: 1,
      scaleVel: 0,
      elevation: 0,
      phase: 4.1,
      orbitRadius: 0.58,
      orbitSpeed: -0.46,
      orbitAngle: 4.2,
      orbitTilt: -0.3,
    },
    {
      id: 'basalt-counterweight',
      group: basaltGroup,
      colliderRadius: 0.38,
      localSpheres: [{ offset: new THREE.Vector3(0, 0, 0), radius: 0.38 }],
      mass: 0.85,
      pos: new THREE.Vector3(-1.42, -0.52, 0.36),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(0.32, 0.45, -0.22),
      rotVel: new THREE.Vector3(),
      scale: 1,
      scaleVel: 0,
      elevation: 0,
      phase: 5.4,
      orbitRadius: 0.72,
      orbitSpeed: 0.52,
      orbitAngle: 5.5,
      orbitTilt: 0.42,
    },
  ];

  // Tag every child mesh with its parent actor id for fast raycasting
  actors.forEach((actor) => {
    actor.group.position.copy(actor.pos);
    actor.group.rotation.copy(actor.rot);
    actor.group.traverse((obj) => {
      obj.userData.actorId = actor.id;
    });
  });

  return {
    actors,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
    },
  };
}
