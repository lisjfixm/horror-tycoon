/**
 * Canonical architectural wall & major counter collider definitions for 驚魂館 Tycoon.
 * Shared as the single source of truth between Three.js rendering (HospitalScene.ts)
 * and 2D guest movement / collision resolution (simulation.ts), eliminating wall-clipping.
 */

export type CutawaySide = 'north' | 'south' | 'east' | 'west';

/** 有限數字守門：非有限值（NaN / Infinity / 字串）回落 fallback */
function finiteNum(raw: unknown, fallback: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

/** 牆陣列守門：非陣列或含非有限座標的牆一律過濾 */
function normalizeWalls(walls: WallBox[] | undefined): WallBox[] {
  if (!Array.isArray(walls)) return [];
  return walls.filter(
    (w) =>
      w &&
      Number.isFinite(Number(w.x)) &&
      Number.isFinite(Number(w.z)) &&
      Number.isFinite(Number(w.w)) &&
      Number.isFinite(Number(w.d)),
  );
}

export interface CutawayState {
  north: boolean;
  south: boolean;
  east: boolean;
  west: boolean;
}

export interface WallBox {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: 'hospital' | 'hub';
  /** Outer perimeter facing normal for dynamic camera-angle wall cutaway (undefined = interior partition, always visible) */
  cutawaySide?: CutawaySide;
}

export const WALL_THICK = 0.22;
export const GUEST_COLLISION_RADIUS = 0.26;

/**
 * Pure camera-facing perimeter wall cutaway calculator with angular hysteresis.
 * Outer perimeter walls whose outward normal faces the player camera (dot > HIDE_THRESH)
 * disappear automatically, and reappear once the player rotates past SHOW_THRESH.
 */
export function computeCutawaySides(
  camOffsetX: number,
  camOffsetZ: number,
  prev?: CutawayState,
): CutawayState {
  const ox = finiteNum(camOffsetX, 0);
  const oz = finiteNum(camOffsetZ, 0);
  const len = Math.hypot(ox, oz);
  if (!Number.isFinite(len) || len < 1e-4) {
    return prev ?? { north: false, south: true, east: false, west: false };
  }
  const nx = ox / len;
  const nz = oz / len;

  const HIDE_THRESH = 0.34;
  const SHOW_THRESH = 0.22;

  const evalSide = (dot: number, wasHidden: boolean): boolean =>
    wasHidden ? dot > SHOW_THRESH : dot > HIDE_THRESH;

  return {
    south: evalSide(nz, prev?.south ?? false),
    north: evalSide(-nz, prev?.north ?? false),
    east: evalSide(nx, prev?.east ?? false),
    west: evalSide(-nx, prev?.west ?? false),
  };
}

/**
 * Every static architectural wall in the Spatial-Folding Hub, Bent Approach Corridor,
 * Abandoned Hospital, Hidden Specimen Annex, and Bent Exit Corridor.
 * All outer perimeter walls are full height and dynamically cut away when facing the camera.
 */
export const STATIC_WALLS: WallBox[] = [
  // === Hospital Outer Perimeter ===
  // Outer north back wall (Z = -6), doorway to Hidden Room at X = -10..-8 (center -9)
  { id: 'hosp_north_w', x: -11.0, z: -6.0, w: 2.0, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'north' },
  { id: 'hosp_north_mid', x: -7.0, z: -6.0, w: 2.0, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'north' },
  { id: 'hosp_north_e', x: 4.0, z: -6.0, w: 20.0, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'north' },

  // Hidden specimen room outer walls (X: -12..-6, Z: -10..-6)
  { id: 'hidden_north', x: -9.0, z: -10.0, w: 6.2, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'north' },
  { id: 'hidden_west', x: -12.0, z: -8.0, w: WALL_THICK, d: 4.0, h: 2.65, style: 'hospital', cutawaySide: 'west' },
  { id: 'hidden_east', x: -6.0, z: -8.0, w: WALL_THICK, d: 4.0, h: 2.65, style: 'hospital', cutawaySide: 'east' },

  // Outer west wall (X = -12, Z = -6..8)
  { id: 'hosp_west', x: -12.0, z: 1.0, w: WALL_THICK, d: 14.0, h: 2.65, style: 'hospital', cutawaySide: 'west' },

  // East wall of Hospital (X = 14, Z = -6..8):
  // South segment (Z = 2..8) is outer east wall of Linen Room; North/Mid segment borders Exit Corridor (interior divider)
  // Leaves floor-level Archive Rear Exit at Z = -5.4..-3.0 (sealed by Secret Wall-Door until Archive finale completes!)
  { id: 'hosp_east_s', x: 14.0, z: 5.0, w: WALL_THICK, d: 6.0, h: 2.65, style: 'hospital', cutawaySide: 'east' },
  { id: 'hosp_east_m', x: 14.0, z: -0.5, w: WALL_THICK, d: 5.0, h: 2.65, style: 'hospital' },
  { id: 'hosp_east_n_jamb', x: 14.0, z: -5.8, w: WALL_THICK, d: 0.4, h: 2.65, style: 'hospital' },

  // Outer south perimeter of Hospital (Z = 8, full height; hides when camera views from South, reappears from North/East/West!)
  { id: 'hosp_south_w', x: -11.15, z: 8.0, w: 1.7, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'south' },
  { id: 'hosp_south_m1', x: -6.85, z: 8.0, w: 1.7, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'south' },
  { id: 'hosp_south_m2', x: 1.0, z: 8.0, w: 14.0, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'south' },
  { id: 'hosp_south_e', x: 11.0, z: 8.0, w: 6.0, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'south' },

  // === v0.3 經營總大廳 (Spatial-Folding Central Hub: X -13.5..6.5, Z 17..25) ===
  { id: 'hub_west', x: -13.5, z: 21.0, w: WALL_THICK, d: 8.2, h: 3.2, style: 'hub', cutawaySide: 'west' },
  { id: 'hub_east', x: 6.5, z: 21.0, w: WALL_THICK, d: 8.2, h: 3.2, style: 'hub', cutawaySide: 'east' },
  // Hub south outer wall (Z = 25, full height 3.2m; front entrance opening at X = -4.6..-1.8; hides from South, reappears when orbited!)
  { id: 'hub_south_w', x: -9.05, z: 25.0, w: 8.9, d: WALL_THICK, h: 3.2, style: 'hub', cutawaySide: 'south' },
  { id: 'hub_south_e', x: 2.35, z: 25.0, w: 8.3, d: WALL_THICK, h: 3.2, style: 'hub', cutawaySide: 'south' },
  // Hub north wall (Z = 17) framing 4 Multi-Theme Portals (interior showcase wall between Hub and Hospital wing)
  { id: 'hub_north_p1', x: -11.75, z: 17.0, w: 3.5, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p2', x: -6.7, z: 17.0, w: 2.6, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p3', x: -2.15, z: 17.0, w: 2.5, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p4', x: 2.3, z: 17.0, w: 2.4, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p5', x: 6.0, z: 17.0, w: 1.0, d: WALL_THICK, h: 3.2, style: 'hub' },
  // Backing masonry behind locked doors 2, 3 & 4 (clear of bent corridor south wall at Z = 16.2)
  { id: 'hub_door2_back', x: -4.4, z: 16.82, w: 2.2, d: 0.16, h: 3.2, style: 'hub' },
  { id: 'hub_door3_back', x: 0.1, z: 16.82, w: 2.2, d: 0.16, h: 3.2, style: 'hub' },
  { id: 'hub_door4_back', x: 4.5, z: 16.82, w: 2.2, d: 0.16, h: 3.2, style: 'hub' },

  // === v0.3 拐彎主題長廊接入段 (Sightline-Blocking Bent Approach Corridor: Z 8..17) ===
  { id: 'bend_w_south', x: -10.3, z: 15.4, w: WALL_THICK, d: 3.2, h: 2.65, style: 'hospital', cutawaySide: 'west' },
  { id: 'bend_baffle_s', x: -8.35, z: 13.8, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_e_stub', x: -7.7, z: 16.6, w: WALL_THICK, d: 0.8, h: 2.65, style: 'hospital' },
  { id: 'bend_turn_s', x: -5.75, z: 16.2, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_outer_e', x: -3.8, z: 13.0, w: WALL_THICK, d: 6.62, h: 2.65, style: 'hospital', cutawaySide: 'east' },
  { id: 'bend_baffle_e', x: -6.4, z: 13.0, w: WALL_THICK, d: 1.82, h: 2.65, style: 'hospital' },
  { id: 'bend_baffle_n', x: -8.35, z: 12.2, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_return_n', x: -5.75, z: 9.8, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_w_north', x: -10.3, z: 10.1, w: WALL_THICK, d: 4.2, h: 2.65, style: 'hospital', cutawaySide: 'west' },
  { id: 'bend_vestibule_e', x: -7.7, z: 8.9, w: WALL_THICK, d: 1.8, h: 2.65, style: 'hospital' },

  // === Hospital Interior Partitions (Strict One-Way Single-Path Flow — Zero Backtracking!) ===
  // 1. Triage <-> Corridor wall (X = -6, Z = 2..8): SOLID (forces Triage -> North -> Pharmacy)
  { id: 'part_x6_s', x: -6.0, z: 5.0, w: WALL_THICK, d: 6.0, h: 2.65, style: 'hospital' },
  // 2. Pharmacy <-> General Ward divider (X = -6, Z = -6..2): Auto-Door #1 gap at Z = -2.2..0.0 (center -1.1)
  { id: 'part_x6_m', x: -6.0, z: 1.0, w: WALL_THICK, d: 2.0, h: 2.65, style: 'hospital' },
  { id: 'part_x6_n', x: -6.0, z: -4.1, w: WALL_THICK, d: 3.8, h: 2.65, style: 'hospital' },

  // 3. Corridor North Wall (Z = 2)
  // Triage -> Pharmacy doorway at X = -10.0..-7.6 (center -8.8)
  { id: 'part_z2_pharm_w', x: -11.0, z: 2.0, w: 2.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'part_z2_pharm_e', x: -6.8, z: 2.0, w: 1.6, d: WALL_THICK, h: 2.65, style: 'hospital' },
  // General Ward South Wall (X = -6..2): SOLID (no wandering back into Main Corridor!)
  { id: 'part_z2_ward_solid', x: -2.0, z: 2.0, w: 8.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  // ICU South exit doorway at X = 3.0..4.5 (center 3.75), observation glass sill at X = 4.5..6.7
  { id: 'part_z2_icu_w', x: 2.5, z: 2.0, w: 1.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'part_z2_icu_sill', x: 5.6, z: 2.0, w: 2.2, d: WALL_THICK, h: 0.72, style: 'hospital' },
  { id: 'part_z2_icu_e', x: 7.35, z: 2.0, w: 1.3, d: WALL_THICK, h: 2.65, style: 'hospital' },

  // 4. General Ward <-> ICU partition (X = 2, Z = -6..2): single forward doorway at Z = -2.2..0.0 (center -1.1)
  { id: 'part_ward_icu_n', x: 2.0, z: -4.1, w: WALL_THICK, d: 3.8, h: 2.65, style: 'hospital' },
  { id: 'part_ward_icu_s', x: 2.0, z: 1.0, w: WALL_THICK, d: 2.0, h: 2.65, style: 'hospital' },

  // 5. East Corridor <-> Archive Passage partition (X = 8):
  // ICU <-> Archive solid wall (Z = -6..2) — NO direct shortcut from ICU to Archive!
  { id: 'part_x8_n', x: 8.0, z: -2.0, w: WALL_THICK, d: 8.0, h: 2.65, style: 'hospital' },
  // Main Corridor -> Archive Passage doorway at Z = 3.2..5.4 (center 4.3)
  { id: 'part_x8_m', x: 8.0, z: 2.6, w: WALL_THICK, d: 1.2, h: 2.65, style: 'hospital' },
  { id: 'part_x8_s', x: 8.0, z: 6.7, w: WALL_THICK, d: 2.6, h: 2.65, style: 'hospital' },

  // 6. Archive Passage (X = 8.0..10.4) <-> Linen Side Room (X = 10.4..14.0) divider (X = 10.4, Z = 2..8)
  // Wide Linen alcove opening at Z = 3.2..5.8 (sealed when Linen Room locked)
  { id: 'part_x10_n', x: 10.4, z: 2.6, w: WALL_THICK, d: 1.2, h: 2.65, style: 'hospital' },
  { id: 'part_x10_s', x: 10.4, z: 6.9, w: WALL_THICK, d: 2.2, h: 2.65, style: 'hospital' },

  // 7. Archive South Wall (Z = 2, X = 8..14):
  // Auto-Door #2 (Archive Security Auto-Door) gap at X = 8.1..10.2 (center 9.15)
  { id: 'part_linen_archive_e', x: 12.1, z: 2.0, w: 3.8, d: WALL_THICK, h: 2.65, style: 'hospital' },

  // === v0.5 檔案室出口折疊長廊 (Bent Sightline-Blocking U-Bend Exit Corridor: X 14..18.8, Z -5.6..2.0) ===
  // Archive Rear Exit (X = 14.0, Z = -5.4..-3.0) sealed by concealed Wall-Door until Archive finale finishes!
  { id: 'exit_corr_n', x: 16.4, z: -5.6, w: 5.02, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'north' },
  { id: 'exit_corr_e', x: 18.8, z: -1.8, w: WALL_THICK, d: 7.82, h: 2.65, style: 'hospital', cutawaySide: 'east' },
  { id: 'exit_corr_s', x: 16.4, z: 2.0, w: 5.02, d: WALL_THICK, h: 2.65, style: 'hospital', cutawaySide: 'south' },
  { id: 'exit_corr_baffle', x: 15.25, z: -2.6, w: 2.5, d: WALL_THICK, h: 2.65, style: 'hospital' },
];

/**
 * Major solid desks and counters that guests must walk around instead of passing through.
 * Coordinates match HospitalScene.ts prop placements.
 */
export const MAJOR_FURNITURE_COLLIDERS: WallBox[] = [
  { id: 'furn_hub_desk', x: -3.2, z: 20.9, w: 2.92, d: 0.84, h: 1.1, style: 'hub' },
  { id: 'furn_triage_desk', x: -11.15, z: 4.4, w: 0.84, d: 2.92, h: 1.1, style: 'hospital' },
  { id: 'furn_pharmacy_counter', x: -9.4, z: -3.2, w: 2.38, d: 0.82, h: 1.0, style: 'hospital' },
  { id: 'furn_archive_desk', x: 11.1, z: -2.0, w: 1.75, d: 0.92, h: 0.85, style: 'hospital' },
];

/**
 * Returns all active wall & major counter colliders for the current unlock state.
 */
export function getCollisionWalls(
  linenUnlocked: boolean,
  hiddenRoomUnlocked: boolean,
): WallBox[] {
  const list = [...STATIC_WALLS, ...MAJOR_FURNITURE_COLLIDERS];
  if (!linenUnlocked) {
    list.push({
      id: 'dyn_linen_barricade',
      x: 10.4,
      z: 4.5,
      w: WALL_THICK,
      d: 2.6,
      h: 2.0,
      style: 'hospital',
    });
  }
  if (!hiddenRoomUnlocked) {
    list.push({
      id: 'dyn_hidden_bulkhead',
      x: -9.0,
      z: -6.0,
      w: 2.0,
      d: 0.26,
      h: 2.5,
      style: 'hospital',
    });
  }
  return list;
}

/**
 * Iterative circle-vs-AABB collision push-out so a guest can never penetrate a wall or counter.
 */
export function resolveWallCollisions(
  x: number,
  z: number,
  radius: number,
  walls: WallBox[],
): { x: number; z: number } {
  let px = finiteNum(x, 0);
  let pz = finiteNum(z, 0);
  const r = Math.max(0, finiteNum(radius, 0));
  const safeWalls = normalizeWalls(walls);

  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    for (let i = 0; i < safeWalls.length; i++) {
      const wall = safeWalls[i];
      const halfW = wall.w * 0.5;
      const halfD = wall.d * 0.5;
      const minX = wall.x - halfW;
      const maxX = wall.x + halfW;
      const minZ = wall.z - halfD;
      const maxZ = wall.z + halfD;

      const closestX = Math.max(minX, Math.min(px, maxX));
      const closestZ = Math.max(minZ, Math.min(pz, maxZ));
      const dx = px - closestX;
      const dz = pz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist + 1e-4;
          px += (dx / dist) * overlap;
          pz += (dz / dist) * overlap;
        } else {
          // Center fell inside AABB — push out along shallowest axis
          const penLeft = px - minX;
          const penRight = maxX - px;
          const penTop = pz - minZ;
          const penBottom = maxZ - pz;
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) px = minX - radius - 1e-4;
          else if (minPen === penRight) px = maxX + radius + 1e-4;
          else if (minPen === penTop) pz = minZ - radius - 1e-4;
          else pz = maxZ + radius + 1e-4;
        }
        moved = true;
      }
    }
    if (!moved) break;
  }

  return { x: px, z: pz };
}

