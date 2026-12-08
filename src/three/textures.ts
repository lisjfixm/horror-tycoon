import * as THREE from 'three';

export interface HospitalTextureSet {
  tileMap: THREE.CanvasTexture;
  tileBump: THREE.CanvasTexture;
  tileRoughness: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  cementMap: THREE.CanvasTexture;
  cementBump: THREE.CanvasTexture;
  noticeBoardMap: THREE.CanvasTexture;
  exitSignMap: THREE.CanvasTexture;
  pharmacySignMap: THREE.CanvasTexture;
  archiveSignMap: THREE.CanvasTexture;
  linenLockedSignMap: THREE.CanvasTexture;
  hubFloorMap: THREE.CanvasTexture;
  hubMapSignMap: THREE.CanvasTexture;
  portalHospitalSignMap: THREE.CanvasTexture;
  portalManorSignMap: THREE.CanvasTexture;
  portalLabSignMap: THREE.CanvasTexture;
  portalMorgueSignMap: THREE.CanvasTexture;
  corridorWardSignMap: THREE.CanvasTexture;
  wardPlaque101Map: THREE.CanvasTexture;
  wardPlaqueIcuMap: THREE.CanvasTexture;
  hiddenSignMap: THREE.CanvasTexture;
  fadedPosterMap: THREE.CanvasTexture;
  hazardStripeMap: THREE.CanvasTexture;
  archiveGateSignMap: THREE.CanvasTexture;
  exitCorridorSignMap: THREE.CanvasTexture;
  exitPortalSignMap: THREE.CanvasTexture;
  hubReturnPortalSignMap: THREE.CanvasTexture;
  westWingSealedMap: THREE.CanvasTexture;
  corridorArrowMap: THREE.CanvasTexture;
  souvenirSignMap: THREE.CanvasTexture;
  vipCharterSignMap: THREE.CanvasTexture;
  morgueFloorMap: THREE.CanvasTexture;
  morgueWallMap: THREE.CanvasTexture;
  morgueWingSignMap: THREE.CanvasTexture;
  manorFloorMap: THREE.CanvasTexture;
  manorWallMap: THREE.CanvasTexture;
  manorCalligraphyMap: THREE.CanvasTexture;
  manorWingSignMap: THREE.CanvasTexture;
  labFloorMap: THREE.CanvasTexture;
  labWallMap: THREE.CanvasTexture;
  labWingSignMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  fogSpriteMap: THREE.CanvasTexture;
  ecgCanvas: HTMLCanvasElement;
  ecgCtx: CanvasRenderingContext2D;
  ecgTexture: THREE.CanvasTexture;
  dispose: () => void;
}

function configureTexture(
  tex: THREE.CanvasTexture,
  maxAniso: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic hash for reproducible grime/stains */
function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/** Creates 1980s peeling pale-green/ivory hospital tile albedo, bump & roughness textures */
function createTileTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Grout base
  ctx.fillStyle = '#1e2824';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d8d8d8';
  rCtx.fillRect(0, 0, size, size);

  const tiles = 8;
  const step = size / tiles;
  const gap = 3;

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const h = hash2d(tx, ty);
      const isAlt = (tx + ty) % 2 === 0;
      const baseR = isAlt ? 96 : 84;
      const baseG = isAlt ? 114 : 104;
      const baseB = isAlt ? 105 : 96;
      const jitter = Math.round((h - 0.5) * 16);

      ctx.fillStyle = `rgb(${baseR + jitter}, ${baseG + jitter}, ${baseB + jitter})`;
      ctx.fillRect(tx * step + gap, ty * step + gap, step - gap * 2, step - gap * 2);

      // Subtle grime/moisture stain on some tiles
      if (h > 0.62) {
        ctx.fillStyle = `rgba(30, 42, 34, ${(h - 0.6) * 0.65})`;
        ctx.fillRect(tx * step + gap, ty * step + gap, step - gap * 2, step - gap * 2);
      }

      // Bump height for tile body
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(tx * step + gap, ty * step + gap, step - gap * 2, step - gap * 2);

      // Wet reflective patches vs dusty matte tiles
      const roughVal = h > 0.55 ? 78 : 152;
      rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rCtx.fillRect(tx * step + gap, ty * step + gap, step - gap * 2, step - gap * 2);
    }
  }

  // Add subtle cracks & dust specks
  for (let i = 0; i < 420; i++) {
    const x = hash2d(i, 1) * size;
    const y = hash2d(i, 2) * size;
    const r = 1 + hash2d(i, 3) * 3.5;
    ctx.fillStyle = 'rgba(20, 26, 22, 0.22)';
    ctx.fillRect(x, y, r, r);
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), maxAniso, true, 5, 4),
    bump: configureTexture(new THREE.CanvasTexture(bumpCanvas), maxAniso, false, 5, 4),
    roughness: configureTexture(new THREE.CanvasTexture(roughCanvas), maxAniso, false, 5, 4),
  };
}

