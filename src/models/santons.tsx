/** Santons: generic <Figure> (~7 units tall, facing +Z) plus per-character accessories. */
import type { ReactNode } from 'react';
import { Bx, Cy, Dome, Sp, Tor } from './primitives';

type Hat = 'none' | 'wide' | 'cap' | 'toque' | 'bonnet' | 'veil' | 'beret' | 'straw';

interface FigureProps {
  robe: string;
  skin?: string;
  hair?: string;
  hat?: Hat;
  hatColor?: string;
  extra?: ReactNode;
}

function Hats({ hat, c }: { hat: Hat; c: string }) {
  switch (hat) {
    case 'wide':
    case 'straw':
      return (
        <group>
          <Cy rt={1.9} rb={1.9} h={0.12} seg={20} p={[0, 6.0, 0]} c={c} />
          <Cy rt={0.9} rb={1.0} h={0.8} seg={16} p={[0, 6.1, 0]} c={c} />
          {hat === 'straw' && <Cy rt={1.03} rb={1.03} h={0.18} seg={16} p={[0, 6.2, 0]} c="#c0432f" />}
        </group>
      );
    case 'cap':
      return (
        <group>
          <Dome rad={0.93} p={[0, 5.65, 0]} c={c} />
          <Bx size={[1.0, 0.08, 0.7]} p={[0, 5.95, 0.95]} rot={[0.15, 0, 0]} c={c} />
        </group>
      );
    case 'toque':
      return (
        <group>
          <Cy rt={1.0} rb={0.85} h={1.3} seg={16} p={[0, 6.2, 0]} c={c} />
          <Sp rad={1.1} p={[0, 7.6, 0]} s={[1, 0.6, 1]} c={c} />
        </group>
      );
    case 'bonnet':
      return (
        <group>
          <Dome rad={0.95} p={[0, 5.55, -0.05]} c={c} />
          <Sp rad={0.3} p={[0, 5.6, -0.95]} c={c} />
        </group>
      );
    case 'veil':
      return (
        <group>
          <Dome rad={0.98} p={[0, 5.55, -0.05]} c={c} />
          <Cy rt={1.1} rb={1.75} h={3.1} seg={16} p={[0, 1.8, -0.05]} c={c} />
        </group>
      );
    case 'beret':
      return <Sp rad={1.1} p={[0.1, 6.15, 0]} s={[1, 0.3, 1]} c={c} />;
    default:
      return null;
  }
}

function Figure({ robe, skin = '#efc7a1', hair = '#4a3425', hat = 'none', hatColor = '#444', extra }: FigureProps) {
  return (
    <group>
      <Cy rt={1.9} rb={2.0} h={0.3} seg={20} c="#8a6a45" />
      <Cy rt={0.85} rb={1.55} h={4.4} seg={16} p={[0, 0.3, 0]} c={robe} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.0, 4.4, 0]} rotation={[0, 0, s * 0.28]}>
          <Cy rt={0.3} rb={0.28} h={1.8} seg={8} p={[0, -1.8, 0]} c={robe} />
          <Sp rad={0.32} p={[0, -1.9, 0]} c={skin} />
        </group>
      ))}
      <Cy rt={0.35} rb={0.4} h={0.5} seg={8} p={[0, 4.6, 0]} c={skin} />
      <Sp rad={0.88} p={[0, 5.55, -0.12]} c={hair} />
      <Sp rad={0.85} p={[0, 5.45, 0]} c={skin} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Sp rad={0.1} p={[s * 0.3, 5.5, 0.78]} c="#2b2118" />
          <Sp rad={0.14} p={[s * 0.5, 5.25, 0.68]} c="#e79a8a" />
        </group>
      ))}
      <Hats hat={hat} c={hatColor} />
      {extra}
    </group>
  );
}

export const Berger = () => (
  <Figure
    robe="#7a5a3e"
    hat="wide"
    hatColor="#3b2f2a"
    hair="#6b6b6b"
    extra={
      <group>
        <Cy rt={1.0} rb={1.75} h={2.7} seg={16} p={[0, 1.8, 0]} c="#5a4129" />
        <Cy rt={0.1} rb={0.1} h={7} seg={6} p={[2.3, 0, 0.4]} c="#6b4a2b" />
        <Tor rad={0.4} tube={0.09} arc={Math.PI} p={[2.7, 7, 0.4]} rot={[0, 0, 0]} c="#6b4a2b" />
      </group>
    }
  />
);

export const Bergere = () => (
  <Figure
    robe="#7f95c8"
    hat="straw"
    hatColor="#e0c27a"
    hair="#8a5a2b"
    extra={<Bx size={[1.6, 2.6, 0.12]} p={[0, 1.4, 1.35]} rot={[-0.18, 0, 0]} c="#fbf8ef" />}
  />
);

