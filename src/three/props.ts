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

function addShadowDisc(
  parent: THREE.Group,
  mat: THREE.MeshBasicMaterial,
  radius: number,
  geo?: THREE.CircleGeometry,
): THREE.CircleGeometry {
  const discGeo = geo ?? new THREE.CircleGeometry(radius, 18);
  const disc = new THREE.Mesh(discGeo, mat);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.015;
  parent.add(disc);
  return discGeo;
}

/** Composite 9-part vintage hospital bed grounded at bottom-center (y = 0) */
export function buildHospitalBed(mats: SharedMaterials, hasCurtain = true): THREE.Group {
  const g = new THREE.Group();

  // Four tubular legs + rolling rubber casters
  const legGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.48, 8);
  const casterGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.028, 10);
  const legOffsets: [number, number][] = [
    [-0.44, -0.92],
    [0.44, -0.92],
    [-0.44, 0.92],
    [0.44, 0.92],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, mats.chromeMetal);
    leg.position.set(lx, 0.28, lz);
    leg.castShadow = true;
    g.add(leg);
    const caster = new THREE.Mesh(casterGeo, mats.darkSteel);
    caster.rotation.z = Math.PI / 2;
    caster.position.set(lx, 0.036, lz);
    g.add(caster);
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

  // v16.2: Headboard tubular vertical balusters & footboard patient chart clipboard
  const balusterGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.46, 6);
  for (const bx of [-0.32, -0.11, 0.11, 0.32]) {
    const b = new THREE.Mesh(balusterGeo, mats.chromeMetal);
    b.position.set(bx, 0.82, -0.96);
    g.add(b);
  }
  const chartBoard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.31, 0.02), mats.agedWood);
  chartBoard.position.set(0.18, 0.72, 1.0);
  g.add(chartBoard);
  const chartPaper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.012), mats.paperSheet);
  chartPaper.position.set(0.18, 0.72, 1.015);
  g.add(chartPaper);
  const chartClip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.024), mats.chromeMetal);
  chartClip.position.set(0.18, 0.86, 1.018);
  g.add(chartClip);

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

  // v16.2: Radial wire spokes on rear wheels, rubber push handgrips & folding X-brace
  const spokeGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.6, 5);
  for (const side of [-0.32, 0.32]) {
    for (let k = 0; k < 4; k++) {
      const spoke = new THREE.Mesh(spokeGeo, mats.chromeMetal);
      spoke.position.set(side, 0.34, -0.08);
      spoke.rotation.x = (k * Math.PI) / 4;
      g.add(spoke);
    }
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 8), mats.darkSteel);
    grip.rotation.x = Math.PI / 2;
    grip.position.set(side, 1.12, -0.28);
    g.add(grip);
  }
  const braceGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.56, 6);
  const braceA = new THREE.Mesh(braceGeo, mats.rustMetal);
  braceA.position.set(0, 0.32, 0.02);
  braceA.rotation.z = 0.78;
  g.add(braceA);
  const braceB = new THREE.Mesh(braceGeo, mats.rustMetal);
  braceB.position.set(0, 0.32, 0.02);
  braceB.rotation.z = -0.78;
  g.add(braceB);

  addShadowDisc(g, mats.contactShadow, 0.58);
  return g;
}

/** Composite 6-part bedside cabinet with water pitcher, cup & scattered chart */
export function buildBedsideCabinet(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.44), mats.agedWood);
  body.position.set(0, 0.38, 0);
  body.castShadow = true;
  g.add(body);

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.48), mats.chromeMetal);
  top.position.set(0, 0.75, 0);
  g.add(top);

  // Upper drawer front + rusted pull handle
  const drawerFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.03), mats.darkWood);
  drawerFront.position.set(0, 0.6, 0.215);
  g.add(drawerFront);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), mats.rustMetal);
  handle.position.set(0, 0.6, 0.24);
  g.add(handle);

  // Recessed lower open cubby with spare amber pill bottle & folded cloth
  const cubbyRecess = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.04), mats.darkSteel);
  cubbyRecess.position.set(0, 0.28, 0.205);
  g.add(cubbyRecess);
  const cubbyBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.12, 8), mats.amberGlass);
  cubbyBottle.position.set(-0.1, 0.18, 0.22);
  g.add(cubbyBottle);
  const cubbyCloth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), mats.linenCloth);
  cubbyCloth.position.set(0.08, 0.15, 0.215);
  g.add(cubbyCloth);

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

  // Control dials row + draped biometric sensor lead cables
  for (let i = 0; i < 3; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 8), mats.chromeMetal);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(-0.12 + i * 0.12, 1.1, 0.165);
    g.add(knob);
  }
  const leadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 1.16, 0.06),
    new THREE.Vector3(0.34, 0.86, 0.18),
    new THREE.Vector3(0.24, 0.58, 0.28),
    new THREE.Vector3(0.38, 0.66, 0.42),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 12, 0.011, 6, false), mats.darkSteel));

  return { group: g, screenMat };
}

/** Composite 7-part Oxygen Tank with pressure gauge, flexible hose & floor stand */
export function buildOxygenTank(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  // Floor ring stand
  const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 6, 14), mats.darkSteel);
  standRing.rotation.x = Math.PI / 2;
  standRing.position.set(0, 0.03, 0);
  g.add(standRing);
  const standBand = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 6, 14), mats.rustMetal);
  standBand.rotation.x = Math.PI / 2;
  standBand.position.set(0, 0.52, 0);
  g.add(standBand);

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

  // Flexible oxygen delivery hose looped down side of cylinder
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 1.22, 0.05),
    new THREE.Vector3(0.19, 1.02, 0.11),
    new THREE.Vector3(0.16, 0.68, 0.14),
    new THREE.Vector3(0.12, 0.44, 0.09),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 10, 0.011, 6, false), mats.clearGlass));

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
  bag.position.set(0.12, 1.72, 0);
  g.add(bag);

  return g;
}

/** Composite 14-part Reception Desk / Nurse Station with glass teller partition, ledger, key rack, visitor pass hooks, inkwell, sticky notes & rotary phone */
export function buildReceptionDesk(
  mats: SharedMaterials,
  isNurseStation = false,
): THREE.Group {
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

  // Open registration ledger + pen + inkwell
  const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.32), mats.paperSheet);
  ledger.position.set(-0.35, 1.12, 0.08);
  ledger.rotation.y = -0.1;
  g.add(ledger);

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.18, 6), mats.darkSteel);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.38;
  pen.position.set(-0.24, 1.15, 0.1);
  g.add(pen);

  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.065, 8), mats.darkSteel);
  inkwell.position.set(-0.04, 1.13, 0.04);
  g.add(inkwell);

  const stickyNote = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.11), mats.lampShadeWarm);
  stickyNote.position.set(-0.68, 1.107, 0.15);
  stickyNote.rotation.y = 0.22;
  g.add(stickyNote);

  // Visitor pass hook rack / key board standing on east counter edge
  const passBoard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.04), mats.darkWood);
  passBoard.position.set(0.36, 1.27, -0.22);
  passBoard.rotation.y = -0.18;
  g.add(passBoard);
  for (let p = 0; p < 4; p++) {
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.015), mats.paperSheet);
    badge.position.set(0.24 + p * 0.085, 1.28, -0.19);
    badge.rotation.y = -0.18;
    g.add(badge);
  }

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
  const handset = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 8), mats.darkSteel);
  handset.rotation.z = Math.PI / 2;
  handset.position.set(-0.98, 1.22, -0.1);
  g.add(handset);

  // Call button panel with red indicator + abandoned starched white nurse cap on counter corner
  const callPanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.16), mats.chromeMetal);
  callPanel.position.set(0.05, 1.13, 0.14);
  g.add(callPanel);
  const callDot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), mats.redEmissive);
  callDot.position.set(0.11, 1.17, 0.14);
  g.add(callDot);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 4), mats.mattressWhite);
  cap.position.set(1.16, 1.15, 0.08);
  cap.rotation.y = 0.45;
  g.add(cap);

  if (isNurseStation) {
    // 1980s Nurse Station CRT triage monitor + stacked patient clipboards
    const crtBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.32), mats.darkSteel);
    crtBox.position.set(-0.78, 1.27, -0.18);
    crtBox.rotation.y = 0.28;
    g.add(crtBox);
    const crtGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.21),
      new THREE.MeshBasicMaterial({ color: 0x3b8f74 }),
    );
    crtGlow.position.set(-0.73, 1.28, -0.01);
    crtGlow.rotation.y = 0.28;
    g.add(crtGlow);
  }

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

