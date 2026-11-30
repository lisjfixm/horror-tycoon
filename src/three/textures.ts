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
  corridorWardSignMap: THREE.CanvasTexture;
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
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(175, 208, 196, 0.42)');
  grad.addColorStop(0.5, 'rgba(148, 182, 170, 0.18)');
  grad.addColorStop(1, 'rgba(120, 150, 140, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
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
    '01 廢棄醫院（開放） · 02 古宅深院 · 03 地下實驗室',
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
    '#b47c2a',
    '02 古宅深院',
    '空間折疊封鎖 · 待現金與口碑解鎖',
    '#f6c978',
  );
  const portalLabSignMap = createSignTexture(
    maxAniso,
    '#1b1e29',
    '#6085a8',
    '03 地下實驗室',
    '空間折疊封鎖 · 高階主題預留',
    '#9ec5e8',
  );
  const corridorWardSignMap = createSignTexture(
    maxAniso,
    '#122922',
    '#4d8f78',
    '→ 醫院長廊轉角',
    '沿折線通道前行 ‧ 進入廢棄醫院本館',
    '#b5e6d3',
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
    corridorWardSignMap,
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
      corridorWardSignMap.dispose();
      contactShadowMap.dispose();
      fogSpriteMap.dispose();
      ecgTexture.dispose();
    },
  };
}
