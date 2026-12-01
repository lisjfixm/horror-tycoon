import * as THREE from 'three';
import type { CutawaySide } from '../game/walls';
import {
  buildArchiveBinderShelf,
  buildCatenaryCable,
  buildClueStand,
  buildCorridorSpecimenShelf,
  buildCryoCanisterRack,
  buildDeadCourtyardTree,
  buildFilingCabinet,
  buildIvStand,
  buildMedicineShelf,
  buildOxygenTank,
  buildSecretWallDoor,
  buildTeleportPortal,
  buildWaitingBench,
  buildWallChartRack,
  createSpatialSeamMaterial,
  type SharedMaterials,
  type TeleportPortalRig,
} from './props';
import type { HospitalTextureSet } from './textures';

export interface ExpansionVenueContainer {
  root: THREE.Group;
  cutawayWallGroups: Record<CutawaySide, THREE.Group>;
  cutawayDecorGroups: Record<CutawaySide, THREE.Group>;
  exitPortal: TeleportPortalRig;
}

export interface ExpansionWingsRig {
  venues: Record<'manor' | 'lab' | 'morgue', ExpansionVenueContainer>;
  seamMats: THREE.ShaderMaterial[];
  beaconMats: THREE.MeshStandardMaterial[];
  candleLights: THREE.PointLight[];
  candleFlames: THREE.Mesh[];
  steamPlumes: {
    mesh: THREE.Mesh | THREE.Sprite;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }[];
  dispose: () => void;
}

// =============================================================================
// 1. MORGUE / HIGH-PRESSURE WING (停屍間／高壓翼 — Ice Blue #67e8f9)
// =============================================================================

/** Composite 3x3 stainless mortuary drawer bank with one drawer slid open & chain body tags */
export function buildMortuaryCabinetBank(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.25, 1.05), mats.darkSteel);
  body.position.set(0, 1.125, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const frostTrimMat = new THREE.MeshStandardMaterial({
    color: 0xbde8ff,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.32,
    roughness: 0.35,
    metalness: 0.55,
  });

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const dx = -1.02 + col * 1.02;
      const dy = 0.42 + row * 0.7;
      const isOpen = row === 1 && col === 1;
      const zPull = isOpen ? 0.68 : 0.04;

      const door = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.6, 0.06), mats.chromeMetal);
      door.position.set(dx, dy, 0.53 + zPull);
      g.add(door);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.06), mats.darkSteel);
      handle.position.set(dx, dy, 0.58 + zPull);
      g.add(handle);

      // Hanging brass/paper body tag on small chain
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.015), mats.paperSheet);
      tag.position.set(dx + 0.26, dy - 0.12, 0.57 + zPull);
      tag.rotation.z = (col - 1) * 0.08;
      g.add(tag);

      if (isOpen) {
        const tray = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.72), mats.chromeMetal);
        tray.position.set(dx, dy - 0.18, 0.52 + zPull * 0.46);
        g.add(tray);
        const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.56), mats.linenCloth);
        shroud.position.set(dx, dy - 0.07, 0.52 + zPull * 0.44);
        g.add(shroud);
      }
    }
  }

  // Top frost rime bar
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.06, 1.1), frostTrimMat);
  topTrim.position.set(0, 2.28, 0);
  g.add(topTrim);

  return g;
}

/** Composite brushed-steel autopsy drainage table + surgical lamp arm + instrument tray */
export function buildAutopsyTable(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.84, 1.1), mats.darkSteel);
  pedestal.position.set(0, 0.42, 0);
  pedestal.castShadow = true;
  g.add(pedestal);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 2.18), mats.chromeMetal);
  slab.position.set(0, 0.88, 0);
  slab.castShadow = true;
  slab.receiveShadow = true;
  g.add(slab);

  // Raised perimeter drainage lips
  for (const sx of [-0.46, 0.46]) {
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 2.18), mats.chromeMetal);
    lip.position.set(sx, 0.94, 0);
    g.add(lip);
  }
  const drainSink = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 0.36), mats.darkSteel);
  drainSink.position.set(0, 0.92, 0.82);
  g.add(drainSink);

  // Steel instrument side tray
  const trayArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8), mats.chromeMetal);
  trayArm.rotation.z = Math.PI / 2;
  trayArm.position.set(0.62, 0.86, -0.35);
  g.add(trayArm);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.54), mats.chromeMetal);
  tray.position.set(0.84, 0.88, -0.35);
  g.add(tray);

  // Overhead icy surgical lamp arch
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.45, 8), mats.chromeMetal);
  lampPost.position.set(-0.56, 1.56, -0.4);
  g.add(lampPost);
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), mats.chromeMetal);
  lampArm.rotation.z = Math.PI / 2;
  lampArm.position.set(-0.26, 2.26, -0.4);
  g.add(lampArm);
  const lampDome = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.14, 14), mats.darkSteel);
  lampDome.position.set(0, 2.2, -0.4);
  g.add(lampDome);
  const lampLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14),
    new THREE.MeshStandardMaterial({
      color: 0xe0f7ff,
      emissive: 0x7dd3fc,
      emissiveIntensity: 1.9,
      roughness: 0.15,
    }),
  );
  lampLens.position.set(0, 2.13, -0.4);
  g.add(lampLens);

  return g;
}

/** Composite wheeled stainless body transfer cart with draped shroud */
export function buildBodyTransferCart(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 1.92), mats.chromeMetal);
  top.position.set(0, 0.84, 0);
  g.add(top);

  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 1.58), mats.linenCloth);
  shroud.position.set(0, 0.99, -0.04);
  g.add(shroud);

  for (const lz of [-0.52, 0.44]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.08), mats.darkSteel);
    strap.position.set(0, 1.1, lz);
    g.add(strap);
  }

  for (const [lx, lz] of [
    [-0.32, -0.82],
    [0.32, -0.82],
    [-0.32, 0.82],
    [0.32, 0.82],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.78, 8), mats.chromeMetal);
    leg.position.set(lx, 0.44, lz);
    g.add(leg);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 10), mats.darkSteel);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(lx, 0.06, lz);
    g.add(wheel);
  }

  return g;
}

/** Composite heavy insulated cold-room freezer door with wheel-latch & digital -8°C gauge */
export function buildColdRoomDoor(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.38, 0.26), mats.darkSteel);
  frame.position.set(0, 1.19, 0);
  g.add(frame);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.2, 0.14), mats.chromeMetal);
  slab.position.set(0, 1.12, 0.09);
  g.add(slab);

  // Heavy freezer wheel latch
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 8, 16), mats.rustMetal);
  wheel.position.set(0.36, 1.12, 0.2);
  g.add(wheel);

  // Ice-blue low-temperature readout screen
  const readout = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.16, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    }),
  );
  readout.position.set(0, 1.88, 0.18);
  g.add(readout);

  return g;
}

/** Composite overhead cryogenic frost pipes + valve + ice-blue LED bar */
export function buildFrostPipeCluster(mats: SharedMaterials, length = 7.6): THREE.Group {
  const g = new THREE.Group();
  for (const py of [2.16, 2.32]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, length, 8), mats.chromeMetal);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, py, 0);
    g.add(pipe);
  }
  const valve = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 12), mats.redEmissive);
  valve.position.set(-1.4, 2.16, 0.08);
  g.add(valve);

  const iceLed = new THREE.Mesh(
    new THREE.BoxGeometry(length * 0.72, 0.05, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    }),
  );
  iceLed.position.set(0, 2.48, 0.05);
  g.add(iceLed);
  return g;
}

// =============================================================================
// 2. OLD MANOR COURTYARD (古宅深院 — Warm Candle Amber #d99b38)
// =============================================================================

/** Composite dark-timber lattice paper window glowing with warm interior candlelight */
export function buildManorLatticeWindow(mats: SharedMaterials, width = 2.0, height = 1.55): THREE.Group {
  const g = new THREE.Group();
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfde6b8,
    emissive: 0xd98a2b,
    emissiveIntensity: 0.62,
    roughness: 0.85,
  });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.05), paperMat);
  g.add(backing);

  // Outer timber frame
  const topB = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.1, 0.12), mats.darkWood);
  topB.position.set(0, height / 2, 0.03);
  g.add(topB);
  const botB = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.1, 0.12), mats.darkWood);
  botB.position.set(0, -height / 2, 0.03);
  g.add(botB);
  for (const sx of [-width / 2, width / 2]) {
    const sideB = new THREE.Mesh(new THREE.BoxGeometry(0.1, height + 0.1, 0.12), mats.darkWood);
    sideB.position.set(sx, 0, 0.03);
    g.add(sideB);
  }
  // Lattice mullions
  for (let i = -2; i <= 2; i++) {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, height, 0.08), mats.darkWood);
    vBar.position.set((i * width) / 6, 0, 0.03);
    g.add(vBar);
  }
  for (let j = -1; j <= 1; j++) {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.035, 0.08), mats.darkWood);
    hBar.position.set(0, (j * height) / 4, 0.03);
    g.add(hBar);
  }
  return g;
}

