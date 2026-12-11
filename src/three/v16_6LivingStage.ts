import * as THREE from 'three';
import type { GameState, VenueThemeId } from '../game/types';
import { disposeObjectTree } from './disposeUtils';

export interface V16_6LivingStageTargets {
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

export interface V16_6LivingStageRig {
  riftBossGroup: THREE.Group;
  update: (elapsed: number, state: GameState) => void;
  dispose: () => void;
}

/**
 * v16.6 Living Stage — Interactive Scare Stage Props, 3D Rift Boss Core & Street Headlights/Reflections
 * Zero per-frame allocations; full GPU disposal via disposeObjectTree.
 */
export function buildV16_6LivingStage(targets: V16_6LivingStageTargets): V16_6LivingStageRig {
  const created: { parent: THREE.Object3D; obj: THREE.Object3D }[] = [];
  const register = (parent: THREE.Object3D, obj: THREE.Object3D) => {
    parent.add(obj);
    created.push({ parent, obj });
  };

  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1a2428, metalness: 0.75, roughness: 0.32 });
  const stagePulseMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.4,
  });
  const shockRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });

  // =========================================================================
  // 1. HOSPITAL INTERACTIVE STAGE RIG + STREET TRAFFIC LIGHTS & RAIN REFLECTIONS
  // =========================================================================
  const hospStage = new THREE.Group();
  hospStage.name = 'v16_6_hospital_living_stage';

  // 1A. Swinging Surgical Rig Chandelier over Hospital Main Corridor
  const surgicalRig = new THREE.Group();
  surgicalRig.position.set(0.0, 3.45, -1.2);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), darkSteelMat);
  rod.position.y = -0.38;
  surgicalRig.add(rod);
  const lampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.14, 12), darkSteelMat);
  lampHead.position.y = -0.78;
  surgicalRig.add(lampHead);
  const lampCore = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), stagePulseMat);
  lampCore.rotation.x = Math.PI / 2;
  lampCore.position.y = -0.86;
  surgicalRig.add(lampCore);
  hospStage.add(surgicalRig);

  // 1B. Floor Skill / Grand Finale Shockwave Ring
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.95, 32), shockRingMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(0, 0.06, 2.2);
  hospStage.add(shockRing);

  // 1C. Outside Street Moving Car Headlight & Taillight Light-Bands (z = 28.4 & 30.0)
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.85 });

  const carEast = new THREE.Group();
  carEast.position.set(-14, 0.28, 28.4);
  const eastBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.36, 0.85), darkSteelMat);
  carEast.add(eastBody);
  const eastBeam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.72), headlightMat);
  eastBeam.position.set(2.1, -0.08, 0);
  carEast.add(eastBeam);
  hospStage.add(carEast);

  const carWest = new THREE.Group();
  carWest.position.set(14, 0.28, 30.0);
  const westBody = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.36, 0.85), darkSteelMat);
  carWest.add(westBody);
  const westBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.68), taillightMat);
  westBeam.position.set(1.9, -0.06, 0);
  carWest.add(westBeam);
  hospStage.add(carWest);

  // 1D. Rainy Sidewalk Neon Puddle Reflections (visible during rain/storm)
  const puddleMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const puddles: THREE.Mesh[] = [];
  const puddleCoords: [number, number, number][] = [
    [-4.2, 26.2, 0.85],
    [2.8, 26.6, 1.05],
    [6.4, 25.9, 0.7],
  ];
  for (const [px, pz, rad] of puddleCoords) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(rad, 16), puddleMat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(px, 0.035, pz);
    hospStage.add(p);
    puddles.push(p);
  }

  register(targets.hospitalRoot, hospStage);

  // =========================================================================
  // 2. EXPANSION STAGE KINETIC PROPS (MORGUE FREEZER VENT, CINEMA CHANDELIER, CRUISE WAVE)
  // =========================================================================
  const cinemaChandelier = new THREE.Group();
  cinemaChandelier.position.set(0, 3.4, -3.5);
  const chandRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.045, 8, 20), stagePulseMat);
  chandRing.rotation.x = Math.PI / 2;
  cinemaChandelier.add(chandRing);
  const chandDrop = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), stagePulseMat);
  chandDrop.position.y = -0.32;
  cinemaChandelier.add(chandDrop);
  register(targets.cinemaRoot, cinemaChandelier);

  const morgueCryoBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.22), stagePulseMat);
  morgueCryoBar.position.set(0, 0.25, -4.5);
  register(targets.morgueRoot, morgueCryoBar);

  const cruiseWaveRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.03, 8, 24), stagePulseMat);
  cruiseWaveRing.rotation.x = Math.PI / 2;
  cruiseWaveRing.position.set(0, 0.18, -3.0);
  register(targets.cruiseRoot, cruiseWaveRing);

  // =========================================================================
  // 3. 3D RIFT BOSS ENTITY (CLICKABLE RAYCAST TARGET)
  // =========================================================================
  const riftBossGroup = new THREE.Group();
  riftBossGroup.name = 'v16_6_rift_boss_entity';
  riftBossGroup.visible = false;

  const bossCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xfb7185,
    emissiveIntensity: 1.4,
    roughness: 0.18,
    metalness: 0.55,
  });
  const bossRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });

  const bossCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), bossCoreMat);
  bossCore.position.y = 1.9;
  bossCore.userData.v166RiftBoss = true;
  riftBossGroup.add(bossCore);

  const bossOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.045, 8, 28), bossRingMat);
  bossOuterRing.position.y = 1.9;
  bossOuterRing.userData.v166RiftBoss = true;
  riftBossGroup.add(bossOuterRing);

  const bossInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 24), bossRingMat);
  bossInnerRing.position.y = 1.9;
  bossInnerRing.userData.v166RiftBoss = true;
  riftBossGroup.add(bossInnerRing);

  const bossFloorBeacon = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.05, 28), bossRingMat);
  bossFloorBeacon.rotation.x = -Math.PI / 2;
  bossFloorBeacon.position.y = 0.08;
  bossFloorBeacon.userData.v166RiftBoss = true;
  riftBossGroup.add(bossFloorBeacon);

  register(targets.hospitalRoot, riftBossGroup);

  const venueRoots: Record<VenueThemeId, THREE.Object3D> = {
    hospital: targets.hospitalRoot,
    morgue: targets.morgueRoot,
    manor: targets.manorRoot,
    lab: targets.labRoot,
    cinema: targets.cinemaRoot,
    subway: targets.subwayRoot,
    cruise: targets.cruiseRoot,
    observatory: targets.observatoryRoot,
    amusement: targets.amusementRoot,
  };

  let lastBossAccent = -1;
  let lastBossParent: THREE.Object3D = targets.hospitalRoot;

  // =========================================================================
  // ZERO-ALLOCATION PER-FRAME UPDATE
  // =========================================================================
  const update = (elapsed: number, state: GameState) => {
    const finaleActive = (state.v16_5?.grandFinaleTimer ?? 0) > 0;
    const anySkillActive = Object.values(state.v16_2?.skillActiveTimers ?? {}).some((v) => v > 0);
    const energy = finaleActive ? 2.6 : anySkillActive ? 1.8 : 1.0;

    // Swinging surgical lamp & cinema chandelier
    surgicalRig.rotation.z = Math.sin(elapsed * 2.1 * energy) * (0.06 * energy);
    surgicalRig.rotation.x = Math.cos(elapsed * 1.6 * energy) * (0.04 * energy);
    cinemaChandelier.rotation.z = Math.sin(elapsed * 1.8 * energy) * (0.08 * energy);
    cinemaChandelier.rotation.y = elapsed * 0.45 * energy;

    // Morgue & Cruise kinetic pulse
    morgueCryoBar.scale.x = 0.85 + Math.sin(elapsed * 3.0 * energy) * 0.15;
    cruiseWaveRing.scale.setScalar(0.9 + Math.sin(elapsed * 2.4 * energy) * 0.14);

    // Skill / Finale floor shockwave ring
    if (finaleActive || anySkillActive) {
      const wavePhase = (elapsed * (finaleActive ? 1.4 : 1.0)) % 1;
      shockRing.scale.setScalar(1 + wavePhase * 5.2);
      shockRingMat.opacity = (1 - wavePhase) * (finaleActive ? 0.55 : 0.36);
      shockRingMat.color.setHex(finaleActive ? 0xfacc15 : 0x38bdf8);
    } else {
      shockRingMat.opacity = 0;
    }

    // Street moving headlights & taillights (wrap cleanly across -22..+22)
    carEast.position.x = -22 + ((elapsed * 5.2) % 44);
    carWest.position.x = 22 - ((elapsed * 4.4 + 17) % 44);

    // Rain/storm wet sidewalk neon puddle reflections
    const isWet = state.weather === 'rain' || state.weather === 'storm';
    puddleMat.opacity = isWet ? 0.18 + Math.sin(elapsed * 2.5) * 0.06 : 0;

    // 3D Rift Boss sync
    const boss = state.v16_6?.activeRiftBoss ?? null;
    if (boss) {
      const targetParent = venueRoots[boss.venueId] ?? targets.hospitalRoot;
      if (targetParent !== lastBossParent) {
        lastBossParent.remove(riftBossGroup);
        targetParent.add(riftBossGroup);
        lastBossParent = targetParent;
      }
      riftBossGroup.visible = true;
      riftBossGroup.position.set(boss.x, 0, boss.z);

      const targetHex = boss.exposed ? 0xfacc15 : boss.accentNum;
      if (targetHex !== lastBossAccent) {
        lastBossAccent = targetHex;
        bossCoreMat.color.setHex(targetHex);
        bossCoreMat.emissive.setHex(targetHex);
        bossRingMat.color.setHex(boss.exposed ? 0xfef08a : boss.accentNum);
      }

      const hpScale = 0.72 + (boss.hp / Math.max(1, boss.maxHp)) * 0.38;
      bossCore.scale.setScalar(hpScale);
      bossCore.rotation.y = elapsed * (boss.exposed ? 3.2 : 1.6);
      bossCore.rotation.x = elapsed * 1.1;
      bossCore.position.y = 1.9 + Math.sin(elapsed * 3.4) * 0.14;
      bossOuterRing.rotation.x = elapsed * 1.4;
      bossOuterRing.rotation.y = -elapsed * 1.2;
      bossInnerRing.rotation.z = elapsed * 2.0;
      bossInnerRing.rotation.x = -elapsed * 1.5;
      bossFloorBeacon.scale.setScalar(0.92 + Math.sin(elapsed * 4.0) * 0.12);
    } else {
      riftBossGroup.visible = false;
    }
  };

  const dispose = () => {
    lastBossParent.remove(riftBossGroup);
    disposeObjectTree(riftBossGroup);
    for (const { parent, obj } of created) {
      if (obj === riftBossGroup) continue;
      parent.remove(obj);
      disposeObjectTree(obj);
    }
    created.length = 0;
    puddles.length = 0;
    darkSteelMat.dispose();
    stagePulseMat.dispose();
    shockRingMat.dispose();
    headlightMat.dispose();
    taillightMat.dispose();
    puddleMat.dispose();
    bossCoreMat.dispose();
    bossRingMat.dispose();
  };

  return { riftBossGroup, update, dispose };
}
