import * as THREE from 'three';

/**
 * v7.0 Sixth Spatial-Folded Theme Venue: 06 廢棄地鐵站 (Abandoned Subway Station)
 * Features rusted ticket turnstiles, tiled underground platform with yellow safety strip,
 * sunken dual-rail tunnel bed, derelict 3D ghost subway car with flickering interior lamps
 * and pulsing twin headlights, underground dispatch room, and electric-blue exit portal.
 */
export function buildSubwayWing(scene: THREE.Scene): {
  root: THREE.Group;
  headlightMat: THREE.MeshStandardMaterial;
  carInteriorLight: THREE.PointLight;
  signalLight: THREE.PointLight;
} {
  const root = new THREE.Group();
  root.name = 'v70_subway_wing';
  root.visible = false;

  // Concrete station concourse & platform slab (X: -12..10, Z: -16..14)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 30),
    new THREE.MeshStandardMaterial({ color: 0x141a1e, roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // Outer perimeter concrete tunnel walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1d252b, roughness: 0.92 });
  const buildWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    root.add(m);
  };
  buildWall(24, 4.4, 0.4, -1.5, 2.2, -16.2); // North deep tunnel wall
  buildWall(0.4, 4.4, 30, -13.2, 2.2, -1.5); // West wall
  buildWall(0.4, 4.4, 30, 10.2, 2.2, -1.5);  // East wall

  // 1. Rusted Ticket Turnstiles (Concourse, Z = 8.4)
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4852, metalness: 0.65, roughness: 0.45 });
  for (const tx of [-7.2, -5.4, -1.2, 0.6, 2.4]) {
    const gate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.0, 1.15), steelMat);
    gate.position.set(tx, 0.5, 8.4);
    root.add(gate);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.08, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 }),
    );
    led.position.set(tx, 1.04, 8.95);
    root.add(led);
  }

  // 2. Platform Yellow Safety Strip & Tiled Support Columns (X = -1.6)
  const safetyStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 20.5),
    new THREE.MeshStandardMaterial({ color: 0xd9a11e, emissive: 0x785509, emissiveIntensity: 0.25, roughness: 0.7 }),
  );
  safetyStrip.rotation.x = -Math.PI / 2;
  safetyStrip.position.set(-1.6, 0.03, -4.0);
  root.add(safetyStrip);

  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x2a353d, roughness: 0.75 });
  for (const pz of [3.5, -1.5, -6.5, -11.5]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.2, 0.65), pillarMat);
    pillar.position.set(-6.8, 2.1, pz);
    root.add(pillar);
  }

  // 3. Sunken Railbed with Steel Tracks & Sleepers (East Track X = 3.2..8.2)
  const railbed = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.12, 24.0),
    new THREE.MeshStandardMaterial({ color: 0x0b0f12, roughness: 0.96 }),
  );
  railbed.position.set(4.8, 0.02, -4.0);
  root.add(railbed);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 });
  for (const rx of [2.8, 5.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 24.0), railMat);
    rail.position.set(rx, 0.12, -4.0);
    root.add(rail);
  }

  // 4. Derelict 3D Ghost Subway Car (X = 4.0, Z = -4.2)
  const carHullMat = new THREE.MeshStandardMaterial({ color: 0x26323b, metalness: 0.55, roughness: 0.5 });
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.45, 13.6), carHullMat);
  carBody.position.set(4.0, 1.42, -4.2);
  root.add(carBody);

  // Subway car glowing windows along platform-facing west side
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0x102530,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  for (const wz of [-8.8, -5.6, -2.4, 0.8]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.95), windowMat);
    win.position.set(2.64, 1.72, wz);
    win.rotation.y = -Math.PI / 2;
    root.add(win);
  }

  // Pulsing twin ghost headlights on south front nose of the train
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  for (const hx of [3.25, 4.75]) {
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), headlightMat);
    hl.position.set(hx, 1.08, 2.62);
    root.add(hl);
  }

  // 5. Underground Dispatch Control Console (Northwest corner X = -9.6, Z = -10.5)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 3.8), steelMat);
  desk.position.set(-9.6, 0.48, -10.5);
  root.add(desk);
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.75, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x0c1921, emissive: 0x0ea5e9, emissiveIntensity: 0.7 }),
  );
  monitor.position.set(-10.1, 1.35, -10.5);
  root.add(monitor);

  // 6. Electric-Blue Exit Teleport Portal (X = -9.5, Z = -14.2)
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.5 }),
  );
  portalRing.position.set(-9.5, 1.35, -14.2);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  const carInteriorLight = new THREE.PointLight(0x7dd3fc, 12, 20, 1.4);
  carInteriorLight.position.set(1.2, 3.4, -3.5);
  root.add(carInteriorLight);

  const signalLight = new THREE.PointLight(0xef4444, 8, 16, 1.5);
  signalLight.position.set(4.0, 3.5, -13.2);
  root.add(signalLight);

  const concourseLight = new THREE.PointLight(0x93c5fd, 9, 15, 1.5);
  concourseLight.position.set(-3.2, 3.4, 8.2);
  root.add(concourseLight);

  scene.add(root);
  return { root, headlightMat, carInteriorLight, signalLight };
}
