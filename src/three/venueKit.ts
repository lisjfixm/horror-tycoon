import * as THREE from 'three';

/**
 * Venue modeling kit: shared PBR material factories, procedural CanvasTexture factories,
 * low-level geometry helpers and fog-plume helpers for the spatial-folded wings.
 *
 * Lifecycle: every material/texture/geometry produced here belongs to the wing root that
 * mounts it; disposeUtils' `disposeObjectTree` releases them on teardown. Shared geometries
 * within the same tree are disposed once via the disposedGeo guard. Do NOT cache produced
 * materials across wings — keep each wing's materials local to its own root.
 */

// ---------------------------------------------------------------------------
// Deterministic hash
// ---------------------------------------------------------------------------
export function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function canvasOf(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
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

// ---------------------------------------------------------------------------
// Procedural CanvasTextures
// ---------------------------------------------------------------------------

/** Damp stained concrete / asphalt: base grime, cracks, puddle sheen, grit. */
export function concreteFloorTex(base: string, repeatX = 4, repeatY = 5): THREE.CanvasTexture {
  const c = canvasOf(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 760; i++) {
      const v = 18 + Math.floor(hash2d(i, 1) * 22);
      ctx.fillStyle = `rgba(${v}, ${v - 2}, ${v + 3}, 0.32)`;
      ctx.fillRect(hash2d(i, 2) * w, hash2d(i, 3) * h, 2 + hash2d(i, 4) * 5, 2 + hash2d(i, 5) * 5);
    }
    ctx.strokeStyle = 'rgba(6, 5, 8, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      let x = hash2d(i, 11) * w;
      let y = hash2d(i, 12) * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (hash2d(i, 20 + k) - 0.5) * 70;
        y += (hash2d(i, 30 + k) - 0.5) * 70;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const x = hash2d(i, 41) * w;
      const y = hash2d(i, 42) * h;
      const r = 14 + hash2d(i, 43) * 30;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(120, 138, 150, 0.16)');
      g.addColorStop(1, 'rgba(120, 138, 150, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return texOf(c, repeatX, repeatY);
}

/** Vertical plank wall with peeling paint / grime streaks. */
export function plankWallTex(base: string, repeatX = 3, repeatY = 1): THREE.CanvasTexture {
  const c = canvasOf(512, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const boards = 8;
    const step = w / boards;
    for (let b = 0; b < boards; b++) {
      const v = 24 + Math.floor(hash2d(b, 3) * 16);
      ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v})`;
      ctx.fillRect(b * step + 2, 0, step - 4, h);
      ctx.strokeStyle = '#120b0f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b * step, 0);
      ctx.lineTo(b * step, h);
      ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = 'rgba(10, 7, 10, 0.3)';
      ctx.fillRect(hash2d(i, 51) * w, hash2d(i, 52) * h, 8 + hash2d(i, 53) * 22, 6 + hash2d(i, 54) * 16);
    }
  });
  return texOf(c, repeatX, repeatY);
}

/** Wet brick wall with mortar and damp streaks. */
export function brickWallTex(base: string, mortar: string, repeatX = 3, repeatY = 2): THREE.CanvasTexture {
  const c = canvasOf(512, 256, (ctx, w, h) => {
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, w, h);
    const rows = 6;
    const bh = h / rows;
    const bw = w / 6;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : bw / 2;
      for (let col = -1; col < 7; col++) {
        const x = col * bw + off;
        const v = 20 + Math.floor(hash2d(r, col) * 18);
        ctx.fillStyle = base;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
        ctx.globalAlpha = 1;
        ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.15)`;
        ctx.fillRect(x + 2, r * bh + 2, bw - 4, bh - 4);
      }
    }
    for (let i = 0; i < 24; i++) {
      const x = hash2d(i, 61) * w;
      const g = ctx.createLinearGradient(x, 0, x, h);
      g.addColorStop(0, 'rgba(8, 14, 12, 0.35)');
      g.addColorStop(1, 'rgba(8, 14, 12, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 6 + hash2d(i, 62) * 10, h);
    }
  });
  return texOf(c, repeatX, repeatY);
}

/** Teak / timber deck planks running along one axis. */
export function teakDeckTex(base: string, repeatX = 2, repeatY = 6): THREE.CanvasTexture {
  const c = canvasOf(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const rows = 10;
    const step = h / rows;
    for (let r = 0; r < rows; r++) {
      const v = 30 + Math.floor(hash2d(r, 7) * 14);
      ctx.fillStyle = `rgb(${v}, ${v - 6}, ${v - 12})`;
      ctx.fillRect(0, r * step + 2, w, step - 4);
      ctx.strokeStyle = '#160f0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, r * step);
      ctx.lineTo(w, r * step);
      ctx.stroke();
    }
    for (let i = 0; i < 50; i++) {
      ctx.strokeStyle = 'rgba(20, 12, 8, 0.25)';
      ctx.beginPath();
      const y = hash2d(i, 71) * h;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (hash2d(i, 72) - 0.5) * 12);
      ctx.stroke();
    }
  });
  return texOf(c, repeatX, repeatY);
}

/** Vertical striped canvas (tent / awning) with grime. */
export function stripedCanvasTex(a: string, b: string, repeatX = 2, repeatY = 1): THREE.CanvasTexture {
  const c = canvasOf(256, 256, (ctx, w, h) => {
    const stripes = 10;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? a : b;
      ctx.fillRect((i / stripes) * w, 0, w / stripes, h);
    }
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = 'rgba(20, 12, 14, 0.22)';
      ctx.fillRect(hash2d(i, 81) * w, hash2d(i, 82) * h, 6, 10);
    }
  });
  return texOf(c, repeatX, repeatY);
}