/** Composite timber & bronze oil-candle lantern with animated flame core */
export function buildOilCandleLantern(mats: SharedMaterials): {
  group: THREE.Group;
  flame: THREE.Mesh;
} {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.18, 1.48, 8), mats.darkWood);
  stand.position.set(0, 0.74, 0);
  g.add(stand);

  const cage = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), mats.darkWood);
  cage.position.set(0, 1.66, 0);
  g.add(cage);

  const paperPane = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.34, 0.34),
    new THREE.MeshStandardMaterial({
      color: 0xffd791,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      roughness: 0.5,
    }),
  );
  paperPane.position.set(0, 1.66, 0);
  g.add(paperPane);

  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffdf88 }),
  );
  flame.position.set(0, 1.68, 0);
  g.add(flame);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 4), mats.darkWood);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 1.95, 0);
  g.add(roof);

  return { group: g, flame };
}

/** Composite ancestral shrine altar with spirit tablets, bronze incense burner & calligraphy scroll */
export function buildAncestralShrineTable(
  mats: SharedMaterials,
  calligraphyMap: THREE.CanvasTexture,
): THREE.Group {
  const g = new THREE.Group();
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.96, 0.72), mats.darkWood);
  table.position.set(0, 0.48, 0);
  table.castShadow = true;
  g.add(table);

  // Five dark rosewood spirit tablets (牌位) with gold strip
  for (let i = -2; i <= 2; i++) {
    const h = i === 0 ? 0.48 : 0.38;
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.06), mats.darkWood);
    tablet.position.set(i * 0.32, 0.96 + h / 2, -0.14);
    g.add(tablet);
    const goldInlay = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.72, 0.07), mats.warmEmissive);
    goldInlay.position.set(i * 0.32, 0.96 + h / 2, -0.14);
    g.add(goldInlay);
  }

  // Bronze incense burner & twin red candles
  const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.18, 12), mats.rustMetal);
  censer.position.set(0, 1.05, 0.16);
  g.add(censer);

  for (const cx of [-0.76, 0.76]) {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.24, 8), mats.redEmissive);
    candle.position.set(cx, 1.08, 0.16);
    g.add(candle);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.warmEmissive);
    glow.position.set(cx, 1.24, 0.16);
    g.add(glow);
  }

  // Hanging calligraphy scroll mounted above altar
  const scroll = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 1.56),
    new THREE.MeshStandardMaterial({ map: calligraphyMap, roughness: 0.72 }),
  );
  scroll.position.set(0, 1.88, -0.34);
  g.add(scroll);

  return g;
}

/** Composite antique study desk with stationery, inkstone, red seal stones, clues & warm lamp */
export function buildManorStudyDesk(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.0), mats.darkWood);
  top.position.set(0, 0.82, 0);
  top.castShadow = true;
  g.add(top);

  for (const sx of [-0.82, 0.82]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.88), mats.darkWood);
    ped.position.set(sx, 0.39, 0);
    g.add(ped);
  }

  // Open clue scroll & folded letter
  const scrollSheet = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.015, 0.42), mats.paperSheet);
  scrollSheet.position.set(-0.1, 0.88, 0.06);
  scrollSheet.rotation.y = 0.08;
  g.add(scrollSheet);

  // Inkstone & red carved seal stones (印章)
  const inkstone = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.24), mats.darkSteel);
  inkstone.position.set(0.42, 0.89, -0.1);
  g.add(inkstone);
  for (let s = 0; s < 3; s++) {
    const seal = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.045), mats.redEmissive);
    seal.position.set(0.58 + s * 0.075, 0.925, 0.14);
    g.add(seal);
  }

  // Antique desk lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 10), mats.rustMetal);
  lampBase.position.set(-0.72, 0.98, -0.22);
  g.add(lampBase);
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), mats.warmEmissive);
  lampGlow.position.set(-0.72, 1.15, -0.22);
  g.add(lampGlow);

  return g;
}

/** Composite multi-layer brass combination lock panel (機關密碼鎖面板) */
export function buildCombinationLockPanel(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.18, 0.1), mats.darkWood);
  board.position.set(0, 1.38, 0);
  g.add(board);

  // 3 concentric rotating brass mechanism rings
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - i * 0.08, 0.022, 8, 20), mats.warmEmissive);
    ring.position.set(0, 1.44, 0.065 + i * 0.014);
    g.add(ring);
  }

  // Lower 4 code tumbler buttons
  for (let k = 0; k < 4; k++) {
    const tumbler = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.05), mats.rustMetal);
    tumbler.position.set(-0.27 + k * 0.18, 0.98, 0.065);
    g.add(tumbler);
  }
  return g;
}

/** Composite 3-panel hinged antique folding screen (古宅屏風) */
export function buildManorFoldingScreen(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const panelCoords: [number, number, number][] = [
    [-0.78, 0.16, 0.34],
    [0, 0, 0],
    [0.78, 0.16, -0.34],
  ];
  for (const [px, pz, ry] of panelCoords) {
    const pGrp = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.96, 0.06), mats.darkWood);
    frame.position.set(0, 0.98, 0);
    pGrp.add(frame);
    const canvas = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.66, 0.075), mats.paperSheet);
    canvas.position.set(0, 1.02, 0);
    pGrp.add(canvas);
    pGrp.position.set(px, 0, pz);
    pGrp.rotation.y = ry;
    g.add(pGrp);
  }
  return g;
}

/** Composite carved antique lacquered cabinet with brass clasp & porcelain jars */
export function buildAntiqueCabinet(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.68, 0.56), mats.darkWood);
  body.position.set(0, 0.84, 0);
  body.castShadow = true;
  g.add(body);
  const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), mats.warmEmissive);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(0, 0.92, 0.29);
  g.add(clasp);
  for (const vx of [-0.36, 0.38]) {
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.34, 10), mats.mattressWhite);
    vase.position.set(vx, 1.85, 0);
    g.add(vase);
  }
  return g;
}

// =============================================================================
// 3. UNDERGROUND LABORATORY (地下實驗室 — Steel Blue #5ca4d6 + Hazard Red #ef4444)
// =============================================================================

/** Composite heavy ribbed steel blast air-lock door with hazard stripes & hydraulic pistons */
export function buildAirlockDoor(
  mats: SharedMaterials,
  hazardMap: THREE.CanvasTexture,
): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.48, 0.34), mats.darkSteel);
  frame.position.set(0, 1.24, 0);
  g.add(frame);

  for (const sx of [-0.46, 0.46]) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 2.26, 0.16), mats.chromeMetal);
    leaf.position.set(sx, 1.13, 0.08);
    g.add(leaf);
  }

  const hazBand = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 0.24),
    new THREE.MeshStandardMaterial({ map: hazardMap, roughness: 0.65 }),
  );
  hazBand.position.set(0, 0.32, 0.18);
  g.add(hazBand);

  const glassSlit = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.22, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.1,
      roughness: 0.15,
    }),
  );
  glassSlit.position.set(0, 1.68, 0.17);
  g.add(glassSlit);

  return g;
}

/** Composite cylindrical glass specimen containment tank with glowing cyan bio-liquid */
export function buildContainmentTank(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.36, 14), mats.darkSteel);
  base.position.set(0, 0.18, 0);
  base.castShadow = true;
  g.add(base);

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.56, 14),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.15,
      transparent: true,
      opacity: 0.68,
      roughness: 0.12,
    }),
  );
  liquid.position.set(0, 1.14, 0);
  g.add(liquid);

  // Dark floating specimen core inside liquid
  const specimen = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.48, 6, 10), mats.darkSteel);
  specimen.position.set(0, 1.16, 0);
  specimen.rotation.z = 0.14;
  g.add(specimen);

  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.64, 16), mats.clearGlass);
  glass.position.set(0, 1.16, 0);
  g.add(glass);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.26, 14), mats.darkSteel);
  cap.position.set(0, 2.08, 0);
  g.add(cap);

  for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.72, 6), mats.chromeMetal);
    strut.position.set(Math.cos(angle) * 0.53, 1.16, Math.sin(angle) * 0.53);
    g.add(strut);
  }
  return g;
}

/** Composite angled steel laboratory control console with glowing screens, dials & buttons */
export function buildLabControlConsole(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 0.84), mats.darkSteel);
  base.position.set(0, 0.44, 0);
  base.castShadow = true;
  g.add(base);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.56, 0.48), mats.darkSteel);
  upper.position.set(0, 1.12, -0.16);
  upper.rotation.x = 0.22;
  g.add(upper);

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  for (const sx of [-0.56, 0.02, 0.58]) {
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.04), screenMat);
    screen.position.set(sx, 1.14, 0.08);
    screen.rotation.x = 0.22;
    g.add(screen);
  }

  for (let b = 0; b < 6; b++) {
    const btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.04, 0.08),
      b % 3 === 0 ? mats.redEmissive : mats.coldFluorescent,
    );
    btn.position.set(-0.62 + b * 0.24, 0.9, 0.24);
    g.add(btn);
  }
  return g;
}

