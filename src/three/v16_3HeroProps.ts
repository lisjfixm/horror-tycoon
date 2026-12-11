import * as THREE from 'three';
import { disposeObjectTree } from './disposeUtils';

export interface V16_3HeroPropsRig {
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface HeroTargets {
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
 * v16.3 Phantom Atelier — 8 Dedicated Articulated & Animated 3D Hero Centerpieces
 * One bespoke signature rig per expansion venue, placed at verified indoor safe anchors.
 */
export function buildV16_3HeroProps(targets: HeroTargets): V16_3HeroPropsRig {
  const createdGroups: { parent: THREE.Group; group: THREE.Group }[] = [];
  const register = (parent: THREE.Group, group: THREE.Group) => {
    parent.add(group);
    createdGroups.push({ parent, group });
  };

  // Shared PBR metallic & emissive materials for hero pieces
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc59a45, metalness: 0.78, roughness: 0.32 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x1d2529, metalness: 0.65, roughness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x8ea3b0, metalness: 0.72, roughness: 0.28 });

  // 1. MORGUE: Hydraulic Cryo-Mist Sliding Freezer Drawer & Vapor Rings
  const morgueGroup = new THREE.Group();
  morgueGroup.name = 'v16_3_hero_morgue_cryo';
  morgueGroup.position.set(0.0, 0, -9.0);
  const freezerHousing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 1.1), steelMat);
  freezerHousing.position.y = 0.675;
  morgueGroup.add(freezerHousing);
  const slidingTray = new THREE.Group();
  const traySlab = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.95), steelMat);
  traySlab.position.set(0, 0.72, 0.35);
  slidingTray.add(traySlab);
  const frostFace = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.48, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xbde8ff, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.25 }),
  );
  frostFace.position.set(0, 0.78, 0.82);
  slidingTray.add(frostFace);
  morgueGroup.add(slidingTray);
  const cryoMistRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.06, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.42 }),
  );
  cryoMistRing.rotation.x = Math.PI / 2;
  cryoMistRing.position.set(0, 0.55, 0.95);
  morgueGroup.add(cryoMistRing);
  register(targets.morgueRoot, morgueGroup);

  // 2. MANOR: Swaying Victorian 6-Arm Brass Chandelier
  const manorGroup = new THREE.Group();
  manorGroup.name = 'v16_3_hero_manor_chandelier';
  manorGroup.position.set(0.0, 3.35, -6.2);
  const chandelierPivot = new THREE.Group();
  const dropRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), brassMat);
  dropRod.position.y = -0.475;
  chandelierPivot.add(dropRod);
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.045, 8, 24), brassMat);
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = -0.95;
  chandelierPivot.add(crownRing);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const cx = Math.cos(ang) * 0.72;
    const cz = Math.sin(ang) * 0.72;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.2, 6), new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.7 }));
    candle.position.set(cx, -0.84, cz);
    chandelierPivot.add(candle);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 6), flameMat);
    flame.position.set(cx, -0.7, cz);
    chandelierPivot.add(flame);
  }
  manorGroup.add(chandelierPivot);
  register(targets.manorRoot, manorGroup);

  // 3. LAB: Counter-Rotating Bio-Helix Containment Vat
  const labGroup = new THREE.Group();
  labGroup.name = 'v16_3_hero_lab_biohelix';
  labGroup.position.set(0.6, 0, -9.2);
  const vatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.35, 16), darkIronMat);
  vatBase.position.y = 0.175;
  labGroup.add(vatBase);
  const vatCap = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.68, 0.28, 16), darkIronMat);
  vatCap.position.y = 2.38;
  labGroup.add(vatCap);
  const vatGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 1.92, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.35, transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
  );
  vatGlass.position.y = 1.3;
  labGroup.add(vatGlass);
  const helixCore = new THREE.Group();
  helixCore.position.y = 1.3;
  const helixRingA = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.035, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0x6ee7b7, emissive: 0x34d399, emissiveIntensity: 1.2 }),
  );
  helixRingA.rotation.x = Math.PI / 3;
  const helixRingB = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.035, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.1 }),
  );
  helixRingB.rotation.x = -Math.PI / 3;
  helixCore.add(helixRingA, helixRingB);
  labGroup.add(helixCore);
  register(targets.labRoot, labGroup);

  // 4. CINEMA: Vintage 35mm Film Projector with Spinning Reels & Flickering Beam
  const cinemaGroup = new THREE.Group();
  cinemaGroup.name = 'v16_3_hero_cinema_projector';
  cinemaGroup.position.set(0.0, 0, -4.4);
  const projStand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 1.15, 8), darkIronMat);
  projStand.position.y = 0.575;
  cinemaGroup.add(projStand);
  const projBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.56), darkIronMat);
  projBody.position.set(0, 1.28, 0);
  cinemaGroup.add(projBody);
  const reelMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.6, roughness: 0.35 });
  const reelTop = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 16), reelMat);
  reelTop.rotation.y = Math.PI / 2;
  reelTop.position.set(0.24, 1.56, 0.14);
  const reelBack = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 16), reelMat);
  reelBack.rotation.y = Math.PI / 2;
  reelBack.position.set(0.24, 1.56, -0.18);
  cinemaGroup.add(reelTop, reelBack);
  const projectorBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const projectorBeam = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.6, 14, 1, true), projectorBeamMat);
  projectorBeam.rotation.x = Math.PI / 2;
  projectorBeam.position.set(0, 1.28, -2.05);
  cinemaGroup.add(projectorBeam);
  register(targets.cinemaRoot, cinemaGroup);

  // 5. SUBWAY: Ghost Railway Semaphore Signal Mast
  const subwayGroup = new THREE.Group();
  subwayGroup.name = 'v16_3_hero_subway_semaphore';
  subwayGroup.position.set(-4.2, 0, -7.8);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.85, 8), darkIronMat);
  mast.position.y = 1.425;
  subwayGroup.add(mast);
  const semaphoreArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.16, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.5, roughness: 0.5 }),
  );
  semaphoreArm.position.set(0.38, 2.55, 0.08);
  subwayGroup.add(semaphoreArm);
  const signalLensMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.4 });
  const signalLens = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), signalLensMat);
  signalLens.position.set(0, 2.55, 0.14);
  subwayGroup.add(signalLens);
  register(targets.subwayRoot, subwayGroup);

  // 6. CRUISE: Tilting Brass Ship Helm & Sweeping Sonar Ring
  const cruiseGroup = new THREE.Group();
  cruiseGroup.name = 'v16_3_hero_cruise_helm';
  cruiseGroup.position.set(0.0, 0, -6.2);
  const helmPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.05, 10), brassMat);
  helmPedestal.position.y = 0.525;
  cruiseGroup.add(helmPedestal);
  const shipWheel = new THREE.Group();
  shipWheel.position.set(0, 1.15, 0.22);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 20), brassMat);
  shipWheel.add(wheelRim);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.12, 6), brassMat);
    spoke.rotation.z = (i / 6) * Math.PI;
    shipWheel.add(spoke);
  }
  cruiseGroup.add(shipWheel);
  const sonarRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.64, 24),
    new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  );
  sonarRing.rotation.x = -Math.PI / 2;
  sonarRing.position.y = 0.06;
  cruiseGroup.add(sonarRing);
  register(targets.cruiseRoot, cruiseGroup);

  // 7. OBSERVATORY: Rotating 3-Axis Brass Celestial Orrery
  const obsGroup = new THREE.Group();
  obsGroup.name = 'v16_3_hero_observatory_orrery';
  obsGroup.position.set(0.0, 0, -6.2);
  const orreryBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.52, 0.72, 12), darkIronMat);
  orreryBase.position.y = 0.36;
  obsGroup.add(orreryBase);
  const orreryCore = new THREE.Group();
  orreryCore.position.y = 1.65;
  const sunSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 1.5 }),
  );
  orreryCore.add(sunSphere);
  const gimbalA = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.028, 8, 24), brassMat);
  const gimbalB = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.028, 8, 28), brassMat);
  const gimbalC = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.025, 8, 32), steelMat);
  orreryCore.add(gimbalA, gimbalB, gimbalC);
  obsGroup.add(orreryCore);
  register(targets.observatoryRoot, obsGroup);

  // 8. AMUSEMENT: Spinning Mini Ghost Carousel Canopy
  const amuGroup = new THREE.Group();
  amuGroup.name = 'v16_3_hero_amusement_carousel';
  amuGroup.position.set(0.0, 0, -4.8);
  const carouselBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.24, 16), darkIronMat);
  carouselBase.position.y = 0.12;
  amuGroup.add(carouselBase);
  const carouselSpin = new THREE.Group();
  const centerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.3, 10), brassMat);
  centerPole.position.y = 1.25;
  carouselSpin.add(centerPole);
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.22, 0.72, 12),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.45, roughness: 0.65 }),
  );
  canopy.position.y = 2.55;
  carouselSpin.add(canopy);
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.2 });
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.9, 6), brassMat);
    pole.position.set(Math.cos(ang) * 0.85, 1.2, Math.sin(ang) * 0.85);
    carouselSpin.add(pole);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lanternMat);
    lantern.position.set(Math.cos(ang) * 0.85, 1.05, Math.sin(ang) * 0.85);
    carouselSpin.add(lantern);
  }
  amuGroup.add(carouselSpin);
  register(targets.amusementRoot, amuGroup);

  return {
    update(elapsed: number) {
      // 1. Morgue sliding tray + cryo mist breathing
      slidingTray.position.z = Math.sin(elapsed * 0.9) * 0.28 + 0.28;
      const mistPulse = 0.85 + Math.sin(elapsed * 2.1) * 0.25;
      cryoMistRing.scale.set(mistPulse, mistPulse, 1);

      // 2. Manor chandelier gentle eerie sway
      chandelierPivot.rotation.z = Math.sin(elapsed * 1.15) * 0.09;
      chandelierPivot.rotation.x = Math.cos(elapsed * 0.85) * 0.05;

      // 3. Lab bio-helix counter-rotation
      helixRingA.rotation.y = elapsed * 1.4;
      helixRingB.rotation.y = -elapsed * 1.1;
      helixRingB.rotation.z = Math.sin(elapsed * 0.9) * 0.4;

      // 4. Cinema twin reels spinning + vintage flicker
      reelTop.rotation.x = elapsed * 4.2;
      reelBack.rotation.x = elapsed * 4.2;
      projectorBeamMat.opacity = 0.12 + Math.abs(Math.sin(elapsed * 19.0)) * 0.09;

      // 5. Subway semaphore arm + alternating signal
      semaphoreArm.rotation.z = Math.sin(elapsed * 0.7) > 0 ? 0.32 : -0.18;
      const isAlert = Math.sin(elapsed * 2.6) > 0;
      signalLensMat.color.setHex(isAlert ? 0xef4444 : 0xf59e0b);
      signalLensMat.emissive.setHex(isAlert ? 0xef4444 : 0xf59e0b);

      // 6. Cruise tilting helm + expanding sonar ring
      shipWheel.rotation.z = Math.sin(elapsed * 0.95) * 0.65;
      const sonarPhase = (elapsed * 0.55) % 1;
      const sScale = 0.7 + sonarPhase * 1.6;
      sonarRing.scale.set(sScale, sScale, 1);
      (sonarRing.material as THREE.MeshBasicMaterial).opacity = (1 - sonarPhase) * 0.55;

      // 7. Observatory 3-axis celestial orrery
      gimbalA.rotation.x = elapsed * 0.9;
      gimbalA.rotation.y = elapsed * 0.6;
      gimbalB.rotation.y = -elapsed * 0.75;
      gimbalB.rotation.z = elapsed * 0.5;
      gimbalC.rotation.x = -elapsed * 0.45;
      gimbalC.rotation.z = -elapsed * 0.35;

      // 8. Amusement ghost carousel slow eerie spin
      carouselSpin.rotation.y = elapsed * 0.55;
    },
    dispose() {
      for (const { parent, group } of createdGroups) {
        parent.remove(group);
        disposeObjectTree(group);
      }
      brassMat.dispose();
      darkIronMat.dispose();
      steelMat.dispose();
    },
  };
}
