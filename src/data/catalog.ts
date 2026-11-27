/**
 * CATALOG — pure data, no rendering logic.
 *
 * HOW TO ADD A NEW SANTON (or any item)
 * 1. Append an entry to `CATALOG` below with a unique `id` and its real size in cm (width = X, depth = Z, height = Y).
 * 2. Pick the model:
 *    - Quick placeholder: `assetType: 'procedural'` and add a component in `src/models/` registered in
 *      `src/models/index.tsx` under the same key as `assetSource`.
 *    - Real model: see below.
 *
 * HOW TO REPLACE A PLACEHOLDER BY A REAL 3D MODEL (.glb / .gltf)
 * 1. Drop the file in `public/assets/models/berger.glb` (any origin / scale; facing +Z is best).
 * 2. Edit the entry: `assetType: 'glb'`, `assetSource: '/assets/models/berger.glb'`.
 * 3. Keep the cm box realistic: the engine auto-fits the model inside it and rests it on the ground,
 *    and the catalog thumbnail is regenerated automatically. Nothing else changes.
 */
import type { CatalogItem } from '../types';

type Spec = Omit<CatalogItem, 'assetType'>;
const proc = (s: Spec): CatalogItem => ({ ...s, assetType: 'procedural' });

export const CATALOG: CatalogItem[] = [
  // ───────────── Maisons & Décors ─────────────
  proc({ id: 'mas', nameFr: 'Mas provençal', category: 'houses', assetSource: 'mas', defaultWidthCm: 30, defaultDepthCm: 16, defaultHeightCm: 16, descriptionFr: 'Ferme traditionnelle aux murs ocre, toit de tuiles canal et volets bleus.' }),
  proc({ id: 'moulin', nameFr: 'Moulin à vent', category: 'houses', assetSource: 'moulin', defaultWidthCm: 26, defaultDepthCm: 12, defaultHeightCm: 30, descriptionFr: 'Moulin de pierre à ailes de toile, où le meunier fait sa farine.' }),
  proc({ id: 'pont', nameFr: 'Pont en pierre', category: 'decor', assetSource: 'pont', defaultWidthCm: 28, defaultDepthCm: 8, defaultHeightCm: 8, descriptionFr: 'Petit pont voûté en pierre sèche enjambant le ruisseau.' }),
  proc({ id: 'fontaine', nameFr: 'Fontaine', category: 'decor', assetSource: 'fontaine', defaultWidthCm: 12, defaultDepthCm: 12, defaultHeightCm: 11, descriptionFr: 'Fontaine de village à deux vasques, au cœur de la place.' }),
  proc({ id: 'olivier', nameFr: 'Olivier', category: 'decor', assetSource: 'olivier', defaultWidthCm: 20, defaultDepthCm: 20, defaultHeightCm: 22, descriptionFr: "L'arbre emblématique de la Provence, au feuillage argenté." }),
  proc({ id: 'rocher', nameFr: 'Colline / Rocher', category: 'decor', assetSource: 'rocher', defaultWidthCm: 26, defaultDepthCm: 18, defaultHeightCm: 12, descriptionFr: 'Rocher calcaire des Alpilles parsemé de thym et de mousse.' }),

  // ───────────── Animaux ─────────────
  proc({ id: 'mouton', nameFr: 'Mouton', category: 'animals', assetSource: 'mouton', defaultWidthCm: 6, defaultDepthCm: 3, defaultHeightCm: 5, descriptionFr: 'Brebis à la laine épaisse, compagne fidèle du berger.' }),
  proc({ id: 'belier', nameFr: 'Bélier', category: 'animals', assetSource: 'belier', defaultWidthCm: 7, defaultDepthCm: 3.5, defaultHeightCm: 6, descriptionFr: 'Chef du troupeau, reconnaissable à ses cornes enroulées.' }),
  proc({ id: 'ane', nameFr: 'Âne', category: 'animals', assetSource: 'ane', defaultWidthCm: 10, defaultDepthCm: 4, defaultHeightCm: 9, descriptionFr: "L'âne gris de la crèche, patient et robuste." }),
  proc({ id: 'boeuf', nameFr: 'Bœuf', category: 'animals', assetSource: 'boeuf', defaultWidthCm: 12, defaultDepthCm: 5, defaultHeightCm: 8, descriptionFr: "Le bœuf qui réchauffe l'Enfant Jésus de son souffle." }),
  proc({ id: 'chien', nameFr: 'Chien de berger', category: 'animals', assetSource: 'chien', defaultWidthCm: 6, defaultDepthCm: 2.5, defaultHeightCm: 5, descriptionFr: 'Gardien vigilant du troupeau, toujours sur les talons du berger.' }),

  // ───────────── Santons ─────────────
  proc({ id: 'berger', nameFr: 'Le Berger', category: 'santons', assetSource: 'berger', defaultWidthCm: 4, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Enveloppé dans sa cape, il veille sur son troupeau, houlette en main.' }),
  proc({ id: 'bergere', nameFr: 'La Bergère', category: 'santons', assetSource: 'bergere', defaultWidthCm: 4, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Chapeau de paille et tablier blanc, elle accompagne les agneaux.' }),
  proc({ id: 'meunier', nameFr: 'Le Meunier', category: 'santons', assetSource: 'meunier', defaultWidthCm: 4, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Tout blanc de farine, il porte son sac de blé au moulin.' }),
  proc({ id: 'boulanger', nameFr: 'Le Boulanger', category: 'santons', assetSource: 'boulanger', defaultWidthCm: 4, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Coiffé de sa toque, il apporte le pain chaud à la crèche.' }),
  proc({ id: 'lavandiere', nameFr: 'La Lavandière', category: 'santons', assetSource: 'lavandiere', defaultWidthCm: 4, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Son panier de linge sur la hanche, elle revient du lavoir.' }),
  proc({ id: 'tambourinaire', nameFr: 'Le Tambourinaire', category: 'santons', assetSource: 'tambourinaire', defaultWidthCm: 4, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Musicien du village : galoubet à la main et tambourin au bras.' }),
  proc({ id: 'remouleur', nameFr: 'Le Rémouleur', category: 'santons', assetSource: 'remouleur', defaultWidthCm: 5, defaultDepthCm: 4, defaultHeightCm: 8, descriptionFr: 'Il aiguise couteaux et ciseaux sur sa meule ambulante.' }),
  proc({ id: 'sainte-famille', nameFr: 'La Sainte Famille', category: 'santons', assetSource: 'sainte-famille', defaultWidthCm: 10, defaultDepthCm: 5, defaultHeightCm: 7, descriptionFr: "Marie, Joseph et l'Enfant Jésus dans la crèche, cœur de la scène." }),
];

export const CATALOG_BY_ID: ReadonlyMap<string, CatalogItem> = new Map(CATALOG.map((c) => [c.id, c]));
