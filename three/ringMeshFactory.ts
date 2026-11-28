import * as THREE from 'three';
import { RingMetalPreset } from '../../types';

export interface RingGeometrySpec {
  radius: number;
  width: number;
  thickness: number;
  metalPreset: RingMetalPreset;
  withDiamondCrown?: boolean;
  withPaveBand?: boolean;
  lowDetail?: boolean;
}

export function getMetalPalette(preset: RingMetalPreset): {
  primary: number;
  channel: number;
  bevel: number;
} {
  switch (preset) {
    case 'ouro_rose':
      return {
        primary: 0xe3a288,
        channel: 0xc98268,
        bevel: 0xf4c5b2,
      };
    case 'ouro_branco':
      return {
        primary: 0xe6e8ed,
        channel: 0xc4c8d1,
        bevel: 0xffffff,
      };
    case 'bicolor':
      return {
        primary: 0xd4af37,
        channel: 0xe6e8ed,
        bevel: 0xf0d27a,
      };
    case 'ouro_amarelo':
    default:
      return {
        primary: 0xd4af37,
        channel: 0xb78b20,
        bevel: 0xf3d87a,
      };
  }
}

/**
 * Builds a multi-part articulated wedding ring THREE.Group:
 * 1. Sculpted anatomical comfort-fit band via LatheGeometry
 * 2. Satin-brushed recessed central band for realistic metal contrast
 * 3. Twin polished diamond-cut shoulder bevel rims
 * 4. Optional prong-set faceted gem crown + InstancedMesh pavé band
 */
