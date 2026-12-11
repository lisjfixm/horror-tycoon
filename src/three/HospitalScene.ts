import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  getVenueOverviewPreset,
  RETURN_PORTAL_IDLE_HEX,
  THEME_PORTAL_COLORS,
} from '../game/catalog';
import { computeVenueMetrics } from '../game/simulation';
import {
  computeCutawaySides,
  STATIC_WALLS,
  WALL_THICK,
  type CutawaySide,
  type CutawayState,
} from '../game/walls';
import type {
  AppMode,
  CameraPresetId,
  GameState,
  GuestScreenProjection,
  VenueThemeId,
} from '../game/types';
import {
  buildApothecaryCabinet,
  buildApothecaryScale,
  buildArchiveBinderShelf,
  buildArchiveDeskWithRecorder,
  buildArchiveStrobeRig,
  buildAutomaticSlidingDoor,
  buildBedsideCabinet,
  buildBenchClutter,
  buildBunchedLinenPile,
  buildCatenaryCable,
  buildClothScrapBundle,
  buildClueStand,
  buildCorridorSpecimenShelf,
  buildCryoCanisterRack,
  buildFilingCabinet,
  buildFogEmitterUnit,
  buildFoldedSignboardCorner,
  buildGuestActor,
  buildHospitalBed,
  buildHubPendantLamp,
  buildIcuMonitor,
  buildIcuStrobeRig,
  buildIvStand,
  buildLinenCart,
  buildMechanicalPopupRig,
  buildMedicalSupplyStack,
  buildMedicineFridge,
  buildMedicineShelf,
  buildNurseCallPanel,
  buildOxygenTank,
  buildPaSpeaker,
  buildPharmacistStool,
  buildPharmacyCounter,
  buildPharmacyLightbox,
  buildPharmacyTrolley,
  buildReceptionDesk,
  buildSecretWallDoor,
  buildSlipperPair,
  buildSpatialFoldPortal,
  buildTeleportPortal,
  buildUltimateBreakerRig,
  buildVipCharterSetup,
  buildWaitingBench,
  buildWallChartRack,
  buildWallMedicineCabinet,
  buildWheelchair,
  buildWheelchairTrackRig,
  createSharedMaterials,
  createSpatialSeamMaterial,
  type AutoSlidingDoorRig,
  type GuestRig,
  type SecretWallDoorRig,
  type SharedMaterials,
  type TeleportPortalRig,
} from './props';
import { buildExpansionWings, type ExpansionWingsRig } from './expansionWings';
import { computeStreetQueueCount } from '../game/simulation';
import { getAnomalyEntry } from '../game/v16_2Systems';
import { SCENARIO_MOOD_META, getActiveCustomScenario } from '../game/v11Systems';
import { INTERACTIVE_PROP_HOTSPOTS } from '../game/catalog';
import { CityStreetFrontage } from './cityStreetFrontage';
import { ExpansionAndStaffAnimator } from './expansionAnimator';
import { disposeObjectTree, disposeMaterialTexturesOnce, disposeInstancedAttributes, sharedMaterialSet } from './disposeUtils';
import type { ScareStingKind } from '../game/audio';
import {
  createHospitalTextures,
  drawEcgMonitorFrame,
  type HospitalTextureSet,
} from './textures';

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();
const _color = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface HospitalSceneCallbacks {
  onStrikeRiftBoss?: () => void;
  getState: () => GameState;
  getMode: () => AppMode;
  onTickSimulation: (dt: number) => void;
  onProjectionsUpdate: (projections: GuestScreenProjection[]) => void;
  onClickPropHotspot?: (venueTheme: VenueThemeId, propId: string) => void;
  onCaptureAnomaly?: (anomalyId: string) => void;
  onSelectGuest?: (guestId: string | null) => void;
  onSoundTrigger?: (kind: ScareStingKind) => void;
}

export class HospitalSceneController {
  private container: HTMLElement;
  private callbacks: HospitalSceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private textures: HospitalTextureSet;
  private mats: SharedMaterials;

  // Dynamic lights (<= 1 shadow caster + 6 unshadowed point lights)
  private keyLight!: THREE.DirectionalLight;
  private hubWarmLight!: THREE.PointLight;
  private corridorLight!: THREE.PointLight;
  private icuLight!: THREE.PointLight;
  private lobbyWarmLight!: THREE.PointLight;
  private archiveWarmLight!: THREE.PointLight;
  private archiveFlashLight!: THREE.PointLight;

  // Animated spatial-folding seam shaders & live beacon/guide materials
  private spatialSeamMats: THREE.ShaderMaterial[] = [];
  private labBeaconMat: THREE.MeshStandardMaterial | null = null;
  private pharmacyGuideMat: THREE.MeshStandardMaterial | null = null;
  private icuScreenMat: THREE.MeshStandardMaterial | null = null;
  private portalRigs: TeleportPortalRig[] = [];
  private envRenderTarget: THREE.WebGLRenderTarget | null = null;