/** Composite Densely-Stocked Iron Medicine Shelf (bottles, numbered drawers, gauze boxes & reagent jugs) */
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
  // 5 horizontal shelves packed with drawers, cartons, gauze rolls & reagent bottles
  const shelfGeo = new THREE.BoxGeometry(1.94, 0.035, 0.46);
  const bottleGeo = new THREE.CylinderGeometry(0.034, 0.038, 0.15, 8);
  const jugGeo = new THREE.CylinderGeometry(0.065, 0.072, 0.22, 8);
  const drawerGeo = new THREE.BoxGeometry(0.32, 0.16, 0.36);
  const gauzeGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.11, 8);
  const bottleMats = [mats.amberGlass, mats.oxygenGreen, mats.coldFluorescent, mats.mattressWhite];

  for (let i = 0; i < 5; i++) {
    const sy = 0.22 + i * 0.43;
    const shelf = new THREE.Mesh(shelfGeo, mats.darkSteel);
    shelf.position.set(0, sy, 0);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    g.add(shelf);

    if (i === 0) {
      // Bottom shelf: labeled wooden supply crates & chemical carboys
      for (const cx of [-0.6, -0.1, 0.46]) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.36), cx < 0 ? mats.agedWood : mats.mattressWhite);
        crate.position.set(cx, sy + 0.14, 0);
        g.add(crate);
      }
      const jug = new THREE.Mesh(jugGeo, mats.amberGlass);
      jug.position.set(0.78, sy + 0.13, 0.02);
      g.add(jug);
    } else if (i === 1) {
      // Numbered medicine drawer trays with paper labels
      for (let d = 0; d < 5; d++) {
        const dx = -0.72 + d * 0.36;
        const bin = new THREE.Mesh(drawerGeo, d % 2 === 0 ? mats.agedWood : mats.rustMetal);
        bin.position.set(dx, sy + 0.1, 0.01);
        g.add(bin);
        const tag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.012), mats.paperSheet);
        tag.position.set(dx, sy + 0.11, 0.195);
        g.add(tag);
      }
    } else if (i === 2 || i === 3) {
      // Dense rows of amber/green/cyan bottles + gauze cylinders
      for (let b = 0; b < 8; b++) {
        const bx = -0.78 + b * 0.21;
        if (b === 3 && i === 2) {
          const gauze = new THREE.Mesh(gauzeGeo, mats.linenCloth);
          gauze.position.set(bx, sy + 0.075, 0.04);
          g.add(gauze);
          const gauzeTop = new THREE.Mesh(gauzeGeo, mats.mattressWhite);
          gauzeTop.position.set(bx, sy + 0.185, 0.02);
          g.add(gauzeTop);
        } else {
          const bottle = new THREE.Mesh(bottleGeo, bottleMats[(i * 3 + b) % bottleMats.length]);
          bottle.position.set(bx, sy + 0.095, (b % 2 === 0 ? 0.06 : -0.05));
          g.add(bottle);
        }
      }
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), mats.paperSheet);
      box.position.set(0.76, sy + 0.09, -0.02);
      g.add(box);
    } else {
      // Top shelf: large reagent jugs & stacked cardboard medicine cartons
      for (const jx of [-0.72, -0.48]) {
        const jug = new THREE.Mesh(jugGeo, mats.amberGlass);
        jug.position.set(jx, sy + 0.13, 0);
        g.add(jug);
      }
      const carton = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.34), mats.mattressWhite);
      carton.position.set(0.08, sy + 0.12, 0);
      g.add(carton);
      const tin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.28), mats.chromeMetal);
      tin.position.set(0.62, sy + 0.1, 0.02);
      g.add(tin);
    }
  }
  return g;
}

/** Composite 13-part Pharmacy Prescription Counter with brass scale, sorting tray, prescription rack, gauze boxes, old ledger, guide strip & animated sliding vial */
export function buildPharmacyCounter(mats: SharedMaterials): {
  group: THREE.Group;
  slidingVial: THREE.Mesh;
  ajarDrawer: THREE.Mesh;
  guideMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 0.76), mats.agedWood);
  base.position.set(0, 0.46, 0);
  base.castShadow = true;
  g.add(base);

  const top = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, 0.82), mats.chromeMetal);
  top.position.set(0, 0.945, 0);
  g.add(top);

  // Slightly ajar prescription drawer (animated subtly) with numbered label plate
  const ajarDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.48), mats.darkWood);
  ajarDrawer.position.set(-0.55, 0.72, 0.22);
  g.add(ajarDrawer);

  // Sorting tray for 2-stage puzzle + faint guide glow indicator strip
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.38), mats.chromeMetal);
  tray.position.set(0.15, 0.99, 0.02);
  g.add(tray);

  const guideMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.015, 0.03), guideMat);
  guideStrip.position.set(0.15, 1.015, 0.2);
  g.add(guideStrip);

  // Upright prescription clip rack + stacked gauze boxes + old ledger
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.14), mats.darkSteel);
  rackBase.position.set(-0.18, 0.985, -0.24);
  g.add(rackBase);
  for (let s = 0; s < 3; s++) {
    const slip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.015), mats.paperSheet);
    slip.position.set(-0.3 + s * 0.12, 1.06, -0.24);
    slip.rotation.x = -0.14;
    g.add(slip);
  }

  const gauzeBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.18), mats.mattressWhite);
  gauzeBox1.position.set(0.95, 1.03, 0.16);
  gauzeBox1.rotation.y = -0.12;
  g.add(gauzeBox1);
  const gauzeBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.16), mats.linenCloth);
  gauzeBox2.position.set(0.94, 1.135, 0.14);
  gauzeBox2.rotation.y = 0.18;
  g.add(gauzeBox2);

  const oldLedger = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.24), mats.darkWood);
  oldLedger.position.set(-0.98, 0.995, 0.14);
  oldLedger.rotation.y = 0.2;
  g.add(oldLedger);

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

  // Mortar & pestle + dropper bottle
  const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.09, 10), mats.mattressWhite);
  mortar.position.set(0.75, 1.01, -0.12);
  g.add(mortar);
  const dropper = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.11, 8), mats.amberGlass);
  dropper.position.set(0.56, 1.025, -0.18);
  g.add(dropper);

  // Vintage green-glass pharmacist banker's lamp (warm counter task light accent)
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.035, 10), mats.rustMetal);
  lampBase.position.set(-0.98, 0.99, -0.2);
  g.add(lampBase);
  const lampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 8), mats.rustMetal);
  lampNeck.position.set(-0.98, 1.16, -0.2);
  g.add(lampNeck);
  const lampShade = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.09, 0.13),
    new THREE.MeshStandardMaterial({
      color: 0x1e6b4f,
      emissive: 0x22a376,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    }),
  );
  lampShade.position.set(-0.92, 1.33, -0.17);
  lampShade.rotation.z = -0.18;
  g.add(lampShade);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), mats.warmEmissive);
  lampBulb.position.set(-0.92, 1.28, -0.17);
  g.add(lampBulb);

  // Test-tube rack with 5 colored reagent vials
  const tubeRack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.07), mats.agedWood);
  tubeRack.position.set(0.56, 1.01, -0.24);
  g.add(tubeRack);
  const vialMats = [mats.amberGlass, mats.oxygenGreen, mats.coldFluorescent, mats.amberGlass, mats.redEmissive];
  for (let t = 0; t < 5; t++) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.14, 8), vialMats[t]);
    tube.position.set(0.46 + t * 0.05, 1.07, -0.24);
    g.add(tube);
  }

  // Low-intensity animated sliding amber vial
  const slidingVial = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 10), mats.amberGlass);
  slidingVial.position.set(0.55, 1.035, 0.14);
  g.add(slidingVial);

  return { group: g, slidingVial, ajarDrawer, guideMat };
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

  // Stacked case dossiers, vintage sepia photographs, spare magnetic reel & heavy ashtray
  const dossier = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.24), mats.paperSheet);
  dossier.position.set(-0.62, 0.855, 0.14);
  dossier.rotation.y = 0.18;
  g.add(dossier);

  const photo1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.12), mats.linenCloth);
  photo1.position.set(-0.48, 0.82, -0.22);
  photo1.rotation.y = -0.35;
  g.add(photo1);
  const photo2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.11), mats.paperSheet);
  photo2.position.set(-0.34, 0.822, -0.26);
  photo2.rotation.y = 0.28;
  g.add(photo2);

  const spareReel = new THREE.Mesh(reelGeo, mats.darkSteel);
  spareReel.position.set(0.32, 0.83, 0.25);
  g.add(spareReel);

  // Red-and-gold master tape archival case (紅金母帶盒、金色飾條)
  const masterCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.045, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x8b1e24, roughness: 0.42, metalness: 0.22 }),
  );
  masterCase.position.set(0.34, 0.838, -0.02);
  masterCase.rotation.y = -0.14;
  g.add(masterCase);
  const goldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.255, 0.012, 0.038),
    new THREE.MeshStandardMaterial({ color: 0xd4a84f, roughness: 0.3, metalness: 0.78 }),
  );
  goldTrim.position.set(0.34, 0.862, -0.02);
  goldTrim.rotation.y = -0.14;
  g.add(goldTrim);

  const ashtray = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.028, 8), mats.clearGlass);
  ashtray.position.set(0.64, 0.83, 0.22);
  g.add(ashtray);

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