export function buildWeddingRingGroup(spec: RingGeometrySpec): {
  group: THREE.Group;
  materials: THREE.Material[];
  geometries: THREE.BufferGeometry[];
} {
  const {
    radius,
    width,
    thickness,
    metalPreset,
    withDiamondCrown = false,
    withPaveBand = false,
    lowDetail = false,
  } = spec;

  const group = new THREE.Group();
  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const palette = getMetalPalette(metalPreset);

  const radialSegments = lowDetail ? 44 : 84;
  const halfW = width * 0.5;
  const innerR = radius;
  const outerR = radius + thickness;

  // 1. Comfort-fit anatomical cross-section profile (Lathe around Y axis)
  const profilePoints: THREE.Vector2[] = [
    new THREE.Vector2(innerR + thickness * 0.16, -halfW),
    new THREE.Vector2(innerR + thickness * 0.02, -halfW * 0.62),
    new THREE.Vector2(innerR, 0),
    new THREE.Vector2(innerR + thickness * 0.02, halfW * 0.62),
    new THREE.Vector2(innerR + thickness * 0.16, halfW),
    new THREE.Vector2(outerR - thickness * 0.12, halfW),
    new THREE.Vector2(outerR, halfW * 0.72),
    new THREE.Vector2(outerR + thickness * 0.04, 0),
    new THREE.Vector2(outerR, -halfW * 0.72),
    new THREE.Vector2(outerR - thickness * 0.12, -halfW),
    new THREE.Vector2(innerR + thickness * 0.16, -halfW),
  ];

  const mainBandGeo = new THREE.LatheGeometry(profilePoints, radialSegments);
  mainBandGeo.computeVertexNormals();
  geometries.push(mainBandGeo);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: palette.primary,
    metalness: 1.0,
    roughness: lowDetail ? 0.16 : 0.12,
    clearcoat: lowDetail ? 0.35 : 0.85,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
  });
  materials.push(primaryMat);

  const mainMesh = new THREE.Mesh(mainBandGeo, primaryMat);
  mainMesh.name = 'AnatomicalGoldBand';
  group.add(mainMesh);

  // 2. Satin-brushed recessed central accent ring
  const channelGeo = new THREE.CylinderGeometry(
    outerR + thickness * 0.046,
    outerR + thickness * 0.046,
    width * 0.44,
    radialSegments,
    1,
    true
  );
  geometries.push(channelGeo);

  const channelMat = new THREE.MeshPhysicalMaterial({
    color: palette.channel,
    metalness: 0.98,
    roughness: 0.32,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  });
  materials.push(channelMat);

  const channelMesh = new THREE.Mesh(channelGeo, channelMat);
  channelMesh.name = 'SatinRecessedChannel';
  group.add(channelMesh);

  // 3. Twin polished shoulder bevel collars
  const bevelGeo = new THREE.TorusGeometry(outerR - thickness * 0.04, thickness * 0.075, 16, radialSegments);
  bevelGeo.rotateX(Math.PI / 2);
  geometries.push(bevelGeo);

  const bevelMat = new THREE.MeshPhysicalMaterial({
    color: palette.bevel,
    metalness: 1.0,
    roughness: 0.07,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.85,
  });
  materials.push(bevelMat);

  const topBevel = new THREE.Mesh(bevelGeo, bevelMat);
  topBevel.position.y = halfW * 0.74;
  topBevel.name = 'TopChamferRim';
  const bottomBevel = new THREE.Mesh(bevelGeo, bevelMat);
  bottomBevel.position.y = -halfW * 0.74;
  bottomBevel.name = 'BottomChamferRim';
  group.add(topBevel, bottomBevel);

  // 4. Optional faceted gem crown + gallery mount
  if (withDiamondCrown) {
    const crownGroup = new THREE.Group();
    crownGroup.name = 'SolitaireGemCrown';
    crownGroup.position.set(0, 0, outerR + thickness * 0.18);

    const bezelCupGeo = new THREE.CylinderGeometry(0.11, 0.08, 0.09, 16);
    bezelCupGeo.rotateX(Math.PI / 2);
    geometries.push(bezelCupGeo);
    const cupMesh = new THREE.Mesh(bezelCupGeo, bevelMat);
    crownGroup.add(cupMesh);

    const diamondGeo = new THREE.OctahedronGeometry(0.105, 1);
    geometries.push(diamondGeo);

    const diamondMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.03,
      transmission: lowDetail ? 0.55 : 0.92,
      ior: 2.41,
      thickness: 0.35,
      clearcoat: 1.0,
      envMapIntensity: 2.4,
    });
    materials.push(diamondMat);

    const diamondMesh = new THREE.Mesh(diamondGeo, diamondMat);
    diamondMesh.position.z = 0.06;
    diamondMesh.scale.set(1, 1, 0.75);
    crownGroup.add(diamondMesh);

    group.add(crownGroup);
  }

  // 5. Optional InstancedMesh micro-pavé brilliant stones around upper arc
  if (withPaveBand) {
    const count = lowDetail ? 12 : 18;
    const gemGeo = new THREE.OctahedronGeometry(0.038, 0);
    geometries.push(gemGeo);

    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xfdf8ef,
      metalness: 0.1,
      roughness: 0.05,
      clearcoat: 1.0,
      envMapIntensity: 2.2,
    });
    materials.push(gemMat);

    const paveInstances = new THREE.InstancedMesh(gemGeo, gemMat, count);
    paveInstances.name = 'MicroPaveGemArc';
    const dummy = new THREE.Object3D();
    const arcSpread = Math.PI * 0.78;
    const startAngle = -arcSpread / 2;

    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) : 0.5;
      const angle = startAngle + t * arcSpread;
      const r = outerR + thickness * 0.075;
      dummy.position.set(Math.sin(angle) * r, 0, Math.cos(angle) * r);
      dummy.lookAt(0, 0, 0);
      dummy.scale.set(1, 1, 0.7);
      dummy.updateMatrix();
      paveInstances.setMatrixAt(i, dummy.matrix);
    }
    paveInstances.instanceMatrix.needsUpdate = true;
    group.add(paveInstances);
  }

  return { group, materials, geometries };
}