/** Composite sealed bio-hazard glovebox chamber with twin black arm ports */
export function buildGloveboxChamber(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.82, 0.78), mats.darkSteel);
  stand.position.set(0, 0.41, 0);
  g.add(stand);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.72, 0.74), mats.clearGlass);
  hood.position.set(0, 1.18, 0);
  g.add(hood);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.1, 0.78), mats.chromeMetal);
  roof.position.set(0, 1.58, 0);
  g.add(roof);

  for (const px of [-0.32, 0.32]) {
    const port = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 14), mats.darkSteel);
    port.position.set(px, 1.12, 0.38);
    g.add(port);
  }
  return g;
}

/** Composite industrial steel lab bench with centrifuge drum, rack & gas cylinder */
export function buildLabCentrifugeBench(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.86, 0.76), mats.darkSteel);
  bench.position.set(0, 0.43, 0);
  bench.castShadow = true;
  g.add(bench);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.8), mats.chromeMetal);
  top.position.set(0, 0.88, 0);
  g.add(top);

  // Centrifuge housing + dome
  const cent = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 14), mats.chromeMetal);
  cent.position.set(-0.46, 1.08, 0);
  g.add(cent);
  const centLed = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.04), mats.coldFluorescent);
  centLed.position.set(-0.46, 1.08, 0.27);
  g.add(centLed);

  // Amber & cyan reagent bottles
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.2, 8),
      i % 2 === 0 ? mats.amberGlass : mats.oxygenGreen,
    );
    b.position.set(0.18 + i * 0.16, 1.01, -0.1);
    g.add(b);
  }

  // Pressurized gas cylinder strapped beside bench
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.38, 12), mats.oxygenGreen);
  cyl.position.set(1.16, 0.69, 0);
  g.add(cyl);
  const cylCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.16, 10), mats.chromeMetal);
  cylCap.position.set(1.16, 1.44, 0);
  g.add(cylCap);

  return g;
}

/** Composite pulsing crimson industrial hazard warning beacon */
export function buildHazardBeaconUnit(mats: SharedMaterials): {
  group: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.12, 10), mats.darkSteel);
  g.add(base);
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), beaconMat);
  dome.position.set(0, 0.1, 0);
  g.add(dome);
  return { group: g, beaconMat };
}

// =============================================================================
// MASTER BUILDER: 3 SELF-CONTAINED SPATIAL-FOLDED EXPANSION WINGS
// =============================================================================

// =============================================================================
// 4. EXTRA COMPOSITE WING HERO PROPS (Tea Parlor, Courtyard Well, Server Rack, HV Switchgear)
// =============================================================================

/** Carved dark-mahogany Chinese tea table with porcelain teapot, 4 cups & twin carved stools */
export function buildManorTeaTable(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.92), mats.darkWood);
  top.position.set(0, 0.72, 0);
  g.add(top);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.1, 0.78), mats.agedWood);
  apron.position.set(0, 0.64, 0);
  g.add(apron);

  for (const [lx, lz] of [
    [-0.68, -0.38],
    [0.68, -0.38],
    [-0.68, 0.38],
    [0.68, 0.38],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.7, 0.075), mats.darkWood);
    leg.position.set(lx, 0.35, lz);
    g.add(leg);
  }

  // Porcelain tea tray, teapot & 4 teacups
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.36), mats.agedWood);
  tray.position.set(0, 0.775, 0);
  g.add(tray);

  const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mats.mattressWhite);
  potBody.position.set(-0.08, 0.85, 0);
  g.add(potBody);
  const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.03, 10), mats.warmEmissive);
  potLid.position.set(-0.08, 0.95, 0);
  g.add(potLid);

  for (const [cx, cz] of [
    [0.12, -0.08],
    [0.12, 0.08],
    [0.22, -0.08],
    [0.22, 0.08],
  ]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.045, 8), mats.mattressWhite);
    cup.position.set(cx, 0.81, cz);
    g.add(cup);
  }

  // Twin carved stools flanking the table
  for (const sz of [-0.82, 0.82]) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 8), mats.darkWood);
    seat.position.set(0, 0.46, sz);
    g.add(seat);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 8), mats.agedWood);
    base.position.set(0, 0.21, sz);
    g.add(base);
  }
  return g;
}

/** Octagonal weathered bluestone courtyard well with dark timber roof windlass & hanging bucket */
export function buildManorStoneWell(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.14, 8), mats.darkSteel);
  base.position.set(0, 0.07, 0);
  g.add(base);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4c5452, roughness: 0.9, metalness: 0.04 });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 0.78, 8), stoneMat);
  rim.position.set(0, 0.52, 0);
  g.add(rim);

  const darkWater = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 8),
    new THREE.MeshStandardMaterial({ color: 0x0b1416, roughness: 0.18, metalness: 0.4 }),
  );
  darkWater.rotation.x = -Math.PI / 2;
  darkWater.position.set(0, 0.915, 0);
  g.add(darkWater);

  for (const sx of [-0.74, 0.74]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.05, 0.11), mats.darkWood);
    post.position.set(sx, 1.025, 0);
    g.add(post);
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.48, 10), mats.agedWood);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 1.56, 0);
  g.add(axle);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.48, 4), mats.darkWood);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 2.24, 0);
  g.add(roof);

  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 8), mats.agedWood);
  bucket.position.set(0.18, 1.04, 0);
  g.add(bucket);

  return g;
}

/** Tall industrial lab server & telemetry rack with glowing cyan/amber indicator arrays */
export function buildLabServerRack(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 0.76), mats.darkSteel);
  chassis.position.set(0, 1.075, 0);
  g.add(chassis);

  const face = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.96, 0.04), mats.rustMetal);
  face.position.set(0, 1.06, 0.37);
  g.add(face);

  const cyanLed = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const amberLed = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.0,
    roughness: 0.25,
  });

  for (let row = 0; row < 6; row++) {
    const ry = 0.38 + row * 0.28;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.05), mats.darkSteel);
    slot.position.set(0, ry, 0.39);
    g.add(slot);

    for (let i = 0; i < 3; i++) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.035, 0.03),
        (row + i) % 3 === 0 ? amberLed : cyanLed,
      );
      led.position.set(-0.26 + i * 0.1, ry, 0.42);
      g.add(led);
    }
  }
  return g;
}

/** High-voltage morgue electrical switchgear & shock-generator cabinet */
export function buildMorgueBreakerCabinet(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.02, 0.56), mats.darkSteel);
  box.position.set(0, 1.01, 0);
  g.add(box);

  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.72, 0.04), mats.chromeMetal);
  panel.position.set(0, 1.04, 0.28);
  g.add(panel);

  const gaugeMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.8,
    roughness: 0.25,
  });
  for (const gx of [-0.26, 0, 0.26]) {
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12), gaugeMat);
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(gx, 1.56, 0.31);
    g.add(gauge);
  }

  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.14), mats.redEmissive);
  lever.position.set(0, 1.12, 0.34);
  g.add(lever);

  const hazardBar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.05), mats.warmEmissive);
  hazardBar.position.set(0, 0.36, 0.3);
  g.add(hazardBar);
  return g;
}

