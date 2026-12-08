import * as THREE from 'three';

/**
 * v12.0 Eighth Spatial-Folded Theme Venue: 08 廢棄天文觀測塔 (Abandoned Observatory)
 * Features deep-indigo celestial hall, rotating brass orrery rings, giant tilted refractor
 * telescope barrel under a slit observatory dome, star-chart archive gallery,
 * and violet-indigo exit teleport portal.
 */
export function buildObservatoryWing(scene: THREE.Scene): {
  root: THREE.Group;
  orreryGroup: THREE.Group;
  telescopeBarrel: THREE.Mesh;
  starLight: THREE.PointLight;
} {
  const root = new THREE.Group();
  root.name = 'v120_observatory_wing';
  root.visible = false;

  // Polished dark obsidian star-map floor (X: -12..10, Z: -16..14)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 30),
    new THREE.MeshStandardMaterial({ color: 0x121022, roughness: 0.78 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // Outer perimeter observatory stone walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1c1833, roughness: 0.88 });
  const buildWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    root.add(m);
  };
  buildWall(24, 4.4, 0.4, -1.5, 2.2, -16.2); // North dome wall
  buildWall(0.4, 4.4, 30, -13.2, 2.2, -1.5); // West wall
  buildWall(0.4, 4.4, 30, 10.2, 2.2, -1.5);  // East wall

  // 1. Glowing Celestial Zodiac Ring inlaid on floor (Center X = -1.5, Z = -3.2)
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb8964e, metalness: 0.78, roughness: 0.3 });
  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(3.4, 3.65, 32),
    new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 0.7, side: THREE.DoubleSide }),
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.set(-1.5, 0.03, -3.2);
  root.add(floorRing);

  // 2. Rotating Brass Orrery Assembly (Center X = -1.5, Y = 2.6, Z = -3.2)
  const orreryGroup = new THREE.Group();
  orreryGroup.position.set(-1.5, 2.6, -3.2);
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 8, 32), brassMat);
  orreryGroup.add(ringA);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 8, 28), brassMat);
  ringB.rotation.x = Math.PI / 3;
  orreryGroup.add(ringB);
  const coreSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xa78bfa, emissiveIntensity: 1.4 }),
  );
  orreryGroup.add(coreSun);
  root.add(orreryGroup);

  // 3. Giant Brass Refractor Telescope Barrel on Pedestal (North Center X = -1.5, Z = -11.5)
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 2.1, 14), wallMat);
  pedestal.position.set(-1.5, 1.05, -11.5);
  root.add(pedestal);

  const telescopeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 5.4, 16), brassMat);
  telescopeBarrel.position.set(-1.5, 2.6, -11.5);
  telescopeBarrel.rotation.x = -Math.PI / 4;
  root.add(telescopeBarrel);

  // 4. Star-Chart Archive Shelves (East Wing X = 7.4, Z = -6.0)
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0x261e3d, roughness: 0.8 });
  for (const sz of [-2.5, -6.5, -10.5]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.0, 2.6), shelfMat);
    shelf.position.set(7.8, 1.5, sz);
    root.add(shelf);
  }

  // 5. Violet-Indigo Exit Teleport Portal (X = -9.5, Z = -13.6)
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 1.5 }),
  );
  portalRing.position.set(-9.5, 1.35, -13.6);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  const starLight = new THREE.PointLight(0xa78bfa, 14, 24, 1.4);
  starLight.position.set(-1.5, 3.9, -3.2);
  root.add(starLight);

  const domeLight = new THREE.PointLight(0xc4b5fd, 11, 18, 1.5);
  domeLight.position.set(-1.5, 3.8, -11.5);
  root.add(domeLight);

  const foyerLight = new THREE.PointLight(0x818cf8, 9, 15, 1.5);
  foyerLight.position.set(-3.2, 3.3, 7.6);
  root.add(foyerLight);

  scene.add(root);
  return { root, orreryGroup, telescopeBarrel, starLight };
}
