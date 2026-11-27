# Crèche provençale

Éditeur 2.5D de crèche provençale (React + TypeScript + Vite + Tailwind CSS v4). UI en français, code en anglais.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

## Rendering technique (3D)
React Three Fiber (three.js). 1 unit = 1 cm: the terrain is a W×D cm textured slab, the camera is an orbit camera
(rotate / zoom / right-click pan), shadows are real (PCF soft shadow map). Items are dragged on the y=0 ground
plane by ray casting; positions stay in terrain cm (`x`, `y`) so scenes are camera independent.
Every model — procedural (`src/models/`) or `.glb` — is auto-fitted into its catalog cm box by `<Fitted>`.
Catalog thumbnails are baked from the real models (`ThumbnailBaker`).

## Structure
```
src/data/catalog.ts        decoupled catalog (+ how to add santons / swap in .glb files)
src/models/                low-poly procedural models, Fitted, registry
src/scene/                 reducer + undo/redo, storage/JSON, terrain texture
src/components/            Stage3D, Terrain, Catalog, SelectionBar, DimensionsModal, ThumbnailBaker
```
