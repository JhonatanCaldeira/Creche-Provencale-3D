import { OrbitControls } from '@react-three/drei';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { Suspense, useEffect, useRef, type ElementRef, type RefObject } from 'react';
import * as THREE from 'three';
import { CATALOG_BY_ID } from '../data/catalog';
import { CatalogModel } from '../models';
import { GRID_CM, newUid, type Action } from '../scene/sceneReducer';
import { downloadBlob } from '../scene/storage';
import type { SceneItem, SceneState } from '../types';
import { Terrain } from './Terrain';

export const DRAG_MIME = 'application/x-creche-item';

/** Imperative bridge so the DOM UI (drop zone, header buttons) can talk to the WebGL scene. */
export interface StageApi {
  /** Screen → terrain coordinates in cm (x: left→right, y: back→front), or null if the ray misses the ground plane. */
  screenToGround(clientX: number, clientY: number): { x: number; y: number } | null;
  capturePng(): void;
  resetView(): void;
}

interface Props {
  scene: SceneState;
  selectedUid: string | null;
  onSelect: (uid: string | null) => void;
  dispatch: (a: Action) => void;
  apiRef: RefObject<StageApi | null>;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function World({ scene, selectedUid, onSelect, dispatch, apiRef }: Props) {
  const { camera, gl, scene: threeScene } = useThree();
  const controls = useRef<ElementRef<typeof OrbitControls>>(null);
  const sRef = useRef(scene);
  sRef.current = scene;
  const W = scene.widthCm;
  const D = scene.depthCm;

  const resetView = () => {
    const m = Math.max(W, D * 1.6);
    camera.position.set(0, m * 0.62, m * 0.78);
    camera.lookAt(0, 0, 0);
    if (controls.current) {
      controls.current.target.set(0, 0, 0);
      controls.current.update();
    }
  };

  const toGround = (clientX: number, clientY: number) => {
    const r = gl.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    const ok = rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit);
    return ok ? { x: hit.x + sRef.current.widthCm / 2, y: hit.z + sRef.current.depthCm / 2 } : null;
  };

  // Reset the camera whenever the terrain size changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(resetView, [W, D]);

  useEffect(() => {
    apiRef.current = {
      screenToGround: toGround,
      resetView,
      capturePng: () => {
        const hidden: THREE.Object3D[] = [];
        threeScene.traverse((o) => {
          if (o.userData.ui && o.visible) {
            o.visible = false;
            hidden.push(o);
          }
        });
        gl.render(threeScene, camera);
        gl.domElement.toBlob((b) => b && downloadBlob(b, 'creche-provencale.png'), 'image/png');
        hidden.forEach((o) => (o.visible = true));
      },
    };
  });

  const place = (x: number, y: number) => {
    const s = sRef.current;
    let nx = clamp(x, 0, s.widthCm);
    let ny = clamp(y, 0, s.depthCm);
    if (s.snapToGrid) {
      nx = clamp(Math.round(nx / GRID_CM) * GRID_CM, 0, s.widthCm);
      ny = clamp(Math.round(ny / GRID_CM) * GRID_CM, 0, s.depthCm);
    }
    return { x: nx, y: ny };
  };

