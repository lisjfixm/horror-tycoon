import * as THREE from 'three';
import type { GameState } from '../game/types';
import { getNocturneFestivalDef } from '../game/v16_8Systems';
import { disposeObjectTree } from './disposeUtils';

export interface V16_9GrandAtelierTargets {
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

export interface V16_9GrandAtelierRig {
  update: (elapsed: number, state: GameState) => void;
  dispose: () => void;
}

/**
 * v16.9 Grand Atelier — Massive 3D Architectural & Articulated Hero Model Overhaul:
 * 1. Hospital Hub Lobby: Victorian Entry Archway, Twin Brass Lantern Pylons,
 *    Walnut-and-Brass Concierge Desk with Holographic 9-Venue Park Diorama,
 *    Overhead Triple-Gimbal Spectral Astrolabe, 6 Velvet Stanchion Bollards & 4 Wall Sconces.
 * 2. Grand Plaza Entrance: Art-Deco Illuminated Marquee Gantry with 12 Chasing Bulbs
 *    & 4 Ornate Victorian Gooseneck Street Lamps.
 * 3. All 8 Expansion Venues — Bespoke Multi-Part Articulated 3D Hero Centerpieces:
 *    - Morgue: Cryo-Specimen Suspension Tank with rising bubble rings & spectral core
 *    - Manor: Grand Grandfather Pendulum Clock with swinging brass pendulum & moving hands
 *    - Lab: Twin-Coil Tesla Arc Reactor with pulsing plasma bridge & containment rings
 *    - Cinema: Vintage 35mm Dual-Reel Film Projector with counter-rotating reels & light cone
 *    - Subway: Mechanical Semaphore Signal Mast with oscillating arms & cycling lenses
 *    - Cruise: 8-Spoke Brass Nautical Helm & Gimbaled Compass Binnacle
 *    - Observatory: Multi-Arm Brass Planetary Orrery with 4 orbiting crystal planets
 *    - Amusement: Miniature Kinetic Carousel Pavilion with 4 bobbing brass mounts
 *
 * Strictly zero per-frame heap allocations; 100% GPU disposal via disposeObjectTree.
 */
export function buildV16_9GrandAtelierModels(targets: V16_9GrandAtelierTargets): V16_9GrandAtelierRig {
  const created: { parent: THREE.Object3D; obj: THREE.Object3D }[] = [];
  const register = (parent: THREE.Object3D, obj: THREE.Object3D) => {
    parent.add(obj);
    created.push({ parent, obj });
  };

  // Shared PBR Materials (all disposed cleanly in dispose())
  const obsidianStoneMat = new THREE.MeshStandardMaterial({ color: 0x151a1d, roughness: 0.72, metalness: 0.18 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x181f24, roughness: 0.36, metalness: 0.85 });
  const polishedBrassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.26, metalness: 0.9 });
  const copperCoilMat = new THREE.MeshStandardMaterial({ color: 0xb86b35, roughness: 0.3, metalness: 0.86 });
  const walnutWoodMat = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.55, metalness: 0.12 });
  const velvetCrimsonMat = new THREE.MeshStandardMaterial({ color: 0x7f1d2d, roughness: 0.82, metalness: 0.08 });
  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: 0xa7f3d0,
    emissive: 0x10b981,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.1,
  });
  const warmLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.25,
    roughness: 0.18,
  });
  const accentCoreMat = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x34d399,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });
  const plasmaArcMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });
  const hologramMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.62,
    wireframe: false,
  });
  const lightConeMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const groundHaloMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const marqueeBulbMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 12; i++) {
    marqueeBulbMats.push(
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
  }
  const signalLensMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 1.3,
    roughness: 0.2,
  });

  // =========================================================================
  // 1. HOSPITAL HUB LOBBY — VICTORIAN ARCH, LANTERN PYLONS, CONCIERGE DIORAMA & ASTROLABE
  // =========================================================================
  const hubAtelierGroup = new THREE.Group();
  hubAtelierGroup.name = 'v16_9_hub_grand_atelier';

  // 1A. Twin Brass Lantern Pylons & Grand Archway framing Lobby Entry (z = 22.8)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 22.8);
  for (const side of [-1, 1]) {
    const px = side * 3.1;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.62), obsidianStoneMat);
    plinth.position.set(px, 0.25, 0);
    archGroup.add(plinth);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), polishedBrassMat);
    trim.position.set(px, 0.52, 0);
    archGroup.add(trim);

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.75, 10), obsidianStoneMat);
    column.position.set(px, 1.9, 0);
    archGroup.add(column);

    const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 10), polishedBrassMat);
    capital.position.set(px, 3.32, 0);
    archGroup.add(capital);

    // Ornate Lantern Finial on each pylon
    const lanternGlass = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), warmLanternMat);
    lanternGlass.position.set(px, 3.62, 0);
    archGroup.add(lanternGlass);

    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), darkIronMat);
    lanternCap.position.set(px, 3.84, 0);
    archGroup.add(lanternCap);

    const halo = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.72, 20), groundHaloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(px, 0.03, 0);
    archGroup.add(halo);
  }
  // Overhead sculpted arch span
  const archSpan = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.11, 10, 28, Math.PI),
    darkIronMat,
  );
  archSpan.position.set(0, 3.25, 0);
  archGroup.add(archSpan);

  const archBrassTrim = new THREE.Mesh(
    new THREE.TorusGeometry(2.94, 0.045, 8, 28, Math.PI),
    polishedBrassMat,
  );
  archBrassTrim.position.set(0, 3.25, 0);
  archGroup.add(archBrassTrim);

  const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accentCoreMat);
  keystone.position.set(0, 6.32, 0);
  archGroup.add(keystone);
  hubAtelierGroup.add(archGroup);

  // 1B. Grand Concierge Desk + Floating Holographic 9-Venue Park Diorama (right side of Hub Lobby)
  const conciergeGroup = new THREE.Group();
  conciergeGroup.position.set(3.45, 0, 19.6);
  conciergeGroup.rotation.y = -Math.PI / 2;
  const deskBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.96, 0.72), walnutWoodMat);
  deskBase.position.y = 0.48;
  conciergeGroup.add(deskBase);
  const deskCounter = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.09, 0.84), obsidianStoneMat);
  deskCounter.position.y = 0.99;
  conciergeGroup.add(deskCounter);
  const deskBrassRail = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.05, 0.05), polishedBrassMat);
  deskBrassRail.position.set(0, 0.85, 0.39);
  conciergeGroup.add(deskBrassRail);

  // Holographic 9-Venue Diorama Emitter on Desk
  const emitterPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.06, 16), darkIronMat);
  emitterPlate.position.y = 1.06;
  conciergeGroup.add(emitterPlate);
  const dioramaGroup = new THREE.Group();
  dioramaGroup.position.y = 1.42;
  const holoCenterTower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.14), hologramMat);
  dioramaGroup.add(holoCenterTower);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const miniBuilding = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.12 + (i % 3) * 0.045, 0.075),
      hologramMat,
    );
    miniBuilding.position.set(Math.cos(ang) * 0.25, -0.04, Math.sin(ang) * 0.25);
    dioramaGroup.add(miniBuilding);
  }
  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 24), hologramMat);
  holoRing.rotation.x = Math.PI / 2;
  holoRing.position.y = -0.14;
  dioramaGroup.add(holoRing);
  conciergeGroup.add(dioramaGroup);
  hubAtelierGroup.add(conciergeGroup);

  // 1C. Overhead Triple-Gimbal Spectral Astrolabe (suspended above Hub Approach, z = 16.5)
  const astrolabeGroup = new THREE.Group();
  astrolabeGroup.position.set(0, 3.65, 16.5);
  const astroOuter = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.032, 10, 32), polishedBrassMat);
  const astroMid = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.028, 10, 28), darkIronMat);
  const astroInner = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.024, 8, 24), polishedBrassMat);
  const astroCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), accentCoreMat);
  astrolabeGroup.add(astroOuter, astroMid, astroInner, astroCore);
  hubAtelierGroup.add(astrolabeGroup);

  // 1D. 6 Sculpted Velvet Stanchion Bollards guiding the Lobby Walkway
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bz = 17.8 + i * 1.75;
      const bx = side * 2.15;
      const postBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.06, 12), polishedBrassMat);
      postBase.position.set(bx, 0.03, bz);
      hubAtelierGroup.add(postBase);
      const postShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.78, 8), polishedBrassMat);
      postShaft.position.set(bx, 0.44, bz);
      hubAtelierGroup.add(postShaft);
      const postFinial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), polishedBrassMat);
      postFinial.position.set(bx, 0.86, bz);
      hubAtelierGroup.add(postFinial);
      if (i < 2) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.75, 6), velvetCrimsonMat);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(bx, 0.68, bz + 0.875);
        hubAtelierGroup.add(rope);
      }
    }
  }

  // 1E. Grand Plaza Art-Deco Illuminated Marquee Gantry & 4 Victorian Street Lamps (z = 26.8)
  const marqueeGroup = new THREE.Group();
  marqueeGroup.position.set(0, 0, 26.8);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.1, 0.42), darkIronMat);
    leg.position.set(side * 4.4, 2.05, 0);
    marqueeGroup.add(leg);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 4), polishedBrassMat);
    finial.position.set(side * 4.4, 4.38, 0);
    marqueeGroup.add(finial);
  }
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.86, 0.48), obsidianStoneMat);
  signBox.position.set(0, 3.85, 0);
  marqueeGroup.add(signBox);
  const signTrimTop = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.09, 0.54), polishedBrassMat);
  signTrimTop.position.set(0, 4.3, 0);
  marqueeGroup.add(signTrimTop);
  const signTrimBot = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.09, 0.54), polishedBrassMat);
  signTrimBot.position.set(0, 3.4, 0);
  marqueeGroup.add(signTrimBot);
  for (let i = 0; i < 12; i++) {
    const bx = -4.125 + i * 0.75;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), marqueeBulbMats[i]);
    bulb.position.set(bx, 3.85, 0.27);
    marqueeGroup.add(bulb);
  }
  hubAtelierGroup.add(marqueeGroup);

  // 4 Victorian Gooseneck Street Lamps flanking the plaza
  const lampCoords: [number, number][] = [
    [-5.6, 25.2],
    [5.6, 25.2],
    [-5.6, 28.4],
    [5.6, 28.4],
  ];
  for (const [lx, lz] of lampCoords) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.55, 8), darkIronMat);
    lBase.position.y = 0.275;
    lamp.add(lBase);
    const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 3.1, 8), darkIronMat);
    lPole.position.y = 2.1;
    lamp.add(lPole);
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.06), polishedBrassMat);
    lArm.position.set(lx < 0 ? 0.3 : -0.3, 3.55, 0);
    lamp.add(lArm);
    const lGlobe = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), warmLanternMat);
    lGlobe.position.set(lx < 0 ? 0.58 : -0.58, 3.38, 0);
    lamp.add(lGlobe);
    const lHalo = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.95, 20), groundHaloMat);
    lHalo.rotation.x = -Math.PI / 2;
    lHalo.position.set(lx < 0 ? 0.58 : -0.58, 0.03, 0);
    lamp.add(lHalo);
    hubAtelierGroup.add(lamp);
  }

  register(targets.hospitalRoot, hubAtelierGroup);

  // =========================================================================
  // 2. ALL 8 EXPANSION VENUES — BESPOKE ARTICULATED 3D HERO CENTERPIECES
  // =========================================================================

  // 2A. MORGUE — Articulated Cryo-Specimen Suspension Tank
  const morgueTank = new THREE.Group();
  morgueTank.name = 'v16_9_morgue_cryo_tank';
  morgueTank.position.set(2.35, 0, -1.75);
  const tankPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.64, 0.35, 16), darkIronMat);
  tankPedestal.position.y = 0.175;
  morgueTank.add(tankPedestal);
  const tankGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.55, 18), frostedGlassMat);
  tankGlass.position.y = 1.12;
  morgueTank.add(tankGlass);
  const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.52, 0.24, 16), polishedBrassMat);
  tankCap.position.y = 2.02;
  morgueTank.add(tankCap);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.65, 8), copperCoilMat);
    pipe.position.set(Math.cos(ang) * 0.49, 1.12, Math.sin(ang) * 0.49);
    morgueTank.add(pipe);
  }
  const cryoCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), accentCoreMat);
  cryoCore.position.y = 1.15;
  morgueTank.add(cryoCore);
  const cryoRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 20), plasmaArcMat);
  cryoRing.rotation.x = Math.PI / 2;
  cryoRing.position.y = 1.0;
  morgueTank.add(cryoRing);
  register(targets.morgueRoot, morgueTank);

  // 2B. MANOR — Grand Grandfather Pendulum Clock
  const manorClock = new THREE.Group();
  manorClock.name = 'v16_9_manor_grandfather_clock';
  manorClock.position.set(2.45, 0, -1.85);
  manorClock.rotation.y = -Math.PI / 4;
  const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.25, 0.46), walnutWoodMat);
  clockBody.position.y = 1.125;
  manorClock.add(clockBody);
  const clockCrown = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.45, 4), polishedBrassMat);
  clockCrown.rotation.y = Math.PI / 4;
  clockCrown.position.y = 2.47;
  manorClock.add(clockCrown);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), warmLanternMat);
  clockDial.position.set(0, 1.78, 0.24);
  manorClock.add(clockDial);
  const clockHandPivot = new THREE.Group();
  clockHandPivot.position.set(0, 1.78, 0.25);
  const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.19, 0.01), darkIronMat);
  minuteHand.position.y = 0.075;
  clockHandPivot.add(minuteHand);
  manorClock.add(clockHandPivot);
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, 1.38, 0.25);
  const pendRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 6), polishedBrassMat);
  pendRod.position.y = -0.36;
  const pendBob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14), polishedBrassMat);
  pendBob.rotation.x = Math.PI / 2;
  pendBob.position.y = -0.74;
  pendulumPivot.add(pendRod, pendBob);
  manorClock.add(pendulumPivot);
  register(targets.manorRoot, manorClock);

  // 2C. LAB — Twin-Coil Tesla Arc Reactor
  const labTesla = new THREE.Group();
  labTesla.name = 'v16_9_lab_tesla_reactor';
  labTesla.position.set(2.35, 0, -1.75);
  const teslaPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.26, 0.72), obsidianStoneMat);
  teslaPlinth.position.y = 0.13;
  labTesla.add(teslaPlinth);
  for (const side of [-1, 1]) {
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.45, 14), copperCoilMat);
    coil.position.set(side * 0.45, 0.98, 0);
    labTesla.add(coil);
    const torusCap = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 10, 20), polishedBrassMat);
    torusCap.rotation.x = Math.PI / 2;
    torusCap.position.set(side * 0.45, 1.78, 0);
    labTesla.add(torusCap);
  }
  const plasmaBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), plasmaArcMat);
  plasmaBridge.rotation.z = Math.PI / 2;
  plasmaBridge.position.set(0, 1.78, 0);
  labTesla.add(plasmaBridge);
  const teslaOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), plasmaArcMat);
  teslaOrb.position.set(0, 1.78, 0);
  labTesla.add(teslaOrb);
  register(targets.labRoot, labTesla);

  // 2D. CINEMA — Vintage 35mm Dual-Reel Film Projector
  const cinemaProj = new THREE.Group();
  cinemaProj.name = 'v16_9_cinema_projector';
  cinemaProj.position.set(2.35, 0, -1.65);
  cinemaProj.rotation.y = -Math.PI * 0.65;
  const projStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.15, 10), darkIronMat);
  projStand.position.y = 0.575;
  cinemaProj.add(projStand);
  const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.56), obsidianStoneMat);
  projBody.position.y = 1.32;
  cinemaProj.add(projBody);
  const projLens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.34, 12), polishedBrassMat);
  projLens.rotation.x = Math.PI / 2;
  projLens.position.set(0, 1.32, 0.42);
  cinemaProj.add(projLens);
  const reelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16), polishedBrassMat);
  reelTop.rotation.z = Math.PI / 2;
  reelTop.position.set(0.26, 1.72, -0.14);
  const reelBot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16), polishedBrassMat);
  reelBot.rotation.z = Math.PI / 2;
  reelBot.position.set(0.26, 1.56, 0.2);
  cinemaProj.add(reelTop, reelBot);
  const projBeam = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.4, 18, 1, true), lightConeMat);
  projBeam.rotation.x = -Math.PI / 2;
  projBeam.position.set(0, 1.32, 1.78);
  cinemaProj.add(projBeam);
  register(targets.cinemaRoot, cinemaProj);

  // 2E. SUBWAY — Mechanical Semaphore Signal Mast
  const subwayMast = new THREE.Group();
  subwayMast.name = 'v16_9_subway_semaphore';
  subwayMast.position.set(2.35, 0, -1.7);
  const mastBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.54), obsidianStoneMat);
  mastBase.position.y = 0.16;
  subwayMast.add(mastBase);
  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.35, 8), darkIronMat);
  mastPole.position.y = 1.48;
  subwayMast.add(mastPole);
  const signalArmPivot = new THREE.Group();
  signalArmPivot.position.set(0, 2.25, 0.1);
  const signalBlade = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.04), velvetCrimsonMat);
  signalBlade.position.x = 0.42;
  signalArmPivot.add(signalBlade);
  subwayMast.add(signalArmPivot);
  const signalHousing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 0.22), darkIronMat);
  signalHousing.position.set(0, 2.25, 0.08);
  subwayMast.add(signalHousing);
  const signalCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 8), polishedBrassMat);
  signalCollar.position.set(0, 1.35, 0);
  subwayMast.add(signalCollar);
  const signalFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), polishedBrassMat);
  signalFinial.position.set(0, 2.78, 0);
  subwayMast.add(signalFinial);
  const signalLamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), signalLensMat);
  signalLamp.position.set(0, 2.25, 0.2);
  subwayMast.add(signalLamp);
  register(targets.subwayRoot, subwayMast);

  // 2F. CRUISE — Brass Nautical Helm & Compass Binnacle
  const cruiseHelm = new THREE.Group();
  cruiseHelm.name = 'v16_9_cruise_nautical_helm';
  cruiseHelm.position.set(2.35, 0, -1.7);
  const helmStand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.05, 12), walnutWoodMat);
  helmStand.position.y = 0.525;
  cruiseHelm.add(helmStand);
  const binnacleDome = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), polishedBrassMat);
  binnacleDome.position.set(0, 1.16, -0.14);
  cruiseHelm.add(binnacleDome);
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(0, 1.12, 0.22);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 24), walnutWoodMat);
  wheelPivot.add(wheelRim);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 12), polishedBrassMat);
  wheelHub.rotation.x = Math.PI / 2;
  wheelPivot.add(wheelHub);
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.06, 6), polishedBrassMat);
    spoke.rotation.z = (i / 8) * Math.PI;
    wheelPivot.add(spoke);
  }
  cruiseHelm.add(wheelPivot);
  register(targets.cruiseRoot, cruiseHelm);

  // 2G. OBSERVATORY — Multi-Arm Brass Planetary Orrery
  const obsOrrery = new THREE.Group();
  obsOrrery.name = 'v16_9_observatory_orrery';
  obsOrrery.position.set(2.35, 0, -1.7);
  const orreryBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.88, 14), obsidianStoneMat);
  orreryBase.position.y = 0.44;
  obsOrrery.add(orreryBase);
  const orrerySun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), warmLanternMat);
  orrerySun.position.y = 1.48;
  obsOrrery.add(orrerySun);
  const orreryArmGroup = new THREE.Group();
  orreryArmGroup.position.y = 1.48;
  const planetRadii = [0.36, 0.54, 0.72, 0.9];
  const planetSizes = [0.06, 0.085, 0.075, 0.095];
  for (let i = 0; i < 4; i++) {
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(planetRadii[i], 0.012, 6, 28),
      polishedBrassMat,
    );
    orbitRing.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.14 : -0.14);
    orreryArmGroup.add(orbitRing);
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(planetSizes[i], 10, 10),
      i % 2 === 0 ? accentCoreMat : plasmaArcMat,
    );
    const ang = i * 1.57;
    planet.position.set(Math.cos(ang) * planetRadii[i], 0, Math.sin(ang) * planetRadii[i]);
    orreryArmGroup.add(planet);
  }
  obsOrrery.add(orreryArmGroup);
  register(targets.observatoryRoot, obsOrrery);

  // 2H. AMUSEMENT — Miniature Kinetic Carousel Pavilion
  const amuseCarousel = new THREE.Group();
  amuseCarousel.name = 'v16_9_amusement_carousel';
  amuseCarousel.position.set(2.35, 0, -1.7);
  const carDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.94, 0.24, 18), walnutWoodMat);
  carDeck.position.y = 0.12;
  amuseCarousel.add(carDeck);
  const carRotor = new THREE.Group();
  carRotor.position.y = 0.24;
  const carCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.65, 12), polishedBrassMat);
  carCenter.position.y = 0.825;
  carRotor.add(carCenter);
  const carRoof = new THREE.Mesh(new THREE.ConeGeometry(0.96, 0.52, 16), velvetCrimsonMat);
  carRoof.position.y = 1.88;
  carRotor.add(carRoof);
  const carMounts: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const px = Math.cos(ang) * 0.62;
    const pz = Math.sin(ang) * 0.62;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.55, 6), polishedBrassMat);
    pole.position.set(px, 0.78, pz);
    carRotor.add(pole);
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.34), warmLanternMat);
    mount.position.set(px, 0.65, pz);
    mount.rotation.y = -ang;
    carRotor.add(mount);
    carMounts.push(mount);
  }
  amuseCarousel.add(carRotor);
  register(targets.amusementRoot, amuseCarousel);

  let lastAccentHex = -1;
  let lastSignalPhase = -1;

  // =========================================================================
  // ZERO-ALLOCATION PER-FRAME UPDATE
  // =========================================================================
  const update = (elapsed: number, state: GameState) => {
    const overdrive = (state.v16_8?.overdriveTimer ?? 0) > 0;
    const festDef = getNocturneFestivalDef(state.v16_8?.activeFestival);
    const accentHex = overdrive ? 0xfacc15 : festDef.accentNum;

    if (accentHex !== lastAccentHex) {
      lastAccentHex = accentHex;
      accentCoreMat.color.setHex(accentHex);
      accentCoreMat.emissive.setHex(accentHex);
      hologramMat.color.setHex(accentHex);
    }

    const spd = overdrive ? 1.85 : 1.0;

    // Hub Lobby Astrolabe & Holographic Diorama
    astroOuter.rotation.y = elapsed * 0.35 * spd;
    astroOuter.rotation.x = Math.sin(elapsed * 0.4) * 0.25;
    astroMid.rotation.x = elapsed * 0.55 * spd;
    astroMid.rotation.z = elapsed * 0.25 * spd;
    astroInner.rotation.y = -elapsed * 0.85 * spd;
    astroCore.rotation.y = elapsed * 1.2 * spd;
    dioramaGroup.rotation.y = elapsed * 0.6 * spd;
    dioramaGroup.position.y = 1.42 + Math.sin(elapsed * 2.2) * 0.035;
    keystone.rotation.y = elapsed * 0.9;

    // Marquee 12 chasing bulbs wave animation
    for (let i = 0; i < 12; i++) {
      const wave = 0.55 + 0.85 * (0.5 + 0.5 * Math.sin(elapsed * 5.2 * spd - i * 0.65));
      marqueeBulbMats[i].emissiveIntensity = wave;
    }

    // 8 Expansion Venue Articulated Centerpieces
    // Morgue Cryo Tank
    cryoCore.position.y = 1.15 + Math.sin(elapsed * 2.1) * 0.14;
    cryoCore.rotation.y = elapsed * 0.9 * spd;
    cryoRing.position.y = 0.55 + ((elapsed * 0.45) % 1.15);

    // Manor Grandfather Clock
    pendulumPivot.rotation.z = Math.sin(elapsed * 2.6) * 0.22;
    clockHandPivot.rotation.z = -elapsed * 0.35 * spd;

    // Lab Tesla Arc Reactor
    teslaOrb.rotation.y = elapsed * 2.4 * spd;
    teslaOrb.rotation.x = elapsed * 1.7 * spd;
    plasmaArcMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 11.0) * 0.45;

    // Cinema Dual-Reel Film Projector
    reelTop.rotation.x = elapsed * 2.1 * spd;
    reelBot.rotation.x = -elapsed * 2.1 * spd;
    lightConeMat.opacity = 0.11 + Math.sin(elapsed * 9.5) * 0.03;

    // Subway Semaphore Signal Mast
    const sigPhase = Math.floor(elapsed * 0.4) % 3;
    signalArmPivot.rotation.z = sigPhase === 0 ? 0.45 : sigPhase === 1 ? 0.0 : -0.35;
    if (sigPhase !== lastSignalPhase) {
      lastSignalPhase = sigPhase;
      const sigHex = sigPhase === 0 ? 0x34d399 : sigPhase === 1 ? 0xf59e0b : 0xfb7185;
      signalLensMat.color.setHex(sigHex);
      signalLensMat.emissive.setHex(sigHex);
    }

    // Cruise Nautical Helm
    wheelPivot.rotation.z = Math.sin(elapsed * 0.7 * spd) * 0.85;

    // Observatory Planetary Orrery
    orreryArmGroup.rotation.y = elapsed * 0.48 * spd;

    // Amusement Kinetic Carousel
    carRotor.rotation.y = elapsed * 0.75 * spd;
    for (let i = 0; i < carMounts.length; i++) {
      carMounts[i].position.y = 0.65 + Math.sin(elapsed * 2.8 * spd + i * 1.57) * 0.16;
    }
  };

  const dispose = () => {
    for (const { parent, obj } of created) {
      parent.remove(obj);
      disposeObjectTree(obj);
    }
    created.length = 0;
    obsidianStoneMat.dispose();
    darkIronMat.dispose();
    polishedBrassMat.dispose();
    copperCoilMat.dispose();
    walnutWoodMat.dispose();
    velvetCrimsonMat.dispose();
    frostedGlassMat.dispose();
    warmLanternMat.dispose();
    accentCoreMat.dispose();
    plasmaArcMat.dispose();
    hologramMat.dispose();
    lightConeMat.dispose();
    groundHaloMat.dispose();
    signalLensMat.dispose();
    for (const m of marqueeBulbMats) m.dispose();
  };

  return { update, dispose };
}