/** Composite gnarled leafless courtyard tree seen in Hospital courtyard & Manor Courtyard */
export function buildDeadCourtyardTree(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.3, 2.8, 8), mats.darkWood);
  trunk.position.set(0, 1.4, 0);
  trunk.rotation.z = 0.06;
  trunk.castShadow = true;
  g.add(trunk);

  // Exposed gnarled surface roots gripping stone soil
  for (let r = 0; r < 4; r++) {
    const ang = (r * Math.PI) / 2 + 0.4;
    const rootMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.72, 6), mats.agedWood);
    rootMesh.position.set(Math.cos(ang) * 0.34, 0.12, Math.sin(ang) * 0.34);
    rootMesh.rotation.z = Math.cos(ang) * 1.15;
    rootMesh.rotation.x = -Math.sin(ang) * 1.15;
    g.add(rootMesh);
  }

  const branches: [number, number, number, number, number][] = [
    [0.35, 2.5, 0.1, -0.65, 1.5],
    [-0.4, 2.3, -0.15, 0.72, 1.35],
    [0.15, 2.9, -0.35, -0.32, 1.2],
    [-0.2, 3.0, 0.35, 0.45, 1.1],
    [0.72, 2.95, 0.24, -1.05, 0.78],
    [-0.78, 2.75, -0.26, 1.08, 0.74],
  ];
  for (const [bx, by, bz, rz, len] of branches) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.075, len, 6), mats.darkWood);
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
  headGroup: THREE.Group;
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
  specialRole?: string,
): GuestRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => { ownedGeos.push(g); return g; };
  const trackMat = <T extends THREE.Material>(m: T): T => { ownedMats.push(m); return m; };

  const isVip = specialRole === 'vip';
  const shirtMat = trackMat(new THREE.MeshStandardMaterial({
    color: isVip ? 0x1e2430 : shirtColor,
    roughness: isVip ? 0.45 : 0.78,
    metalness: isVip ? 0.18 : 0.04,
  }));
  const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85, metalness: 0.02 }));
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.88, metalness: 0.02 }));
  const shoeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.65, metalness: 0.1 }));

  // Articulated legs with sculpted sneakers/shoes
  const legGeo = trackGeo(new THREE.CapsuleGeometry(0.066, 0.4, 5, 10));
  const shoeGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.07, 0.2));
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.095, 0.34, 0);
  leftLeg.castShadow = true;
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.25, 0.04);
  leftLeg.add(leftShoe);
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.095, 0.34, 0);
  rightLeg.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.25, 0.04);
  rightLeg.add(rightShoe);
  bodyGroup.add(rightLeg);

  // Sculpted tapered torso + jacket collar + waist belt
  const torsoGeo = trackGeo(new THREE.CylinderGeometry(0.19, 0.155, 0.52, 10));
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.scale.set(1.05, 1.0, 0.66);
  torso.position.set(0, 0.84, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const beltGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.06, 0.23));
  const belt = new THREE.Mesh(beltGeo, mats.darkSteel);
  belt.position.set(0, 0.59, 0);
  bodyGroup.add(belt);

  const buckleGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.05, 0.03));
  const buckle = new THREE.Mesh(buckleGeo, isVip ? mats.warmEmissive : mats.chromeMetal);
  buckle.position.set(0, 0.59, 0.12);
  bodyGroup.add(buckle);

  const collarGeo = trackGeo(new THREE.TorusGeometry(0.105, 0.025, 6, 12));
  const collar = new THREE.Mesh(collarGeo, isVip ? mats.warmEmissive : mats.darkSteel);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.1, 0);
  bodyGroup.add(collar);

  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 8));
  const neck = new THREE.Mesh(neckGeo, mats.skinTone);
  neck.position.set(0, 1.14, 0);
  bodyGroup.add(neck);

  // Visitor pass badge hung on chest
  const passGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.11, 0.018));
  const pass = new THREE.Mesh(passGeo, isVip ? mats.warmEmissive : mats.paperSheet);
  pass.position.set(0.075, 0.9, 0.13);
  bodyGroup.add(pass);

  // Articulated arms with shoulder caps
  const armGeo = trackGeo(new THREE.CapsuleGeometry(0.05, 0.36, 5, 10));
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.235, 0.84, 0);
  leftArm.castShadow = true;
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.235, 0.84, 0.03);
  rightArm.castShadow = true;
  if (hasFlashlight) {
    const torchGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.15, 8));
    const torch = new THREE.Mesh(torchGeo, mats.darkSteel);
    torch.rotation.x = Math.PI / 2;
    torch.position.set(0, -0.18, 0.08);
    const lensGeo = trackGeo(new THREE.CircleGeometry(0.022, 8));
    const lens = new THREE.Mesh(lensGeo, mats.coldFluorescent);
    lens.position.set(0, 0.078, 0);
    lens.rotation.x = -Math.PI / 2;
    torch.add(lens);
    rightArm.add(torch);
  }
  bodyGroup.add(rightArm);

  // v16.2: Role-specific 3D gear accessories (zero clutter, crisp silhouette)
  if (specialRole === 'streamer') {
    // Extendable selfie stick + glowing circular LED ring-light
    const stickGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.012, 0.42, 6));
    const stick = new THREE.Mesh(stickGeo, mats.chromeMetal);
    stick.position.set(0, -0.05, 0.24);
    stick.rotation.x = 0.55;
    leftArm.add(stick);
    const ringGeo = trackGeo(new THREE.TorusGeometry(0.085, 0.016, 8, 16));
    const ringMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xe9d5ff,
      emissive: 0xc084fc,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, 0.21, 0);
    stick.add(ring);
  } else if (specialRole === 'medium') {
    // Floating mystical brass talisman lantern
    const lanternGeo = trackGeo(new THREE.OctahedronGeometry(0.085, 0));
    const lanternMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x34d399,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }));
    const lantern = new THREE.Mesh(lanternGeo, lanternMat);
    lantern.position.set(-0.32, 1.28, 0.16);
    bodyGroup.add(lantern);
  } else if (specialRole === 'reporter') {
    // DSLR camera slung on chest
    const camBodyGeo = trackGeo(new THREE.BoxGeometry(0.13, 0.085, 0.07));
    const camBody = new THREE.Mesh(camBodyGeo, mats.darkSteel);
    camBody.position.set(-0.02, 0.84, 0.155);
    const lensGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.075, 10));
    const camLens = new THREE.Mesh(lensGeo, mats.chromeMetal);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0, 0, 0.055);
    camBody.add(camLens);
    bodyGroup.add(camBody);
  } else if (specialRole === 'student') {
    // Sculpted dual-strap backpack
    const packGeo = trackGeo(new THREE.BoxGeometry(0.27, 0.34, 0.14));
    const packMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x264653, roughness: 0.85 }));
    const pack = new THREE.Mesh(packGeo, packMat);
    pack.position.set(0, 0.86, -0.17);
    pack.castShadow = true;
    bodyGroup.add(pack);
  } else if (specialRole === 'vip') {
    // Hovering subtle gold VIP diamond crest
    const crestGeo = trackGeo(new THREE.OctahedronGeometry(0.065, 0));
    const crestMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      metalness: 0.6,
      roughness: 0.2,
    }));
    const crest = new THREE.Mesh(crestGeo, crestMat);
    crest.position.set(0, 1.62, 0);
    bodyGroup.add(crest);
  }

  // Articulated Head + Hair cap group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.29, 0);
  const headGeo = trackGeo(new THREE.SphereGeometry(0.142, 14, 12));
  const head = new THREE.Mesh(headGeo, mats.skinTone);
  head.castShadow = true;
  headGroup.add(head);

  const hairGeo = trackGeo(new THREE.SphereGeometry(0.151, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6));
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.set(0, 0.018, -0.012);
  headGroup.add(hair);
  bodyGroup.add(headGroup);

  // Dual-layer volumetric flashlight cone (outer haze + bright inner core)
  const coneMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xdff7ec,
    transparent: true,
    opacity: hasFlashlight ? 0.12 : 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  }));
  const coneGeo = trackGeo(new THREE.ConeGeometry(0.56, 2.35, 14, 1, true));
  const flashCone = new THREE.Mesh(coneGeo, coneMat);
  flashCone.rotation.x = -Math.PI / 2;
  flashCone.position.set(0.22, 0.84, 1.32);
  if (hasFlashlight) {
    const innerConeGeo = trackGeo(new THREE.ConeGeometry(0.24, 1.8, 10, 1, true));
    const innerConeMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xf4fffb,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }));
    const innerCone = new THREE.Mesh(innerConeGeo, innerConeMat);
    innerCone.position.set(0, 0.22, 0);
    flashCone.add(innerCone);
  }
  bodyGroup.add(flashCone);

  // Camera photo flash burst sphere
  const flashMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  }));
  const flashGeo = trackGeo(new THREE.SphereGeometry(0.28, 8, 8));
  const cameraFlash = new THREE.Mesh(flashGeo, flashMat);
  cameraFlash.position.set(0, 1.05, 0.35);
  bodyGroup.add(cameraFlash);

  const discGeo = trackGeo(new THREE.CircleGeometry(0.38, 18));
  addShadowDisc(root, mats.contactShadow, 0.38, discGeo);

  return {
    root,
    bodyGroup,
    headGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    flashCone,
    cameraFlash,
    dispose: () => {
      for (const m of ownedMats) m.dispose();
      for (const g of ownedGeos) g.dispose();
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
  themeVariant: 'hospital' | 'manor' | 'lab' | 'morgue';
  secondaryAccentHex?: number;
  hazardStripeMap?: THREE.CanvasTexture;
}

/**
 * Composite 12+ part Spatial-Folding Theme Entrance Portal Door (v0.4):
 * Supports all 4 distinct theme variants:
 * - hospital (open cold green, bent steel ribs, waste bin)
 * - manor (warm amber candlelight bleed through cracks, aged wood ribs & diagonal planks)
 * - lab (sealed ribbed steel door, steel-blue rim, animated blinking red beacon, floor hazard stripe)
 * - morgue (dark icy-blue steel seal plate + heavy latch bar + cold frost threshold strip)
 */
export function buildSpatialFoldPortal(
  mats: SharedMaterials,
  opts: SpatialPortalOptions,
): {
  group: THREE.Group;
  seamMat: THREE.ShaderMaterial;
  beaconMat?: THREE.MeshStandardMaterial;
  sealGroup: THREE.Group;
  standbyGroup: THREE.Group;
  openGroup: THREE.Group;
} {
  const g = new THREE.Group();
  const seamMat = createSpatialSeamMaterial(opts.accentHex);
  const isManor = opts.themeVariant === 'manor';
  const isLab = opts.themeVariant === 'lab';
  const isMorgue = opts.themeVariant === 'morgue';

  // Heavy steel-and-timber door jambs & lintel
  const frameMat = isManor ? mats.darkWood : mats.darkSteel;
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.55, 0.36), frameMat);
  jambL.position.set(-1.12, 1.275, 0);
  jambL.castShadow = true;
  g.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.55, 0.36), frameMat);
  jambR.position.set(1.12, 1.275, 0);
  jambR.castShadow = true;
  g.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.28, 0.4), frameMat);
  lintel.position.set(0, 2.55, 0);
  lintel.castShadow = true;
  g.add(lintel);

  // Subtly bent wall-fold architectural ribs flanking doorframe (visual language of Spatial Folding)
  const ribMat = isManor ? mats.agedWood : mats.rustMetal;
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.29, 0.05, 0.16),
      new THREE.Vector3(side * 1.22, 0.9, 0.23),
      new THREE.Vector3(side * 1.35, 1.85, 0.18),
      new THREE.Vector3(side * 1.25, 2.68, 0.16),
    ]);
    const ribGeo = new THREE.TubeGeometry(curve, 14, 0.034, 6, false);
    const rib = new THREE.Mesh(ribGeo, ribMat);
    g.add(rib);
  }

  // Iridescent chromatic dispersion edge strips along interior jambs & top (nearly dim on dark-sealed morgue)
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

  // Subtle accent rim LED strip on lintel
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentHex,
    emissive: opts.accentHex,
    emissiveIntensity: isMorgue ? 0.42 : opts.locked ? 0.65 : 1.38,
    roughness: 0.3,
  });
  const rimBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.045, 0.045), accentMat);
  rimBar.position.set(0, 2.46, 0.22);
  g.add(rimBar);

  let beaconMat: THREE.MeshStandardMaterial | undefined;
  if (opts.secondaryAccentHex) {
    beaconMat = new THREE.MeshStandardMaterial({
      color: opts.secondaryAccentHex,
      emissive: opts.secondaryAccentHex,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.04, 10), mats.darkSteel);
    beaconBase.position.set(1.12, 2.69, 0.16);
    g.add(beaconBase);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 10), beaconMat);
    beacon.position.set(1.12, 2.77, 0.16);
    g.add(beacon);
  }

  // Header sign plaque
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.92, 0.72),
    new THREE.MeshStandardMaterial({ map: opts.signTexture, roughness: 0.55, metalness: 0.06 }),
  );
  signMesh.position.set(0, 2.98, 0.22);
  g.add(signMesh);

  const sealGroup = new THREE.Group();
  const standbyGroup = new THREE.Group();
  const openGroup = new THREE.Group();

  // Sealed door leaf + theme-specific barricade (toggled OFF when expansion venue unlocks!)
  const leafMat = isManor ? mats.darkWood : mats.darkSteel;
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.4, 0.1), leafMat);
  doorLeaf.position.set(0, 1.2, -0.02);
  sealGroup.add(doorLeaf);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.08), mats.rustMetal);
  handle.position.set(0.75, 1.12, 0.06);
  sealGroup.add(handle);

  if (isManor) {
    const plank1 = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.18, 0.06), mats.agedWood);
    plank1.position.set(0, 1.48, 0.16);
    plank1.rotation.z = 0.14;
    sealGroup.add(plank1);

    const plank2 = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.18, 0.06), mats.agedWood);
    plank2.position.set(0, 0.92, 0.17);
    plank2.rotation.z = -0.11;
    sealGroup.add(plank2);

    const candleBleedMat = new THREE.MeshBasicMaterial({
      color: 0xf4a942,
      transparent: true,
      opacity: 0.48,
    });
    const crackBottom = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 0.05), candleBleedMat);
    crackBottom.position.set(0, 0.04, 0.05);
    sealGroup.add(crackBottom);
    const crackCenter = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 2.25), candleBleedMat);
    crackCenter.position.set(0, 1.2, 0.05);
    sealGroup.add(crackCenter);
  } else if (isLab) {
    for (const ry of [0.65, 1.25, 1.85]) {
      const steelBar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 0.06), mats.chromeMetal);
      steelBar.position.set(0, ry, 0.06);
      sealGroup.add(steelBar);
    }
    const slitMat = new THREE.MeshBasicMaterial({ color: 0x8ad0ff, transparent: true, opacity: 0.45 });
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.14), slitMat);
    slit.position.set(0, 1.62, 0.06);
    sealGroup.add(slit);

    if (opts.hazardStripeMap) {
      const hazPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 0.44),
        new THREE.MeshStandardMaterial({
          map: opts.hazardStripeMap,
          roughness: 0.8,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
      );
      hazPlate.rotation.x = -Math.PI / 2;
      hazPlate.position.set(0, 0.022, 0.85);
      g.add(hazPlate);
    }
  } else if (isMorgue) {
    const sealPlate = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.95, 0.04), mats.rustMetal);
    sealPlate.position.set(0, 1.18, 0.06);
    sealGroup.add(sealPlate);
    const lockBar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.06), mats.darkSteel);
    lockBar.position.set(0, 1.24, 0.14);
    lockBar.rotation.z = -0.08;
    sealGroup.add(lockBar);

    const frostLeak = new THREE.Mesh(
      new THREE.PlaneGeometry(1.95, 0.5),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );
    frostLeak.rotation.x = -Math.PI / 2;
    frostLeak.position.set(0, 0.024, 0.36);
    g.add(frostLeak);
  }

  const barPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8), mats.rustMetal);
  barPostL.position.set(-0.88, 0.425, 0.56);
  sealGroup.add(barPostL);
  const barPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8), mats.rustMetal);
  barPostR.position.set(0.88, 0.425, 0.56);
  sealGroup.add(barPostR);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.04), mats.rustMetal);
  rail.position.set(0, 0.72, 0.56);
  sealGroup.add(rail);

  // Unlocked-but-inactive standby door (clean closed door without wooden/barricade seals + subtle glowing center seam)
  const standbyLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.4, 0.1), leafMat);
  standbyLeaf.position.set(0, 1.2, -0.02);
  standbyGroup.add(standbyLeaf);
  const standbyHandle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.08), mats.chromeMetal);
  standbyHandle.position.set(0.76, 1.12, 0.06);
  standbyGroup.add(standbyHandle);
  const standbyGlowSeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.045, 2.34),
    new THREE.MeshBasicMaterial({
      color: opts.accentHex,
      transparent: true,
      opacity: 0.65,
    }),
  );
  standbyGlowSeam.position.set(0, 1.2, 0.04);
  standbyGroup.add(standbyGlowSeam);

  // Open heavy door swung inward on left hinge revealing the active bent corridor behind it
  const openLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.38, 0.08), isManor ? mats.darkWood : mats.darkSteel);
  openLeaf.position.set(-1.02, 1.19, -0.45);
  openLeaf.rotation.y = Math.PI / 2.25;
  openGroup.add(openLeaf);

  sealGroup.visible = opts.locked;
  standbyGroup.visible = false;
  openGroup.visible = !opts.locked;
  g.add(sealGroup);
  g.add(standbyGroup);
  g.add(openGroup);

  // Door-side metal waste bin (tucked safely beside jamb)
  const binX = isMorgue ? -1.42 : 1.42;
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.45, 10), mats.darkSteel);
  bin.position.set(binX, 0.225, 0.34);
  g.add(bin);

  return { group: g, seamMat, beaconMat, sealGroup, standbyGroup, openGroup };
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

