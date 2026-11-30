import * as THREE from 'three';

export interface SharedMaterials {
  rustMetal: THREE.MeshStandardMaterial;
  chromeMetal: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  agedWood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  mattressWhite: THREE.MeshStandardMaterial;
  hospitalBlanket: THREE.MeshStandardMaterial;
  curtainFabric: THREE.MeshStandardMaterial;
  linenCloth: THREE.MeshStandardMaterial;
  oxygenGreen: THREE.MeshStandardMaterial;
  amberGlass: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshStandardMaterial;
  paperSheet: THREE.MeshStandardMaterial;
  lampShadeWarm: THREE.MeshStandardMaterial;
  warmEmissive: THREE.MeshStandardMaterial;
  coldFluorescent: THREE.MeshStandardMaterial;
  redEmissive: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createSharedMaterials(contactShadowMap: THREE.CanvasTexture): SharedMaterials {
  const mats: SharedMaterials = {
    rustMetal: new THREE.MeshStandardMaterial({ color: 0x625044, roughness: 0.78, metalness: 0.52 }),
    chromeMetal: new THREE.MeshStandardMaterial({ color: 0xbac4c1, roughness: 0.22, metalness: 0.88 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x35403d, roughness: 0.48, metalness: 0.65 }),
    agedWood: new THREE.MeshStandardMaterial({ color: 0x6a5039, roughness: 0.76, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x423124, roughness: 0.68, metalness: 0.08 }),
    mattressWhite: new THREE.MeshStandardMaterial({ color: 0xc2c7bf, roughness: 0.88, metalness: 0.0 }),
    hospitalBlanket: new THREE.MeshStandardMaterial({ color: 0x5c756c, roughness: 0.92, metalness: 0.0 }),
    curtainFabric: new THREE.MeshStandardMaterial({
      color: 0x8ea398,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    linenCloth: new THREE.MeshStandardMaterial({ color: 0xafb8b0, roughness: 0.92, metalness: 0.0 }),
    oxygenGreen: new THREE.MeshStandardMaterial({ color: 0x2c6e55, roughness: 0.32, metalness: 0.62 }),
    amberGlass: new THREE.MeshStandardMaterial({
      color: 0x8f5522,
      roughness: 0.16,
      metalness: 0.12,
      transparent: true,
      opacity: 0.82,
    }),
    clearGlass: new THREE.MeshStandardMaterial({
      color: 0xaad4cc,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    paperSheet: new THREE.MeshStandardMaterial({ color: 0xd6d2c2, roughness: 0.9, metalness: 0.0 }),
    lampShadeWarm: new THREE.MeshStandardMaterial({ color: 0x265944, roughness: 0.35, metalness: 0.15 }),
    warmEmissive: new THREE.MeshStandardMaterial({
      color: 0xffd28a,
      emissive: 0xffb347,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
    coldFluorescent: new THREE.MeshStandardMaterial({
      color: 0xd9fff0,
      emissive: 0x8af0cc,
      emissiveIntensity: 1.6,
      roughness: 0.15,
    }),
    redEmissive: new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      emissive: 0xef4444,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
    skinTone: new THREE.MeshStandardMaterial({ color: 0xd8b49c, roughness: 0.72, metalness: 0.0 }),
    contactShadow: new THREE.MeshBasicMaterial({
      map: contactShadowMap,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
    dispose: () => {
      Object.values(mats).forEach((m) => {
        if (m && typeof m === 'object' && 'dispose' in m) {
          (m as THREE.Material).dispose();
        }
      });
    },
  };
  return mats;
}

function addShadowDisc(parent: THREE.Group, mat: THREE.MeshBasicMaterial, radius: number): void {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 18), mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.015;
  parent.add(disc);
}

/** Composite 9-part vintage hospital bed grounded at bottom-center (y = 0) */
export function buildHospitalBed(mats: SharedMaterials, hasCurtain = true): THREE.Group {
  const g = new THREE.Group();

  // Four tubular legs + casters
  const legGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.52, 8);
  const legOffsets: [number, number][] = [
    [-0.44, -0.92],
    [0.44, -0.92],
    [-0.44, 0.92],
    [0.44, 0.92],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, mats.chromeMetal);
    leg.position.set(lx, 0.26, lz);
    leg.castShadow = true;
    g.add(leg);
  }

  // Metal spring deck frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 1.98), mats.darkSteel);
  frame.position.set(0, 0.54, 0);
  frame.castShadow = true;
  frame.receiveShadow = true;
  g.add(frame);

  // Headboard & footboard tubular rails
  const headBar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.05), mats.chromeMetal);
  headBar.position.set(0, 0.82, -0.96);
  g.add(headBar);

  const footBar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.38, 0.05), mats.chromeMetal);
  footBar.position.set(0, 0.72, 0.96);
  g.add(footBar);

  // Side safety rails
  const railGeo = new THREE.BoxGeometry(0.04, 0.22, 1.25);
  const railL = new THREE.Mesh(railGeo, mats.rustMetal);
  railL.position.set(-0.49, 0.74, -0.1);
  g.add(railL);
  const railR = new THREE.Mesh(railGeo, mats.rustMetal);
  railR.position.set(0.49, 0.74, -0.1);
  g.add(railR);

  // Mattress
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 1.88), mats.mattressWhite);
  mattress.position.set(0, 0.66, 0);
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  g.add(mattress);

