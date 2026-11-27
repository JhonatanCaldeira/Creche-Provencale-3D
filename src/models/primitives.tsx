import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';

/**
 * Tiny low-poly toolkit. Units are arbitrary (the <Fitted> wrapper rescales every model to its catalog cm box).
 * Bx / Cy / Cone / Prism pivot at the centre of their BASE; Sp / Dome / Tor pivot at their centre.
 * `rot` rotates around the pivot.
 */
export type V3 = [number, number, number];

interface Base {
  p?: V3;
  rot?: V3;
  c: string;
  s?: number | V3;
}

const Mat = ({ c }: { c: string }) => <meshStandardMaterial color={c} flatShading roughness={0.85} />;

function Lift({ p = [0, 0, 0], rot = [0, 0, 0], s = 1, children }: Omit<Base, 'c'> & { children: ReactNode }) {
  return (
    <group position={p} rotation={rot} scale={s}>
      {children}
    </group>
  );
}

export function Bx({ size, c, ...o }: Base & { size: V3 }) {
  return (
    <Lift {...o}>
      <mesh position={[0, size[1] / 2, 0]}>
        <boxGeometry args={size} />
        <Mat c={c} />
      </mesh>
    </Lift>
  );
}

export function Cy({ rt, rb, h, seg = 14, c, ...o }: Base & { rt: number; rb: number; h: number; seg?: number }) {
  return (
    <Lift {...o}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[rt, rb, h, seg]} />
        <Mat c={c} />
      </mesh>
    </Lift>
  );
}

export function Cone({ rad, h, seg = 14, c, ...o }: Base & { rad: number; h: number; seg?: number }) {
  return <Cy rt={0} rb={rad} h={h} seg={seg} c={c} {...o} />;
}

export function Sp({ rad, c, p, rot, s }: Base & { rad: number }) {
  return (
    <mesh position={p} rotation={rot} scale={s}>
      <sphereGeometry args={[rad, 14, 10]} />
      <Mat c={c} />
    </mesh>
  );
}

export function Dome({ rad, c, p, rot, s }: Base & { rad: number }) {
  return (
    <mesh position={p} rotation={rot} scale={s}>
      <sphereGeometry args={[rad, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <Mat c={c} />
    </mesh>
  );
}

export function Tor({ rad, tube, arc = Math.PI * 2, c, p, rot, s }: Base & { rad: number; tube: number; arc?: number }) {
  return (
    <mesh position={p} rotation={rot} scale={s}>
      <torusGeometry args={[rad, tube, 8, 16, arc]} />
      <Mat c={c} />
    </mesh>
  );
}

/** Triangular prism (gable roof): `span` across Z, ridge along X for length `len`. */
export function Prism({ span, h, len, c, ...o }: Base & { span: number; h: number; len: number }) {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-span / 2, 0);
    sh.lineTo(span / 2, 0);
    sh.lineTo(0, h);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [span, h, len]);
  return (
    <Lift {...o}>
      <mesh geometry={geo}>
        <Mat c={c} />
      </mesh>
    </Lift>
  );
}