/** Compact procedural room sign plaque texture for expansion wing interiors */
function createWingRoomSignTexture(
  bgHex: string,
  borderHex: string,
  title: string,
  subtitle: string,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = accentHex;
  ctx.fillRect(18, 18, 10, 156);

  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 42px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 266, 78);

  ctx.fillStyle = accentHex;
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText(subtitle, 266, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 5. HUB-CONNECTED SPATIAL-FOLDED EXPANSION VENUES (3 HIDDEN-BY-DEFAULT ROOTS)
//    Each venue mounts directly behind ONLY its own Hub North Portal Door via a
//    bent sightline-blocking corridor (Z = 10..17), and only the currently
//    active venue is made visible at any time!
// =============================================================================

export function buildExpansionWings(
  scene: THREE.Scene,
  mats: SharedMaterials,
  textures: HospitalTextureSet,
): ExpansionWingsRig {
  const seamMats: THREE.ShaderMaterial[] = [];
  const beaconMats: THREE.MeshStandardMaterial[] = [];
  const candleLights: THREE.PointLight[] = [];
  const candleFlames: THREE.Mesh[] = [];
  const steamPlumes: ExpansionWingsRig['steamPlumes'] = [];
  const localMaterials: THREE.Material[] = [];
  const localTextures: THREE.Texture[] = [];

  const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x161f1c, roughness: 0.9 });
  localMaterials.push(wallCapMat);

  const createVenueRoot = () => {
    const root = new THREE.Group();
    root.visible = false; // Hidden until unlocked AND actively selected!
    const cw: Record<CutawaySide, THREE.Group> = {
      north: new THREE.Group(),
      south: new THREE.Group(),
      east: new THREE.Group(),
      west: new THREE.Group(),
    };
    const cd: Record<CutawaySide, THREE.Group> = {
      north: new THREE.Group(),
      south: new THREE.Group(),
      east: new THREE.Group(),
      west: new THREE.Group(),
    };
    for (const s of ['north', 'south', 'east', 'west'] as CutawaySide[]) {
      root.add(cw[s]);
      root.add(cd[s]);
    }
    scene.add(root);
    return { root, cutawayWallGroups: cw, cutawayDecorGroups: cd };
  };

  const plumeGeo = new THREE.PlaneGeometry(2.7, 2.7);
  plumeGeo.rotateX(-Math.PI / 2);

  // Scoped helper factory for each expansion venue so every mesh/wall/decor/plume belongs strictly to that venue's root!
  const makeVenueHelpers = (
    vRoot: {
      root: THREE.Group;
      cutawayWallGroups: Record<CutawaySide, THREE.Group>;
      cutawayDecorGroups: Record<CutawaySide, THREE.Group>;
    },
    dx: number,
    dz: number,
  ) => {
    const addObj = <T extends THREE.Object3D>(obj: T, ox = 0, oy = 0, oz = 0): T => {
      obj.position.set(ox + dx, oy, oz + dz);
      vRoot.root.add(obj);
      return obj;
    };
    const addDecor = <T extends THREE.Object3D>(
      obj: T,
      side: CutawaySide,
      ox = 0,
      oy = 0,
      oz = 0,
    ): T => {
      obj.position.set(ox + dx, oy, oz + dz);
      vRoot.cutawayDecorGroups[side].add(obj);
      return obj;
    };
    const addRawWall = (
      wx: number,
      wz: number,
      w: number,
      d: number,
      h: number,
      mat: THREE.Material,
      side?: CutawaySide,
    ) => {
      const parent = side ? vRoot.cutawayWallGroups[side] : vRoot.root;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(wx, h / 2, wz);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      parent.add(mesh);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.05, d + 0.02), wallCapMat);
      cap.position.set(wx, h + 0.025, wz);
      parent.add(cap);
    };
    const addWall = (
      x: number,
      z: number,
      w: number,
      d: number,
      h: number,
      mat: THREE.Material,
      side?: CutawaySide,
    ) => addRawWall(x + dx, z + dz, w, d, h, mat, side);

    const addRoomPlaque = (
      bgHex: string,
      borderHex: string,
      title: string,
      subtitle: string,
      accentHex: string,
      x: number,
      y: number,
      z: number,
      rotY = 0,
      side?: CutawaySide,
      width = 1.85,
    ) => {
      const tex = createWingRoomSignTexture(bgHex, borderHex, title, subtitle, accentHex);
      localTextures.push(tex);
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.52 });
      localMaterials.push(mat);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.375), mat);
      mesh.position.set(x + dx, y, z + dz);
      mesh.rotation.y = rotY;
      (side ? vRoot.cutawayDecorGroups[side] : vRoot.root).add(mesh);
    };

    const addPlume = (
      x: number,
      y: number,
      z: number,
      colorHex: number,
      opacity: number,
      idx: number,
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        map: textures.fogSpriteMap,
        color: colorHex,
        transparent: true,
        opacity,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      localMaterials.push(mat);
      const mesh = new THREE.Mesh(plumeGeo, mat);
      const wx = x + dx;
      const wz = z + dz;
      mesh.position.set(wx, y, wz);
      mesh.renderOrder = 4;
      vRoot.root.add(mesh);
      steamPlumes.push({
        mesh,
        baseX: wx,
        baseY: y,
        baseZ: wz,
        phase: idx * 0.91,
        speed: 0.28 + (idx % 3) * 0.08,
      });
    };

    /** Builds a spatial-folding threshold arch at Z = 10.08 bridging the bent corridor into the venue */
    const addSeamArchAt = (archX: number, archZ: number, accentHex: number, frameMat: THREE.Material) => {
      const sMat = createSpatialSeamMaterial(accentHex);
      seamMats.push(sMat);
      for (const sx of [-1.22, 1.22]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.24), frameMat);
        post.position.set(archX + sx, 1.275, archZ);
        vRoot.root.add(post);
      }
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.22, 0.26), frameMat);
      top.position.set(archX, 2.52, archZ);
      vRoot.root.add(top);

      const stripL = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), sMat);
      stripL.position.set(archX - 1.08, 1.22, archZ + 0.14);
      stripL.renderOrder = 4;
      vRoot.root.add(stripL);
      const stripR = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), sMat);
      stripR.position.set(archX + 1.08, 1.22, archZ + 0.14);
      stripR.renderOrder = 4;
      vRoot.root.add(stripR);
      const stripT = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 0.09), sMat);
      stripT.position.set(archX, 2.38, archZ + 0.14);
      stripT.renderOrder = 4;
      vRoot.root.add(stripT);

      const thresh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.03, 0.28), mats.rustMetal);
      thresh.position.set(archX, 0.022, archZ + 0.06);
      vRoot.root.add(thresh);
    };

    return { addObj, addDecor, addWall, addRawWall, addRoomPlaque, addPlume, addSeamArchAt };
  };

  // ===========================================================================
  // WING 4: 停屍間／高壓翼 (8-ROOM COMPLEX: X -14..14, Z -4..10)
  // Connected directly to Hub Portal 04 (X = 4.5, Z = 17.0) via Bent Cryo Corridor!
  // Shift from blueprint: dx = -4.0, dz = +23.0
  // ===========================================================================
  const morgueRoot = createVenueRoot();
  const mH = makeVenueHelpers(morgueRoot, -4.0, 23.0);

  const morgueFloorMat = new THREE.MeshStandardMaterial({
    map: textures.morgueFloorMap,
    roughness: 0.42,
    metalness: 0.24,
  });
  const morgueWallMat = new THREE.MeshStandardMaterial({
    map: textures.morgueWallMap,
    roughness: 0.52,
    metalness: 0.25,
  });
  localMaterials.push(morgueFloorMat, morgueWallMat);

  // Main 28m × 14m Morgue Slab & Floor (X -14..14, Z -4..10)
  const morgueSlab = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.22, 14.6), mats.darkSteel);
  mH.addObj(morgueSlab, 4.0, -0.11, -20.0);
  morgueSlab.receiveShadow = true;

  const morgueFloor = new THREE.Mesh(new THREE.PlaneGeometry(28.0, 14.0), morgueFloorMat);
  morgueFloor.rotation.x = -Math.PI / 2;
  mH.addObj(morgueFloor, 4.0, 0.015, -20.0);
  morgueFloor.receiveShadow = true;

  // Bent Sightline-Blocking Cryo Entry Corridor flush with Hub Door 04 (X=4.5, Z=17.0) -> Morgue South Door (X=1.8, Z=10.0)
  const morgueCorrSlabS = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.22, 3.2), mats.darkSteel);
  morgueCorrSlabS.position.set(3.1, -0.11, 15.5);
  morgueRoot.root.add(morgueCorrSlabS);
  const morgueCorrSlabN = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 4.2), mats.darkSteel);
  morgueCorrSlabN.position.set(1.8, -0.11, 12.0);
  morgueRoot.root.add(morgueCorrSlabN);

  const morgueCorrFloorS = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.0), morgueFloorMat);
  morgueCorrFloorS.rotation.x = -Math.PI / 2;
  morgueCorrFloorS.position.set(3.1, 0.014, 15.5);
  morgueCorrFloorS.receiveShadow = true;
  morgueRoot.root.add(morgueCorrFloorS);

  const morgueCorrFloorN = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.0), morgueFloorMat);
  morgueCorrFloorN.rotation.x = -Math.PI / 2;
  morgueCorrFloorN.position.set(1.8, 0.014, 12.0);
  morgueCorrFloorN.receiveShadow = true;
  morgueRoot.root.add(morgueCorrFloorN);

  mH.addRawWall(5.7, 15.5, 0.22, 3.0, 2.7, morgueWallMat, 'east');
  mH.addRawWall(4.4, 14.0, 2.6, 0.22, 2.7, morgueWallMat); // Sightline baffle facing Hub Door 04!
  mH.addRawWall(0.5, 13.5, 0.22, 7.0, 2.7, morgueWallMat, 'west'); // Flush from Morgue Z=10 to Hub Z=17!
  mH.addRawWall(3.1, 12.0, 0.22, 4.0, 2.7, morgueWallMat, 'east');
  mH.addSeamArchAt(1.8, 10.12, 0x7dd3fc, mats.darkSteel);

  const morgueCorrLight = new THREE.PointLight(0x7dd3fc, 5.5, 12, 1.5);
  morgueCorrLight.position.set(2.8, 2.8, 14.2);
  morgueRoot.root.add(morgueCorrLight);

  // Outer perimeter walls (South wall split for bent corridor doorway at X = 0.5..3.1, center 1.8)
  mH.addWall(4.0, -27.0, 28.22, 0.22, 2.7, morgueWallMat, 'north');
  mH.addRawWall(-6.75, 10.0, 14.5, 0.22, 2.7, morgueWallMat, 'south');
  mH.addRawWall(8.55, 10.0, 10.9, 0.22, 2.7, morgueWallMat, 'south');
  mH.addWall(-10.0, -20.0, 0.22, 14.22, 2.7, morgueWallMat, 'west');
  mH.addWall(18.0, -20.0, 0.22, 14.22, 2.7, morgueWallMat, 'east');

  // Interior 8-Room Partition Plan
  mH.addWall(-8.0, -21.5, 4.0, 0.2, 2.6, morgueWallMat);
  mH.addWall(-0.2, -21.5, 7.6, 0.2, 2.6, morgueWallMat);
  mH.addWall(8.2, -21.5, 4.2, 0.2, 2.6, morgueWallMat);
  mH.addWall(15.4, -21.5, 5.2, 0.2, 2.6, morgueWallMat);

  mH.addWall(-8.8, -18.5, 2.4, 0.2, 2.6, morgueWallMat);
  mH.addWall(-3.8, -18.5, 3.2, 0.2, 2.6, morgueWallMat);
  mH.addWall(2.2, -18.5, 4.4, 0.2, 2.6, morgueWallMat);
  mH.addWall(9.0, -18.5, 4.4, 0.2, 2.6, morgueWallMat);
  mH.addWall(15.8, -18.5, 4.4, 0.2, 2.6, morgueWallMat);

  mH.addWall(1.0, -24.25, 0.2, 5.5, 2.6, morgueWallMat);
  mH.addWall(9.0, -24.25, 0.2, 5.5, 2.6, morgueWallMat);
  mH.addWall(14.5, -26.1, 0.2, 1.8, 2.6, morgueWallMat);
  mH.addWall(14.5, -22.4, 0.2, 1.8, 2.6, morgueWallMat);
  const morgueSecretDoor = buildSecretWallDoor(morgueWallMat, wallCapMat, mats, 1.82);
  mH.addObj(morgueSecretDoor.group, 14.5, 0, -24.25);

  mH.addWall(-5.0, -15.75, 0.2, 5.5, 2.6, morgueWallMat);
  mH.addWall(-7.6, -15.6, 2.6, 0.2, 2.6, morgueWallMat);
  mH.addWall(2.0, -15.75, 0.2, 5.5, 2.6, morgueWallMat);
  mH.addWall(9.5, -15.75, 0.2, 5.5, 2.6, morgueWallMat);
  // Exit sightline baffle shifted cleanly north (Z = 6.0, d = 2.6) so guests bend south at Z = 8.6 into Exit Portal!
  mH.addRawWall(10.6, 6.0, 0.2, 2.6, 2.6, morgueWallMat);

  // Wing Master Sign + Room Plaques
  const morgueSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.9),
    new THREE.MeshStandardMaterial({ map: textures.morgueWingSignMap, roughness: 0.5 }),
  );
  mH.addDecor(morgueSign, 'north', 5.0, 2.2, -26.86);

  mH.addRoomPlaque('#0c1c28', '#67e8f9', '冷凍停屍櫃廳', 'CRYO VAULT A-D', '#7dd3fc', -4.5, 2.15, -26.86, 0, 'north');
  mH.addRoomPlaque('#0c1c28', '#67e8f9', '零下冷庫 -8°C', 'DEEP FREEZE', '#7dd3fc', 11.7, 2.15, -26.86, 0, 'north', 1.6);
  mH.addRoomPlaque('#0c1c28', '#67e8f9', '法醫解剖主室', 'AUTOPSY THEATER', '#7dd3fc', 5.0, 2.12, -21.38, 0);
  mH.addRoomPlaque('#0c1c28', '#67e8f9', '收屍登記哨', 'COLD INTAKE', '#7dd3fc', -1.5, 2.12, -18.38, 0, undefined, 1.55);
  mH.addRoomPlaque('#0c1c28', '#67e8f9', '高壓電擊準備間', 'HV SHOCK PREP', '#7dd3fc', 5.6, 2.12, -18.38, 0, undefined, 1.7);

  // Room Props
  for (const mx of [-8.0, -4.5, -1.0]) {
    mH.addObj(buildMortuaryCabinetBank(mats), mx, 0, -26.25);
  }
  const cabWest = mH.addObj(buildMortuaryCabinetBank(mats), -9.25, 0, -23.4);
  cabWest.rotation.y = Math.PI / 2;

  const vaultCart = mH.addObj(buildBodyTransferCart(mats), -3.2, 0, -23.6);
  vaultCart.rotation.y = 0.25;

  mH.addDecor(buildFrostPipeCluster(mats, 9.8), 'north', -4.5, 0, -26.74);

  mH.addObj(buildAutopsyTable(mats), 3.4, 0, -24.3);
  mH.addObj(buildAutopsyTable(mats), 6.8, 0, -24.3);
  mH.addObj(buildIvStand(mats), 5.1, 0, -25.6);
  const autopsySpec = mH.addObj(buildCorridorSpecimenShelf(mats), 1.42, 0, -24.8);
  autopsySpec.rotation.y = Math.PI / 2;

  const coldDoor = mH.addObj(buildColdRoomDoor(mats), 9.18, 0, -24.3);
  coldDoor.rotation.y = Math.PI / 2;
  mH.addObj(buildCryoCanisterRack(mats), 11.4, 0, -26.1);
  mH.addObj(buildCryoCanisterRack(mats), 13.2, 0, -26.1);
  mH.addObj(buildCorridorSpecimenShelf(mats), 12.2, 0, -22.2);

  const secretBank = mH.addObj(buildMortuaryCabinetBank(mats), 16.25, 0, -26.2);
  secretBank.scale.set(0.88, 1, 1);
  mH.addObj(buildClueStand(mats), 16.2, 0, -23.2);

  mH.addObj(buildFilingCabinet(mats, 1), -4.3, 0, -14.0);
  mH.addObj(buildFilingCabinet(mats, 0), -3.3, 0, -14.0);
  mH.addObj(buildWaitingBench(mats), -1.1, 0, -14.2);
  const intakeCart = mH.addObj(buildBodyTransferCart(mats), 0.4, 0, -16.4);
  intakeCart.rotation.y = -0.3;
  mH.addObj(buildWallChartRack(mats), -1.5, 1.45, -18.38);

  mH.addObj(buildMorgueBreakerCabinet(mats), 3.4, 0, -17.95);
  mH.addObj(buildMorgueBreakerCabinet(mats), 5.2, 0, -17.95);
  const hvCart = mH.addObj(buildBodyTransferCart(mats), 7.4, 0, -15.8);
  hvCart.rotation.y = Math.PI * 0.45;
  mH.addObj(buildOxygenTank(mats), 2.6, 0, -14.2);

  // Morgue Exit Teleport Portal (World X = 13.76, Z = 7.4)
  const morgueExitPortal = buildTeleportPortal(mats, {
    colorHex: 0x7dd3fc,
    signTexture: textures.exitPortalSignMap,
    width: 1.9,
  });
  mH.addDecor(morgueExitPortal.group, 'east', 17.76, 0, -15.6);
  morgueExitPortal.group.rotation.y = -Math.PI / 2;
  seamMats.push(morgueExitPortal.seamMat);

  morgueRoot.root.add(buildCatenaryCable([-13.4, 2.5, 3.0], [-0.5, 2.5, 3.0], 0.28, mats.darkSteel, 0.018));
  morgueRoot.root.add(buildCatenaryCable([-0.5, 2.5, 3.0], [13.4, 2.5, 3.0], 0.28, mats.darkSteel, 0.018));

  const morgueLightW = new THREE.PointLight(0x7dd3fc, 14, 26, 1.45);
  mH.addObj(morgueLightW, -2.5, 3.4, -21.0);
  const morgueLightE = new THREE.PointLight(0x67e8f9, 13, 26, 1.45);
  mH.addObj(morgueLightE, 10.5, 3.4, -20.5);

  for (const [idx, [px, pz]] of [
    [-5.5, -23.8],
    [-1.2, -20.0],
    [4.8, -24.2],
    [5.0, -20.0],
    [11.6, -24.0],
    [12.0, -19.8],
    [6.0, -15.8],
  ].entries()) {
    mH.addPlume(px, 0.16, pz, 0xd8f3ff, 0.54, idx + 1);
  }

  // ===========================================================================
  // WING 2: 古宅深院 (9-ROOM COURTYARD MANSION: X -16.5..9.5, Z -12..10)
  // Connected directly to Hub Portal 02 (X = -4.4, Z = 17.0) via Bent Timber Corridor!
  // Shift from blueprint: dx = +26.5, dz = -5.0
  // ===========================================================================
  const manorRoot = createVenueRoot();
  const nH = makeVenueHelpers(manorRoot, 26.5, -5.0);

  const manorFloorMat = new THREE.MeshStandardMaterial({
    map: textures.manorFloorMap,
    roughness: 0.88,
    metalness: 0.04,
  });
  const manorWallMat = new THREE.MeshStandardMaterial({
    map: textures.manorWallMap,
    roughness: 0.86,
    metalness: 0.04,
  });
  localMaterials.push(manorFloorMat, manorWallMat);

  const manorSlab = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.22, 22.6), mats.darkWood);
  nH.addObj(manorSlab, -30.0, -0.11, 4.0);
  manorSlab.receiveShadow = true;

  const manorFloor = new THREE.Mesh(new THREE.PlaneGeometry(26.0, 22.0), manorFloorMat);
  manorFloor.rotation.x = -Math.PI / 2;
  nH.addObj(manorFloor, -30.0, 0.015, 4.0);
  manorFloor.receiveShadow = true;

  // Bent Sightline-Blocking Timber Entry Corridor flush with Hub Door 02 (X=-4.4, Z=17.0) -> Manor South Gate (X=-2.6, Z=10.0)
  const manorCorrSlabS = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.22, 3.2), mats.darkWood);
  manorCorrSlabS.position.set(-3.45, -0.11, 15.5);
  manorRoot.root.add(manorCorrSlabS);
  const manorCorrSlabN = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 4.2), mats.darkWood);
  manorCorrSlabN.position.set(-2.6, -0.11, 12.0);
  manorRoot.root.add(manorCorrSlabN);

  const manorCorrFloorS = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.0), manorFloorMat);
  manorCorrFloorS.rotation.x = -Math.PI / 2;
  manorCorrFloorS.position.set(-3.45, 0.014, 15.5);
  manorCorrFloorS.receiveShadow = true;
  manorRoot.root.add(manorCorrFloorS);

  const manorCorrFloorN = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.0), manorFloorMat);
  manorCorrFloorN.rotation.x = -Math.PI / 2;
  manorCorrFloorN.position.set(-2.6, 0.014, 12.0);
  manorCorrFloorN.receiveShadow = true;
  manorRoot.root.add(manorCorrFloorN);

  nH.addRawWall(-5.6, 15.5, 0.22, 3.0, 2.75, manorWallMat, 'west');
  nH.addRawWall(-4.75, 14.0, 1.7, 0.22, 2.75, manorWallMat); // Timber sightline baffle facing Hub Door 02!
  nH.addRawWall(-1.3, 13.5, 0.22, 7.0, 2.75, manorWallMat, 'east'); // Flush from Manor Z=10 to Hub Z=17!
  nH.addRawWall(-3.9, 12.0, 0.22, 4.0, 2.75, manorWallMat, 'west');
  nH.addSeamArchAt(-2.6, 10.12, 0xd99b38, mats.darkWood);

  const manorCorrLantern = buildOilCandleLantern(mats);
  manorCorrLantern.group.position.set(-1.82, 0, 14.9);
  manorRoot.root.add(manorCorrLantern.group);
  candleFlames.push(manorCorrLantern.flame);

  // Outer perimeter walls (South wall split for bent timber corridor entrance at X = -3.9..-1.3, center -2.6)
  nH.addWall(-30.0, -7.0, 26.22, 0.22, 2.75, manorWallMat, 'north');
  nH.addRawWall(-10.2, 10.0, 12.6, 0.22, 2.75, manorWallMat, 'south');
  nH.addRawWall(4.1, 10.0, 10.8, 0.22, 2.75, manorWallMat, 'south');
  nH.addWall(-43.0, 4.0, 0.22, 22.22, 2.75, manorWallMat, 'west');
  nH.addWall(-17.0, 4.0, 0.22, 22.22, 2.75, manorWallMat, 'east');

  // Interior 9-Room Traditional Courtyard Mansion Grid
  nH.addWall(-35.2, 13.0, 0.2, 4.0, 2.65, manorWallMat);
  nH.addWall(-35.2, 8.6, 0.2, 2.4, 2.65, manorWallMat);
  nH.addWall(-35.2, 5.2, 0.2, 4.2, 2.65, manorWallMat);
  nH.addWall(-35.2, -0.2, 0.2, 3.6, 2.65, manorWallMat);
  nH.addWall(-35.2, -4.5, 0.2, 5.0, 2.65, manorWallMat);

  nH.addWall(-23.0, 13.2, 0.2, 3.6, 2.65, manorWallMat);
  nH.addWall(-23.0, 8.8, 0.2, 2.4, 2.65, manorWallMat);
  nH.addWall(-23.0, 5.2, 0.2, 4.2, 2.65, manorWallMat);
  nH.addWall(-23.0, -0.2, 0.2, 3.6, 2.65, manorWallMat);
  nH.addWall(-23.0, -5.6, 0.2, 2.8, 2.65, manorWallMat);

  nH.addWall(-39.1, 7.2, 7.8, 0.2, 2.65, manorWallMat);
  nH.addWall(-41.5, -1.2, 3.0, 0.2, 2.65, manorWallMat);
  nH.addWall(-36.7, -1.2, 3.0, 0.2, 2.65, manorWallMat);
  const manorSecretDoor = buildSecretWallDoor(manorWallMat, wallCapMat, mats, 1.85);
  nH.addObj(manorSecretDoor.group, -39.1, 0, -1.2);
  manorSecretDoor.group.rotation.y = Math.PI / 2;

  nH.addWall(-32.8, 7.2, 4.8, 0.2, 2.65, manorWallMat);
  nH.addWall(-25.4, 7.2, 4.8, 0.2, 2.65, manorWallMat);
  nH.addWall(-32.8, 1.6, 4.8, 0.2, 2.65, manorWallMat);
  nH.addWall(-25.4, 1.6, 4.8, 0.2, 2.65, manorWallMat);

  nH.addWall(-20.0, 7.2, 6.0, 0.2, 2.65, manorWallMat);
  nH.addWall(-20.2, 11.2, 0.2, 3.8, 2.65, manorWallMat);
  nH.addWall(-20.0, -1.0, 6.0, 0.2, 2.65, manorWallMat);
  // Exit sightline baffle shifted cleanly south (Z = -8.0, d = 2.4) so guests bend north at Z = -10.4 into Exit Portal!
  nH.addRawWall(6.3, -8.0, 0.2, 2.4, 2.65, manorWallMat);

  // Wing Master Sign + Room Plaques
  const manorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.9),
    new THREE.MeshStandardMaterial({ map: textures.manorWingSignMap, roughness: 0.55 }),
  );
  nH.addDecor(manorSign, 'north', -32.8, 2.22, -6.86);

  nH.addRoomPlaque('#24170c', '#d99b38', '機關藏寶密室', 'SECRET VAULT', '#fbbf24', -39.1, 2.15, -6.86, 0, 'north', 1.75);
  nH.addRoomPlaque('#24170c', '#d99b38', '中堂祠堂大廳', 'ANCESTRAL SHRINE', '#fbbf24', -26.2, 2.15, -6.86, 0, 'north', 1.8);
  nH.addRoomPlaque('#24170c', '#d99b38', '西廂書齋', 'SCHOLAR STUDY', '#fbbf24', -39.1, 2.12, -1.06, 0, undefined, 1.6);
  nH.addRoomPlaque('#24170c', '#d99b38', '東廂茶室', 'EAST PARLOR', '#fbbf24', -20.0, 2.12, -0.86, 0, undefined, 1.55);
  nH.addRoomPlaque('#24170c', '#d99b38', '管家帳房', 'STEWARD ROOM', '#fbbf24', -39.1, 2.12, 7.34, 0, undefined, 1.6);

  // Manor Room Props
  const manorTree = nH.addObj(buildDeadCourtyardTree(mats), -32.8, 0, 12.4);
  manorTree.scale.setScalar(1.18);
  nH.addObj(buildManorStoneWell(mats), -28.6, 0, 11.4);
  nH.addObj(buildWaitingBench(mats), -25.2, 0, 13.6);

  nH.addObj(buildManorStudyDesk(mats), -39.6, 0, 11.2);
  const stewardCab = nH.addObj(buildAntiqueCabinet(mats), -42.1, 0, 9.4);
  stewardCab.rotation.y = Math.PI / 2;
  nH.addObj(buildArchiveBinderShelf(mats), -39.0, 0, 14.3);

  nH.addObj(buildCombinationLockPanel(mats), -31.6, 0, 1.74);
  const verandaScreen = nH.addObj(buildManorFoldingScreen(mats), -25.4, 0, 4.4);
  verandaScreen.rotation.y = -0.45;

  const studyDesk = nH.addObj(buildManorStudyDesk(mats), -39.5, 0, 3.0);
  studyDesk.rotation.y = Math.PI / 2;
  const studyScreen = nH.addObj(buildManorFoldingScreen(mats), -36.9, 0, 5.2);
  studyScreen.rotation.y = 0.65;
  const studyCab = nH.addObj(buildAntiqueCabinet(mats), -42.1, 0, 0.8);
  studyCab.rotation.y = Math.PI / 2;
  const winStudy = nH.addDecor(buildManorLatticeWindow(mats, 2.4, 1.55), 'west', -42.84, 1.48, 3.4);
  winStudy.rotation.y = Math.PI / 2;

  nH.addObj(buildManorTeaTable(mats), -20.0, 0, 3.0);
  const parlorCab = nH.addObj(buildAntiqueCabinet(mats), -19.8, 0, 6.4);
  parlorCab.rotation.y = Math.PI;
  const winEast = nH.addDecor(buildManorLatticeWindow(mats, 2.4, 1.55), 'east', -17.16, 1.48, 3.2);
  winEast.rotation.y = -Math.PI / 2;

  nH.addDecor(buildAncestralShrineTable(mats, textures.manorCalligraphyMap), 'north', -29.1, 0, -6.36);
  const shrineScreenL = nH.addObj(buildManorFoldingScreen(mats), -33.2, 0, -4.0);
  shrineScreenL.rotation.y = 0.4;
  const shrineScreenR = nH.addObj(buildManorFoldingScreen(mats), -25.0, 0, -4.0);
  shrineScreenR.rotation.y = -0.4;
  const shrineTea = nH.addObj(buildManorTeaTable(mats), -29.1, 0, -2.1);
  shrineTea.scale.setScalar(0.85);

  nH.addDecor(buildCombinationLockPanel(mats), 'north', -39.1, 0, -6.82);
  const vaultCab1 = nH.addObj(buildAntiqueCabinet(mats), -42.1, 0, -4.4);
  vaultCab1.rotation.y = Math.PI / 2;
  const vaultCab2 = nH.addObj(buildAntiqueCabinet(mats), -36.1, 0, -4.4);
  vaultCab2.rotation.y = -Math.PI / 2;
  nH.addObj(buildClueStand(mats), -39.1, 0, -3.9);

  // Manor Exit Teleport Portal (World X = 9.26, Z = -9.6)
  const manorExitPortal = buildTeleportPortal(mats, {
    colorHex: 0xf59e0b,
    signTexture: textures.exitPortalSignMap,
    width: 1.9,
  });
  nH.addDecor(manorExitPortal.group, 'east', -17.24, 0, -4.6);
  manorExitPortal.group.rotation.y = -Math.PI / 2;
  seamMats.push(manorExitPortal.seamMat);

  for (const [lx, lz] of [
    [-31.2, 8.8],
    [-26.4, 8.8],
    [-31.2, 4.6],
    [-26.8, -5.2],
    [-31.4, -5.2],
    [-37.2, 9.2],
    [-20.4, 1.0],
  ]) {
    const lantern = buildOilCandleLantern(mats);
    nH.addObj(lantern.group, lx, 0, lz);
    candleFlames.push(lantern.flame);
  }

  const manorLightS = new THREE.PointLight(0xf59e0b, 16, 26, 1.4);
  nH.addObj(manorLightS, -30.0, 3.6, 8.8);
  const manorLightN = new THREE.PointLight(0xf59e0b, 15, 26, 1.4);
  nH.addObj(manorLightN, -31.0, 3.6, -2.4);
  candleLights.push(manorLightS, manorLightN);

  for (const [idx, [px, pz]] of [
    [-32.2, 11.8],
    [-27.5, 10.2],
    [-29.0, 4.4],
    [-29.1, -3.5],
  ].entries()) {
    nH.addPlume(px, 0.15, pz, 0xe8d9be, 0.32, idx + 11);
  }

  // ===========================================================================
  // WING 3: 地下實驗室 (9-ROOM BIO-LAB + ACTOR BACKSTAGE: X -13..13, Z -12..10)
  // Connected directly to Hub Portal 03 (X = 0.1, Z = 17.0) via Bent Airlock Corridor!
  // Shift from blueprint: dx = -37.0, dz = -5.0
  // ===========================================================================
  const labRoot = createVenueRoot();
  const lH = makeVenueHelpers(labRoot, -37.0, -5.0);

  const labFloorMat = new THREE.MeshStandardMaterial({
    map: textures.labFloorMap,
    roughness: 0.56,
    metalness: 0.22,
  });
  const labWallMat = new THREE.MeshStandardMaterial({
    map: textures.labWallMap,
    roughness: 0.48,
    metalness: 0.25,
  });
  localMaterials.push(labFloorMat, labWallMat);

  const labSlab = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.22, 22.6), mats.darkSteel);
  lH.addObj(labSlab, 37.0, -0.11, 4.0);
  labSlab.receiveShadow = true;

  const labFloor = new THREE.Mesh(new THREE.PlaneGeometry(26.0, 22.0), labFloorMat);
  labFloor.rotation.x = -Math.PI / 2;
  lH.addObj(labFloor, 37.0, 0.015, 4.0);
  labFloor.receiveShadow = true;

  // Bent Sightline-Blocking Steel Airlock Corridor flush with Hub Door 03 (X=0.1, Z=17.0) -> Lab Decon Entry (X=-2.9, Z=10.0)
  const labCorrSlabS = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.22, 3.2), mats.darkSteel);
  labCorrSlabS.position.set(-1.45, -0.11, 15.5);
  labRoot.root.add(labCorrSlabS);
  const labCorrSlabN = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 4.2), mats.darkSteel);
  labCorrSlabN.position.set(-2.9, -0.11, 12.0);
  labRoot.root.add(labCorrSlabN);

  const labCorrFloorS = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 3.0), labFloorMat);
  labCorrFloorS.rotation.x = -Math.PI / 2;
  labCorrFloorS.position.set(-1.45, 0.014, 15.5);
  labCorrFloorS.receiveShadow = true;
  labRoot.root.add(labCorrFloorS);

  const labCorrFloorN = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.0), labFloorMat);
  labCorrFloorN.rotation.x = -Math.PI / 2;
  labCorrFloorN.position.set(-2.9, 0.014, 12.0);
  labCorrFloorN.receiveShadow = true;
  labRoot.root.add(labCorrFloorN);

  lH.addRawWall(1.3, 15.5, 0.22, 3.0, 2.75, labWallMat, 'east');
  lH.addRawWall(-0.15, 14.0, 2.9, 0.22, 2.75, labWallMat); // Airlock sightline baffle facing Hub Door 03!
  lH.addRawWall(-4.2, 13.5, 0.22, 7.0, 2.75, labWallMat, 'west'); // Flush from Lab Z=10 to Hub Z=17!
  lH.addRawWall(-1.6, 12.0, 0.22, 4.0, 2.75, labWallMat, 'east');
  lH.addSeamArchAt(-2.9, 10.12, 0x38bdf8, mats.darkSteel);

  const labCorrLight = new THREE.PointLight(0x38bdf8, 5.5, 12, 1.5);
  labCorrLight.position.set(-1.6, 2.8, 14.2);
  labRoot.root.add(labCorrLight);

  // Outer perimeter walls (South wall split for bent airlock doorway at X = -4.2..-1.6, center -2.9)
  lH.addWall(37.0, -7.0, 26.22, 0.22, 2.75, labWallMat, 'north');
  lH.addRawWall(-8.6, 10.0, 8.8, 0.22, 2.75, labWallMat, 'south');
  lH.addRawWall(5.7, 10.0, 14.6, 0.22, 2.75, labWallMat, 'south');
  lH.addWall(24.0, 4.0, 0.22, 22.22, 2.75, labWallMat, 'west');
  lH.addWall(50.0, 4.0, 0.22, 22.22, 2.75, labWallMat, 'east');

  // Interior 9-Room Industrial Lab & Actor Backstage Floor Plan
  lH.addWall(30.2, 13.4, 0.2, 3.2, 2.65, labWallMat);
  lH.addWall(30.2, 8.8, 0.2, 2.4, 2.65, labWallMat);
  lH.addWall(30.2, 5.4, 0.2, 4.0, 2.65, labWallMat);
  lH.addWall(30.2, -0.4, 0.2, 3.8, 2.65, labWallMat);
  lH.addWall(30.2, -5.2, 0.2, 3.6, 2.65, labWallMat);

  lH.addWall(43.2, 12.0, 0.2, 6.0, 2.65, labWallMat);
  lH.addWall(43.2, 5.2, 0.2, 6.6, 2.65, labWallMat);
  lH.addWall(43.2, -5.6, 0.2, 2.8, 2.65, labWallMat);
  lH.addWall(43.2, -0.4, 0.2, 2.4, 2.65, labWallMat);
  const labSecretDoor = buildSecretWallDoor(labWallMat, wallCapMat, mats, 1.85);
  lH.addObj(labSecretDoor.group, 43.2, 0, -2.9);

  lH.addWall(27.1, 8.8, 6.2, 0.2, 2.65, labWallMat);
  lH.addWall(27.0, 11.8, 0.2, 3.8, 2.65, labWallMat);
  lH.addWall(31.8, 8.8, 3.2, 0.2, 2.65, labWallMat);
  lH.addWall(36.2, 8.8, 3.2, 0.2, 2.65, labWallMat);
  lH.addWall(37.8, 11.9, 0.2, 6.2, 2.65, labWallMat);
  lH.addWall(40.5, 11.6, 0.2, 3.6, 2.65, labWallMat);
  lH.addWall(39.4, 8.8, 3.2, 0.2, 2.65, labWallMat);

  lH.addWall(27.1, -0.6, 6.2, 0.2, 2.65, labWallMat);
  lH.addWall(33.0, 1.6, 5.6, 0.2, 2.65, labWallMat);
  lH.addWall(40.4, 1.6, 5.6, 0.2, 2.65, labWallMat);
  lH.addWall(46.6, 1.6, 6.8, 0.2, 2.65, labWallMat);

  // Wing Master Sign + Room Plaques
  const labSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.9),
    new THREE.MeshStandardMaterial({ map: textures.labWingSignMap, roughness: 0.5 }),
  );
  lH.addDecor(labSign, 'north', 36.7, 2.22, -6.86);

  lH.addRoomPlaque('#0c1824', '#5ca4d6', '隔離牢間', 'ISOLATION CELL', '#93c5fd', 27.1, 2.15, -6.86, 0, 'north', 1.65);
  lH.addRoomPlaque('#0c1824', '#ef4444', '零號樣本密室', 'SPECIMEN ZERO', '#fca5a5', 46.6, 2.15, -6.86, 0, 'north', 1.75);
  lH.addRoomPlaque('#0c1824', '#5ca4d6', '中央監控中樞', 'COMMAND HUB', '#93c5fd', 36.7, 2.12, 1.74, 0, undefined, 1.75);
  lH.addRoomPlaque('#0c1824', '#5ca4d6', '生化離心實驗室', 'BIO-ANALYSIS', '#93c5fd', 27.1, 2.12, -0.46, 0, undefined, 1.7);
  lH.addRoomPlaque('#0c1824', '#ef4444', '演員秘密後台動線', 'ACTOR BACKSTAGE', '#fca5a5', 46.6, 2.12, 1.74, 0, undefined, 1.8);

  // Lab Room Props (deconAirlock mounted on East partition so South doorway at X=-2.9 is wide open!)
  const deconAirlock = lH.addObj(buildAirlockDoor(mats, textures.hazardStripeMap), 37.55, 0, 12.0);
  deconAirlock.rotation.y = -Math.PI / 2;
  lH.addObj(buildCryoCanisterRack(mats), 31.8, 0, 12.4);
  lH.addObj(buildOxygenTank(mats), 36.4, 0, 12.2);

  lH.addObj(buildLabControlConsole(mats), 34.2, 0, 5.2);
  lH.addObj(buildLabControlConsole(mats), 39.4, 0, 5.2);
  for (const sx of [31.5, 32.8, 41.9]) {
    lH.addObj(buildLabServerRack(mats), sx, 0, 2.3);
  }

  const glove1 = lH.addObj(buildGloveboxChamber(mats), 25.2, 0, 6.2);
  glove1.rotation.y = Math.PI / 2;
  const glove2 = lH.addObj(buildGloveboxChamber(mats), 25.2, 0, 2.4);
  glove2.rotation.y = Math.PI / 2;
  const cent1 = lH.addObj(buildLabCentrifugeBench(mats), 28.0, 0, 5.4);
  cent1.rotation.y = -Math.PI / 2;
  const cent2 = lH.addObj(buildLabCentrifugeBench(mats), 28.0, 0, 1.4);
  cent2.rotation.y = -Math.PI / 2;
  lH.addObj(buildMedicineShelf(mats), 27.0, 0, 8.2);

  lH.addDecor(buildAirlockDoor(mats, textures.hazardStripeMap), 'north', 36.7, 0, -6.72);
  for (const [tx, tz] of [
    [32.2, -5.0],
    [32.2, -2.4],
    [32.2, 0.1],
    [41.2, -5.0],
    [41.2, -2.4],
    [41.2, 0.1],
  ]) {
    lH.addObj(buildContainmentTank(mats), tx, 0, tz);
  }
  lH.addObj(buildLabCentrifugeBench(mats), 36.7, 0, -2.6);

  lH.addObj(buildContainmentTank(mats), 26.4, 0, -4.6);
  lH.addObj(buildFilingCabinet(mats, 1), 28.8, 0, -5.8);
  const isoDoor = lH.addDecor(buildAirlockDoor(mats, textures.hazardStripeMap), 'west', 24.24, 0, -3.6);
  isoDoor.rotation.y = Math.PI / 2;
  isoDoor.scale.set(0.78, 0.92, 0.8);

  for (const az of [4.2, 7.6, 11.4]) {
    const actorDoor = lH.addObj(buildAirlockDoor(mats, textures.hazardStripeMap), 43.42, 0, az);
    actorDoor.rotation.y = Math.PI / 2;
    actorDoor.scale.set(0.68, 0.9, 0.72);
  }
  const backRack1 = lH.addObj(buildLabServerRack(mats), 48.8, 0, 5.2);
  backRack1.rotation.y = -Math.PI / 2;
  const backRack2 = lH.addObj(buildLabServerRack(mats), 48.8, 0, 9.2);
  backRack2.rotation.y = -Math.PI / 2;
  lH.addObj(buildWaitingBench(mats), 46.8, 0, 13.4);
  lH.addObj(buildMorgueBreakerCabinet(mats), 46.6, 0, 2.3);

  const zeroTank = lH.addObj(buildContainmentTank(mats), 46.8, 0, -3.4);
  zeroTank.scale.set(1.26, 1.12, 1.26);
  const zeroGlove = lH.addObj(buildGloveboxChamber(mats), 48.6, 0, -0.4);
  zeroGlove.rotation.y = -Math.PI / 2;
  lH.addObj(buildClueStand(mats), 45.2, 0, -5.6);

  // Lab Exit Teleport Portal mounted on always-visible East interior wall of Exit Vestibule (World X = 6.0, Z = 7.2)
  const labExitPortal = buildTeleportPortal(mats, {
    colorHex: 0x38bdf8,
    signTexture: textures.exitPortalSignMap,
    width: 1.9,
  });
  lH.addObj(labExitPortal.group, 43.0, 0, 12.2);
  labExitPortal.group.rotation.y = -Math.PI / 2;
  seamMats.push(labExitPortal.seamMat);

  // Clean wall-aligned overhead conduit cables along central Lab headers (zero diagonal room cutting!)
  labRoot.root.add(buildCatenaryCable([-6.5, 2.54, -3.35], [5.8, 2.54, -3.35], 0.24, mats.darkSteel, 0.018));
  labRoot.root.add(buildCatenaryCable([-6.5, 2.54, 3.85], [5.8, 2.54, 3.85], 0.24, mats.rustMetal, 0.016));

  for (const [bx, bz, side] of [
    [34.6, -6.72, 'north'],
    [38.8, -6.72, 'north'],
    [45.0, -6.72, 'north'],
    [48.2, -6.72, 'north'],
  ] as [number, number, CutawaySide][]) {
    const beacon = buildHazardBeaconUnit(mats);
    lH.addDecor(beacon.group, side, bx, 2.38, bz);
    beaconMats.push(beacon.beaconMat);
  }

  const labLightN = new THREE.PointLight(0x60a5fa, 15, 28, 1.4);
  lH.addObj(labLightN, 36.7, 3.6, -2.4);
  const labLightS = new THREE.PointLight(0x38bdf8, 14, 26, 1.45);
  lH.addObj(labLightS, 37.5, 3.6, 7.6);

  for (const [idx, [px, pz]] of [
    [36.7, -4.8],
    [34.0, -1.2],
    [39.5, -1.2],
    [34.2, 11.4],
    [46.6, -2.0],
    [46.2, 8.2],
  ].entries()) {
    lH.addPlume(px, 0.16, pz, 0xe8f4ff, 0.46, idx + 21);
  }

  return {
    venues: {
      morgue: { ...morgueRoot, exitPortal: morgueExitPortal },
      manor: { ...manorRoot, exitPortal: manorExitPortal },
      lab: { ...labRoot, exitPortal: labExitPortal },
    },
    seamMats,
    beaconMats,
    candleLights,
    candleFlames,
    steamPlumes,
    dispose: () => {
      plumeGeo.dispose();
      for (const t of localTextures) t.dispose();
      for (const m of localMaterials) m.dispose();
    },
  };
}
