import { useMemo } from 'react';
import * as THREE from 'three';
import { Bx, Cone, Cy, Prism, Sp } from './primitives';

export function Mas() {
  return (
    <group>
      {/* main body + roof */}
      <Bx size={[22, 9, 14]} p={[-3, 0, 0]} c="#e6cc9a" />
      <Prism span={17} h={5} len={25} p={[-3, 9, 0]} c="#c4562f" />
      {/* annex */}
      <Bx size={[9, 7, 10]} p={[12, 0, 1]} c="#dcc08a" />
      <Prism span={12} h={3.5} len={11} p={[12, 7, 1]} c="#b04a28" />
      {/* chimney */}
      <Bx size={[2, 4, 2]} p={[-8, 11, -1]} c="#d8b98a" />
      {/* door */}
      <Bx size={[3, 5.5, 0.4]} p={[-8, 0, 7.05]} c="#6b4226" />
      {/* shuttered windows */}
      {[-1.5, 4.5].map((x) => (
        <group key={x}>
          <Bx size={[2.4, 3, 0.3]} p={[x, 3.5, 7.05]} c="#2f3b4a" />
          <Bx size={[1.1, 3, 0.35]} p={[x - 1.75, 3.5, 7.05]} c="#5b8fb9" />
          <Bx size={[1.1, 3, 0.35]} p={[x + 1.75, 3.5, 7.05]} c="#5b8fb9" />
        </group>
      ))}
      <Bx size={[2.4, 2.8, 0.3]} p={[12, 2.2, 6.05]} c="#5b8fb9" />
    </group>
  );
}

export function Moulin() {
  return (
    <group>
      <Cy rt={4} rb={5.5} h={20} seg={16} c="#eadfc4" />
      <Cone rad={5.2} h={6} seg={16} p={[0, 20, 0]} c="#8a4b2a" />
      <Bx size={[2.4, 4.5, 0.6]} p={[0, 0, 5.4]} c="#6b4226" />
      <Bx size={[1.2, 2, 0.4]} p={[0, 10, 4.6]} c="#2f3b4a" />
      {/* sails */}
      <group position={[0, 18, 5]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 2 + 0.4]}>
            <Bx size={[0.5, 12, 0.4]} c="#6b4a2b" />
            <Bx size={[3.2, 6.5, 0.15]} p={[1.9, 4.5, 0.1]} c="#f3ecd8" />
          </group>
        ))}
        <Sp rad={0.9} c="#4a3320" />
      </group>
    </group>
  );
}

export function Pont() {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-14, 0);
    sh.lineTo(-4.6, 0);
    sh.absarc(0, 0, 4.6, Math.PI, 0, true);
    sh.lineTo(14, 0);
    sh.lineTo(14, 3.5);
    sh.quadraticCurveTo(0, 9, -14, 3.5);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 7, bevelEnabled: false, curveSegments: 16 });
    g.translate(0, 0, -3.5);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color="#bcb5a4" flatShading roughness={0.9} />
      </mesh>
      {/* stream under the arch */}
      <Bx size={[10, 0.25, 9]} p={[0, 0, 0]} c="#6aa0b8" />
      {/* parapet stones */}
      <Bx size={[28, 0.5, 0.8]} p={[0, 4.2, 3.1]} c="#d2ccbb" rot={[0, 0, 0]} />
      <Bx size={[28, 0.5, 0.8]} p={[0, 4.2, -3.1]} c="#d2ccbb" />
    </group>
  );
}

export function Fontaine() {
  return (
    <group>
      <Cy rt={6} rb={6.2} h={2} seg={24} c="#cbc5b4" />
      <Cy rt={5.2} rb={5.2} h={0.1} seg={24} p={[0, 1.8, 0]} c="#7fb7d1" />
      <Cy rt={0.9} rb={1.1} h={5} seg={12} p={[0, 1.8, 0]} c="#cbc5b4" />
      <Cy rt={3} rb={1.4} h={1} seg={20} p={[0, 6.4, 0]} c="#d3cdbd" />
      <Cy rt={2.5} rb={2.5} h={0.1} seg={20} p={[0, 7.3, 0]} c="#7fb7d1" />
      <Cone rad={0.6} h={2.4} seg={8} p={[0, 7.3, 0]} c="#a9d4e6" />
      <Sp rad={0.6} p={[0, 9.9, 0]} c="#cbc5b4" />
    </group>
  );
}

export function Olivier() {
  const canopy: [number, number, number, number, string][] = [
    [-6, 15, 1, 5.5, '#7a8d68'],
    [6, 16, -1, 5.5, '#7a8d68'],
    [0, 18, 0, 7, '#8fa07a'],
    [-3, 20, 3, 5, '#a7b58f'],
    [4, 21, -3, 5, '#a7b58f'],
    [0, 22, 0, 4.5, '#b8c4a0'],
    [-1, 14, -5, 4.5, '#8fa07a'],
  ];
  return (
    <group>
      <Cy rt={0.9} rb={1.6} h={9} seg={8} rot={[0, 0, 0.12]} c="#6b5a43" />
      <Cy rt={0.5} rb={0.9} h={7} seg={8} p={[-1, 8, 0]} rot={[0, 0, 0.7]} c="#6b5a43" />
      <Cy rt={0.5} rb={0.9} h={7} seg={8} p={[0, 8.5, 0]} rot={[0, 0, -0.7]} c="#6b5a43" />
      {canopy.map(([x, y, z, r, c], i) => (
        <Sp key={i} rad={r} p={[x, y, z]} s={[1.25, 0.8, 1.25]} c={c} />
      ))}
    </group>
  );
}

export function Rocher() {
  return (
    <group>
      <mesh position={[0, 4, 0]} scale={[1.6, 0.9, 1.1]}>
        <dodecahedronGeometry args={[8, 0]} />
        <meshStandardMaterial color="#a39d8f" flatShading roughness={1} />
      </mesh>
      <mesh position={[-9, 2, 3]} scale={[1, 0.8, 0.9]} rotation={[0.4, 0.8, 0]}>
        <dodecahedronGeometry args={[4, 0]} />
        <meshStandardMaterial color="#8f897a" flatShading roughness={1} />
      </mesh>
      <mesh position={[8, 1.8, 4]} rotation={[0.2, 0.3, 0.5]}>
        <dodecahedronGeometry args={[3, 0]} />
        <meshStandardMaterial color="#b3ad9d" flatShading roughness={1} />
      </mesh>
      {/* moss */}
      <Sp rad={5} p={[-1, 8.2, 0]} s={[1.5, 0.35, 1]} c="#6f8f4a" />
      {/* thyme */}
      <Sp rad={1.2} p={[9, 0.8, -3]} s={[1.3, 0.7, 1.3]} c="#7a9a55" />
      <Sp rad={0.5} p={[9.2, 1.6, -3]} c="#a07fb5" />
    </group>
  );
}
