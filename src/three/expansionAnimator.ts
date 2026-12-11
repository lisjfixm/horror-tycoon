import * as THREE from 'three';
import type { GameState, VenueThemeId } from '../game/types';
import type { ExpansionWingsRig } from './expansionWings';
import { buildCinemaWing } from './cinemaWing';
import { buildSubwayWing } from './subwayWing';
import { buildCruiseWing } from './cruiseWing';
import { buildObservatoryWing } from './observatoryWing';
import { buildAmusementWing } from './amusementWing';
import { buildV16_3HeroProps, type V16_3HeroPropsRig } from './v16_3HeroProps';
import { buildV16_4GrandProps, type V16_4GrandPropsRig } from './v16_4GrandProps';
import { buildV16_5LivingCathedral, type V16_5LivingCathedralRig } from './v16_5LivingCathedral';
import { buildV16_6LivingStage, type V16_6LivingStageRig } from './v16_6LivingStage';
import { buildV16_7GrandConcourse, type V16_7GrandConcourseRig } from './v16_7GrandConcourse';
import { buildV16_8NocturneArcade, type V16_8NocturneArcadeRig } from './v16_8NocturneArcade';
import { buildV16_9GrandAtelierModels, type V16_9GrandAtelierRig } from './v16_9GrandAtelierModels';
import { getShowtimeTierInfo } from '../game/v16_4Systems';
import { computeBrandStarRating } from '../game/simulation';
import { SCENARIO_MOOD_META, getActiveCustomScenario } from '../game/v11Systems';
import { isMidnightActive } from '../game/simulation';
import { MULTIPLEX_WINGS, getWingForVenue } from '../game/multiplexSystem';
import { VENUE_META } from '../game/catalog';
import { disposeSceneRoot, disposeObjectTree } from './disposeUtils';

/** Static staff/incident fallback anchors per venue (never rebuilt per frame). */
const FALLBACK_ANCHORS: Record<VenueThemeId, [number, number][]> = {
  hospital: [[3.6, -2.5], [-2.8, -6.4], [6.5, 1.2]],
  morgue: [[-4.2, -5.0], [4.5, -6.5]],
  manor: [[-4.5, -4.2], [4.8, -5.8]],
  lab: [[6.8, -4.5], [-5.2, -6.0]],
  cinema: [[4.2, -3.6], [4.8, -10.4]],
  subway: [[1.6, -3.6], [-6.8, -10.2]],
  cruise: [[2.6, -3.2], [5.2, -9.5]],
  observatory: [[3.2, -3.2], [5.4, -9.8]],
  amusement: [[-4.2, -2.4], [5.6, -8.6], [2.4, 6.8]],
};

/**
 * v6.0 Modular 3D Animator:
 * - Hosts 5th venue (05 荒廢老戲院) via buildCinemaWing
 * - Animates expansion wing dynamic prop pulse lights
 * - Renders real-time Staff AI silhouettes (patrolling / ambushing / striking / repairing)
 * - Renders smoking spark warning beacons on live 3D venue incidents
 */
export class ExpansionAndStaffAnimator {
  private actorMeshes = new Map<string, THREE.Group>();
  private incidentMeshes = new Map<string, THREE.Group>();
  // Reused per-frame id sets (cleared and refilled each update; avoids a new Set + map array per frame)
  private activeStaffIds = new Set<string>();
  private activeIncidentIds = new Set<string>();
  private rootGroup: THREE.Group;
  private scene: THREE.Scene;
  private escortGuideMesh: THREE.Group;
  private wingRunnerMats: THREE.MeshStandardMaterial[] = [];
  private departureLedMat: THREE.MeshStandardMaterial;
  private beaconLights: Record<Exclude<VenueThemeId, 'hospital'>, THREE.PointLight>;
  public readonly cinemaWing: ReturnType<typeof buildCinemaWing>;
  public readonly subwayWing: ReturnType<typeof buildSubwayWing>;
  public readonly cruiseWing: ReturnType<typeof buildCruiseWing>;
  public readonly observatoryWing: ReturnType<typeof buildObservatoryWing>;
  public readonly amusementWing: ReturnType<typeof buildAmusementWing>;
  private heroPropsV163: V16_3HeroPropsRig;
  private grandPropsV164: V16_4GrandPropsRig;
  private livingCathedralV165: V16_5LivingCathedralRig;
  public readonly livingStageV166: V16_6LivingStageRig;
  private grandConcourseV167: V16_7GrandConcourseRig;
  private nocturneArcadeV168: V16_8NocturneArcadeRig;
  private grandAtelierV169: V16_9GrandAtelierRig;