  // Wrinkled hospital blanket
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.09, 1.15), mats.hospitalBlanket);
  blanket.position.set(0.01, 0.75, 0.28);
  blanket.rotation.y = 0.04;
  g.add(blanket);

  // Pillow
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.34), mats.mattressWhite);
  pillow.position.set(0, 0.79, -0.66);
  pillow.rotation.z = 0.05;
  g.add(pillow);

  // Hanging semi-open privacy curtain on U-track
  if (hasCurtain) {
    const track = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.1, 8), mats.chromeMetal);
    track.rotation.x = Math.PI / 2;
    track.position.set(0.68, 2.25, 0);
    g.add(track);

    const curtainGeo = new THREE.PlaneGeometry(1.15, 1.85, 6, 1);
    const pos = curtainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      pos.setZ(i, Math.sin(px * 9) * 0.055);
    }
    curtainGeo.computeVertexNormals();
    const curtain = new THREE.Mesh(curtainGeo, mats.curtainFabric);
    curtain.rotation.y = Math.PI / 2;
    curtain.position.set(0.68, 1.3, -0.35);
    g.add(curtain);
  }

  addShadowDisc(g, mats.contactShadow, 1.15);
  return g;
}

/** Composite 8-part animated sliding wheelchair */
export function buildWheelchair(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();

  // Rear spoked wheels (left & right)
  const wheelGeo = new THREE.TorusGeometry(0.32, 0.025, 8, 20);
  const hubGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10);
  for (const side of [-0.32, 0.32]) {
    const wheel = new THREE.Mesh(wheelGeo, mats.darkSteel);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(side, 0.34, -0.08);
    wheel.castShadow = true;
    g.add(wheel);

    const hub = new THREE.Mesh(hubGeo, mats.chromeMetal);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(side, 0.34, -0.08);
    g.add(hub);
  }

  // Front caster wheels
  const casterGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 12);
  for (const side of [-0.26, 0.26]) {
    const caster = new THREE.Mesh(casterGeo, mats.darkSteel);
    caster.rotation.z = Math.PI / 2;
    caster.position.set(side, 0.1, 0.32);
    g.add(caster);
  }

  // Tubular metal frame
  const seatFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.5), mats.chromeMetal);
  seatFrame.position.set(0, 0.48, 0.02);
  g.add(seatFrame);

  // Canvas seat & backrest
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.46), mats.agedWood);
  seat.position.set(0, 0.52, 0.02);
  g.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.52, 0.05), mats.agedWood);
  backrest.position.set(0, 0.78, -0.2);
  g.add(backrest);

  // Push handles & armrests
  for (const side of [-0.27, 0.27]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.42), mats.rustMetal);
    arm.position.set(side, 0.68, 0.02);
    g.add(arm);
    const pushPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), mats.chromeMetal);
    pushPost.position.set(side, 0.82, -0.22);
    g.add(pushPost);
  }

  // Footrest plate
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.16), mats.darkSteel);
  foot.position.set(0, 0.18, 0.38);
  g.add(foot);

  addShadowDisc(g, mats.contactShadow, 0.58);
  return g;
}

