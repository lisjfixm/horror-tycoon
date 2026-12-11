import * as THREE from 'three';
import type { GameState } from '../game/types';
import { computePowerLoad } from '../game/simulation';
import { getNocturneFestivalDef } from '../game/v16_8Systems';
import { disposeObjectTree } from './disposeUtils';

export interface V16_8NocturneArcadeTargets {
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

export interface V16_8NocturneArcadeRig {
  update: (elapsed: number, state: GameState) => void;
  dispose: () => void;
}

/**
 * v16.8 Nocturne Arcade — Gothic Hub Chandelier, Spatial 3-Wing Power Grid Conduits,
 * Festival Floor Compass Ring & 8 Expansion Prestige Obelisks.
 * Zero per-frame allocations; full GPU disposal via disposeObjectTree.
 */
export function buildV16_8NocturneArcade(targets: V16_8NocturneArcadeTargets): V16_8NocturneArcadeRig {
  const created: { parent: THREE.Object3D; obj: THREE.Object3D }[] = [];
  const register = (parent: THREE.Object3D, obj: THREE.Object3D) => {
    parent.add(obj);
    created.push({ parent, obj });
  };

  const wroughtIronMat = new THREE.MeshStandardMaterial({ color: 0x171c20, metalness: 0.82, roughness: 0.34 });
  const candleGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  const compassRingMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });

  // =========================================================================
  // 1. HOSPITAL HUB GOTHIC CHANDELIER + 3-WING POWER CONDUITS + FESTIVAL COMPASS
  // =========================================================================
  const arcadeGroup = new THREE.Group();
  arcadeGroup.name = 'v16_8_nocturne_arcade';

  // 1A. Gothic 6-Candle Hub Chandelier (suspended above Hub Lobby)
  const chandelier = new THREE.Group();
  chandelier.position.set(0, 3.55, 19.6);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), wroughtIronMat);
  chain.position.y = -0.28;
  chandelier.add(chain);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 8, 24), wroughtIronMat);
  hoop.rotation.x = Math.PI / 2;
  hoop.position.y = -0.62;
  chandelier.add(hoop);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const cx = Math.cos(ang) * 0.72;
    const cz = Math.sin(ang) * 0.72;
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), candleGlowMat);
    flame.position.set(cx, -0.5, cz);
    chandelier.add(flame);
  }
  arcadeGroup.add(chandelier);

  // 1B. Overhead 3-Wing Spatial Power Grid Conduits (linked to live computePowerLoad)
  const conduitBar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.09, 0.09), conduitMat);
  conduitBar.position.set(0, 3.12, 14.3);
  arcadeGroup.add(conduitBar);

  // 1C. Rotating Festival Floor Compass Ring (center of Hub Lobby)
  const compassRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.32, 32), compassRingMat);
  compassRing.rotation.x = -Math.PI / 2;
  compassRing.position.set(0, 0.045, 19.6);
  arcadeGroup.add(compassRing);

  register(targets.hospitalRoot, arcadeGroup);

  // =========================================================================
  // 2. ALL 8 EXPANSION VENUES — PRESTIGE CRYSTAL OBELISK BEACONS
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
  const obeliskTips: THREE.Mesh[] = [];
  for (let i = 0; i < expansionRoots.length; i++) {
    const obelisk = new THREE.Group();
    obelisk.name = `v16_8_prestige_obelisk_${i}`;
    obelisk.position.set(-2.4, 0, -1.6);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.95, 6), wroughtIronMat);
    shaft.position.y = 0.475;
    obelisk.add(shaft);
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), candleGlowMat);
    tip.position.y = 1.15;
    obelisk.add(tip);
    obeliskTips.push(tip);
    register(expansionRoots[i], obelisk);
  }

  let lastFestHex = -1;
  let lastGridHex = -1;
  let powerCheckAccum = 0;

  // =========================================================================
  // ZERO-ALLOCATION PER-FRAME UPDATE
  // =========================================================================
  const update = (elapsed: number, state: GameState) => {
    const overdrive = (state.v16_8?.overdriveTimer ?? 0) > 0;
    const festDef = getNocturneFestivalDef(state.v16_8?.activeFestival);
    const festHex = overdrive ? 0xfacc15 : festDef.accentNum;

    if (festHex !== lastFestHex) {
      lastFestHex = festHex;
      candleGlowMat.color.setHex(festHex);
      candleGlowMat.emissive.setHex(festHex);
      compassRingMat.color.setHex(festHex);
    }

    // Gentle gothic chandelier sway & compass rotation
    const speed = overdrive ? 2.2 : 1.0;
    chandelier.rotation.y = elapsed * 0.25 * speed;
    chandelier.rotation.z = Math.sin(elapsed * 1.1 * speed) * 0.03;
    compassRing.rotation.z = -elapsed * 0.4 * speed;
    candleGlowMat.emissiveIntensity = (overdrive ? 1.55 : 0.95) + Math.sin(elapsed * 3.8) * 0.2;

    // Throttle spatial power grid hue refresh (~every 0.6s)
    powerCheckAccum += 0.016;
    if (powerCheckAccum >= 0.6 || lastGridHex === -1) {
      powerCheckAccum = 0;
      const pwr = computePowerLoad(state);
      const ratio = pwr.capacityKw > 0 ? pwr.loadKw / pwr.capacityKw : 0;
      const gridHex = ratio >= 0.95 ? 0xfb7185 : ratio >= 0.78 ? 0xf59e0b : 0x34d399;
      if (gridHex !== lastGridHex) {
        lastGridHex = gridHex;
        conduitMat.color.setHex(gridHex);
        conduitMat.emissive.setHex(gridHex);
      }
    }

    for (let i = 0; i < obeliskTips.length; i++) {
      obeliskTips[i].rotation.y = elapsed * 1.3 * speed + i * 0.5;
      obeliskTips[i].position.y = 1.15 + Math.sin(elapsed * 2.2 + i) * 0.06;
    }
  };

  const dispose = () => {
    for (const { parent, obj } of created) {
      parent.remove(obj);
      disposeObjectTree(obj);
    }
    created.length = 0;
    obeliskTips.length = 0;
    wroughtIronMat.dispose();
    candleGlowMat.dispose();
    conduitMat.dispose();
    compassRingMat.dispose();
  };

  return { update, dispose };
}
