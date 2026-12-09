import * as THREE from 'three';
import {
  addPerimeterWalls, addFogPlume, mkBox, mkCyl, mkSphere, mkBeam,
  matBrass, matDarkSteel, matRust, matOldWood, matPeelingPaint,
  teakDeckTex, fogSpriteTex,
} from './venueKit';

/**
 * v10.0 沉沒深海郵輪 (Sunken Abyssal Liner)
 * Tilted teak promenade deck, derelict grand ballroom with suspended chandelier,
 * abyssal porthole corridor with pulsing ocean caustics, glowing boiler room,
 * captain's bridge with radar helm, deep-teal exit portal.
 */
export function buildCruiseWing(scene: THREE.Scene): {
  root: THREE.Group;
  abyssLight: THREE.PointLight;
  boilerLight: THREE.PointLight;
  chandelier: THREE.Mesh;
  fogPlumes: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.name = 'v100_cruise_wing';
  root.visible = false;

  // --- Floor: aged teak deck planks ---
  const floorMat = new THREE.MeshStandardMaterial({ map: teakDeckTex('#111b21', 2, 6), roughness: 0.85 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // --- Hull walls: dark riveted steel（素面深鋼 + 橫向樑帶，避免木板貼圖與金屬材質語義矛盾）---
  const hullMat = matDarkSteel();
  addPerimeterWalls(root, hullMat, 4.4);
  const brass = matBrass();
  const darkSteel = matDarkSteel();
  const rust = matRust();
  // 壓暗 RoomEnvironment 工作室高光，配合沉沒廢船氛圍（僅調本地實例，不影響他 wing）
  hullMat.envMapIntensity = 0.5;
  brass.envMapIntensity = 0.55;
  darkSteel.envMapIntensity = 0.5;
  rust.envMapIntensity = 0.45;
  // 艙壁橫向加強樑：西、東、北三面各一道腰樑
  mkBox(0.1, 0.12, 30, rust, -12.95, 1.5, -1.5, root);
  mkBox(0.1, 0.12, 30, rust, 9.95, 1.5, -1.5, root);
  mkBox(24, 0.12, 0.1, rust, -1.5, 1.5, -15.95, root);
  const oldWood = matOldWood();
  const fogPlumes: THREE.Mesh[] = [];
  const fogGeo = new THREE.PlaneGeometry(4, 4);

  // 1. Portholes along port & starboard hulls
  // 舷窗玻璃為介電質：金屬度歸零，壓暗環境反射保留潮濕玻璃光澤
  const portholeMat = new THREE.MeshStandardMaterial({ color: 0x0f2d38, emissive: 0x14b8a6, emissiveIntensity: 0.85, roughness: 0.2, metalness: 0.0 });
  portholeMat.envMapIntensity = 0.4;
  for (const pz of [6.5, 1.5, -3.5, -8.5]) {
    for (const px of [-12.95, 9.95]) {
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), portholeMat);
      glass.position.set(px, 2.1, pz);
      glass.rotation.y = px < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(glass);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 8, 20), brass);
      rim.position.set(px, 2.1, pz);
      rim.rotation.y = px < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(rim);
      // rivet ring around the porthole
      for (let r = 0; r < 6; r++) {
        const a = (r / 6) * Math.PI * 2;
        mkSphere(0.035, 6, darkSteel, px, 2.1 + Math.cos(a) * 0.72, pz + Math.sin(a) * 0.72, root);
      }
    }
  }

  // 2. Grand ballroom columns + crystal chandelier (center -1.5, -3.2)
  for (const [cx, cz] of [[-5.6, -0.5], [2.6, -0.5], [-5.6, -6.0], [2.6, -6.0]] as const) {
    mkCyl(0.32, 0.36, 4.2, 12, brass, cx, 2.1, cz, root);
    mkCyl(0.42, 0.42, 0.18, 12, brass, cx, 0.12, cz, root);   // base
    mkCyl(0.4, 0.34, 0.18, 12, brass, cx, 4.15, cz, root);    // capital
  }
  // Dance floor inset：深色柚木貼面 + 黃銅鑲邊
  // 舞池木地板為介電質：金屬壓低，保留漆面微反光
  const danceFloor = mkBox(5.0, 0.04, 5.0, new THREE.MeshStandardMaterial({ map: teakDeckTex('#18242a', 2, 2), roughness: 0.4, metalness: 0.05 }), -1.5, 0.03, -3.2, root);
  danceFloor.name = 'cruise_dance_floor';
  mkBox(5.2, 0.05, 0.12, brass, -1.5, 0.04, -0.75, root);
  mkBox(5.2, 0.05, 0.12, brass, -1.5, 0.04, -5.65, root);
  mkBox(0.12, 0.05, 5.2, brass, -4.05, 0.04, -3.2, root);
  mkBox(0.12, 0.05, 5.2, brass, 1.05, 0.04, -3.2, root);

  // Chandelier: hanging chain + canopy + brass ring + crystal core（chandelier 為回傳錨點 Mesh，垂珠掛為其子物件跟隨旋轉浮沉）
  mkBeam([-1.5, 4.4, -3.2], [-1.5, 3.7, -3.2], 0.03, brass, root);
  mkCyl(0.28, 0.34, 0.12, 12, brass, -1.5, 3.78, -3.2, root); // 頂盤
  // 水晶核心為介電質：低金屬度、低粗糙度保留玻璃微光，壓弱環境高光
  const chandelierMat = new THREE.MeshStandardMaterial({ color: 0xe2f7f5, emissive: 0x2dd4bf, emissiveIntensity: 0.75, metalness: 0.1, roughness: 0.15 });
  chandelierMat.envMapIntensity = 0.6;
  const chandelier = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 1),
    chandelierMat,
  );
  chandelier.position.set(-1.5, 3.25, -3.2);
  root.add(chandelier);
  const crystalRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 24), brass);
  crystalRing.position.set(-1.5, 3.35, -3.2);
  crystalRing.rotation.x = Math.PI / 2;
  root.add(crystalRing);
  // Crystal drops around the core：子座標掛載，避免與核心穿插並跟隨燈體動態
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    mkSphere(0.08, 6, chandelier.material as THREE.Material, Math.cos(a) * 0.62, -0.28, Math.sin(a) * 0.62, chandelier);
  }
  // 吊燈向下靜態微弱體積光束（不接每幀動態，隨 root 釋放；開放圓錐 + 關閉深度寫入）
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false });
  const lightBeam = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.2, 16, 1, true), beamMat);
  lightBeam.position.set(-1.5, 1.65, -3.2);
  lightBeam.renderOrder = 3;
  root.add(lightBeam);

  // 3. Boiler room tanks (East X = 6.8, Z = -7.8 / -11.2)
  const boilerMat = new THREE.MeshStandardMaterial({ color: 0x2a1c1a, metalness: 0.65, roughness: 0.55 });
  boilerMat.envMapIntensity = 0.5;
  const furnaceGlowMat = new THREE.MeshStandardMaterial({ color: 0x1a0d08, emissive: 0xf97316, emissiveIntensity: 1.1, roughness: 0.5 });
  for (const bz of [-7.8, -11.2]) {
    mkCyl(1.0, 1.05, 0.18, 14, rust, 6.8, 0.09, bz, root);          // 地基台座
    mkCyl(0.9, 0.9, 3.0, 14, boilerMat, 6.8, 1.65, bz, root);
    mkCyl(0.95, 0.95, 0.16, 14, rust, 6.8, 3.15, bz, root);         // top band
    mkCyl(0.95, 0.95, 0.16, 14, rust, 6.8, 0.22, bz, root);         // bottom band
    // smokestack（高度收進牆高 4.4 以內，避免突出牆沿）
    mkCyl(0.18, 0.18, 1.2, 10, darkSteel, 6.8, 3.75, bz, root);
    // 爐門 + 橙色發光內窗（朝向廳內西側）
    mkBox(0.08, 0.6, 0.5, boilerMat, 5.95, 0.9, bz, root);
    const furnace = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), furnaceGlowMat);
    furnace.position.set(5.9, 0.9, bz);
    furnace.rotation.y = -Math.PI / 2;
    root.add(furnace);
    // valve wheel
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12), brass);
    valve.position.set(5.9, 1.6, bz);
    valve.rotation.y = Math.PI / 2;
    root.add(valve);
  }
  // Pipe runs between boilers
  mkBeam([6.8, 2.4, -7.8], [6.8, 2.4, -11.2], 0.08, darkSteel, root);
  mkBeam([6.8, 1.0, -7.8], [6.8, 1.0, -11.2], 0.06, rust, root);

  // 4. Captain's bridge helm & sonar (North center -1.5, -13.2)
  mkBox(4.4, 1.0, 1.4, darkSteel, -1.5, 0.5, -13.2, root);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 16), brass);
  wheel.position.set(-1.5, 1.32, -12.4);
  root.add(wheel);
  // wheel spokes + handles
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    mkBeam([-1.5, 1.32, -12.4], [-1.5 + Math.cos(a) * 0.42, 1.32 + Math.sin(a) * 0.42, -12.4], 0.03, brass, root);
  }
  const sonarScreen = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 16),
    new THREE.MeshStandardMaterial({ color: 0x052e2b, emissive: 0x2dd4bf, emissiveIntensity: 1.2 }),
  );
  sonarScreen.position.set(0.1, 1.25, -12.48);
  root.add(sonarScreen);
  // Ship's bell
  mkCyl(0.16, 0.2, 0.22, 10, brass, -3.2, 1.1, -12.5, root);

  // 5. West porthole corridor benches（補西側長廊密度）
  for (const bz of [2.0, -6.0]) {
    mkBox(0.5, 0.1, 1.6, oldWood, -12.2, 0.45, bz, root);
    mkBox(0.08, 0.5, 1.6, oldWood, -12.55, 0.75, bz, root); // 靠牆靠背
    mkBox(0.08, 0.42, 0.08, darkSteel, -12.4, 0.21, bz - 0.6, root);
    mkBox(0.08, 0.42, 0.08, darkSteel, -12.0, 0.21, bz + 0.6, root);
  }

  // 6. Deck clutter: life rings, crates, coiled rope, overturned chairs
  const lifeMat = matPeelingPaint(0xb23a2e);
  for (const [lx, lz, side] of [[-12.7, 4.0, -1], [9.7, 2.0, 1]] as const) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 8, 16), lifeMat);
    ring.position.set(lx, 1.6, lz);
    ring.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(ring);
    // 牆面掛鉤支架
    mkBeam([side < 0 ? -13.0 : 10.0, 1.6, lz], [lx, 1.6, lz], 0.03, darkSteel, root);
  }
  // 固定落點木箱（避開座椅列、救生圈與繩圈通道，不再用隨機落點）
  const crateSpots: [number, number][] = [[-10.2, 8.6], [-8.8, 9.8], [8.4, 8.8], [7.4, 10.2], [-6.4, 9.6]];
  crateSpots.forEach(([cx, cz], i) => {
    const crate = mkBox(0.7, 0.7, 0.7, oldWood, cx, 0.35, cz, root);
    crate.rotation.y = (i % 3) * 0.2;
  });
  // Coiled rope（粗纖維質感，改用舊木/粗糙材質語義）
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 6, 16), oldWood);
  rope.position.set(3.0, 0.06, 6.0);
  rope.rotation.x = Math.PI / 2;
  root.add(rope);
  // Overturned deck chairs（補椅腳分件）
  for (let i = 0; i < 3; i++) {
    const chair = new THREE.Group();
    mkBox(0.5, 0.08, 0.5, oldWood, 0, 0.3, 0, chair);
    mkBox(0.5, 0.5, 0.08, oldWood, 0, 0.5, -0.2, chair);
    mkBox(0.06, 0.28, 0.06, darkSteel, -0.2, 0.14, -0.18, chair);
    mkBox(0.06, 0.28, 0.06, darkSteel, 0.2, 0.14, -0.18, chair);
    chair.position.set(-4 + i * 1.6, 0.15, 4.0);
    chair.rotation.z = 0.6;
    root.add(chair);
  }
  // 南側甲板纜樁
  for (const [bx, bz] of [[-8.0, 9.6], [5.6, 9.8]] as const) {
    mkCyl(0.14, 0.16, 0.5, 10, darkSteel, bx, 0.25, bz, root);
    mkBeam([bx - 0.22, 0.42, bz], [bx + 0.22, 0.42, bz], 0.05, darkSteel, root);
  }

  // Exit portal
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x14b8a6, emissiveIntensity: 1.5 }),
  );
  portalRing.position.set(-9.5, 1.35, -13.8);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  // --- Lights ---
  const abyssLight = new THREE.PointLight(0x2dd4bf, 13, 22, 1.4);
  abyssLight.position.set(-1.5, 3.6, -3.2);
  root.add(abyssLight);

  const boilerLight = new THREE.PointLight(0xf97316, 10, 16, 1.5);
  boilerLight.position.set(6.4, 2.8, -9.5);
  root.add(boilerLight);

  const deckLight = new THREE.PointLight(0x5eead4, 9, 15, 1.5);
  deckLight.position.set(-3.2, 3.3, 7.6);
  root.add(deckLight);

  // --- Abyssal fog ---
  const fogTex = fogSpriteTex();
  for (let i = 0; i < 4; i++) {
    const fm = new THREE.MeshBasicMaterial({
      map: fogTex, color: 0x8fc8c0, transparent: true, opacity: 0.15,
      depthWrite: false, side: THREE.DoubleSide,
    });
    const plume = addFogPlume(root, fogGeo, fm, -10 + Math.random() * 18, -12 + Math.random() * 20, i * 1.6);
    fogPlumes.push(plume);
  }

  scene.add(root);
  return { root, abyssLight, boilerLight, chandelier, fogPlumes };
}
