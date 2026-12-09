import * as THREE from 'three';
import type { WeatherId } from '../game/types';
import { disposeSceneRoot } from './disposeUtils';
import {
  concreteFloorTex,
  plankWallTex,
  hash2d,
  stripedCanvasTex,
  fogSpriteTex,
  addFogPlume,
} from './venueKit';

interface StreetCar {
  group: THREE.Group;
  dir: 1 | -1;
  speed: number;
}

interface StreetPedestrian {
  group: THREE.Group;
  umbrella: THREE.Mesh;
  dir: 1 | -1;
  speed: number;
  baseZ: number;
}

/**
 * v2.2 Narrow City Street Frontage & Outside-Only 3D Weather + Living City Traffic
 *
 * Strictly positioned OUTSIDE the Hub Lobby South Front Doorway (Z = 25.1 .. 33.8).
 * Inside the haunted house complex (Z <= 25.0) remains 100% enclosed and dry.
 */
export class CityStreetFrontage {
  public readonly group = new THREE.Group();
  private asphaltMat: THREE.MeshStandardMaterial;
  private sidewalkMat: THREE.MeshStandardMaterial;
  private signMat: THREE.MeshStandardMaterial;
  private signGlowLight: THREE.PointLight;
  private streetLightL: THREE.PointLight;
  private streetLightR: THREE.PointLight;
  private skyFlashLight: THREE.DirectionalLight;
  private rainLines: THREE.LineSegments;
  private rainPositions: Float32Array;
  private rainCount = 260;
  private lightningTimer = 2.5;
  private lightningFlash = 0;
  private cars: StreetCar[] = [];
  private pedestrians: StreetPedestrian[] = [];
  private queueGuests: { group: THREE.Group; umbrella: THREE.Mesh }[] = [];
  private shuttleStopGroup: THREE.Group;
  private photoSpotGroup: THREE.Group;
  private taxiStandGroup: THREE.Group;
  private ledTickerMesh: THREE.Mesh;
  private heaterRackGroup: THREE.Group;
  public readonly fogPlumes: THREE.Mesh[] = [];
  private fogTime = 0;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.group.name = 'v22_city_street_frontage';