/** Creates 1980s hospital dado wall texture (pale dusty teal lower + peeling plaster upper) */
function createHospitalWallTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bCtx = bc.getContext('2d')!;

  // Upper peeling plaster (dirty off-white / sage gray)
  ctx.fillStyle = '#8b9389';
  ctx.fillRect(0, 0, size, size * 0.55);

  // Lower 1980s hospital teal-green painted dado
  ctx.fillStyle = '#476158';
  ctx.fillRect(0, size * 0.55, size, size * 0.45);

  // Horizontal trim stripe
  ctx.fillStyle = '#334841';
  ctx.fillRect(0, size * 0.535, size, size * 0.025);

  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, size * 0.535, size, size * 0.025);

  // Water stains & mold patches
  for (let i = 0; i < 48; i++) {
    const x = hash2d(i, 11) * size;
    const y = hash2d(i, 12) * size;
    const w = 14 + hash2d(i, 13) * 46;
    const h = 24 + hash2d(i, 14) * 90;
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(32, 38, 30, 0.28)');
    grad.addColorStop(1, 'rgba(32, 38, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  // Peeling paint flecks
  for (let i = 0; i < 90; i++) {
    const x = hash2d(i, 21) * size;
    const y = hash2d(i, 22) * size;
    const w = 6 + hash2d(i, 23) * 18;
    const h = 4 + hash2d(i, 24) * 14;
    ctx.fillStyle = 'rgba(54, 58, 52, 0.35)';
    ctx.fillRect(x, y, w, h);
    bCtx.fillStyle = '#525252';
    bCtx.fillRect(x, y, w, h);
  }

  // Bottom damp baseboard grime
  const baseGrad = ctx.createLinearGradient(0, size * 0.85, 0, size);
  baseGrad.addColorStop(0, 'rgba(18, 22, 19, 0)');
  baseGrad.addColorStop(1, 'rgba(18, 22, 19, 0.55)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, size * 0.85, size, size * 0.15);

  return {
    map: configureTexture(new THREE.CanvasTexture(c), maxAniso, true, 2, 1),
    bump: configureTexture(new THREE.CanvasTexture(bc), maxAniso, false, 2, 1),
  };
}

/** Rough stained cement floor for Linen Room, Archive Room, and Hidden Room */
function createCementTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bCtx = bc.getContext('2d')!;

  ctx.fillStyle = '#5a605d';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = hash2d(i, 31) * size;
    const y = hash2d(i, 32) * size;
    const w = 4 + hash2d(i, 33) * 26;
    const h = 4 + hash2d(i, 34) * 26;
    const v = 72 + Math.floor(hash2d(i, 35) * 32);
    ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 2}, 0.22)`;
    ctx.fillRect(x, y, w, h);

    const bv = 90 + Math.floor(hash2d(i, 36) * 70);
    bCtx.fillStyle = `rgba(${bv}, ${bv}, ${bv}, 0.25)`;
    bCtx.fillRect(x, y, w, h);
  }

  // Expansion joint lines
  ctx.strokeStyle = 'rgba(26, 30, 28, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.stroke();

  return {
    map: configureTexture(new THREE.CanvasTexture(c), maxAniso, true, 3, 3),
    bump: configureTexture(new THREE.CanvasTexture(bc), maxAniso, false, 3, 3),
  };
}

function createSignTexture(
  maxAniso: number,
  bg: string,
  border: string,
  title: string,
  subtitle: string,
  accent: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 232);

  // Subtle aging stains
  ctx.fillStyle = 'rgba(15, 20, 16, 0.14)';
  ctx.fillRect(0, 185, 512, 71);

  ctx.fillStyle = accent;
  ctx.font = 'bold 56px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 108);

  ctx.fillStyle = '#c2cfc9';
  ctx.font = '500 28px "IBM Plex Mono", "Noto Sans TC", sans-serif';
  ctx.fillText(subtitle, 256, 178);

  return configureTexture(new THREE.CanvasTexture(c), maxAniso, true, 1, 1);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createFogSpriteTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // High-contrast organic swirling white dry-ice mist cluster with clear transparent margin
  const lobes: [number, number, number, number][] = [
    [128, 128, 72, 0.88],
    [92, 118, 56, 0.76],
    [164, 124, 58, 0.74],
    [122, 92, 50, 0.68],
    [142, 158, 54, 0.72],
    [74, 140, 38, 0.52],
    [182, 146, 36, 0.48],
    [106, 158, 42, 0.58],
    [154, 96, 38, 0.54],
  ];

  for (const [cx, cy, r, peak] of lobes) {
    const grad = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${peak})`);
    grad.addColorStop(0.42, `rgba(242, 250, 255, ${(peak * 0.68).toFixed(2)})`);
    grad.addColorStop(0.76, `rgba(224, 240, 248, ${(peak * 0.22).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(215, 236, 246, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function drawEcgMonitorFrame(
  ctx: CanvasRenderingContext2D,
  time: number,
  alarmActive: boolean,
): void {
  const w = 256;
  const h = 160;
  ctx.fillStyle = '#07110d';
  ctx.fillRect(0, 0, w, h);

  // Subtle oscilloscope grid
  ctx.strokeStyle = 'rgba(42, 110, 82, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Waveform
  ctx.strokeStyle = alarmActive ? '#ef4444' : '#34d399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x < w; x += 3) {
    let y = 84;
    if (!alarmActive) {
      const phase = ((x / 52 - time * 1.4) % 1 + 1) % 1;
      if (phase > 0.42 && phase < 0.47) y = 84 - 12;
      else if (phase >= 0.47 && phase < 0.51) y = 84 + 14;
      else if (phase >= 0.51 && phase < 0.55) y = 84 - 46;
      else if (phase >= 0.55 && phase < 0.59) y = 84 + 22;
      else if (phase >= 0.65 && phase < 0.74) y = 84 - 9;
    } else {
      y = 84 + Math.sin(x * 0.3 + time * 18) * 1.8; // Flatline jitter
    }
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Digital HR number
  ctx.fillStyle = alarmActive ? '#f87171' : '#6ee7b7';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(alarmActive ? '000' : String(72 + Math.round(Math.sin(time * 2) * 3)), w - 12, 32);
  ctx.font = '12px monospace';
  ctx.fillText(alarmActive ? 'ALARM' : 'BPM', w - 12, 48);
}

export function createHospitalTextures(maxAniso: number): HospitalTextureSet {
  const tile = createTileTextures(maxAniso);
  const wall = createHospitalWallTextures(maxAniso);
  const cement = createCementTextures(maxAniso);

  const noticeBoardMap = createSignTexture(
    maxAniso,
    '#2a352f',
    '#64786e',
    '仁安醫院 ‧ 住院登記處',
    '探病須知 · 病房分佈 · 領取參觀證',
    '#e4ece7',
  );
  const exitSignMap = createSignTexture(
    maxAniso,
    '#103425',
    '#34d399',
    '← 主走廊 ‧ 病房區',
    'WARD 101-104 / ICU',
    '#6ee7b7',
  );
  const pharmacySignMap = createSignTexture(
    maxAniso,
    '#1e2b2b',
    '#5e827d',
    '藥劑室 ‧ 配藥房',
    '處方編碼核對 / 調劑擺盤',
    '#d8ebe6',
  );
  const archiveSignMap = createSignTexture(
    maxAniso,
    '#2d261b',
    '#b88c46',
    '事故檔案室',
    '1984 封院卷宗 / 錄音母帶',
    '#f6d38b',
  );
  const linenLockedSignMap = createSignTexture(
    maxAniso,
    '#2b221e',
    '#9a5b3c',
    '布草間（待擴建）',
    '請於升級樹解鎖側房',
    '#e9a982',
  );

  // v0.3 Spatial-Folding Hub Lobby & Theme Portal Signage
  const hubFloorCanvas = document.createElement('canvas');
  hubFloorCanvas.width = 512;
  hubFloorCanvas.height = 512;
  const hCtx = hubFloorCanvas.getContext('2d')!;
  hCtx.fillStyle = '#252b2a';
  hCtx.fillRect(0, 0, 512, 512);
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      const h = hash2d(tx + 9, ty + 17);
      const v = (tx + ty) % 2 === 0 ? 54 : 46;
      const j = Math.round((h - 0.5) * 10);
      hCtx.fillStyle = `rgb(${v + j}, ${v + j + 4}, ${v + j + 2})`;
      hCtx.fillRect(tx * 128 + 3, ty * 128 + 3, 122, 122);
      if (h > 0.55) {
        hCtx.fillStyle = 'rgba(18, 22, 20, 0.25)';
        hCtx.fillRect(tx * 128 + 10, ty * 128 + 10, 108, 108);
      }
    }
  }
  // Subtle wheel tracks & dust marks
  hCtx.strokeStyle = 'rgba(18, 20, 19, 0.35)';
  hCtx.lineWidth = 6;
  hCtx.beginPath();
  hCtx.moveTo(0, 210);
  hCtx.lineTo(512, 228);
  hCtx.moveTo(0, 260);
  hCtx.lineTo(512, 276);
  hCtx.stroke();
  const hubFloorMap = configureTexture(new THREE.CanvasTexture(hubFloorCanvas), maxAniso, true, 4, 2);

  const hubMapSignMap = createSignTexture(
    maxAniso,
    '#1b2321',
    '#7c948b',
    '驚魂館 ‧ 空間折疊總大廳',
    '01 廢棄醫院（開放）· 02 古宅深院 · 03 地下實驗室 · 04 停屍間',
    '#e8f0ec',
  );
  const portalHospitalSignMap = createSignTexture(
    maxAniso,
    '#0e2920',
    '#34d399',
    '01 廢棄醫院',
    '空間折疊長廊接入 · 營運開放',
    '#6ee7b7',
  );
  const portalManorSignMap = createSignTexture(
    maxAniso,
    '#291f14',
    '#d99b38',
    '02 古宅深院',
    '暖燭深檀 · 木板封鎖待解鎖',
    '#f6c978',
  );
  const portalLabSignMap = createSignTexture(
    maxAniso,
    '#161d29',
    '#5ca4d6',
    '03 地下實驗室',
    '高壓氣閘 · 鋼板封鎖預留',
    '#9ec5e8',
  );
  const portalMorgueSignMap = createSignTexture(
    maxAniso,
    '#0f1c24',
    '#7dd3fc',
    '04 停屍間',
    '高壓低溫翼 · 冰藍暗封槽位',
    '#bae6fd',
  );
  const corridorWardSignMap = createSignTexture(
    maxAniso,
    '#122922',
    '#4d8f78',
    '→ 病房區 ‧ 折線長廊',
    '沿轉角前行 ‧ 進入廢棄醫院本館',
    '#b5e6d3',
  );
  const wardPlaque101Map = createSignTexture(
    maxAniso,
    '#162924',
    '#528576',
    'WARD 101–103',
    '一般住院病房 ‧ 禁止喧嘩',
    '#d6ebe3',
  );
  const wardPlaqueIcuMap = createSignTexture(
    maxAniso,
    '#15252b',
    '#4ea8b8',
    'ICU 隔離重症室',
    '負壓監護 ‧ 觀察窗內勿敲打',
    '#9be5f0',
  );
  const hiddenSignMap = createSignTexture(
    maxAniso,
    '#1b1a1e',
    '#728c83',
    '機密標本室',
    '失蹤病患封存紀錄 · 禁止擅入',
    '#a7dfd0',
  );
  const fadedPosterMap = createSignTexture(
    maxAniso,
    '#2d2c25',
    '#746c56',
    '空間折疊入場須知',
    '請於櫃台領取參觀證 ‧ 切勿跨越封鎖線',
    '#e4d8b4',
  );
  const archiveGateSignMap = createSignTexture(
    maxAniso,
    '#1c1b18',
    '#a3843c',
    '檔案室自動感應門',
    '完成全區探索與解謎後自動解鎖',
    '#f4d68c',
  );
  const exitCorridorSignMap = createSignTexture(
    maxAniso,
    '#102420',
    '#22e3a8',
    '出口折疊長廊 ↓',
    '單向通往醫院出口傳送門',
    '#9ef7dc',
  );
  const exitPortalSignMap = createSignTexture(
    maxAniso,
    '#0d231e',
    '#22e3a8',
    '醫院出口傳送門',
    '空間折疊通道 ‧ 返回總大廳',
    '#a6fce2',
  );
  const hubReturnPortalSignMap = createSignTexture(
    maxAniso,
    '#151c26',
    '#7f96b2',
    '回返傳送門',
    '各主題館出口空間折疊匯流點',
    '#dbeafe',
  );
  const westWingSealedMap = createSignTexture(
    maxAniso,
    '#2b1b18',
    '#a84832',
    '西翼坍塌封閉',
    '禁止通行 ‧ 請沿單向動線前進',
    '#f5c0ad',
  );
  const souvenirSignMap = createSignTexture(
    maxAniso,
    '#241d15',
    '#d99b38',
    '驚魂館周邊販賣台',
    '紀念參觀證 ‧ 壓驚熱飲販售中',
    '#fde68a',
  );
  const vipCharterSignMap = createSignTexture(
    maxAniso,
    '#2a1418',
    '#d4a84f',
    'VIP 夜間包場通道',
    '團體專屬預約 ‧ 紀念錄音體驗',
    '#fef08a',
  );

  // Glowing green reflective directional arrow decal for guide_corridor_signs upgrade
  const arrowCanvas = document.createElement('canvas');
  arrowCanvas.width = 256;
  arrowCanvas.height = 256;
  const aCtx = arrowCanvas.getContext('2d')!;
  aCtx.clearRect(0, 0, 256, 256);
  aCtx.fillStyle = 'rgba(14, 38, 30, 0.82)';
  aCtx.beginPath();
  aCtx.roundRect(18, 18, 220, 220, 24);
  aCtx.fill();
  aCtx.strokeStyle = '#34d399';
  aCtx.lineWidth = 8;
  aCtx.stroke();
  aCtx.fillStyle = '#6ee7b7';
  aCtx.beginPath();
  aCtx.moveTo(128, 44);
  aCtx.lineTo(204, 134);
  aCtx.lineTo(156, 134);
  aCtx.lineTo(156, 212);
  aCtx.lineTo(100, 212);
  aCtx.lineTo(100, 134);
  aCtx.lineTo(52, 134);
  aCtx.closePath();
  aCtx.fill();
  const corridorArrowMap = configureTexture(new THREE.CanvasTexture(arrowCanvas), maxAniso, true, 1, 1);

  // Yellow-black industrial hazard stripe floor decal for Lab Portal 3
  const hazCanvas = document.createElement('canvas');
  hazCanvas.width = 512;
  hazCanvas.height = 128;
  const hzCtx = hazCanvas.getContext('2d')!;
  hzCtx.fillStyle = '#1d1f21';
  hzCtx.fillRect(0, 0, 512, 128);
  hzCtx.fillStyle = '#c4962b';
  for (let sx = -128; sx < 640; sx += 64) {
    hzCtx.beginPath();
    hzCtx.moveTo(sx, 128);
    hzCtx.lineTo(sx + 30, 128);
    hzCtx.lineTo(sx + 78, 0);
    hzCtx.lineTo(sx + 48, 0);
    hzCtx.closePath();
    hzCtx.fill();
  }
  hzCtx.fillStyle = 'rgba(12, 14, 15, 0.36)';
  hzCtx.fillRect(0, 0, 512, 128);
  const hazardStripeMap = configureTexture(new THREE.CanvasTexture(hazCanvas), maxAniso, true, 1, 1);

  // === Expansion Wing Procedural PBR Textures (Morgue / Old Manor / Underground Lab) ===
  // 1. Morgue Floor: cold frosted steel-slate tiles with central drain grates
  const mfC = document.createElement('canvas');
  mfC.width = 512;
  mfC.height = 512;
  const mfCtx = mfC.getContext('2d')!;
  mfCtx.fillStyle = '#1b2730';
  mfCtx.fillRect(0, 0, 512, 512);
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      const alt = (tx + ty) % 2 === 0;
      mfCtx.fillStyle = alt ? '#354957' : '#2d3f4c';
      mfCtx.fillRect(tx * 128 + 3, ty * 128 + 3, 122, 122);
      // Frost edge rime
      mfCtx.strokeStyle = 'rgba(186, 234, 255, 0.22)';
      mfCtx.lineWidth = 2;
      mfCtx.strokeRect(tx * 128 + 7, ty * 128 + 7, 114, 114);
    }
  }
  // Stainless drain grate in center
  mfCtx.fillStyle = '#152028';
  mfCtx.fillRect(216, 216, 80, 80);
  mfCtx.strokeStyle = '#7ea3b8';
  mfCtx.lineWidth = 4;
  for (let gx = 224; gx <= 288; gx += 12) {
    mfCtx.beginPath();
    mfCtx.moveTo(gx, 222);
    mfCtx.lineTo(gx, 290);
    mfCtx.stroke();
  }
  const morgueFloorMap = configureTexture(new THREE.CanvasTexture(mfC), maxAniso, true, 7, 3.5);

  // 2. Morgue Wall: brushed cold ice-blue steel panels + frost streaks
  const mwC = document.createElement('canvas');
  mwC.width = 512;
  mwC.height = 256;
  const mwCtx = mwC.getContext('2d')!;
  mwCtx.fillStyle = '#334857';
  mwCtx.fillRect(0, 0, 512, 256);
  mwCtx.fillStyle = '#243542';
  mwCtx.fillRect(0, 152, 512, 104);
  mwCtx.strokeStyle = '#192630';
  mwCtx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 128) {
    mwCtx.beginPath();
    mwCtx.moveTo(x, 0);
    mwCtx.lineTo(x, 256);
    mwCtx.stroke();
  }
  mwCtx.fillStyle = 'rgba(165, 232, 255, 0.22)';
  for (let i = 0; i < 42; i++) {
    const fx = hash2d(i, 71) * 512;
    const fy = hash2d(i, 72) * 240;
    mwCtx.fillRect(fx, fy, 4 + hash2d(i, 73) * 18, 22 + hash2d(i, 74) * 34);
  }
  const morgueWallMap = configureTexture(new THREE.CanvasTexture(mwC), maxAniso, true, 2, 1);
  const morgueWingSignMap = createSignTexture(
    maxAniso,
    '#0d1d29',
    '#67e8f9',
    '04 停屍間 ‧ 高壓翼',
    'LOW-TEMP MORGUE WING / -8°C',
    '#bae6fd',
  );

  // 3. Old Manor Floor: aged dark bluestone flagstones with damp moss mortar
  const mnrFC = document.createElement('canvas');
  mnrFC.width = 512;
  mnrFC.height = 512;
  const mnrFCtx = mnrFC.getContext('2d')!;
  mnrFCtx.fillStyle = '#1c1f1d';
  mnrFCtx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 4; row++) {
    const offset = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const h = hash2d(col + 10, row + 20);
      const base = 54 + Math.floor(h * 20);
      mnrFCtx.fillStyle = `rgb(${base}, ${base + 4}, ${base + 6})`;
      mnrFCtx.fillRect(col * 128 + offset + 4, row * 128 + 4, 120, 120);
      mnrFCtx.strokeStyle = 'rgba(20, 22, 20, 0.55)';
      mnrFCtx.lineWidth = 2;
      mnrFCtx.strokeRect(col * 128 + offset + 4, row * 128 + 4, 120, 120);
    }
  }
  const manorFloorMap = configureTexture(new THREE.CanvasTexture(mnrFC), maxAniso, true, 6.5, 5.5);

  // 4. Old Manor Wall: aged warm lime plaster + deep sandalwood wainscoting
  const mnrWC = document.createElement('canvas');
  mnrWC.width = 512;
  mnrWC.height = 256;
  const mnrWCtx = mnrWC.getContext('2d')!;
  mnrWCtx.fillStyle = '#8b7a62';
  mnrWCtx.fillRect(0, 0, 512, 148);
  mnrWCtx.fillStyle = '#3b2618';
  mnrWCtx.fillRect(0, 148, 512, 108);
  mnrWCtx.fillStyle = '#5c3c24';
  mnrWCtx.fillRect(0, 142, 512, 10);
  // Subtle plaster water patina
  for (let i = 0; i < 60; i++) {
    const px = hash2d(i, 81) * 512;
    const py = hash2d(i, 82) * 140;
    mnrWCtx.fillStyle = 'rgba(46, 34, 22, 0.18)';
    mnrWCtx.fillRect(px, py, 10 + hash2d(i, 83) * 28, 8 + hash2d(i, 84) * 24);
  }
  // Vertical timber wainscoting grooves
  mnrWCtx.strokeStyle = '#24160d';
  mnrWCtx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    mnrWCtx.beginPath();
    mnrWCtx.moveTo(x, 152);
    mnrWCtx.lineTo(x, 256);
    mnrWCtx.stroke();
  }
  const manorWallMap = configureTexture(new THREE.CanvasTexture(mnrWC), maxAniso, true, 2, 1);

  // 5. Old Manor Hanging Calligraphy Scroll
  const calC = document.createElement('canvas');
  calC.width = 256;
  calC.height = 512;
  const calCtx = calC.getContext('2d')!;
  calCtx.fillStyle = '#4e331f';
  calCtx.fillRect(0, 0, 256, 512);
  calCtx.fillStyle = '#d8c59e';
  calCtx.fillRect(26, 44, 204, 424);
  calCtx.strokeStyle = '#8b6534';
  calCtx.lineWidth = 4;
  calCtx.strokeRect(32, 50, 192, 412);
  calCtx.fillStyle = '#1f1812';
  calCtx.font = 'bold 58px "Noto Serif TC", "Noto Sans TC", serif';
  calCtx.textAlign = 'center';
  calCtx.textBaseline = 'middle';
  ['深', '院', '舊', '事'].forEach((ch, idx) => {
    calCtx.fillText(ch, 128, 128 + idx * 82);
  });
  // Crimson seal stamp
  calCtx.fillStyle = '#991b1b';
  calCtx.fillRect(58, 386, 36, 36);
  const manorCalligraphyMap = configureTexture(new THREE.CanvasTexture(calC), maxAniso, true, 1, 1);

  const manorWingSignMap = createSignTexture(
    maxAniso,
    '#24180e',
    '#d99b38',
    '02 古宅深院 ‧ 解謎庭院',
    'ANCESTRAL MANOR / PUZZLE LOCK WING',
    '#fbbf24',
  );

  // 6. Underground Lab Floor: dark industrial steel-concrete with hazard stripe perimeter bands
  const labFC = document.createElement('canvas');
  labFC.width = 512;
  labFC.height = 512;
  const labFCtx = labFC.getContext('2d')!;
  labFCtx.fillStyle = '#2b343d';
  labFCtx.fillRect(0, 0, 512, 512);
  labFCtx.strokeStyle = '#1d242b';
  labFCtx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    labFCtx.beginPath();
    labFCtx.moveTo(i, 0);
    labFCtx.lineTo(i, 512);
    labFCtx.moveTo(0, i);
    labFCtx.lineTo(512, i);
    labFCtx.stroke();
  }
  // Subtle yellow-black caution strip along one edge of tile pattern
  labFCtx.fillStyle = '#b58618';
  labFCtx.fillRect(0, 484, 512, 24);
  labFCtx.fillStyle = '#14171a';
  for (let sx = -32; sx < 544; sx += 36) {
    labFCtx.beginPath();
    labFCtx.moveTo(sx, 508);
    labFCtx.lineTo(sx + 18, 508);
    labFCtx.lineTo(sx + 34, 484);
    labFCtx.lineTo(sx + 16, 484);
    labFCtx.closePath();
    labFCtx.fill();
  }
  const labFloorMap = configureTexture(new THREE.CanvasTexture(labFC), maxAniso, true, 6.5, 5.5);

  // 7. Underground Lab Wall: riveted steel-blue industrial bulkhead with warning line
  const labWC = document.createElement('canvas');
  labWC.width = 512;
  labWC.height = 256;
  const labWCtx = labWC.getContext('2d')!;
  labWCtx.fillStyle = '#314454';
  labWCtx.fillRect(0, 0, 512, 256);
  labWCtx.fillStyle = '#22313e';
  labWCtx.fillRect(0, 156, 512, 100);
  labWCtx.fillStyle = '#5ca4d6';
  labWCtx.fillRect(0, 150, 512, 6);
  labWCtx.strokeStyle = '#18222c';
  labWCtx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 128) {
    labWCtx.beginPath();
    labWCtx.moveTo(x, 0);
    labWCtx.lineTo(x, 256);
    labWCtx.stroke();
  }
  const labWallMap = configureTexture(new THREE.CanvasTexture(labWC), maxAniso, true, 2, 1);

  const labWingSignMap = createSignTexture(
    maxAniso,
    '#0e1a26',
    '#5ca4d6',
    '03 地下實驗室 ‧ 氣閘區',
    'UNDERGROUND BIO-LAB / ACTOR WING',
    '#93c5fd',
  );

  const contactShadowMap = createContactShadowTexture();
  const fogSpriteMap = createFogSpriteTexture();

  const ecgCanvas = document.createElement('canvas');
  ecgCanvas.width = 256;
  ecgCanvas.height = 160;
  const ecgCtx = ecgCanvas.getContext('2d')!;
  drawEcgMonitorFrame(ecgCtx, 0, false);
  const ecgTexture = configureTexture(new THREE.CanvasTexture(ecgCanvas), maxAniso, true, 1, 1);

  return {
    tileMap: tile.map,
    tileBump: tile.bump,
    tileRoughness: tile.roughness,
    wallMap: wall.map,
    wallBump: wall.bump,
    cementMap: cement.map,
    cementBump: cement.bump,
    noticeBoardMap,
    exitSignMap,
    pharmacySignMap,
    archiveSignMap,
    linenLockedSignMap,
    hubFloorMap,
    hubMapSignMap,
    portalHospitalSignMap,
    portalManorSignMap,
    portalLabSignMap,
    portalMorgueSignMap,
    corridorWardSignMap,
    wardPlaque101Map,
    wardPlaqueIcuMap,
    hiddenSignMap,
    fadedPosterMap,
    hazardStripeMap,
    archiveGateSignMap,
    exitCorridorSignMap,
    exitPortalSignMap,
    hubReturnPortalSignMap,
    westWingSealedMap,
    corridorArrowMap,
    souvenirSignMap,
    vipCharterSignMap,
    morgueFloorMap,
    morgueWallMap,
    morgueWingSignMap,
    manorFloorMap,
    manorWallMap,
    manorCalligraphyMap,
    manorWingSignMap,
    labFloorMap,
    labWallMap,
    labWingSignMap,
    contactShadowMap,
    fogSpriteMap,
    ecgCanvas,
    ecgCtx,
    ecgTexture,
    dispose: () => {
      tile.map.dispose();
      tile.bump.dispose();
      tile.roughness.dispose();
      wall.map.dispose();
      wall.bump.dispose();
      cement.map.dispose();
      cement.bump.dispose();
      noticeBoardMap.dispose();
      exitSignMap.dispose();
      pharmacySignMap.dispose();
      archiveSignMap.dispose();
      linenLockedSignMap.dispose();
      hubFloorMap.dispose();
      hubMapSignMap.dispose();
      portalHospitalSignMap.dispose();
      portalManorSignMap.dispose();
      portalLabSignMap.dispose();
      portalMorgueSignMap.dispose();
      corridorWardSignMap.dispose();
      wardPlaque101Map.dispose();
      wardPlaqueIcuMap.dispose();
      hiddenSignMap.dispose();
      fadedPosterMap.dispose();
      hazardStripeMap.dispose();
      archiveGateSignMap.dispose();
      exitCorridorSignMap.dispose();
      exitPortalSignMap.dispose();
      hubReturnPortalSignMap.dispose();
      westWingSealedMap.dispose();
      corridorArrowMap.dispose();
      souvenirSignMap.dispose();
      vipCharterSignMap.dispose();
      morgueFloorMap.dispose();
      morgueWallMap.dispose();
      morgueWingSignMap.dispose();
      manorFloorMap.dispose();
      manorWallMap.dispose();
      manorCalligraphyMap.dispose();
      manorWingSignMap.dispose();
      labFloorMap.dispose();
      labWallMap.dispose();
      labWingSignMap.dispose();
      contactShadowMap.dispose();
      fogSpriteMap.dispose();
      ecgTexture.dispose();
    },
  };
}