/** Composite narrow corridor steel rack packed with murky corked specimen jars, labels & call-box */
export function buildCorridorSpecimenShelf(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  // Open steel frame uprights + 3 shelf tiers
  for (const px of [-0.45, 0.45]) {
    for (const pz of [-0.15, 0.15]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.38, 0.036), mats.rustMetal);
      post.position.set(px, 0.69, pz);
      g.add(post);
    }
  }
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.34, 0.025), mats.darkSteel);
  backPanel.position.set(0, 0.68, -0.155);
  g.add(backPanel);

  for (const sy of [0.22, 0.78, 1.35]) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.035, 0.34), mats.rustMetal);
    tier.position.set(0, sy, 0);
    tier.castShadow = true;
    g.add(tier);
  }

  const jarMat = new THREE.MeshStandardMaterial({
    color: 0x62b895,
    emissive: 0x1e5c45,
    emissiveIntensity: 0.42,
    roughness: 0.2,
    transparent: true,
    opacity: 0.84,
  });

  // Murky specimen jars with cork stoppers & paper labels on middle & top shelves
  for (const sy of [0.8, 1.37]) {
    for (let i = 0; i < 3; i++) {
      const jx = -0.28 + i * 0.28;
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.07, 0.24, 10), jarMat);
      jar.position.set(jx, sy + 0.12, 0.02);
      g.add(jar);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.045, 8), mats.agedWood);
      cork.position.set(jx, sy + 0.255, 0.02);
      g.add(cork);
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.01), mats.paperSheet);
      label.position.set(jx, sy + 0.11, 0.09);
      g.add(label);
    }
  }

  // Bottom shelf specimen carton & amber carboy
  const carton = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.26), mats.agedWood);
  carton.position.set(-0.18, 0.36, 0);
  g.add(carton);
  const carboy = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.28, 10), mats.amberGlass);
  carboy.position.set(0.24, 0.38, 0.02);
  g.add(carboy);

  // Wall chart clipboard + call button panel beside shelf
  const callBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.05), mats.chromeMetal);
  callBox.position.set(0.62, 1.32, -0.14);
  g.add(callBox);
  const callLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), mats.redEmissive);
  callLed.position.set(0.62, 1.38, -0.11);
  g.add(callLed);

  return g;
}

/** Sagging catenary wall/overhead cable bundle (anti-blank-wall architectural realism) */
export function buildCatenaryCable(
  start: [number, number, number],
  end: [number, number, number],
  sag: number,
  mat: THREE.Material,
  radius = 0.018,
): THREE.Mesh {
  const midX = (start[0] + end[0]) * 0.5;
  const midY = (start[1] + end[1]) * 0.5 - sag;
  const midZ = (start[2] + end[2]) * 0.5;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(...start),
    new THREE.Vector3(midX, midY, midZ),
    new THREE.Vector3(...end),
  ]);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius, 6, false), mat);
}

