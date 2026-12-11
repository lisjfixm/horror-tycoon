import * as THREE from 'three';
import type { GameState, VenueThemeId } from '../game/types';
import { disposeObjectTree } from './disposeUtils';

export interface V16_7GrandConcourseTargets {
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

export interface V16_7GrandConcourseRig {
  update: (elapsed: number, state: GameState) => void;
  dispose: () => void;
}

/**
 * v16.7 Grand Concourse — Roof Spire Beacons, Smart Lobby Turnstile LEDs,
 * 24 Rising Spirit Spark Motes (Grand Finale / High Showtime) & 8 Venue Mastery Crowns.
 * Zero per-frame allocations; full GPU disposal via disposeObjectTree.
 */
export function buildV16_7GrandConcourse(targets: V16_7GrandConcourseTargets): V16_7GrandConcourseRig {
  const created: { parent: THREE.Object3D; obj: THREE.Object3D }[] = [];
  const register = (parent: THREE.Object3D, obj: THREE.Object3D) => {
    parent.add(obj);
    created.push({ parent, obj });
  };

  const darkAlloyMat = new THREE.MeshStandardMaterial({ color: 0x182226, metalness: 0.78, roughness: 0.3 });
  const turnstileLedMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.1,
    roughness: 0.22,
  });
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.0,
  });

  // =========================================================================
  // 1. HOSPITAL CONCOURSE LANDMARKS
  // =========================================================================
  const concourseGroup = new THREE.Group();
  concourseGroup.name = 'v16_7_grand_concourse';

  // 1A. Twin Roofline Spire Beacons + Rotating Signal Vane (framing hospital facade)
  const vanes: THREE.Group[] = [];
  for (const sx of [-9.4, 9.4]) {
    const spire = new THREE.Group();
    spire.position.set(sx, 3.6, 13.4);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.5, 8), darkAlloyMat);
    mast.position.y = 0.75;
    spire.add(mast);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), beaconMat);
    orb.position.y = 1.62;
    spire.add(orb);
    const vane = new THREE.Group();
    vane.position.y = 1.25;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.06), darkAlloyMat);
    vane.add(bar);
    spire.add(vane);
    vanes.push(vane);
    concourseGroup.add(spire);
  }

  // 1B. Smart Lobby Entry Turnstile Status Pillars (synced to venueStatus)
  for (const tx of [-2.05, 2.05]) {
    const pillar = new THREE.Group();
    pillar.position.set(tx, 0, 17.6);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, 0.36), darkAlloyMat);
    body.position.y = 0.48;
    pillar.add(body);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.38), turnstileLedMat);
    led.position.y = 0.98;
    pillar.add(led);
    concourseGroup.add(pillar);
  }

  // 1C. 24 Rising Spirit Spark Motes (Grand Finale / High Showtime celebration)
  const sparks: { mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }[] = [];
  const sparkGeo = new THREE.OctahedronGeometry(0.075, 0);
  for (let i = 0; i < 24; i++) {
    const mesh = new THREE.Mesh(sparkGeo, sparkMat);
    const angle = (i / 24) * Math.PI * 2;
    const radius = 2.4 + (i % 4) * 1.45;
    const baseX = Math.cos(angle) * radius;
    const baseZ = 1.5 + Math.sin(angle) * radius;
    mesh.position.set(baseX, 0.4, baseZ);
    mesh.visible = false;
    concourseGroup.add(mesh);
    sparks.push({ mesh, baseX, baseZ, phase: (i * 0.37) % 1, speed: 0.35 + (i % 3) * 0.14 });
  }

  register(targets.hospitalRoot, concourseGroup);

  // =========================================================================
  // 2. ALL 8 EXPANSION VENUES — MASTERY CROWN PEDESTALS (SCALE WITH MASTERY LV.0..5)
  // =========================================================================
  const venueOrder: Exclude<VenueThemeId, 'hospital'>[] = [
    'morgue',
    'manor',
    'lab',
    'cinema',
    'subway',
    'cruise',
    'observatory',
    'amusement',
  ];
  const venueRootMap: Record<Exclude<VenueThemeId, 'hospital'>, THREE.Group> = {
    morgue: targets.morgueRoot,
    manor: targets.manorRoot,
    lab: targets.labRoot,
    cinema: targets.cinemaRoot,
    subway: targets.subwayRoot,
    cruise: targets.cruiseRoot,
    observatory: targets.observatoryRoot,
    amusement: targets.amusementRoot,
  };

  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    metalness: 0.65,
    roughness: 0.25,
  });

  const crowns: { venueId: Exclude<VenueThemeId, 'hospital'>; ring: THREE.Mesh; gem: THREE.Mesh }[] = [];
  for (const vid of venueOrder) {
    const pedestal = new THREE.Group();
    pedestal.name = `v16_7_mastery_crown_${vid}`;
    pedestal.position.set(2.4, 0, -1.6);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.55, 10), darkAlloyMat);
    plinth.position.y = 0.275;
    pedestal.add(plinth);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 18), crownMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.82;
    pedestal.add(ring);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), crownMat);
    gem.position.y = 1.05;
    pedestal.add(gem);

    register(venueRootMap[vid], pedestal);
    crowns.push({ venueId: vid, ring, gem });
  }

  let lastStatusHex = -1;

  // =========================================================================
  // ZERO-ALLOCATION PER-FRAME UPDATE
  // =========================================================================
  const update = (elapsed: number, state: GameState) => {
    // 1. Roofline signal vanes
    for (let i = 0; i < vanes.length; i++) {
      vanes[i].rotation.y = elapsed * (i === 0 ? 1.1 : -1.1);
    }
    beaconMat.emissiveIntensity = 0.85 + Math.sin(elapsed * 2.6) * 0.25;

    // 2. Smart Turnstile LEDs synced to venueStatus
    const statusHex =
      state.venueStatus === 'running'
        ? 0x34d399
        : state.venueStatus === 'stopping'
          ? 0xf59e0b
          : 0x38bdf8;
    if (statusHex !== lastStatusHex) {
      lastStatusHex = statusHex;
      turnstileLedMat.color.setHex(statusHex);
      turnstileLedMat.emissive.setHex(statusHex);
    }

    // 3. Rising spirit sparks during Grand Finale or Showtime >= 6
    const finale = (state.v16_5?.grandFinaleTimer ?? 0) > 0;
    const highShowtime = (state.v16_4?.showtimeChain ?? 0) >= 6;
    const showSparks = finale || highShowtime;
    sparkMat.opacity = showSparks ? (finale ? 0.85 : 0.55) : 0;
    if (showSparks) {
      sparkMat.color.setHex(finale ? 0xfde047 : 0xc084fc);
    }
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      sp.mesh.visible = showSparks;
      if (showSparks) {
        const t = (elapsed * sp.speed + sp.phase) % 1;
        sp.mesh.position.set(
          sp.baseX + Math.sin(elapsed * 2.2 + i) * 0.18,
          0.35 + t * 3.4,
          sp.baseZ + Math.cos(elapsed * 1.9 + i) * 0.18,
        );
        sp.mesh.rotation.y = elapsed * 2.8 + i;
      }
    }

    // 4. Expansion Venue Mastery Crowns scale with Mastery Lv.0..5
    for (let i = 0; i < crowns.length; i++) {
      const c = crowns[i];
      const lv = state.v16_4?.venueMastery?.[c.venueId]?.level ?? 0;
      const sc = 0.72 + lv * 0.16;
      c.ring.scale.setScalar(sc);
      c.gem.scale.setScalar(sc);
      c.gem.rotation.y = elapsed * (1.2 + lv * 0.35) + i;
      c.gem.position.y = 1.05 + lv * 0.08 + Math.sin(elapsed * 2.4 + i) * 0.06;
    }
  };

  const dispose = () => {
    for (const { parent, obj } of created) {
      parent.remove(obj);
      disposeObjectTree(obj);
    }
    created.length = 0;
    sparks.length = 0;
    crowns.length = 0;
    vanes.length = 0;
    sparkGeo.dispose();
    darkAlloyMat.dispose();
    turnstileLedMat.dispose();
    beaconMat.dispose();
    sparkMat.dispose();
    crownMat.dispose();
  };

  return { update, dispose };
}
