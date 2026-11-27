import { useLayoutEffect, useRef, type ReactNode } from 'react';
import * as THREE from 'three';

interface Props {
  w: number;
  d: number;
  h: number;
  children: ReactNode;
}

/**
 * Fits any model (procedural or glTF) inside a w × d × h cm box: uniform scale, centred on X/Z, resting on y = 0.
 * Also turns on shadow casting/receiving for every mesh. This is what lets the catalog stay the only source of
 * truth for physical sizes.
 */
export function Fitted({ w, d, h, children }: Props) {
  const ref = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.scale.setScalar(1);
    g.position.set(0, 0, 0);
    g.updateWorldMatrix(true, true);
    const inv = g.matrixWorld.clone().invert();
    const box = new THREE.Box3();
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox!.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)));
    });
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const s = Math.min(w / (size.x || 1e-6), h / (size.y || 1e-6), d / (size.z || 1e-6));
    g.scale.setScalar(s);
    g.position.set(-(box.min.x + size.x / 2) * s, -box.min.y * s, -(box.min.z + size.z / 2) * s);
  }, [w, d, h]);

  return <group ref={ref}>{children}</group>;
}
