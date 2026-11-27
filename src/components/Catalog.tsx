import { useState } from 'react';
import { CATALOG } from '../data/catalog';
import type { Category } from '../types';
import { DRAG_MIME } from './Stage3D';

type Filter = 'all' | 'decorAndHouses' | 'animals' | 'santons';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'decorAndHouses', label: 'Maisons & Décors' },
  { id: 'animals', label: 'Animaux' },
  { id: 'santons', label: 'Santons' },
];

const matches = (f: Filter, c: Category) =>
  f === 'all' || (f === 'decorAndHouses' ? c === 'houses' || c === 'decor' : f === c);

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Catalog({ onAdd, thumbs }: { onAdd: (catalogId: string) => void; thumbs: Record<string, string> }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const q = normalize(query.trim());
  const list = CATALOG.filter((c) => matches(filter, c.category) && (!q || normalize(c.nameFr).includes(q)));

  return (
    <aside className="flex h-full w-full flex-col gap-3 overflow-hidden">
      <h2 className="font-serif text-lg text-amber-900">Catalogue</h2>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher un santon, un mas…"
        className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-300"
      />
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              filter === f.id ? 'bg-violet-700 text-white' : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-stone-500">Glissez sur le terrain, ou touchez pour ajouter.</p>
      <ul className="grid flex-1 grid-cols-2 content-start gap-2 overflow-y-auto pr-1">
        {list.map((c) => (
          <li key={c.id}>
            <button
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(DRAG_MIME, c.id);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={() => onAdd(c.id)}
              title={c.descriptionFr}
              className="flex h-full w-full flex-col items-center gap-1 rounded-xl border border-amber-200 bg-white p-2 text-center shadow-sm transition hover:border-violet-400 hover:shadow-md"
            >
              {thumbs[c.id] ? (
                <img src={thumbs[c.id]} alt="" draggable={false} className="h-20 w-full object-contain" />
              ) : (
                <div className="h-20 w-full animate-pulse rounded-lg bg-amber-50" />
              )}
              <span className="text-xs font-semibold text-stone-800">{c.nameFr}</span>
              <span className="line-clamp-2 text-[10px] leading-tight text-stone-500">{c.descriptionFr}</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="col-span-2 py-6 text-center text-sm text-stone-500">Aucun résultat.</li>}
      </ul>
    </aside>
  );
}
