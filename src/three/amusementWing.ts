import * as THREE from 'three';
import {
  addPerimeterWalls, addFogPlume, mkBox, mkCyl, mkSphere, mkBeam,
  matRust, matRailSteel, matOldWood, matBrass, matPeelingPaint, matFabric,
  matMirror, matDarkVoid,
  concreteFloorTex, plankWallTex, stripedCanvasTex, fogSpriteTex, hash2d,
} from './venueKit';

/**
 * v17.1 第九主題館：09 廢棄遊樂園 (amusement)
 * Derelict nighttime carnival: haunted roller coaster, stalled carousel, mirror maze,
 * plus ten AMU attractions (drop tower, clown house, zombie train, scream house,
 * teacups, death ferris wheel, ghost boat, bumper cars, nursery ward, midnight circus).
 * Scene contains no real visitors; figures are low-poly dummies / actor silhouettes.
 */

export interface AmusementBumperRig {
  g: THREE.Group;
  angle: number;
  radius: number;
  speed: number;
}

export interface AmusementWingRig {
  root: THREE.Group;
  coasterCars: THREE.Group;
  carouselGroup: THREE.Group;
  mirrorMazeGroup: THREE.Group;
  portalRing: THREE.Mesh;
  accentLight: THREE.PointLight;
  foyerLight: THREE.PointLight;
  mirrorLight: THREE.PointLight;
  carouselHorses: THREE.Group[];
  ferrisWheel: THREE.Group;
  ferrisCabins: THREE.Group[];
  teacupGroup: THREE.Group;
  teacupHead: THREE.Mesh;
  bumperRigs: AmusementBumperRig[];
  nurseryDolls: THREE.Group[];
  stringBulbs: THREE.Mesh[];
  circusSpot: THREE.SpotLight;
  circusGate: THREE.Mesh;
  fogSprites: THREE.Mesh[];
}

// === 局部程序化紋理（dispose 時由 traverse 釋放綁定材質的 map）===

function canvasOf(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  return c;
}

function texOf(c: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 旋轉杯瓷面：紫紅與奶油放射紋章 */
function createPorcelainTex(): THREE.CanvasTexture {
  const c = canvasOf(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d8c9a8';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(91, 39, 64, 0.85)';
      ctx.fillRect(0, 0, w / 2, 16);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#5b2740';
    ctx.fill();
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 4;
    ctx.stroke();
  });
  return texOf(c, 1, 1);
}

/** 摩天輪吊艙牆面潦草手寫字紋與刮痕 */
function createScribbleTex(): THREE.CanvasTexture {
  const c = canvasOf(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1c1619';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(210, 200, 190, 0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = hash2d(i, 71) * w;
      const y = hash2d(i, 72) * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (hash2d(i, 73) - 0.5) * 60, y + (hash2d(i, 74) - 0.5) * 40);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = 'rgba(120, 30, 30, 0.4)';
      ctx.beginPath();
      ctx.moveTo(hash2d(i, 81) * w, hash2d(i, 82) * h);
      ctx.lineTo(hash2d(i, 83) * w, hash2d(i, 84) * h);
      ctx.stroke();
    }
  });
  return texOf(c, 1, 1);
}

