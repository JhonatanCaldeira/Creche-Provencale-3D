/** Shared domain types. Catalog data lives in `data/catalog.ts`, scene data in `SceneState`. */

export type Category = 'houses' | 'animals' | 'santons' | 'decor';
/** `procedural`: built from three.js primitives (src/models). `glb`: a glTF binary loaded from a URL. */
export type AssetType = 'procedural' | 'glb';
export type TextureId = 'mousse' | 'garrigue' | 'pierre';

/** Static description of something the user can place in the scene. */
export interface CatalogItem {
  id: string;
  nameFr: string;
  category: Category;
  descriptionFr: string;
  /**
   * Real-world bounding box in centimetres (1 three.js unit = 1 cm). The model is uniformly scaled to fit
   * inside it, centred on X/Z and rested on the ground (y = 0), whatever its native size or origin.
   */
  defaultWidthCm: number; // X
  defaultDepthCm: number; // Z
  defaultHeightCm: number; // Y
  assetType: AssetType;
  /** `procedural`: key in `models/index.tsx`. `glb`: URL such as `/assets/models/berger.glb`. */
  assetSource: string;
}

/**
 * One placed instance of a catalog item. `x`/`y` are the ground position in cm on the terrain
 * (x: 0 = left … widthCm; y: 0 = back … depthCm = front).
 */
export interface SceneItem {
  uid: string;
  catalogId: string;
  x: number;
  y: number;
  scale: number;
  flipX: boolean;
  /** Rotation around the vertical axis, degrees. */
  rotationY: number;
}

export interface SceneState {
  version: 1;
  widthCm: number;
  depthCm: number;
  texture: TextureId;
  snapToGrid: boolean;
  items: SceneItem[];
}
