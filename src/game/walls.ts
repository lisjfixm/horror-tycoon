/**
 * Canonical architectural wall & major counter collider definitions for 驚魂館 Tycoon.
 * Shared as the single source of truth between Three.js rendering (HospitalScene.ts)
 * and 2D guest movement / collision resolution (simulation.ts), eliminating wall-clipping.
 */

export interface WallBox {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: 'hospital' | 'hub';
}

export const WALL_THICK = 0.22;
export const GUEST_COLLISION_RADIUS = 0.26;

/**
 * Every static architectural wall in the Spatial-Folding Hub, Bent Approach Corridor,
 * Abandoned Hospital, and Hidden Specimen Annex.
 */
export const STATIC_WALLS: WallBox[] = [
  // === Hospital Outer Perimeter ===
  // Outer north back wall (Z = -6), doorway to Hidden Room at X = -10..-8 (center -9)
  { id: 'hosp_north_w', x: -11.0, z: -6.0, w: 2.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'hosp_north_mid', x: -7.0, z: -6.0, w: 2.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'hosp_north_e', x: 4.0, z: -6.0, w: 20.0, d: WALL_THICK, h: 2.65, style: 'hospital' },

  // Hidden specimen room outer walls (X: -12..-6, Z: -10..-6)
  { id: 'hidden_north', x: -9.0, z: -10.0, w: 6.2, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'hidden_west', x: -12.0, z: -8.0, w: WALL_THICK, d: 4.0, h: 2.65, style: 'hospital' },
  { id: 'hidden_east', x: -6.0, z: -8.0, w: WALL_THICK, d: 4.0, h: 2.65, style: 'hospital' },

  // Outer west wall (X = -12, Z = -6..8)
  { id: 'hosp_west', x: -12.0, z: 1.0, w: WALL_THICK, d: 14.0, h: 2.65, style: 'hospital' },

  // Outer east wall (X = 14, Z = -6..8), leaving full floor-level Archive rear exit at Z = -5.6..-3.0
  { id: 'hosp_east_s', x: 14.0, z: 5.0, w: WALL_THICK, d: 6.0, h: 2.65, style: 'hospital' },
  { id: 'hosp_east_m', x: 14.0, z: -0.5, w: WALL_THICK, d: 5.0, h: 2.65, style: 'hospital' },
  { id: 'hosp_east_n_jamb', x: 14.0, z: -5.8, w: WALL_THICK, d: 0.4, h: 2.65, style: 'hospital' },

  // Front cutaway low skirt of Hospital (Z = 8), open portal gap at X = -10.3..-7.7
  { id: 'hosp_south_w', x: -11.15, z: 8.0, w: 1.7, d: WALL_THICK, h: 0.45, style: 'hospital' },
  { id: 'hosp_south_m1', x: -6.85, z: 8.0, w: 1.7, d: WALL_THICK, h: 0.45, style: 'hospital' },
  { id: 'hosp_south_m2', x: 1.0, z: 8.0, w: 14.0, d: WALL_THICK, h: 0.35, style: 'hospital' },
  { id: 'hosp_south_e', x: 11.0, z: 8.0, w: 6.0, d: WALL_THICK, h: 0.45, style: 'hospital' },

  // === v0.3 經營總大廳 (Spatial-Folding Central Hub: X -13.5..6.5, Z 17..25) ===
  { id: 'hub_west', x: -13.5, z: 21.0, w: WALL_THICK, d: 8.2, h: 3.2, style: 'hub' },
  { id: 'hub_east', x: 6.5, z: 21.0, w: WALL_THICK, d: 8.2, h: 3.2, style: 'hub' },
  // Hub south cutaway curb (Z = 25), front entrance opening at X = -4.6..-1.8
  { id: 'hub_south_w', x: -9.05, z: 25.0, w: 8.9, d: WALL_THICK, h: 0.42, style: 'hub' },
  { id: 'hub_south_e', x: 2.35, z: 25.0, w: 8.3, d: WALL_THICK, h: 0.42, style: 'hub' },
  // Hub north wall (Z = 17) framing 3 Multi-Theme Portals (Portal 1 OPEN at X = -10.1..-8.0)
  { id: 'hub_north_p1', x: -11.8, z: 17.0, w: 3.4, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p2', x: -6.0, z: 17.0, w: 4.0, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p3', x: 0.0, z: 17.0, w: 4.0, d: WALL_THICK, h: 3.2, style: 'hub' },
  { id: 'hub_north_p4', x: 5.25, z: 17.0, w: 2.5, d: WALL_THICK, h: 3.2, style: 'hub' },
  // Backing masonry behind locked doors 2 & 3
  { id: 'hub_door2_back', x: -3.0, z: 16.82, w: 2.4, d: 0.16, h: 3.2, style: 'hub' },
  { id: 'hub_door3_back', x: 3.0, z: 16.82, w: 2.4, d: 0.16, h: 3.2, style: 'hub' },

  // === v0.3 拐彎主題長廊接入段 (Sightline-Blocking Bent Approach Corridor: Z 8..17) ===
  { id: 'bend_w_south', x: -10.3, z: 15.4, w: WALL_THICK, d: 3.2, h: 2.65, style: 'hospital' },
  { id: 'bend_baffle_s', x: -8.35, z: 13.8, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_e_stub', x: -7.7, z: 16.6, w: WALL_THICK, d: 0.8, h: 2.65, style: 'hospital' },
  { id: 'bend_turn_s', x: -5.75, z: 16.2, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_outer_e', x: -3.8, z: 13.0, w: WALL_THICK, d: 6.62, h: 2.65, style: 'hospital' },
  { id: 'bend_baffle_e', x: -6.4, z: 13.0, w: WALL_THICK, d: 1.82, h: 2.65, style: 'hospital' },
  { id: 'bend_baffle_n', x: -8.35, z: 12.2, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_return_n', x: -5.75, z: 9.8, w: 4.12, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'bend_w_north', x: -10.3, z: 10.1, w: WALL_THICK, d: 4.2, h: 2.65, style: 'hospital' },
  { id: 'bend_vestibule_e', x: -7.7, z: 8.9, w: WALL_THICK, d: 1.8, h: 2.65, style: 'hospital' },

  // === Hospital Interior Partitions ===
  // Triage <-> Corridor & Pharmacy divider (X = -6), doorway at Z = 2.8..5.2 (center 4.0)
  { id: 'part_x6_s', x: -6.0, z: 6.6, w: WALL_THICK, d: 2.8, h: 2.65, style: 'hospital' },
  { id: 'part_x6_m', x: -6.0, z: 2.0, w: WALL_THICK, d: 1.6, h: 2.65, style: 'hospital' },
  { id: 'part_x6_n', x: -6.0, z: -2.5, w: WALL_THICK, d: 7.0, h: 2.65, style: 'hospital' },

  // Corridor north wall (Z = 2)
  // Pharmacy doorway at X = -10.0..-7.6 (center -8.8)
  { id: 'part_z2_pharm_w', x: -11.0, z: 2.0, w: 2.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'part_z2_pharm_e', x: -6.8, z: 2.0, w: 1.6, d: WALL_THICK, h: 2.65, style: 'hospital' },
  // General Ward doorway at X = -3.2..-0.8 (center -2.0)
  { id: 'part_z2_ward_w', x: -4.6, z: 2.0, w: 2.8, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'part_z2_ward_e', x: 0.6, z: 2.0, w: 2.8, d: WALL_THICK, h: 2.65, style: 'hospital' },
  // ICU doorway at X = 3.0..4.5 (center 3.75), observation glass sill at X = 4.5..6.7
  { id: 'part_z2_icu_w', x: 2.5, z: 2.0, w: 1.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
  { id: 'part_z2_icu_sill', x: 5.6, z: 2.0, w: 2.2, d: WALL_THICK, h: 0.72, style: 'hospital' },
  { id: 'part_z2_icu_e', x: 7.35, z: 2.0, w: 1.3, d: WALL_THICK, h: 2.65, style: 'hospital' },

  // General Ward <-> ICU solid partition (X = 2, Z = -6..2)
  { id: 'part_ward_icu', x: 2.0, z: -2.0, w: WALL_THICK, d: 8.0, h: 2.65, style: 'hospital' },

  // East partition (X = 8): Linen doorway at Z = 3.3..5.6 (center 4.45), Archive doorway at Z = -2.0..1.1 (center -0.45)
  { id: 'part_x8_s', x: 8.0, z: 6.8, w: WALL_THICK, d: 2.4, h: 2.65, style: 'hospital' },
  { id: 'part_x8_m', x: 8.0, z: 2.2, w: WALL_THICK, d: 2.2, h: 2.65, style: 'hospital' },
  { id: 'part_x8_n', x: 8.0, z: -4.0, w: WALL_THICK, d: 4.0, h: 2.65, style: 'hospital' },

  // Linen <-> Archive solid partition (Z = 2, X = 8..14)
  { id: 'part_linen_archive', x: 11.0, z: 2.0, w: 6.0, d: WALL_THICK, h: 2.65, style: 'hospital' },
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
      x: 8.0,
      z: 4.45,
      w: WALL_THICK,
      d: 2.3,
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
  let px = x;
  let pz = z;

  for (let iter = 0; iter < 4; iter++) {
    let moved = false;
    for (let i = 0; i < walls.length; i++) {
      const wall = walls[i];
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
  const effectiveR = Math.max(0, radius - eps);
  const rSq = effectiveR * effectiveR;
  for (let i = 0; i < walls.length; i++) {
    const wall = walls[i];
    const halfW = wall.w * 0.5;
    const halfD = wall.d * 0.5;
    const closestX = Math.max(wall.x - halfW, Math.min(x, wall.x + halfW));
    const closestZ = Math.max(wall.z - halfD, Math.min(z, wall.z + halfD));
    const dx = x - closestX;
    const dz = z - closestZ;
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
  const dx = x2 - x1;
  const dz = z2 - z1;

  for (let i = 0; i < walls.length; i++) {
    const wall = walls[i];
    const minX = wall.x - wall.w * 0.5 - radius;
    const maxX = wall.x + wall.w * 0.5 + radius;
    const minZ = wall.z - wall.d * 0.5 - radius;
    const maxZ = wall.z + wall.d * 0.5 + radius;

    let tMin = 0;
    let tMax = 1;

    if (Math.abs(dx) < 1e-9) {
      if (x1 <= minX || x1 >= maxX) continue;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - x1) * invD;
      let t2 = (maxX - x1) * invD;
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
      if (z1 <= minZ || z1 >= maxZ) continue;
    } else {
      const invD = 1 / dz;
      let t1 = (minZ - z1) * invD;
      let t2 = (maxZ - z1) * invD;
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
