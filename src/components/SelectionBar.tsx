import { CATALOG_BY_ID } from '../data/catalog';
import type { SceneItem } from '../types';

interface Props {
  item: SceneItem | null;
  onFlip: () => void;
  onScale: (s: number) => void;
  onDuplicate: () => void;
  onRotate: (deg: number) => void;
  onDelete: () => void;
  onNudge: (dx: number, dy: number) => void;
}

const btn =
  'rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-amber-50 active:bg-amber-100';

/** Contextual actions for the selected item. */
export function SelectionBar({ item, onFlip, onScale, onDuplicate, onRotate, onDelete, onNudge }: Props) {
  if (!item) {
    return <div className="px-1 py-2 text-sm text-stone-500">Sélectionnez un élément sur le terrain pour le modifier.</div>;
  }
  const name = CATALOG_BY_ID.get(item.catalogId)?.nameFr ?? '';
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-100/70 px-3 py-2">
      <span className="mr-1 font-serif text-sm font-semibold text-amber-900">{name}</span>
      <button className={btn} onClick={onFlip} title="Retourner horizontalement">↔ Miroir</button>
      <label className="flex items-center gap-1 text-xs text-stone-700">
        Taille
        <input
          type="range"
          min={0.5}
          max={2}
          step={0.05}
          value={item.scale}
          onChange={(e) => onScale(Number(e.target.value))}
          className="w-24 accent-violet-700"
        />
        <span className="w-9 tabular-nums">{Math.round(item.scale * 100)}%</span>
      </label>
      <div className="flex items-center gap-0.5" aria-label="Déplacement précis">
        <button className={btn} onClick={() => onNudge(-1, 0)} title="Gauche">←</button>
        <button className={btn} onClick={() => onNudge(0, -1)} title="Vers le fond">↑</button>
        <button className={btn} onClick={() => onNudge(0, 1)} title="Vers l'avant">↓</button>
        <button className={btn} onClick={() => onNudge(1, 0)} title="Droite">→</button>
      </div>
      <div className="flex items-center gap-0.5">
        <button className={btn} onClick={() => onRotate(-15)} title="Pivoter à gauche">↺</button>
        <button className={btn} onClick={() => onRotate(15)} title="Pivoter à droite">↻</button>
        <span className="ml-1 w-10 text-xs tabular-nums text-stone-700">{Math.round(((item.rotationY % 360) + 360) % 360)}°</span>
      </div>
      <button className={btn} onClick={onDuplicate}>Dupliquer</button>
      <button className={`${btn} border-red-300 text-red-700 hover:bg-red-50`} onClick={onDelete}>Supprimer</button>
    </div>
  );
}
