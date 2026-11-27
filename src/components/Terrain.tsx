import { useEffect, useMemo } from 'react';
import { GRID_CM } from '../scene/sceneReducer';
import { makeTerrainTexture, THEMES } from '../scene/terrainTexture';
import type { TextureId } from '../types';

interface Props {
  widthCm: number;
  depthCm: number;
  texture: TextureId;
  showGrid: boolean;
}

/** Textured ground slab centred on the origin (x ∈ [-W/2, W/2], z ∈ [-D/2, D/2]), top face at y = 0. */
export function Terrain({ widthCm: W, depthCm: D, texture, showGrid }: Props) {
  const tex = useMemo(() => makeTerrainTexture(W, D, texture), [W, D, texture]);
  useEffect(() => () => tex.dispose(), [tex]);

  const gridPositions = useMemo(() => {
    const pts: number[] = [];
    for (let x = 0; x <= W; x += GRID_CM) pts.push(x - W / 2, 0.05, -D / 2, x - W / 2, 0.05, D / 2);
    for (let z = 0; z <= D; z += GRID_CM) pts.push(-W / 2, 0.05, z - D / 2, W / 2, 0.05, z - D / 2);
    return new Float32Array(pts);
  }, [W, D]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex} roughness={1} />
      </mesh>
      {/* soil thickness */}
      <mesh position={[0, -2.01, 0]} receiveShadow castShadow>
        <boxGeometry args={[W, 4, D]} />
        <meshStandardMaterial color={THEMES[texture].edge} roughness={1} />
      </mesh>
      {/* table under the diorama */}
      <mesh position={[0, -4.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[Math.max(W, D) * 4, 48]} />
        <meshStandardMaterial color="#e6d9ba" roughness={1} />
      </mesh>
      {showGrid && (
        <lineSegments userData={{ ui: true }}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[gridPositions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.4} />
        </lineSegments>
      )}
    </group>
  );
}