  /** AMU 程序化音效觸發回調（由 controller 接 App 的 SoundEngine） */
  public onSoundTrigger?: (kind: 'boat_knock' | 'baby_cries' | 'circus_chorus') => void;
  private lastElapsed = 0;
  private knockTimer = 1.6;
  private knockStreak = 0;
  private cryTimer = 10;
  private chorusTimer = 8;

  constructor(scene: THREE.Scene, expansionRig: ExpansionWingsRig) {
    this.scene = scene;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'v60_actors_incidents_and_beacons';
    scene.add(this.rootGroup);

    this.cinemaWing = buildCinemaWing(scene);
    this.subwayWing = buildSubwayWing(scene);
    this.cruiseWing = buildCruiseWing(scene);
    this.observatoryWing = buildObservatoryWing(scene);
    this.amusementWing = buildAmusementWing(scene);
    this.heroPropsV163 = buildV16_3HeroProps({
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });
    this.grandPropsV164 = buildV16_4GrandProps({
      hospitalRoot: scene,
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });
    this.livingCathedralV165 = buildV16_5LivingCathedral({
      hospitalRoot: scene,
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });
    this.livingStageV166 = buildV16_6LivingStage({
      hospitalRoot: scene,
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });
    this.grandConcourseV167 = buildV16_7GrandConcourse({
      hospitalRoot: scene,
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });
    this.nocturneArcadeV168 = buildV16_8NocturneArcade({
      hospitalRoot: scene,
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });
    this.grandAtelierV169 = buildV16_9GrandAtelierModels({
      hospitalRoot: scene,
      morgueRoot: expansionRig.venues.morgue.root,
      manorRoot: expansionRig.venues.manor.root,
      labRoot: expansionRig.venues.lab.root,
      cinemaRoot: this.cinemaWing.root,
      subwayRoot: this.subwayWing.root,
      cruiseRoot: this.cruiseWing.root,
      observatoryRoot: this.observatoryWing.root,
      amusementRoot: this.amusementWing.root,
    });

    // v13.0 Cinema-Style 3-Wing Multiplex Gates (ONLY 3 main corridor doors off Hub Lobby north wall)
    for (const wing of MULTIPLEX_WINGS) {
      const archTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.38, 0.32),
        new THREE.MeshStandardMaterial({
          color: 0x12191c,
          emissive: wing.accentNum,
          emissiveIntensity: 0.9,
          roughness: 0.35,
        }),
      );
      archTop.position.set(wing.doorX, 2.88, 17.05);
      this.rootGroup.add(archTop);

      const runnerMat = new THREE.MeshStandardMaterial({
        color: wing.accentNum,
        emissive: wing.accentNum,
        emissiveIntensity: 0.55,
        roughness: 0.4,
      });
      this.wingRunnerMats.push(runnerMat);