/** Composite 6-part bedside cabinet with water pitcher, cup & scattered chart */
export function buildBedsideCabinet(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.44), mats.darkSteel);
  body.position.set(0, 0.38, 0);
  body.castShadow = true;
  g.add(body);

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.48), mats.chromeMetal);
  top.position.set(0, 0.75, 0);
  g.add(top);

  // Drawer handle
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), mats.rustMetal);
  handle.position.set(0, 0.58, 0.23);
  g.add(handle);

  // Water pitcher (Lathe-like cylinder) + cup
  const pitcher = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.18, 10), mats.chromeMetal);
  pitcher.position.set(-0.11, 0.86, -0.04);
  g.add(pitcher);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.09, 10), mats.mattressWhite);
  cup.position.set(0.08, 0.81, 0.05);
  g.add(cup);

  // Medical chart on top
  const chart = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 0.28), mats.paperSheet);
  chart.position.set(0.04, 0.78, -0.08);
  chart.rotation.y = 0.25;
  g.add(chart);

  return g;
}

/** Composite 7-part ICU vital-signs monitor on rolling stand */
export function buildIcuMonitor(
  mats: SharedMaterials,
  ecgTexture: THREE.CanvasTexture,
): { group: THREE.Group; screenMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();

  // Base tripod & vertical pole
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.06, 10), mats.darkSteel);
  base.position.set(0, 0.04, 0);
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.15, 10), mats.chromeMetal);
  pole.position.set(0, 0.62, 0);
  g.add(pole);

  // Monitor housing
  const casing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.32), mats.darkSteel);
  casing.position.set(0, 1.24, 0);
  casing.castShadow = true;
  g.add(casing);

  // Live ECG screen
  const screenMat = new THREE.MeshStandardMaterial({
    map: ecgTexture,
    emissive: 0xffffff,
    emissiveMap: ecgTexture,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), screenMat);
  screen.position.set(0, 1.26, 0.165);
  g.add(screen);

  // Control dials row
  for (let i = 0; i < 3; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8), mats.chromeMetal);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(-0.12 + i * 0.12, 1.1, 0.165);
    g.add(knob);
  }

  return { group: g, screenMat };
}

/** Composite 5-part Oxygen Tank with pressure gauge */
export function buildOxygenTank(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.08, 14), mats.oxygenGreen);
  body.position.set(0, 0.54, 0);
  body.castShadow = true;
  g.add(body);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.oxygenGreen);
  dome.position.set(0, 1.08, 0);
  g.add(dome);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.14, 10), mats.chromeMetal);
  neck.position.set(0, 1.24, 0);
  g.add(neck);

  const valve = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12), mats.rustMetal);
  valve.rotation.x = Math.PI / 2;
  valve.position.set(0, 1.32, 0);
  g.add(valve);

  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10), mats.paperSheet);
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0.08, 1.24, 0.04);
  g.add(gauge);

  return g;
}

/** Composite 5-part IV Drip Stand with saline bag */
export function buildIvStand(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 10), mats.chromeMetal);
  base.position.set(0, 0.03, 0);
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.82, 8), mats.chromeMetal);
  pole.position.set(0, 0.94, 0);
  g.add(pole);

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.022), mats.chromeMetal);
  crossbar.position.set(0, 1.82, 0);
  g.add(crossbar);

  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.04), mats.clearGlass);
  bag.position.set(0.12, 1.66, 0);
  g.add(bag);

  return g;
}