/** Wall-mounted hospital chart clipboard + light switch box */
export function buildWallChartRack(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.025), mats.darkWood);
  board.position.set(0, 0, 0);
  g.add(board);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.01), mats.paperSheet);
  sheet.position.set(0, -0.02, 0.016);
  g.add(sheet);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.03), mats.chromeMetal);
  clip.position.set(0, 0.16, 0.02);
  g.add(clip);
  const switchBox = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.04), mats.chromeMetal);
  switchBox.position.set(0.26, -0.08, 0.01);
  g.add(switchBox);
  return g;
}

/** Pair of dropped abandoned hospital slippers */
export function buildSlipperPair(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const soleGeo = new THREE.BoxGeometry(0.11, 0.03, 0.25);
  const s1 = new THREE.Mesh(soleGeo, mats.hospitalBlanket);
  s1.position.set(-0.08, 0.016, 0.02);
  s1.rotation.y = 0.24;
  g.add(s1);
  const s2 = new THREE.Mesh(soleGeo, mats.hospitalBlanket);
  s2.position.set(0.1, 0.016, -0.04);
  s2.rotation.y = -0.38;
  g.add(s2);
  return g;
}

/** Cluttered bunched cloth & blanket stack for Linen Room narrow passage */
export function buildBunchedLinenPile(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const sizes: [number, number, number, number, number, number][] = [
    [0.72, 0.22, 0.56, 0, 0.11, 0],
    [0.64, 0.2, 0.48, 0.04, 0.31, -0.02],
    [0.54, 0.18, 0.44, -0.03, 0.49, 0.03],
    [0.42, 0.16, 0.36, 0.02, 0.65, -0.02],
  ];
  sizes.forEach(([w, h, d, x, y, z], i) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      i % 2 === 0 ? mats.linenCloth : mats.hospitalBlanket,
    );
    m.position.set(x, y, z);
    m.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.14;
    m.castShadow = true;
    g.add(m);
  });
  return g;
}

/** Wall-mounted steel shelf packed with bound dossier folders for Accident Archive Room */
export function buildArchiveBinderShelf(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const plank1 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.04, 0.32), mats.rustMetal);
  plank1.position.set(0, 0, 0);
  g.add(plank1);
  const plank2 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.04, 0.32), mats.rustMetal);
  plank2.position.set(0, 0.42, 0);
  g.add(plank2);

  const binderMats = [mats.darkWood, mats.agedWood, mats.darkSteel, mats.paperSheet];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 11; i++) {
      const tilt = i === 10 ? 0.22 : ((i * 7) % 5 - 2) * 0.02;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, 0.29 + (i % 2) * 0.04, 0.24),
        binderMats[(row * 5 + i) % binderMats.length],
      );
      b.position.set(-0.68 + i * 0.135, row * 0.42 + 0.17, 0);
      b.rotation.z = tilt;
      g.add(b);
    }
  }
  return g;
}

/** Waiting bench micro-clutter: plastic water cup, folded brochure & waiting badge */
export function buildBenchClutter(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.095, 8), mats.mattressWhite);
  cup.position.set(-0.42, 0.525, 0.04);
  g.add(cup);
  const flyer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.26), mats.paperSheet);
  flyer.position.set(0.28, 0.48, 0.02);
  flyer.rotation.y = 0.32;
  g.add(flyer);
  const passTag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.01, 0.13), mats.lampShadeWarm);
  passTag.position.set(0.56, 0.482, -0.04);
  passTag.rotation.y = -0.22;
  g.add(passTag);
  return g;
}

export interface AutoSlidingDoorRig {
  group: THREE.Group;
  leftLeaf: THREE.Group;
  rightLeaf: THREE.Group;
  statusMat: THREE.MeshStandardMaterial;
  leafHalfWidth: number;
  maxSlide: number;
}

/**
 * Automatic Hospital Sliding Security Door with twin reinforced steel-glass leaves,
 * overhead sensor track, and lock-status LED bar (red locked -> emerald unlocked).
 */
export function buildAutomaticSlidingDoor(
  mats: SharedMaterials,
  openingWidth = 2.05,
  signTexture?: THREE.CanvasTexture,
): AutoSlidingDoorRig {
  const g = new THREE.Group();
  const halfOpen = openingWidth / 2;
  const leafWidth = halfOpen - 0.02;
  const leafHalfWidth = leafWidth / 2;
  const maxSlide = leafWidth * 0.88;

  // Heavy industrial frame jambs & overhead automatic slide track housing
  const jambGeo = new THREE.BoxGeometry(0.14, 2.55, 0.28);
  const jambL = new THREE.Mesh(jambGeo, mats.darkSteel);
  jambL.position.set(-halfOpen - 0.05, 1.275, 0);
  g.add(jambL);
  const jambR = new THREE.Mesh(jambGeo, mats.darkSteel);
  jambR.position.set(halfOpen + 0.05, 1.275, 0);
  g.add(jambR);

  const trackHousing = new THREE.Mesh(
    new THREE.BoxGeometry(openingWidth + 0.36, 0.28, 0.32),
    mats.darkSteel,
  );
  trackHousing.position.set(0, 2.48, 0);
  g.add(trackHousing);

  // Metal floor guide track
  const floorTrack = new THREE.Mesh(
    new THREE.BoxGeometry(openingWidth + 0.1, 0.025, 0.22),
    mats.rustMetal,
  );
  floorTrack.position.set(0, 0.014, 0);
  g.add(floorTrack);

  // Overhead LED lock status strip (visible from both sides!) + motion sensor pod
  const statusMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  for (const sz of [0.165, -0.165]) {
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(openingWidth * 0.72, 0.055, 0.02), statusMat);
    ledStrip.position.set(0, 2.46, sz);
    g.add(ledStrip);

    const sensorPod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.06), mats.chromeMetal);
    sensorPod.position.set(0, 2.58, sz * 1.05);
    g.add(sensorPod);
  }

  // Optional header sign mounted above track housing
  if (signTexture) {
    const signMat = new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.55 });
    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 0.56), signMat);
    signFront.position.set(0, 2.92, 0.165);
    g.add(signFront);
  }

  // Twin reinforced steel-glass sliding leaves
  const makeLeaf = (isLeft: boolean): THREE.Group => {
    const leaf = new THREE.Group();
    const frameW = leafWidth;
    // Lower solid hospital kick panel
    const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(frameW, 1.12, 0.075), mats.rustMetal);
    lowerPanel.position.set(0, 0.58, 0);
    lowerPanel.castShadow = true;
    leaf.add(lowerPanel);
    // Upper stiles & header framing reinforced glass viewport
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.26, 0.075), mats.darkSteel);
    topRail.position.set(0, 2.22, 0);
    leaf.add(topRail);
    for (const sx of [-frameW / 2 + 0.06, frameW / 2 - 0.06]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.18, 0.075), mats.darkSteel);
      stile.position.set(sx, 1.64, 0);
      leaf.add(stile);
    }
    const glassPane = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.2, frameW - 0.22), 0.96, 0.03),
      mats.clearGlass,
    );
    glassPane.position.set(0, 1.64, 0);
    glassPane.renderOrder = 3;
    leaf.add(glassPane);

    // Chrome push handle near center meeting edge
    const handleX = isLeft ? frameW / 2 - 0.12 : -frameW / 2 + 0.12;
    for (const hz of [0.06, -0.06]) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), mats.chromeMetal);
      handle.position.set(handleX, 1.14, hz);
      leaf.add(handle);
    }
    return leaf;
  };

  const leftLeaf = makeLeaf(true);
  leftLeaf.position.set(-leafHalfWidth, 0, 0);
  g.add(leftLeaf);

  const rightLeaf = makeLeaf(false);
  rightLeaf.position.set(leafHalfWidth, 0, 0);
  g.add(rightLeaf);

  return { group: g, leftLeaf, rightLeaf, statusMat, leafHalfWidth, maxSlide };
}

export interface TeleportPortalRig {
  group: THREE.Group;
  rimMat: THREE.MeshStandardMaterial;
  vortexMat: THREE.ShaderMaterial;
  seamMat: THREE.ShaderMaterial;
  recessMat: THREE.MeshBasicMaterial;
  signMat: THREE.MeshStandardMaterial;
  portalLight: THREE.PointLight;
}

/**
 * Spatial-Folding Teleport Portal (used for Scenario Exit Portals & Hub Far-Left Shared Return Portal).
 * Supports real-time dynamic color matching so the Hub Return Portal smoothly shifts
 * to the active scenario's Exit Portal color before guests emerge.
 */
