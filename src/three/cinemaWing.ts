import * as THREE from 'three';

/**
 * #06 Fifth Spatial-Folded Theme Venue: 05 荒廢老戲院 (Abandoned Old Cinema)
 * Features vintage ticket foyer, 6 rows of crimson theater seating, glowing cinema screen,
 * 2nd-floor 35mm projector booth with volumetric beam cone, backstage vanity mirrors,
 * red velvet stage curtains & crimson exit teleport portal.
 */
export function buildCinemaWing(scene: THREE.Scene): {
  root: THREE.Group;
  screenMat: THREE.MeshStandardMaterial;
  projectorBeam: THREE.Mesh;
  stageSpot: THREE.PointLight;
} {
  const root = new THREE.Group();
  root.name = 'v60_cinema_wing';
  root.visible = false;

  // Floor slab (X: -12..10, Z: -16..14)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 30),
    new THREE.MeshStandardMaterial({ color: 0x1b1215, roughness: 0.88 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-1.5, 0.01, -1.5);
  root.add(floor);

  // Outer perimeter walls (deep dark burgundy plaster)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x261419, roughness: 0.9 });
  const buildWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    root.add(m);
  };
  buildWall(24, 4.2, 0.35, -1.5, 2.1, -16.2); // North back stage wall
  buildWall(0.35, 4.2, 30, -13.2, 2.1, -1.5); // West wall
  buildWall(0.35, 4.2, 30, 10.2, 2.1, -1.5);  // East wall

  // 1. Vintage Ticket Booth (Foyer, X = -3.2, Z = 7.4)
  const boothWood = new THREE.MeshStandardMaterial({ color: 0x3b221a, roughness: 0.75 });
  const ticketBooth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.1, 1.4), boothWood);
  ticketBooth.position.set(-6.4, 1.05, 7.6);
  root.add(ticketBooth);
  const boothWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x1a1510, emissive: 0xf59e0b, emissiveIntensity: 0.45 }),
  );
  boothWindow.position.set(-5.28, 1.35, 7.6);
  boothWindow.rotation.y = Math.PI / 2;
  root.add(boothWindow);

  // 2. 6 Rows of Crimson Velvet Theater Seats (Auditorium, Z = 1.5 .. -7.5)
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x6b1424, roughness: 0.82 });
  for (let row = 0; row < 5; row++) {
    const rz = 0.8 - row * 1.85;
    for (const sx of [-7.5, -5.2, 2.2, 4.5]) {
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.65), seatMat);
      seatBase.position.set(sx, 0.28 + (4 - row) * 0.08, rz);
      root.add(seatBase);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.16), seatMat);
      seatBack.position.set(sx, 0.72 + (4 - row) * 0.08, rz + 0.28);
      root.add(seatBack);
    }
  }

  // 3. 2nd-Floor 35mm Projector Booth & Volumetric Light Beam Cone
  const boothBox = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 2.2), wallMat);
  boothBox.position.set(-1.5, 3.4, 4.2);
  root.add(boothBox);

  const projectorBeam = new THREE.Mesh(
    new THREE.ConeGeometry(3.6, 17.5, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffeed0,
      transparent: true,
      opacity: 0.075,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  projectorBeam.rotation.x = Math.PI / 2;
  projectorBeam.position.set(-1.5, 2.75, -5.2);
  root.add(projectorBeam);

  // 4. Grand Stage, Red Velvet Curtains & Flickering Cinema Screen (Z = -14.8)
  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(14.0, 0.6, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x2a1814, roughness: 0.8 }),
  );
  stageDeck.position.set(-1.5, 0.3, -13.6);
  root.add(stageDeck);

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce0,
    emissive: 0x8fa8b8,
    emissiveIntensity: 0.45,
    roughness: 0.5,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.6), screenMat);
  screen.position.set(-1.5, 2.45, -15.65);
  root.add(screen);

  const curtainMat = new THREE.MeshStandardMaterial({ color: 0x881326, roughness: 0.85 });
  for (const cx of [-7.2, 4.2]) {
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.9, 0.55), curtainMat);
    curtain.position.set(cx, 2.25, -12.0);
    root.add(curtain);
  }

  // 5. Backstage Vanity Mirrors (East side X = 6.2, Z = -9.8)
  const mirrorDesk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 4.2), boothWood);
  mirrorDesk.position.set(8.6, 0.42, -9.8);
  root.add(mirrorDesk);
  const mirrorPane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x6b7c85, emissive: 0xf59e0b, emissiveIntensity: 0.25, metalness: 0.8, roughness: 0.2 }),
  );
  mirrorPane.position.set(9.1, 1.35, -9.8);
  mirrorPane.rotation.y = -Math.PI / 2;
  root.add(mirrorPane);

  // 6. Crimson Exit Teleport Portal (X = -9.2, Z = -12.4)
  const portalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.1, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.4 }),
  );
  portalRing.position.set(-9.2, 1.35, -12.4);
  portalRing.rotation.y = Math.PI / 2;
  root.add(portalRing);

  const stageSpot = new THREE.PointLight(0xf43f5e, 14, 22, 1.4);
  stageSpot.position.set(-1.5, 3.8, -11.8);
  root.add(stageSpot);

  const foyerLight = new THREE.PointLight(0xffcb82, 10, 14, 1.5);
  foyerLight.position.set(-3.2, 3.3, 7.2);
  root.add(foyerLight);

  scene.add(root);
  return { root, screenMat, projectorBeam, stageSpot };
}
