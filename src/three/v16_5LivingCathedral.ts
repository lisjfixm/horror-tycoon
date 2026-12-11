import * as THREE from 'three';
import { getSymphonyMovementDef, type SymphonyMovementId } from '../game/v16_5Systems';
import { disposeObjectTree } from './disposeUtils';

export interface V16_5LivingCathedralRig {
  update: (
    elapsed: number,
    movementId: SymphonyMovementId,
    grandFinaleActive: boolean,
  ) => void;
  dispose: () => void;
}

export interface LivingCathedralTargets {
  hospitalRoot: THREE.Object3D;
  morgueRoot: THREE.Group;
  manorRoot: THREE.Group;
  labRoot: THREE.Group;
  cinemaRoot: THREE.Group;
  subwayRoot: THREE.Group;
  cruiseRoot: THREE.Group;
  observatoryRoot: THREE.Group;
  amusementRoot: THREE.Group;
}

/**
 * v16.5 Living Cathedral — Architectural Depth, Holographic Lobby Guide & Symphony-Reactive Lighting
 * Zero per-frame allocations; full GPU disposal via disposeObjectTree.
 */
export function buildV16_5LivingCathedral(targets: LivingCathedralTargets): V16_5LivingCathedralRig {
  const created: { parent: THREE.Object3D; obj: THREE.Object3D }[] = [];
  const register = (parent: THREE.Object3D, obj: THREE.Object3D) => {
    parent.add(obj);
    created.push({ parent, obj });
  };

  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x182124, metalness: 0.72, roughness: 0.36 });
  const exitBoxMat = new THREE.MeshStandardMaterial({
    color: 0x102820,
    emissive: 0x34d399,
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });

  // Shared symphony-reactive emissive material (updated smoothly without allocations)
  const symphonyGlowMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 0.9,
    roughness: 0.22,
    metalness: 0.35,
  });
  const symphonyRingMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });

  // =========================================================================
  // 1. HOSPITAL LIVING CATHEDRAL ARCHITECTURAL ENHANCEMENTS
  // =========================================================================
  const hospGroup = new THREE.Group();
  hospGroup.name = 'v16_5_living_cathedral_hospital';

  // 1A. Lobby Rotating Holographic Floor Guide (safe anchor off main walkway)
  const holoPedestal = new THREE.Group();
  holoPedestal.position.set(3.6, 0, 15.8);
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.78, 12), darkMetalMat);
  holoBase.position.y = 0.39;
  holoPedestal.add(holoBase);

  const holoOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 24), symphonyRingMat);
  holoOuterRing.position.y = 1.28;
  holoPedestal.add(holoOuterRing);

  const holoInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 8, 20), symphonyRingMat);
  holoInnerRing.position.y = 1.28;
  holoPedestal.add(holoInnerRing);

  const holoCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), symphonyGlowMat);
  holoCore.position.y = 1.28;
  holoPedestal.add(holoCore);
  hospGroup.add(holoPedestal);

  // 1B. Twin Vertical Emergency Corridor Portal Light Strips
  for (const px of [-1.45, 1.45]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.35, 0.08), symphonyGlowMat);
    strip.position.set(px, 1.28, 13.85);
    hospGroup.add(strip);
  }

  // 1C. 3 Suspended Corridor Emergency Exit Lightboxes (overhead at y = 2.92)
  const exitCoords: [number, number][] = [
    [0.0, 2.2],
    [3.8, -1.8],
    [-3.8, -1.8],
  ];
  for (const [ex, ez] of exitCoords) {
    const signGroup = new THREE.Group();
    signGroup.position.set(ex, 2.92, ez);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.14), darkMetalMat);
    signGroup.add(housing);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.16), exitBoxMat);
    signGroup.add(face);
    hospGroup.add(signGroup);
  }

  // 1D. Clinical Flickering Fluorescent Ceiling Tube (Ward/Pharmacy junction)
  const fluorMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const fluorTube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.45, 8), fluorMat);
  fluorTube.rotation.z = Math.PI / 2;
  fluorTube.position.set(-4.6, 3.35, -3.2);
  hospGroup.add(fluorTube);

  register(targets.hospitalRoot, hospGroup);

  // =========================================================================
  // 2. ALL 8 EXPANSION VENUES — SYMPHONY ARCHWAY TRIM & MEDALLION BEACON
  // =========================================================================
  const expansionRoots: THREE.Group[] = [
    targets.morgueRoot,
    targets.manorRoot,
    targets.labRoot,
    targets.cinemaRoot,
    targets.subwayRoot,
    targets.cruiseRoot,
    targets.observatoryRoot,
    targets.amusementRoot,
  ];
  const medallions: THREE.Mesh[] = [];

  for (let i = 0; i < expansionRoots.length; i++) {
    const archTrim = new THREE.Group();
    archTrim.name = `v16_5_symphony_arch_${i}`;
    archTrim.position.set(0, 0, -1.8);

    const topStrip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.12), symphonyGlowMat);
    topStrip.position.y = 3.05;
    archTrim.add(topStrip);

    const medallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), symphonyGlowMat);
    medallion.position.y = 3.28;
    archTrim.add(medallion);
    medallions.push(medallion);

    register(expansionRoots[i], archTrim);
  }

  // =========================================================================
  // ZERO-ALLOCATION PER-FRAME UPDATE
  // =========================================================================
  let lastMovement: SymphonyMovementId | null = null;
  let lastFinale = false;

  const update = (
    elapsed: number,
    movementId: SymphonyMovementId,
    grandFinaleActive: boolean,
  ) => {
    if (movementId !== lastMovement || grandFinaleActive !== lastFinale) {
      lastMovement = movementId;
      lastFinale = grandFinaleActive;
      const def = getSymphonyMovementDef(movementId);
      const targetHex = grandFinaleActive ? 0xfacc15 : def.accentNum;
      symphonyGlowMat.color.setHex(targetHex);
      symphonyGlowMat.emissive.setHex(targetHex);
      symphonyRingMat.color.setHex(targetHex);
    }

    const spinMult = grandFinaleActive ? 2.4 : 1.0;
    holoOuterRing.rotation.x = elapsed * 0.75 * spinMult;
    holoOuterRing.rotation.y = elapsed * 0.55 * spinMult;
    holoInnerRing.rotation.y = -elapsed * 1.15 * spinMult;
    holoInnerRing.rotation.z = elapsed * 0.65 * spinMult;
    holoCore.rotation.y = elapsed * 1.8 * spinMult;
    holoCore.position.y = 1.28 + Math.sin(elapsed * 2.5) * 0.07;

    symphonyGlowMat.emissiveIntensity = (grandFinaleActive ? 1.35 : 0.85) + Math.sin(elapsed * 3.2) * 0.2;
    exitBoxMat.emissiveIntensity = 0.78 + Math.sin(elapsed * 1.8) * 0.14;
    fluorMat.emissiveIntensity = Math.sin(elapsed * 17.3) > 0.92 ? 0.18 : 0.95;

    for (let i = 0; i < medallions.length; i++) {
      medallions[i].rotation.y = elapsed * 1.2 * spinMult + i * 0.6;
    }
  };

  const dispose = () => {
    for (const { parent, obj } of created) {
      parent.remove(obj);
      disposeObjectTree(obj);
    }
    created.length = 0;
    medallions.length = 0;
    darkMetalMat.dispose();
    exitBoxMat.dispose();
    symphonyGlowMat.dispose();
    symphonyRingMat.dispose();
    fluorMat.dispose();
  };

  return { update, dispose };
}