/** Velvet / fabric weave with faint nap variation. */
export function fabricTex(color: string, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const c = canvasOf(256, 256, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 20 + Math.floor(hash2d(i, 91) * 18);
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.12)`;
      ctx.fillRect(hash2d(i, 92) * w, hash2d(i, 93) * h, 2, 2);
    }
  });
  return texOf(c, repeatX, repeatY);
}

/** Soft ground fog / mist sprite alpha. */
export function fogSpriteTex(): THREE.CanvasTexture {
  const c = canvasOf(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const lobes: [number, number, number, number][] = [
      [128, 128, 72, 0.8], [92, 118, 56, 0.66], [164, 124, 58, 0.64],
      [122, 92, 50, 0.58], [142, 158, 54, 0.62], [74, 140, 38, 0.44],
      [182, 146, 36, 0.4], [106, 158, 42, 0.5],
    ];
    for (const [cx, cy, r, peak] of lobes) {
      const g = ctx.createRadialGradient(cx, cy, r * 0.06, cx, cy, r);
      g.addColorStop(0, `rgba(210, 220, 228, ${peak})`);
      g.addColorStop(0.6, `rgba(200, 210, 220, ${peak * 0.3})`);
      g.addColorStop(1, 'rgba(200, 210, 220, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return texOf(c, 1, 1);
}

/** Diagonal hazard / warning stripe. */
export function hazardStripeTex(a = '#c9a24a', b = '#221a10', repeatX = 2, repeatY = 1): THREE.CanvasTexture {
  const c = canvasOf(256, 128, (ctx, w, h) => {
    ctx.fillStyle = b;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = a;
    ctx.lineWidth = 18;
    for (let i = -4; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 40, h);
      ctx.lineTo(i * 40 + h, 0);
      ctx.stroke();
    }
  });
  return texOf(c, repeatX, repeatY);
}

// ---------------------------------------------------------------------------
// PBR material factories
// ---------------------------------------------------------------------------
export function matRust(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x3a2f2c, metalness: 0.55, roughness: 0.7 });
}
export function matRailSteel(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.45 });
}
export function matDarkSteel(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x35403d, metalness: 0.65, roughness: 0.5 });
}
export function matOldWood(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.85 });
}
export function matBrass(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x8c6d3b, metalness: 0.7, roughness: 0.35 });
}
export function matChrome(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0xbac4c1, metalness: 0.88, roughness: 0.22 });
}
export function matPeelingPaint(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.1 });
}
export function matFabric(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0 });
}
export function matMirror(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x9fb2bd, metalness: 0.85, roughness: 0.18 });
}
export function matDarkVoid(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: 0x100c0e, roughness: 0.98 });
}

// ---------------------------------------------------------------------------
// Geometry helpers (mesh is added to parent)
// ---------------------------------------------------------------------------
export function mkBox(
  w: number, h: number, d: number, mat: THREE.Material,
  x: number, y: number, z: number, parent: THREE.Object3D,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function mkCyl(
  rt: number, rb: number, h: number, seg: number, mat: THREE.Material,
  x: number, y: number, z: number, parent: THREE.Object3D,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function mkSphere(
  r: number, seg: number, mat: THREE.Material,
  x: number, y: number, z: number, parent: THREE.Object3D,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** Straight strut / cable between two points. */
export function mkBeam(
  p1: [number, number, number], p2: [number, number, number],
  thick: number, mat: THREE.Material, parent: THREE.Object3D,
): THREE.Mesh {
  const a = new THREE.Vector3(...p1);
  const b = new THREE.Vector3(...p2);
  const dir = b.clone().sub(a);
  const len = dir.length();
  // Degenerate segment (identical endpoints or non-finite coords): fall back to a zero-length
  // upright cylinder so the quaternion never receives a zero/NaN direction.
  const safeLen = Number.isFinite(len) && len > 1e-5 ? len : 1e-5;
  const safeDir = dir.lengthSq() > 1e-10 ? dir.normalize() : new THREE.Vector3(0, 1, 0);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(thick, thick, safeLen, 6), mat);
  m.position.copy(a.clone().add(b).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), safeDir);
  parent.add(m);
  return m;
}

/**
 * Three perimeter walls (north, west, east) matching the 24×30 wing footprint
 * (X -12..10, Z -16..14, center -1.5, -1.5). Height 4.2 default.
 */
export function addPerimeterWalls(
  root: THREE.Group, mat: THREE.Material, height = 4.2,
): void {
  mkBox(24, height, 0.35, mat, -1.5, height / 2, -16.2, root);
  mkBox(0.35, height, 30, mat, -13.2, height / 2, -1.5, root);
  mkBox(0.35, height, 30, mat, 10.2, height / 2, -1.5, root);
}

/** Flat fog plume laid on the ground; caller owns the shared geo. */
export function addFogPlume(
  parent: THREE.Group, geo: THREE.PlaneGeometry, mat: THREE.MeshBasicMaterial,
  x: number, z: number, phase: number,
): THREE.Mesh {
  const plume = new THREE.Mesh(geo, mat);
  plume.rotation.x = -Math.PI / 2;
  plume.position.set(x, 0.15, z);
  plume.renderOrder = 4;
  plume.userData.phase = phase;
  parent.add(plume);
  return plume;
}
