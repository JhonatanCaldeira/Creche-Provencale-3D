import { useGLTF } from '@react-three/drei';
import { useMemo, type ComponentType } from 'react';
import type { CatalogItem } from '../types';
import { Fitted } from './Fitted';
import { Ane, Belier, Boeuf, Chien, Mouton } from './animals';
import { Fontaine, Mas, Moulin, Olivier, Pont, Rocher } from './houses';
import { Berger, Bergere, Boulanger, Lavandiere, Meunier, Remouleur, SainteFamille, Tambourinaire } from './santons';

/** Registry: `CatalogItem.assetSource` (when `assetType === 'procedural'`) → model component. */
export const PROCEDURAL_MODELS: Record<string, ComponentType> = {
  mas: Mas,
  moulin: Moulin,
  pont: Pont,
  fontaine: Fontaine,
  olivier: Olivier,
  rocher: Rocher,
  mouton: Mouton,
  belier: Belier,
  ane: Ane,
  boeuf: Boeuf,
  chien: Chien,
  berger: Berger,
  bergere: Bergere,
  meunier: Meunier,
  boulanger: Boulanger,
  lavandiere: Lavandiere,
  tambourinaire: Tambourinaire,
  remouleur: Remouleur,
  'sainte-famille': SainteFamille,
};

function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={clone} />;
}

/** Renders any catalog item, fitted to its centimetre box. Must be used inside an R3F <Canvas>. */
export function CatalogModel({ item }: { item: CatalogItem }) {
  const Proc = item.assetType === 'procedural' ? PROCEDURAL_MODELS[item.assetSource] : undefined;
  return (
    <Fitted w={item.defaultWidthCm} d={item.defaultDepthCm} h={item.defaultHeightCm}>
      {item.assetType === 'glb' ? <GlbModel url={item.assetSource} /> : Proc ? <Proc /> : null}
    </Fitted>
  );
}