export function buildAmusementWing(scene: THREE.Scene): AmusementWingRig {
  const root = new THREE.Group();
  root.name = 'v17_amusement_wing';
  root.visible = false;

  const fuchsia = 0xd946ef;
  const fadedGold = 0xc9a24a;
  const mirrorSilver = 0x9fb2bd;

  // === 共享材質（同一樹內重複引用，dispose 僅釋放一次）===
  // RoomEnvironment 全域生效：金屬本地實例壓暗工作室高光，介電質金屬度歸零
  const floorMat = new THREE.MeshStandardMaterial({ map: concreteFloorTex('#17131a', 4, 5), roughness: 0.92 });
  const wallMat = new THREE.MeshStandardMaterial({ map: plankWallTex('#241a22', 3, 1), roughness: 0.94 });
  const rustMetal = matRust();
  rustMetal.envMapIntensity = 0.45;
  const railSteel = matRailSteel();
  railSteel.envMapIntensity = 0.55;
  const oldWood = matOldWood();
  const boothWood = new THREE.MeshStandardMaterial({ color: 0x3b221a, roughness: 0.75 });
  const fuchsiaPaint = matPeelingPaint(0x5b2740);
  const creamTrim = new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.7 });
  const brass = matBrass();
  brass.envMapIntensity = 0.55;
  const goldFaded = new THREE.MeshStandardMaterial({ color: fadedGold, metalness: 0.55, roughness: 0.55 });
  goldFaded.envMapIntensity = 0.5;
  const mirrorGlass = matMirror();
  mirrorGlass.envMapIntensity = 0.6;
  const dummyCloth = matFabric(0x2b2628);
  const darkTunnel = matDarkVoid();
  const porcelainMat = new THREE.MeshStandardMaterial({ map: createPorcelainTex(), roughness: 0.35, metalness: 0 });
  const tentMat = new THREE.MeshStandardMaterial({ map: stripedCanvasTex('#5b1430', '#c9b89a', 2, 1), roughness: 0.88 });
  const scribbleMat = new THREE.MeshStandardMaterial({ map: createScribbleTex(), roughness: 0.9 });

  // === 幾何輔助（委派 venueKit，預設掛 root）===
  function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root): THREE.Mesh {
    return mkBox(w, h, d, mat, x, y, z, parent);
  }
  function cyl(rt: number, rb: number, h: number, seg: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root): THREE.Mesh {
    return mkCyl(rt, rb, h, seg, mat, x, y, z, parent);
  }
  function sphere(r: number, seg: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root): THREE.Mesh {
    return mkSphere(r, seg, mat, x, y, z, parent);
  }
  /** 兩點間拉一根細桿（支架斜撐／纜線／輪輻） */
  function beam(p1: [number, number, number], p2: [number, number, number], thick: number, mat: THREE.Material, parent: THREE.Object3D = root): THREE.Mesh {
    return mkBeam(p1, p2, thick, mat, parent);
  }

  // === 地坪 24×30（X -12..10, Z -16..14）===
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 30), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.0);
  root.add(floor);

  // === 外牆：舊木板＋波浪鐵皮，高 4.2m（kit 共用件）===
  addPerimeterWalls(root, wallMat, 4.2);

  const stringBulbs: THREE.Mesh[] = [];
  const makeBulbMat = (base: number): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color: base, emissive: base, emissiveIntensity: 0.75, roughness: 0.4 });

  // 牆頭拉一環半壞串燈
  const stringLine: [number, number, number][] = [
    [-12.4, 3.7, -15.6], [-6, 3.5, -15.9], [0, 3.7, -15.6], [6, 3.5, -15.9], [9.8, 3.7, -15.6],
  ];
  for (let i = 0; i < stringLine.length - 1; i++) {
    beam(stringLine[i], stringLine[i + 1], 0.02, brass);
  }
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const x = -12.4 + t * 22.2;
    const y = 3.6 + Math.sin(t * Math.PI) * -0.25;
    const bulb = sphere(0.07, 8, i % 2 === 0 ? makeBulbMat(0xfbbf24) : makeBulbMat(fuchsia), x, y, -15.7);
    stringBulbs.push(bulb);
  }

  // === 設施一：鬼屋過山車（北側 X -11..-3, Z -13..-8）===
  const coasterCars = new THREE.Group();
  const trackBedMat = new THREE.MeshStandardMaterial({ color: 0x141216, roughness: 0.95 });
  box(8.4, 0.18, 2.6, trackBedMat, -7.0, 0.09, -10.4);

  // 雙鋼軌（爬升段 + 下坡段）
  for (const rz of [-11.1, -9.7]) {
    const railA = box(8.4, 0.1, 0.12, railSteel, -7.0, 0.7, rz);
    railA.rotation.z = 0.06;
  }
  // 枕木橫樑（補軌道分件，避免鋼軌懸空）
  for (let sx = -10.6; sx <= -3.4; sx += 0.7) {
    box(0.1, 0.06, 2.2, oldWood, sx, 0.32, -10.4);
  }
  // 支架柱與斜撐
  for (const sx of [-10.4, -7.6, -4.8]) {
    box(0.22, 1.6, 0.22, rustMetal, sx, 0.8, -10.4);
    beam([sx, 0.3, -10.4], [sx + 1.1, 1.5, -10.4], 0.07, rustMetal);
    beam([sx, 0.3, -10.4], [sx - 1.1, 1.5, -10.4], 0.07, rustMetal);
  }
  // 三節連掛車廂：車身＋奶油飾條＋安全壓桿＋頭燈餘暉＋車輪
  const headlampMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.5, roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();
    box(1.8, 0.5, 1.0, fuchsiaPaint, 0, 0.55, 0, car);
    box(1.84, 0.16, 1.04, creamTrim, 0, 0.82, 0, car);
    box(0.1, 0.5, 0.9, goldFaded, 0.7, 0.9, 0, car);
    sphere(0.09, 8, headlampMat, -0.92, 0.6, -0.3, car);
    sphere(0.09, 8, headlampMat, -0.92, 0.6, 0.3, car);
    for (const wx of [-0.6, 0.6]) {
      for (const wz of [-0.42, 0.42]) {
        const wheel = cyl(0.16, 0.16, 0.1, 8, darkTunnel, wx, 0.25, wz, car);
        wheel.rotation.x = Math.PI / 2;
      }
    }
    car.position.set(-10.0 + i * 1.9, 0.7, -10.4);
    coasterCars.add(car);
  }
  root.add(coasterCars);

  // 隧道入口（木板封死，內部全黑）
  box(2.8, 2.4, 1.4, darkTunnel, -3.0, 1.2, -12.6);
  box(3.0, 0.2, 1.6, rustMetal, -3.0, 2.5, -12.6);
  for (const bx of [-3.9, -3.0, -2.1]) {
    beam([bx, 0.2, -11.9], [bx, 2.3, -11.9], 0.05, boothWood);
  }

  // === 設施二：旋轉木馬（中央 -1.5, -1）===
  const carouselGroup = new THREE.Group();
  carouselGroup.position.set(-1.5, 0, -1.0);
  const carouselHorses: THREE.Group[] = [];

  const platform = cyl(3.4, 3.4, 0.24, 24, oldWood, 0, 0.12, 0, carouselGroup);
  const column = cyl(0.28, 0.34, 3.0, 12, brass, 0, 1.6, 0, carouselGroup);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.5, 24), fuchsiaPaint);
  canopy.position.y = 3.4;
  carouselGroup.add(canopy);
  const canopyTrim = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.08, 8, 24), goldFaded);
  canopyTrim.rotation.x = Math.PI / 2;
  canopyTrim.position.y = 2.68;
  carouselGroup.add(canopyTrim);
  // 天幕邊緣一圈半壞串燈
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const bulb = sphere(0.06, 8, i % 2 === 0 ? makeBulbMat(0xfbbf24) : makeBulbMat(fuchsia), Math.cos(a) * 3.1, 2.72, Math.sin(a) * 3.1, carouselGroup);
    stringBulbs.push(bulb);
  }

  const horseMat = new THREE.MeshStandardMaterial({ color: 0x6b4a35, roughness: 0.8 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x4a3226, roughness: 0.85 });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const radius = i % 2 === 0 ? 1.6 : 2.6;
    const horse = new THREE.Group();
    const body = box(0.34, 0.42, 0.9, horseMat, 0, 0.72, 0, horse);
    body.rotation.x = 0.05;
    const neck = box(0.2, 0.34, 0.2, horseMat, 0, 0.92, -0.36, horse);
    neck.rotation.x = -0.35;
    sphere(0.14, 8, horseMat, 0, 1.06, -0.46, horse);
    box(0.36, 0.16, 0.5, saddleMat, 0, 0.92, 0.05, horse);
    const pole = cyl(0.03, 0.03, 1.6, 6, goldFaded, 0, 1.2, 0, horse);
    horse.position.set(Math.cos(angle) * radius, 0.24, Math.sin(angle) * radius);
    horse.userData.phase = angle;
    carouselGroup.add(horse);
    carouselHorses.push(horse);
  }
  // 中央圓鏡牌
  const medallion = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), mirrorGlass);
  medallion.position.set(0, 2.2, 0.32);
  carouselGroup.add(medallion);
  root.add(carouselGroup);

  // === 設施三：鏡迷宮（東側 X 3..9, Z -5..3）===
  const mirrorMazeGroup = new THREE.Group();
  const skirtingMat = new THREE.MeshStandardMaterial({ color: 0x241a22, roughness: 0.9 });
  for (let gx = 0; gx < 4; gx++) {
    for (let gz = 0; gz < 3; gz++) {
      if ((gx + gz) % 2 !== 0) continue;
      const px = 4.2 + gx * 1.6;
      const pz = -3.4 + gz * 2.6;
      const pane = box(1.7, 2.6, 0.08, mirrorGlass, px, 1.3, pz, mirrorMazeGroup);
      box(1.7, 0.25, 0.1, skirtingMat, px, 0.125, pz, mirrorMazeGroup);
      box(1.8, 2.7, 0.05, brass, px, 1.35, pz - 0.06, mirrorMazeGroup);
      // 假門框
      box(0.08, 2.2, 0.12, brass, px - 0.7, 1.1, pz + 0.05, mirrorMazeGroup);
      box(0.08, 2.2, 0.12, brass, px + 0.7, 1.1, pz + 0.05, mirrorMazeGroup);
      pane.rotation.y = gz % 2 === 0 ? 0 : Math.PI / 2;
    }
  }
  // 地面散落脫落小鏡片
  for (let i = 0; i < 8; i++) {
    const shard = box(0.3, 0.02, 0.2, mirrorGlass, 3.6 + hash2d(i, 91) * 5.4, 0.03, -4.4 + hash2d(i, 92) * 6.4, mirrorMazeGroup);
    shard.rotation.y = hash2d(i, 93) * Math.PI;
  }
  root.add(mirrorMazeGroup);

  // === AMU-01 跳樓機（西北角 -11.6, -11.2，避開過山車床體）===
  const dropTower = new THREE.Group();
  dropTower.position.set(-11.6, 0, -11.2);
  for (const tx of [-0.35, 0.35]) {
    box(0.18, 12, 0.18, rustMetal, tx, 6, 0, dropTower);
  }
  for (const hy of [2, 5, 8, 11]) {
    beam([-0.35, hy, 0], [0.35, hy, 0], 0.07, rustMetal, dropTower);
  }
  beam([-0.35, 0.5, 0], [0.35, 11.5, 0], 0.05, rustMetal, dropTower);
  beam([0.35, 0.5, 0], [-0.35, 11.5, 0], 0.05, rustMetal, dropTower);
  // 塔頂警示燈罩（廢棄微亮，純發光件不另掛點光）
  sphere(0.18, 10, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.35, roughness: 0.5 }), 0, 12.15, 0, dropTower);
  // 吊艙：座椅橫排＋護欄＋壓桿
  const gondola = new THREE.Group();
  box(2.2, 0.3, 1.2, fuchsiaPaint, 0, 0.2, 0, gondola);
  for (const sx of [-0.7, 0, 0.7]) {
    box(0.5, 0.5, 0.9, oldWood, sx, 0.55, 0, gondola);
    box(0.1, 0.45, 0.8, goldFaded, sx, 0.95, 0, gondola);
  }
  box(2.2, 0.1, 1.2, goldFaded, 0, 1.05, 0, gondola);
  gondola.position.y = 9.2;
  dropTower.add(gondola);
  // 底座控制台封板（移至塔北側，避開東南側過山車床體）
  box(1.2, 1.0, 0.7, boothWood, 0, 0.5, -0.9, dropTower);
  beam([0, 12, 0], [0, 10.2, 0], 0.04, darkTunnel, dropTower);
  root.add(dropTower);

  // === AMU-02 小丑屋（北牆口袋 -6.5, -14.5；開面攤位式，避免實心穿模）===
  const clownHouse = new THREE.Group();
  clownHouse.position.set(-6.5, 0, -14.5);
  // 背板＋兩側板＋壓頂簷，正面開放
  box(4.2, 2.7, 0.12, wallMat, 0, 1.35, -0.9, clownHouse);
  box(0.12, 2.7, 1.9, wallMat, -2.04, 1.35, 0, clownHouse);
  box(0.12, 2.7, 1.9, wallMat, 2.04, 1.35, 0, clownHouse);
  box(4.4, 0.22, 2.1, fuchsiaPaint, 0, 2.78, 0, clownHouse);
  // 內排小丑假人：底座柱＋頭＋尖帽＋領口
  for (let i = 0; i < 5; i++) {
    const dummy = new THREE.Group();
    box(0.4, 0.16, 0.4, brass, 0, 0.08, 0, dummy);
    cyl(0.16, 0.2, 1.1, 8, dummyCloth, 0, 0.7, 0, dummy);
    sphere(0.18, 10, creamTrim, 0, 1.42, 0, dummy);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 8), fuchsiaPaint);
    hat.position.y = 1.72;
    dummy.add(hat);
    box(0.3, 0.12, 0.1, creamTrim, 0, 1.15, 0.16, dummy);
    dummy.position.set(-1.6 + i * 0.8, 0, 0.45);
    clownHouse.add(dummy);
  }
  // 後牆裂鏡
  const backMirror = box(2.0, 2.0, 0.06, mirrorGlass, 1.2, 1.6, -0.83, clownHouse);
  backMirror.rotation.y = 0.04;
  // 彩燈串
  for (let i = 0; i < 6; i++) {
    const bulb = sphere(0.07, 8, i % 2 === 0 ? makeBulbMat(0xfbbf24) : makeBulbMat(fuchsia), -1.6 + i * 0.64, 2.6, 0.95, clownHouse);
    stringBulbs.push(bulb);
  }
  root.add(clownHouse);

  // === AMU-03 殭屍列車（中北 1.5, -13）===
  const zombieTrain = new THREE.Group();
  zombieTrain.position.set(1.5, 0, -13.0);
  for (const rz of [-0.6, 0.6]) {
    box(3.6, 0.08, 0.1, railSteel, 0, 0.12, rz, zombieTrain);
  }
  box(3.8, 0.1, 1.6, trackBedMat, 0, 0.05, 0, zombieTrain);
  for (let i = 0; i < 2; i++) {
    const zcar = new THREE.Group();
    box(1.6, 0.5, 0.9, rustMetal, 0, 0.5, 0, zcar);
    box(1.6, 0.12, 0.92, darkTunnel, 0, 0.3, 0, zcar);
    for (const wx of [-0.5, 0.5]) {
      for (const wz of [-0.46, 0.46]) {
        const w = cyl(0.15, 0.15, 0.1, 8, darkTunnel, wx, 0.25, wz, zcar);
        w.rotation.x = Math.PI / 2;
      }
    }
    zcar.position.set(-0.9 + i * 1.8, 0.12, 0);
    zombieTrain.add(zcar);
  }
  // 兩側殭屍：柱身＋頭＋前伸手臂
  for (let i = 0; i < 6; i++) {
    const z = new THREE.Group();
    cyl(0.14, 0.18, 1.1, 7, dummyCloth, 0, 0.6, 0, z);
    sphere(0.15, 8, dummyCloth, 0, 1.25, 0, z);
    beam([0, 0.9, 0], [0.3, 0.8, 0.2], 0.05, dummyCloth, z);
    z.position.set(-0.6 + i * 0.7, 0, i % 2 === 0 ? -1.1 : 1.1);
    z.rotation.z = i % 2 === 0 ? 0.25 : -0.25;
    zombieTrain.add(z);
  }
  // 隧道口木板框
  box(2.0, 1.8, 0.6, darkTunnel, 1.2, 0.9, -1.2, zombieTrain);
  root.add(zombieTrain);

  // === AMU-04 尖叫鬼屋（東北 7.5, -10）全黑無燈，補封板門與窄窗分件 ===
  const screamMat = new THREE.MeshStandardMaterial({ color: 0x0c0a0d, roughness: 0.98 });
  box(3.4, 3.0, 4.0, screamMat, 7.5, 1.5, -10.0);
  box(3.5, 0.18, 4.1, darkTunnel, 7.5, 3.08, -10.0);
  // 封板門＋交叉斜撐
  box(0.9, 1.6, 0.1, boothWood, 6.6, 0.8, -7.95);
  beam([6.25, 0.15, -7.9], [6.95, 1.55, -7.9], 0.05, oldWood);
  beam([6.95, 0.15, -7.9], [6.25, 1.55, -7.9], 0.05, oldWood);
  // 兩道高窄裂窗
  box(0.7, 0.18, 0.08, darkTunnel, 8.4, 1.9, -7.95);
  box(0.5, 0.18, 0.08, darkTunnel, 7.5, 2.2, -7.95);

  // === AMU-05 無頭騎士旋轉杯（西側 -4.4, 3.5；平台內縮避開運河）===
  const teacupGroup = new THREE.Group();
  teacupGroup.position.set(-4.4, 0, 3.5);
  cyl(1.9, 1.9, 0.2, 18, trackBedMat, 0, 0.1, 0, teacupGroup);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const cup = new THREE.Group();
    const body = cyl(0.72, 0.58, 0.6, 12, porcelainMat, 0, 0.5, 0, cup);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 12, Math.PI), brass);
    handle.position.set(0.7, 0.5, 0);
    handle.rotation.z = Math.PI / 2;
    cup.add(handle);
    cup.position.set(Math.cos(angle) * 1.25, 0, Math.sin(angle) * 1.25);
    cup.userData.phase = angle;
    teacupGroup.add(cup);
  }
  // 中央無頭盔甲：身體＋肩甲＋空頸，無頭顱
  const armorMat = new THREE.MeshStandardMaterial({ color: mirrorSilver, metalness: 0.8, roughness: 0.3 });
  armorMat.envMapIntensity = 0.55;
  box(0.34, 0.9, 0.24, armorMat, 0, 1.0, 0, teacupGroup);
  box(0.5, 0.18, 0.26, armorMat, 0, 1.45, 0, teacupGroup);
  cyl(0.07, 0.07, 0.2, 8, armorMat, 0, 1.62, 0, teacupGroup);
  // 人頭道具（預設隱藏，animator 週期浮現收回）
  const headMat = new THREE.MeshStandardMaterial({ color: 0xd8cdc4, roughness: 0.6 });
  const teacupHead = sphere(0.18, 10, headMat, 0, 0.6, 0, teacupGroup);
  teacupHead.visible = false;
  root.add(teacupGroup);

  // === AMU-06 死亡摩天輪（東南口袋 7.2, 5.8；縮小輪徑避開迷宮與東牆）===
  const ferrisWheel = new THREE.Group();
  ferrisWheel.position.set(7.2, 0, 5.8);
  const ferrisCabins: THREE.Group[] = [];
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 10, 28), rustMetal);
  wheelRim.position.y = 2.9;
  ferrisWheel.add(wheelRim);
  const hub = cyl(0.26, 0.26, 0.36, 12, brass, 0, 2.9, 0, ferrisWheel);
  hub.rotation.x = Math.PI / 2;
  // 輪輻
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    beam([0, 2.9, 0], [Math.cos(a) * 2.2, 2.9 + Math.sin(a) * 2.2, 0], 0.05, rustMetal, ferrisWheel);
  }
  // A 字支架
  beam([-1.0, 0, 0], [0, 2.9, 0], 0.11, rustMetal, ferrisWheel);
  beam([1.0, 0, 0], [0, 2.9, 0], 0.11, rustMetal, ferrisWheel);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const cabin = new THREE.Group();
    box(1.1, 0.85, 0.9, fuchsiaPaint, 0, 0, 0, cabin);
    box(1.0, 0.6, 0.06, scribbleMat, 0, 0.05, 0.46, cabin);
    beam([0, 0.42, 0], [0, 0.75, 0], 0.04, goldFaded, cabin);
    cabin.position.set(Math.cos(angle) * 2.2, 2.9 + Math.sin(angle) * 2.2, 0);
    cabin.userData.phase = angle;
    ferrisWheel.add(cabin);
    ferrisCabins.push(cabin);
  }
  root.add(ferrisWheel);

  // === AMU-07 幽靈船（西南 -8.0, 6.5）運河水道 ===
  const canalWater = new THREE.MeshStandardMaterial({ color: 0x101a1c, roughness: 0.28, metalness: 0.05 });
  canalWater.envMapIntensity = 0.4;
  box(3.0, 0.12, 7.0, canalWater, -8.0, 0.06, 6.5);
  box(0.2, 1.4, 7.0, wallMat, -9.6, 0.7, 6.5);
  box(0.2, 1.4, 7.0, wallMat, -6.4, 0.7, 6.5);
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x27351f, roughness: 0.95 });
  for (let i = 0; i < 6; i++) {
    box(0.22, 0.3, 0.8, mossMat, -9.6, 1.3, 3.5 + i * 1.2);
    box(0.22, 0.3, 0.8, mossMat, -6.4, 1.3, 3.5 + i * 1.2);
  }
  const rowboat = new THREE.Group();
  box(2.4, 0.4, 0.9, boothWood, 0, 0.3, 0, rowboat);
  box(0.5, 0.5, 0.8, boothWood, -1.0, 0.45, 0, rowboat);
  // 艙內長凳＋擱桨
  box(1.0, 0.08, 0.7, oldWood, 0.2, 0.55, 0, rowboat);
  beam([0.8, 0.3, 0.4], [1.6, 0.2, 0.9], 0.05, oldWood, rowboat);
  rowboat.position.set(-8.0, 0.2, 5.2);
  root.add(rowboat);
  // 黑隧道口
  box(1.6, 1.6, 0.6, darkTunnel, -8.0, 0.8, 9.9);

  // === AMU-08 喪屍碰碰車（中南 0.5, 6.8）===
  const bumperArena = new THREE.Group();
  bumperArena.position.set(0.5, 0, 6.8);
  box(4.6, 0.1, 4.6, trackBedMat, 0, 0.05, 0, bumperArena);
  // 邊欄
  box(4.6, 0.5, 0.15, goldFaded, 0, 0.3, -2.3, bumperArena);
  box(4.6, 0.5, 0.15, goldFaded, 0, 0.3, 2.3, bumperArena);
  box(0.15, 0.5, 4.6, goldFaded, -2.3, 0.3, 0, bumperArena);
  box(0.15, 0.5, 4.6, goldFaded, 2.3, 0.3, 0, bumperArena);
  // 頂部電桿網格
  for (let i = -2; i <= 2; i++) {
    beam([i, 2.6, -2.2], [i, 2.6, 2.2], 0.03, rustMetal, bumperArena);
    beam([-2.2, 2.6, i], [2.2, 2.6, i], 0.03, rustMetal, bumperArena);
  }
  const bumperRigs: AmusementBumperRig[] = [];
  for (let i = 0; i < 4; i++) {
    const bcar = new THREE.Group();
    box(1.2, 0.5, 0.7, fuchsiaPaint, 0, 0.4, 0, bcar);
    const bumper = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 14, Math.PI), goldFaded);
    bumper.rotation.x = Math.PI / 2;
    bumper.position.y = 0.3;
    bcar.add(bumper);
    cyl(0.13, 0.16, 0.7, 7, dummyCloth, 0, 0.95, 0, bcar);
    bcar.position.set(-1.4 + i * 0.95, 0, -1.3 + (i % 2) * 2.6);
    bumperArena.add(bcar);
    bumperRigs.push({ g: bcar, angle: (i / 4) * Math.PI * 2, radius: 1.5, speed: 0.35 + i * 0.07 });
  }
  root.add(bumperArena);

  // === AMU-09 恐怖嬰兒房（南側 -5.6, 11.0）===
  const nursery = new THREE.Group();
  nursery.position.set(-5.6, 0, 11.0);
  const nurseryDolls: THREE.Group[] = [];
  const cribWood = new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.85 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: 0xc9b89a, roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const crib = new THREE.Group();
    box(1.2, 0.15, 0.6, cribWood, 0, 0.2, 0, crib);
    box(1.1, 0.1, 0.5, mattressMat, 0, 0.32, 0, crib);
    for (const px of [-0.55, 0.55]) {
      for (const pz of [-0.25, 0.25]) {
        box(0.06, 0.7, 0.06, cribWood, px, 0.55, pz, crib);
      }
    }
    box(1.2, 0.4, 0.06, cribWood, 0, 0.6, -0.3, crib);
    const doll = new THREE.Group();
    box(0.22, 0.3, 0.18, headMat, 0, 0.5, 0, doll);
    sphere(0.15, 8, headMat, 0, 0.78, 0, doll);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
    sphere(0.03, 6, eyeMat, -0.05, 0.8, 0.13, doll);
    sphere(0.03, 6, eyeMat, 0.05, 0.8, 0.13, doll);
    doll.position.set(0, 0, 0);
    crib.add(doll);
    crib.position.set(-1.8 + i * 1.2, 0, 0);
    nursery.add(crib);
    nurseryDolls.push(doll);
  }
  // 吊鈴環：中央立柱＋橫梁＋三條細繩與墜飾（補懸吊分件，避免圓環浮空）
  cyl(0.03, 0.03, 1.9, 6, brass, 0, 0.95, 0, nursery);
  box(1.2, 0.05, 0.05, brass, 0, 1.9, 0, nursery);
  const mobile = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 12), brass);
  mobile.position.set(0, 1.5, 0);
  nursery.add(mobile);
  for (let i = -1; i <= 1; i++) {
    beam([i * 0.4, 1.88, 0], [i * 0.4, 1.45, 0], 0.012, brass, nursery);
    sphere(0.07, 8, i === 0 ? creamTrim : fuchsiaPaint, i * 0.4, 1.38, 0, nursery);
  }
  // 散落奶瓶
  const bottleMat = new THREE.MeshStandardMaterial({ color: 0xd8cdc4, roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    cyl(0.06, 0.08, 0.22, 8, bottleMat, -1.4 + i * 1.3, 0.15, 0.6, nursery);
  }
  root.add(nursery);

  // === AMU-10 午夜馬戲團帳篷（東南 5.6, 11.4；內縮輪徑避免越出地坪）===
  const circusTent = new THREE.Group();
  circusTent.position.set(5.6, 0, 11.4);
  const tent = new THREE.Mesh(new THREE.ConeGeometry(2.5, 3.2, 12), tentMat);
  tent.position.y = 1.6;
  circusTent.add(tent);
  const tentBand = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.08, 8, 24), goldFaded);
  tentBand.rotation.x = Math.PI / 2;
  tentBand.position.y = 0.45;
  circusTent.add(tentBand);
  // 入口布簾半綁
  box(0.5, 1.8, 0.08, tentMat, -0.4, 0.9, 2.4, circusTent);
  box(0.5, 1.8, 0.08, tentMat, 0.4, 0.9, 2.4, circusTent);
  // AMU-10 午夜門板：午夜前封鎖入口，午夜後由 animator 移除
  const circusGate = box(1.05, 2.0, 0.1, oldWood, 0, 1.0, 2.5, circusTent);
  circusGate.name = 'amu10_gate';
  // 環邊空木看台長椅
  for (let i = 0; i < 4; i++) {
    box(1.6, 0.12, 0.4, oldWood, -2.2 + i * 1.5, 0.5, 2.1, circusTent);
    box(1.6, 0.5, 0.08, oldWood, -2.2 + i * 1.5, 0.8, 1.9, circusTent);
  }
  // 表演環沙地
  box(2.4, 0.05, 2.4, new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: 0.95 }), 0, 0.03, 0, circusTent);
  root.add(circusTent);
  const circusSpot = new THREE.SpotLight(0xd8cdc4, 16, 18, Math.PI / 6, 0.4, 1.2);
  circusSpot.position.set(5.6, 4.2, 11.4);
  circusSpot.target.position.set(5.6, 0, 11.4);
  root.add(circusSpot);
  root.add(circusSpot.target);

  // === 週邊填充：售票拱門、攤位、氣球、欄杆、街燈、碎屑 ===
  const ticketBooth = box(1.8, 1.9, 1.2, boothWood, -11.4, 0.95, 8.2);
  const boothWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x1a1510, emissive: 0xffcb82, emissiveIntensity: 0.4 }),
  );
  boothWindow.position.set(-10.48, 1.25, 8.2);
  boothWindow.rotation.y = Math.PI / 2;
  root.add(boothWindow);
  // 售票拱門
  beam([-12.4, 0, 8.2], [-12.4, 3.0, 8.2], 0.1, goldFaded);
  beam([-10.4, 0, 8.2], [-10.4, 3.0, 8.2], 0.1, goldFaded);
  beam([-12.4, 3.0, 8.2], [-10.4, 3.0, 8.2], 0.1, goldFaded);

  const popCart = box(1.4, 1.5, 1.0, boothWood, -5.5, 0.75, 8.6);
  const candyCart = box(1.2, 1.4, 0.9, fuchsiaPaint, -3.9, 0.7, 8.8);
  // 爆米花紙桶堆
  const bucketMat = new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.8 });
  for (let i = 0; i < 4; i++) {
    cyl(0.12, 0.1, 0.2, 8, bucketMat, -6.0 + i * 0.3, 1.6, 8.4);
  }
  // 氣球束（半癟球體繫斷繩）
  const balloonMat = new THREE.MeshStandardMaterial({ color: fuchsia, roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const balloon = sphere(0.28, 10, i % 2 === 0 ? balloonMat : creamTrim, -12.2 + i * 0.3, 2.2 + (i % 2) * 0.3, 7.4);
    balloon.scale.y = 0.85;
    beam([balloon.position.x, 2.0, 7.4], [balloon.position.x, 0.4, 7.6], 0.015, brass);
  }

  // 鏽金圍欄分段（收在運河東牆與碰碰車西欄之間的空帶，不跨水道與場地）
  for (let i = 0; i < 2; i++) {
    box(1.6, 0.08, 0.08, goldFaded, -5.5 + i * 1.8, 0.8, 6.4);
  }
  for (let i = 0; i < 3; i++) {
    box(0.08, 0.9, 0.08, goldFaded, -5.9 + i * 1.8, 0.45, 6.4);
  }

  // 三盞舊街燈（中盞移到木馬西側空地，燈柱不穿入旋轉設施平台）
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffcb82, emissive: 0xffcb82, emissiveIntensity: 0.6, roughness: 0.4 });
  const lampPos: [number, number][] = [[-10.0, -4.0], [-5.5, 0.5], [3.0, -4.0]];
  for (let i = 0; i < 3; i++) {
    const [lx, lz] = lampPos[i];
    cyl(0.06, 0.08, 3.2, 8, rustMetal, lx, 1.6, lz);
    sphere(0.14, 8, lampMat, lx, 3.3, lz);
  }

  // 地面碎屑：落葉、票根、爆米花
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4a3a22, roughness: 0.95 });
  const ticketMat = new THREE.MeshStandardMaterial({ color: 0xc9b89a, roughness: 0.85 });
  for (let i = 0; i < 26; i++) {
    const px = -11 + hash2d(i, 101) * 21;
    const pz = -14 + hash2d(i, 102) * 26;
    const scrap = box(0.14, 0.015, 0.08, i % 3 === 0 ? ticketMat : leafMat, px, 0.03, pz);
    scrap.rotation.y = hash2d(i, 103) * Math.PI;
  }
  // 雜物箱與翻倒推車（移至東南空地，避開摩天輪新位）
  box(0.8, 0.7, 0.8, oldWood, 6.5, 0.35, -5.5);
  const cart = new THREE.Group();
  box(0.9, 0.5, 0.6, rustMetal, 0, 0.3, 0, cart);
  cart.position.set(9.3, 0.25, 11.8);
  cart.rotation.z = 0.5;
  root.add(cart);

  // === 出口傳送門：紫紅發光圓環，西牆口袋 (-11.7, 1.35, -6.2) ===
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: fuchsia, emissive: fuchsia, emissiveIntensity: 1.4 }),
  );
  portalRing.position.set(-11.7, 1.35, -6.2);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  // === 三組點光 ===
  const foyerLight = new THREE.PointLight(0xffcb82, 10, 14, 1.5);
  foyerLight.position.set(-11.0, 3.3, 8.0);
  root.add(foyerLight);

  const accentLight = new THREE.PointLight(fuchsia, 14, 22, 1.4);
  accentLight.position.set(-1.5, 3.8, -2.0);
  root.add(accentLight);

  const mirrorLight = new THREE.PointLight(mirrorSilver, 8, 12, 1.5);
  mirrorLight.position.set(6.5, 3.0, 0.0);
  root.add(mirrorLight);

  // === 地面薄霧（kit 共用煙霧貼圖與 plume 輔助）===
  const fogTex = fogSpriteTex();
  const fogSprites: THREE.Mesh[] = [];
  const fogGeo = new THREE.PlaneGeometry(4, 4);
  for (let i = 0; i < 7; i++) {
    const fogMat = new THREE.MeshBasicMaterial({
      map: fogTex,
      color: 0xbcc8d2,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const fx = -10 + hash2d(i, 111) * 19;
    const fz = -13 + hash2d(i, 112) * 24;
    const plume = addFogPlume(root, fogGeo, fogMat, fx, fz, hash2d(i, 113) * Math.PI * 2);
    fogSprites.push(plume);
  }

  scene.add(root);
  return {
    root,
    coasterCars,
    carouselGroup,
    mirrorMazeGroup,
    portalRing,
    accentLight,
    foyerLight,
    mirrorLight,
    carouselHorses,
    ferrisWheel,
    ferrisCabins,
    teacupGroup,
    teacupHead,
    bumperRigs,
    nurseryDolls,
    stringBulbs,
    circusSpot,
    circusGate,
    fogSprites,
  };
}
