import * as THREE from 'three';
import {
  addPerimeterWalls, addFogPlume, mkBox, mkCyl, mkSphere, mkBeam,
  matDarkSteel, matRailSteel, matRust, matOldWood, matPeelingPaint, matDarkVoid,
  concreteFloorTex, brickWallTex, hazardStripeTex, fogSpriteTex,
} from './venueKit';

/**
 * v7.0 廢棄地鐵站 (Abandoned Subway Station)
 * Rusted turnstiles, tiled platform with yellow safety strip, sunken dual-rail bed,
 * derelict ghost subway car with flickering lamps and pulsing headlights,
 * underground dispatch room, electric-blue exit portal.
 */
export function buildSubwayWing(scene: THREE.Scene): {
  root: THREE.Group;
  headlightMat: THREE.MeshStandardMaterial;
  carInteriorLight: THREE.PointLight;
  signalLight: THREE.PointLight;
  fogPlumes: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.name = 'v70_subway_wing';
  root.visible = false;

  // --- Floor: damp stained concrete ---
  const floorMat = new THREE.MeshStandardMaterial({ map: concreteFloorTex('#141a1e', 4, 5), roughness: 0.9 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // --- Walls: damp brick block ---
  const wallMat = new THREE.MeshStandardMaterial({ map: brickWallTex('#222b31', '#12181c', 3, 1), roughness: 0.92 });
  addPerimeterWalls(root, wallMat, 4.4);

  const darkSteel = matDarkSteel();
  const rail = matRailSteel();
  const rust = matRust();
  // 壓暗 RoomEnvironment 工作室高光，配合潮濕廢棄車站氛圍（僅調本地實例，不影響他 wing）
  darkSteel.envMapIntensity = 0.5;
  rail.envMapIntensity = 0.55;
  rust.envMapIntensity = 0.45;
  const voidMat = matDarkVoid();
  const fogPlumes: THREE.Mesh[] = [];
  const fogGeo = new THREE.PlaneGeometry(4, 4);

  // 1. Rusted turnstiles (concourse, Z = 8.4)
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 });
  for (const tx of [-7.2, -5.4, -1.2, 0.6, 2.4]) {
    mkBox(0.32, 1.0, 1.15, darkSteel, tx, 0.5, 8.4, root);
    mkBox(0.28, 0.5, 0.06, rust, tx, 0.75, 7.8, root); // arm
    mkBox(0.18, 0.08, 0.12, ledMat, tx, 1.04, 8.95, root);
    mkBox(0.4, 0.08, 1.3, darkSteel, tx, 1.02, 8.4, root); // top cap
  }

  // 2. Platform yellow safety strip + support columns
  const safetyMat = new THREE.MeshStandardMaterial({ map: hazardStripeTex('#d9a11e', '#3a2c08', 1, 8), emissive: 0x785509, emissiveIntensity: 0.25, roughness: 0.7 });
  const safetyStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 20.5), safetyMat);
  safetyStrip.rotation.x = -Math.PI / 2;
  safetyStrip.position.set(1.45, 0.03, -4.0);
  root.add(safetyStrip);

  const pillarMat = matPeelingPaint(0x2a353d);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xbfe6f5, emissive: 0x93c5fd, emissiveIntensity: 0.7, roughness: 0.4 });
  const pillarZ = [3.5, -1.5, -6.5, -11.5];
  for (const pz of pillarZ) {
    mkBox(0.65, 4.2, 0.65, pillarMat, -6.8, 2.1, pz, root);
    mkBox(0.8, 0.12, 0.8, darkSteel, -6.8, 4.2, pz, root); // capital
  }
  // 站台吊燈：三根柱列懸掛冷色燈罩（僅裝飾，不接 animator 動態）
  for (const pz of [3.5, -1.5, -6.5]) {
    mkBeam([-6.8, 4.2, pz], [-6.8, 3.7, pz], 0.03, darkSteel, root);
    mkCyl(0.16, 0.22, 0.24, 10, lampMat, -6.8, 3.58, pz, root);
    mkSphere(0.1, 8, lampMat, -6.8, 3.42, pz, root);
  }

  // 3. Sunken railbed: sleepers + twin rails + third rail (East track X = 2.8..5.2)
  mkBox(7.2, 0.12, 24.0, new THREE.MeshStandardMaterial({ color: 0x0b0f12, roughness: 0.96 }), 4.8, 0.02, -4.0, root);
  const sleeperMat = matOldWood();
  for (let i = 0; i < 18; i++) {
    mkBox(2.8, 0.08, 0.22, sleeperMat, 4.0, 0.1, -15.2 + i * 1.3, root);
  }
  for (const rx of [2.8, 5.2]) {
    mkBox(0.12, 0.14, 24.0, rail, rx, 0.18, -4.0, root);
  }
  // 第三軌（供電軌，東側遠離輪對）
  mkBox(0.1, 0.1, 24.0, rail, 6.05, 0.16, -4.0, root);

  // 4. Derelict ghost subway car (X = 4.0, Z = -4.2)
  const carHullMat = new THREE.MeshStandardMaterial({ color: 0x26323b, metalness: 0.35, roughness: 0.7 });
  carHullMat.envMapIntensity = 0.5;
  mkBox(2.7, 2.45, 13.6, carHullMat, 4.0, 1.42, -4.2, root);
  // Curved roof rib
  const roof = mkCyl(1.35, 1.35, 13.6, 12, carHullMat, 4.0, 2.6, -4.2, root);
  roof.rotation.x = Math.PI / 2;
  roof.scale.z = 0.35;
  // 車頂空調機箱
  mkBox(1.2, 0.35, 3.0, darkSteel, 4.0, 2.95, -4.2, root);

  const windowMat = new THREE.MeshStandardMaterial({ color: 0x102530, emissive: 0x38bdf8, emissiveIntensity: 0.5, roughness: 0.3 });
  for (const wz of [-8.8, -5.6, -2.4, 0.8]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.95), windowMat);
    win.position.set(2.656, 1.72, wz);
    win.rotation.y = -Math.PI / 2;
    root.add(win);
    // 四邊細窗框（上下橫框 + 兩側豎框），不再用實心方塊遮擋窗面
    mkBox(0.06, 0.08, 2.3, darkSteel, 2.66, 2.22, wz, root);
    mkBox(0.06, 0.08, 2.3, darkSteel, 2.66, 1.22, wz, root);
    mkBox(0.06, 1.1, 0.08, darkSteel, 2.66, 1.72, wz - 1.11, root);
    mkBox(0.06, 1.1, 0.08, darkSteel, 2.66, 1.72, wz + 1.11, root);
  }
  // Sliding doors along the platform side
  for (const dz of [-7.2, -0.8]) {
    mkBox(0.08, 2.0, 1.4, darkSteel, 2.62, 1.2, dz, root);
  }
  // Bogie wheels
  for (const wz of [-9.5, -5.0, -0.5, 3.5]) {
    for (const wx of [3.2, 4.8]) {
      const wheel = mkCyl(0.28, 0.28, 0.12, 10, voidMat, wx, 0.35, wz, root);
      wheel.rotation.z = Math.PI / 2;
    }
  }

  // Twin ghost headlights + bezel rings
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.6, roughness: 0.2,
  });
  for (const hx of [3.25, 4.75]) {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 8, 18), darkSteel);
    bezel.position.set(hx, 1.08, 2.615);
    root.add(bezel);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), headlightMat);
    hl.position.set(hx, 1.08, 2.625);
    root.add(hl);
  }
  // 頭燈體積光束：兩束向南展開的透明 frustum（隨 root 釋放，不接 animator）
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x9be8ff, transparent: true, opacity: 0.06,
    depthWrite: false, side: THREE.DoubleSide,
  });
  for (const hx of [3.25, 4.75]) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.55, 3.2, 12, 1, true), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(hx, 1.08, 4.3);
    root.add(beam);
  }

  // 5. Dispatch control console (Northwest X = -9.6, Z = -10.5)
  mkBox(2.4, 0.95, 3.8, darkSteel, -9.6, 0.48, -10.5, root);
  mkBox(0.2, 0.75, 2.2, new THREE.MeshStandardMaterial({ color: 0x0c1921, emissive: 0x0ea5e9, emissiveIntensity: 0.7, roughness: 0.35 }), -10.1, 1.35, -10.5, root);
  // Button panel
  mkBox(0.25, 0.3, 1.6, darkSteel, -9.0, 1.0, -10.5, root);
  for (let i = 0; i < 5; i++) {
    mkSphere(0.05, 6, new THREE.MeshStandardMaterial({ color: i % 2 ? 0xef4444 : 0x38bdf8, emissive: i % 2 ? 0xef4444 : 0x38bdf8, emissiveIntensity: 0.6, roughness: 0.35 }), -8.86, 1.05, -11.1 + i * 0.3, root);
  }

  // Platform benches + ad lightboxes
  const benchWood = matOldWood();
  for (const bz of [2.0, -3.0, -8.0]) {
    mkBox(1.8, 0.12, 0.5, benchWood, -5.4, 0.5, bz, root);
    mkBox(1.8, 0.5, 0.1, benchWood, -5.4, 0.8, bz - 0.25, root);
    mkBox(0.08, 0.45, 0.08, darkSteel, -6.2, 0.25, bz, root);
    mkBox(0.08, 0.45, 0.08, darkSteel, -4.6, 0.25, bz, root);
  }
  const adBox = new THREE.MeshStandardMaterial({ color: 0x1a2a30, emissive: 0x0ea5e9, emissiveIntensity: 0.35, roughness: 0.4 });
  for (const az of [1.0, -5.0, -10.0]) {
    mkBox(0.1, 1.95, 1.35, darkSteel, -12.93, 2.0, az, root); // 背框
    mkBox(0.08, 1.8, 1.2, adBox, -12.88, 2.0, az, root);
  }

  // 西牆售票機（大堂中段，牆邊）：機身＋微光螢幕＋投幣口
  const vendingScreenMat = new THREE.MeshStandardMaterial({ color: 0x0c1921, emissive: 0x0ea5e9, emissiveIntensity: 0.5, roughness: 0.35 });
  mkBox(0.7, 1.7, 0.6, darkSteel, -12.7, 0.85, 4.5, root);
  mkBox(0.06, 0.5, 0.35, vendingScreenMat, -12.34, 1.25, 4.5, root);
  mkBox(0.06, 0.08, 0.2, rust, -12.34, 0.85, 4.5, root);

  // Scattered newspapers / debris（限定站台側，不落入軌道床）
  const paperMat = matPeelingPaint(0xc9b89a);
  for (let i = 0; i < 20; i++) {
    const scrap = mkBox(0.16, 0.015, 0.12, paperMat, -11 + Math.random() * 12, 0.03, -13 + Math.random() * 24, root);
    scrap.rotation.y = Math.random() * Math.PI;
  }
  // Dropped cable along the platform edge
  mkBeam([-11.0, 0.05, 3.0], [-2.0, 0.05, 1.0], 0.03, rust, root);
  // 東牆電纜橫架＋支架（補東側軌道帶空間層次）
  mkBeam([9.75, 3.4, 6.0], [9.75, 3.4, -12.0], 0.05, darkSteel, root);
  mkBeam([10.0, 3.4, 6.0], [9.75, 3.4, 6.0], 0.04, rust, root);
  mkBeam([10.0, 3.4, -6.0], [9.75, 3.4, -6.0], 0.04, rust, root);

  // Tunnel mouth at the north end: dark opening + steel portal frame
  mkBox(3.0, 2.6, 0.6, new THREE.MeshStandardMaterial({ color: 0x07090b, roughness: 0.99 }), 4.0, 1.3, -15.9, root);
  mkBox(0.3, 2.8, 0.5, darkSteel, 2.35, 1.4, -15.9, root);
  mkBox(0.3, 2.8, 0.5, darkSteel, 5.65, 1.4, -15.9, root);
  mkBox(3.6, 0.35, 0.5, darkSteel, 4.0, 2.75, -15.9, root);
  // 號誌機：側邊殼體 + 紅色發光球（對應 signalLight）
  const signalMat = new THREE.MeshStandardMaterial({ color: 0x3a1414, emissive: 0xef4444, emissiveIntensity: 0.9, roughness: 0.4 });
  mkBox(0.18, 0.5, 0.28, darkSteel, 5.8, 2.3, -15.4, root);
  mkSphere(0.11, 8, signalMat, 5.7, 2.3, -15.25, root);

  // Exit portal
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 }),
  );
  portalRing.position.set(-9.5, 1.35, -14.2);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  // --- Lights ---
  const carInteriorLight = new THREE.PointLight(0x7dd3fc, 12, 20, 1.4);
  carInteriorLight.position.set(4.0, 1.9, -4.2);
  root.add(carInteriorLight);

  const signalLight = new THREE.PointLight(0xef4444, 8, 16, 1.5);
  signalLight.position.set(5.6, 2.4, -14.8);
  root.add(signalLight);

  const concourseLight = new THREE.PointLight(0x93c5fd, 9, 15, 1.5);
  concourseLight.position.set(-3.2, 3.4, 8.2);
  root.add(concourseLight);

  // --- Ground fog ---
  const fogTex = fogSpriteTex();
  for (let i = 0; i < 4; i++) {
    const fm = new THREE.MeshBasicMaterial({
      map: fogTex, color: 0xaec6d2, transparent: true, opacity: 0.15,
      depthWrite: false, side: THREE.DoubleSide,
    });
    const plume = addFogPlume(root, fogGeo, fm, -10 + Math.random() * 18, -12 + Math.random() * 20, i * 1.9);
    fogPlumes.push(plume);
  }

  scene.add(root);
  return { root, headlightMat, carInteriorLight, signalLight, fogPlumes };
}