export function buildTeleportPortal(
  mats: SharedMaterials,
  opts: {
    colorHex: number;
    signTexture: THREE.CanvasTexture;
    width?: number;
  },
): TeleportPortalRig {
  const g = new THREE.Group();
  const w = opts.width ?? 2.1;
  const halfW = w / 2;

  // Heavy dark-steel architectural portal frame
  const pillarGeo = new THREE.BoxGeometry(0.24, 2.68, 0.34);
  const pL = new THREE.Mesh(pillarGeo, mats.darkSteel);
  pL.position.set(-halfW - 0.1, 1.34, 0);
  pL.castShadow = true;
  g.add(pL);
  const pR = new THREE.Mesh(pillarGeo, mats.darkSteel);
  pR.position.set(halfW + 0.1, 1.34, 0);
  pR.castShadow = true;
  g.add(pR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.52, 0.3, 0.4), mats.darkSteel);
  lintel.position.set(0, 2.58, 0.02);
  lintel.castShadow = true;
  g.add(lintel);

  // Metal threshold ramp plate
  const thresh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.04, 0.56), mats.rustMetal);
  thresh.position.set(0, 0.02, 0.18);
  g.add(thresh);

  // Curved Spatial-Folding architectural ribs (Catmull-Rom)
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (halfW + 0.2), 0.06, 0.18),
      new THREE.Vector3(side * (halfW + 0.12), 0.92, 0.27),
      new THREE.Vector3(side * (halfW + 0.24), 1.78, 0.22),
      new THREE.Vector3(side * (halfW + 0.16), 2.54, 0.18),
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.036, 7, false), mats.rustMetal);
    g.add(rib);
  }

  // Dynamic color-matched LED arch strips (left, right, top)
  const rimMat = new THREE.MeshStandardMaterial({
    color: opts.colorHex,
    emissive: opts.colorHex,
    emissiveIntensity: 1.25,
    roughness: 0.25,
  });
  const rimTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.06, 0.06), rimMat);
  rimTop.position.set(0, 2.44, 0.21);
  g.add(rimTop);
  for (const side of [-1, 1]) {
    const rimSide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.42, 0.06), rimMat);
    rimSide.position.set(side * (halfW + 0.02), 1.22, 0.21);
    g.add(rimSide);
  }

  // Spatial-folding chromatic edge seam
  const seamMat = createSpatialSeamMaterial(opts.colorHex);
  const seamTop = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.08, 0.12), seamMat);
  seamTop.position.set(0, 2.38, 0.185);
  seamTop.renderOrder = 4;
  g.add(seamTop);

  // Shimmering Spatial-Folding Portal Vortex Membrane (GLSL ShaderMaterial)
  const vortexMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(opts.colorHex) },
      uIntensity: { value: 0.75 },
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
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(vec2(p.x * 1.05, p.y * 0.92));
        float angle = atan(p.y, p.x);
        float ripple = 0.5 + 0.5 * sin(dist * 14.0 - uTime * 3.8 + sin(angle * 3.0 + uTime * 1.4) * 1.2);
        float scan = 0.5 + 0.5 * sin(vUv.y * 28.0 - uTime * 4.5);
        float rim = smoothstep(0.35, 0.98, dist);
        float core = exp(-dist * dist * 2.6);
        vec3 chroma = mix(uColor, vec3(0.92, 0.98, 1.0), core * 0.45 + ripple * 0.22);
        float alpha = (0.28 + 0.34 * ripple + 0.18 * rim + 0.14 * scan) * (0.45 + 0.55 * uIntensity);
        // Soft edge fade along outer border
        float edgeMask = smoothstep(1.0, 0.86, abs(p.x)) * smoothstep(1.0, 0.9, abs(p.y));
        gl_FragColor = vec4(chroma * (0.75 + 0.65 * uIntensity), clamp(alpha * edgeMask, 0.0, 0.92));
      }
    `,
  });
  const vortex = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, 2.36), vortexMat);
  vortex.position.set(0, 1.2, 0.04);
  vortex.renderOrder = 4;
  g.add(vortex);

  // Dark recess backing behind the energy curtain
  const recessMat = new THREE.MeshBasicMaterial({ color: 0x05090a });
  const recess = new THREE.Mesh(
    new THREE.PlaneGeometry(w, 2.4),
    recessMat,
  );
  recess.position.set(0, 1.2, -0.06);
  g.add(recess);

  // Header signage plaque
  const signMat = new THREE.MeshStandardMaterial({ map: opts.signTexture, roughness: 0.5, metalness: 0.06 });
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.92, 0.68),
    signMat,
  );
  signMesh.position.set(0, 3.04, 0.2);
  g.add(signMesh);

  // Local point light casting portal color onto the floor & emerging guests
  const portalLight = new THREE.PointLight(opts.colorHex, 6.5, 9.5, 1.6);
  portalLight.position.set(0, 1.65, 0.95);
  g.add(portalLight);

  return { group: g, rimMat, vortexMat, seamMat, recessMat, signMat, portalLight };
}

export interface SecretWallDoorRig {
  group: THREE.Group;
  wallLeaf: THREE.Group;
  statusMat: THREE.MeshStandardMaterial;
  maxSlide: number;
}

/**
 * Concealed Hospital Wall-Door (牆面暗門) sealing the Archive -> Exit Corridor passage (X = 14.0, Z = -4.2).
 * Matches the hospital wall texture & cutaway top-cap seamlessly when closed; retracts sideways into
 * the adjacent solid wall pocket once the Archive finale is completed.
 */
export function buildSecretWallDoor(
  wallMat: THREE.Material,
  wallCapMat: THREE.Material,
  mats: SharedMaterials,
  openingLength = 2.44,
): SecretWallDoorRig {
  const g = new THREE.Group();
  const h = 2.65;
  const thick = 0.21;

  // Recessed steel floor slide track & subtle threshold seams
  const floorRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.03, openingLength + 0.16),
    mats.darkSteel,
  );
  floorRail.position.set(0, 0.015, 0);
  g.add(floorRail);

  const trackGroove = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.038, openingLength + 0.06),
    mats.rustMetal,
  );
  trackGroove.position.set(0, 0.02, 0);
  g.add(trackGroove);

  // Subtle embedded vertical status LED strip on Archive-facing wall jamb (crimson locked -> emerald unlocked)
  const statusMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.5,
    roughness: 0.26,
  });
  const lockHousing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.14), mats.darkSteel);
  lockHousing.position.set(-0.14, 1.48, -openingLength / 2 + 0.14);
  g.add(lockHousing);
  const lockLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.07), statusMat);
  lockLed.position.set(-0.2, 1.48, -openingLength / 2 + 0.14);
  g.add(lockLed);

  // Moving concealed wall slab (recessed slightly in thickness to avoid Z-fighting inside wall pocket)
  const wallLeaf = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(thick, h, openingLength), wallMat);
  slab.position.set(0, h / 2, 0);
  slab.castShadow = true;
  slab.receiveShadow = true;
  wallLeaf.add(slab);

  const slabCap = new THREE.Mesh(new THREE.BoxGeometry(thick + 0.01, 0.05, openingLength), wallCapMat);
  slabCap.position.set(0, h + 0.025, 0);
  wallLeaf.add(slabCap);

  // Slim recessed top-rim status indicator so top-down cameras can read locked/unlocked state cleanly
  const topStatusLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.56), statusMat);
  topStatusLed.position.set(-0.04, h + 0.055, 0);
  wallLeaf.add(topStatusLed);

  // Subtle vertical mechanical seam bars on both edges of the concealed wall panel so attentive players spot the secret door
  for (const sz of [-openingLength / 2 + 0.03, openingLength / 2 - 0.03]) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(thick + 0.02, h - 0.08, 0.035), mats.darkSteel);
    seam.position.set(0, h / 2, sz);
    wallLeaf.add(seam);
  }
  // Recessed steel lock latch strip on Archive face
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.36), mats.rustMetal);
  latch.position.set(-thick / 2 - 0.008, 1.15, -openingLength / 2 + 0.36);
  wallLeaf.add(latch);

  g.add(wallLeaf);

  return { group: g, wallLeaf, statusMat, maxSlide: openingLength - 0.04 };
}

/** Composite 5-part Low-Pressure Floor Fog Emitter Nozzle (atmo_fog_1) */
export function buildFogEmitterUnit(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.3), mats.darkSteel);
  base.position.set(0, 0.12, 0);
  base.castShadow = true;
  g.add(base);

  const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.38, 10), mats.rustMetal);
  manifold.rotation.z = Math.PI / 2;
  manifold.position.set(0, 0.26, 0.04);
  g.add(manifold);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.038, 0.2, 10), mats.chromeMetal);
  nozzle.rotation.x = Math.PI / 2.4;
  nozzle.position.set(0, 0.21, 0.2);
  g.add(nozzle);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.65,
    roughness: 0.25,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), ledMat);
  led.position.set(0.16, 0.26, 0.14);
  g.add(led);

  return g;
}

/** Composite 6-part Pressurized Cryo-Fog Canister Rack (atmo_fog_2) */
export function buildCryoCanisterRack(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const skid = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.44), mats.darkSteel);
  skid.position.set(0, 0.04, 0);
  g.add(skid);

  const tankMat = new THREE.MeshStandardMaterial({
    color: 0xd4edf5,
    roughness: 0.3,
    metalness: 0.48,
  });
  for (const tx of [-0.2, 0.2]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.86, 12), tankMat);
    tank.position.set(tx, 0.51, 0);
    tank.castShadow = true;
    g.add(tank);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mats.chromeMetal);
    cap.position.set(tx, 0.94, 0);
    g.add(cap);
  }

  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.24), mats.rustMetal);
  vent.position.set(0, 0.06, 0.3);
  g.add(vent);

  const gaugeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
  });
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), gaugeMat);
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.74, 0.15);
  g.add(gauge);

  return g;
}

/** Composite 4-part Vintage 1980s Wall PA Loudspeaker (atmo_audio) */
export function buildPaSpeaker(mats: SharedMaterials): { group: THREE.Group; ledMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.14), mats.darkSteel);
  bracket.position.set(0, 0, 0.07);
  g.add(bracket);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.2), mats.rustMetal);
  cab.position.set(0, -0.02, 0.2);
  cab.rotation.x = 0.22;
  g.add(cab);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.03), mats.darkSteel);
  grille.position.set(0, -0.02, 0.31);
  grille.rotation.x = 0.22;
  g.add(grille);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.3,
    roughness: 0.3,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), ledMat);
  led.position.set(0.12, 0.06, 0.31);
  g.add(led);

  return { group: g, ledMat };
}

/** Composite 6-part Hidden Steel Wheelchair Track & Pneumatic Winch (scare_wheelchair) */
export function buildWheelchairTrackRig(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const rz of [-0.26, 0.26]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.035, 0.065), mats.darkSteel);
    rail.position.set(5.45, 0.022, 5.05 + rz);
    g.add(rail);
  }
  const groove = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.024, 0.045), mats.rustMetal);
  groove.position.set(5.45, 0.018, 5.05);
  g.add(groove);

  const winch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.46), mats.darkSteel);
  winch.position.set(3.98, 0.13, 5.05);
  g.add(winch);

  const armedMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.45,
  });
  const sensorLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.26), armedMat);
  sensorLed.position.set(3.98, 0.28, 5.05);
  g.add(sensorLed);

  return g;
}

/** Composite 4-part ICU Emergency Strobe & Alarm Box (scare_icu_monitor) */
export function buildIcuStrobeRig(mats: SharedMaterials): { group: THREE.Group; strobeMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.18), mats.darkSteel);
  box.position.set(0, 0, 0);
  g.add(box);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.06, 12), mats.chromeMetal);
  base.position.set(0, 0.17, 0);
  g.add(base);

  const strobeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.15, 12), strobeMat);
  dome.position.set(0, 0.27, 0);
  g.add(dome);

  return { group: g, strobeMat };
}

/** Composite 5-part Archive Xenon Flash Strobe Tripod Rig (scare_archive_flash) */
export function buildArchiveStrobeRig(mats: SharedMaterials): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 1.75, 8), mats.darkSteel);
  pole.position.set(0, 0.88, 0);
  g.add(pole);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 6), mats.darkSteel);
  foot.position.set(0, 0.03, 0);
  g.add(foot);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.2), mats.rustMetal);
  head.position.set(0, 1.82, 0);
  g.add(head);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.8,
    roughness: 0.15,
  });
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.04), bulbMat);
  lens.position.set(0, 1.82, 0.11);
  g.add(lens);

  return { group: g, bulbMat };
}

/** Composite 4-part Pharmacy Prescription Lightbox & UV Hint Rail (guide_pharmacy_hints) */
export function buildPharmacyLightbox(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const housing = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.46, 0.14), mats.darkSteel);
  housing.position.set(0, 0, 0);
  g.add(housing);
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xcffafe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.36), glowMat);
  face.position.set(0, 0, 0.075);
  g.add(face);
  const uvBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.055, 0.09), glowMat);
  uvBar.position.set(0, -0.27, 0.04);
  g.add(uvBar);
  return g;
}

/** Composite 4-part Illuminated Medical Clue Dossier Stand (guide_medical_clues) */
export function buildClueStand(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 1.02, 8), mats.darkSteel);
  ped.position.set(0, 0.51, 0);
  g.add(ped);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.05, 10), mats.darkSteel);
  foot.position.set(0, 0.025, 0);
  g.add(foot);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.44, 0.04), mats.agedWood);
  board.position.set(0, 1.06, 0);
  board.rotation.x = -0.55;
  g.add(board);
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.34),
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.6,
    }),
  );
  page.position.set(0, 1.08, 0.025);
  page.rotation.x = -0.55;
  g.add(page);
  return g;
}

/** Composite 7-part VIP Night Charter Velvet Carpet & Standee (biz_charter) */
export function buildVipCharterSetup(
  mats: SharedMaterials,
  vipSignTexture: THREE.CanvasTexture,
): THREE.Group {
  const g = new THREE.Group();
  const carpetMat = new THREE.MeshStandardMaterial({
    color: 0x881d2a,
    roughness: 0.9,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xd4a84f,
    roughness: 0.35,
    metalness: 0.72,
  });
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.022, 3.2), carpetMat);
  carpet.position.set(-3.2, 0.019, 23.1);
  g.add(carpet);
  for (const sx of [-0.94, 0.94]) {
    const border = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.026, 3.2), trimMat);
    border.position.set(-3.2 + sx, 0.02, 23.1);
    g.add(border);
  }

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.36), mats.darkSteel);
  standBase.position.set(-1.1, 0.04, 21.8);
  g.add(standBase);
  const standFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.48, 0.08), trimMat);
  standFrame.position.set(-1.1, 0.82, 21.8);
  g.add(standFrame);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.32),
    new THREE.MeshStandardMaterial({ map: vipSignTexture, roughness: 0.45 }),
  );
  sign.position.set(-1.1, 0.82, 21.85);
  g.add(sign);

  return g;
}

/** Composite 6-part High-Voltage Blackout Breaker Rack (special_ultimate_rig) */
export function buildUltimateBreakerRig(mats: SharedMaterials): {
  group: THREE.Group;
  arcMat: THREE.MeshStandardMaterial;
} {
  const g = new THREE.Group();
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.95, 0.42), mats.darkSteel);
  rack.position.set(0, 0.975, 0);
  rack.castShadow = true;
  g.add(rack);

  for (let i = 0; i < 3; i++) {
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 10), mats.rustMetal);
    coil.position.set(-0.26 + i * 0.26, 2.15, 0);
    g.add(coil);
  }

  const arcMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const busbar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.06), arcMat);
  busbar.position.set(0, 1.52, 0.22);
  g.add(busbar);
  const meter = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 0.06), arcMat);
  meter.position.set(0, 1.12, 0.22);
  g.add(meter);

  return { group: g, arcMat };
}

/** Composite 6-part Apothecary Double-Pan Balance Scale + Gauze Rolls (Pharmacy Counter v0.7) */
export function buildApothecaryScale(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.16), mats.darkWood);
  base.position.set(0, 0.0225, 0);
  g.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.34, 8), mats.chromeMetal);
  post.position.set(0, 0.19, 0);
  g.add(post);

  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.018), mats.chromeMetal);
  beam.position.set(0, 0.34, 0);
  beam.rotation.z = 0.06;
  g.add(beam);

  for (const sx of [-0.15, 0.15]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), mats.rustMetal);
    rod.position.set(sx, 0.25 + (sx < 0 ? -0.01 : 0.01), 0);
    g.add(rod);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.018, 12), mats.chromeMetal);
    pan.position.set(sx, 0.16 + (sx < 0 ? -0.01 : 0.01), 0);
    g.add(pan);
  }

  const gauze1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 10), mats.linenCloth);
  gauze1.position.set(0.26, 0.045, 0.05);
  g.add(gauze1);
  const gauze2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 10), mats.linenCloth);
  gauze2.position.set(0.24, 0.04, -0.06);
  gauze2.rotation.z = Math.PI / 2;
  g.add(gauze2);

  return g;
}

/** Composite 4-part Ward Bedside Nurse Call Button Panel (General Ward v0.7) */
export function buildNurseCallPanel(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.03), mats.darkSteel);
  g.add(plate);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.025, 10), mats.redEmissive);
  btn.rotation.x = Math.PI / 2;
  btn.position.set(0, 0.04, 0.02);
  g.add(btn);
  const speakerSlit = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.012), mats.rustMetal);
  speakerSlit.position.set(0, -0.05, 0.018);
  g.add(speakerSlit);
  return g;
}

/** Composite Vintage Hospital Vaccine Cold-Storage Refrigerator (Pharmacy SW Corner) */
export function buildMedicineFridge(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xa4b5b0,
    roughness: 0.45,
    metalness: 0.28,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x1e5c78,
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.2,
    transparent: true,
    opacity: 0.55,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.96, 0.72), bodyMat);
  body.position.set(0, 0.98, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Dark insulated interior cavity visible through upper display window
  const innerBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.06), mats.darkSteel);
  innerBack.position.set(0, 1.32, 0.31);
  g.add(innerBack);

  // 3 illuminated cold-storage shelves packed with cold vaccine vials
  for (let row = 0; row < 3; row++) {
    const sy = 0.98 + row * 0.32;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.025, 0.12), mats.chromeMetal);
    shelf.position.set(0, sy, 0.34);
    g.add(shelf);
    for (let v = 0; v < 5; v++) {
      const vial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.026, 0.11, 8),
        v % 2 === 0 ? mats.coldFluorescent : mats.amberGlass,
      );
      vial.position.set(-0.26 + v * 0.13, sy + 0.065, 0.35);
      g.add(vial);
    }
  }

  // Upper glass display door & frame + lower solid steel freezer door
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.02), glassMat);
  glassPane.position.set(0, 1.32, 0.375);
  g.add(glassPane);

  const lowerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 0.04), mats.chromeMetal);
  lowerDoor.position.set(0, 0.4, 0.36);
  g.add(lowerDoor);

  const handleUpper = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.05), mats.darkSteel);
  handleUpper.position.set(0.36, 1.28, 0.39);
  g.add(handleUpper);
  const handleLower = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.24, 0.05), mats.darkSteel);
  handleLower.position.set(0.36, 0.56, 0.39);
  g.add(handleLower);

  // Cold-chain temperature LED strip on top header
  const tempLed = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.03), mats.coldFluorescent);
  tempLed.position.set(0, 1.88, 0.365);
  g.add(tempLed);

  // Stacked saline / medical supply cartons resting on top of the fridge
  const topBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.34), mats.agedWood);
  topBox1.position.set(-0.18, 2.08, -0.04);
  topBox1.rotation.y = 0.08;
  g.add(topBox1);
  const topBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.28), mats.mattressWhite);
  topBox2.position.set(0.24, 2.05, 0.06);
  topBox2.rotation.y = -0.14;
  g.add(topBox2);

  return g;
}

/** Composite Tall 12-Drawer Controlled-Narcotics Apothecary Cabinet (Pharmacy NW Corner) */
export function buildApothecaryCabinet(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.98, 0.52), mats.darkWood);
  shell.position.set(0, 0.99, 0);
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  // 4 rows x 3 columns of labeled medicine drawers (two pulled slightly open)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const dx = -0.35 + col * 0.35;
      const dy = 0.32 + row * 0.42;
      const ajar = (row === 2 && col === 1) || (row === 1 && col === 2) ? 0.12 : 0;
      const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.35, 0.05 + ajar), mats.agedWood);
      drawer.position.set(dx, dy, 0.26 + ajar * 0.5);
      g.add(drawer);

      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.035), mats.chromeMetal);
      pull.position.set(dx, dy + 0.03, 0.295 + ajar);
      g.add(pull);

      const labelTag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.012), mats.paperSheet);
      labelTag.position.set(dx, dy - 0.06, 0.288 + ajar);
      g.add(labelTag);
    }
  }

  // Controlled-substance red lock status indicator & amber bottles on top
  const lockLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.04), mats.redEmissive);
  lockLed.position.set(0, 1.92, 0.27);
  g.add(lockLed);

  for (let b = 0; b < 3; b++) {
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.24, 10), mats.amberGlass);
    jug.position.set(-0.34 + b * 0.22, 2.1, -0.02);
    g.add(jug);
  }
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.28), mats.mattressWhite);
  box.position.set(0.34, 2.08, 0.02);
  g.add(box);

  return g;
}

/** Composite 2-Tier Stainless Compounding & Dispensing Trolley with Reagent Flasks (Pharmacy SE) */
export function buildPharmacyTrolley(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  // 4 tubular steel corner posts + casters
  for (const px of [-0.48, 0.48]) {
    for (const pz of [-0.26, 0.26]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.88, 8), mats.chromeMetal);
      post.position.set(px, 0.48, pz);
      g.add(post);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 8), mats.darkSteel);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(px, 0.045, pz);
      g.add(wheel);
    }
  }
  // 2 stainless trays + push handle
  for (const ty of [0.24, 0.86]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.56), mats.chromeMetal);
    tray.position.set(0, ty, 0);
    tray.castShadow = true;
    tray.receiveShadow = true;
    g.add(tray);
  }
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8), mats.chromeMetal);
  handleBar.rotation.x = Math.PI / 2;
  handleBar.position.set(-0.54, 0.98, 0);
  g.add(handleBar);

  // Top tray props: glass reagent flasks, amber carboy, kidney dish & pill bottle
  const carboy = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.24, 10), mats.amberGlass);
  carboy.position.set(-0.28, 1.0, -0.08);
  g.add(carboy);
  const flask1 = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 10), mats.oxygenGreen);
  flask1.position.set(-0.04, 0.97, 0.08);
  g.add(flask1);
  const flask2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), mats.coldFluorescent);
  flask2.position.set(0.14, 0.96, -0.06);
  g.add(flask2);
  const kidneyDish = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.14), mats.mattressWhite);
  kidneyDish.position.set(0.32, 0.9, 0.1);
  g.add(kidneyDish);
  const pillBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.12, 8), mats.amberGlass);
  pillBottle.position.set(0.32, 0.96, -0.14);
  g.add(pillBottle);

  // Lower shelf: stacked medical gauze & saline cartons
  const lowerBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.36), mats.agedWood);
  lowerBox1.position.set(-0.2, 0.38, 0);
  g.add(lowerBox1);
  const lowerBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.34), mats.linenCloth);
  lowerBox2.position.set(0.24, 0.37, 0.02);
  g.add(lowerBox2);

  return g;
}

/** Composite Wall-Mounted Glass-Front Emergency Medicine & Poison Cabinet */
export function buildWallMedicineCabinet(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.24), mats.mattressWhite);
  box.castShadow = true;
  g.add(box);

  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.6, 0.04), mats.darkSteel);
  inner.position.set(0, 0, 0.105);
  g.add(inner);

  // Red cross badge on door frame + amber reagent bottles inside
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.02), mats.redEmissive);
  crossH.position.set(0, 0.22, 0.13);
  g.add(crossH);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.16, 0.02), mats.redEmissive);
  crossV.position.set(0, 0.22, 0.13);
  g.add(crossV);

  const midShelf = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.02, 0.12), mats.chromeMetal);
  midShelf.position.set(0, -0.04, 0.09);
  g.add(midShelf);

  for (let i = 0; i < 4; i++) {
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.03, 0.12, 8),
      i % 2 === 0 ? mats.amberGlass : mats.oxygenGreen,
    );
    bottle.position.set(-0.24 + i * 0.16, -0.22, 0.11);
    g.add(bottle);
  }

  return g;
}

/** Composite Pharmaceutical Shipping Crate Stack + Amber Chemical Jug + Red Biohazard Pedal Bin */
export function buildMedicalSupplyStack(
  mats: SharedMaterials,
  withBioBin = true,
): THREE.Group {
  const g = new THREE.Group();
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x7a654a, roughness: 0.88 });
  const binRedMat = new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.55, metalness: 0.18 });

  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.44), crateMat);
  c1.position.set(0, 0.18, 0);
  c1.castShadow = true;
  c1.receiveShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.38), mats.mattressWhite);
  c2.position.set(0.04, 0.51, -0.02);
  c2.rotation.y = 0.16;
  c2.castShadow = true;
  g.add(c2);

  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.28, 10), mats.amberGlass);
  jug.position.set(-0.1, 0.8, 0.02);
  g.add(jug);

  if (withBioBin) {
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.5, 10), binRedMat);
    bin.position.set(0.48, 0.25, 0.04);
    bin.castShadow = true;
    g.add(bin);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.04, 10), mats.darkSteel);
    lid.position.set(0.48, 0.51, 0.04);
    g.add(lid);
  }

  return g;
}

/** Composite Vintage Steel Swivel Pharmacist Stool */
export function buildPharmacistStool(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.055, 12), mats.darkWood);
  seat.position.set(0, 0.56, 0);
  seat.castShadow = true;
  g.add(seat);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.46, 8), mats.chromeMetal);
  stem.position.set(0, 0.31, 0);
  g.add(stem);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 6, 14), mats.rustMetal);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.19, 0);
  g.add(ring);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6), mats.darkSteel);
    leg.position.set(Math.cos(ang) * 0.11, 0.09, Math.sin(ang) * 0.11);
    leg.rotation.z = -Math.cos(ang) * 0.48;
    leg.rotation.x = Math.sin(ang) * 0.48;
    g.add(leg);
  }

  return g;
}

/** Leaning folded wooden-frame Hub signboard + spare cardboard storage boxes (總大廳角落佈置) */
export function buildFoldedSignboardCorner(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const panelFront = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.96, 0.04), mats.agedWood);
  panelFront.position.set(0, 0.48, 0.12);
  panelFront.rotation.x = -0.18;
  panelFront.castShadow = true;
  g.add(panelFront);

  const panelBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.96, 0.04), mats.darkWood);
  panelBack.position.set(0, 0.48, -0.12);
  panelBack.rotation.x = 0.18;
  g.add(panelBack);

  const boardFace = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.015), mats.darkSteel);
  boardFace.position.set(0, 0.52, 0.15);
  boardFace.rotation.x = -0.18;
  g.add(boardFace);

  const noticeSheet = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.012), mats.paperSheet);
  noticeSheet.position.set(0, 0.54, 0.162);
  noticeSheet.rotation.x = -0.18;
  g.add(noticeSheet);

  const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.38), mats.agedWood);
  box1.position.set(0.58, 0.17, -0.06);
  box1.rotation.y = 0.15;
  box1.castShadow = true;
  g.add(box1);

  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.32), mats.paperSheet);
  box2.position.set(0.56, 0.48, -0.05);
  box2.rotation.y = -0.22;
  g.add(box2);

  return g;
}

/** Scattered torn cloth strips & coiled twine rope bundle (布條與捆綁布繩) */
export function buildClothScrapBundle(mats: SharedMaterials, withTwine = true): THREE.Group {
  const g = new THREE.Group();
  const stripConfigs: [number, number, number, number, number][] = [
    [0.44, 0.016, 0.13, 0, 0.32],
    [0.36, 0.018, 0.11, 0.14, -0.58],
    [0.28, 0.02, 0.14, -0.12, 1.05],
  ];
  stripConfigs.forEach(([w, h, d, ox, ry], i) => {
    const s = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      i % 2 === 0 ? mats.linenCloth : mats.hospitalBlanket,
    );
    s.position.set(ox, h / 2 + 0.008, (i - 1) * 0.08);
    s.rotation.y = ry;
    g.add(s);
  });

  if (withTwine) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 12), mats.agedWood);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(0.24, 0.028, 0.16);
    g.add(coil);
  }
  return g;
}

/** Industrial overhead steel cable tray with side rails, cross rungs & power conduit (鋼纜橋架) */
export function buildOverheadCableTray(length: number, mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const rz of [-0.16, 0.16]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.055, 0.03), mats.darkSteel);
    rail.position.set(0, 0, rz);
    g.add(rail);
  }
  const rungCount = Math.max(2, Math.floor(length / 0.65));
  for (let i = 0; i < rungCount; i++) {
    const rx = -length / 2 + 0.3 + (i / Math.max(1, rungCount - 1)) * Math.max(0.1, length - 0.6);
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, 0.32), mats.rustMetal);
    rung.position.set(rx, -0.018, 0);
    g.add(rung);
  }
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, length, 8), mats.chromeMetal);
  cable.rotation.z = Math.PI / 2;
  cable.position.set(0, 0.012, -0.05);
  g.add(cable);
  return g;
}





