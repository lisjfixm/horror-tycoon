import * as THREE from 'three';
import type { VenueThemeId } from '../game/types';
import { getRelicDef } from '../game/v16_4Systems';
import { disposeObjectTree } from './disposeUtils';

export interface V16_4GrandPropsRig {
  update: (
    elapsed: number,
    showtimeTier: number,
    venueRelicSockets: Partial<Record<VenueThemeId, string>>,
    brandStars: number,
  ) => void;
  dispose: () => void;
}

export interface GrandPropsTargets {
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

interface AltarHandle {
  venueId: VenueThemeId;
  crystal: THREE.Mesh;
  crystalMat: THREE.MeshStandardMaterial;
  halo: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  lastRelicId: string | null;
}

/**
 * v16.4 Grand Phantom Cathedral — Architectural & Hero 3D Craftsmanship Upgrade
 * - Main Hospital: Gothic Ironwork Lobby Chandelier, Articulated Surgical Lamp,
 *   ICU Pulsing Cardiac Monitor, Floating Archive Files, Pharmacy Glowing Reagent Array,
 *   Gothic Street Frontage Entrance Arch + Twin Cast-Iron Lanterns, Atmospheric Dust Motes
 * - All 8 Expansion Venues: Bespoke articulated secondary architectural centerpieces
 * - All 9 Venues: Interactive Relic Resonance Altar Pedestals synchronized with Cursed Relic sockets
 */
export function buildV16_4GrandProps(targets: GrandPropsTargets): V16_4GrandPropsRig {
  const createdGroups: { parent: THREE.Object3D; group: THREE.Object3D }[] = [];
  const register = (parent: THREE.Object3D, group: THREE.Object3D) => {
    parent.add(group);
    createdGroups.push({ parent, group });
  };

  // Shared PBR materials
  const wroughtIronMat = new THREE.MeshStandardMaterial({ color: 0x161d21, metalness: 0.72, roughness: 0.38 });
  const agedBrassMat = new THREE.MeshStandardMaterial({ color: 0xc99c42, metalness: 0.8, roughness: 0.3 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xb6c7d1, metalness: 0.85, roughness: 0.22 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b241a, roughness: 0.72, metalness: 0.1 });
  const stonePlinthMat = new THREE.MeshStandardMaterial({ color: 0x20292c, roughness: 0.68, metalness: 0.2 });
  const velvetRedMat = new THREE.MeshStandardMaterial({ color: 0x7a1c28, roughness: 0.85, metalness: 0.08 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb86f3e, metalness: 0.82, roughness: 0.28 });

  // Helper: Build a standardized Relic Resonance Altar Pedestal for any venue
  const altars: AltarHandle[] = [];
  const buildRelicAltar = (parent: THREE.Object3D, venueId: VenueThemeId, x: number, z: number) => {
    const altar = new THREE.Group();
    altar.name = `v16_4_relic_altar_${venueId}`;
    altar.position.set(x, 0, z);

    const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.16, 8), stonePlinthMat);
    baseStep.position.y = 0.08;
    altar.add(baseStep);

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.76, 8), stonePlinthMat);
    column.position.y = 0.54;
    altar.add(column);

    const brassCollar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 16), agedBrassMat);
    brassCollar.rotation.x = Math.PI / 2;
    brassCollar.position.y = 0.92;
    altar.add(brassCollar);

    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x1e293b,
      emissiveIntensity: 0.2,
      roughness: 0.2,
      metalness: 0.55,
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), crystalMat);
    crystal.position.y = 1.38;
    crystal.scale.set(0.85, 1.35, 0.85);
    altar.add(crystal);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
    });
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 24), haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.18;
    altar.add(halo);

    register(parent, altar);
    altars.push({ venueId, crystal, crystalMat, halo, haloMat, lastRelicId: null });
  };

  // =========================================================================
  // 1. HOSPITAL MAIN BUILDING — GRAND ARCHITECTURAL & HERO UPGRADES
  // =========================================================================
  const hospGroup = new THREE.Group();
  hospGroup.name = 'v16_4_hospital_grand_props';

  // 1A. Main Lobby Grand Ironwork Chandelier (swaying overhead at safe height)
  const lobbyChandelierPivot = new THREE.Group();
  lobbyChandelierPivot.position.set(0.0, 3.65, 16.5);
  const chanRod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.75, 8), wroughtIronMat);
  chanRod.position.y = -0.375;
  lobbyChandelierPivot.add(chanRod);
  const chanOuterRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 8, 24), wroughtIronMat);
  chanOuterRing.rotation.x = Math.PI / 2;
  chanOuterRing.position.y = -0.78;
  lobbyChandelierPivot.add(chanOuterRing);
  const chanInnerRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 8, 16), agedBrassMat);
  chanInnerRing.rotation.x = Math.PI / 2;
  chanInnerRing.position.y = -0.78;
  lobbyChandelierPivot.add(chanInnerRing);
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xd1fae5,
    emissive: 0x34d399,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lx = Math.cos(a) * 0.95;
    const lz = Math.sin(a) * 0.95;
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.26, 6), lanternBulbMat);
    cage.position.set(lx, -0.94, lz);
    lobbyChandelierPivot.add(cage);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.1, 6), wroughtIronMat);
    cap.position.set(lx, -0.77, lz);
    lobbyChandelierPivot.add(cap);
  }
  hospGroup.add(lobbyChandelierPivot);

  // 1B. Articulated Surgical Shadowless Lamp Arm (Ward / Operating Zone)
  const surgicalPivot = new THREE.Group();
  surgicalPivot.position.set(-1.5, 3.5, -5.5);
  const armUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8), chromeMat);
  armUpper.position.y = -0.42;
  surgicalPivot.add(armUpper);
  const lampHead = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.16, 16), chromeMat);
  lampHead.position.set(0.15, -0.88, 0);
  lampHead.rotation.z = 0.22;
  surgicalPivot.add(lampHead);
  const lampLensMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  });
  const lampLens = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 16), lampLensMat);
  lampLens.position.set(0.16, -0.96, 0);
  lampLens.rotation.z = 0.22;
  surgicalPivot.add(lampLens);
  hospGroup.add(surgicalPivot);

  // 1C. ICU Pulsing Cardiac Monitor Cart + IV Drip Stand
  const icuCart = new THREE.Group();
  icuCart.position.set(3.4, 0, -6.4);
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 0.46), chromeMat);
  cartBody.position.y = 0.46;
  icuCart.add(cartBody);
  const crtShell = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.36), wroughtIronMat);
  crtShell.position.set(0, 1.12, 0);
  icuCart.add(crtShell);
  const ecgBarMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const ecgBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.02), ecgBarMat);
  ecgBar.position.set(0, 1.12, 0.19);
  icuCart.add(ecgBar);
  const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.75, 6), chromeMat);
  ivPole.position.set(0.48, 0.875, 0);
  icuCart.add(ivPole);
  const ivBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.22, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.72, roughness: 0.2 }),
  );
  ivBag.position.set(0.56, 1.56, 0);
  icuCart.add(ivBag);
  hospGroup.add(icuCart);

  // 1D. Floating Archival Case Files (Archive Room corner)
  const archivePapers: THREE.Mesh[] = [];
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.2,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 5; i++) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), paperMat);
    sheet.position.set(7.4 + (i % 3) * 0.45, 1.15 + i * 0.18, -5.6 + Math.floor(i / 3) * 0.42);
    sheet.rotation.set(-0.4 + i * 0.15, i * 0.7, 0.2);
    hospGroup.add(sheet);
    archivePapers.push(sheet);
  }

  // 1E. Pharmacy Glowing Reagent Array
  const pharmGroup = new THREE.Group();
  pharmGroup.position.set(-7.6, 0.92, -1.6);
  const vialColors = [0x34d399, 0x38bdf8, 0xc084fc, 0xf59e0b];
  for (let i = 0; i < 4; i++) {
    const vial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.28, 8),
      new THREE.MeshStandardMaterial({
        color: vialColors[i],
        emissive: vialColors[i],
        emissiveIntensity: 0.65,
        roughness: 0.18,
      }),
    );
    vial.position.set((i - 1.5) * 0.22, 0.14, 0);
    pharmGroup.add(vial);
  }
  hospGroup.add(pharmGroup);

  // 1F. Gothic Street Frontage Entrance Ironwork Arch + Twin Cast-Iron Lanterns + Star Crest
  const streetArch = new THREE.Group();
  streetArch.name = 'v16_4_street_gothic_arch';
  streetArch.position.set(0, 0, 25.1);
  for (const sx of [-2.45, 2.45]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 0.28), wroughtIronMat);
    pillar.position.set(sx, 2.05, 0);
    streetArch.add(pillar);
    const lanternGlass = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 1.0, roughness: 0.2 }),
    );
    lanternGlass.position.set(sx, 4.25, 0.18);
    streetArch.add(lanternGlass);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.24, 0.3), wroughtIronMat);
  archBeam.position.set(0, 4.05, 0);
  streetArch.add(archBeam);
  const starCrestMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.5,
    metalness: 0.85,
    roughness: 0.25,
  });
  const starCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), starCrestMat);
  starCrest.position.set(0, 4.42, 0);
  starCrest.scale.set(1.2, 0.9, 0.45);
  streetArch.add(starCrest);
  hospGroup.add(streetArch);

  // 1G. Atmospheric Floating Dust Motes (lightweight single Points draw call)
  const dustCount = 90;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = ((i * 37) % 100 - 50) * 0.34;
    dustPositions[i * 3 + 1] = 0.6 + ((i * 19) % 28) * 0.1;
    dustPositions[i * 3 + 2] = -9.0 + ((i * 53) % 100) * 0.34;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xa7f3d0,
    size: 0.08,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  hospGroup.add(dustPoints);

  register(targets.hospitalRoot, hospGroup);
  buildRelicAltar(targets.hospitalRoot, 'hospital', -3.6, 15.8);

  // =========================================================================
  // 2. ALL 8 EXPANSION VENUES — SECONDARY ARTICULATED HERO PROPS + ALTARS
  // =========================================================================

  // 2.1 MORGUE: Overhead Stainless Autopsy Reflector + Cryo Diffusion Ring
  const morgueExtra = new THREE.Group();
  morgueExtra.position.set(-2.4, 0, -5.2);
  const morgueStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 8), chromeMat);
  morgueStem.position.y = 2.95;
  morgueExtra.add(morgueStem);
  const morgueReflector = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.55, 0.18, 12), chromeMat);
  morgueReflector.position.y = 2.38;
  morgueExtra.add(morgueReflector);
  const morgueRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
  );
  morgueRing.rotation.x = -Math.PI / 2;
  morgueRing.position.y = 0.06;
  morgueExtra.add(morgueRing);
  register(targets.morgueRoot, morgueExtra);
  buildRelicAltar(targets.morgueRoot, 'morgue', 2.6, -4.6);

  // 2.2 MANOR: Grand Victorian Grandfather Pendulum Clock
  const manorClock = new THREE.Group();
  manorClock.position.set(-3.2, 0, -4.2);
  const clockCase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.35, 0.46), darkWoodMat);
  clockCase.position.y = 1.175;
  manorClock.add(clockCase);
  const clockDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.35 }),
  );
  clockDial.rotation.x = Math.PI / 2;
  clockDial.position.set(0, 1.88, 0.24);
  manorClock.add(clockDial);
  const pendulumPivot = new THREE.Group();
  pendulumPivot.position.set(0, 1.48, 0.25);
  const pendRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.88, 6), agedBrassMat);
  pendRod.position.y = -0.44;
  pendulumPivot.add(pendRod);
  const pendBob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), agedBrassMat);
  pendBob.rotation.x = Math.PI / 2;
  pendBob.position.y = -0.88;
  pendulumPivot.add(pendBob);
  manorClock.add(pendulumPivot);
  register(targets.manorRoot, manorClock);
  buildRelicAltar(targets.manorRoot, 'manor', 3.1, -4.2);

  // 2.3 LAB: Twin Tesla Coil Arc Pylons
  const labTeslaGroup = new THREE.Group();
  labTeslaGroup.position.set(-2.6, 0, -5.8);
  const teslaRings: THREE.Mesh[] = [];
  for (const tx of [-0.65, 0.65]) {
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.85, 10), copperMat);
    pylon.position.set(tx, 0.925, 0);
    labTeslaGroup.add(pylon);
    const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), chromeMat);
    toroid.rotation.x = Math.PI / 2;
    toroid.position.set(tx, 1.92, 0);
    labTeslaGroup.add(toroid);
    const arcRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.02, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72 }),
    );
    arcRing.rotation.x = Math.PI / 2;
    arcRing.position.set(tx, 1.92, 0);
    labTeslaGroup.add(arcRing);
    teslaRings.push(arcRing);
  }
  register(targets.labRoot, labTeslaGroup);
  buildRelicAltar(targets.labRoot, 'lab', 2.8, -5.6);

  // 2.4 CINEMA: Velvet Stage Curtain Pillars + Row of Warm Footlights
  const cinemaStage = new THREE.Group();
  cinemaStage.position.set(0, 0, -9.8);
  for (const cx of [-2.4, 2.4]) {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 3.1, 10), velvetRedMat);
    drape.position.set(cx, 1.55, 0);
    cinemaStage.add(drape);
  }
  const footlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
  });
  for (let i = -2; i <= 2; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), footlightMat);
    bulb.position.set(i * 0.82, 0.14, 0.65);
    cinemaStage.add(bulb);
  }
  register(targets.cinemaRoot, cinemaStage);
  buildRelicAltar(targets.cinemaRoot, 'cinema', 2.8, -4.4);

  // 2.5 SUBWAY: Suspended Vintage Split-Flap Board + Rotating Amber Beacon
  const subwaySign = new THREE.Group();
  subwaySign.position.set(-2.2, 0, -5.2);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.52, 0.18), wroughtIronMat);
  signBoard.position.y = 2.75;
  subwaySign.add(signBoard);
  const beaconPivot = new THREE.Group();
  beaconPivot.position.set(0.95, 2.75, 0);
  const beaconCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.0 }),
  );
  beaconPivot.add(beaconCore);
  subwaySign.add(beaconPivot);
  register(targets.subwayRoot, subwaySign);
  buildRelicAltar(targets.subwayRoot, 'subway', 2.8, -5.0);

  // 2.6 CRUISE: Brass Porthole Frame + Rising Deep-Sea Bubble Column
  const cruiseBubbleGroup = new THREE.Group();
  cruiseBubbleGroup.position.set(-2.4, 0, -5.5);
  const porthole = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.08, 8, 20), agedBrassMat);
  porthole.position.y = 1.6;
  cruiseBubbleGroup.add(porthole);
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 });
  const cruiseBubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 3) * 0.03, 8, 8), bubbleMat);
    b.position.set((i % 2 === 0 ? -0.18 : 0.18), 0.3 + i * 0.4, 0.2);
    cruiseBubbleGroup.add(b);
    cruiseBubbles.push(b);
  }
  register(targets.cruiseRoot, cruiseBubbleGroup);
  buildRelicAltar(targets.cruiseRoot, 'cruise', 2.7, -5.2);

  // 2.7 OBSERVATORY: Articulated Dome Telescope Barrel (slowly sweeping)
  const obsTelescope = new THREE.Group();
  obsTelescope.position.set(-2.4, 0, -5.4);
  const teleStand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 1.3, 10), wroughtIronMat);
  teleStand.position.y = 0.65;
  obsTelescope.add(teleStand);
  const teleBarrelPivot = new THREE.Group();
  teleBarrelPivot.position.y = 1.38;
  const teleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.65, 12), agedBrassMat);
  teleBarrel.rotation.z = Math.PI / 3;
  teleBarrelPivot.add(teleBarrel);
  obsTelescope.add(teleBarrelPivot);
  register(targets.observatoryRoot, obsTelescope);
  buildRelicAltar(targets.observatoryRoot, 'observatory', 2.7, -5.2);

  // 2.8 AMUSEMENT: Miniature Spinning Ferris Wheel Signpost
  const amuseFerris = new THREE.Group();
  amuseFerris.position.set(-2.5, 0, -5.4);
  const ferrisAFrame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8, 4), wroughtIronMat);
  ferrisAFrame.position.y = 0.9;
  amuseFerris.add(ferrisAFrame);
  const ferrisWheelPivot = new THREE.Group();
  ferrisWheelPivot.position.set(0, 1.85, 0.18);
  const wheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.045, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xf43f5e, emissiveIntensity: 0.75 }),
  );
  ferrisWheelPivot.add(wheelRim);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.14), agedBrassMat);
    cabin.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0);
    ferrisWheelPivot.add(cabin);
  }
  amuseFerris.add(ferrisWheelPivot);
  register(targets.amusementRoot, amuseFerris);
  buildRelicAltar(targets.amusementRoot, 'amusement', 2.7, -5.2);

  // =========================================================================
  // ZERO-ALLOCATION PER-FRAME ANIMATION UPDATE
  // =========================================================================
  const update = (
    elapsed: number,
    showtimeTier: number,
    venueRelicSockets: Partial<Record<VenueThemeId, string>>,
    brandStars: number,
  ) => {
    const energyBoost = 1 + showtimeTier * 0.22;

    // Hospital hero animations
    lobbyChandelierPivot.rotation.z = Math.sin(elapsed * 0.65) * 0.055 * energyBoost;
    lobbyChandelierPivot.rotation.x = Math.cos(elapsed * 0.48) * 0.035;
    lanternBulbMat.emissiveIntensity = 0.78 + Math.sin(elapsed * 2.4) * 0.2 + showtimeTier * 0.15;

    surgicalPivot.rotation.y = Math.sin(elapsed * 0.4) * 0.25;
    lampLensMat.emissiveIntensity = 0.8 + (Math.sin(elapsed * 11.5) > 0.88 ? 0.45 : 0);

    // ICU ECG pulse
    const ecgBeat = 0.35 + Math.pow(Math.max(0, Math.sin(elapsed * 4.2)), 6) * 1.1;
    ecgBar.scale.x = ecgBeat;

    // Floating archival papers
    for (let i = 0; i < archivePapers.length; i++) {
      const sheet = archivePapers[i];
      sheet.position.y = 1.15 + i * 0.18 + Math.sin(elapsed * 1.1 + i * 1.3) * 0.09;
      sheet.rotation.y = i * 0.7 + elapsed * 0.35;
    }

    // Street star crest glow
    starCrest.rotation.y = elapsed * 0.85;
    starCrestMat.emissiveIntensity = 0.35 + Math.min(5, brandStars) * 0.18 + showtimeTier * 0.12;

    // Dust motes gentle drift
    dustPoints.position.y = Math.sin(elapsed * 0.35) * 0.12;

    // Expansion venue secondary heroes
    morgueRing.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.14);
    pendulumPivot.rotation.z = Math.sin(elapsed * 2.1) * 0.28;
    for (let i = 0; i < teslaRings.length; i++) {
      const r = teslaRings[i];
      r.scale.setScalar(0.92 + Math.sin(elapsed * 8.5 + i * 2.0) * 0.22);
      r.rotation.z = elapsed * (i === 0 ? 2.5 : -2.5);
    }
    footlightMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 5.2) * 0.24;
    beaconPivot.rotation.y = elapsed * 3.8;
    for (let i = 0; i < cruiseBubbles.length; i++) {
      const b = cruiseBubbles[i];
      b.position.y = 0.25 + ((elapsed * 0.65 + i * 0.42) % 2.35);
    }
    teleBarrelPivot.rotation.y = Math.sin(elapsed * 0.38) * 0.55;
    ferrisWheelPivot.rotation.z = elapsed * 0.65 * energyBoost;

    // Synchronize all 9 Venue Relic Resonance Altars
    for (let i = 0; i < altars.length; i++) {
      const a = altars[i];
      const rid = venueRelicSockets[a.venueId] ?? null;
      if (rid !== a.lastRelicId) {
        a.lastRelicId = rid;
        const def = rid ? getRelicDef(rid) : undefined;
        if (def) {
          a.crystalMat.color.set(def.colorHex);
          a.crystalMat.emissive.set(def.colorHex);
          a.crystalMat.emissiveIntensity = 1.1;
          a.haloMat.color.set(def.colorHex);
          a.haloMat.opacity = 0.58;
        } else {
          a.crystalMat.color.setHex(0x334155);
          a.crystalMat.emissive.setHex(0x1e293b);
          a.crystalMat.emissiveIntensity = 0.18;
          a.haloMat.opacity = 0.0;
        }
      }
      if (a.lastRelicId) {
        a.crystal.rotation.y = elapsed * 1.45 + i;
        a.crystal.position.y = 1.42 + Math.sin(elapsed * 2.4 + i) * 0.11;
        a.halo.rotation.z = -elapsed * 0.9;
        a.halo.scale.setScalar(1 + Math.sin(elapsed * 2.8 + i) * 0.1);
      } else {
        a.crystal.rotation.y = elapsed * 0.25;
        a.crystal.position.y = 1.32;
      }
    }
  };

  const dispose = () => {
    for (const { parent, group } of createdGroups) {
      parent.remove(group);
      disposeObjectTree(group);
    }
    createdGroups.length = 0;
    altars.length = 0;
    wroughtIronMat.dispose();
    agedBrassMat.dispose();
    chromeMat.dispose();
    darkWoodMat.dispose();
    stonePlinthMat.dispose();
    velvetRedMat.dispose();
    copperMat.dispose();
  };

  return { update, dispose };
}