/** Composite 9-part Reception Desk with glass teller partition, ledger, warm lamp & rotary phone */
export function buildReceptionDesk(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();

  // Main wooden L-counter
  const frontCounter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 0.72), mats.agedWood);
  frontCounter.position.set(0, 0.525, 0);
  frontCounter.castShadow = true;
  frontCounter.receiveShadow = true;
  g.add(frontCounter);

  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.06, 0.84), mats.darkWood);
  counterTop.position.set(0, 1.07, 0);
  g.add(counterTop);

  // Glass partition frame + teller window
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), mats.darkWood);
  leftPost.position.set(-1.32, 1.5, 0.22);
  g.add(leftPost);
  const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), mats.darkWood);
  rightPost.position.set(1.32, 1.5, 0.22);
  g.add(rightPost);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.08, 0.08), mats.darkWood);
  topBeam.position.set(0, 1.9, 0.22);
  g.add(topBeam);

  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.76, 0.03), mats.clearGlass);
  glassPane.position.set(0, 1.48, 0.22);
  glassPane.renderOrder = 3;
  g.add(glassPane);

  // Open registration ledger + pen
  const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.32), mats.paperSheet);
  ledger.position.set(-0.35, 1.12, 0.08);
  ledger.rotation.y = -0.1;
  g.add(ledger);

  // Vintage desk lamp (warm glow)
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 12), mats.rustMetal);
  lampBase.position.set(0.86, 1.12, -0.08);
  g.add(lampBase);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8), mats.chromeMetal);
  lampStem.position.set(0.86, 1.29, -0.08);
  g.add(lampStem);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 12), mats.lampShadeWarm);
  lampShade.position.set(0.86, 1.46, -0.08);
  g.add(lampShade);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.warmEmissive);
  lampBulb.position.set(0.86, 1.39, -0.08);
  g.add(lampBulb);

  // Old rotary phone
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.2), mats.darkSteel);
  phoneBody.position.set(-0.98, 1.15, -0.1);
  g.add(phoneBody);

  return g;
}

/** Composite 5-part Waiting Room Bench Row */
export function buildWaitingBench(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.48), mats.agedWood);
  seat.position.set(0, 0.44, 0);
  seat.castShadow = true;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.38, 0.06), mats.agedWood);
  back.position.set(0, 0.68, -0.22);
  g.add(back);

  for (const lx of [-0.9, 0, 0.9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.44), mats.darkSteel);
    leg.position.set(lx, 0.22, 0);
    g.add(leg);
  }
  return g;
}

/** Composite 7-part Iron Medicine Shelf for Pharmacy */
export function buildMedicineShelf(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  // 4 corner uprights
  const postGeo = new THREE.BoxGeometry(0.05, 2.05, 0.05);
  for (const px of [-0.95, 0.95]) {
    for (const pz of [-0.22, 0.22]) {
      const post = new THREE.Mesh(postGeo, mats.rustMetal);
      post.position.set(px, 1.025, pz);
      g.add(post);
    }
  }
  // 5 horizontal shelves
  const shelfGeo = new THREE.BoxGeometry(1.94, 0.035, 0.46);
  for (let i = 0; i < 5; i++) {
    const shelf = new THREE.Mesh(shelfGeo, mats.darkSteel);
    shelf.position.set(0, 0.22 + i * 0.43, 0);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    g.add(shelf);
  }
  return g;
}

/** Composite 8-part Pharmacy Prescription Counter with brass scale, sorting tray & animated sliding vial */
export function buildPharmacyCounter(mats: SharedMaterials): {
  group: THREE.Group;
  slidingVial: THREE.Mesh;
  ajarDrawer: THREE.Mesh;
} {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 0.76), mats.agedWood);
  base.position.set(0, 0.46, 0);
  base.castShadow = true;
  g.add(base);

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, 0.82), mats.chromeMetal);
  top.position.set(0, 0.945, 0);
  g.add(top);

  // Slightly ajar prescription drawer (animated subtly)
  const ajarDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.48), mats.darkWood);
  ajarDrawer.position.set(-0.55, 0.72, 0.22);
  g.add(ajarDrawer);

  // Sorting tray for 2-stage puzzle
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.38), mats.chromeMetal);
  tray.position.set(0.15, 0.99, 0.02);
  g.add(tray);

  // Brass balance scale (base + pillar + beam)
  const scaleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 10), mats.rustMetal);
  scaleBase.position.set(-0.68, 0.99, -0.08);
  g.add(scaleBase);
  const scaleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), mats.rustMetal);
  scaleStem.position.set(-0.68, 1.14, -0.08);
  g.add(scaleStem);
  const scaleBeam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.02), mats.rustMetal);
  scaleBeam.position.set(-0.68, 1.26, -0.08);
  g.add(scaleBeam);

  // Mortar & pestle
  const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.09, 10), mats.mattressWhite);
  mortar.position.set(0.75, 1.01, -0.12);
  g.add(mortar);

  // Low-intensity animated sliding amber vial
  const slidingVial = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 10), mats.amberGlass);
  slidingVial.position.set(0.55, 1.035, 0.14);
  g.add(slidingVial);

  return { group: g, slidingVial, ajarDrawer };
}