  // Animated world props
  private wheelchair!: THREE.Group;
  private pharmacyVial!: THREE.Mesh;
  private pharmacyDrawer!: THREE.Mesh;
  private pharmacyAutoDoor!: AutoSlidingDoorRig;
  private archiveAutoDoor!: AutoSlidingDoorRig;
  private exitWallDoor!: SecretWallDoorRig;
  private exitPortal!: TeleportPortalRig;
  private hubReturnPortal!: TeleportPortalRig;
  private returnPortalColorCur = new THREE.Color(RETURN_PORTAL_IDLE_HEX);
  private returnPortalColorTarget = new THREE.Color(RETURN_PORTAL_IDLE_HEX);
  private linenPopupRig!: THREE.Group;
  private linenBarricade!: THREE.Group;
  private hiddenSecretDoor!: SecretWallDoorRig;
  private hiddenRoomGroup!: THREE.Group;
  private hiddenAnnexCutawayWalls: Record<CutawaySide, THREE.Group> = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    east: new THREE.Group(),
    west: new THREE.Group(),
  };
  private hiddenSignMesh!: THREE.Mesh;
  private souvenirBooth!: THREE.Group;
  private reelLeft!: THREE.Mesh;
  private reelRight!: THREE.Mesh;
  private archiveShadowFigure!: THREE.Group;
  private hubPortalRigs: Partial<
    Record<
      VenueThemeId,
      { sealGroup: THREE.Group; standbyGroup: THREE.Group; openGroup: THREE.Group }
    >
  > = {};
  private hubDoorBackings: Partial<Record<VenueThemeId, THREE.Group>> = {};
  private hospitalWorldGroup = new THREE.Group();
  private expansionWingsRig!: ExpansionWingsRig;
  private expansionAnimator?: ExpansionAndStaffAnimator;
  private cityStreetFrontage?: CityStreetFrontage;
  private hotspotGroup = new THREE.Group();
  private hotspotMeshes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = { x: 0, y: 0, t: 0 };

  // Dynamic camera-facing perimeter wall cutaway groups (separate Hub vs Hospital so hidden Hospital walls never leak)
  private hubCutawayWalls: Record<CutawaySide, THREE.Group> = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    east: new THREE.Group(),
    west: new THREE.Group(),
  };
  private hubCutawayDecor: Record<CutawaySide, THREE.Group> = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    east: new THREE.Group(),
    west: new THREE.Group(),
  };
  private hospitalCutawayWalls: Record<CutawaySide, THREE.Group> = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    east: new THREE.Group(),
    west: new THREE.Group(),
  };
  private hospitalCutawayDecor: Record<CutawaySide, THREE.Group> = {
    north: new THREE.Group(),
    south: new THREE.Group(),
    east: new THREE.Group(),
    west: new THREE.Group(),
  };
  private cutawayState: CutawayState = { north: false, south: true, east: false, west: false };
  private cutawayScale: Record<CutawaySide, number> = { north: 1, south: 0, east: 1, west: 1 };

  // Real physical 3D hardware groups keyed by upgrade ID
  private upgradeGroups = new Map<string, THREE.Group>();
  private paSpeakerLedMats: THREE.MeshStandardMaterial[] = [];
  private icuStrobeMat: THREE.MeshStandardMaterial | null = null;
  private archiveStrobeBulbMats: THREE.MeshStandardMaterial[] = [];
  private ultimateArcMat: THREE.MeshStandardMaterial | null = null;

  // Ground-level drifting white fog plumes (tier 0 = Hub Morgue frost; tier 1 = atmo_fog_1; tier 2 = atmo_fog_2+)
  private fogSprites: {
    mesh: THREE.Mesh | THREE.Sprite;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
    tier: 0 | 1 | 2;
    isSprite?: boolean;
  }[] = [];
  private fogGeo: THREE.PlaneGeometry | null = null;
  private pendingSyncs: (WebGLSync | null)[] = [];

  // Guest 3D actor pool keyed by guest.id
  private guestRigs = new Map<string, GuestRig>();
  // v16.2 3D Atmospheric Dust Motes, Shockwave Rings, Phantom Anomaly Orbs & Guest Selection Halo
  private dustPoints: THREE.Points | null = null;
  private shockwaveRings: { mesh: THREE.Mesh; age: number; maxAge: number }[] = [];
  private shockwaveGeo: THREE.RingGeometry | null = null;
  private anomalyGroup = new THREE.Group();
  private anomalyMeshes = new Map<string, THREE.Group>();
  private selectedGuestRing: THREE.Mesh | null = null;
  private emergencyRedLight: THREE.PointLight | null = null;
  private hoverHighlightRing: THREE.Mesh | null = null;
  private followGuestId: string | null = null;

  // Camera transition state
  private desiredCamPos = new THREE.Vector3(1.6, 33.2, 39.2);
  private desiredCamTarget = new THREE.Vector3(1.8, 0.4, 9.6);
  private transitioningCam = false;
  private currentPreset: CameraPresetId = 'overview';

  // Keyboard panning
  private keysHeld = new Set<string>();

  // Loop & timing
  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private elapsed = 0;
  private ecgAccum = 0;
  private projAccum = 0;

  // Bound event listeners
  private resizeObserver: ResizeObserver;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onBlurBound: () => void;
  private onPointerDownBound!: (e: PointerEvent) => void;
  private onPointerUpBound!: (e: PointerEvent) => void;
  private onControlsStartBound!: () => void;
  private onContextLostBound!: (e: Event) => void;

  constructor(container: HTMLElement, callbacks: HospitalSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // Scene + Horizon-matched FogExp2
    this.scene = new THREE.Scene();
    const bgHex = 0x090f0e;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.0082);

    // Mandatory Studio PBR RoomEnvironment (same on all devices)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = envRT.texture;
    this.envRenderTarget = envRT;
    pmrem.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 260);
    this.camera.position.set(16, 22, 34);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.9;
    this.controls.panSpeed = 0.9;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.maxPolarAngle = Math.PI * 0.44;
    this.controls.minPolarAngle = 0.22;
    this.controls.minDistance = 5.5;
    this.controls.maxDistance = 105;
    this.controls.target.set(-1.0, 0.5, 10.6);
    this.onControlsStartBound = () => {
      // Cancel scripted camera transition immediately when user interacts
      this.transitioningCam = false;
    };
    this.controls.addEventListener('start', this.onControlsStartBound);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createHospitalTextures(maxAniso);
    this.mats = createSharedMaterials(this.textures.contactShadowMap);

    // 壓暗 RoomEnvironment 工作室高光：本控制器自有池內金屬/玻璃反射強度對齊其他翻新 wing，
    // 避免不鏽鋼與鉻件在暗色醫院場景裡出現過亮中性反光；木/布/紙張等低金屬件維持預設。
    this.mats.rustMetal.envMapIntensity = 0.45;
    this.mats.chromeMetal.envMapIntensity = 0.55;
    this.mats.darkSteel.envMapIntensity = 0.5;
    this.mats.oxygenGreen.envMapIntensity = 0.5;
    this.mats.amberGlass.envMapIntensity = 0.45;
    this.mats.clearGlass.envMapIntensity = 0.4;

    this.scene.add(this.hospitalWorldGroup);
    this.setupLighting();
    this.buildArchitectureAndRooms();
    this.buildUpgradeVisuals();
    this.buildInstancedClutter();
    this.buildFogParticles();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // ResizeObserver
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Window keyboard controls (WASD / Arrows for management camera pan)
    this.onKeyDownBound = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keysHeld.add(k);
        this.transitioningCam = false;
      }
    };
    this.onKeyUpBound = (e: KeyboardEvent) => {
      this.keysHeld.delete(e.key.toLowerCase());
    };
    this.onBlurBound = () => {
      this.keysHeld.clear();
    };
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);

    // WebGL context loss guard
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound);

    this.lastTimestamp = performance.now();
    this.tick();
  }

  private setupLighting(): void {
    // Cool sky/ground hemisphere fill for hospital atmosphere
    const hemi = new THREE.HemisphereLight(0x88b3a6, 0x1b2421, 0.82);
    this.scene.add(hemi);

    // Primary directional key light (slight warm/moonlit contrast, single shadow caster)
    this.keyLight = new THREE.DirectionalLight(0xd9f2e6, 1.35);
    this.keyLight.position.set(14, 28, 22);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    const d = 28;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 75;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Central Hub Lobby vintage pendant warm light
    this.hubWarmLight = new THREE.PointLight(0xffcb82, 16, 22, 1.45);
    this.hubWarmLight.position.set(-3.2, 3.1, 20.6);
    this.scene.add(this.hubWarmLight);

    // Cold green corridor fluorescent point light (mounted inside Hospital world)
    this.corridorLight = new THREE.PointLight(0x7be8be, 14, 18, 1.6);
    this.corridorLight.position.set(0.5, 3.2, 3.8);
    this.hospitalWorldGroup.add(this.corridorLight);

    // ICU sterile cyan-green point light
    this.icuLight = new THREE.PointLight(0x63d9c8, 10, 12, 1.7);
    this.icuLight.position.set(5.0, 2.9, -2.0);
    this.hospitalWorldGroup.add(this.icuLight);

    // Transition Corridor & Hospital Entry cold-green / warm seam glow
    this.lobbyWarmLight = new THREE.PointLight(0x8de8c6, 13, 16, 1.5);
    this.lobbyWarmLight.position.set(-6.4, 2.7, 13.0);
    this.hospitalWorldGroup.add(this.lobbyWarmLight);

    // Warm yellow Archive banker's lamp (signature focal warmth at finale)
    this.archiveWarmLight = new THREE.PointLight(0xffb94d, 15, 13, 1.5);
    this.archiveWarmLight.position.set(11.4, 2.2, -2.0);
    this.hospitalWorldGroup.add(this.archiveWarmLight);

    // Archive finale cold-white flash light (off by default, spikes on twist beat)
    this.archiveFlashLight = new THREE.PointLight(0xd9f5ff, 0, 16, 1.4);
    this.archiveFlashLight.position.set(11.0, 3.0, -3.5);
    this.hospitalWorldGroup.add(this.archiveFlashLight);
  }

  private buildArchitectureAndRooms(): void {
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.wallMap,
      bumpMap: this.textures.wallBump,
      bumpScale: 0.04,
      roughness: 0.85,
      metalness: 0.04,
    });
    const tileFloorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.tileMap,
      bumpMap: this.textures.tileBump,
      bumpScale: 0.025,
      roughnessMap: this.textures.tileRoughness,
      roughness: 0.72,
      metalness: 0.08,
    });
    const cementFloorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.cementMap,
      bumpMap: this.textures.cementBump,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0.04,
    });
    const hubFloorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.hubFloorMap,
      bumpMap: this.textures.cementBump,
      bumpScale: 0.03,
      roughness: 0.82,
      metalness: 0.06,
    });
    const hubWallMat = new THREE.MeshStandardMaterial({
      color: 0x3b4340,
      map: this.textures.wallMap,
      bumpMap: this.textures.wallBump,
      bumpScale: 0.035,
      roughness: 0.88,
      metalness: 0.06,
    });
    const darkGroundMat = new THREE.MeshStandardMaterial({
      color: 0x0c1311,
      roughness: 0.96,
      metalness: 0.0,
    });

    // Extended surrounding night-courtyard ground plane (no floating void!)
    const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), darkGroundMat);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.set(0, -0.18, 7);
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    // Concrete foundation slab covering Hospital Wing
    const foundationMat = new THREE.MeshStandardMaterial({ color: 0x1e2624, roughness: 0.92 });
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.22, 15.2), foundationMat);
    foundation.position.set(1.0, -0.11, 1.0);
    foundation.receiveShadow = true;
    this.hospitalWorldGroup.add(foundation);

    // Concrete foundation slab for Spatial-Folding Central Hub Lobby (X: -13.5..6.5, Z: 17..25)
    const hubFoundation = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.22, 9.0), foundationMat);
    hubFoundation.position.set(-3.5, -0.11, 21.0);
    hubFoundation.receiveShadow = true;
    this.scene.add(hubFoundation);

    // Concrete foundation slab for Bent Sightline-Blocking Hospital Approach Corridor (X: -10.4..-3.6, Z: 8..17)
    const corridorFoundation = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 9.4), foundationMat);
    corridorFoundation.position.set(-7.0, -0.11, 12.5);
    corridorFoundation.receiveShadow = true;
    this.hospitalWorldGroup.add(corridorFoundation);

    // Concrete foundation slab for Bent Sightline-Blocking U-Bend Exit Corridor (X: 14.0..18.8, Z: -5.6..2.0)
    const exitCorridorFoundation = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 8.6), foundationMat);
    exitCorridorFoundation.position.set(16.6, -0.11, -1.8);
    exitCorridorFoundation.receiveShadow = true;
    this.hospitalWorldGroup.add(exitCorridorFoundation);

    // === Room Floors (offset slightly on Y >= 0.02 to prevent Z-fighting) ===
    // 0. Central Hub Lobby Floor (X: -13.5..6.5, Z: 17..25)
    const hubFloor = new THREE.Mesh(new THREE.PlaneGeometry(20, 8), hubFloorMat);
    hubFloor.rotation.x = -Math.PI / 2;
    hubFloor.position.set(-3.5, 0.006, 21.0);
    hubFloor.receiveShadow = true;
    this.scene.add(hubFloor);

    // 0b. Bent Hospital Approach Corridor Floors (C-bend around sightline baffle X -10.3..-6.4, Z 12.2..13.8)
    const approachFloorSouth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), hubFloorMat);
    approachFloorSouth.rotation.x = -Math.PI / 2;
    approachFloorSouth.position.set(-9.0, 0.007, 15.4);
    approachFloorSouth.receiveShadow = true;
    this.hospitalWorldGroup.add(approachFloorSouth);

    const approachFloorEastTurn = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.4), tileFloorMat);
    approachFloorEastTurn.rotation.x = -Math.PI / 2;
    approachFloorEastTurn.position.set(-5.75, 0.008, 15.0);
    approachFloorEastTurn.receiveShadow = true;
    this.hospitalWorldGroup.add(approachFloorEastTurn);

    const approachFloorMid = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.0), tileFloorMat);
    approachFloorMid.rotation.x = -Math.PI / 2;
    approachFloorMid.position.set(-5.1, 0.008, 11.8);
    approachFloorMid.receiveShadow = true;
    this.hospitalWorldGroup.add(approachFloorMid);

    const approachFloorWestTurn = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.4), tileFloorMat);
    approachFloorWestTurn.rotation.x = -Math.PI / 2;
    approachFloorWestTurn.position.set(-8.35, 0.008, 11.0);
    approachFloorWestTurn.receiveShadow = true;
    this.hospitalWorldGroup.add(approachFloorWestTurn);

    const approachFloorNorth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), tileFloorMat);
    approachFloorNorth.rotation.x = -Math.PI / 2;
    approachFloorNorth.position.set(-9.0, 0.008, 8.9);
    approachFloorNorth.receiveShadow = true;
    this.hospitalWorldGroup.add(approachFloorNorth);

    // Main tiled zone: Hospital Triage Lobby + Corridor + Ward + ICU + Pharmacy (X: -12..8, Z: -6..8)
    const mainTileFloor = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), tileFloorMat);
    mainTileFloor.rotation.x = -Math.PI / 2;
    mainTileFloor.position.set(-2, 0.005, 1);
    mainTileFloor.receiveShadow = true;
    this.hospitalWorldGroup.add(mainTileFloor);

    // Cement zone: Linen Room + Archive Room (X: 8..14, Z: -6..8)
    const eastCementFloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 14), cementFloorMat);
    eastCementFloor.rotation.x = -Math.PI / 2;
    eastCementFloor.position.set(11, 0.008, 1);
    eastCementFloor.receiveShadow = true;
    this.hospitalWorldGroup.add(eastCementFloor);

    // Hidden Specimen Room annex shell (slab + floor + cutaway outer walls live inside hiddenRoomGroup so no empty gray box appears while locked!)
    this.hiddenRoomGroup = new THREE.Group();
    const hiddenSlab = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 4.4), foundationMat);
    hiddenSlab.position.set(-9.0, -0.11, -8.0);
    hiddenSlab.receiveShadow = true;
    this.hiddenRoomGroup.add(hiddenSlab);

    const hiddenFloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), cementFloorMat);
    hiddenFloor.rotation.x = -Math.PI / 2;
    hiddenFloor.position.set(-9, 0.008, -8);
    hiddenFloor.receiveShadow = true;
    this.hiddenRoomGroup.add(hiddenFloor);
    for (const s of ['north', 'south', 'east', 'west'] as CutawaySide[]) {
      this.hiddenRoomGroup.add(this.hiddenAnnexCutawayWalls[s]);
    }

    // Bent U-Bend Exit Corridor floors (X: 14.0..18.8, Z: -5.6..2.0)
    const exitFloorNorth = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), cementFloorMat);
    exitFloorNorth.rotation.x = -Math.PI / 2;
    exitFloorNorth.position.set(16.4, 0.008, -4.1);
    exitFloorNorth.receiveShadow = true;
    this.hospitalWorldGroup.add(exitFloorNorth);

    const exitFloorSouth = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.6), tileFloorMat);
    exitFloorSouth.rotation.x = -Math.PI / 2;
    exitFloorSouth.position.set(16.4, 0.008, -0.3);
    exitFloorSouth.receiveShadow = true;
    this.hospitalWorldGroup.add(exitFloorSouth);

    // Mount dynamic camera-facing perimeter cutaway groups (Hub permanently on scene; Hospital inside hospitalWorldGroup)
    const sides: CutawaySide[] = ['north', 'south', 'east', 'west'];
    for (const s of sides) {
      this.scene.add(this.hubCutawayWalls[s]);
      this.scene.add(this.hubCutawayDecor[s]);
      this.hospitalWorldGroup.add(this.hospitalCutawayWalls[s]);
      this.hospitalWorldGroup.add(this.hospitalCutawayDecor[s]);
    }
    // Start with South perimeter walls hidden (default camera views from South)
    for (const grp of [this.hubCutawayWalls.south, this.hospitalCutawayWalls.south]) {
      grp.scale.y = 0.001;
      grp.visible = false;
    }
    this.hubCutawayDecor.south.visible = false;
    this.hospitalCutawayDecor.south.visible = false;

    // Helper for solid cutaway walls (grounded at y = 0) with crisp dark cutaway top-cap
    const wallCapMat = new THREE.MeshStandardMaterial({
      color: 0x161f1c,
      roughness: 0.9,
      metalness: 0.08,
    });
    const addWall = (
      x: number,
      z: number,
      w: number,
      d: number,
      h = 2.65,
      style: 'hub' | 'hospital' = 'hospital',
      cutawaySide?: CutawaySide,
    ) => {
      const mat = style === 'hub' ? hubWallMat : wallMat;
      const parent: THREE.Object3D =
        style === 'hub'
          ? cutawaySide
            ? this.hubCutawayWalls[cutawaySide]
            : this.scene
          : cutawaySide
            ? this.hospitalCutawayWalls[cutawaySide]
            : this.hospitalWorldGroup;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.05, d + 0.01), wallCapMat);
      cap.position.set(x, h + 0.025, z);
      parent.add(cap);
    };

    // Build every architectural wall from STATIC_WALLS (Hub vs Hospital cleanly segregated).
    // Skip static hub_door2/3/4_back — replaced below by 4 dynamic hubDoorBackings so ONLY the active venue's door opens!
    // Route hidden_north/west/east into hiddenAnnexCutawayWalls so locked Specimen Room never renders as an empty bare box behind Pharmacy!
    const dynamicBackingIds = new Set(['hub_door2_back', 'hub_door3_back', 'hub_door4_back']);
    const hiddenWallIds = new Set(['hidden_north', 'hidden_west', 'hidden_east']);
    for (const wall of STATIC_WALLS) {
      if (dynamicBackingIds.has(wall.id)) continue;
      if (hiddenWallIds.has(wall.id)) {
        const parent = wall.cutawaySide ? this.hiddenAnnexCutawayWalls[wall.cutawaySide] : this.hiddenRoomGroup;
        const m = new THREE.Mesh(new THREE.BoxGeometry(wall.w, wall.h, wall.d), wallMat);
        m.position.set(wall.x, wall.h / 2, wall.z);
        m.castShadow = true;
        m.receiveShadow = true;
        parent.add(m);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(wall.w + 0.01, 0.05, wall.d + 0.01), wallCapMat);
        cap.position.set(wall.x, wall.h + 0.025, wall.z);
        parent.add(cap);
        continue;
      }
      addWall(
        wall.x,
        wall.z,
        wall.w,
        wall.d,
        wall.h,
        wall.style === 'hub' ? 'hub' : 'hospital',
        wall.cutawaySide,
      );
    }

    // 4 dynamic solid Hub North Wall door backings + overhead lintels (ONLY the currently active venue's door is open!)
    const hubDoorCoords: Array<[VenueThemeId, number]> = [
      ['hospital', -9.0],
      ['manor', -4.4],
      ['lab', 0.1],
      ['morgue', 4.5],
    ];
    for (const [themeId, dx] of hubDoorCoords) {
      // Overhead header lintel above each doorway
      const header = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, WALL_THICK), hubWallMat);
      header.position.set(dx, 2.875, 17.0);
      this.scene.add(header);
      const headerCap = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.05, WALL_THICK + 0.01), wallCapMat);
      headerCap.position.set(dx, 3.225, 17.0);
      this.scene.add(headerCap);

      // Solid backing panel behind inactive/locked Hub North Portal Doors
      const backGrp = new THREE.Group();
      const backMesh = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 0.16), hubWallMat);
      backMesh.position.set(dx, 1.6, 16.82);
      backMesh.receiveShadow = true;
      backGrp.add(backMesh);
      const backCap = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.05, 0.17), wallCapMat);
      backCap.position.set(dx, 3.225, 16.82);
      backGrp.add(backCap);
      backGrp.visible = themeId !== 'hospital';
      this.scene.add(backGrp);
      this.hubDoorBackings[themeId] = backGrp;
    }

    // Hub South Front Entrance lintel overhead (also cuts away with South perimeter wall)
    const hubSouthLintel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.72, WALL_THICK), hubWallMat);
    hubSouthLintel.position.set(-3.2, 2.84, 25.0);
    this.hubCutawayWalls.south.add(hubSouthLintel);
    const hubSouthLintelCap = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.05, WALL_THICK + 0.01), wallCapMat);
    hubSouthLintelCap.position.set(-3.2, 3.225, 25.0);
    this.hubCutawayWalls.south.add(hubSouthLintelCap);

    // ICU steel-mullioned glass observation window framed solidly between sill (y=0..0.72) and overhead lintel (y=2.15..2.65)
    const icuGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.43, 0.06), this.mats.clearGlass);
    icuGlass.position.set(5.6, 1.435, 2.0);
    icuGlass.renderOrder = 3;
    this.hospitalWorldGroup.add(icuGlass);

    // Steel perimeter casing + vertical/horizontal mullions on ICU observation window
    const icuMullionVGeo = new THREE.BoxGeometry(0.06, 1.45, 0.14);
    for (const mx of [4.53, 5.24, 5.96, 6.67]) {
      const mV = new THREE.Mesh(icuMullionVGeo, this.mats.darkSteel);
      mV.position.set(mx, 1.435, 2.0);
      this.hospitalWorldGroup.add(mV);
    }
    const icuMullionHGeo = new THREE.BoxGeometry(2.22, 0.06, 0.14);
    for (const my of [0.74, 1.46, 2.13]) {
      const mH = new THREE.Mesh(icuMullionHGeo, this.mats.darkSteel);
      mH.position.set(5.6, my, 2.0);
      this.hospitalWorldGroup.add(mH);
    }

    const icuLintel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, WALL_THICK), wallMat);
    icuLintel.position.set(5.6, 2.4, 2.0);
    icuLintel.castShadow = true;
    icuLintel.receiveShadow = true;
    this.hospitalWorldGroup.add(icuLintel);
    const icuLintelCap = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.05, WALL_THICK + 0.01), wallCapMat);
    icuLintelCap.position.set(5.6, 2.675, 2.0);
    this.hospitalWorldGroup.add(icuLintelCap);

    // Concealed Secret Wall-Door sealing Archive -> Exit Corridor (X = 14.0, Z = -4.2)
    this.exitWallDoor = buildSecretWallDoor(wallMat, wallCapMat, this.mats, 2.44);
    this.exitWallDoor.group.position.set(14.0, 0, -4.2);
    this.hospitalWorldGroup.add(this.exitWallDoor.group);

    // Baseline dim overhead fluorescent tubes (Hospital)
    const lampGeo = new THREE.BoxGeometry(1.5, 0.07, 0.14);
    const baseFixtures: Array<[number, number, CutawaySide?]> = [
      [-9.0, 2.18],
      [-2.5, 2.18],
      [3.5, 2.18],
      [-9.0, -5.82, 'north'],
      [-2.0, -5.82, 'north'],
      [5.0, -5.82, 'north'],
    ];
    for (const [fx, fz, side] of baseFixtures) {
      const tube = new THREE.Mesh(lampGeo, this.mats.coldFluorescent);
      tube.position.set(fx, 2.42, fz);
      (side ? this.hospitalCutawayDecor[side] : this.hospitalWorldGroup).add(tube);
    }

    // Rusty corridor handrails mounted along north corridor wall (interior partition Z = 2)
    const handrailGeo = new THREE.CylinderGeometry(0.025, 0.025, 5.2, 8);
    const rail1 = new THREE.Mesh(handrailGeo, this.mats.rustMetal);
    rail1.rotation.z = Math.PI / 2;
    rail1.position.set(-1.5, 0.95, 2.16);
    this.hospitalWorldGroup.add(rail1);
    const rail2 = new THREE.Mesh(handrailGeo, this.mats.rustMetal);
    rail2.rotation.z = Math.PI / 2;
    rail2.position.set(4.5, 0.95, 2.16);
    this.hospitalWorldGroup.add(rail2);

    // Overhead oxidized pipes along north corridor wall
    const pipeGeo = new THREE.CylinderGeometry(0.04, 0.04, 19.5, 8);
    const pipe = new THREE.Mesh(pipeGeo, this.mats.rustMetal);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-2.0, 2.52, 2.15);
    this.hospitalWorldGroup.add(pipe);

    // === Signage Plaques (Hub vs Hospital separated cleanly) ===
    const addSign = (
      tex: THREE.CanvasTexture,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      rotY = 0,
      cutawaySide?: CutawaySide,
      scope: 'hub' | 'hospital' = 'hospital',
    ) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.55,
          metalness: 0.05,
        }),
      );
      m.position.set(x, y, z);
      m.rotation.y = rotY;
      const target =
        scope === 'hub'
          ? cutawaySide
            ? this.hubCutawayDecor[cutawaySide]
            : this.scene
          : cutawaySide
            ? this.hospitalCutawayDecor[cutawaySide]
            : this.hospitalWorldGroup;
      target.add(m);
    };

    addSign(this.textures.noticeBoardMap, -9.2, 1.72, 2.13, 1.9, 0.92, 0);
    addSign(this.textures.exitSignMap, -4.6, 1.95, 2.13, 1.4, 0.65, 0);
    addSign(this.textures.wardPlaque101Map, 0.55, 1.95, 2.13, 1.35, 0.62, 0);
    addSign(this.textures.wardPlaqueIcuMap, 5.6, 2.38, 2.13, 1.65, 0.42, 0);
    addSign(this.textures.pharmacySignMap, -9.0, 1.88, -5.86, 1.7, 0.82, 0, 'north');
    addSign(this.textures.archiveSignMap, 11.0, 1.88, -5.86, 1.7, 0.82, 0, 'north');

    // === 0. 經營總大廳（空間折疊中轉站）陳設與四扇多主題入口門 ===
    const portalHospital = buildSpatialFoldPortal(this.mats, {
      accentHex: 0x34d399,
      signTexture: this.textures.portalHospitalSignMap,
      locked: false,
      themeVariant: 'hospital',
    });
    portalHospital.group.position.set(-9.0, 0, 17.02);
    this.scene.add(portalHospital.group);
    this.spatialSeamMats.push(portalHospital.seamMat);
    this.hubPortalRigs.hospital = {
      sealGroup: portalHospital.sealGroup,
      standbyGroup: portalHospital.standbyGroup,
      openGroup: portalHospital.openGroup,
    };

    const portalManor = buildSpatialFoldPortal(this.mats, {
      accentHex: 0xd99b38,
      signTexture: this.textures.portalManorSignMap,
      locked: true,
      themeVariant: 'manor',
    });
    portalManor.group.position.set(-4.4, 0, 17.02);
    this.scene.add(portalManor.group);
    this.spatialSeamMats.push(portalManor.seamMat);
    this.hubPortalRigs.manor = {
      sealGroup: portalManor.sealGroup,
      standbyGroup: portalManor.standbyGroup,
      openGroup: portalManor.openGroup,
    };

    const portalLab = buildSpatialFoldPortal(this.mats, {
      accentHex: 0x5ca4d6,
      secondaryAccentHex: 0xef4444,
      signTexture: this.textures.portalLabSignMap,
      locked: true,
      themeVariant: 'lab',
      hazardStripeMap: this.textures.hazardStripeMap,
    });
    portalLab.group.position.set(0.1, 0, 17.02);
    this.scene.add(portalLab.group);
    this.spatialSeamMats.push(portalLab.seamMat);
    if (portalLab.beaconMat) {
      this.labBeaconMat = portalLab.beaconMat;
    }
    this.hubPortalRigs.lab = {
      sealGroup: portalLab.sealGroup,
      standbyGroup: portalLab.standbyGroup,
      openGroup: portalLab.openGroup,
    };

    const portalMorgue = buildSpatialFoldPortal(this.mats, {
      accentHex: 0x7dd3fc,
      signTexture: this.textures.portalMorgueSignMap,
      locked: true,
      themeVariant: 'morgue',
    });
    portalMorgue.group.position.set(4.5, 0, 17.02);
    this.scene.add(portalMorgue.group);
    this.spatialSeamMats.push(portalMorgue.seamMat);
    this.hubPortalRigs.morgue = {
      sealGroup: portalMorgue.sealGroup,
      standbyGroup: portalMorgue.standbyGroup,
      openGroup: portalMorgue.openGroup,
    };

    // Hub Venue Map & Notice Board mounted on East Hub Wall + Faded Spatial-Folding Posters flanking Return Portal
    addSign(this.textures.hubMapSignMap, 6.34, 1.88, 21.0, 2.7, 1.25, -Math.PI / 2, 'east', 'hub');
    addSign(this.textures.fadedPosterMap, 6.34, 1.75, 23.6, 1.45, 0.74, -Math.PI / 2, 'east', 'hub');
    addSign(this.textures.fadedPosterMap, -13.34, 1.78, 18.25, 1.55, 0.76, Math.PI / 2, 'west', 'hub');
    addSign(this.textures.fadedPosterMap, -11.75, 1.72, 17.14, 1.35, 0.7, 0, undefined, 'hub');

    // === Hub Far-Left Shared Spatial-Folding Return Portal (West Wall X = -13.34, Z = 21.0) ===
    this.hubReturnPortal = buildTeleportPortal(this.mats, {
      colorHex: RETURN_PORTAL_IDLE_HEX,
      signTexture: this.textures.hubReturnPortalSignMap,
      width: 2.15,
    });
    this.hubReturnPortal.group.position.set(-13.34, 0, 21.0);
    this.hubReturnPortal.group.rotation.y = Math.PI / 2;
    this.hubCutawayDecor.west.add(this.hubReturnPortal.group);
    this.spatialSeamMats.push(this.hubReturnPortal.seamMat);
    this.portalRigs.push(this.hubReturnPortal);

    // Central Hub Reception Desk (registration ledger + visitor pass hook rack + inkwell + sticky notes + warm lamp)
    const hubDesk = buildReceptionDesk(this.mats, false);
    hubDesk.position.set(-3.2, 0, 20.9);
    this.scene.add(hubDesk);

    // Hub Waiting Benches placed cleanly along South & East walls (keeping Far-Left Return Portal wide open!)
    const hubBenchW1 = buildWaitingBench(this.mats);
    hubBenchW1.position.set(-10.8, 0, 24.3);
    hubBenchW1.rotation.y = Math.PI;
    hubBenchW1.add(buildBenchClutter(this.mats));
    this.scene.add(hubBenchW1);

    const hubBenchW2 = buildWaitingBench(this.mats);
    hubBenchW2.position.set(2.4, 0, 24.3);
    hubBenchW2.rotation.y = Math.PI;
    this.scene.add(hubBenchW2);

    const hubBenchE1 = buildWaitingBench(this.mats);
    hubBenchE1.position.set(5.75, 0, 22.6);
    hubBenchE1.rotation.y = -Math.PI / 2;
    hubBenchE1.add(buildBenchClutter(this.mats));
    this.scene.add(hubBenchE1);

    // Hub vintage industrial pendant lamps aligned above the 4 portal aisles (raised to keep portals unobstructed)
    for (const lx of [-9.0, -4.4, 0.1, 4.5]) {
      const pendant = buildHubPendantLamp(this.mats);
      pendant.position.set(lx, 3.68, 20.25);
      this.scene.add(pendant);
    }

    // Queue stanchion posts & guide belt framing Hub Registration lane (clear aisle north of stanchions)
    const stanchionCoords: [number, number][] = [
      [-1.1, 23.1],
      [-1.1, 24.2],
      [-5.3, 23.1],
      [-5.3, 24.2],
    ];
    for (const [sx, sz] of stanchionCoords) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 12), this.mats.darkSteel);
      base.position.set(sx, 0.02, sz);
      this.scene.add(base);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.88, 8), this.mats.chromeMetal);
      post.position.set(sx, 0.44, sz);
      this.scene.add(post);
    }
    for (const sx of [-1.1, -5.3]) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 1.1), this.mats.redEmissive);
      belt.position.set(sx, 0.82, 23.65);
      this.scene.add(belt);
    }

    // Corner storage boxes & folded signage clutter in Hub corners (rich peripheral detail)
    const crateGeo = new THREE.BoxGeometry(0.55, 0.42, 0.46);
    const hubCrates: [number, number, number, number][] = [
      [5.85, 0.21, 18.2, 0.15],
      [5.8, 0.63, 18.25, -0.1],
      [-12.6, 0.21, 18.0, 0.25],
      [-12.55, 0.63, 18.08, -0.18],
      [5.75, 0.21, 24.2, -0.22],
    ];
    for (const [cx, cy, cz, ry] of hubCrates) {
      const crate = new THREE.Mesh(crateGeo, this.mats.agedWood);
      crate.position.set(cx, cy, cz);
      crate.rotation.y = ry;
      crate.castShadow = true;
      this.scene.add(crate);
    }

    // Folded A-frame signboard & spare storage cartons tucked into Hub NE & SW corners
    const hubSignCornerNE = buildFoldedSignboardCorner(this.mats);
    hubSignCornerNE.position.set(5.55, 0, 19.35);
    hubSignCornerNE.rotation.y = -Math.PI * 0.65;
    this.scene.add(hubSignCornerNE);

    const hubSignCornerSW = buildFoldedSignboardCorner(this.mats);
    hubSignCornerSW.position.set(-12.35, 0, 23.75);
    hubSignCornerSW.rotation.y = Math.PI * 0.25;
    this.scene.add(hubSignCornerSW);

    // Wall-mounted electrical breaker boxes, rusted conduits & sagging catenary cables (attached to Hub outer walls)
    const breaker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.48), this.mats.darkSteel);
    breaker.position.set(-13.32, 1.55, 23.3);
    this.hubCutawayDecor.west.add(breaker);
    const hubConduit = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 7.6, 8), this.mats.rustMetal);
    hubConduit.rotation.x = Math.PI / 2;
    hubConduit.position.set(-13.32, 2.85, 21.0);
    this.hubCutawayDecor.west.add(hubConduit);

    const eastBreaker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.42), this.mats.darkSteel);
    eastBreaker.position.set(6.32, 1.52, 18.65);
    this.hubCutawayDecor.east.add(eastBreaker);
    const eastConduit = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 7.4, 8), this.mats.rustMetal);
    eastConduit.rotation.x = Math.PI / 2;
    eastConduit.position.set(6.32, 2.84, 21.0);
    this.hubCutawayDecor.east.add(eastConduit);

    const hubCables: Array<[[number, number, number], [number, number, number], number, CutawaySide?]> = [
      [[-13.32, 2.85, 17.5], [-13.32, 2.75, 21.2], 0.36, 'west'],
      [[-13.32, 2.75, 21.2], [-13.32, 2.65, 24.6], 0.28, 'west'],
      [[6.32, 2.88, 17.6], [6.32, 2.72, 21.6], 0.34, 'east'],
      [[6.32, 2.72, 21.6], [6.32, 2.68, 24.5], 0.26, 'east'],
      [[-12.8, 2.95, 17.15], [-6.8, 2.92, 17.15], 0.28],
      [[-2.3, 2.94, 17.15], [2.4, 2.92, 17.15], 0.26],
    ];
    for (const [s, e, sag, side] of hubCables) {
      (side ? this.hubCutawayDecor[side] : this.scene).add(buildCatenaryCable(s, e, sag, this.mats.darkSteel));
    }

    // === 0b. 拐彎醫院長廊接入段 (Bent Sightline-Blocking Corridor Details inside hospitalWorldGroup) ===
    const hosp = this.hospitalWorldGroup;
    const thresholdGeo = new THREE.BoxGeometry(2.4, 0.03, 0.28);
    const southThresh = new THREE.Mesh(thresholdGeo, this.mats.rustMetal);
    southThresh.position.set(-9.0, 0.02, 16.65);
    hosp.add(southThresh);

    const northThresh = new THREE.Mesh(thresholdGeo, this.mats.rustMetal);
    northThresh.position.set(-9.0, 0.02, 8.15);
    hosp.add(northThresh);

    const northSeamMat = createSpatialSeamMaterial(0x34d399);
    this.spatialSeamMats.push(northSeamMat);
    const northArchL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.24), this.mats.darkSteel);
    northArchL.position.set(-10.12, 1.275, 8.08);
    hosp.add(northArchL);
    const northArchR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.24), this.mats.darkSteel);
    northArchR.position.set(-7.88, 1.275, 8.08);
    hosp.add(northArchR);
    const northArchTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.22, 0.28), this.mats.darkSteel);
    northArchTop.position.set(-9.0, 2.52, 8.08);
    hosp.add(northArchTop);

    for (const side of [-1, 1]) {
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-9.0 + side * 1.24, 0.05, 8.22),
        new THREE.Vector3(-9.0 + side * 1.18, 0.9, 8.29),
        new THREE.Vector3(-9.0 + side * 1.28, 1.75, 8.24),
        new THREE.Vector3(-9.0 + side * 1.2, 2.52, 8.22),
      ]);
      hosp.add(
        new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 12, 0.03, 6, false), this.mats.rustMetal),
      );
    }

    const nSeamL = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), northSeamMat);
    nSeamL.position.set(-9.98, 1.22, 8.21);
    nSeamL.renderOrder = 4;
    hosp.add(nSeamL);
    const nSeamR = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), northSeamMat);
    nSeamR.position.set(-8.02, 1.22, 8.21);
    nSeamR.renderOrder = 4;
    hosp.add(nSeamR);
    const nSeamTop = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.09), northSeamMat);
    nSeamTop.position.set(-9.0, 2.38, 8.21);
    nSeamTop.renderOrder = 4;
    hosp.add(nSeamTop);

    const eastBendRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 5.8, 8), this.mats.rustMetal);
    eastBendRail.rotation.x = Math.PI / 2;
    eastBendRail.position.set(-3.96, 0.94, 13.0);
    hosp.add(eastBendRail);

    const eastBendPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 6.0, 8), this.mats.rustMetal);
    eastBendPipe.rotation.x = Math.PI / 2;
    eastBendPipe.position.set(-3.96, 2.48, 13.0);
    hosp.add(eastBendPipe);

    const baffleSouthRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 3.6, 8), this.mats.rustMetal);
    baffleSouthRail.rotation.z = Math.PI / 2;
    baffleSouthRail.position.set(-8.35, 0.94, 13.96);
    hosp.add(baffleSouthRail);

    const returnNorthRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 3.5, 8), this.mats.rustMetal);
    returnNorthRail.rotation.z = Math.PI / 2;
    returnNorthRail.position.set(-5.75, 0.94, 9.96);
    hosp.add(returnNorthRail);

    const fTube1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.14), this.mats.coldFluorescent);
    fTube1.position.set(-8.9, 2.38, 13.96);
    hosp.add(fTube1);

    const fTube2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.5), this.mats.coldFluorescent);
    fTube2.position.set(-3.96, 2.38, 13.0);
    hosp.add(fTube2);

    const fTube3 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.14), this.mats.coldFluorescent);
    fTube3.position.set(-5.8, 2.38, 9.96);
    hosp.add(fTube3);

    addSign(this.textures.corridorWardSignMap, -8.85, 1.72, 13.94, 1.85, 0.85, 0);
    addSign(this.textures.exitSignMap, -5.85, 1.78, 9.94, 1.5, 0.68, 0);

    const corrShelf = buildCorridorSpecimenShelf(this.mats);
    corrShelf.position.set(-4.16, 0, 12.9);
    corrShelf.rotation.y = -Math.PI / 2;
    hosp.add(corrShelf);

    const corrIv = buildIvStand(this.mats);
    corrIv.position.set(-9.82, 0, 14.28);
    corrIv.rotation.z = -0.08;
    hosp.add(corrIv);

    const bendCrate = new THREE.Mesh(crateGeo, this.mats.agedWood);
    bendCrate.position.set(-4.25, 0.21, 10.22);
    bendCrate.rotation.y = 0.28;
    hosp.add(bendCrate);

    const corrWheelchair = buildWheelchair(this.mats);
    corrWheelchair.scale.set(0.86, 0.86, 0.86);
    corrWheelchair.position.set(-4.38, 0, 15.58);
    corrWheelchair.rotation.y = -2.35;
    hosp.add(corrWheelchair);

    const corrCabinet = buildBedsideCabinet(this.mats);
    corrCabinet.position.set(-9.82, 0, 10.25);
    corrCabinet.rotation.y = Math.PI / 2;
    hosp.add(corrCabinet);

    const corrRack1 = buildWallChartRack(this.mats);
    corrRack1.position.set(-7.1, 1.48, 13.94);
    hosp.add(corrRack1);
    const corrRack2 = buildWallChartRack(this.mats);
    corrRack2.position.set(-7.3, 1.48, 9.94);
    hosp.add(corrRack2);

    const corrSlippers = buildSlipperPair(this.mats);
    corrSlippers.position.set(-4.5, 0, 11.7);
    hosp.add(corrSlippers);

    // Scattered torn cloth strips along bent entry corridor corners
    const corrCloth1 = buildClothScrapBundle(this.mats, false);
    corrCloth1.position.set(-8.15, 0, 14.32);
    hosp.add(corrCloth1);
    const corrCloth2 = buildClothScrapBundle(this.mats, false);
    corrCloth2.position.set(-4.48, 0, 10.92);
    corrCloth2.rotation.y = 0.85;
    hosp.add(corrCloth2);

    hosp.add(buildCatenaryCable([-9.9, 2.45, 13.95], [-6.5, 2.42, 13.95], 0.22, this.mats.darkSteel, 0.015));
    hosp.add(buildCatenaryCable([-3.95, 2.44, 15.8], [-3.95, 2.4, 10.2], 0.3, this.mats.darkSteel, 0.015));

    // === 1. 醫院門廳 / 接待哨 (Hospital Entry Triage: X -12..-6, Z 2..8) ===
    const desk = buildReceptionDesk(this.mats, true);
    desk.position.set(-11.15, 0, 4.4);
    desk.rotation.y = Math.PI / 2;
    hosp.add(desk);

    const bench1 = buildWaitingBench(this.mats);
    bench1.position.set(-11.4, 0, 6.85);
    bench1.rotation.y = Math.PI / 2;
    bench1.add(buildBenchClutter(this.mats));
    hosp.add(bench1);

    const bench2 = buildWaitingBench(this.mats);
    bench2.position.set(-6.85, 0, 7.15);
    bench2.rotation.y = Math.PI;
    hosp.add(bench2);

    const triageSlippers = buildSlipperPair(this.mats);
    triageSlippers.position.set(-7.5, 0, 6.45);
    hosp.add(triageSlippers);

    const triageOxy = buildOxygenTank(this.mats);
    triageOxy.position.set(-11.45, 0, 2.95);
    hosp.add(triageOxy);

    const coatPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 1.72, 8),
      this.mats.darkWood,
    );
    coatPole.position.set(-11.35, 0.86, 2.55);
    hosp.add(coatPole);
    const abandonedCoat = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.72, 10),
      this.mats.hospitalBlanket,
    );
    abandonedCoat.position.set(-11.35, 1.25, 2.55);
    hosp.add(abandonedCoat);

    const triageSupply = buildMedicalSupplyStack(this.mats, true);
    triageSupply.position.set(-6.58, 0, 5.45);
    triageSupply.rotation.y = -Math.PI / 2;
    hosp.add(triageSupply);
    const triageWallCab = buildWallMedicineCabinet(this.mats);
    triageWallCab.position.set(-6.18, 1.55, 3.6);
    triageWallCab.rotation.y = -Math.PI / 2;
    hosp.add(triageWallCab);
    const triageRack = buildWallChartRack(this.mats);
    triageRack.position.set(-6.16, 1.48, 6.38);
    triageRack.rotation.y = -Math.PI / 2;
    hosp.add(triageRack);

    // === 2. 主走廊 (Main Corridor: X -6..8, Z 2..6) ===
    this.wheelchair = buildWheelchair(this.mats);
    this.wheelchair.position.set(6.7, 0, 5.05);
    this.wheelchair.rotation.y = -Math.PI / 2;
    hosp.add(this.wheelchair);

    // Subtle recessed floor slide groove beneath wheelchair hinting at mechanical glide track
    const baseChairGroove = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 0.012, 0.055),
      this.mats.darkSteel,
    );
    baseChairGroove.position.set(5.45, 0.008, 5.05);
    hosp.add(baseChairGroove);

    const westBarricade = new THREE.Group();
    const wbPlank1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 2.6), this.mats.agedWood);
    wbPlank1.position.set(-5.82, 0.86, 4.4);
    wbPlank1.rotation.x = 0.07;
    westBarricade.add(wbPlank1);
    const wbPlank2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 2.6), this.mats.agedWood);
    wbPlank2.position.set(-5.82, 1.38, 4.4);
    wbPlank2.rotation.x = -0.06;
    westBarricade.add(wbPlank2);
    // Steel guard posts reinforcing west wing wooden barricade
    for (const pz of [3.22, 5.56]) {
      const guardPost = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.68, 8), this.mats.rustMetal);
      guardPost.position.set(-5.76, 0.84, pz);
      westBarricade.add(guardPost);
    }
    const westSealSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.55, 0.72),
      new THREE.MeshStandardMaterial({ map: this.textures.westWingSealedMap, roughness: 0.65 }),
    );
    westSealSign.position.set(-5.74, 1.15, 4.4);
    westSealSign.rotation.y = Math.PI / 2;
    westBarricade.add(westSealSign);
    hosp.add(westBarricade);

    const overturnedCart = buildLinenCart(this.mats);
    overturnedCart.position.set(-4.35, 0.34, 5.05);
    overturnedCart.rotation.z = Math.PI / 2.2;
    overturnedCart.rotation.y = 0.4;
    hosp.add(overturnedCart);

    // South main-corridor wall perimeter seating, supply stack & IV stand (guest walks cleanly along Z = 3.9!)
    const corrBenchS = buildWaitingBench(this.mats);
    corrBenchS.position.set(0.45, 0, 5.42);
    corrBenchS.rotation.y = Math.PI;
    corrBenchS.add(buildBenchClutter(this.mats));
    hosp.add(corrBenchS);
    const corrSupplyS = buildMedicalSupplyStack(this.mats, true);
    corrSupplyS.position.set(-2.35, 0, 5.42);
    corrSupplyS.rotation.y = Math.PI;
    hosp.add(corrSupplyS);
    const corrIvS = buildIvStand(this.mats);
    corrIvS.position.set(3.65, 0, 5.42);
    hosp.add(corrIvS);
    const corrMedCabN = buildWallMedicineCabinet(this.mats);
    corrMedCabN.position.set(-1.55, 1.54, 2.22);
    hosp.add(corrMedCabN);

    const mainCorrRack = buildWallChartRack(this.mats);
    mainCorrRack.position.set(-3.55, 1.48, 2.13);
    hosp.add(mainCorrRack);
    const mainCorrRack2 = buildWallChartRack(this.mats);
    mainCorrRack2.position.set(2.45, 1.48, 2.13);
    hosp.add(mainCorrRack2);
    hosp.add(buildCatenaryCable([-5.7, 2.48, 2.15], [-0.5, 2.45, 2.15], 0.24, this.mats.darkSteel, 0.015));
    hosp.add(buildCatenaryCable([0.5, 2.45, 2.15], [7.6, 2.48, 2.15], 0.28, this.mats.darkSteel, 0.015));

    // === 3. 一般病房 (General Ward: X -6..2, Z -6..2) ===
    const bedPositions: [number, number][] = [
      [-4.6, -4.2],
      [-2.1, -4.2],
      [0.4, -4.2],
    ];
    for (const [bx, bz] of bedPositions) {
      const bed = buildHospitalBed(this.mats, true);
      bed.position.set(bx, 0, bz);
      hosp.add(bed);

      const cab = buildBedsideCabinet(this.mats);
      cab.position.set(bx + 0.78, 0, bz - 0.52);
      hosp.add(cab);

      const callBox = buildNurseCallPanel(this.mats);
      callBox.position.set(bx + 0.72, 1.38, -5.85);
      this.hospitalCutawayDecor.north.add(callBox);
    }

    const wardSlippers = buildSlipperPair(this.mats);
    wardSlippers.position.set(-4.0, 0, -2.85);
    hosp.add(wardSlippers);
    const wardOxy = buildOxygenTank(this.mats);
    wardOxy.position.set(-5.55, 0, -5.35);
    hosp.add(wardOxy);
    const wardRack = buildWallChartRack(this.mats);
    wardRack.position.set(-5.86, 1.5, -1.6);
    wardRack.rotation.y = Math.PI / 2;
    hosp.add(wardRack);

    const wardIv = buildIvStand(this.mats);
    wardIv.position.set(-3.2, 0, -2.58);
    hosp.add(wardIv);
    const wardSlippers2 = buildSlipperPair(this.mats);
    wardSlippers2.position.set(0.85, 0, -2.88);
    wardSlippers2.rotation.y = 0.7;
    hosp.add(wardSlippers2);
    const wardPipeW = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 7.2, 8), this.mats.rustMetal);
    wardPipeW.rotation.x = Math.PI / 2;
    wardPipeW.position.set(-5.86, 2.44, -2.1);
    hosp.add(wardPipeW);
    const wardSupply = buildMedicalSupplyStack(this.mats, true);
    wardSupply.position.set(1.25, 0, 1.32);
    wardSupply.rotation.y = Math.PI;
    hosp.add(wardSupply);
    const wardWallCab = buildWallMedicineCabinet(this.mats);
    wardWallCab.position.set(-5.8, 1.54, -3.7);
    wardWallCab.rotation.y = Math.PI / 2;
    hosp.add(wardWallCab);

    // === 4. 重症 / 隔離房 (ICU Room: X 2..8, Z -6..2) ===
    const icuBed = buildHospitalBed(this.mats, false);
    icuBed.position.set(5.0, 0, -3.6);
    hosp.add(icuBed);

    const { group: monitorGroup, screenMat: monitorScreenMat } = buildIcuMonitor(this.mats, this.textures.ecgTexture);
    this.icuScreenMat = monitorScreenMat;
    monitorGroup.position.set(6.4, 0, -4.2);
    monitorGroup.rotation.y = -0.5;
    hosp.add(monitorGroup);

    const oxy1 = buildOxygenTank(this.mats);
    oxy1.position.set(3.2, 0, -5.2);
    hosp.add(oxy1);

    const oxy2 = buildOxygenTank(this.mats);
    oxy2.position.set(3.6, 0, -5.2);
    hosp.add(oxy2);

    const icuIv = buildIvStand(this.mats);
    icuIv.position.set(3.8, 0, -3.2);
    hosp.add(icuIv);

    const crashCart = buildBedsideCabinet(this.mats);
    crashCart.scale.set(1.4, 1.05, 1.1);
    crashCart.position.set(6.9, 0, -1.6);
    hosp.add(crashCart);
    const icuTrolley = buildPharmacyTrolley(this.mats);
    icuTrolley.position.set(2.85, 0, -1.55);
    icuTrolley.rotation.y = Math.PI / 2;
    hosp.add(icuTrolley);
    const icuSupply = buildMedicalSupplyStack(this.mats, true);
    icuSupply.position.set(7.25, 0, -5.28);
    icuSupply.rotation.y = -Math.PI / 2;
    hosp.add(icuSupply);
    const icuWallCab = buildWallMedicineCabinet(this.mats);
    icuWallCab.position.set(5.0, 1.56, -5.76);
    this.hospitalCutawayDecor.north.add(icuWallCab);

    // === 5. 藥劑室 / 配藥房 (Pharmacy: X -12..-6, Z -6..2) ===
    const shelf1 = buildMedicineShelf(this.mats);
    shelf1.position.set(-11.4, 0, -3.8);
    shelf1.rotation.y = Math.PI / 2;
    hosp.add(shelf1);

    const shelf2 = buildMedicineShelf(this.mats);
    shelf2.position.set(-11.4, 0, -0.8);
    shelf2.rotation.y = Math.PI / 2;
    hosp.add(shelf2);

    const shelf3 = buildMedicineShelf(this.mats);
    shelf3.position.set(-6.6, 0, -4.15);
    shelf3.rotation.y = -Math.PI / 2;
    hosp.add(shelf3);

    // Top-of-shelf pharmaceutical cartons so racks feel packed floor-to-ceiling
    const shelfTopBoxes: Array<[number, number, number, number, number, number, number]> = [
      [-11.4, 2.08, -4.25, 0.36, 0.22, 0.42, 0.08],
      [-11.4, 2.07, -3.35, 0.34, 0.2, 0.38, -0.12],
      [-11.4, 2.08, -1.2, 0.38, 0.22, 0.44, 0.05],
      [-11.4, 2.06, -0.35, 0.32, 0.18, 0.36, -0.1],
      [-6.6, 2.08, -4.55, 0.36, 0.22, 0.42, -0.06],
      [-6.6, 2.07, -3.72, 0.34, 0.2, 0.4, 0.11],
    ];
    for (const [bx, by, bz, bw, bh, bd, rot] of shelfTopBoxes) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, bd),
        bx < -9 ? this.mats.agedWood : this.mats.mattressWhite,
      );
      box.position.set(bx, by, bz);
      box.rotation.y = rot;
      box.castShadow = true;
      hosp.add(box);
    }

    // Vintage Hospital Vaccine Cold-Storage Refrigerator (SW corner, facing East)
    const medFridge = buildMedicineFridge(this.mats);
    medFridge.position.set(-11.35, 0, 1.12);
    medFridge.rotation.y = Math.PI / 2;
    hosp.add(medFridge);

    // Rolling IV saline stand tucked beside vaccine fridge (SW interior wall)
    const pharmIv = buildIvStand(this.mats);
    pharmIv.position.set(-10.35, 0, 1.48);
    hosp.add(pharmIv);

    // Tall 12-Drawer Controlled-Narcotics Apothecary Cabinet (NW corner, facing South)
    const apothCab = buildApothecaryCabinet(this.mats);
    apothCab.position.set(-11.12, 0, -5.52);
    hosp.add(apothCab);

    // 2-Tier Stainless Compounding & Dispensing Trolley with Reagent Flasks (SE side, facing North)
    const pharmTrolley = buildPharmacyTrolley(this.mats);
    pharmTrolley.position.set(-6.88, 0, 1.35);
    hosp.add(pharmTrolley);

    // Pharmaceutical crate stacks + red biohazard pedal bin in perimeter niches
    const supplyGapW = buildMedicalSupplyStack(this.mats, false);
    supplyGapW.position.set(-11.4, 0, -2.28);
    supplyGapW.rotation.y = Math.PI / 2;
    hosp.add(supplyGapW);

    const supplyNE = buildMedicalSupplyStack(this.mats, false);
    supplyNE.position.set(-6.55, 0, -5.45);
    supplyNE.rotation.y = -Math.PI / 2;
    hosp.add(supplyNE);

    const supplySE = buildMedicalSupplyStack(this.mats, true);
    supplySE.position.set(-6.58, 0, 0.35);
    supplySE.rotation.y = -Math.PI / 2;
    hosp.add(supplySE);

    // Wall-mounted glass-front emergency medicine & poison cabinets (respecting cutaway)
    const wallMedCabN = buildWallMedicineCabinet(this.mats);
    wallMedCabN.position.set(-7.18, 1.52, -5.76);
    this.hospitalCutawayDecor.north.add(wallMedCabN);

    const wallMedCabW = buildWallMedicineCabinet(this.mats);
    wallMedCabW.position.set(-11.76, 1.58, -2.28);
    wallMedCabW.rotation.y = Math.PI / 2;
    this.hospitalCutawayDecor.west.add(wallMedCabW);

    // Prescription chart rack mounted on SW interior wall facing North into Pharmacy
    const pharmChartRack = buildWallChartRack(this.mats);
    pharmChartRack.position.set(-10.72, 1.45, 1.84);
    pharmChartRack.rotation.y = Math.PI;
    hosp.add(pharmChartRack);

    // Main Pharmacy Prescription Counter (with green banker's lamp & 5-vial test-tube rack)
    const pharm = buildPharmacyCounter(this.mats);
    pharm.group.position.set(-9.4, 0, -3.2);
    hosp.add(pharm.group);
    this.pharmacyVial = pharm.slidingVial;
    this.pharmacyDrawer = pharm.ajarDrawer;
    this.pharmacyGuideMat = pharm.guideMat;

    const pharmScale = buildApothecaryScale(this.mats);
    pharmScale.position.set(-9.95, 0.94, -3.15);
    pharmScale.rotation.y = 0.24;
    hosp.add(pharmScale);

    // Swivel pharmacist stool tucked behind counter NW corner (clear of hidden-room lane Z=-4.8)
    const pharmStool = buildPharmacistStool(this.mats);
    pharmStool.position.set(-10.05, 0, -3.95);
    hosp.add(pharmStool);

    // Dark ribbed anti-fatigue rubber floor mat anchoring the prescription puzzle station
    const pharmFloorMat = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.018, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x222c29, roughness: 0.92, metalness: 0.05 }),
    );
    pharmFloorMat.position.set(-9.35, 0.015, -2.32);
    pharmFloorMat.receiveShadow = true;
    hosp.add(pharmFloorMat);

    // Overhead hanging conduit cable across Pharmacy ceiling
    hosp.add(buildCatenaryCable([-11.82, 2.48, -3.15], [-6.18, 2.48, -3.15], 0.22, this.mats.darkSteel, 0.016));

    // Auto-Door #1 (Pharmacy -> General Ward at X = -6.0, Z = -1.1)
    this.pharmacyAutoDoor = buildAutomaticSlidingDoor(this.mats, 2.04);
    this.pharmacyAutoDoor.group.position.set(-6.0, 0, -1.1);
    this.pharmacyAutoDoor.group.rotation.y = Math.PI / 2;
    hosp.add(this.pharmacyAutoDoor.group);

    // === 6. 檔案室通道 & 側房布草房 (Archive Passage X 8.0..10.4 + Linen Room X 10.4..14.0, Z 2..8) ===
    this.archiveAutoDoor = buildAutomaticSlidingDoor(
      this.mats,
      1.98,
      this.textures.archiveGateSignMap,
    );
    this.archiveAutoDoor.group.position.set(9.15, 0, 2.0);
    hosp.add(this.archiveAutoDoor.group);

    const archivePassSupply = buildMedicalSupplyStack(this.mats, false);
    archivePassSupply.position.set(8.58, 0, 7.25);
    archivePassSupply.rotation.y = Math.PI;
    hosp.add(archivePassSupply);
    const archivePassRack = buildWallChartRack(this.mats);
    archivePassRack.position.set(8.15, 1.5, 6.2);
    archivePassRack.rotation.y = Math.PI / 2;
    hosp.add(archivePassRack);
    // Archive Passage rusty wall handrail, overhead pipe & low cold mist veil
    const archivePassRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4.6, 8), this.mats.rustMetal);
    archivePassRail.rotation.x = Math.PI / 2;
    archivePassRail.position.set(8.15, 0.94, 4.65);
    hosp.add(archivePassRail);
    const archivePassPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 5.2, 8), this.mats.rustMetal);
    archivePassPipe.rotation.x = Math.PI / 2;
    archivePassPipe.position.set(8.15, 2.46, 4.85);
    hosp.add(archivePassPipe);
    const passMist = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 4.6),
      new THREE.MeshBasicMaterial({
        map: this.textures.fogSpriteMap,
        color: 0xaad8c8,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    );
    passMist.rotation.x = -Math.PI / 2;
    passMist.position.set(9.18, 0.06, 4.6);
    hosp.add(passMist);

    const cart1 = buildLinenCart(this.mats);
    cart1.position.set(11.4, 0, 2.7);
    hosp.add(cart1);

    const cart2 = buildLinenCart(this.mats);
    cart2.position.set(13.0, 0, 2.9);
    cart2.rotation.y = 0.18;
    hosp.add(cart2);

    const cart3 = buildLinenCart(this.mats);
    cart3.position.set(11.6, 0, 7.0);
    cart3.rotation.y = -0.15;
    hosp.add(cart3);

    const cart4 = buildLinenCart(this.mats);
    cart4.position.set(13.2, 0, 6.2);
    cart4.rotation.y = Math.PI / 2;
    hosp.add(cart4);

    const linenPile1 = buildBunchedLinenPile(this.mats);
    linenPile1.position.set(11.0, 0, 7.2);
    hosp.add(linenPile1);
    const linenPile2 = buildBunchedLinenPile(this.mats);
    linenPile2.position.set(13.35, 0, 4.1);
    linenPile2.scale.set(0.85, 1.05, 0.85);
    hosp.add(linenPile2);
    const linenCloth1 = buildClothScrapBundle(this.mats, true);
    linenCloth1.position.set(12.22, 0, 3.68);
    hosp.add(linenCloth1);
    const linenCloth2 = buildClothScrapBundle(this.mats, true);
    linenCloth2.position.set(12.58, 0, 7.12);
    linenCloth2.rotation.y = 1.4;
    hosp.add(linenCloth2);
    const linenRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.2, 8), this.mats.rustMetal);
    linenRail.rotation.z = Math.PI / 2;
    linenRail.position.set(12.2, 0.94, 2.15);
    hosp.add(linenRail);

    this.linenPopupRig = buildMechanicalPopupRig(this.mats);
    this.linenPopupRig.position.set(13.15, -1.5, 5.1);
    this.linenPopupRig.rotation.y = -Math.PI / 2;
    this.linenPopupRig.visible = false;
    hosp.add(this.linenPopupRig);

    this.linenBarricade = new THREE.Group();
    const jambGeo = new THREE.BoxGeometry(0.14, 2.2, 0.14);
    const jambN = new THREE.Mesh(jambGeo, this.mats.darkSteel);
    jambN.position.set(10.4, 1.1, 3.28);
    this.linenBarricade.add(jambN);
    const jambS = new THREE.Mesh(jambGeo, this.mats.darkSteel);
    jambS.position.set(10.4, 1.1, 5.72);
    this.linenBarricade.add(jambS);
    const plank1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 2.48), this.mats.agedWood);
    plank1.position.set(10.4, 0.88, 4.5);
    plank1.rotation.x = 0.08;
    this.linenBarricade.add(plank1);
    const plank2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 2.48), this.mats.agedWood);
    plank2.position.set(10.4, 1.44, 4.5);
    plank2.rotation.x = -0.07;
    this.linenBarricade.add(plank2);
    const lockSignMat = new THREE.MeshStandardMaterial({ map: this.textures.linenLockedSignMap, roughness: 0.7 });
    const lockSignW = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.72), lockSignMat);
    lockSignW.position.set(10.3, 1.18, 4.5);
    lockSignW.rotation.y = -Math.PI / 2;
    this.linenBarricade.add(lockSignW);
    const lockSignE = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.72), lockSignMat);
    lockSignE.position.set(10.5, 1.18, 4.5);
    lockSignE.rotation.y = Math.PI / 2;
    this.linenBarricade.add(lockSignE);
    hosp.add(this.linenBarricade);

    // === 7. 事故檔案室 (Accident Archive Room: X 8..14, Z -6..2) ===
    for (let i = 0; i < 4; i++) {
      const cabBack = buildFilingCabinet(this.mats, i === 1 ? 2 : -1);
      cabBack.position.set(9.1 + i * 1.15, 0, -5.35);
      hosp.add(cabBack);
    }
    for (let i = 0; i < 3; i++) {
      const cabFront = buildFilingCabinet(this.mats, i === 2 ? 1 : -1);
      cabFront.position.set(11.0 + i * 1.1, 0, 1.32);
      cabFront.rotation.y = Math.PI;
      hosp.add(cabFront);
    }

    const archiveBinderShelf = buildArchiveBinderShelf(this.mats);
    archiveBinderShelf.position.set(13.72, 1.35, -0.5);
    archiveBinderShelf.rotation.y = -Math.PI / 2;
    hosp.add(archiveBinderShelf);

    const archiveDesk = buildArchiveDeskWithRecorder(this.mats);
    archiveDesk.group.position.set(11.1, 0, -2.0);
    hosp.add(archiveDesk.group);
    this.reelLeft = archiveDesk.reelLeft;
    this.reelRight = archiveDesk.reelRight;

    // Archive Room west-wall chart rack + overhead cable run & baseline strobe bulb mount
    const archiveWestRack = buildWallChartRack(this.mats);
    archiveWestRack.position.set(8.15, 1.48, -3.2);
    archiveWestRack.rotation.y = Math.PI / 2;
    hosp.add(archiveWestRack);
    hosp.add(buildCatenaryCable([8.18, 2.48, -5.2], [13.75, 2.44, -1.8], 0.26, this.mats.darkSteel, 0.015));

    // === 7b. 檔案室出口折疊長廊 & 醫院出口傳送門 (Bent U-Bend Exit Corridor: X 14..18.8, Z -5.6..2.0) ===
    const exitRailE = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 6.8, 8), this.mats.rustMetal);
    exitRailE.rotation.x = Math.PI / 2;
    exitRailE.position.set(18.64, 0.94, -1.8);
    this.hospitalCutawayDecor.east.add(exitRailE);
    const exitPipeE = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 7.2, 8), this.mats.rustMetal);
    exitPipeE.rotation.x = Math.PI / 2;
    exitPipeE.position.set(18.64, 2.48, -1.8);
    this.hospitalCutawayDecor.east.add(exitPipeE);

    const exitTube1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.14), this.mats.coldFluorescent);
    exitTube1.position.set(16.4, 2.38, -5.44);
    this.hospitalCutawayDecor.north.add(exitTube1);
    const exitTube2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.5), this.mats.coldFluorescent);
    exitTube2.position.set(18.64, 2.38, -1.2);
    this.hospitalCutawayDecor.east.add(exitTube2);

    addSign(this.textures.exitCorridorSignMap, 16.4, 1.75, -5.45, 1.65, 0.72, 0, 'north');
    const exitRack = buildWallChartRack(this.mats);
    exitRack.position.set(18.64, 1.48, -3.4);
    exitRack.rotation.y = -Math.PI / 2;
    this.hospitalCutawayDecor.east.add(exitRack);
    this.hospitalCutawayDecor.east.add(
      buildCatenaryCable([18.62, 2.44, -5.2], [18.62, 2.4, 1.5], 0.34, this.mats.darkSteel, 0.015),
    );

    const exitSpecimenShelf = buildCorridorSpecimenShelf(this.mats);
    exitSpecimenShelf.position.set(18.24, 0, 0.72);
    exitSpecimenShelf.rotation.y = -Math.PI / 2;
    this.hospitalCutawayDecor.east.add(exitSpecimenShelf);

    // Spatial-folding threshold seam arch framing the Exit Corridor bend + subtle cold floor mist
    const exitSeamMat = createSpatialSeamMaterial(THEME_PORTAL_COLORS.hospital.hex);
    this.spatialSeamMats.push(exitSeamMat);
    for (const sz of [-5.42, -3.02]) {
      const archPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.22), this.mats.darkSteel);
      archPost.position.set(16.1, 1.275, sz);
      hosp.add(archPost);
      const seamBar = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 2.4), exitSeamMat);
      seamBar.position.set(16.1, 1.22, sz + (sz < -4 ? 0.14 : -0.14));
      seamBar.rotation.y = Math.PI / 2;
      seamBar.renderOrder = 4;
      hosp.add(seamBar);
    }
    const exitArchTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 2.55), this.mats.darkSteel);
    exitArchTop.position.set(16.1, 2.5, -4.22);
    hosp.add(exitArchTop);
    const exitMist = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 5.2),
      new THREE.MeshBasicMaterial({
        map: this.textures.fogSpriteMap,
        color: 0xaadcc8,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );
    exitMist.rotation.x = -Math.PI / 2;
    exitMist.position.set(17.1, 0.06, -1.6);
    hosp.add(exitMist);

    const exitThresh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.03, 0.26), this.mats.rustMetal);
    exitThresh.position.set(15.25, 0.02, -1.75);
    hosp.add(exitThresh);

    this.exitPortal = buildTeleportPortal(this.mats, {
      colorHex: THEME_PORTAL_COLORS.hospital.hex,
      signTexture: this.textures.exitPortalSignMap,
      width: 2.08,
    });
    this.exitPortal.group.position.set(15.25, 0, -2.42);
    this.exitPortal.group.rotation.y = 0;
    hosp.add(this.exitPortal.group);
    this.spatialSeamMats.push(this.exitPortal.seamMat);
    this.portalRigs.push(this.exitPortal);

    this.archiveShadowFigure = new THREE.Group();
    const shadowMat = new THREE.MeshStandardMaterial({ color: 0x050807, roughness: 0.95 });
    const shBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.35, 10), shadowMat);
    shBody.position.set(0, 0.68, 0);
    this.archiveShadowFigure.add(shBody);
    const shHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), shadowMat);
    shHead.position.set(0, 1.52, 0);
    this.archiveShadowFigure.add(shHead);
    this.archiveShadowFigure.position.set(13.1, 0, -5.2);
    this.archiveShadowFigure.visible = false;
    hosp.add(this.archiveShadowFigure);

    // === 8. Special Hidden Specimen Room (North-West Annex: X -12..-6, Z -10..-6) ===
    this.hiddenSecretDoor = buildSecretWallDoor(wallMat, wallCapMat, this.mats, 2.04);
    this.hiddenSecretDoor.group.position.set(-9.0, 0, -6.0);
    this.hiddenSecretDoor.group.rotation.y = Math.PI / 2;
    hosp.add(this.hiddenSecretDoor.group);

    // Populate this.hiddenRoomGroup (slab, floor & outer walls already attached above!)
    const specTable = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.8), this.mats.darkSteel);
    specTable.position.set(-9.0, 0.425, -8.8);
    this.hiddenRoomGroup.add(specTable);
    const jarMat = new THREE.MeshStandardMaterial({
      color: 0x52c494,
      emissive: 0x2a7a5c,
      emissiveIntensity: 0.85,
      roughness: 0.16,
      transparent: true,
      opacity: 0.72,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x102820,
      roughness: 0.62,
      metalness: 0.18,
    });
    for (let j = 0; j < 4; j++) {
      const jx = -9.85 + j * 0.56;
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.38, 12), jarMat);
      jar.position.set(jx, 1.05, -8.8);
      this.hiddenRoomGroup.add(jar);
      const specimenCore = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.14, 4, 8), coreMat);
      specimenCore.position.set(jx, 1.04, -8.8);
      specimenCore.rotation.z = (j % 2 === 0 ? 1 : -1) * 0.12;
      this.hiddenRoomGroup.add(specimenCore);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.04, 12), this.mats.darkSteel);
      lid.position.set(jx, 1.255, -8.8);
      this.hiddenRoomGroup.add(lid);
    }
    const hiddenPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 5.4, 8), this.mats.rustMetal);
    hiddenPipe.rotation.z = Math.PI / 2;
    hiddenPipe.position.set(-9.0, 2.38, -9.84);
    this.hiddenRoomGroup.add(hiddenPipe);
    const hiddenLight = new THREE.PointLight(0x34d399, 5.0, 6.8, 1.7);
    hiddenLight.position.set(-9.0, 2.15, -8.6);
    this.hiddenRoomGroup.add(hiddenLight);

    this.hiddenSignMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.76),
      new THREE.MeshStandardMaterial({ map: this.textures.hiddenSignMap, roughness: 0.6 }),
    );
    this.hiddenSignMesh.position.set(-9.0, 1.88, -9.86);
    this.hiddenRoomGroup.add(this.hiddenSignMesh);
    const hiddenSideShelf = buildCorridorSpecimenShelf(this.mats);
    hiddenSideShelf.position.set(-11.45, 0, -8.1);
    hiddenSideShelf.rotation.y = Math.PI / 2;
    this.hiddenRoomGroup.add(hiddenSideShelf);
    const hiddenSideShelfE = buildCorridorSpecimenShelf(this.mats);
    hiddenSideShelfE.position.set(-6.55, 0, -8.1);
    hiddenSideShelfE.rotation.y = -Math.PI / 2;
    this.hiddenRoomGroup.add(hiddenSideShelfE);
    this.hiddenRoomGroup.add(
      buildCatenaryCable([-11.8, 2.45, -9.6], [-6.2, 2.4, -7.2], 0.42, this.mats.darkSteel, 0.016),
    );
    this.hiddenRoomGroup.visible = false;
    hosp.add(this.hiddenRoomGroup);

    // === 10. On-Demand Spatial-Folded Expansion Wings (Hidden until unlocked & selected!) ===
    this.expansionWingsRig = buildExpansionWings(this.scene, this.mats, this.textures);
    this.spatialSeamMats.push(...this.expansionWingsRig.seamMats);
    for (const theme of ['morgue', 'manor', 'lab'] as const) {
      this.portalRigs.push(this.expansionWingsRig.venues[theme].exitPortal);
    }
    this.expansionAnimator = new ExpansionAndStaffAnimator(this.scene, this.expansionWingsRig);
    this.expansionAnimator.onSoundTrigger = (kind) => this.callbacks.onSoundTrigger?.(kind);
    this.cityStreetFrontage = new CityStreetFrontage(this.scene);
    // #02 Clickable 3D Prop Trigger Rings
    this.hotspotGroup.name = 'v60_prop_hotspots';
    for (const h of INTERACTIVE_PROP_HOTSPOTS) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.65, 20),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(h.x, 0.08, h.z);
      ring.userData = { propId: h.id, venueTheme: h.venueTheme };
      this.hotspotGroup.add(ring);
      this.hotspotMeshes.push(ring);
    }
    this.scene.add(this.hotspotGroup);
    this.onPointerDownBound = (e: PointerEvent) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    // v16.2: Initialize 3D Anomaly Container, Selection Ring & Atmospheric Dust Motes
    this.anomalyGroup.name = 'v16_2_phantom_anomalies';
    this.scene.add(this.anomalyGroup);
    this.shockwaveGeo = new THREE.RingGeometry(0.32, 0.56, 28);

    const selRingGeo = new THREE.RingGeometry(0.42, 0.56, 24);
    const selRingMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.selectedGuestRing = new THREE.Mesh(selRingGeo, selRingMat);
    this.selectedGuestRing.rotation.x = -Math.PI / 2;
    this.selectedGuestRing.position.y = 0.05;
    this.selectedGuestRing.visible = false;
    this.scene.add(this.selectedGuestRing);
    // v16.3 Emergency Red Breathing Light for Blackout Surge contrast
    this.emergencyRedLight = new THREE.PointLight(0xef4444, 0, 26, 1.5);
    this.emergencyRedLight.position.set(0, 4.2, 0);
    this.scene.add(this.emergencyRedLight);

    // v16.3 Subtle 3D Hover Highlight Ring for interactive hotspots
    this.hoverHighlightRing = new THREE.Mesh(
      new THREE.RingGeometry(0.54, 0.7, 24),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.hoverHighlightRing.rotation.x = -Math.PI / 2;
    this.hoverHighlightRing.position.y = 0.07;
    this.hoverHighlightRing.visible = false;
    this.scene.add(this.hoverHighlightRing);

    const dustCount = this.isSoftwareGl ? 60 : 140;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.sin(i * 12.9898) * 0.5) * 34;
      dustPos[i * 3 + 1] = 0.5 + ((i * 0.37) % 3.6);
      dustPos[i * 3 + 2] = -14 + ((i * 1.73) % 40);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xa7f3d0,
      size: 0.085,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.scene.add(this.dustPoints);

    this.onPointerUpBound = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6 || performance.now() - this.pointerDownPos.t > 280) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      this.raycaster.setFromCamera(ndc, this.camera);

      // Priority 0 (v16.7): Clickable 3D Rift Boss Core
      const rbGroup = this.expansionAnimator?.livingStageV166?.riftBossGroup;
      if (this.callbacks.onStrikeRiftBoss && rbGroup && rbGroup.visible) {
        const rbHits = this.raycaster.intersectObjects([rbGroup], true);
        if (rbHits.length > 0) {
          this.triggerShockwave(rbHits[0].point.x, rbHits[0].point.z, 0xfb7185);
          this.callbacks.onStrikeRiftBoss();
          return;
        }
      }

      // Priority 1: Clickable 3D Phantom Anomaly Orbs
      if (this.callbacks.onCaptureAnomaly && this.anomalyMeshes.size > 0) {
        const anomalyRoots = Array.from(this.anomalyMeshes.values());
        const anHits = this.raycaster.intersectObjects(anomalyRoots, true);
        if (anHits.length > 0) {
          let cur: THREE.Object3D | null = anHits[0].object;
          while (cur && !cur.userData?.anomalyId) cur = cur.parent;
          const anomalyId = cur?.userData?.anomalyId as string | undefined;
          if (anomalyId) {
            this.triggerShockwave(anHits[0].point.x, anHits[0].point.z, 0x38bdf8);
            this.callbacks.onCaptureAnomaly(anomalyId);
            return;
          }
        }
      }

      // Priority 2: Clickable 3D Prop Hotspots
      if (this.callbacks.onClickPropHotspot) {
        const visibleRings = this.hotspotMeshes.filter((m) => m.visible);
        const hits = this.raycaster.intersectObjects(visibleRings, false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData as { propId?: string; venueTheme?: VenueThemeId };
          if (ud.propId && ud.venueTheme) {
            this.triggerShockwave(hits[0].point.x, hits[0].point.z, 0xf59e0b);
            this.callbacks.onClickPropHotspot(ud.venueTheme, ud.propId);
            this.triggerShockwave(hits[0].object.position.x, hits[0].object.position.z, 0x34d399);
            return;
          }
        }
      }

      // Priority 3: Clickable 3D Guest Actors (Guest Inspector)
      if (this.callbacks.onSelectGuest && this.guestRigs.size > 0) {
        const guestRoots: THREE.Object3D[] = [];
        for (const rig of this.guestRigs.values()) guestRoots.push(rig.root);
        const gHits = this.raycaster.intersectObjects(guestRoots, true);
        if (gHits.length > 0) {
          let cur: THREE.Object3D | null = gHits[0].object;
          while (cur && !cur.userData?.guestId) cur = cur.parent;
          const guestId = cur?.userData?.guestId as string | undefined;
          if (guestId) {
            this.callbacks.onSelectGuest(guestId);
            return;
          }
        }
      }
    };
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUpBound);

    // === 9. Souvenir Booth inside Hub Lobby South-West exit path (appears when biz_souvenir unlocked) ===
    this.souvenirBooth = new THREE.Group();
    const boothCounter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 0.7), this.mats.agedWood);
    boothCounter.position.set(-7.6, 0.475, 24.2);
    this.souvenirBooth.add(boothCounter);
    const boothCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.94), this.mats.lampShadeWarm);
    boothCanopy.position.set(-7.6, 2.08, 24.2);
    this.souvenirBooth.add(boothCanopy);
    const boothSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.88, 0.54),
      new THREE.MeshStandardMaterial({ map: this.textures.souvenirSignMap, roughness: 0.45 }),
    );
    boothSign.position.set(-7.6, 2.1, 23.71);
    boothSign.rotation.y = Math.PI;
    this.souvenirBooth.add(boothSign);
    const boothSignFront = new THREE.Mesh(
      new THREE.PlaneGeometry(1.88, 0.54),
      new THREE.MeshStandardMaterial({ map: this.textures.souvenirSignMap, roughness: 0.45 }),
    );
    boothSignFront.position.set(-7.6, 2.1, 24.69);
    this.souvenirBooth.add(boothSignFront);
    for (const bx of [-8.48, -6.72]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.08, 8), this.mats.chromeMetal);
      p.position.set(bx, 1.04, 24.2);
      this.souvenirBooth.add(p);
    }
    // Stocked souvenir pass boxes & hot drink thermos cups on counter
    for (let k = 0; k < 4; k++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.14, 8), this.mats.warmEmissive);
      cup.position.set(-8.15 + k * 0.22, 1.02, 24.22);
      this.souvenirBooth.add(cup);
    }
    const merchBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.34), this.mats.paperSheet);
    merchBox.position.set(-7.05, 1.06, 24.2);
    this.souvenirBooth.add(merchBox);
    this.souvenirBooth.visible = false;
    this.scene.add(this.souvenirBooth);
  }

  /**
   * Builds REAL physical 3D hardware & scene props for EVERY upgrade in UPGRADE_CATALOG so buying any
   * upgrade visibly installs tangible equipment, lighting fixtures, emitters, signage, or props in 3D!
   */
  private buildUpgradeVisuals(): void {
    const registerUpgrade = (id: string, group: THREE.Group, inHub = false) => {
      group.visible = false;
      (inHub ? this.scene : this.hospitalWorldGroup).add(group);
      this.upgradeGroups.set(id, group);
    };

    // 1. atmo_lighting: Bright layered cold-green twin fluorescent fixtures + Archive warm uplight halo
    const gLight = new THREE.Group();
    const brightGreenMat = new THREE.MeshStandardMaterial({
      color: 0xa7f3d0,
      emissive: 0x34d399,
      emissiveIntensity: 1.85,
      roughness: 0.2,
    });
    const extraLampCoords: [number, number, number][] = [
      [-8.8, 2.52, 4.4],
      [-2.0, 2.52, 4.4],
      [4.2, 2.52, 4.4],
      [-3.0, 2.52, -1.6],
      [4.5, 2.52, -1.6],
      [9.15, 2.52, 4.4],
    ];
    for (const [lx, ly, lz] of extraLampCoords) {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.26), this.mats.darkSteel);
      housing.position.set(lx, ly + 0.04, lz);
      gLight.add(housing);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.055, 0.16), brightGreenMat);
      bar.position.set(lx, ly, lz);
      gLight.add(bar);
    }
    const warmRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.35, 24),
      new THREE.MeshBasicMaterial({
        color: 0xffc670,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );
    warmRing.rotation.x = -Math.PI / 2;
    warmRing.position.set(11.1, 0.028, -2.0);
    gLight.add(warmRing);
    registerUpgrade('atmo_lighting', gLight);

    // 2. atmo_fog_1: 4 physical low-pressure floor fog emitter units (paired with Tier 1 billowing white mist!)
    const gFog1 = new THREE.Group();
    const emitterPlacements: [number, number, number][] = [
      [-1.4, 2.38, 0],
      [5.4, 2.38, 0],
      [3.1, -0.2, Math.PI / 2],
      [-5.1, 13.5, Math.PI],
    ];
    for (const [ex, ez, ry] of emitterPlacements) {
      const unit = buildFogEmitterUnit(this.mats);
      unit.position.set(ex, 0, ez);
      unit.rotation.y = ry;
      gFog1.add(unit);
    }
    registerUpgrade('atmo_fog_1', gFog1);

    // 3. atmo_audio: 5 vintage 1980s wall-mounted PA loudspeakers with live red broadcast LEDs
    const gAudio = new THREE.Group();
    const speakerPlacements: [number, number, number, number][] = [
      [-5.8, 2.24, 15.95, Math.PI],
      [-7.1, 2.24, 2.15, 0],
      [1.2, 2.24, 2.15, 0],
      [-1.5, 2.24, 1.85, Math.PI],
      [12.5, 2.24, 1.85, Math.PI],
    ];
    for (const [sx, sy, sz, ry] of speakerPlacements) {
      const sp = buildPaSpeaker(this.mats);
      sp.group.position.set(sx, sy, sz);
      sp.group.rotation.y = ry;
      gAudio.add(sp.group);
      this.paSpeakerLedMats.push(sp.ledMat);
    }
    registerUpgrade('atmo_audio', gAudio);

    // 4. atmo_fog_2: 2 heavy pressurized cryo-fog canister racks (paired with Tier 2 full-venue white mist!)
    const gFog2 = new THREE.Group();
    const cryo1 = buildCryoCanisterRack(this.mats);
    cryo1.position.set(8.65, 0, -2.1);
    cryo1.rotation.y = Math.PI / 2;
    gFog2.add(cryo1);
    const cryo2 = buildCryoCanisterRack(this.mats);
    cryo2.position.set(17.95, 0, -4.9);
    cryo2.rotation.y = -Math.PI / 4;
    gFog2.add(cryo2);
    registerUpgrade('atmo_fog_2', gFog2);

    // 5. atmo_wear: Extra spilled medical dossiers, abandoned slippers, leaning rusty IV pole & nurse props
    const gWear = new THREE.Group();
    const extraSlippers1 = buildSlipperPair(this.mats);
    extraSlippers1.position.set(-1.3, 0, -2.7);
    extraSlippers1.rotation.y = 0.65;
    gWear.add(extraSlippers1);
    const extraSlippers2 = buildSlipperPair(this.mats);
    extraSlippers2.position.set(5.4, 0, -1.9);
    extraSlippers2.rotation.y = -0.4;
    gWear.add(extraSlippers2);
    const leaningIv = buildIvStand(this.mats);
    leaningIv.position.set(1.3, 0, 2.75);
    leaningIv.rotation.z = 0.24;
    gWear.add(leaningIv);
    const extraStacks: [number, number][] = [
      [-9.8, 3.2],
      [2.6, 5.6],
      [9.9, -3.2],
      [-7.4, -2.4],
    ];
    for (const [bx, bz] of extraStacks) {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.34), this.mats.paperSheet);
      stack.position.set(bx, 0.11, bz);
      stack.rotation.y = bx * 0.7;
      gWear.add(stack);
      const folder = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.28), this.mats.agedWood);
      folder.position.set(bx + 0.05, 0.25, bz - 0.04);
      folder.rotation.y = -bx * 0.5;
      gWear.add(folder);
    }
    registerUpgrade('atmo_wear', gWear);

    // 6. scare_wheelchair: Recessed twin steel floor track + pneumatic winch box + amber armed LED
    const gWheel = buildWheelchairTrackRig(this.mats);
    registerUpgrade('scare_wheelchair', gWheel);

    // 7. scare_icu_monitor: Red emergency rotating strobe beacon & alarm unit mounted on ICU window sill
    const gIcu = new THREE.Group();
    const icuStrobe = buildIcuStrobeRig(this.mats);
    icuStrobe.group.position.set(6.55, 0.86, 2.15);
    gIcu.add(icuStrobe.group);
    this.icuStrobeMat = icuStrobe.strobeMat;
    registerUpgrade('scare_icu_monitor', gIcu);

    // 8. scare_linen_popup: Armored pneumatic floor hatch + hazard trim behind Linen carts
    const gLinenPop = new THREE.Group();
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.95), this.mats.darkSteel);
    hatch.position.set(13.15, 0.03, 5.1);
    gLinenPop.add(hatch);
    const hazTrim = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.28),
      new THREE.MeshStandardMaterial({ map: this.textures.hazardStripeMap, roughness: 0.7 }),
    );
    hazTrim.rotation.x = -Math.PI / 2;
    hazTrim.rotation.z = Math.PI / 2;
    hazTrim.position.set(12.56, 0.025, 5.1);
    gLinenPop.add(hazTrim);
    registerUpgrade('scare_linen_popup', gLinenPop);

    // 9. scare_archive_flash: Twin industrial xenon strobe flash tripods flanking Archive rear cabinets
    const gFlash = new THREE.Group();
    for (const [fx, fz, ry] of [
      [8.55, -4.4, 0.45],
      [13.45, -2.5, -0.55],
    ] as [number, number, number][]) {
      const rig = buildArchiveStrobeRig(this.mats);
      rig.group.position.set(fx, 0, fz);
      rig.group.rotation.y = ry;
      gFlash.add(rig.group);
      this.archiveStrobeBulbMats.push(rig.bulbMat);
    }
    registerUpgrade('scare_archive_flash', gFlash);

    // 10. guide_corridor_signs: Glowing green reflective directional floor arrows along the entire one-way path
    const gGuideSigns = new THREE.Group();
    const arrowMat = new THREE.MeshStandardMaterial({
      map: this.textures.corridorArrowMap,
      emissive: 0x34d399,
      emissiveIntensity: 0.75,
      transparent: true,
      roughness: 0.4,
    });
    const arrowGeo = new THREE.PlaneGeometry(0.76, 0.76);
    arrowGeo.rotateX(-Math.PI / 2);
    // rotY = 0 points North (-Z), -PI/2 points East (+X), PI points South (+Z)
    const arrowSpots: [number, number, number][] = [
      [-8.8, 5.4, 0],
      [-8.8, 2.8, 0],
      [-6.8, -1.1, -Math.PI / 2],
      [-1.6, -1.1, -Math.PI / 2],
      [2.8, -1.1, -Math.PI / 2],
      [3.75, 2.8, Math.PI],
      [6.4, 4.25, -Math.PI / 2],
      [9.15, 3.4, 0],
    ];
    for (const [ax, az, ry] of arrowSpots) {
      const dec = new THREE.Mesh(arrowGeo, arrowMat);
      dec.position.set(ax, 0.028, az);
      dec.rotation.y = ry;
      gGuideSigns.add(dec);
    }
    registerUpgrade('guide_corridor_signs', gGuideSigns);

    // 11. guide_pharmacy_hints: Overhead glowing cyan prescription lightbox & UV sorting rail in Pharmacy
    const gPharmHints = new THREE.Group();
    const lightbox = buildPharmacyLightbox(this.mats);
    lightbox.position.set(-9.4, 1.82, -3.55);
    gPharmHints.add(lightbox);
    registerUpgrade('guide_pharmacy_hints', gPharmHints);

    // 12. guide_medical_clues: 3 illuminated amber medical clue dossier stands across Triage, Ward, and Archive
    const gClues = new THREE.Group();
    for (const [cx, cz, ry] of [
      [-6.7, 3.2, -0.55],
      [-0.8, 1.35, Math.PI],
      [9.2, -2.4, 0.65],
    ] as [number, number, number][]) {
      const stand = buildClueStand(this.mats);
      stand.position.set(cx, 0, cz);
      stand.rotation.y = ry;
      gClues.add(stand);
    }
    registerUpgrade('guide_medical_clues', gClues);

    // 13. biz_charter: Plush crimson-gold VIP velvet carpet runner & illuminated VIP standee in Hub Lobby
    const gCharter = buildVipCharterSetup(this.mats, this.textures.vipCharterSignMap);
    registerUpgrade('biz_charter', gCharter, true);

    // 14. special_hidden_tape: Glowing crimson-gold "04號手術室" master tape case & glowing red magnetic reels on Archive desk
    const gTape = new THREE.Group();
    const caseMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0xdc2626,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      metalness: 0.7,
      roughness: 0.25,
    });
    const masterCase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.32), caseMat);
    masterCase.position.set(11.68, 0.88, -1.78);
    masterCase.rotation.y = -0.25;
    gTape.add(masterCase);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.34), goldMat);
    trim.position.set(11.68, 0.94, -1.78);
    trim.rotation.y = -0.25;
    gTape.add(trim);
    for (const rx of [-0.22, 0.06]) {
      const glowReel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 16), caseMat);
      glowReel.rotation.x = Math.PI / 2;
      glowReel.position.set(11.1 + rx, 0.99, -2.02);
      gTape.add(glowReel);
    }
    registerUpgrade('special_hidden_tape', gTape);

    // 15. special_ultimate_rig: High-voltage pulsing cyan breaker rack in Main Corridor
    const gUlt = new THREE.Group();
    const breakerRig = buildUltimateBreakerRig(this.mats);
    breakerRig.group.position.set(1.5, 0, 2.38);
    gUlt.add(breakerRig.group);
    this.ultimateArcMat = breakerRig.arcMat;
    registerUpgrade('special_ultimate_rig', gUlt);
  }

  /**
   * InstancedMesh dense clutter (v0.5):
   * - Clean Hub Lobby floor (ZERO scattered papers/debris inside Central Hub!)
   * - 245 scattered medical charts, prescription slips & files inside Hospital, Entry & Exit Corridors
   * - 150 pharmacy labeled bottles & medicine boxes packed across iron shelves
   * - 72 floor rubble, broken tile chips & abandoned medical cloth strips inside Hospital
   */
  private buildInstancedClutter(): void {
    // 1. Scattered Papers & Medical Charts (strictly inside Hospital, Bent Entry Corridor & Bent Exit Corridor — NONE in Hub!)
    const paperCount = 245;
    const paperGeo = new THREE.PlaneGeometry(0.24, 0.32);
    paperGeo.rotateX(-Math.PI / 2);
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    });
    const paperInst = new THREE.InstancedMesh(paperGeo, paperMat, paperCount);
    paperInst.frustumCulled = false;

    for (let i = 0; i < paperCount; i++) {
      const r1 = Math.sin(i * 19.37) * 43758.5453;
      const u1 = r1 - Math.floor(r1);
      const r2 = Math.sin(i * 47.91) * 24634.6345;
      const u2 = r2 - Math.floor(r2);
      const r3 = Math.sin(i * 83.13) * 19384.2123;
      const u3 = r3 - Math.floor(r3);

      let x = -11.4 + u1 * 24.8;
      let z = -5.5 + u2 * 13.0;
      if (i >= 195 && i < 225) {
        // Scattered old charts along the 3 segments of the bent Hospital Entry Corridor
        const seg = (i - 195) % 3;
        if (seg === 0) {
          x = -9.9 + u1 * 5.7;
          z = 14.1 + u2 * 1.8;
        } else if (seg === 1) {
          x = -6.1 + u1 * 2.0;
          z = 10.2 + u2 * 3.8;
        } else {
          x = -9.9 + u1 * 5.7;
          z = 10.1 + u2 * 1.8;
        }
      } else if (i >= 225) {
        // Scattered exit folders along the Bent Exit Corridor (X 14.2..18.1, Z -5.2..1.6)
        if (i % 2 === 0) {
          x = 14.3 + u1 * 3.8;
          z = -5.1 + u2 * 1.8;
        } else {
          x = 16.2 + u1 * 1.9;
          z = -3.4 + u2 * 4.8;
        }
      }
      const y = 0.022 + (i % 5) * 0.002;
      _euler.set(0, u3 * Math.PI * 2, 0);
      _quat.setFromEuler(_euler);
      const sc = 0.8 + u3 * 0.45;
      _scale.set(sc, 1, sc);
      _vec3A.set(x, y, z);
      _mat4.compose(_vec3A, _quat, _scale);
      paperInst.setMatrixAt(i, _mat4);

      const tint = i % 4 === 0 ? 0xc2b28f : i % 3 === 0 ? 0xd8d3c1 : 0xb8bfb6;
      _color.setHex(tint);
      paperInst.setColorAt(i, _color);
    }
    paperInst.instanceMatrix.needsUpdate = true;
    if (paperInst.instanceColor) paperInst.instanceColor.needsUpdate = true;
    paperInst.computeBoundingSphere();
    this.hospitalWorldGroup.add(paperInst);

    // 2. Pharmacy Shelves packed with bottles & vials
    const bottleCount = 150;
    const bottleGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.14, 8);
    const bottleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.15,
    });
    const bottleInst = new THREE.InstancedMesh(bottleGeo, bottleMat, bottleCount);
    bottleInst.frustumCulled = false;

    const shelfAnchors: [number, number][] = [
      [-11.4, -3.8],
      [-11.4, -0.8],
      [-6.6, -4.15],
    ];
    const bottleColors = [0x8c4f21, 0x3f7a68, 0xc7c2b0, 0x5d7a8c, 0x7c3b36];

    for (let i = 0; i < bottleCount; i++) {
      const sIdx = i % 3;
      const level = Math.floor(i / 3) % 5;
      const col = Math.floor(i / 15) % 10;
      const [sx, sz] = shelfAnchors[sIdx];
      const jitter = ((i * 37) % 11) * 0.008 - 0.04;

      const x = sx + jitter;
      const y = 0.31 + level * 0.43;
      const z = sz - 0.82 + col * 0.18 + jitter;

      _quat.identity();
      const hScale = 0.78 + ((i * 13) % 7) * 0.08;
      _scale.set(1, hScale, 1);
      _vec3A.set(x, y, z);
      _mat4.compose(_vec3A, _quat, _scale);
      bottleInst.setMatrixAt(i, _mat4);

      _color.setHex(bottleColors[i % bottleColors.length]);
      bottleInst.setColorAt(i, _color);
    }
    bottleInst.instanceMatrix.needsUpdate = true;
    if (bottleInst.instanceColor) bottleInst.instanceColor.needsUpdate = true;
    bottleInst.computeBoundingSphere();
    this.hospitalWorldGroup.add(bottleInst);

    // 3. Floor rubble, broken tile chips & abandoned medical cloth strips (strictly inside Hospital, keeping Hub spotless!)
    const debrisCount = 72;
    const debrisGeo = new THREE.BoxGeometry(0.14, 0.04, 0.12);
    const debrisMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    const debrisInst = new THREE.InstancedMesh(debrisGeo, debrisMat, debrisCount);
    debrisInst.frustumCulled = false;

    for (let i = 0; i < debrisCount; i++) {
      const a = Math.sin(i * 91.7) * 12345.6;
      const b = Math.sin(i * 33.1) * 54321.2;
      const u = a - Math.floor(a);
      const v = b - Math.floor(b);
      const x = -11.3 + u * 24.5;
      const z = -5.4 + v * 12.6;
      _vec3A.set(x, 0.025, z);
      _euler.set(0, u * 6.28, 0);
      _quat.setFromEuler(_euler);
      _scale.set(0.6 + u * 1.1, 0.6 + v * 0.9, 0.6 + v * 1.1);
      _mat4.compose(_vec3A, _quat, _scale);
      debrisInst.setMatrixAt(i, _mat4);
      _color.setHex(i % 3 === 0 ? 0x4b5651 : i % 3 === 1 ? 0x5c4b42 : 0x76857f);
      debrisInst.setColorAt(i, _color);
    }
    debrisInst.instanceMatrix.needsUpdate = true;
    if (debrisInst.instanceColor) debrisInst.instanceColor.needsUpdate = true;
    debrisInst.computeBoundingSphere();
    this.hospitalWorldGroup.add(debrisInst);
  }

  /**
   * Tiered drifting ground-level white mist plumes:
   * - Tier 0: subtle Morgue Portal 04 frost wisps in Hub Lobby only
   * - Tier 1 (atmo_fog_1): 24 unmistakable rolling milky-white floor mist billows across Main Corridor, Ward, ICU & Entry Corridor
   * - Tier 2 (atmo_fog_2 / ultimate): 18 additional thick white mist billows across Pharmacy, Archive, Archive Passage & Exit Corridor
   * ZERO hospital floor fog appears before atmo_fog_1 is actually purchased!
   */
  private buildFogParticles(): void {
    const fogGeo = new THREE.PlaneGeometry(2.65, 2.65);
    fogGeo.rotateX(-Math.PI / 2);
    this.fogGeo = fogGeo;

    const addPlume = (x: number, y: number, z: number, scale: number, tier: 0 | 1 | 2, idx: number) => {
      const mat = new THREE.MeshBasicMaterial({
        map: this.textures.fogSpriteMap,
        color: tier === 0 ? 0xa5e6ff : 0xffffff,
        transparent: true,
        opacity: tier === 0 ? 0.36 : 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(fogGeo, mat);
      mesh.scale.set(scale, 1, scale);
      mesh.position.set(x, y, z);
      mesh.renderOrder = 4;
      mesh.visible = tier === 0;
      (tier === 0 ? this.scene : this.hospitalWorldGroup).add(mesh);
      this.fogSprites.push({
        mesh,
        baseX: x,
        baseY: y,
        baseZ: z,
        phase: idx * 0.77,
        speed: 0.24 + (idx % 4) * 0.07,
        tier,
      });
    };

    // 3D billboard vapor puffs rising directly out of fog emitter nozzles & curling into the air!
    const addBillowSprite = (x: number, y: number, z: number, size: number, tier: 1 | 2, idx: number) => {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.fogSpriteMap,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(size, size * 0.62, 1);
      sprite.position.set(x, y, z);
      sprite.renderOrder = 5;
      sprite.visible = false;
      this.hospitalWorldGroup.add(sprite);
      this.fogSprites.push({
        mesh: sprite,
        baseX: x,
        baseY: y,
        baseZ: z,
        phase: idx * 1.13,
        speed: 0.35 + (idx % 3) * 0.09,
        tier,
        isSprite: true,
      });
    };

    // Tier 0: Hub Portal 04 (04 停屍間) cold frost wisps
    addPlume(4.3, 0.14, 18.0, 0.9, 0, 0);
    addPlume(4.9, 0.18, 18.6, 0.84, 0, 1);

    // Tier 1 (atmo_fog_1): Distinct rolling white floor mist clouds across Main Corridor, ICU, Ward & Entry Corridor
    const tier1Spots: [number, number, number][] = [
      [-4.4, 4.3, 1.05],
      [-2.1, 4.9, 1.15],
      [0.4, 3.8, 1.12],
      [2.6, 5.1, 1.18],
      [5.4, 4.0, 1.14],
      [7.1, 5.1, 1.0],
      [-3.2, 5.6, 0.92],
      [1.2, 5.7, 0.96],
      [-4.2, -1.6, 1.04],
      [-1.0, -2.2, 1.08],
      [1.4, -1.2, 0.96],
      [3.8, -1.5, 1.12],
      [6.1, -2.3, 1.06],
      [4.9, -4.1, 0.94],
      [-2.4, -3.9, 0.96],
      [-8.8, 14.8, 0.86],
      [-5.2, 14.8, 0.88],
      [-5.2, 11.2, 0.88],
      [-8.8, 10.8, 0.86],
      [-8.8, 5.2, 0.95],
    ];
    tier1Spots.forEach(([x, z, sc], idx) => {
      addPlume(x, 0.14 + (idx % 3) * 0.08, z, sc, 1, idx + 10);
    });

    // Volumetric 3D white vapor plumes visibly billowing out of the 4 Tier-1 fog emitter nozzles & corridor floor!
    const tier1NozzlePlumes: [number, number, number, number][] = [
      [-4.1, 0.42, 3.0, 2.0],
      [-0.2, 0.45, 3.1, 2.3],
      [0.4, 0.52, 4.1, 2.4],
      [4.5, 0.45, 5.1, 2.2],
      [5.1, 0.52, 4.2, 2.3],
      [3.4, 0.45, -1.8, 2.1],
      [-2.2, 0.45, 4.4, 2.1],
      [-8.2, 0.42, 6.2, 1.9],
    ];
    tier1NozzlePlumes.forEach(([x, y, z, sz], idx) => {
      addBillowSprite(x, y, z, sz, 1, idx + 80);
    });

    // Tier 2 (atmo_fog_2): Full-venue mist expansion into Pharmacy, Archive Room, Archive Passage, Linen & Exit Corridor
    const tier2Spots: [number, number, number][] = [
      [-9.2, -1.0, 1.06],
      [-8.5, -3.8, 0.98],
      [-9.6, 0.4, 0.94],
      [9.2, 4.6, 0.96],
      [9.2, 2.8, 0.92],
      [12.0, 4.8, 1.0],
      [9.8, -0.6, 1.12],
      [11.6, -2.4, 1.18],
      [12.4, -4.0, 1.06],
      [10.2, -3.6, 1.08],
      [15.4, -4.1, 0.98],
      [17.5, -3.2, 0.98],
      [17.2, 0.2, 1.04],
      [15.3, -0.6, 1.02],
    ];
    tier2Spots.forEach(([x, z, sc], idx) => {
      addPlume(x, 0.16 + (idx % 3) * 0.09, z, sc, 2, idx + 40);
    });

    const tier2NozzlePlumes: [number, number, number, number][] = [
      [11.0, 0.48, -1.8, 2.3],
      [12.8, 0.44, -0.4, 2.0],
      [-8.6, 0.44, -2.2, 2.1],
      [16.8, 0.46, -1.6, 2.1],
    ];
    tier2NozzlePlumes.forEach(([x, y, z, sz], idx) => {
      addBillowSprite(x, y, z, sz, 2, idx + 100);
    });
  }

  /** v16.4: Toggle smooth Cinema Auto-Orbit Tour around current venue */
  public setCinemaTour(enabled: boolean): void {
    this.controls.autoRotate = enabled;
    this.controls.autoRotateSpeed = enabled ? 0.9 : 0;
  }

  public setCameraPreset(presetId: CameraPresetId, activeVenue?: VenueThemeId): void {
    this.currentPreset = presetId;
    const venue = activeVenue ?? this.callbacks.getState().activeVenue ?? 'hospital';
    const preset =
      presetId === 'overview'
        ? getVenueOverviewPreset(venue)
        : CAMERA_PRESETS.find((c) => c.id === presetId) ?? getVenueOverviewPreset(venue);
    this.desiredCamPos.set(...preset.position);
    this.desiredCamTarget.set(...preset.target);
    if (this.isSoftwareGl) {
      this.camera.position.copy(this.desiredCamPos);
      this.controls.target.copy(this.desiredCamTarget);
      this.controls.update();
      this.transitioningCam = false;
    } else {
      this.transitioningCam = true;
    }
  }

  public getCurrentPreset(): CameraPresetId {
    return this.currentPreset;
  }

  public snapToGameplayOverview(activeVenue?: VenueThemeId): void {
    this.setCameraPreset('overview', activeVenue);
  }

  private syncSceneWithState(state: GameState, dt: number): void {
    const metrics = computeVenueMetrics(state.purchasedUpgrades);
    const purchased = new Set(state.purchasedUpgrades);
    const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
    const isHospitalActive = activeVenue === 'hospital';

    // 0. True Spatial Folding Visibility: ONLY the active venue materializes behind its Hub North Portal Door!
    this.hospitalWorldGroup.visible = isHospitalActive;
    if (this.expansionWingsRig) {
      for (const theme of ['manor', 'lab', 'morgue'] as const) {
        this.expansionWingsRig.venues[theme].root.visible = activeVenue === theme;
      }
    }
    this.expansionAnimator?.update(state, this.elapsed);
    const propCds = state.consoleState?.propCooldowns ?? {};
    for (const m of this.hotspotMeshes) {
      const ud = m.userData as { propId: string; venueTheme: VenueThemeId };
      m.visible = ud.venueTheme === activeVenue;
      if (m.visible && m.material instanceof THREE.MeshBasicMaterial) {
        const onCd = (propCds[ud.propId] ?? 0) > 0;
        m.material.color.setHex(onCd ? 0xf59e0b : 0x34d399);
        m.material.opacity = onCd ? 0.25 : 0.45 + Math.sin(this.elapsed * 4) * 0.15;
      }
    }
    this.cityStreetFrontage?.update(state.weather ?? 'clear', dt, state.signboardLevel ?? 0, computeStreetQueueCount(state), Boolean(state.v3?.shuttleBusOwned), Boolean(state.v3?.streetPhotoSpotOwned), (state.v4?.levels?.v4_taxi_stand ?? 0) > 0, (state.v4?.levels?.v4_led_ticker ?? 0) > 0, Boolean(state.v5?.ownedUpgrades?.includes('v5_street_03') || state.v5?.ownedUpgrades?.includes('v5_street_08')), this.elapsed);

    // 1. Toggle physical room unlocks, Hub Portal states (ONLY active door open!) & upgrade hardware groups
    this.linenBarricade.visible = !metrics.linenUnlocked;
    this.hiddenRoomGroup.visible = metrics.hiddenRoomUnlocked;
    this.hiddenSignMesh.visible = metrics.hiddenRoomUnlocked && !this.cutawayState.north;
    this.souvenirBooth.visible = metrics.souvenirUnlocked;

    const hiddenTargetZ = metrics.hiddenRoomUnlocked ? this.hiddenSecretDoor.maxSlide : 0;
    this.hiddenSecretDoor.wallLeaf.position.z = THREE.MathUtils.damp(
      this.hiddenSecretDoor.wallLeaf.position.z,
      hiddenTargetZ,
      7,
      dt,
    );
    this.hiddenSecretDoor.statusMat.color.setHex(metrics.hiddenRoomUnlocked ? 0x34d399 : 0xef4444);
    this.hiddenSecretDoor.statusMat.emissive.setHex(metrics.hiddenRoomUnlocked ? 0x34d399 : 0xef4444);

    // Hub North Wall Portal Doors:
    // - Active venue door: OPEN (openGroup visible, solid wall backing hidden so corridor connects seamlessly!)
    // - Unlocked inactive door: STANDBY CLOSED (clean door leaf visible, solid wall backing visible)
    // - Locked venue door: SEALED BARRICADE (sealGroup visible, solid wall backing visible)
    const unlockedSet = new Set(state.unlockedVenues ?? ['hospital']);
    for (const theme of ['hospital', 'manor', 'lab', 'morgue'] as const) {
      const portalRig = this.hubPortalRigs[theme];
      const isActive = theme === activeVenue;
      const isUnlocked = unlockedSet.has(theme);
      if (portalRig) {
        portalRig.openGroup.visible = isActive;
        portalRig.standbyGroup.visible = !isActive && isUnlocked;
        portalRig.sealGroup.visible = !isActive && !isUnlocked;
      }
      const backing = this.hubDoorBackings[theme];
      if (backing) {
        backing.visible = !isActive;
      }
    }

    for (const [upgradeId, group] of this.upgradeGroups.entries()) {
      group.visible = purchased.has(upgradeId);
    }

    // Animate live hardware indicators on installed Hospital upgrades
    if (purchased.has('atmo_audio')) {
      const paPulse = 0.45 + 0.95 * (0.5 + 0.5 * Math.sin(this.elapsed * 3.4));
      for (const m of this.paSpeakerLedMats) {
        m.emissiveIntensity = paPulse;
      }
    }
    if (this.icuStrobeMat && purchased.has('scare_icu_monitor')) {
      this.icuStrobeMat.emissiveIntensity =
        state.props.icuAlarmTimer > 0
          ? 2.8 * (0.5 + 0.5 * Math.sin(this.elapsed * 26))
          : 0.65 + 0.4 * Math.sin(this.elapsed * 3.0);
    }
    if (purchased.has('scare_archive_flash')) {
      const strobeInt = state.props.archiveFlashTimer > 0 ? 3.8 : 0.65;
      for (const bm of this.archiveStrobeBulbMats) {
        bm.emissiveIntensity = strobeInt;
      }
    }
    if (this.ultimateArcMat && purchased.has('special_ultimate_rig')) {
      this.ultimateArcMat.emissiveIntensity =
        state.props.powerSurgeTimer > 0
          ? 3.4 * Math.abs(Math.sin(this.elapsed * 24))
          : 1.15 + 0.55 * Math.sin(this.elapsed * 5.2);
    }

    // 2. Dynamic lighting response (isolated cleanly to active venue so lights never cross-bleed!)
    const lightingBoost = purchased.has('atmo_lighting') ? 1.38 : 1.0;
    const surgeBlackout = state.props.powerSurgeTimer > 0;
    const flicker = 0.94 + Math.sin(this.elapsed * 19.0) * 0.04 + Math.sin(this.elapsed * 7.3) * 0.03;

    for (const mat of this.spatialSeamMats) {
      mat.uniforms.uTime.value = this.elapsed;
    }
    if (this.labBeaconMat) {
      this.labBeaconMat.emissiveIntensity = 0.25 + 1.15 * Math.pow(0.5 + 0.5 * Math.sin(this.elapsed * 4.2), 3);
    }
    if (this.expansionWingsRig) {
      const expGuests =
        activeVenue !== 'hospital' ? state.expansionRuns?.[activeVenue]?.guests ?? [] : [];
      const activeExpScare = expGuests.some((g) => !g.exited && (g.action === 'scared' || g.action === 'fleeing'));

      // Warning beacons: double strobe speed & intensity during Lab containment scare
      const labAlert = activeVenue === 'lab' && activeExpScare;
      const labPulse = labAlert
        ? 0.65 + 3.2 * Math.pow(0.5 + 0.5 * Math.sin(this.elapsed * 11.5), 2)
        : 0.35 + 2.1 * Math.pow(0.5 + 0.5 * Math.sin(this.elapsed * 4.6), 3);
      for (const bm of this.expansionWingsRig.beaconMats) {
        bm.emissiveIntensity = labPulse;
      }

      // Manor candlelight: rich warm amber normally, eerie blood-orange flare & whip on scare
      const manorScare = activeVenue === 'manor' && activeExpScare;
      const candleFlicker =
        activeVenue === 'manor'
          ? manorScare
            ? 8.2 + Math.sin(this.elapsed * 28.0) * 4.8 + Math.sin(this.elapsed * 13.5) * 2.2
            : 12.8 + Math.sin(this.elapsed * 7.5) * 1.15 + Math.sin(this.elapsed * 15.2) * 0.65
          : 0;
      for (const cl of this.expansionWingsRig.candleLights) {
        cl.intensity = candleFlicker;
        cl.color.setHex(manorScare ? 0xff5a1f : 0xf59e0b);
      }
      for (let i = 0; i < this.expansionWingsRig.candleFlames.length; i++) {
        const s = manorScare
          ? 1.12 + 0.42 * Math.sin(this.elapsed * 26.0 + i * 1.7)
          : 0.88 + 0.22 * Math.sin(this.elapsed * 11.4 + i * 1.7);
        this.expansionWingsRig.candleFlames[i].scale.set(1, s, 1);
      }

      // Morgue HV arc surge during cold-room / shock-prep scares
      if (activeVenue === 'morgue') {
        const hvSurge = activeExpScare
          ? 0.65 + 0.85 * Math.abs(Math.sin(this.elapsed * 32.0))
          : 1.0;
        for (const ml of this.expansionWingsRig.morgueLights) {
          ml.light.intensity = ml.baseIntensity * hvSurge;
        }
      }

      // Lab bio-specimens, alert lighting & live Actor Backstage patrol/lunge
      if (activeVenue === 'lab') {
        for (const sc of this.expansionWingsRig.specimenCores) {
          const bobAmp = labAlert ? 0.11 : 0.065;
          const bobSpeed = labAlert ? 3.4 : 1.35;
          sc.mesh.position.y = sc.baseY + Math.sin(this.elapsed * bobSpeed + sc.phase) * bobAmp;
          sc.mesh.rotation.y = this.elapsed * (labAlert ? 1.1 : 0.35) + sc.phase;
        }
        for (const ll of this.expansionWingsRig.labLights) {
          if (labAlert) {
            const strobe = 0.5 + 0.5 * Math.sin(this.elapsed * 12.0);
            ll.light.color.setHex(strobe > 0.55 ? 0xef4444 : ll.baseHex);
            ll.light.intensity = ll.baseIntensity * (0.75 + strobe * 0.55);
          } else {
            ll.light.color.setHex(ll.baseHex);
            ll.light.intensity = ll.baseIntensity;
          }
        }
        const actor = this.expansionWingsRig.labBackstageActor;
        const midZ = (actor.minZ + actor.maxZ) * 0.5;
        const halfSpan = (actor.maxZ - actor.minZ) * 0.5;
        const patrolWave = Math.sin(this.elapsed * 0.48);
        const patrolVel = Math.cos(this.elapsed * 0.48);
        const targetZ = midZ + patrolWave * halfSpan;
        const targetX = labAlert ? actor.baseX - 0.55 : actor.baseX;
        actor.root.position.x = THREE.MathUtils.damp(actor.root.position.x, targetX, 8, dt);
        actor.root.position.z = THREE.MathUtils.damp(actor.root.position.z, targetZ, 4, dt);
        const desiredRot = labAlert ? -Math.PI / 2 : patrolVel >= 0 ? 0 : Math.PI;
        let rotDiff = desiredRot - actor.root.rotation.y;
        while (rotDiff > Math.PI) rotDiff -= Math.PI * 2;
        while (rotDiff < -Math.PI) rotDiff += Math.PI * 2;
        actor.root.rotation.y += rotDiff * (1 - Math.exp(-8 * dt));
        const stride = Math.sin(this.elapsed * (labAlert ? 14 : 6.5));
        actor.leftLeg.rotation.x = labAlert ? 0.15 : stride * 0.45;
        actor.rightLeg.rotation.x = labAlert ? -0.15 : -stride * 0.45;
        actor.leftArm.rotation.x = labAlert ? -1.45 + stride * 0.18 : -stride * 0.35;
        actor.rightArm.rotation.x = labAlert ? -1.45 - stride * 0.18 : stride * 0.35;
      }

      for (const sp of this.expansionWingsRig.steamPlumes) {
        sp.mesh.position.x = sp.baseX + Math.sin(this.elapsed * sp.speed + sp.phase) * 0.42;
        sp.mesh.position.z = sp.baseZ + Math.cos(this.elapsed * sp.speed * 0.75 + sp.phase) * 0.36;
        sp.mesh.rotation.y = this.elapsed * 0.07 + sp.phase;
      }
      for (const theme of ['manor', 'lab', 'morgue'] as const) {
        const ep = this.expansionWingsRig.venues[theme].exitPortal;
        const pulse = theme === activeVenue ? (state.expansionRuns?.[theme]?.exitPortalPulse ?? 0) : 0;
        ep.vortexMat.uniforms.uTime.value = this.elapsed;
        ep.vortexMat.uniforms.uIntensity.value = 0.72 + pulse * 0.65;
        ep.rimMat.emissiveIntensity = 1.05 + pulse * 0.85;
        ep.portalLight.intensity = theme === activeVenue ? 6.0 + pulse * 6.5 : 0;
      }
    }
    if (this.pharmacyGuideMat) {
      const hintBoost = purchased.has('guide_pharmacy_hints') ? 0.55 : 0;
      const stageBoost = state.props.pharmacyStage === 2 ? 1.35 : state.props.pharmacyStage === 1 ? 0.85 : 0.35;
      this.pharmacyGuideMat.emissiveIntensity = stageBoost + hintBoost + Math.sin(this.elapsed * 3.0) * 0.12;
    }

    this.hubWarmLight.intensity = 15.5 + Math.sin(this.elapsed * 2.4) * 0.6;
    this.corridorLight.intensity = !isHospitalActive ? 0 : surgeBlackout ? 0.5 : 14 * lightingBoost * flicker;
    this.lobbyWarmLight.intensity = !isHospitalActive ? 0 : surgeBlackout ? 0.8 : 11.5 * lightingBoost * flicker;
    this.icuLight.intensity = !isHospitalActive
      ? 0
      : surgeBlackout
        ? 0.4
        : state.props.icuAlarmTimer > 0
          ? 15 * (0.5 + 0.5 * Math.sin(this.elapsed * 22))
          : 10 * lightingBoost;
    this.icuLight.color.setHex(state.props.icuAlarmTimer > 0 ? 0xff5a5a : 0x63d9c8);

    const tapeMood = state.props.archiveTapePlaying
      ? 0.65 + Math.sin(this.elapsed * 3.5) * 0.35
      : 1.0;
    this.archiveWarmLight.intensity = !isHospitalActive
      ? 0
      : surgeBlackout
        ? 1.2
        : 15 * tapeMood * (purchased.has('atmo_lighting') ? 1.2 : 1.0);

    const flashActive = isHospitalActive && state.props.archiveFlashTimer > 0;
    this.archiveFlashLight.intensity = flashActive
      ? 36 * Math.abs(Math.sin(this.elapsed * 28))
      : 0;
    this.archiveShadowFigure.visible = flashActive;

    // 3. Mechanical prop animations, Automatic Sliding Doors & Concealed Exit Wall-Door
    const targetWheelX = 6.7 - state.props.wheelchairPos * 2.5;
    this.wheelchair.position.x = THREE.MathUtils.damp(this.wheelchair.position.x, targetWheelX, 7, dt);

    const pharmSlide = state.props.pharmacyDoorOpen * this.pharmacyAutoDoor.maxSlide;
    this.pharmacyAutoDoor.leftLeaf.position.x = THREE.MathUtils.damp(
      this.pharmacyAutoDoor.leftLeaf.position.x,
      -this.pharmacyAutoDoor.leafHalfWidth - pharmSlide,
      10,
      dt,
    );
    this.pharmacyAutoDoor.rightLeaf.position.x = THREE.MathUtils.damp(
      this.pharmacyAutoDoor.rightLeaf.position.x,
      this.pharmacyAutoDoor.leafHalfWidth + pharmSlide,
      10,
      dt,
    );
    const pharmLedHex = state.props.pharmacyDoorUnlocked ? 0x22e3a8 : 0xef4444;
    this.pharmacyAutoDoor.statusMat.color.setHex(pharmLedHex);
    this.pharmacyAutoDoor.statusMat.emissive.setHex(pharmLedHex);

    const archSlide = state.props.archiveDoorOpen * this.archiveAutoDoor.maxSlide;
    this.archiveAutoDoor.leftLeaf.position.x = THREE.MathUtils.damp(
      this.archiveAutoDoor.leftLeaf.position.x,
      -this.archiveAutoDoor.leafHalfWidth - archSlide,
      10,
      dt,
    );
    this.archiveAutoDoor.rightLeaf.position.x = THREE.MathUtils.damp(
      this.archiveAutoDoor.rightLeaf.position.x,
      this.archiveAutoDoor.leafHalfWidth + archSlide,
      10,
      dt,
    );
    const archLedHex = state.props.archiveDoorUnlocked ? 0x22e3a8 : 0xef4444;
    this.archiveAutoDoor.statusMat.color.setHex(archLedHex);
    this.archiveAutoDoor.statusMat.emissive.setHex(archLedHex);

    const exitWallSlide = state.props.archiveExitWallOpen * this.exitWallDoor.maxSlide;
    this.exitWallDoor.wallLeaf.position.z = THREE.MathUtils.damp(
      this.exitWallDoor.wallLeaf.position.z,
      exitWallSlide,
      8,
      dt,
    );
    const exitWallLedHex = state.props.archiveExitWallUnlocked ? 0x22e3a8 : 0xef4444;
    this.exitWallDoor.statusMat.color.setHex(exitWallLedHex);
    this.exitWallDoor.statusMat.emissive.setHex(exitWallLedHex);

    // Spatial-Folding Hospital Exit Portal & Hub Far-Left Color-Matched Return Portal
    this.exitPortal.vortexMat.uniforms.uTime.value = this.elapsed;
    const exitIntensity = 0.72 + state.props.exitPortalPulse * 0.65;
    this.exitPortal.vortexMat.uniforms.uIntensity.value = exitIntensity;
    this.exitPortal.rimMat.emissiveIntensity = 1.05 + state.props.exitPortalPulse * 0.85;
    this.exitPortal.portalLight.intensity = isHospitalActive ? 6.0 + state.props.exitPortalPulse * 6.5 : 0;

    const activeExpRun = isHospitalActive ? null : state.expansionRuns?.[activeVenue] ?? null;
    const retTheme: VenueThemeId | null = isHospitalActive
      ? state.props.returnPortalTheme
      : activeExpRun && activeExpRun.returnPortalCharge > 0.01
        ? activeVenue
        : null;
    const retCharge = isHospitalActive
      ? state.props.returnPortalCharge
      : activeExpRun?.returnPortalCharge ?? 0;

    const targetPortalHex = retTheme ? THEME_PORTAL_COLORS[retTheme].hex : RETURN_PORTAL_IDLE_HEX;
    this.returnPortalColorTarget.setHex(targetPortalHex);
    this.returnPortalColorCur.lerp(this.returnPortalColorTarget, 1 - Math.exp(-5.5 * dt));

    this.hubReturnPortal.vortexMat.uniforms.uTime.value = this.elapsed;
    this.hubReturnPortal.vortexMat.uniforms.uColor.value.copy(this.returnPortalColorCur);
    this.hubReturnPortal.vortexMat.uniforms.uIntensity.value = 0.32 + retCharge * 1.05;
    this.hubReturnPortal.rimMat.color.copy(this.returnPortalColorCur);
    this.hubReturnPortal.rimMat.emissive.copy(this.returnPortalColorCur);
    this.hubReturnPortal.rimMat.emissiveIntensity = 0.55 + retCharge * 1.35;
    this.hubReturnPortal.seamMat.uniforms.uAccent.value.copy(this.returnPortalColorCur);
    this.hubReturnPortal.portalLight.color.copy(this.returnPortalColorCur);
    this.hubReturnPortal.portalLight.intensity = 3.2 + retCharge * 9.8;

    this.pharmacyVial.position.x = 0.55 - state.props.pharmacyVialSlide * 0.24;
    this.pharmacyDrawer.position.z = 0.16 + state.props.pharmacyCabinetOpen * 0.24;

    const targetPopupY = -1.5 + state.props.linenPopupHeight * 1.52;
    this.linenPopupRig.position.y = THREE.MathUtils.damp(this.linenPopupRig.position.y, targetPopupY, 12, dt);
    this.linenPopupRig.visible = this.linenPopupRig.position.y > -1.35;

    if (state.props.archiveTapePlaying) {
      this.reelLeft.rotation.y -= dt * 4.2;
      this.reelRight.rotation.y -= dt * 4.2;
    }

    // 4. Tiered Ground-Level White Fog System
    const fogLevel = metrics.fogLevel;
    const tapeFogBoost = state.props.archiveTapePlaying && fogLevel >= 2 ? 0.14 : 0;
    const surgeFogBoost = state.props.powerSurgeTimer > 0 && fogLevel >= 3 ? 0.16 : 0;
    for (const s of this.fogSprites) {
      const mat = s.mesh.material as THREE.MeshBasicMaterial | THREE.SpriteMaterial;
      if (s.tier === 0) {
        s.mesh.visible = true;
        s.mesh.position.x = s.baseX + Math.sin(this.elapsed * s.speed + s.phase) * 0.35;
        s.mesh.position.z = s.baseZ + Math.cos(this.elapsed * s.speed * 0.8 + s.phase) * 0.28;
        s.mesh.rotation.y = this.elapsed * 0.06 + s.phase;
        mat.opacity = 0.36;
        continue;
      }

      const active = fogLevel >= s.tier;
      s.mesh.visible = active;
      if (!active) {
        mat.opacity = 0;
        continue;
      }

      const baseOpacity = s.isSprite
        ? (s.tier === 1 ? 0.62 : 0.68)
        : (s.tier === 1 ? (fogLevel >= 2 ? 0.72 : 0.64) : 0.72);
      const targetOpacity = Math.min(0.88, baseOpacity + tapeFogBoost + surgeFogBoost);
      if (mat.opacity < 0.08) {
        mat.opacity = targetOpacity * 0.82;
      } else {
        mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 5.0, dt);
      }

      if (s.isSprite) {
        s.mesh.position.x = s.baseX + Math.sin(this.elapsed * s.speed + s.phase) * 0.45;
        s.mesh.position.z = s.baseZ + Math.cos(this.elapsed * s.speed * 0.7 + s.phase) * 0.38;
        s.mesh.position.y = s.baseY + Math.sin(this.elapsed * 1.15 + s.phase) * 0.1 + (tapeFogBoost > 0 ? 0.16 : 0);
        (mat as THREE.SpriteMaterial).rotation = this.elapsed * 0.1 + s.phase;
      } else {
        s.mesh.position.x = s.baseX + Math.sin(this.elapsed * s.speed + s.phase) * 0.62;
        s.mesh.position.z = s.baseZ + Math.cos(this.elapsed * s.speed * 0.8 + s.phase) * 0.48;
        s.mesh.position.y = s.baseY + Math.sin(this.elapsed * 0.9 + s.phase) * 0.07 + (tapeFogBoost > 0 ? 0.14 : 0);
        s.mesh.rotation.y = this.elapsed * 0.08 + s.phase;
      }
    }

    // 5. Update animated ICU ECG monitor CanvasTexture (~10Hz)
    this.ecgAccum += dt;
    if (this.ecgAccum >= 0.1) {
      this.ecgAccum = 0;
      drawEcgMonitorFrame(this.textures.ecgCtx, this.elapsed, state.props.icuAlarmTimer > 0);
      this.textures.ecgTexture.needsUpdate = true;
    }

    // 6. Synchronize articulated Guest 3D actors for the currently active venue
    const activeGuests = isHospitalActive
      ? state.guests
      : activeExpRun?.guests ?? [];
    const activeIds = new Set<string>();
    for (const guest of activeGuests) {
      if (guest.exited) continue;
      activeIds.add(guest.id);

      let rig = this.guestRigs.get(guest.id);
      if (!rig) {
        const roleTag = (guest as unknown as { specialRole?: string }).specialRole ?? guest.segment;
        rig = buildGuestActor(
          guest.shirtColor,
          guest.pantsColor,
          guest.hairColor,
          guest.hasFlashlight,
          this.mats,
          roleTag,
        );
        rig.root.userData.guestId = guest.id;
        // #01 v6.1 Attach 3D rain umbrella mesh (visible ONLY outside Z > 25.3 during rain/storm)
        const umb = new THREE.Mesh(
          new THREE.ConeGeometry(0.46, 0.2, 10),
          new THREE.MeshStandardMaterial({ color: 0x1e3a32, roughness: 0.55 }),
        );
        umb.name = 'guest_rain_umbrella';
        umb.position.set(0, 1.88, 0);
        umb.visible = Boolean(guest.carryingUmbrella);
        rig.root.add(umb);

        // v16.5 Articulated 3D Guest Accessories (Backpack, Flashlight Cone, VIP Crown, Streamer Ring-Light, Psychic Orb)
        const backpack = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.34, 0.14),
          new THREE.MeshStandardMaterial({ color: 0x1e2925, roughness: 0.72 }),
        );
        backpack.name = 'guest_v165_backpack';
        backpack.position.set(0, 1.06, -0.17);
        rig.root.add(backpack);

        if (guest.hasFlashlight) {
          const beamCone = new THREE.Mesh(
            new THREE.ConeGeometry(0.28, 1.25, 10, 1, true),
            new THREE.MeshBasicMaterial({
              color: 0xfef3c7,
              transparent: true,
              opacity: 0.14,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          );
          beamCone.name = 'guest_v165_beam';
          beamCone.rotation.x = Math.PI / 2;
          beamCone.position.set(0.18, 0.98, 0.72);
          rig.root.add(beamCone);
        }

        if (roleTag === 'vip') {
          const crown = new THREE.Mesh(
            new THREE.TorusGeometry(0.18, 0.025, 6, 16),
            new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
          );
          crown.name = 'guest_vip_crown';
          crown.rotation.x = Math.PI / 2;
          crown.position.set(0, 1.78, 0);
          rig.root.add(crown);
        }

        if (guest.streamer || roleTag === 'streamer') {
          const ringLight = new THREE.Mesh(
            new THREE.TorusGeometry(0.11, 0.018, 6, 14),
            new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
          );
          ringLight.name = 'guest_streamer_ring';
          ringLight.position.set(0.26, 1.38, 0.32);
          rig.root.add(ringLight);
        }

        if (roleTag === 'psychic') {
          const spiritOrb = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.08, 0),
            new THREE.MeshBasicMaterial({ color: 0xc084fc }),
          );
          spiritOrb.name = 'guest_psychic_orb';
          spiritOrb.position.set(-0.32, 1.48, 0.1);
          rig.root.add(spiritOrb);
        }
        rig.root.position.set(this.guestCoordX(guest.x), 0, this.guestCoordZ(guest.z));
        this.scene.add(rig.root);
        this.guestRigs.set(guest.id, rig);
      }

      const gx = this.guestCoordX(guest.x);
      const gz = this.guestCoordZ(guest.z);
      const prevX = rig.root.position.x;
      const prevZ = rig.root.position.z;
      const umbMesh = rig.root.getObjectByName('guest_rain_umbrella');
      if (umbMesh) umbMesh.visible = Boolean(guest.carryingUmbrella);
      const vipCrown = rig.root.getObjectByName('guest_vip_crown');
      if (vipCrown) vipCrown.position.y = 1.78 + Math.sin(this.elapsed * 3.2 + guest.x) * 0.04;
      const psychicOrb = rig.root.getObjectByName('guest_psychic_orb');
      if (psychicOrb) {
        psychicOrb.position.x = Math.cos(this.elapsed * 2.4 + guest.z) * 0.34;
        psychicOrb.position.z = Math.sin(this.elapsed * 2.4 + guest.z) * 0.34;
        psychicOrb.rotation.y = this.elapsed * 2.5;
      }
      rig.root.position.y = guest.action === 'scared' ? Math.abs(Math.sin(this.elapsed * 14)) * 0.14 : 0;
      const jumpDist = Math.hypot(gx - prevX, gz - prevZ);
      if (guest.justTeleported || jumpDist > 3.5) {
        rig.root.position.set(gx, 0, gz);
        rig.root.rotation.y = Number.isFinite(guest.rotationY) ? guest.rotationY : 0;
      } else {
        rig.root.position.x = THREE.MathUtils.damp(rig.root.position.x, gx, 12, dt);
        rig.root.position.z = THREE.MathUtils.damp(rig.root.position.z, gz, 12, dt);
      }

      let angleDiff = guest.rotationY - rig.root.rotation.y;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      rig.root.rotation.y += angleDiff * (1 - Math.exp(-10 * dt));

      const moved = jumpDist > 3.5 ? 0 : Math.hypot(rig.root.position.x - prevX, rig.root.position.z - prevZ);
      const isMoving = moved > 0.002;
      const isUrgentRun = guest.action === 'fleeing' || guest.action === 'evacuating';
      const phase = this.elapsed * (isUrgentRun ? 18.5 : 11.5) * state.speedMultiplier + guest.x * 2 + guest.z;

      // Reset secondary posture axes smoothly before applying action pose
      rig.bodyGroup.rotation.x = THREE.MathUtils.damp(rig.bodyGroup.rotation.x, 0, 10, dt);
      rig.leftArm.rotation.z = THREE.MathUtils.damp(rig.leftArm.rotation.z, 0, 10, dt);
      rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, 0, 10, dt);
      rig.headGroup.rotation.set(
        THREE.MathUtils.damp(rig.headGroup.rotation.x, 0, 10, dt),
        THREE.MathUtils.damp(rig.headGroup.rotation.y, 0, 10, dt),
        THREE.MathUtils.damp(rig.headGroup.rotation.z, 0, 10, dt),
      );
      rig.flashCone.rotation.z = Math.sin(this.elapsed * 2.1 + guest.x) * 0.16;

      if (isMoving) {
        const stride = Math.sin(phase);
        const legAmp = isUrgentRun ? 0.82 : 0.55;
        rig.leftLeg.rotation.x = stride * legAmp;
        rig.rightLeg.rotation.x = -stride * legAmp;
        rig.leftArm.rotation.x = -stride * (isUrgentRun ? 0.72 : 0.42);
        rig.rightArm.rotation.x = guest.hasFlashlight ? -0.58 + stride * 0.14 : stride * 0.35;
        rig.bodyGroup.position.y = Math.abs(stride) * (isUrgentRun ? 0.07 : 0.045);
      } else {
        rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 10, dt);
        rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 10, dt);
        rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, 0, 10, dt);
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, guest.hasFlashlight ? -0.52 : 0, 10, dt);
        rig.bodyGroup.position.y = THREE.MathUtils.damp(rig.bodyGroup.position.y, 0, 10, dt);
      }

      // Expressive 12-action character pose system
      switch (guest.action) {
        case 'registering': {
          rig.bodyGroup.scale.set(1, 1, 1);
          rig.bodyGroup.rotation.x = 0.12;
          rig.rightArm.rotation.x = -0.82 + Math.sin(this.elapsed * 7.5) * 0.14;
          rig.leftArm.rotation.x = -0.45;
          rig.headGroup.rotation.x = 0.24 + Math.sin(this.elapsed * 3.2) * 0.06;
          break;
        }
        case 'investigating': {
          rig.bodyGroup.scale.set(1, 0.97, 1);
          rig.bodyGroup.rotation.x = 0.2;
          rig.headGroup.rotation.y = Math.sin(this.elapsed * 2.4 + guest.z) * 0.48;
          rig.headGroup.rotation.x = 0.16;
          rig.rightArm.rotation.x = -0.95;
          rig.rightArm.rotation.z = Math.sin(this.elapsed * 2.4 + guest.z) * 0.24;
          rig.flashCone.rotation.z = Math.sin(this.elapsed * 2.4 + guest.z) * 0.36;
          break;
        }
        case 'solving': {
          rig.bodyGroup.scale.set(1, 0.96, 1);
          rig.bodyGroup.rotation.x = 0.16;
          rig.leftArm.rotation.x = -0.92 + Math.sin(this.elapsed * 6.5) * 0.2;
          rig.rightArm.rotation.x = -0.92 - Math.sin(this.elapsed * 6.5) * 0.2;
          rig.headGroup.rotation.x = 0.24;
          rig.headGroup.rotation.y = Math.sin(this.elapsed * 2.1) * 0.18;
          break;
        }
        case 'scared': {
          const shiver = Math.sin(this.elapsed * 34) * 0.1;
          rig.bodyGroup.scale.set(1.07, 0.9, 1.07);
          rig.bodyGroup.rotation.x = -0.14;
          rig.leftArm.rotation.x = -1.75 + shiver;
          rig.rightArm.rotation.x = -1.75 - shiver;
          rig.leftArm.rotation.z = -0.28;
          rig.rightArm.rotation.z = 0.28;
          rig.headGroup.rotation.y = shiver * 1.6;
          break;
        }
        case 'fleeing': {
          const panicWave = Math.sin(this.elapsed * 26) * 0.14;
          rig.bodyGroup.scale.set(1.04, 0.94, 1.04);
          rig.bodyGroup.rotation.x = 0.24;
          rig.leftArm.rotation.x = -1.35 + panicWave;
          rig.rightArm.rotation.x = -1.35 - panicWave;
          rig.headGroup.rotation.y = Math.sin(this.elapsed * 7.0) * 0.55;
          break;
        }
        case 'photographing': {
          rig.bodyGroup.scale.set(1, 1, 1);
          rig.bodyGroup.rotation.x = 0.05;
          rig.leftArm.rotation.x = -1.28;
          rig.rightArm.rotation.x = -1.28;
          rig.leftArm.rotation.z = 0.26;
          rig.rightArm.rotation.z = -0.26;
          rig.headGroup.rotation.z = 0.12;
          break;
        }
        case 'stuck': {
          rig.bodyGroup.scale.set(1, 1, 1);
          rig.rightArm.rotation.x = -1.38 + Math.sin(this.elapsed * 4.0) * 0.08;
          rig.rightArm.rotation.z = -0.22;
          rig.leftArm.rotation.x = -0.22;
          rig.leftArm.rotation.z = -0.32;
          rig.headGroup.rotation.y = Math.sin(this.elapsed * 4.4) * 0.42;
          rig.headGroup.rotation.z = Math.cos(this.elapsed * 2.2) * 0.12;
          break;
        }
        case 'listening': {
          rig.bodyGroup.scale.set(1, 0.97, 1);
          rig.bodyGroup.rotation.x = 0.14;
          rig.rightArm.rotation.x = -1.45;
          rig.rightArm.rotation.z = -0.18;
          rig.leftArm.rotation.x = -0.32;
          rig.headGroup.rotation.z = 0.26;
          rig.headGroup.rotation.y = -0.22;
          break;
        }
        case 'portal_transit': {
          const warp = Math.sin(this.elapsed * 18) * 0.06;
          rig.bodyGroup.scale.set(0.86 + warp, 1.15 - warp, 0.86 + warp);
          rig.leftArm.rotation.x = -0.25;
          rig.rightArm.rotation.x = -0.25;
          rig.leftArm.rotation.z = 0.16;
          rig.rightArm.rotation.z = -0.16;
          break;
        }
        case 'evacuating': {
          rig.bodyGroup.scale.set(1.03, 0.96, 1.03);
          rig.bodyGroup.rotation.x = 0.2;
          rig.leftArm.rotation.x = -1.05;
          rig.rightArm.rotation.x = -0.95;
          rig.headGroup.rotation.y = Math.sin(this.elapsed * 5.2) * 0.65;
          break;
        }
        case 'walking':
        default: {
          rig.bodyGroup.scale.set(1, 1, 1);
          rig.headGroup.rotation.y = Math.sin(this.elapsed * 1.6 + guest.x) * 0.16;
          break;
        }
      }

      (rig.cameraFlash.material as THREE.MeshBasicMaterial).opacity = Math.max(0, guest.flashPulse * 0.85);
    }

    for (const [id, rig] of this.guestRigs.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(rig.root);
        // 經過 disposeGuestRig 釋放雨傘網格幾何/材質，再回收演員自有資源，避免移除路徑洩漏
        this.disposeGuestRig(rig);
        this.guestRigs.delete(id);
      }
    }
  }

  private updateCamera(mode: AppMode, dt: number): void {
    if (mode === 'title') {
      // Live world cinematic flyover spline showcasing Spatial-Folding Hub, Theme Doors, Corridor & Hospital
      const angle = this.elapsed * 0.1 + 0.48;
      const radius = 29.5;
      const targetX = -1.5 + Math.sin(angle) * radius;
      const targetZ = 9.5 + Math.cos(angle) * radius * 0.82;
      const targetY = 18.5 + Math.sin(this.elapsed * 0.25) * 1.6;
      this.camera.position.set(targetX, targetY, targetZ);
      this.camera.lookAt(-2.0, 0.8, 10.2);
      return;
    }

    // Scripted preset smooth exponential damping
    if (this.transitioningCam) {
      const camDt = this.isSoftwareGl ? Math.max(dt, 0.14) : dt;
      const alpha = 1 - Math.exp(-8.5 * camDt);
      this.camera.position.lerp(this.desiredCamPos, alpha);
      this.controls.target.lerp(this.desiredCamTarget, alpha);
      if (
        this.camera.position.distanceTo(this.desiredCamPos) < 0.08 &&
        this.controls.target.distanceTo(this.desiredCamTarget) < 0.08
      ) {
        this.camera.position.copy(this.desiredCamPos);
        this.controls.target.copy(this.desiredCamTarget);
        this.transitioningCam = false;
      }
    }

    // WASD / Arrow keyboard pan along camera ground plane
    if (this.keysHeld.size > 0 && mode === 'playing') {
      const panSpeed = 12 * dt;
      this.camera.getWorldDirection(_vec3A);
      _vec3A.y = 0;
      // 垂直俯/仰時水平投影會退化為零向量：回退預設朝前 (-Z)，避免零向量 normalize 出 NaN 方向
      if (_vec3A.lengthSq() < 1e-10) {
        _vec3A.set(0, 0, -1);
      }
      _vec3A.normalize();
      _vec3B.crossVectors(_vec3A, THREE.Object3D.DEFAULT_UP);
      if (_vec3B.lengthSq() < 1e-10) {
        _vec3B.set(1, 0, 0);
      } else {
        _vec3B.normalize();
      }

      let moveFwd = 0;
      let moveRight = 0;
      if (this.keysHeld.has('w') || this.keysHeld.has('arrowup')) moveFwd += 1;
      if (this.keysHeld.has('s') || this.keysHeld.has('arrowdown')) moveFwd -= 1;
      if (this.keysHeld.has('d') || this.keysHeld.has('arrowright')) moveRight += 1;
      if (this.keysHeld.has('a') || this.keysHeld.has('arrowleft')) moveRight -= 1;

      if (moveFwd !== 0 || moveRight !== 0) {
        const dx = (_vec3A.x * moveFwd + _vec3B.x * moveRight) * panSpeed;
        const dz = (_vec3A.z * moveFwd + _vec3B.z * moveRight) * panSpeed;
        const nextTargetX = THREE.MathUtils.clamp(this.controls.target.x + dx, -46, 54);
        const nextTargetZ = THREE.MathUtils.clamp(this.controls.target.z + dz, -30, 30);
        const appliedDx = nextTargetX - this.controls.target.x;
        const appliedDz = nextTargetZ - this.controls.target.z;
        this.controls.target.x = nextTargetX;
        this.controls.target.z = nextTargetZ;
        this.camera.position.x += appliedDx;
        this.camera.position.z += appliedDz;
      }
    }

    this.controls.update();
  }

  private emitGuestProjections(state: GameState): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const out: GuestScreenProjection[] = [];
    const activeVenue: VenueThemeId = state.activeVenue ?? 'hospital';
    const activeGuests =
      activeVenue === 'hospital'
        ? state.guests
        : state.expansionRuns?.[activeVenue]?.guests ?? [];

    for (const g of activeGuests) {
      if (g.exited) continue;
      if (g.action === 'walking' || g.action === 'exited') continue;

      const rig = this.guestRigs.get(g.id);
      const wx = rig ? rig.root.position.x : g.x;
      const wz = rig ? rig.root.position.z : g.z;
      _vec3A.set(wx, 1.85, wz);
      _vec3A.project(this.camera);

      const visible = _vec3A.z >= -1 && _vec3A.z <= 1;
      const sx = (_vec3A.x * 0.5 + 0.5) * w;
      const sy = (-_vec3A.y * 0.5 + 0.5) * h;

      if (visible && sx > 20 && sx < w - 20 && sy > 56 && sy < h - 90) {
        out.push({
          id: g.id,
          name: g.name,
          action: g.action,
          x: Math.round(sx),
          y: Math.round(sy),
          visible: true,
          specialRole: (g as unknown as { specialRole?: string }).specialRole ?? g.segment,
          fear: Math.min(100, (g.scareCount ?? 0) * 24),
        });
      }
    }

    this.callbacks.onProjectionsUpdate(out);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(this.container.clientWidth, 320);
    const h = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (sync) this.pendingSyncs.push(sync);
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        this.pendingSyncs = this.pendingSyncs.filter((s) => s !== sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.pendingSyncs = this.pendingSyncs.filter((s) => s !== sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  /**
   * Dynamically hides the outer perimeter wall layer closest to & facing the player camera
   * across the Hub Lobby, Hospital, and all Spatial-Folded Expansion Venues.
   */
  private updateWallCutaway(mode: AppMode, dt: number): void {
    const targetX = mode === 'title' ? -2.0 : this.controls.target.x;
    const targetZ = mode === 'title' ? 10.2 : this.controls.target.z;
    const offX = this.camera.position.x - targetX;
    const offZ = this.camera.position.z - targetZ;

    this.cutawayState = computeCutawaySides(offX, offZ, this.cutawayState);
    const animDt = this.isSoftwareGl ? Math.max(dt, 0.16) : dt;

    const sides: CutawaySide[] = ['north', 'south', 'east', 'west'];
    for (const side of sides) {
      const targetScale = this.cutawayState[side] ? 0 : 1;
      const nextScale = THREE.MathUtils.damp(this.cutawayScale[side], targetScale, 12, animDt);
      this.cutawayScale[side] = nextScale;
      const scaleY = Math.max(0.001, nextScale);
      const wallVisible = nextScale > 0.03;
      const decorVisible = nextScale > 0.62;

      this.hubCutawayWalls[side].scale.y = scaleY;
      this.hubCutawayWalls[side].visible = wallVisible;
      this.hubCutawayDecor[side].visible = decorVisible;

      this.hospitalCutawayWalls[side].scale.y = scaleY;
      this.hospitalCutawayWalls[side].visible = wallVisible;
      this.hospitalCutawayDecor[side].visible = decorVisible;

      this.hiddenAnnexCutawayWalls[side].scale.y = scaleY;
      this.hiddenAnnexCutawayWalls[side].visible = wallVisible;

      if (this.expansionWingsRig) {
        for (const theme of ['manor', 'lab', 'morgue'] as const) {
          const vc = this.expansionWingsRig.venues[theme];
          vc.cutawayWallGroups[side].scale.y = scaleY;
          vc.cutawayWallGroups[side].visible = wallVisible;
          vc.cutawayDecorGroups[side].visible = decorVisible;
        }
      }
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = Math.max(0.001, (now - this.lastTimestamp) / 1000);
    this.lastTimestamp = now;
    const clampedDt = Math.min(rawDt, 0.05);

    const mode = this.callbacks.getMode();
    if (mode !== 'paused') {
      this.elapsed += clampedDt;
    }
    if (mode === 'playing') {
      this.callbacks.onTickSimulation(clampedDt);
    }

    const state = this.callbacks.getState();
    this.syncSceneWithState(state, clampedDt);
    this.syncV16_2Visuals(state, clampedDt);
    this.updateCamera(mode, clampedDt);
    this.updateWallCutaway(mode, clampedDt);

    this.renderer.render(this.scene, this.camera);

    // Throttle 3D-to-2D guest reaction marker projection to <= 8Hz
    if (mode === 'playing') {
      this.projAccum += clampedDt;
      if (this.projAccum >= 0.14) {
        this.projAccum = 0;
        this.emitGuestProjections(state);
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  /** v16.2: Trigger an expanding 3D shockwave ring on the floor */
  public triggerShockwave(x: number, z: number, colorHex = 0x34d399): void {
    if (!this.shockwaveGeo || this.shockwaveRings.length >= 8) return;
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.shockwaveGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.09, z);
    this.scene.add(mesh);
    this.shockwaveRings.push({ mesh, age: 0, maxAge: 0.75 });
  }

  /** v16.2: Smoothly glide camera to focus an anomaly or room coordinate */
  public focusPoint(x: number, z: number): void {
    this.followGuestId = null;
    this.desiredCamTarget.set(x, 0.8, z);
    this.desiredCamPos.set(x + 2.4, 11.5, z + 9.2);
    this.transitioningCam = true;
  }

  /** v16.2: Toggle smooth camera follow on a selected guest */
  public setFollowGuest(guestId: string | null): void {
    this.followGuestId = guestId;
    if (guestId) this.transitioningCam = false;
  }

  /** v16.2: Sync atmospheric dust motes, shockwaves, 3D anomaly orbs, skill VFX & guest selection halo */
  private syncV16_2Visuals(state: GameState, dt: number): void {
    const v162 = state.v16_2;
    const activeVenue = state.activeVenue ?? 'hospital';

    // 1. Floating Dust Motes gentle drift
    if (this.dustPoints) {
      this.dustPoints.position.y = Math.sin(this.elapsed * 0.45) * 0.22;
      this.dustPoints.rotation.y = this.elapsed * 0.015;
    }

    // 2. Expanding Shockwave Rings
    for (let i = this.shockwaveRings.length - 1; i >= 0; i--) {
      const sw = this.shockwaveRings[i];
      sw.age += dt;
      const t = sw.age / sw.maxAge;
      if (t >= 1) {
        this.scene.remove(sw.mesh);
        (sw.mesh.material as THREE.Material).dispose();
        this.shockwaveRings.splice(i, 1);
      } else {
        const sc = 1 + t * 4.2;
        sw.mesh.scale.set(sc, sc, 1);
        (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.75;
      }
    }

    // 3. Director Skills Visual Feedback (Blackout Surge + Emergency Red Light & Fog Overdrive)
    const blackoutOn = (v162?.skillActiveTimers?.power_surge ?? 0) > 0;
    if (blackoutOn) {
      const strobe = Math.sin(this.elapsed * 34) > 0.2 ? 0.14 : 1.08;
      this.keyLight.intensity *= strobe;
      this.corridorLight.intensity *= strobe;
      if (this.emergencyRedLight) {
        this.emergencyRedLight.intensity = 2.0 + Math.sin(this.elapsed * 7.5) * 1.1;
      }
    } else if (this.emergencyRedLight) {
      this.emergencyRedLight.intensity = 0;
    }

    // 3.5 v16.3 Custom Scenario Studio (v11) Live 3D Atmosphere Color & Fog Sync
    const activeScenario = getActiveCustomScenario(state);
    const fogBoostFromScenario = activeScenario ? activeScenario.fogDensity * 0.045 : 0;
    if (activeScenario) {
      const mood = SCENARIO_MOOD_META[activeScenario.colorMood] ?? SCENARIO_MOOD_META.emerald;
      _color.setHex(mood.hex);
      this.corridorLight.color.lerp(_color, 0.18);
    }
    if ((v162?.skillActiveTimers?.fog_overdrive ?? 0) > 0 || fogBoostFromScenario > 0) {
      const fogOn = (v162?.skillActiveTimers?.fog_overdrive ?? 0) > 0;
      for (const f of this.fogSprites) {
        const mat = f.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.min(0.48, fogOn ? mat.opacity * 1.65 + 0.08 : mat.opacity + fogBoostFromScenario);
      }
    }

    // 4. Sync 3D Phantom Anomaly Orbs in active venue
    const activeAnomalies = (v162?.activeAnomalies ?? []).filter((a) => a.venueTheme === activeVenue);
    const keepIds = new Set(activeAnomalies.map((a) => a.id));
    for (const [id, grp] of this.anomalyMeshes.entries()) {
      if (!keepIds.has(id)) {
        disposeObjectTree(grp);
        this.anomalyGroup.remove(grp);
        this.anomalyMeshes.delete(id);
      }
    }
    for (const an of activeAnomalies) {
      let grp = this.anomalyMeshes.get(an.id);
      if (!grp) {
        const entry = getAnomalyEntry(an.kind);
        const col = new THREE.Color(entry.accentHex);
        grp = new THREE.Group();
        grp.userData.anomalyId = an.id;

        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.26, 0),
          new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 1.6,
            roughness: 0.15,
            metalness: 0.4,
          }),
        );
        core.name = 'anomaly_core';
        grp.add(core);

        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.46, 0.03, 8, 24),
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.78,
          }),
        );
        halo.name = 'anomaly_halo';
        halo.rotation.x = Math.PI / 2;
        grp.add(halo);

        const floorPulse = new THREE.Mesh(
          new THREE.RingGeometry(0.45, 0.68, 20),
          new THREE.MeshBasicMaterial({
            color: col,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        floorPulse.rotation.x = -Math.PI / 2;
        floorPulse.position.y = -1.12;
        grp.add(floorPulse);

        grp.position.set(an.x, 1.2, an.z);
        this.anomalyGroup.add(grp);
        this.anomalyMeshes.set(an.id, grp);
      }
      grp.position.set(an.x, 1.18 + Math.sin(this.elapsed * 3.2 + an.x) * 0.16, an.z);
      const core = grp.getObjectByName('anomaly_core');
      if (core) {
        core.rotation.y = this.elapsed * 2.2;
        core.rotation.x = this.elapsed * 1.1;
      }
      const halo = grp.getObjectByName('anomaly_halo');
      if (halo) {
        halo.rotation.z = -this.elapsed * 1.8;
      }
    }

    // 5. Guest Selection Ring + Optional Smooth Follow Guest Camera
    const selId = v162?.selectedGuestId ?? null;
    if (this.emergencyRedLight) {
      this.scene.remove(this.emergencyRedLight);
      this.emergencyRedLight = null;
    }
    if (this.hoverHighlightRing) {
      this.scene.remove(this.hoverHighlightRing);
      this.hoverHighlightRing.geometry.dispose();
      (this.hoverHighlightRing.material as THREE.Material).dispose();
      this.hoverHighlightRing = null;
    }
    if (this.selectedGuestRing) {
      const selRig = selId ? this.guestRigs.get(selId) : undefined;
      if (selRig) {
        this.selectedGuestRing.visible = true;
        this.selectedGuestRing.position.set(selRig.root.position.x, 0.055, selRig.root.position.z);
        const pulse = 1 + Math.sin(this.elapsed * 5.5) * 0.1;
        this.selectedGuestRing.scale.set(pulse, pulse, 1);
      } else {
        this.selectedGuestRing.visible = false;
      }
    }

    if (this.followGuestId) {
      const followRig = this.guestRigs.get(this.followGuestId);
      if (followRig) {
        const fx = followRig.root.position.x;
        const fz = followRig.root.position.z;
        const alpha = 1 - Math.exp(-5.5 * dt);
        this.controls.target.x = THREE.MathUtils.lerp(this.controls.target.x, fx, alpha);
        this.controls.target.z = THREE.MathUtils.lerp(this.controls.target.z, fz, alpha);
      } else {
        this.followGuestId = null;
      }
    }
  }

  /** Finite-coordinate fallback: a NaN/Infinity guest anchor must never park a mesh off the map. */
  private guestCoordX(x: number | undefined): number {
    return typeof x === 'number' && Number.isFinite(x) ? x : 0;
  }

  private guestCoordZ(z: number | undefined): number {
    return typeof z === 'number' && Number.isFinite(z) ? z : 0;
  }

  /** Release a guest rig: umbrella mesh geo/mat first, then the rig's owned resources. */
  private disposeGuestRig(rig: GuestRig): void {
    for (const accName of ['guest_rain_umbrella', 'guest_v165_backpack', 'guest_v165_beam', 'guest_vip_crown', 'guest_streamer_ring', 'guest_psychic_orb']) {
      const acc = rig.root.getObjectByName(accName) as THREE.Mesh | undefined;
      if (acc) {
        acc.geometry.dispose();
        (acc.material as THREE.Material).dispose();
      }
    }
    rig.dispose();
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    this.renderer.domElement.removeEventListener('pointerup', this.onPointerUpBound);
    this.controls.removeEventListener('start', this.onControlsStartBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.controls.dispose();

    // Release any GPU fence objects still pending a poll callback
    const gl = this.renderer.getContext() as WebGL2RenderingContext | null;
    if (gl && typeof gl.deleteSync === 'function') {
      for (const sync of this.pendingSyncs) {
        if (sync) gl.deleteSync(sync);
      }
    }
    this.pendingSyncs = [];

    // Guest actor pool (umbrella geo/mat included)
    const guestRigSnapshot = [...this.guestRigs.values()];
    for (const rig of guestRigSnapshot) {
      this.disposeGuestRig(rig);
    }
    this.guestRigs.clear();

    // Clickable hotspot rings
    const hotspotSnapshot = [...this.hotspotMeshes];
    for (const ring of hotspotSnapshot) {
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
    }
    this.hotspotMeshes = [];

    // v16.2: Dispose dust motes, shockwaves, anomaly orbs & guest selection halo
    if (this.dustPoints) {
      this.dustPoints.geometry.dispose();
      (this.dustPoints.material as THREE.Material).dispose();
      this.scene.remove(this.dustPoints);
      this.dustPoints = null;
    }
    for (const sw of this.shockwaveRings) {
      this.scene.remove(sw.mesh);
      (sw.mesh.material as THREE.Material).dispose();
    }
    this.shockwaveRings = [];
    if (this.shockwaveGeo) {
      this.shockwaveGeo.dispose();
      this.shockwaveGeo = null;
    }
    for (const grp of this.anomalyMeshes.values()) {
      disposeObjectTree(grp);
      this.anomalyGroup.remove(grp);
    }
    this.anomalyMeshes.clear();
    if (this.selectedGuestRing) {
      this.selectedGuestRing.geometry.dispose();
      (this.selectedGuestRing.material as THREE.Material).dispose();
      this.scene.remove(this.selectedGuestRing);
      this.selectedGuestRing = null;
    }

    // Ground fog plumes / billboard sprites (shared fog geometry released once)
    const fogSnapshot = [...this.fogSprites];
    for (const fog of fogSnapshot) {
      const mat = (fog.mesh as unknown as { material: THREE.Material }).material;
      if (mat) mat.dispose();
    }
    this.fogSprites = [];
    if (this.fogGeo) {
      this.fogGeo.dispose();
      this.fogGeo = null;
    }

    // Teleport portal rigs (rim / vortex shader / recess / sign materials + owned geometry)
    const shared = sharedMaterialSet(this.mats);
    const portalRigSnapshot = [...this.portalRigs];
    for (const portal of portalRigSnapshot) {
      portal.rimMat.dispose();
      portal.vortexMat.dispose();
      portal.recessMat.dispose();
      portal.signMat.dispose();
      disposeObjectTree(portal.group, shared);
    }
    this.portalRigs = [];

    // Standalone animated indicator materials tracked by upgrade builders
    const paLedSnapshot = [...this.paSpeakerLedMats];
    for (const mat of paLedSnapshot) mat.dispose();
    this.paSpeakerLedMats = [];
    const archiveBulbSnapshot = [...this.archiveStrobeBulbMats];
    for (const mat of archiveBulbSnapshot) mat.dispose();
    this.archiveStrobeBulbMats = [];
    const singleIndicatorMats: THREE.Material[] = [];
    const ultimateArc = this.ultimateArcMat;
    if (ultimateArc) { singleIndicatorMats.push(ultimateArc); ultimateArc.dispose(); }
    this.ultimateArcMat = null;
    const labBeacon = this.labBeaconMat;
    if (labBeacon) { singleIndicatorMats.push(labBeacon); labBeacon.dispose(); }
    this.labBeaconMat = null;
    const pharmacyGuide = this.pharmacyGuideMat;
    if (pharmacyGuide) { singleIndicatorMats.push(pharmacyGuide); pharmacyGuide.dispose(); }
    this.pharmacyGuideMat = null;
    const icuStrobe = this.icuStrobeMat;
    if (icuStrobe) { singleIndicatorMats.push(icuStrobe); icuStrobe.dispose(); }
    this.icuStrobeMat = null;
    if (this.icuScreenMat) this.icuScreenMat.dispose();
    this.icuScreenMat = null;

    const seamSnapshot = [...this.spatialSeamMats];
    for (const mat of seamSnapshot) {
      mat.dispose();
    }
    this.spatialSeamMats = [];

    // Mounted animator (staff silhouettes, incidents, four new wings) and street frontage
    this.expansionAnimator?.dispose();
    this.cityStreetFrontage?.dispose();
    this.expansionWingsRig?.dispose();

    // Static hospital world + directly-mounted Hub props: release inline geometry/materials
    // that were never tracked by an explicit registry. Shared pool mats, already-explicitly
    // disposed resources and separately-owned subtrees (guests, portals, hotspots, fog) are
    // skipped; animator / wings / frontage roots were detached by their own dispose() above.
    const skipMats = new Set<THREE.Material>(shared);
    for (const mat of paLedSnapshot) skipMats.add(mat);
    for (const mat of archiveBulbSnapshot) skipMats.add(mat);
    for (const mat of singleIndicatorMats) skipMats.add(mat);
    for (const mat of seamSnapshot) skipMats.add(mat);
    for (const portal of portalRigSnapshot) {
      skipMats.add(portal.rimMat);
      skipMats.add(portal.vortexMat);
      skipMats.add(portal.recessMat);
      skipMats.add(portal.signMat);
    }
    const skipRoots = new Set<THREE.Object3D>();
    for (const rig of guestRigSnapshot) skipRoots.add(rig.root);
    for (const portal of portalRigSnapshot) skipRoots.add(portal.group);
    skipRoots.add(this.hotspotGroup);
    for (const fog of fogSnapshot) skipRoots.add(fog.mesh);

    const isSkippedRoot = (obj: THREE.Object3D): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (skipRoots.has(cur)) return true;
        cur = cur.parent;
      }
      return false;
    };

    const disposedGeo = new Set<THREE.BufferGeometry>();
    const disposedTex = new Set<THREE.Texture>();
    this.scene.traverse((obj) => {
      if (isSkippedRoot(obj)) return;
      if (obj instanceof THREE.InstancedMesh) {
        disposeInstancedAttributes(obj);
      }
      const node = obj as unknown as {
        geometry?: THREE.BufferGeometry;
        material?: THREE.Material | THREE.Material[];
      };
      if (!(obj instanceof THREE.Sprite) && node.geometry && !disposedGeo.has(node.geometry)) {
        disposedGeo.add(node.geometry);
        node.geometry.dispose();
      }
      const material = node.material;
      if (!material) return;
      const mats = Array.isArray(material) ? material : [material];
      for (const m of mats) {
        if (!m || skipMats.has(m)) continue;
        skipMats.add(m);
        disposeMaterialTexturesOnce(m, disposedTex);
        m.dispose();
      }
    });

    // PMREM environment render target produced for RoomEnvironment
    if (this.envRenderTarget) {
      this.envRenderTarget.texture.dispose();
      this.envRenderTarget.dispose();
      this.envRenderTarget = null;
    }
    this.scene.environment = null;

    this.textures.dispose();
    this.mats.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
