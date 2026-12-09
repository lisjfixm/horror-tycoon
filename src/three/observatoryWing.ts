import * as THREE from 'three';
import {
  addPerimeterWalls, addFogPlume, mkBox, mkCyl, mkSphere, mkBeam,
  matBrass, matOldWood, matDarkSteel, matDarkVoid,
  brickWallTex, fogSpriteTex, hash2d,
} from './venueKit';

/**
 * v12.0 廢棄天文觀測塔 (Abandoned Observatory)
 * Deep-indigo celestial hall, rotating brass orrery, giant tilted refractor telescope
 * under a slit dome, star-chart archive gallery, violet-indigo exit portal.
 */

/** Obsidian star-map floor: dark base with scattered stars and faint constellations. */
function starMapFloorTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#121022';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) {
    const x = hash2d(i, 1) * 512;
    const y = hash2d(i, 2) * 512;
    const r = hash2d(i, 3) > 0.9 ? 1.8 : 0.9;
    ctx.fillStyle = `rgba(190, 180, 230, ${0.35 + hash2d(i, 4) * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Faint constellation lines
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    let x = hash2d(i, 21) * 512;
    let y = hash2d(i, 22) * 512;
    ctx.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      x += (hash2d(i, 30 + k) - 0.5) * 120;
      y += (hash2d(i, 40 + k) - 0.5) * 120;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.anisotropy = 4;
  return tex;
}

/** Aged globe land/sea: muted deep-sea base, seeded landmass clusters, faint graticule. */
function globeTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e4a3f';
  ctx.fillRect(0, 0, 512, 256);
  // 陸地色塊：種子化團簇，避免執行期隨機
  for (let i = 0; i < 14; i++) {
    const cx = hash2d(i, 51) * 512;
    const cy = 30 + hash2d(i, 52) * 196;
    const blobs = 5 + Math.floor(hash2d(i, 53) * 4);
    for (let b = 0; b < blobs; b++) {
      const bx = cx + (hash2d(i * 10 + b, 54) - 0.5) * 70;
      const by = cy + (hash2d(i * 10 + b, 55) - 0.5) * 44;
      const br = 10 + hash2d(i * 10 + b, 56) * 20;
      ctx.fillStyle = b % 2 === 0 ? 'rgba(63, 107, 70, 0.85)' : 'rgba(74, 122, 82, 0.75)';
      ctx.beginPath();
      ctx.ellipse(bx, by, br, br * 0.62, hash2d(i, 57) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // 隱約經緯網格
  ctx.strokeStyle = 'rgba(214, 228, 214, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function buildObservatoryWing(scene: THREE.Scene): {
  root: THREE.Group;
  orreryGroup: THREE.Group;
  telescopeBarrel: THREE.Mesh;
  starLight: THREE.PointLight;
  fogPlumes: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.name = 'v120_observatory_wing';
  root.visible = false;

  // --- Floor: polished obsidian star map（拋光面，石材為介電質，金屬度從低）---
  const floorMat = new THREE.MeshStandardMaterial({ map: starMapFloorTex(), roughness: 0.35, metalness: 0.1 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // --- Stone walls: 深紫灰磚石砌體（石廳語義，不用木板貼圖）---
  const wallMat = new THREE.MeshStandardMaterial({ map: brickWallTex('#241d3a', '#141022', 3, 1), roughness: 0.92 });
  addPerimeterWalls(root, wallMat, 4.4);

  const brass = matBrass();
  const oldWood = matOldWood();
  const darkSteel = matDarkSteel();
  // 壓暗 RoomEnvironment 工作室高光，配合廢棄觀測塔氛圍（僅本地實例，不影響他 wing）
  brass.envMapIntensity = 0.55;
  darkSteel.envMapIntensity = 0.5;
  const fogPlumes: THREE.Mesh[] = [];
  const fogGeo = new THREE.PlaneGeometry(4, 4);

  // 1. Glowing zodiac ring inlaid on the floor
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(3.4, 3.65, 32),
    new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 0.7, side: THREE.DoubleSide }),
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(-1.5, 0.03, -3.2);
  root.add(floorRing);
  // Zodiac markers around the ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    mkSphere(0.07, 8, brass, -1.5 + Math.cos(a) * 3.52, 0.07, -3.2 + Math.sin(a) * 3.52, root);
  }

  // 2. Rotating brass orrery assembly (center, y 2.6)
  const orreryGroup = new THREE.Group();
  orreryGroup.position.set(-1.5, 2.6, -3.2);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 8, 32), brass);
  orreryGroup.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 8, 28), brass);
  ringB.rotation.x = Math.PI / 3;
  orreryGroup.add(ringB);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 24), brass);
  ringC.rotation.y = Math.PI / 3;
  orreryGroup.add(ringC);
  const coreSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xa78bfa, emissiveIntensity: 1.4 }),
  );
  orreryGroup.add(coreSun);
  // Planets riding ringB's tilted plane（座標貼齊傾斜軌道面，避免懸浮偏離）
  const planetCols = [0x9fb2bd, 0xc9a24a, 0x881326, 0x2c6e55];
  const tilt = Math.PI / 3;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const px = Math.cos(a) * 1.55;
    const py = Math.sin(a) * 1.55 * Math.cos(tilt);
    const pz = Math.sin(a) * 1.55 * Math.sin(tilt);
    mkSphere(0.14, 10, new THREE.MeshStandardMaterial({ color: planetCols[i], roughness: 0.55, metalness: 0 }), px, py, pz, orreryGroup);
  }
  // Orrery pedestal: floor plinth + three splayed legs + center mast
  mkCyl(0.55, 0.68, 0.14, 14, brass, -1.5, 0.07, -3.2, root);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    mkBeam(
      [-1.5 + Math.cos(a) * 0.5, 0.14, -3.2 + Math.sin(a) * 0.5],
      [-1.5, 1.3, -3.2],
      0.05, brass, root,
    );
  }
  mkBeam([-1.5, 0.14, -3.2], [-1.5, 2.4, -3.2], 0.06, brass, root);
  root.add(orreryGroup);

  // 3. Giant refractor telescope on pedestal (North center -1.5, -11.5)
  // 石質基座：底盤 + 柱身 + 鋼頸環（不再用木板貼圖）
  mkCyl(0.95, 1.05, 0.18, 14, wallMat, -1.5, 0.09, -11.5, root);
  mkCyl(0.75, 1.0, 2.0, 14, wallMat, -1.5, 1.1, -11.5, root);
  mkCyl(0.6, 0.7, 0.16, 14, darkSteel, -1.5, 2.15, -11.5, root);
  // Alt-azimuth mount yoke（深鋼支架，與黃銅鏡筒分層）
  mkBox(0.5, 0.5, 0.5, darkSteel, -1.5, 2.25, -11.5, root);
  const telescopeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 5.4, 16), brass);
  telescopeBarrel.position.set(-1.5, 2.6, -11.5);
  telescopeBarrel.rotation.x = -Math.PI / 4;
  root.add(telescopeBarrel);
  // Objective bell + eyepiece
  const objective = mkCyl(0.55, 0.55, 0.25, 16, brass, -1.5, 4.45, -13.4, root);
  objective.rotation.x = -Math.PI / 4;
  const eyepiece = mkCyl(0.12, 0.16, 0.5, 10, matDarkVoid(), -1.5, 0.75, -9.6, root);
  eyepiece.rotation.x = -Math.PI / 4;
  // Telescope mounting forks（端點外移貼近鏡筒）
  mkBeam([-1.5, 2.25, -11.5], [-1.95, 2.6, -11.5], 0.05, darkSteel, root);
  mkBeam([-1.5, 2.25, -11.5], [-1.05, 2.6, -11.5], 0.05, darkSteel, root);
  // 物鏡聚焦弱光（局部點光，不回傳；不做體積光束錐）
  const focusLight = new THREE.PointLight(0xd6ccff, 5, 10, 1.5);
  focusLight.position.set(-1.5, 4.2, -13.0);
  root.add(focusLight);

  // 4. Star-chart archive shelves (East X = 7.8, Z = -2.5 / -6.5 / -10.5)
  // 開放式書架：左右側板 + 背板 + 頂底板，不再用實心方塊 carcass
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x261e3d, roughness: 0.8, metalness: 0 });
  const bookCols = [0x5c1a1b, 0x2c3e50, 0x3b2a20, 0x4a3a26, 0x27351f];
  for (const sz of [-2.5, -6.5, -10.5]) {
    mkBox(0.08, 3.1, 2.6, shelfMat, 7.34, 1.55, sz, root);   // 左側板
    mkBox(0.08, 3.1, 2.6, shelfMat, 8.26, 1.55, sz, root);   // 右側板
    mkBox(1.0, 3.1, 0.08, shelfMat, 7.8, 1.55, sz - 1.26, root); // 背板
    mkBox(1.0, 0.08, 2.5, shelfMat, 7.8, 0.04, sz, root); // 底板
    mkBox(1.0, 0.08, 2.5, shelfMat, 7.8, 3.06, sz, root);  // 頂板
    // Shelf boards + book spines
    for (let level = 0; level < 3; level++) {
      mkBox(0.92, 0.06, 2.4, oldWood, 7.8, 0.6 + level * 0.95, sz, root);
      for (let b = 0; b < 6; b++) {
        const book = mkBox(
          0.18, 0.5, 0.12,
          new THREE.MeshStandardMaterial({ color: bookCols[(level * 6 + b) % bookCols.length], roughness: 0.85, metalness: 0 }),
          7.5, 0.87 + level * 0.95, sz - 1.0 + b * 0.36, root,
        );
        book.rotation.z = (b % 3 === 0 ? 0.08 : 0);
      }
    }
  }

  // 5. Side props: globe on stand, chart table, scattered scrolls
  // 地球儀：底座盤 + 立柱 + 子午環
  mkCyl(0.3, 0.36, 0.08, 12, brass, -8.0, 0.04, -6.0, root);
  mkCyl(0.06, 0.06, 0.85, 8, brass, -8.0, 0.5, -6.0, root);
  mkSphere(0.5, 14, new THREE.MeshStandardMaterial({ map: globeTex(), roughness: 0.55, metalness: 0 }), -8.0, 1.35, -6.0, root);
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 10, 20), brass);
  meridian.position.set(-8.0, 1.35, -6.0);
  meridian.rotation.y = Math.PI / 2;
  meridian.rotation.x = 0.2;
  root.add(meridian);
  // 星圖桌：四角桌腿（補後側兩腿，避免浮空）
  mkBox(1.8, 0.1, 1.0, oldWood, -5.0, 0.8, -8.0, root);
  for (const [lx, lz] of [[-5.7, -8.35], [-4.3, -8.35], [-5.7, -7.65], [-4.3, -7.65]] as const) {
    mkBox(0.08, 0.8, 0.08, oldWood, lx, 0.4, lz, root);
  }
  // 散置捲軸（hash 确定性落點，避開星圖桌桌面）
  const scrollMat = new THREE.MeshStandardMaterial({ color: 0xc9b89a, roughness: 0.9, metalness: 0 });
  for (let i = 0; i < 5; i++) {
    const sx = -6.6 + hash2d(i, 21) * 2.2;
    const sz = -7.2 + hash2d(i, 22) * 1.2;
    const scroll = mkCyl(0.06, 0.06, 0.5, 8, scrollMat, sx, 0.06, sz, root);
    scroll.rotation.z = Math.PI / 2;
  }

  // 6. South side: 靠牆長凳 + 閱讀講台 + 木箱（補南側密度，不堵中軸動線）
  mkBox(1.6, 0.1, 0.5, oldWood, -9.0, 0.45, 10.0, root);
  mkBox(1.6, 0.5, 0.08, oldWood, -9.0, 0.75, 9.75, root);
  for (const [lx, lz] of [[-9.7, 9.85], [-8.3, 9.85], [-9.7, 10.15], [-8.3, 10.15]] as const) {
    mkBox(0.08, 0.45, 0.08, darkSteel, lx, 0.22, lz, root);
  }
  mkBox(0.5, 0.9, 0.5, oldWood, 1.5, 0.45, 10.2, root);
  mkBox(0.8, 0.08, 0.6, oldWood, 1.5, 0.95, 10.2, root);
  const crateA = mkBox(0.7, 0.7, 0.7, oldWood, 5.5, 0.35, 9.2, root);
  crateA.rotation.y = 0.15;
  const crateB = mkBox(0.6, 0.6, 0.6, oldWood, 6.3, 0.3, 10.0, root);
  crateB.rotation.y = -0.1;

  // 7. Slit-dome meridian ribs（穹頂經線肋條，半隱於牆頭；不封閉殼體以免壓光）
  const domeCenter: [number, number, number] = [-1.5, 4.4, -3.2];
  for (const ry of [0, Math.PI / 4, Math.PI / 2]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.05, 8, 32), darkSteel);
    rib.position.set(...domeCenter);
    rib.rotation.y = ry;
    root.add(rib);
  }
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.05, 8, 32), darkSteel);
  domeRing.position.set(...domeCenter);
  domeRing.rotation.x = Math.PI / 2;
  root.add(domeRing);
  // 穹頂頂部眼環（靜態補強；動態開縫機構受 animator 合約限制，本輪不做）
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 24), darkSteel);
  oculusRing.position.set(domeCenter[0], domeCenter[1] + 4.2, domeCenter[2]);
  oculusRing.rotation.x = Math.PI / 2;
  root.add(oculusRing);

  // Exit portal
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 1.5 }),
  );
  portalRing.position.set(-9.5, 1.35, -13.6);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  // --- Lights ---
  const starLight = new THREE.PointLight(0xa78bfa, 14, 24, 1.4);
  starLight.position.set(-1.5, 3.9, -3.2);
  root.add(starLight);

  const domeLight = new THREE.PointLight(0xc4b5fd, 11, 18, 1.5);
  domeLight.position.set(-1.5, 3.8, -11.5);
  root.add(domeLight);

  const foyerLight = new THREE.PointLight(0x818cf8, 9, 15, 1.5);
  foyerLight.position.set(-3.2, 3.3, 7.6);
  root.add(foyerLight);

  // --- Faint celestial fog（4 枚，hash 确定性落點）---
  const fogTex = fogSpriteTex();
  for (let i = 0; i < 4; i++) {
    const fm = new THREE.MeshBasicMaterial({
      map: fogTex, color: 0xb8aee0, transparent: true, opacity: 0.14,
      depthWrite: false, side: THREE.DoubleSide,
    });
    const fx = -10 + hash2d(i, 31) * 18;
    const fz = -12 + hash2d(i, 32) * 20;
    const plume = addFogPlume(root, fogGeo, fm, fx, fz, i * 1.7);
    fogPlumes.push(plume);
  }

  scene.add(root);
  return { root, orreryGroup, telescopeBarrel, starLight, fogPlumes };
}