/** Composite 6-part Linen Cart packed with folded hospital sheets */
export function buildLinenCart(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.62), mats.rustMetal);
  base.position.set(0, 0.18, 0);
  g.add(base);

  // 4 caster wheels
  const wheelGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10);
  for (const [wx, wz] of [
    [-0.46, -0.24],
    [0.46, -0.24],
    [-0.46, 0.24],
    [0.46, 0.24],
  ]) {
    const w = new THREE.Mesh(wheelGeo, mats.darkSteel);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.07, wz);
    g.add(w);
  }

  // Metal cage uprights
  for (const cx of [-0.54, 0.54]) {
    const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, 0.58), mats.chromeMetal);
    sideFrame.position.set(cx, 0.78, 0);
    g.add(sideFrame);
  }

  // Stacked linen bales (varied rotation/height)
  for (let i = 0; i < 4; i++) {
    const bale = new THREE.Mesh(
      new THREE.BoxGeometry(0.96 - (i % 2) * 0.08, 0.22, 0.52),
      i % 2 === 0 ? mats.linenCloth : mats.hospitalBlanket,
    );
    bale.position.set(0, 0.34 + i * 0.23, 0);
    bale.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.06;
    bale.castShadow = true;
    g.add(bale);
  }

  return g;
}

/** Mechanical pop-up scare rig hidden behind cloth bales in the Linen Room */
export function buildMechanicalPopupRig(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  // Pneumatic piston rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.1, 8), mats.chromeMetal);
  rod.position.set(0, 0.55, 0);
  g.add(rod);

  // Draped mannequin torso + tattered hospital gown silhouette
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.72, 10), mats.linenCloth);
  torso.position.set(0, 1.15, 0);
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mats.mattressWhite);
  head.position.set(0, 1.62, 0);
  g.add(head);

  // Outstretched mechanical arms
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.55, 8), mats.rustMetal);
    arm.rotation.z = s * 1.15;
    arm.position.set(s * 0.32, 1.32, 0.14);
    g.add(arm);
  }

  // Glowing mechanical eye LEDs
  for (const ex of [-0.05, 0.05]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), mats.redEmissive);
    eye.position.set(ex, 1.64, 0.125);
    g.add(eye);
  }

  return g;
}

/** Composite 6-part Steel Filing Cabinet for Accident Archive Room */
export function buildFilingCabinet(mats: SharedMaterials, openDrawerIdx = -1): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.65, 0.64), mats.darkSteel);
  body.position.set(0, 0.825, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  for (let i = 0; i < 4; i++) {
    const isOpen = i === openDrawerIdx;
    const zOff = isOpen ? 0.24 : 0.02;
    const drawerFront = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.05), mats.rustMetal);
    drawerFront.position.set(0, 0.24 + i * 0.39, 0.31 + zOff);
    g.add(drawerFront);

    const label = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.02), mats.paperSheet);
    label.position.set(0, 0.31 + i * 0.39, 0.34 + zOff);
    g.add(label);

    if (isOpen) {
      const files = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.32), mats.paperSheet);
      files.position.set(0, 0.26 + i * 0.39, 0.36);
      g.add(files);
    }
  }
  return g;
}