  const startDrag = (e: ThreeEvent<PointerEvent>, item: SceneItem) => {
    e.stopPropagation();
    onSelect(item.uid);
    const g = toGround(e.nativeEvent.clientX, e.nativeEvent.clientY);
    if (!g) return;
    const dx = item.x - g.x;
    const dy = item.y - g.y;
    const sx = e.nativeEvent.clientX;
    const sy = e.nativeEvent.clientY;
    let started = false;
    if (controls.current) controls.current.enabled = false;

    const move = (ev: PointerEvent) => {
      if (!started) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
        started = true;
        dispatch({ type: 'checkpoint' }); // one undo step per drag gesture
      }
      const p = toGround(ev.clientX, ev.clientY);
      if (p) dispatch({ type: 'patchItem', uid: item.uid, patch: place(p.x + dx, p.y + dy), transient: true });
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (controls.current) controls.current.enabled = true;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const S = Math.max(W, D) * 0.8;
  return (
    <>
      <color attach="background" args={['#cfe2ee']} />
      <hemisphereLight args={['#fff6dc', '#8a7a58', 0.8]} />
      <directionalLight
        castShadow
        position={[W * 0.5, Math.max(W, D) * 1.2, D * 0.9]}
        intensity={2.4}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-S}
        shadow-camera-right={S}
        shadow-camera-top={S}
        shadow-camera-bottom={-S}
        shadow-camera-near={1}
        shadow-camera-far={Math.max(W, D) * 4}
        shadow-bias={-0.0004}
      />
      <OrbitControls ref={controls} makeDefault enableDamping maxPolarAngle={Math.PI / 2.05} minDistance={15} maxDistance={Math.max(W, D) * 3} />
      <Terrain widthCm={W} depthCm={D} texture={scene.texture} showGrid={scene.snapToGrid} />

      {scene.items.map((item) => {
        const cat = CATALOG_BY_ID.get(item.catalogId);
        if (!cat) return null;
        const selected = item.uid === selectedUid;
        const ringR = Math.max(cat.defaultWidthCm, cat.defaultDepthCm) * 0.6;
        return (
          <group
            key={item.uid}
            position={[item.x - W / 2, 0, item.y - D / 2]}
            rotation={[0, (item.rotationY * Math.PI) / 180, 0]}
            scale={[(item.flipX ? -1 : 1) * item.scale, item.scale, item.scale]}
            onPointerDown={(e) => startDrag(e, item)}
          >
            <Suspense fallback={null}>
              <CatalogModel item={cat} />
            </Suspense>
            {selected && (
              <group userData={{ ui: true }} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <mesh>
                  <ringGeometry args={[ringR, ringR * 1.1, 48]} />
                  <meshBasicMaterial color="#f2c94c" side={THREE.DoubleSide} depthWrite={false} />
                </mesh>
                <mesh>
                  <circleGeometry args={[ringR, 48]} />
                  <meshBasicMaterial color="#f2c94c" transparent opacity={0.18} depthWrite={false} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </>
  );
}

export function Stage3D(props: Props) {
  const { apiRef, scene, dispatch, onSelect } = props;
  const dropItem = (e: React.DragEvent) => {
    const id = e.dataTransfer.getData(DRAG_MIME);
    if (!CATALOG_BY_ID.has(id)) return;
    e.preventDefault();
    const g = apiRef.current?.screenToGround(e.clientX, e.clientY);
    if (!g) return;
    const item: SceneItem = {
      uid: newUid(),
      catalogId: id,
      x: clamp(g.x, 0, scene.widthCm),
      y: clamp(g.y, 0, scene.depthCm),
      scale: 1,
      flipX: false,
      rotationY: 0,
    };
    dispatch({ type: 'addItem', item });
    onSelect(item.uid);
  };

  return (
    <div
      className="relative h-full min-h-[420px] w-full overflow-hidden rounded-xl shadow-lg"
      onDragOver={(e) => e.dataTransfer.types.includes(DRAG_MIME) && e.preventDefault()}
      onDrop={dropItem}
    >
      <Canvas
        shadows="soft"
        camera={{ fov: 40, near: 1, far: 4000, position: [0, 80, 100] }}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onPointerMissed={() => onSelect(null)}
      >
        <World {...props} />
      </Canvas>
      {scene.items.length === 0 && (
        <p className="pointer-events-none absolute inset-x-0 top-4 text-center font-serif text-lg text-stone-700/80">
          Glissez un élément du catalogue sur le terrain · Clic droit : déplacer la vue · Molette : zoom
        </p>
      )}
    </div>
  );
}