      const floorStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 6.2), runnerMat);
      floorStrip.rotation.x = -Math.PI / 2;
      floorStrip.position.set(wing.doorX, 0.035, 17.6);
      this.rootGroup.add(floorStrip);

      // v17.0 Glowing 3D Floor Chevron Arrow pointing into Wing Gate
      const chevron = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.55, 3),
        runnerMat,
      );
      chevron.rotation.x = -Math.PI / 2;
      chevron.position.set(wing.doorX, 0.04, 19.6);
      this.rootGroup.add(chevron);

      // v14.0 3D Branching Corridor Walls & Junction Fork Signboard showing venue names
      const corrWallMat = new THREE.MeshStandardMaterial({ color: 0x161f1d, roughness: 0.9 });
      for (const side of [-1.28, 1.28]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.7, 2.8), corrWallMat);
        wall.position.set(wing.doorX + side, 1.35, 15.6);
        this.rootGroup.add(wall);
      }

      const forkPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.6, roughness: 0.4 }),
      );
      forkPost.position.set(wing.doorX + 1.05, 1.1, 14.4);
      this.rootGroup.add(forkPost);

      const signLabel = wing.venues.map((v) => VENUE_META[v].shortName).join(' / ');
      const signTex = this.createWingSignTexture(wing.code, signLabel, wing.accentHex);
      const forkSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.95, 0.56, 0.1),
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: wing.accentNum,
          emissiveIntensity: 0.35,
          roughness: 0.4,
        }),
      );
      forkSign.position.set(wing.doorX + 1.05, 2.05, 14.4);
      this.rootGroup.add(forkSign);
    }

    // v13.0 Physical 3D Staff Escort Guide (visible ONLY after usherEscortLevel >= 1 upgrade)
    // v16.0 Physical 3D Hub Lobby Electronic Queue & Multiplex Directory Stand (X = -5.6, Z = 21.3)
    const dirStandBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 1.35, 10),
      new THREE.MeshStandardMaterial({ color: 0x1a2522, metalness: 0.55, roughness: 0.4 }),
    );
    dirStandBase.position.set(-5.6, 0.68, 21.3);
    this.rootGroup.add(dirStandBase);
    const dirScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.52, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0b1714, emissive: 0x34d399, emissiveIntensity: 0.75 }),
    );
    dirScreen.position.set(-5.6, 1.55, 21.3);
    this.rootGroup.add(dirScreen);

    const { boardGroup, ledMat } = this.createDepartureBoardMesh();
    this.departureLedMat = ledMat;
    this.rootGroup.add(boardGroup);

    this.escortGuideMesh = this.createEscortGuideMesh();
    this.escortGuideMesh.visible = false;
    this.rootGroup.add(this.escortGuideMesh);

    const morgueLight = new THREE.PointLight(0x7dd3fc, 0, 14, 1.6);
    morgueLight.position.set(0, 3.0, -5);
    expansionRig.venues.morgue.root.add(morgueLight);

    const manorLight = new THREE.PointLight(0xf59e0b, 0, 14, 1.6);
    manorLight.position.set(0, 3.0, -5);
    expansionRig.venues.manor.root.add(manorLight);

    const labLight = new THREE.PointLight(0xef4444, 0, 16, 1.5);
    labLight.position.set(0, 3.1, -5);
    expansionRig.venues.lab.root.add(labLight);

    const cinemaLight = new THREE.PointLight(0xf43f5e, 0, 18, 1.5);
    cinemaLight.position.set(-1.5, 3.4, -6);
    this.cinemaWing.root.add(cinemaLight);

    const subwayLight = new THREE.PointLight(0x0ea5e9, 0, 18, 1.5);
    subwayLight.position.set(1.2, 3.4, -4.5);
    this.subwayWing.root.add(subwayLight);

    const cruiseLight = new THREE.PointLight(0x14b8a6, 0, 20, 1.4);
    cruiseLight.position.set(-1.5, 3.5, -4.0);
    this.cruiseWing.root.add(cruiseLight);

    const obsLight = new THREE.PointLight(0xa78bfa, 0, 22, 1.4);
    obsLight.position.set(-1.5, 3.8, -4.0);
    this.observatoryWing.root.add(obsLight);

    const amuLight = new THREE.PointLight(0xd946ef, 0, 22, 1.4);
    amuLight.position.set(-1.5, 3.8, -2.0);
    this.amusementWing.root.add(amuLight);

    this.beaconLights = {
      morgue: morgueLight,
      manor: manorLight,
      lab: labLight,
      cinema: cinemaLight,
      subway: subwayLight,
      cruise: cruiseLight,
      observatory: obsLight,
      amusement: amuLight,
    };
  }

  private createActorSilhouette(role: 'actor' | 'technician'): THREE.Group {
    const group = new THREE.Group();
    const isActor = role === 'actor';
    const baseColor = isActor ? 0x1b1116 : 0x16302a;
    const accentColor = isActor ? 0xf59e0b : 0x34d399;

    // Legs
    const legMat = new THREE.MeshStandardMaterial({ color: 0x14191c, roughness: 0.85 });
    const legGeo = new THREE.CapsuleGeometry(0.062, 0.36, 4, 8);
    for (const lx of [-0.09, 0.09]) {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.3, 0);
      group.add(leg);
    }

    // Torso / Tattered Cloak or Technician Vest
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(isActor ? 0.16 : 0.18, isActor ? 0.28 : 0.2, 0.72, 10),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: isActor ? 0.88 : 0.65 }),
    );
    torso.position.y = 0.82;
    group.add(torso);

    // Articulated arms
    const armMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.8 });
    const armGeo = new THREE.CapsuleGeometry(0.048, 0.34, 4, 8);
    const armL = new THREE.Mesh(armGeo, armMat);
    armL.position.set(-0.23, 0.88, isActor ? 0.08 : 0);
    armL.rotation.x = isActor ? -0.55 : -0.15;
    group.add(armL);

    // v16.6 Role-specific 3D accessories (Actor glowing phantom lantern vs Technician toolbox & radio antenna)
    if (isActor) {
      const lanternMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.15,
        roughness: 0.2,
      });
      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), lanternMat);
      lantern.position.set(0.24, 0.72, 0.22);
      group.add(lantern);
    } else {
      const toolbox = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.12),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.35 }),
      );
      toolbox.position.set(0.24, 0.56, 0.06);
      group.add(toolbox);
      const radioAnt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 0.26, 6),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.9 }),
      );
      radioAnt.position.set(-0.14, 1.24, -0.06);
      group.add(radioAnt);
    }
    const armR = new THREE.Mesh(armGeo, armMat);
    armR.position.set(0.23, 0.88, isActor ? 0.08 : 0.04);
    armR.rotation.x = isActor ? -0.55 : -0.3;
    group.add(armR);

    // Head + Role-specific Headgear & Gear
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.142, 12, 10),
      new THREE.MeshStandardMaterial({ color: isActor ? 0xdbe2df : 0xd6b49c, roughness: 0.6 }),
    );
    head.position.y = 1.35;
    group.add(head);

    if (isActor) {
      // Horror actor: dark hood cowl + glowing eerie eyes
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.165, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
        new THREE.MeshStandardMaterial({ color: 0x2a0f14, roughness: 0.9, side: THREE.DoubleSide }),
      );
      hood.position.set(0, 1.37, -0.02);
      group.add(hood);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf87171 });
      const eyeGeo = new THREE.SphereGeometry(0.022, 6, 6);
      for (const ex of [-0.048, 0.048]) {
        const eye = new THREE.Mesh(eyeGeo, eyeMat);
        eye.position.set(ex, 1.36, 0.13);
        group.add(eye);
      }
    } else {
      // Technician: yellow hard hat + reflective vest stripe + glowing repair toolbox
      const hat = new THREE.Mesh(
        new THREE.SphereGeometry(0.162, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.15 }),
      );
      hat.position.set(0, 1.39, 0);
      group.add(hat);
      const vestStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.37, 0.06, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.6 }),
      );
      vestStripe.position.set(0, 0.88, 0);
      group.add(vestStripe);
      const toolbox = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, metalness: 0.4 }),
      );
      toolbox.position.set(0.28, 0.54, 0.08);
      group.add(toolbox);
    }

    const badge = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: accentColor }),
    );
    badge.name = 'status_dot';
    badge.position.set(0, 1.66, 0);
    group.add(badge);

    return group;
  }

  private createWingSignTexture(code: string, subtitle: string, hex: string): THREE.CanvasTexture | null {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 144;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#0c1412';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = hex;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.fillStyle = hex;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(code, 22, 52);
    ctx.fillStyle = '#eef5f2';
    ctx.font = '26px sans-serif';
    ctx.fillText(subtitle, 22, 104);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  private createDepartureBoardMesh(): { boardGroup: THREE.Group; ledMat: THREE.MeshStandardMaterial } {
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-3.2, 3.65, 17.88);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.05, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0f1916, metalness: 0.65, roughness: 0.35 }),
    );
    boardGroup.add(frame);

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#07110e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CINEMA MULTIPLEX · 三翼極速分流與聯票總控看板', canvas.width / 2, 62);

      ctx.font = 'bold 28px sans-serif';
      ctx.fillStyle = '#34d399';
      ctx.fillText('GATE A  醫療禁區通道', 200, 128);
      ctx.fillStyle = '#f59e0b';
      ctx.fillText('GATE B  古宅劇院通道', 512, 128);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('GATE C  深淵星界通道', 824, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(6.55, 0.88),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    screen.position.z = 0.09;
    boardGroup.add(screen);

    const ledMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.7,
    });
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.06, 0.06), ledMat);
    ledBar.position.set(0, -0.52, 0.08);
    boardGroup.add(ledBar);

    return { boardGroup, ledMat };
  }

  private createEscortGuideMesh(): THREE.Group {
    const g = new THREE.Group();
    // Velvet cinema usher jacket with gold trim & peaked cap
    const vest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 1.08, 10),
      new THREE.MeshStandardMaterial({ color: 0x16322b, roughness: 0.62, metalness: 0.1 }),
    );
    vest.position.y = 0.64;
    g.add(vest);
    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.055, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.4, metalness: 0.6 }),
    );
    goldTrim.position.y = 1.06;
    g.add(goldTrim);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xd9b89c, roughness: 0.65 }),
    );
    head.position.y = 1.36;
    g.add(head);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.155, 0.09, 12),
      new THREE.MeshStandardMaterial({ color: 0x0f1f1a, roughness: 0.45 }),
    );
    cap.position.y = 1.48;
    g.add(cap);
    const baton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.5, 8),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
    );
    baton.position.set(0.28, 1.08, -0.18);
    baton.rotation.x = Math.PI / 4;
    g.add(baton);
    const lantern = new THREE.PointLight(0xfbbf24, 3.4, 6.5, 1.6);
    lantern.position.set(0.28, 1.25, -0.2);
    g.add(lantern);
    return g;
  }

  private createIncidentMarker(): THREE.Group {
    const g = new THREE.Group();
    const smoke = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.55 }),
    );
    smoke.position.y = 1.25;
    g.add(smoke);
    const spark = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    );
    spark.position.y = 0.9;
    g.add(spark);
    return g;
  }

  /** Shared ground-fog drift + breathing for a wing's fog plumes. */
  private animateFog(plumes: THREE.Mesh[], elapsed: number, baseOpacity: number): void {
    plumes.forEach((f) => {
      const phase = (f.userData.phase as number) ?? 0;
      f.position.x += Math.sin(elapsed * 0.2 + phase) * 0.004;
      const fm = f.material as THREE.MeshBasicMaterial;
      fm.opacity = baseOpacity + Math.sin(elapsed * 0.5 + phase) * 0.04;
    });
  }

  public update(state: GameState, elapsed: number): void {
    const activeVenue = state.activeVenue ?? 'hospital';
    // Defensive finite guard: a non-finite elapsed must not feed dt, timers or bumper angle.
    const finiteElapsed = Number.isFinite(elapsed) ? elapsed : 0;
    const rawDt = finiteElapsed - this.lastElapsed;
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.1, rawDt)) : 0;
    this.lastElapsed = finiteElapsed;

    // 0. Toggle 5th (Cinema) & 6th (Subway) Venue visibility & ambient pulses
    this.cinemaWing.root.visible = activeVenue === 'cinema';
    if (activeVenue === 'cinema') {
      this.cinemaWing.screenMat.emissiveIntensity = 0.35 + Math.abs(Math.sin(elapsed * 7.5)) * 0.45;
      this.cinemaWing.stageSpot.intensity = 10 + Math.sin(elapsed * 3.2) * 4;
      this.animateFog(this.cinemaWing.fogPlumes, elapsed, 0.13);
    }
    this.subwayWing.root.visible = activeVenue === 'subway';
    if (activeVenue === 'subway') {
      this.subwayWing.headlightMat.emissiveIntensity = 1.0 + Math.abs(Math.sin(elapsed * 5.0)) * 1.4;
      this.subwayWing.carInteriorLight.intensity = 9 + Math.sin(elapsed * 14.0) * 3.5;
      this.subwayWing.signalLight.intensity = 6 + (Math.sin(elapsed * 4.5) > 0 ? 6 : 0);
      this.animateFog(this.subwayWing.fogPlumes, elapsed, 0.14);
    }
    this.cruiseWing.root.visible = activeVenue === 'cruise';
    if (activeVenue === 'cruise') {
      this.cruiseWing.abyssLight.intensity = 10 + Math.sin(elapsed * 2.4) * 4.5;
      this.cruiseWing.boilerLight.intensity = 8 + Math.abs(Math.sin(elapsed * 6.8)) * 5.0;
      this.cruiseWing.chandelier.rotation.y = elapsed * 0.45;
      this.cruiseWing.chandelier.position.y = 3.25 + Math.sin(elapsed * 2.0) * 0.14;
      this.animateFog(this.cruiseWing.fogPlumes, elapsed, 0.14);
    }
    this.observatoryWing.root.visible = activeVenue === 'observatory';
    if (activeVenue === 'observatory') {
      this.observatoryWing.orreryGroup.rotation.y = elapsed * 0.65;
      this.observatoryWing.orreryGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.18;
      this.observatoryWing.telescopeBarrel.rotation.x = -Math.PI / 4 + Math.sin(elapsed * 0.5) * 0.12;
      this.observatoryWing.starLight.intensity = 11 + Math.sin(elapsed * 3.1) * 4.5;
      this.animateFog(this.observatoryWing.fogPlumes, elapsed, 0.11);
    }
    this.amusementWing.root.visible = activeVenue === 'amusement';
    if (activeVenue === 'amusement') {
      const aw = this.amusementWing;
      // 旋轉木馬緩繞 y 軸慢轉（0.15 rad/s），木馬小幅上下浮動
      aw.carouselGroup.rotation.y = elapsed * 0.15;
      aw.carouselHorses.forEach((h) => {
        h.position.y = 0.24 + Math.sin(elapsed * 1.4 + (h.userData.phase as number)) * 0.12;
      });
      // 死亡摩天輪輪體慢轉，吊艙保持垂直並輕微鐘擺
      aw.ferrisWheel.rotation.z = elapsed * 0.08;
      aw.ferrisCabins.forEach((c) => {
        c.rotation.z = Math.sin(elapsed * 1.1 + (c.userData.phase as number)) * 0.08;
      });
      // 旋轉杯平台慢轉；無頭人頭道具 8 秒循環浮現收回
      aw.teacupGroup.rotation.y = elapsed * 0.22;
      const headCycle = elapsed % 8;
      aw.teacupHead.visible = headCycle < 3;
      aw.teacupHead.position.y = headCycle < 3 ? 0.6 + Math.sin((headCycle / 3) * Math.PI) * 0.5 : 0.6;
      // 碰碰車自主繞場（依 dt 積分，避免幀率差異造成速度漂移）
      aw.bumperRigs.forEach((rig) => {
        rig.angle += rig.speed * dt;
        rig.g.position.x = Math.cos(rig.angle) * rig.radius;
        rig.g.position.z = Math.sin(rig.angle) * rig.radius;
        rig.g.rotation.y = -rig.angle + Math.PI / 2;
      });
      // 嬰兒房玩偶頭部微轉
      aw.nurseryDolls.forEach((d, i) => {
        d.rotation.y = Math.sin(elapsed * 0.8 + i) * 0.18;
      });
      // 燈串局部閃爍（每顆獨立材質）
      aw.stringBulbs.forEach((b, i) => {
        const mat = b.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.35 + (Math.sin(elapsed * 3.0 + i * 1.3) > 0 ? 0.55 : 0.1);
      });
      // 地面薄霧緩慢漂移與呼吸
      aw.fogSprites.forEach((f) => {
        f.position.x += Math.sin(elapsed * 0.2 + (f.userData.phase as number)) * 0.004;
        const fm = f.material as THREE.MeshBasicMaterial;
        fm.opacity = 0.12 + Math.sin(elapsed * 0.5 + (f.userData.phase as number)) * 0.05;
      });
      // 燈光脈動保留；馬戲團聚光呼吸（AMU-10 午夜門閂）
      const midnightOpen = isMidnightActive(state);
      aw.circusGate.visible = !midnightOpen;
      aw.accentLight.intensity = 12 + Math.sin(elapsed * 2.6) * 3.0;
      aw.mirrorLight.intensity = 7 + Math.abs(Math.sin(elapsed * 5.4)) * 2.0;
      aw.circusSpot.intensity = midnightOpen ? 14 + Math.sin(elapsed * 1.7) * 4 : 0.6;

      // AMU 程序化音效：船底敲擊漸快 / 嬰兒房同步啼哭 / 馬戲團合唱（僅午夜開放）
      if (this.onSoundTrigger) {
        this.knockTimer -= dt;
        if (this.knockTimer <= 0) {
          this.onSoundTrigger('boat_knock');
          this.knockStreak += 1;
          this.knockTimer = Math.max(0.55, 1.6 - this.knockStreak * 0.09);
        }
        this.cryTimer -= dt;
        if (this.cryTimer <= 0) {
          this.onSoundTrigger('baby_cries');
          this.cryTimer = 11;
        }
        if (midnightOpen) {
          this.chorusTimer -= dt;
          if (this.chorusTimer <= 0) {
            this.onSoundTrigger('circus_chorus');
            this.chorusTimer = 9;
          }
        } else {
          this.chorusTimer = 4;
        }
      }
    } else {
      // 離開遊樂園時重置敲擊節奏累進與間隔計時，避免再次進入時立即觸發啼哭/合唱
      this.knockStreak = 0;
      this.knockTimer = 1.6;
      this.cryTimer = 10;
      this.chorusTimer = 4;
    }

    // 1. Animate expansion wing dynamic prop pulse lights (+ v11.0 Custom Scenario Mood Tint)
    const activeScenario = getActiveCustomScenario(state);
    const moodHex = activeScenario ? SCENARIO_MOOD_META[activeScenario.colorMood].hex : null;
    (['morgue', 'manor', 'lab', 'cinema', 'subway', 'cruise', 'observatory'] as const).forEach((theme) => {
      const run = state.expansionRuns?.[theme];
      const light = this.beaconLights[theme];
      if (!run || !run.props) {
        light.intensity = 0;
        return;
      }
      if (moodHex !== null) {
        light.color.setHex(moodHex);
      }
      const p = run.props;
      if (theme === 'morgue') {
        const strobe = p.secondaryPulse > 0.1 ? (Math.sin(elapsed * 28) > 0 ? 1 : 0.2) : 0.6;
        light.intensity = (p.primaryPulse * 2.4 + p.finalePulse * 1.8) * strobe;
      } else if (theme === 'manor') {
        const flicker = 0.75 + Math.sin(elapsed * 11) * 0.25;
        light.intensity = (p.primaryPulse * 2.0 + p.secondaryPulse * 1.6 + p.finalePulse * 2.2) * flicker;
      } else if (theme === 'cinema') {
        const pulse = 0.6 + Math.abs(Math.sin(elapsed * 6)) * 0.6;
        light.intensity = (p.primaryPulse * 2.6 + p.finalePulse * 2.4) * pulse;
      } else if (theme === 'subway') {
        const pulse = 0.5 + Math.abs(Math.sin(elapsed * 12)) * 0.8;
        light.intensity = (p.primaryPulse * 2.8 + p.secondaryPulse * 2.2 + p.finalePulse * 2.5) * pulse;
      } else if (theme === 'cruise') {
        const wave = 0.6 + Math.abs(Math.sin(elapsed * 5.5)) * 0.9;
        light.intensity = (p.primaryPulse * 3.0 + p.secondaryPulse * 2.4 + p.finalePulse * 2.8) * wave;
      } else if (theme === 'observatory') {
        const cosmic = 0.65 + Math.abs(Math.sin(elapsed * 7.2)) * 0.95;
        light.intensity = (p.primaryPulse * 3.2 + p.secondaryPulse * 2.5 + p.finalePulse * 3.0) * cosmic;
      } else {
        const siren = Math.abs(Math.sin(elapsed * 9));
        light.intensity = (p.primaryPulse * 2.8 + p.secondaryPulse * 2.4 + p.finalePulse * 2.0) * siren;
      }
    });

    // 2. #03 Sync real Staff AI silhouettes & status dot colors
    const activeStaff = (state.staff ?? []).filter(
      (s) => !s.resting && s.assignedVenue === activeVenue,
    );
    this.activeStaffIds.clear();
    for (const s of activeStaff) this.activeStaffIds.add(s.id);
    for (const [id, mesh] of this.actorMeshes.entries()) {
      if (!this.activeStaffIds.has(id)) {
        disposeObjectTree(mesh);
        this.rootGroup.remove(mesh);
        this.actorMeshes.delete(id);
      }
    }

    const anchors = FALLBACK_ANCHORS[activeVenue] ?? FALLBACK_ANCHORS.hospital;

    activeStaff.forEach((member, idx) => {
      let mesh = this.actorMeshes.get(member.id);
      if (!mesh) {
        mesh = this.createActorSilhouette(member.role);
        this.rootGroup.add(mesh);
        this.actorMeshes.set(member.id, mesh);
      }
      const [fx, fz] = anchors[idx % anchors.length];
      const tx = typeof member.x === 'number' && Number.isFinite(member.x) ? member.x : fx;
      const tz = typeof member.z === 'number' && Number.isFinite(member.z) ? member.z : fz;
      const lungeY = member.aiState === 'striking' ? Math.abs(Math.sin(finiteElapsed * 16)) * 0.22 : 0;
      mesh.position.set(tx, lungeY, tz);

      const dot = mesh.getObjectByName('status_dot') as THREE.Mesh | undefined;
      if (dot && dot.material instanceof THREE.MeshBasicMaterial) {
        const hex =
          member.aiState === 'striking'
            ? 0xef4444
            : member.aiState === 'repairing'
              ? 0x38bdf8
              : member.aiState === 'ambushing'
                ? 0x34d399
                : 0xf59e0b;
        dot.material.color.setHex(hex);
      }
    });

    // 2.5 v13.0 Sync 3D Escort Staff Guide when usherEscortLevel >= 1 and guests are in corridor approach
    const activeVenueGuests =
      activeVenue === 'hospital'
        ? state.guests.filter((g) => !g.exited)
        : (state.expansionRuns?.[activeVenue]?.guests.filter((g) => !g.exited) ?? []);
    const approachGuest = activeVenueGuests.find(
      (g) => g.waypointIndex >= 2 && g.z >= 10.5 && g.z <= 23.8,
    );
    // v14.0 Brighten 3-wing runner strips when Lv.2+ starlight wayfinding is active
    const runnerBoost = (state.usherEscortLevel ?? 0) >= 2 ? 0.95 + Math.sin(elapsed * 4) * 0.25 : 0.45;
    for (const mat of this.wingRunnerMats) {
      mat.emissiveIntensity = runnerBoost;
    }
    const vipLevel = state.multiplexVipPassLevel ?? 0;
    const sprintOn = (state.escortSprintTimer ?? 0) > 0;
    this.departureLedMat.emissiveIntensity = sprintOn
      ? 1.5 + Math.sin(elapsed * 10) * 0.4
      : vipLevel > 0
        ? 1.0 + Math.sin(elapsed * 3.5) * 0.2
        : 0.55;

    if ((state.usherEscortLevel ?? 0) >= 1 && approachGuest) {
      const wing = getWingForVenue(activeVenue);
      this.escortGuideMesh.visible = true;
      const sprinting = (state.escortSprintTimer ?? 0) > 0;
      const targetX = approachGuest.x * 0.65 + wing.doorX * 0.35;
      const targetZ = Math.max(10.5, approachGuest.z - 1.1);
      this.escortGuideMesh.position.set(targetX, Math.abs(Math.sin(elapsed * (sprinting ? 15 : 8))) * (sprinting ? 0.09 : 0.05), targetZ);
      this.escortGuideMesh.rotation.y = Math.PI;
    } else {
      this.escortGuideMesh.visible = false;
    }

    // 2.8 v16.3 Animate 8 expansion venue articulated 3D hero props
    this.heroPropsV163.update(finiteElapsed);
    // 2.9 v16.6 Animate Living Stage props, street headlights/puddles & 3D Rift Boss
    this.livingStageV166.update(finiteElapsed, state);
    this.grandConcourseV167.update(finiteElapsed, state);
    this.nocturneArcadeV168.update(finiteElapsed, state);
    this.grandAtelierV169.update(finiteElapsed, state);

    // 3. #05 Sync 3D smoking incident markers in active venue
    const activeIncidents = (state.activeIncidents ?? []).filter((i) => i.venueTheme === activeVenue);
    this.activeIncidentIds.clear();
    for (const i of activeIncidents) this.activeIncidentIds.add(i.id);
    for (const [id, mesh] of this.incidentMeshes.entries()) {
      if (!this.activeIncidentIds.has(id)) {
        disposeObjectTree(mesh);
        this.rootGroup.remove(mesh);
        this.incidentMeshes.delete(id);
      }
    }
    for (const inc of activeIncidents) {
      let m = this.incidentMeshes.get(inc.id);
      if (!m) {
        m = this.createIncidentMarker();
        this.rootGroup.add(m);
        this.incidentMeshes.set(inc.id, m);
      }
      const ix = typeof inc.x === 'number' && Number.isFinite(inc.x) ? inc.x : 0;
      const iz = typeof inc.z === 'number' && Number.isFinite(inc.z) ? inc.z : 0;
      m.position.set(ix, Math.sin(finiteElapsed * 6) * 0.12, iz);
      m.rotation.y = finiteElapsed * 2.4;
    }
  }

  public dispose(): void {
    this.heroPropsV163.dispose();
    this.grandPropsV164.dispose();
    this.livingCathedralV165.dispose();
    this.livingStageV166.dispose();
    this.grandConcourseV167.dispose();
    this.nocturneArcadeV168.dispose();
    this.grandAtelierV169.dispose();
    disposeSceneRoot(this.rootGroup, this.scene);
    disposeSceneRoot(this.cinemaWing.root, this.scene);
    disposeSceneRoot(this.subwayWing.root, this.scene);
    disposeSceneRoot(this.cruiseWing.root, this.scene);
    disposeSceneRoot(this.observatoryWing.root, this.scene);
    disposeSceneRoot(this.amusementWing.root, this.scene);
    this.actorMeshes.clear();
    this.incidentMeshes.clear();
  }
}
