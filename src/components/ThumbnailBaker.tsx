import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { CATALOG } from '../data/catalog';
import { CatalogModel } from '../models';

/**
 * Renders every catalog item once into an offscreen WebGL canvas and returns PNG data URLs, so the catalog
 * thumbnails are always generated from the real models (procedural or .glb) — no hand-made previews to maintain.
 */
export function ThumbnailBaker({ onBaked }: { onBaked: (id: string, url: string) => void }) {
  return (
    <div style={{ position: 'fixed', left: -9999, top: 0, width: 160, height: 160, pointerEvents: 'none' }} aria-hidden>
      <Canvas dpr={1} gl={{ preserveDrawingBuffer: true, alpha: true }} camera={{ fov: 30, near: 0.1, far: 500 }}>
        <Baker onBaked={onBaked} />
      </Canvas>
    </div>
  );
}

function Baker({ onBaked }: { onBaked: (id: string, url: string) => void }) {
  const [i, setI] = useState(0);
  const frames = useRef(0);
  const { gl, camera } = useThree();
  const cat = CATALOG[i];

  useEffect(() => {
    if (!cat) return;
    frames.current = 0;
    const size = Math.max(cat.defaultWidthCm, cat.defaultHeightCm, cat.defaultDepthCm);
    camera.position.set(size * 0.9, cat.defaultHeightCm * 0.7 + size * 0.5, size * 1.7);
    camera.lookAt(0, cat.defaultHeightCm * 0.4, 0);
    camera.updateProjectionMatrix();
  }, [cat, camera]);

  useFrame(() => {
    if (!cat) return;
    frames.current += 1;
    if (frames.current === 4) {
      onBaked(cat.id, gl.domElement.toDataURL('image/png'));
      setI((n) => n + 1);
    }
  });

  return (
    <>
      <hemisphereLight args={['#ffffff', '#b9a889', 1.1]} />
      <directionalLight position={[20, 40, 30]} intensity={2} />
      {cat && <CatalogModel key={cat.id} item={cat} />}
    </>
  );
}
