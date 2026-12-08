import * as THREE from 'three';

/**
 * v10.0 Seventh Spatial-Folded Theme Venue: 07 沉沒深海郵輪 (Sunken Abyssal Liner)
 * Features tilted teak promenade deck, derelict grand ballroom with suspended crystal chandelier,
 * abyssal porthole corridor with pulsing ocean caustics, glowing engine boiler room,
 * captain's bridge with radar helm, and deep-teal exit teleport portal.
 */
export function buildCruiseWing(scene: THREE.Scene): {
  root: THREE.Group;
  abyssLight: THREE.PointLight;
  boilerLight: THREE.PointLight;
  chandelier: THREE.Mesh;
} {
  const root = new THREE.Group();
  root.name = 'v100_cruise_wing';
  root.visible = false;

  // Dark aged teak ship deck floor (X: -12..10, Z: -16..14)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 30),
    new THREE.MeshStandardMaterial({ color: 0x111b21, roughness: 0.85 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // Steel riveted hull outer walls
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x18262e, metalness: 0.45, roughness: 0.72 });
  const buildWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hullMat);
    m.position.set(x, y, z);
    root.add(m);
  };
  buildWall(24, 4.4, 0.4, -1.5, 2.2, -16.2); // North bow bulkhead
  buildWall(0.4, 4.4, 30, -13.2, 2.2, -1.5); // Port side hull
  buildWall(0.4, 4.4, 30, 10.2, 2.2, -1.5);  // Starboard side hull

  // 1. Deep-Sea Glowing Portholes along Port & Starboard Hulls
  const portholeMat = new THREE.MeshStandardMaterial({
    color: 0x0f2d38,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0x8c6d3b, metalness: 0.75, roughness: 0.35 });
  for (const pz of [6.5, 1.5, -3.5, -8.5]) {
    for (const px of [-12.95, 9.95]) {
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), portholeMat);
      glass.position.set(px, 2.1, pz);
      glass.rotation.y = px < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(glass);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 8, 20), brassMat);
      rim.position.set(px, 2.1, pz);
      rim.rotation.y = px < 0 ? Math.PI / 2 : -Math.PI / 2;
      root.add(rim);
    }
  }

  // 2. Grand Ballroom Columns & Suspended Crystal Chandelier (Center X = -1.5, Z = -3.2)
  for (const [cx, cz] of [[-5.6, -0.5], [2.6, -0.5], [-5.6, -6.0], [2.6, -6.0]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 4.2, 12), brassMat);
    col.position.set(cx, 2.1, cz);
    root.add(col);
  }
  const chandelier = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({
      color: 0xe2f7f5,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.75,
      metalness: 0.4,
      roughness: 0.2,
    }),
  );
  chandelier.position.set(-1.5, 3.25, -3.2);
  root.add(chandelier);

  // 3. Engine Boiler Room Tanks (East Wing X = 6.2, Z = -9.6)
  const boilerMat = new THREE.MeshStandardMaterial({ color: 0x2a1c1a, metalness: 0.65, roughness: 0.55 });
  for (const bz of [-7.8, -11.2]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.0, 14), boilerMat);
    tank.position.set(6.8, 1.5, bz);
    root.add(tank);
  }

  // 4. Captain's Bridge Helm & Glowing Sonar Console (North Center X = -1.5, Z = -13.2)
  const helmDesk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 1.4), hullMat);
  helmDesk.position.set(-1.5, 0.5, -13.2);
  root.add(helmDesk);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 16), brassMat);
  wheel.position.set(-1.5, 1.32, -12.4);
  root.add(wheel);
  const sonarScreen = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 16),
    new THREE.MeshStandardMaterial({ color: 0x052e2b, emissive: 0x2dd4bf, emissiveIntensity: 1.2 }),
  );
  sonarScreen.position.set(0.1, 1.25, -12.48);
  root.add(sonarScreen);

  // 5. Deep-Teal Exit Teleport Portal (X = -9.5, Z = -13.8)
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x14b8a6, emissiveIntensity: 1.5 }),
  );
  portalRing.position.set(-9.5, 1.35, -13.8);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  const abyssLight = new THREE.PointLight(0x2dd4bf, 13, 22, 1.4);
  abyssLight.position.set(-1.5, 3.6, -3.2);
  root.add(abyssLight);

  const boilerLight = new THREE.PointLight(0xf97316, 10, 16, 1.5);
  boilerLight.position.set(6.4, 2.8, -9.5);
  root.add(boilerLight);

  const deckLight = new THREE.PointLight(0x5eead4, 9, 15, 1.5);
  deckLight.position.set(-3.2, 3.3, 7.6);
  root.add(deckLight);

  scene.add(root);
  return { root, abyssLight, boilerLight, chandelier };
}
