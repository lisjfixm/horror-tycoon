import * as THREE from 'three';
import type { SharedMaterials } from './props';

/**
 * Shared geometry keys whose textures are owned/disposed elsewhere (HospitalTextureSet,
 * localTextures arrays). The traverse helper therefore releases geometries and materials
 * only; shared map/bump/roughness textures stay under their owning registry's lifecycle.
 */
const TEXTURE_KEYS = [
  'map',
  'bumpMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'displacementMap',
  'alphaMap',
  'envMap',
] as const;

/** Build a Set of pooled SharedMaterials instances that must NOT be disposed by a tree sweep. */
export function sharedMaterialSet(
  mats: SharedMaterials | null | undefined,
): Set<THREE.Material> {
  const set = new Set<THREE.Material>();
  if (!mats) return set;
  for (const value of Object.values(mats)) {
    if (value && typeof value === 'object' && (value as THREE.Material).isMaterial) {
      set.add(value as THREE.Material);
    }
  }
  return set;
}

/** Dispose every owned texture referenced by a material (only called for owned materials). */
export function disposeMaterialTextures(mat: THREE.Material): void {
  const record = mat as unknown as Record<string, unknown>;
  for (const key of TEXTURE_KEYS) {
    const tex = record[key];
    if (tex instanceof THREE.Texture) tex.dispose();
  }
}

/**
 * Dispose a material's textures once per sweep. Shared textures (e.g. the fog sprite
 * texture reused by several fog materials) are recorded in `disposedTex` so the same
 * GPU texture buffer is released only the first time it is seen.
 */
export function disposeMaterialTexturesOnce(
  mat: THREE.Material,
  disposedTex: Set<THREE.Texture>,
): void {
  const record = mat as unknown as Record<string, unknown>;
  for (const key of TEXTURE_KEYS) {
    const tex = record[key];
    if (tex instanceof THREE.Texture && !disposedTex.has(tex)) {
      disposedTex.add(tex);
      tex.dispose();
    }
  }
}

/**
 * Release an InstancedMesh's GPU instance buffers. The base geometry and material are
 * released by the tree sweep; the per-instance matrix/color InstancedBufferAttributes are
 * not owned by the geometry and are disposed here explicitly.
 */
export function disposeInstancedAttributes(mesh: THREE.InstancedMesh): void {
  mesh.instanceMatrix?.dispose();
  if (mesh.instanceColor) mesh.instanceColor.dispose();
}

interface Traversable {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
}

/**
 * Traverse an object tree and release owned geometries/materials:
 * - geometries are disposed once per sweep (shared within the same tree is safe)
 * - materials listed in `shared` (the SharedMaterials pool) are skipped
 * - Sprite internal geometry is a module-level shared resource and is never disposed here
 *
 * Textures are intentionally left to their owning registry (see disposeUtils header note).
 */
export function disposeObjectTree(
  root: THREE.Object3D,
  shared?: Set<THREE.Material>,
): void {
  const disposedGeo = new Set<THREE.BufferGeometry>();
  const disposedMat = new Set<THREE.Material>();
  const disposedTex = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const node = obj as unknown as Traversable;

    if (obj instanceof THREE.InstancedMesh) {
      disposeInstancedAttributes(obj);
    }

    if (!(obj instanceof THREE.Sprite) && node.geometry && !disposedGeo.has(node.geometry)) {
      disposedGeo.add(node.geometry);
      node.geometry.dispose();
    }

    const material = node.material;
    if (!material) return;
    const mats = Array.isArray(material) ? material : [material];
    for (const m of mats) {
      if (!m || disposedMat.has(m) || shared?.has(m)) continue;
      disposedMat.add(m);
      disposeMaterialTexturesOnce(m, disposedTex);
      m.dispose();
    }
  });
}

/**
 * Dispose the whole tree of a mounted root, then detach it from the scene graph.
 * Safe to call on roots that were never added (scene.remove is a no-op).
 */
export function disposeSceneRoot(
  root: THREE.Object3D,
  scene: THREE.Scene,
  shared?: Set<THREE.Material>,
): void {
  disposeObjectTree(root, shared);
  scene.remove(root);
}