/**
 * Checks whether a circle at (x, z) overlaps any wall collider (with small epsilon tolerance).
 */
export function circleIntersectsAnyWall(
  x: number,
  z: number,
  radius: number,
  walls: WallBox[],
  eps = 1e-3,
): WallBox | null {
  const px = finiteNum(x, 0);
  const pz = finiteNum(z, 0);
  const effectiveR = Math.max(0, finiteNum(radius, 0) - eps);
  const rSq = effectiveR * effectiveR;
  const safeWalls = normalizeWalls(walls);
  for (let i = 0; i < safeWalls.length; i++) {
    const wall = safeWalls[i];
    const halfW = wall.w * 0.5;
    const halfD = wall.d * 0.5;
    const closestX = Math.max(wall.x - halfW, Math.min(px, wall.x + halfW));
    const closestZ = Math.max(wall.z - halfD, Math.min(pz, wall.z + halfD));
    const dx = px - closestX;
    const dz = pz - closestZ;
    if (dx * dx + dz * dz < rSq) {
      return wall;
    }
  }
  return null;
}

/**
 * Tests whether a line segment (x1, z1) -> (x2, z2) intersects any wall AABB expanded by radius.
 * Uses exact Liang-Barsky / slab intersection in 2D.
 */
export function segmentIntersectsAnyWall(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  radius: number,
  walls: WallBox[],
): WallBox | null {
  const ax1 = finiteNum(x1, 0);
  const az1 = finiteNum(z1, 0);
  const ax2 = finiteNum(x2, 0);
  const az2 = finiteNum(z2, 0);
  const r = Math.max(0, finiteNum(radius, 0));
  const dx = ax2 - ax1;
  const dz = az2 - az1;
  const safeWalls = normalizeWalls(walls);

  for (let i = 0; i < safeWalls.length; i++) {
    const wall = safeWalls[i];
    const minX = wall.x - wall.w * 0.5 - r;
    const maxX = wall.x + wall.w * 0.5 + r;
    const minZ = wall.z - wall.d * 0.5 - r;
    const maxZ = wall.z + wall.d * 0.5 + r;

    let tMin = 0;
    let tMax = 1;

    if (Math.abs(dx) < 1e-9) {
      if (ax1 <= minX || ax1 >= maxX) continue;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - ax1) * invD;
      let t2 = (maxX - ax1) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin >= tMax) continue;
    }

    if (Math.abs(dz) < 1e-9) {
      if (az1 <= minZ || az1 >= maxZ) continue;
    } else {
      const invD = 1 / dz;
      let t1 = (minZ - az1) * invD;
      let t2 = (maxZ - az1) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin >= tMax) continue;
    }

    return wall;
  }

  return null;
}