export const Meunier = () => (
  <Figure
    robe="#f2eee4"
    hat="cap"
    hatColor="#ffffff"
    hair="#cfcfcf"
    extra={
      <group>
        <Sp rad={0.95} p={[-2.2, 1.4, 0]} s={[0.9, 1.3, 0.9]} c="#d4c08e" />
        <Sp rad={0.3} p={[-2.2, 2.8, 0]} c="#b09a68" />
      </group>
    }
  />
);

export const Boulanger = () => (
  <Figure
    robe="#c9a063"
    hat="toque"
    hatColor="#ffffff"
    extra={
      <group>
        <Bx size={[1.6, 2.8, 0.12]} p={[0, 1.2, 1.35]} rot={[-0.18, 0, 0]} c="#ffffff" />
        {[0, 0.4].map((dx) => (
          <Cy key={dx} rt={0.2} rb={0.2} h={2.8} seg={8} p={[1.6 + dx, 2.0, 0.8]} rot={[0.4, 0, -0.5]} c="#d99a4a" />
        ))}
      </group>
    }
  />
);

export const Lavandiere = () => (
  <Figure
    robe="#4a6fa5"
    hat="bonnet"
    hatColor="#f0e6d6"
    hair="#5a3a22"
    extra={
      <group position={[-1.8, 2.3, 0.5]}>
        <Cy rt={0.95} rb={0.7} h={0.9} seg={14} c="#a0764a" />
        <Sp rad={0.9} p={[0, 0.95, 0]} s={[1, 0.45, 1]} c="#fbf8ef" />
      </group>
    }
  />
);

export const Tambourinaire = () => (
  <Figure
    robe="#b0402f"
    hat="beret"
    hatColor="#2b2b2b"
    hair="#3a2a1d"
    extra={
      <group>
        <group position={[-1.7, 2.0, 0.5]} rotation={[0, 0, 0.15]}>
          <Cy rt={0.9} rb={0.9} h={1.9} seg={16} c="#e0c898" />
          <Cy rt={0.93} rb={0.93} h={0.25} seg={16} p={[0, 0.2, 0]} c="#b0402f" />
          <Cy rt={0.93} rb={0.93} h={0.25} seg={16} p={[0, 1.5, 0]} c="#b0402f" />
        </group>
        <Cy rt={0.12} rb={0.12} h={1.9} seg={6} p={[1.0, 3.7, 0.7]} rot={[1.1, 0, -0.4]} c="#6b4a2b" />
      </group>
    }
  />
);

export const Remouleur = () => (
  <Figure
    robe="#4a5568"
    hat="cap"
    hatColor="#6a4a35"
    hair="#3a2a1d"
    extra={
      <group position={[2.8, 0, 0.8]}>
        {[-0.5, 0.5].map((z) => (
          <Cy key={z} rt={0.12} rb={0.12} h={2.6} seg={6} p={[0, 0, z]} c="#6b4a2b" />
        ))}
        <Cy rt={1.6} rb={1.6} h={0.5} seg={20} p={[0, 2.5, 0.25]} rot={[Math.PI / 2, 0, 0]} c="#a9a395" />
        <Sp rad={0.25} p={[0, 2.5, 0.8]} c="#6b6659" />
      </group>
    }
  />
);

/** Holy Family: Marie, Joseph and the Child in the manger. */
export function SainteFamille() {
  return (
    <group>
      <group position={[-3.2, 0, 0]} rotation={[0, 0.5, 0]} scale={0.85}>
        <Figure robe="#4a6fb0" skin="#f0cba8" hat="veil" hatColor="#f3efe6" hair="#6b3f22" />
      </group>
      <group position={[3.4, 0, 0]} rotation={[0, -0.5, 0]} scale={0.88}>
        <Figure
          robe="#8a6a3a"
          hair="#5a4030"
          extra={<Cy rt={0.1} rb={0.1} h={6.5} seg={6} p={[2.2, 0, 0.3]} c="#6b4a2b" />}
        />
      </group>
      {/* manger */}
      <group position={[0, 0, 0.6]}>
        <Bx size={[3.2, 0.9, 1.6]} c="#8a6540" />
        <Bx size={[2.8, 0.15, 1.2]} p={[0, 0.9, 0]} c="#e3c76a" />
        <Cy rt={0.3} rb={0.3} h={0.8} seg={10} p={[0, 1.0, 0]} rot={[0, 0, Math.PI / 2]} c="#f4efe2" />
        <Sp rad={0.32} p={[-0.7, 1.3, 0]} c="#f0cba8" />
        <Tor rad={0.4} tube={0.04} p={[-0.7, 1.75, 0]} rot={[Math.PI / 2, 0, 0]} c="#f2c94c" />
      </group>
    </group>
  );
}
