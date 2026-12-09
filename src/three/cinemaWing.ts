import * as THREE from 'three';
import {
  addPerimeterWalls, addFogPlume, mkBox, mkCyl, mkSphere, mkBeam,
  matOldWood, matBrass, matPeelingPaint, matDarkSteel, matMirror,
  teakDeckTex, plankWallTex, fabricTex, fogSpriteTex, stripedCanvasTex,
} from './venueKit';

/**
 * #05 荒廢老戲院 (Abandoned Old Cinema)
 * Vintage ticket foyer, crimson velvet auditorium seating, glowing cinema screen,
 * 2nd-floor 35mm projector booth with volumetric beam cone, backstage vanity mirrors,
 * red velvet stage curtains & crimson exit portal.
 */
export function buildCinemaWing(scene: THREE.Scene): {
  root: THREE.Group;
  screenMat: THREE.MeshStandardMaterial;
  projectorBeam: THREE.Mesh;
  stageSpot: THREE.PointLight;
  fogPlumes: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.name = 'v60_cinema_wing';
  root.visible = false;

  // --- Floor: worn stage timber + central crimson runner ---
  const floorMat = new THREE.MeshStandardMaterial({ map: teakDeckTex('#241512', 3, 4), roughness: 0.82 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  const runnerMat = new THREE.MeshStandardMaterial({ map: fabricTex('#6b1424', 1, 4), roughness: 0.92 });
  const runner = mkBox(2.6, 0.02, 20, runnerMat, -1.5, 0.025, -1.0, root);

  // --- Walls: peeling burgundy plaster over plank ---
  const wallMat = new THREE.MeshStandardMaterial({ map: plankWallTex('#261419', 3, 1), roughness: 0.92 });
  addPerimeterWalls(root, wallMat, 4.2);

  const brass = matBrass();
  brass.envMapIntensity = 0.55; // 壓暗 RoomEnvironment 工作室高光，配合廢棄戲院氛圍
  const oldWood = matOldWood();
  const fogPlumes: THREE.Mesh[] = [];
  const fogGeo = new THREE.PlaneGeometry(4, 4);

  // 1. Vintage ticket booth (foyer, X = -6.4, Z = 7.6)
  const boothWood = matPeelingPaint(0x3b221a);
  mkBox(2.2, 2.1, 1.4, boothWood, -6.4, 1.05, 7.6, root);
  const boothWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x1a1510, emissive: 0xf59e0b, emissiveIntensity: 0.45 }),
  );
  boothWindow.position.set(-5.28, 1.35, 7.6);
  boothWindow.rotation.y = Math.PI / 2;
  root.add(boothWindow);
  mkBox(2.4, 0.18, 1.6, brass, -6.4, 2.18, 7.6, root);
  // Striped awning over the booth (直條帆布篷)
  const awningMat = new THREE.MeshStandardMaterial({ map: stripedCanvasTex('#881326', '#d8c9a8', 2, 1), roughness: 0.85 });
  const awning = mkBox(2.6, 0.08, 1.2, awningMat, -6.4, 2.45, 7.3, root);
  awning.rotation.x = 0.25;
  // Ticket booth side counter
  mkBox(0.5, 0.9, 1.2, oldWood, -7.8, 0.45, 7.6, root);

  // 2. Auditorium seats: 5 rows × 6 chairs split by a centre aisle
  const seatMat = new THREE.MeshStandardMaterial({ map: fabricTex('#6b1424', 2, 2), roughness: 0.85 });
  const seatFrame = matPeelingPaint(0x3a2018);
  for (let row = 0; row < 5; row++) {
    const rz = 0.8 - row * 1.85;
    const rise = (4 - row) * 0.08;
    for (const sx of [-9.0, -6.6, -4.2, 1.2, 3.6, 6.0]) {
      mkBox(1.5, 0.18, 0.62, seatMat, sx, 0.28 + rise, rz, root);          // cushion
      mkBox(1.5, 0.72, 0.16, seatMat, sx, 0.72 + rise, rz + 0.28, root);    // backrest
      mkBox(1.5, 0.1, 0.7, seatFrame, sx, 0.12 + rise, rz, root);              // base frame
      const legH = 0.19 + rise;
      for (const lx of [-0.62, 0.62]) {
        mkBox(0.06, legH, 0.06, seatFrame, sx + lx, legH / 2, rz, root);  // legs reach floor
      }
    }
  }

  // 3. 二樓放映室：開放式隔間（南側面向觀眾席開口），含平台板、側背板、吊掛桿
  const boothSteel = matDarkSteel();
  boothSteel.envMapIntensity = 0.5;
  // 平台板
  mkBox(3.2, 0.12, 2.2, oldWood, -1.5, 2.66, 4.2, root);
  // 左右側板與後板、頂板
  mkBox(0.14, 1.4, 2.2, boothWood, -3.03, 3.4, 4.2, root);
  mkBox(0.14, 1.4, 2.2, boothWood, 0.03, 3.4, 4.2, root);
  mkBox(3.2, 1.4, 0.14, boothWood, -1.5, 3.4, 5.13, root);
  mkBox(3.2, 0.14, 2.2, boothWood, -1.5, 4.13, 4.2, root);
  // 開口下沿窗台
  mkBox(3.2, 0.22, 0.12, brass, -1.5, 2.82, 3.12, root);
  // 吊掛桿（懸於開放式頂部，與 chandelier 吊鏈同慣例）
  mkBeam([-2.6, 4.2, 4.2], [-2.6, 4.5, 4.2], 0.04, boothSteel, root);
  mkBeam([-0.4, 4.2, 4.2], [-0.4, 4.5, 4.2], 0.04, boothSteel, root);
  // 放映機本體、鏡頭與片盤
  mkBox(0.7, 0.5, 0.9, boothSteel, -1.5, 2.97, 4.3, root);
  const lens = mkCyl(0.12, 0.16, 0.3, 10, brass, -1.5, 2.97, 3.75, root);
  lens.rotation.x = Math.PI / 2;
  mkCyl(0.18, 0.18, 0.1, 12, brass, -1.5, 3.27, 4.3, root);

  const projectorBeam = new THREE.Mesh(
    new THREE.ConeGeometry(3.6, 17.5, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffeed0, transparent: true, opacity: 0.06,
      side: THREE.DoubleSide, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  projectorBeam.rotation.x = Math.PI / 2;
  projectorBeam.position.set(-1.5, 2.75, -5.2);
  root.add(projectorBeam);

  // 4. Grand stage, crimson curtains, flickering screen
  const stageDeck = mkBox(14.0, 0.6, 4.4, new THREE.MeshStandardMaterial({ map: teakDeckTex('#2a1814', 4, 1), roughness: 0.8 }), -1.5, 0.3, -13.6, root);
  mkBox(14.4, 0.18, 0.6, brass, -1.5, 0.12, -11.2, root); // stage front lip

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce0, emissive: 0x8fa8b8, emissiveIntensity: 0.45, roughness: 0.7,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.6), screenMat);
  screen.position.set(-1.5, 2.4, -15.65);
  root.add(screen);

  // Pleated velvet curtains: multiple narrow hanging panels（絨布織紋貼圖）
  const curtainMat = new THREE.MeshStandardMaterial({ map: fabricTex('#7a1020', 2, 2), roughness: 0.9, metalness: 0 });
  for (const cx of [-7.2, 4.2]) {
    for (let p = 0; p < 5; p++) {
      const panel = mkBox(0.28, 3.6, 0.55, curtainMat, cx - 0.7 + p * 0.35, 2.4, -12.0, root);
      panel.position.z = -12.0 + (p % 2) * 0.08;
    }
  }
  // Curtain top valance
  mkBox(13.0, 0.5, 0.6, curtainMat, -1.5, 3.95, -12.0, root);

  // 5. Backstage vanity mirrors (East side X = 8.6, Z = -9.8)
  mkBox(1.1, 0.85, 4.2, oldWood, 8.6, 0.425, -9.8, root);
  // 鏡面兩側木質立柱，把鏡面與化妝台連為一體
  mkBox(0.12, 1.1, 0.12, oldWood, 9.05, 1.35, -11.5, root);
  mkBox(0.12, 1.1, 0.12, oldWood, 9.05, 1.35, -8.1, root);
  const mirrorMat = matMirror();
  mirrorMat.envMapIntensity = 0.6;
  const mirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.1), mirrorMat);
  mirrorPane.position.set(9.1, 1.35, -9.8);
  mirrorPane.rotation.y = -Math.PI / 2;
  root.add(mirrorPane);
  // Vanity bulb strip: 沿鏡框周邊鑲邊（上排、下排、兩側）
  const vanityBulbMat = new THREE.MeshStandardMaterial({ color: 0xffe8c2, emissive: 0xf59e0b, emissiveIntensity: 0.7 });
  const bulbZ = [-11.3, -10.49, -9.68, -8.87, -8.06];
  for (const bz of bulbZ) {
    mkSphere(0.06, 8, vanityBulbMat, 9.15, 1.85, bz, root);
    mkSphere(0.06, 8, vanityBulbMat, 9.15, 0.85, bz, root);
  }
  for (const bz of [-11.5, -8.1]) {
    mkSphere(0.06, 8, vanityBulbMat, 9.15, 1.15, bz, root);
    mkSphere(0.06, 8, vanityBulbMat, 9.15, 1.55, bz, root);
  }
  // Makeup bottles on the desk
  for (let i = 0; i < 4; i++) {
    mkCyl(0.05, 0.06, 0.18, 8, matPeelingPaint(0x6b3a4a), 8.25, 0.95, -11.2 + i * 0.9, root);
  }

  // 6. Wall posters / framed bills along the west wall
  const posterCols = ['#3a2a20', '#4a2430', '#26303a', '#3d3320'];
  for (let i = 0; i < 4; i++) {
    const pz = -2 + i * 3.2;
    const posterMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(posterCols[i]), roughness: 0.85 });
    mkBox(0.08, 1.6, 1.2, brass, -12.98, 1.8, pz, root);          // frame backing
    mkBox(0.06, 1.36, 0.96, posterMat, -12.94, 1.8, pz, root);   // poster face
  }

  // Ground clutter: tickets / popcorn / fallen debris
  const ticketMat = matPeelingPaint(0xc9b89a);
  const leafMat = matPeelingPaint(0x4a3a22);
  for (let i = 0; i < 22; i++) {
    const scrap = mkBox(0.14, 0.015, 0.08, i % 3 === 0 ? ticketMat : leafMat, -11 + Math.random() * 19, 0.018, -13 + Math.random() * 24, root);
    scrap.rotation.y = Math.random() * Math.PI;
  }

  // Exit teleport portal
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.4 }),
  );
  portalRing.position.set(-9.2, 1.35, -12.4);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  // --- Lights ---
  const stageSpot = new THREE.PointLight(0xf43f5e, 14, 22, 1.4);
  stageSpot.position.set(-1.5, 3.8, -11.8);
  root.add(stageSpot);

  const foyerLight = new THREE.PointLight(0xffcb82, 10, 14, 1.5);
  foyerLight.position.set(-3.2, 3.3, 7.2);
  root.add(foyerLight);

  // Wall sconces along the auditorium
  const sconceMat = new THREE.MeshStandardMaterial({ color: 0xffe8c2, emissive: 0xffcb82, emissiveIntensity: 0.6 });
  for (const sz of [-4, -9]) {
    mkSphere(0.12, 8, sconceMat, 10.0, 2.6, sz, root);
  }

  // --- Ground fog ---
  const fogTex = fogSpriteTex();
  for (let i = 0; i < 4; i++) {
    const fm = new THREE.MeshBasicMaterial({
      map: fogTex, color: 0xc8b8c0, transparent: true, opacity: 0.14,
      depthWrite: false, side: THREE.DoubleSide,
    });
    const plume = addFogPlume(root, fogGeo, fm, -10 + Math.random() * 18, -12 + Math.random() * 20, i * 1.7);
    fogPlumes.push(plume);
  }

  scene.add(root);
  return { root, screenMat, projectorBeam, stageSpot, fogPlumes };
}