/** Composite 10-part Archive Executive Desk with spinning Reel-to-Reel Tape Recorder & Warm Banker Lamp */
export function buildArchiveDeskWithRecorder(mats: SharedMaterials): {
  group: THREE.Group;
  reelLeft: THREE.Mesh;
  reelRight: THREE.Mesh;
  lampBulb: THREE.Mesh;
} {
  const g = new THREE.Group();

  // Desk top & twin pedestals
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.92), mats.darkWood);
  top.position.set(0, 0.78, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  for (const px of [-0.66, 0.66]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.75, 0.82), mats.agedWood);
    ped.position.set(px, 0.375, 0);
    ped.castShadow = true;
    g.add(ped);
  }

  // Reel-to-Reel Vintage Tape Recorder
  const recorderBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.38), mats.darkSteel);
  recorderBox.position.set(-0.08, 0.885, 0.04);
  g.add(recorderBox);

  const reelGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.03, 16);
  const reelLeft = new THREE.Mesh(reelGeo, mats.chromeMetal);
  reelLeft.position.set(-0.22, 0.97, -0.02);
  g.add(reelLeft);

  const reelRight = new THREE.Mesh(reelGeo, mats.chromeMetal);
  reelRight.position.set(0.06, 0.97, -0.02);
  g.add(reelRight);

  // Stacked case dossiers
  const dossier = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.24), mats.paperSheet);
  dossier.position.set(-0.62, 0.855, 0.14);
  dossier.rotation.y = 0.18;
  g.add(dossier);

  // Warm Banker's Desk Lamp (signature warm contrast in Archive Room)
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 12), mats.rustMetal);
  lampBase.position.set(0.58, 0.835, -0.18);
  g.add(lampBase);
  const lampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 8), mats.rustMetal);
  lampNeck.position.set(0.58, 1.0, -0.18);
  g.add(lampNeck);
  const lampShade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.14), mats.lampShadeWarm);
  lampShade.position.set(0.54, 1.16, -0.14);
  lampShade.rotation.z = 0.22;
  g.add(lampShade);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.warmEmissive);
  lampBulb.position.set(0.54, 1.1, -0.14);
  g.add(lampBulb);

  return { group: g, reelLeft, reelRight, lampBulb };
}

/** Composite 6-part leafless courtyard tree seen through corridor end window */
export function buildDeadCourtyardTree(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 2.8, 8), mats.darkWood);
  trunk.position.set(0, 1.4, 0);
  trunk.rotation.z = 0.06;
  g.add(trunk);

  const branches: [number, number, number, number, number][] = [
    [0.35, 2.5, 0.1, -0.65, 1.5],
    [-0.4, 2.3, -0.15, 0.72, 1.35],
    [0.15, 2.9, -0.35, -0.32, 1.2],
    [-0.2, 3.0, 0.35, 0.45, 1.1],
  ];
  for (const [bx, by, bz, rz, len] of branches) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, len, 6), mats.darkWood);
    b.position.set(bx, by, bz);
    b.rotation.z = rz;
    b.rotation.x = bz * 0.6;
    g.add(b);
  }
  return g;
}

/** Articulated 7-part Guest Actor with visitor pass, flashlight, walking legs & contact shadow */
export interface GuestRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  flashCone: THREE.Mesh;
  cameraFlash: THREE.Mesh;
  dispose: () => void;
}

export function buildGuestActor(
  shirtColor: number,
  pantsColor: number,
  hairColor: number,
  hasFlashlight: boolean,
  mats: SharedMaterials,
): GuestRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.82, metalness: 0.02 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.86, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.9, metalness: 0.0 });

  const legGeo = new THREE.CapsuleGeometry(0.068, 0.42, 4, 8);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.095, 0.32, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.095, 0.32, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.22), shirtMat);
  torso.position.set(0, 0.84, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Visitor pass badge hung on chest
  const pass = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.02), mats.paperSheet);
  pass.position.set(0.07, 0.9, 0.115);
  bodyGroup.add(pass);

  const armGeo = new THREE.CapsuleGeometry(0.052, 0.36, 4, 8);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.24, 0.82, 0);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.24, 0.82, 0.04);
  bodyGroup.add(rightArm);

  // Head + Hair cap
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), mats.skinTone);
  head.position.set(0, 1.26, 0);
  head.castShadow = true;
  bodyGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hair.position.set(0, 1.275, -0.01);
  bodyGroup.add(hair);

  // Subtle volumetric flashlight cone
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xdff7ec,
    transparent: true,
    opacity: hasFlashlight ? 0.11 : 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const flashCone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.3, 12, 1, true), coneMat);
  flashCone.rotation.x = -Math.PI / 2;
  flashCone.position.set(0.22, 0.82, 1.3);
  bodyGroup.add(flashCone);

  // Camera photo flash burst sphere
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const cameraFlash = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), flashMat);
  cameraFlash.position.set(0, 1.05, 0.35);
  bodyGroup.add(cameraFlash);

  addShadowDisc(root, mats.contactShadow, 0.36);

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    flashCone,
    cameraFlash,
    dispose: () => {
      shirtMat.dispose();
      pantsMat.dispose();
      hairMat.dispose();
      coneMat.dispose();
      flashMat.dispose();
      legGeo.dispose();
      armGeo.dispose();
    },
  };
}