    // 1. Narrow City Sidewalk (Z: 25.1 .. 28.0) & Wet Asphalt Street (Z: 28.0 .. 34.0)
    this.sidewalkMat = new THREE.MeshStandardMaterial({
      map: concreteFloorTex('#262c2d', 6, 1),
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.08,
    });
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(34, 0.16, 3.0), this.sidewalkMat);
    sidewalk.position.set(-3.2, -0.06, 26.6);
    sidewalk.receiveShadow = true;
    this.group.add(sidewalk);

    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.18, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x3b4244, roughness: 0.9 }),
    );
    curb.position.set(-3.2, -0.05, 28.1);
    this.group.add(curb);

    this.asphaltMat = new THREE.MeshStandardMaterial({
      map: concreteFloorTex('#131719', 6, 2),
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.12,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(36, 6.2), this.asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(-3.2, -0.1, 31.2);
    road.receiveShadow = true;
    this.group.add(road);

    const laneMat = new THREE.MeshStandardMaterial({ color: 0x8f886b, roughness: 0.9 });
    for (let x = -16; x <= 10; x += 3.2) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.14), laneMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, -0.092, 31.0);
      this.group.add(dash);
    }

    // 2. Narrow Storefront Awning & Upgradeable Neon Sign right over Hub South Doorway (X = -3.2, Z = 25.0)
    const awningMat = new THREE.MeshStandardMaterial({
      map: stripedCanvasTex('#162a24', '#0e1d18', 3, 1),
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.2,
    });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.55), awningMat);
    awning.position.set(-3.2, 2.78, 25.82);
    awning.rotation.x = 0.18;
    this.group.add(awning);

    this.signMat = new THREE.MeshStandardMaterial({
      color: 0x0e1d18,
      emissive: 0x22e3a8,
      emissiveIntensity: 0.9,
      roughness: 0.35,
    });
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.65, 0.56), this.signMat);
    signBox.position.set(-1.64, 2.55, 25.78);
    this.group.add(signBox);

    this.signGlowLight = new THREE.PointLight(0x22e3a8, 4, 8, 1.5);
    this.signGlowLight.position.set(-1.64, 2.55, 26.2);
    this.group.add(this.signGlowLight);

    // 3. Adjacent City Buildings flanking the narrow doorway
    const flankWallMat = new THREE.MeshStandardMaterial({
      map: plankWallTex('#1b2023', 2, 1),
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.05,
    });
    const windowLitMat = new THREE.MeshStandardMaterial({
      color: 0x2a3136,
      emissive: 0x5c4f38,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });
    // 未亮燈的暗色窗面，與暖光窗交錯避免立面整片平光
    const windowDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1a2024,
      emissive: 0x101418,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });

    const buildNeighborFacade = (cx: number, w: number) => {
      const facade = new THREE.Mesh(new THREE.BoxGeometry(w, 6.2, 0.5), flankWallMat);
      facade.position.set(cx, 3.1, 25.25);
      this.group.add(facade);
      const cols = Math.max(2, Math.floor(w / 2.6));
      for (let i = 0; i < cols; i++) {
        const wx = cx - w / 2 + 1.3 + i * 2.5;
        const lit = hash2d(i, Math.round(cx * 10)) > 0.42;
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.2), lit ? windowLitMat : windowDarkMat);
        win.position.set(wx, 4.35, 25.52);
        this.group.add(win);
      }
    };
    buildNeighborFacade(-11.8, 14.0);
    buildNeighborFacade(5.6, 14.2);

    // 4. Two City Streetlamps
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3336, roughness: 0.6, metalness: 0.7 });
    const buildStreetlamp = (x: number) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), poleMat);
      pole.position.set(x, 2.1, 27.6);
      this.group.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.9), poleMat);
      arm.position.set(x, 4.15, 28.0);
      this.group.add(arm);
      const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.1, 0.45),
        new THREE.MeshBasicMaterial({ color: 0xffd79a }),
      );
      bulb.position.set(x, 4.08, 28.35);
      this.group.add(bulb);
    };
    buildStreetlamp(-8.6);
    buildStreetlamp(2.2);

    this.streetLightL = new THREE.PointLight(0xffcb82, 10, 14, 1.5);
    this.streetLightL.position.set(-8.6, 3.9, 28.4);
    this.group.add(this.streetLightL);

    this.streetLightR = new THREE.PointLight(0xffcb82, 10, 14, 1.5);
    this.streetLightR.position.set(2.2, 3.9, 28.4);
    this.group.add(this.streetLightR);

    this.skyFlashLight = new THREE.DirectionalLight(0xc7e2ff, 0);
    this.skyFlashLight.position.set(-3.2, 12, 32);
    this.group.add(this.skyFlashLight);

    // 4.5 v2.4 Distant City Skyline across the street (Z = 35.8) with blinking red aviation beacons
    const skylineMat = new THREE.MeshStandardMaterial({ color: 0x0d1114, roughness: 0.95 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const towers: [number, number, number][] = [
      [-15, 11.5, 4.2],
      [-9.2, 14.8, 3.8],
      [-3.5, 9.6, 4.6],
      [2.8, 16.2, 4.0],
      [9.0, 12.0, 4.5],
    ];
    for (const [tx, th, tw] of towers) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 2.2), skylineMat);
      tower.position.set(tx, th / 2 - 0.2, 36.2);
      this.group.add(tower);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), beaconMat);
      beacon.position.set(tx, th - 0.09, 36.2);
      this.group.add(beacon);
    }

    // 4.6 道路與遠景天際線之間的暗色承接地面，避免高樓懸在虛空
    const apronMat = new THREE.MeshStandardMaterial({
      map: concreteFloorTex('#101416', 6, 1),
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0.05,
    });
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(38, 3.6), apronMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(-3.2, -0.095, 36.1);
    this.group.add(apron);

    // 4.7 路緣兩端的簡易垃圾桶（街具密度補強，不含人物）
    const binMat = new THREE.MeshStandardMaterial({ color: 0x232a2c, roughness: 0.6, metalness: 0.55 });
    const buildBin = (x: number, z: number) => {
      const binGroup = new THREE.Group();
      const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.62, 10), binMat);
      binBody.position.y = 0.31;
      binBody.castShadow = true;
      binGroup.add(binBody);
      const binLid = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 10), binMat);
      binLid.position.y = 0.64;
      binGroup.add(binLid);
      const binRim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 6, 12), binMat);
      binRim.rotation.x = Math.PI / 2;
      binRim.position.y = 0.58;
      binGroup.add(binRim);
      binGroup.position.set(x, 0, z);
      this.group.add(binGroup);
    };
    buildBin(-15.4, 27.35);
    buildBin(9.6, 27.35);

    // 4.8 街面低層薄霧（僅外街 Z 26..32 範圍），雨夜加重、晴天淡化
    const fogTex = fogSpriteTex();
    const fogGeo = new THREE.PlaneGeometry(2.4, 2.4);
    const fogSpots: [number, number][] = [
      [-10.5, 27.2],
      [-3.0, 30.6],
      [4.5, 27.6],
      [8.0, 31.8],
    ];
    fogSpots.forEach(([fx, fz], idx) => {
      const fm = new THREE.MeshBasicMaterial({
        map: fogTex,
        color: 0x9fb6c2,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const plume = addFogPlume(this.group, fogGeo, fm, fx, fz, idx * 1.7);
      plume.userData.baseX = fx;
      this.fogPlumes.push(plume);
    });

    // 5. v2.2 Passing Night City Cars on the outside asphalt road (Z = 29.6 & Z = 32.4)
    const buildCar = (x: number, z: number, dir: 1 | -1, bodyHex: number, speed: number) => {
      const car = new THREE.Group();
      const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.65, 1.25),
        new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.45, metalness: 0.4 }),
      );
      chassis.position.y = 0.42;
      car.add(chassis);

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.5, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x151a1e, roughness: 0.25, metalness: 0.6 }),
      );
      cabin.position.set(-0.15 * dir, 0.92, 0);
      car.add(cabin);

      const headMat = new THREE.MeshBasicMaterial({ color: 0xfff0c4 });
      const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      for (const lz of [-0.42, 0.42]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), headMat);
        hl.position.set(1.32 * dir, 0.45, lz);
        car.add(hl);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), tailMat);
        tl.position.set(-1.32 * dir, 0.45, lz);
        car.add(tl);
      }

      // 四顆橡膠車輪，避免車體離地漂浮
      const wheelGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.09, 10);
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111416, roughness: 0.8, metalness: 0.1 });
      for (const wx of [-0.85, 0.85]) {
        for (const wz of [-0.42, 0.42]) {
          const wheel = new THREE.Mesh(wheelGeo, wheelMat);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, 0.15, wz);
          car.add(wheel);
        }
      }
      car.position.set(x, -0.08, z);
      this.group.add(car);
      this.cars.push({ group: car, dir, speed });
    };
    buildCar(-14, 29.6, 1, 0x222a33, 5.2);
    buildCar(9, 32.4, -1, 0x332626, 4.6);

    // 6. v2.2 Sidewalk Passersby with automatic 3D umbrellas during rain/storm (Z = 26.8 .. 27.4)
    const buildPed = (x: number, z: number, dir: 1 | -1, coatHex: number, speed: number) => {
      const ped = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.19, 0.95, 8),
        new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.85 }),
      );
      body.position.y = 0.52;
      ped.add(body);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xc9b09a, roughness: 0.7 }),
      );
      head.position.y = 1.12;
      ped.add(head);

      const umbrella = new THREE.Mesh(
        new THREE.ConeGeometry(0.52, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0x264653, roughness: 0.55 }),
      );
      umbrella.position.y = 1.52;
      umbrella.visible = false;
      ped.add(umbrella);

      ped.position.set(x, 0.02, z);
      this.group.add(ped);
      this.pedestrians.push({ group: ped, umbrella, dir, speed, baseZ: z });
    };
    buildPed(-12, 27.1, 1, 0x2f3b42, 1.35);
    buildPed(4, 26.8, -1, 0x42353b, 1.15);
    buildPed(-2, 27.3, 1, 0x354238, 1.25);

    // 6.5 v2.5 Dynamic Doorway Waiting Queue (0..6 figures outside the narrow storefront)
    for (let q = 0; q < 6; q++) {
      const qg = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.94, 8),
        new THREE.MeshStandardMaterial({ color: q % 2 === 0 ? 0x3b4d59 : 0x523e4a, roughness: 0.85 }),
      );
      body.position.y = 0.52;
      qg.add(body);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xc9b09a, roughness: 0.7 }),
      );
      head.position.y = 1.12;
      qg.add(head);
      const umb = new THREE.Mesh(
        new THREE.ConeGeometry(0.48, 0.2, 10),
        new THREE.MeshStandardMaterial({ color: 0x1e3a32, roughness: 0.5 }),
      );
      umb.position.y = 1.5;
      umb.visible = false;
      qg.add(umb);
      qg.position.set(-5.3 - q * 0.78, 0.02, 26.05 + (q % 2) * 0.22);
      qg.visible = false;
      this.group.add(qg);
      this.queueGuests.push({ group: qg, umbrella: umb });
    }

    // 6.8 v3.0 Outside 3D Shuttle Bus Stop Sign & Glowing Influencer Photo Wall (visible when purchased!)
    this.shuttleStopGroup = new THREE.Group();
    const stopPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b4852, metalness: 0.6, roughness: 0.4 }),
    );
    stopPole.position.set(1.2, 1.2, 27.5);
    this.shuttleStopGroup.add(stopPole);
    const stopBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.45, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f2530, emissive: 0x38bdf8, emissiveIntensity: 0.85 }),
    );
    stopBoard.position.set(1.2, 2.25, 27.5);
    this.shuttleStopGroup.add(stopBoard);
    this.shuttleStopGroup.visible = false;
    this.group.add(this.shuttleStopGroup);

    this.photoSpotGroup = new THREE.Group();
    const wallBack = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.2, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x16121e, emissive: 0xf59e0b, emissiveIntensity: 0.45, roughness: 0.4 }),
    );
    wallBack.position.set(0.6, 1.15, 25.63);
    this.photoSpotGroup.add(wallBack);
    this.photoSpotGroup.visible = false;
    this.group.add(this.photoSpotGroup);

    // 6.9 v4.0 Outside 3D Taxi Stand Sign & Glowing LED Ticker Strip
    this.taxiStandGroup = new THREE.Group();
    const taxiPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x33383d, metalness: 0.5, roughness: 0.5 }),
    );
    taxiPole.position.set(-7.2, 1.1, 27.5);
    this.taxiStandGroup.add(taxiPole);
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.36, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x2b2208, emissive: 0xfacc15, emissiveIntensity: 0.9 }),
    );
    taxiSign.position.set(-7.2, 2.15, 27.5);
    this.taxiStandGroup.add(taxiSign);
    this.taxiStandGroup.visible = false;
    this.group.add(this.taxiStandGroup);

    this.ledTickerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.18, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1613, emissive: 0x34d399, emissiveIntensity: 1.1 }),
    );
    this.ledTickerMesh.position.set(-3.2, 3.12, 25.56);
    this.ledTickerMesh.visible = false;
    this.group.add(this.ledTickerMesh);

    // 6.95 v5.0 Outside 3D Sidewalk Warm Heater & Umbrella Rack (visible when v5_street_03 or v5_street_08 owned)
    this.heaterRackGroup = new THREE.Group();
    const heaterPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 2.0, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b3532, metalness: 0.6, roughness: 0.4 }),
    );
    heaterPost.position.set(-4.95, 1.0, 25.85);
    this.heaterRackGroup.add(heaterPost);
    const heaterCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0x4a3020, emissive: 0xf97316, emissiveIntensity: 0.85 }),
    );
    heaterCap.position.set(-4.95, 2.02, 25.85);
    this.heaterRackGroup.add(heaterCap);
    this.heaterRackGroup.visible = false;
    this.group.add(this.heaterRackGroup);

    // 7. Outside-Only 3D Rain Particle Lines (STRICTLY Z: 25.65 .. 33.75)
    this.rainPositions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      this.resetDrop(i, true);
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xa7c9e8,
      transparent: true,
      opacity: 0.48,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.visible = false;
    this.group.add(this.rainLines);

    scene.add(this.group);
  }

  private resetDrop(i: number, randomY: boolean): void {
    const x = -17.0 + Math.random() * 28.0;
    const z = 25.65 + Math.random() * 8.1;
    const y = randomY ? Math.random() * 6.5 : 6.0 + Math.random() * 1.5;
    const base = i * 6;
    this.rainPositions[base] = x;
    this.rainPositions[base + 1] = y;
    this.rainPositions[base + 2] = z;
    this.rainPositions[base + 3] = x - 0.08;
    this.rainPositions[base + 4] = y - 0.42;
    this.rainPositions[base + 5] = z;
  }

  public update(weather: WeatherId, dt: number, signboardLevel = 0, queueCount = 0, shuttleOwned = false, photoSpotOwned = false, taxiOwned = false, ledTickerOwned = false, heaterRackOwned = false, elapsed: number = this.fogTime): void {
    const isRain = weather === 'rain' || weather === 'storm';
    const isStorm = weather === 'storm';
    const isBloodMoon = weather === 'blood_moon';

    // Upgradeable storefront neon sign intensity & color
    const signIntensity = 0.8 + signboardLevel * 0.55;
    this.signMat.emissiveIntensity = signIntensity;
    this.signMat.emissive.setHex(signboardLevel >= 3 ? 0xf59e0b : signboardLevel >= 2 ? 0x38bdf8 : 0x22e3a8);
    this.signGlowLight.intensity = 3.5 + signboardLevel * 3.0;
    this.signGlowLight.color.copy(this.signMat.emissive);

    // Wet road sheen strictly outside
    this.asphaltMat.roughness = THREE.MathUtils.damp(this.asphaltMat.roughness, isRain ? 0.24 : 0.82, 3, dt);
    this.sidewalkMat.roughness = THREE.MathUtils.damp(this.sidewalkMat.roughness, isRain ? 0.38 : 0.85, 3, dt);

    const lampHex = isBloodMoon ? 0xe05a5a : isStorm ? 0xb5d3f5 : 0xffcb82;
    this.streetLightL.color.setHex(lampHex);
    this.streetLightR.color.setHex(lampHex);

    // Animate passing city cars
    for (const car of this.cars) {
      car.group.position.x += car.dir * car.speed * dt;
      if (car.dir === 1 && car.group.position.x > 16) car.group.position.x = -22;
      if (car.dir === -1 && car.group.position.x < -22) car.group.position.x = 16;
    }

    this.shuttleStopGroup.visible = shuttleOwned;
    this.photoSpotGroup.visible = photoSpotOwned;
    this.taxiStandGroup.visible = taxiOwned;
    this.ledTickerMesh.visible = ledTickerOwned;
    this.heaterRackGroup.visible = heaterRackOwned;

    // Show/hide doorway waiting queue based on brand popularity & toggle umbrellas in rain
    this.queueGuests.forEach((qg, idx) => {
      qg.group.visible = idx < queueCount;
      qg.umbrella.visible = isRain && idx < queueCount;
    });

    // Animate sidewalk passersby (toggle umbrellas when raining outside!)
    for (const ped of this.pedestrians) {
      ped.umbrella.visible = isRain;
      ped.group.position.x += ped.dir * ped.speed * dt;
      if (ped.dir === 1 && ped.group.position.x > 13) ped.group.position.x = -19;
      if (ped.dir === -1 && ped.group.position.x < -19) ped.group.position.x = 13;
    }

    // 街面薄霧：相位由 controller 統一 elapsed 驅動（頻率對齊 animator animateFog）；
    // 未傳入 elapsed 時退回內部時鐘 this.fogTime 維持既有自驅動行為
    this.fogTime += dt;
    const fogTarget = isStorm ? 0.2 : isRain ? 0.15 : 0.08;
    for (const plume of this.fogPlumes) {
      const phase = (plume.userData.phase as number) ?? 0;
      const baseX = (plume.userData.baseX as number) ?? plume.position.x;
      plume.position.x = baseX + Math.sin(elapsed * 0.2 + phase) * 0.18;
      const fm = plume.material as THREE.MeshBasicMaterial;
      const wave = Math.sin(elapsed * 0.5 + phase) * 0.03;
      fm.opacity = THREE.MathUtils.clamp(fogTarget + wave, 0.04, 0.24);
    }

    // Rain particles strictly outside
    this.rainLines.visible = isRain;
    if (isRain) {
      const speed = isStorm ? 12.5 : 8.5;
      const wind = isStorm ? -1.8 : -0.4;
      for (let i = 0; i < this.rainCount; i++) {
        const base = i * 6;
        this.rainPositions[base] += wind * dt;
        this.rainPositions[base + 1] -= speed * dt;
        this.rainPositions[base + 3] = this.rainPositions[base] + wind * 0.04;
        this.rainPositions[base + 4] = this.rainPositions[base + 1] - (isStorm ? 0.55 : 0.38);
        if (this.rainPositions[base + 1] < 0.05) {
          this.resetDrop(i, false);
        }
      }
      (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }

    if (isStorm) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.lightningTimer = 3.5 + Math.random() * 5.0;
      }
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 5.5);
      this.skyFlashLight.intensity = this.lightningFlash * 3.2;
    } else {
      this.skyFlashLight.intensity = 0;
    }
  }

  public dispose(): void {
    disposeSceneRoot(this.group, this.scene);
  }
}