/**
 * Subtle chromatic-dispersion spatial-folding seam shader (iridescent edge refraction,
 * grounded in gritty architectural horror rather than neon sci-fi).
 */
export function createSpatialSeamMaterial(accentHex: number): THREE.ShaderMaterial {
  const accent = new THREE.Color(accentHex);
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAccent: { value: accent },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uAccent;
      varying vec2 vUv;
      void main() {
        float wave = sin(vUv.y * 14.0 - uTime * 1.8 + vUv.x * 6.0) * 0.5 + 0.5;
        float disp = sin(vUv.y * 22.0 + uTime * 1.1) * 0.14;
        // Faint prismatic chromatic dispersion blended with theme hue
        vec3 chroma = vec3(
          uAccent.r + disp * 0.45,
          uAccent.g + sin(uTime * 0.9 + vUv.y * 8.0) * 0.1,
          uAccent.b - disp * 0.45 + 0.08
        );
        float edgeMask = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
        float alpha = (0.34 + wave * 0.22) * (0.65 + 0.35 * edgeMask);
        gl_FragColor = vec4(clamp(chroma, 0.0, 1.0), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export interface SpatialPortalOptions {
  accentHex: number;
  signTexture: THREE.CanvasTexture;
  locked: boolean;
  secondaryAccentHex?: number;
}

/**
 * Composite 11-part Spatial-Folding Theme Entrance Portal Door:
 * Heavy weathered architectural doorframe + subtly bent spatial-folding wall ribs +
 * iridescent chromatic dispersion seam + header sign + side bin/rack + optional locked barricade.
 */
export function buildSpatialFoldPortal(
  mats: SharedMaterials,
  opts: SpatialPortalOptions,
): { group: THREE.Group; seamMat: THREE.ShaderMaterial } {
  const g = new THREE.Group();
  const seamMat = createSpatialSeamMaterial(opts.accentHex);

  // Heavy steel-and-timber door jambs & lintel
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.55, 0.36), mats.darkSteel);
  jambL.position.set(-1.12, 1.275, 0);
  jambL.castShadow = true;
  g.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.55, 0.36), mats.darkSteel);
  jambR.position.set(1.12, 1.275, 0);
  jambR.castShadow = true;
  g.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.28, 0.4), mats.darkSteel);
  lintel.position.set(0, 2.55, 0);
  lintel.castShadow = true;
  g.add(lintel);

  // Subtly bent wall-fold architectural ribs flanking doorframe (visual language of Spatial Folding)
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.32, 0.05, 0.16),
      new THREE.Vector3(side * 1.24, 0.9, 0.22),
      new THREE.Vector3(side * 1.38, 1.85, 0.18),
      new THREE.Vector3(side * 1.26, 2.68, 0.16),
    ]);
    const ribGeo = new THREE.TubeGeometry(curve, 14, 0.035, 6, false);
    const rib = new THREE.Mesh(ribGeo, mats.rustMetal);
    g.add(rib);
  }

  // Iridescent chromatic dispersion edge strips along interior jambs & top
  const seamStripSideGeo = new THREE.PlaneGeometry(0.11, 2.42);
  const seamL = new THREE.Mesh(seamStripSideGeo, seamMat);
  seamL.position.set(-0.98, 1.22, 0.185);
  seamL.renderOrder = 4;
  g.add(seamL);

  const seamR = new THREE.Mesh(seamStripSideGeo, seamMat);
  seamR.position.set(0.98, 1.22, 0.185);
  seamR.renderOrder = 4;
  g.add(seamR);

  const seamTop = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.1), seamMat);
  seamTop.position.set(0, 2.38, 0.185);
  seamTop.renderOrder = 4;
  g.add(seamTop);

  // Subtle accent rim LED strip on lintel (cold green / warm amber / cold cyan-red)
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentHex,
    emissive: opts.accentHex,
    emissiveIntensity: opts.locked ? 0.55 : 1.35,
    roughness: 0.3,
  });
  const rimBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.045, 0.045), accentMat);
  rimBar.position.set(0, 2.46, 0.22);
  g.add(rimBar);

  if (opts.secondaryAccentHex) {
    const secMat = new THREE.MeshStandardMaterial({
      color: opts.secondaryAccentHex,
      emissive: opts.secondaryAccentHex,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 10), secMat);
    beacon.position.set(1.12, 2.75, 0.16);
    g.add(beacon);
  }

  // Header sign plaque
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.95, 0.72),
    new THREE.MeshStandardMaterial({ map: opts.signTexture, roughness: 0.55, metalness: 0.06 }),
  );
  signMesh.position.set(0, 2.98, 0.22);
  g.add(signMesh);

  if (opts.locked) {
    // Sealed dark industrial door leaf
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.4, 0.1), mats.darkWood);
    doorLeaf.position.set(0, 1.2, -0.02);
    g.add(doorLeaf);

    // Door handle
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.08), mats.rustMetal);
    handle.position.set(0.75, 1.12, 0.06);
    g.add(handle);

    // Diagonal wooden barricade planks
    const plank1 = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.18, 0.06), mats.agedWood);
    plank1.position.set(0, 1.48, 0.16);
    plank1.rotation.z = 0.14;
    g.add(plank1);

    const plank2 = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.18, 0.06), mats.agedWood);
    plank2.position.set(0, 0.92, 0.17);
    plank2.rotation.z = -0.11;
    g.add(plank2);

    // Front steel barricade stanchion
    const barPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8), mats.rustMetal);
    barPostL.position.set(-0.9, 0.425, 0.62);
    g.add(barPostL);
    const barPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8), mats.rustMetal);
    barPostR.position.set(0.9, 0.425, 0.62);
    g.add(barPostR);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.11, 0.04), mats.rustMetal);
    rail.position.set(0, 0.72, 0.62);
    g.add(rail);
  } else {
    // Open heavy door swung slightly inward on left hinge
    const openLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.38, 0.08), mats.darkSteel);
    openLeaf.position.set(-1.02, 1.19, -0.45);
    openLeaf.rotation.y = Math.PI / 2.25;
    g.add(openLeaf);
  }

  // Door-side metal waste bin (rich peripheral clutter)
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.46, 10), mats.darkSteel);
  bin.position.set(1.52, 0.23, 0.34);
  g.add(bin);

  return { group: g, seamMat };
}

/** Composite 4-part vintage industrial hanging lamp for the Central Hub Lobby */
export function buildHubPendantLamp(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 6), mats.darkSteel);
  cord.position.set(0, 0.375, 0);
  g.add(cord);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 14, 1, true), mats.rustMetal);
  shade.position.set(0, -0.02, 0);
  g.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mats.warmEmissive);
  bulb.position.set(0, -0.09, 0);
  g.add(bulb);

  return g;
}

/** Composite narrow corridor utility shelf with specimen jars, call-box & folders */
export function buildCorridorSpecimenShelf(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.34), mats.rustMetal);
  frame.position.set(0, 0.675, 0);
  frame.castShadow = true;
  g.add(frame);

  const jarMat = new THREE.MeshStandardMaterial({
    color: 0x62b895,
    emissive: 0x1e5c45,
    emissiveIntensity: 0.45,
    roughness: 0.22,
  });

  for (let i = 0; i < 3; i++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 10), jarMat);
    jar.position.set(-0.28 + i * 0.28, 1.48, 0);
    g.add(jar);
  }

  // Wall chart clipboard + call button panel beside shelf
  const callBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.05), mats.chromeMetal);
  callBox.position.set(0.62, 1.32, -0.14);
  g.add(callBox);
  const callLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), mats.redEmissive);
  callLed.position.set(0.62, 1.38, -0.11);
  g.add(callLed);

  return g;
}

