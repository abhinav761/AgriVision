import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { MotionValue } from 'framer-motion';
import * as THREE from 'three';

function makeLeafGeometry() {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  const lengthSegments = 24;
  const widthSegments = 12;

  for (let i = 0; i <= lengthSegments; i += 1) {
    const t = i / lengthSegments;
    const halfWidth = Math.pow(Math.sin(Math.PI * t), 0.78) * 0.37;
    for (let j = 0; j <= widthSegments; j += 1) {
      const across = (j / widthSegments) * 2 - 1;
      const ridge = (1 - Math.abs(across)) * Math.sin(Math.PI * t) * 0.065;
      positions.push(t * 1.05, across * halfWidth, ridge - across * across * 0.025);
      if (i < lengthSegments && j < widthSegments) {
        const a = i * (widthSegments + 1) + j;
        const b = a + widthSegments + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeVeinGeometry() {
  const points: number[] = [];
  const addLine = (ax: number, ay: number, bx: number, by: number) => points.push(ax, ay, 0.014, bx, by, 0.014);
  addLine(0.02, 0, 1.01, 0);
  for (let index = 1; index <= 5; index += 1) {
    const t = index / 6;
    const width = Math.pow(Math.sin(Math.PI * t), 0.78) * 0.37;
    for (const side of [-1, 1]) {
      addLine(t * 1.05, 0, Math.min(1, t + 0.13) * 1.05, side * width * 0.72);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  return geometry;
}

function Leaf({ angle, height, size, color, geometry, veins }: { angle: number; height: number; size: number; color: string; geometry: THREE.BufferGeometry; veins: THREE.BufferGeometry }) {
  return (
    <group position={[0, height, 0]} rotation={[0, angle, angle > Math.PI ? -0.42 : 0.42]} scale={size}>
      <mesh position={[0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.009, 0.014, 0.98, 6]} />
        <meshStandardMaterial color="#8b9a6a" roughness={0.9} />
      </mesh>
      <mesh geometry={geometry} castShadow>
        <meshStandardMaterial color={color} roughness={0.64} side={THREE.DoubleSide} />
      </mesh>
      <lineSegments geometry={veins}><lineBasicMaterial color="#d3d4a4" transparent opacity={0.34} /></lineSegments>
    </group>
  );
}

function BotanicalSpecimen({ progress }: { progress?: MotionValue<number> }) {
  const plant = useRef<THREE.Group>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const leafGeometry = useMemo(() => makeLeafGeometry(), []);
  const veinGeometry = useMemo(() => makeVeinGeometry(), []);
  const stem = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.025, 0.75, 0),
    new THREE.Vector3(-0.015, 1.65, 0.01),
    new THREE.Vector3(0.08, 2.75, 0.02),
  ]), []);
  const stemGeometry = useMemo(() => new THREE.TubeGeometry(stem, 48, 0.025, 8, false), [stem]);
  const leafColors = ['#31563c', '#426b48', '#57794e', '#678358', '#82915e', '#385d40'];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => () => stemGeometry.dispose(), [stemGeometry]);
  useEffect(() => () => leafGeometry.dispose(), [leafGeometry]);
  useEffect(() => () => veinGeometry.dispose(), [veinGeometry]);

  useFrame(({ clock, camera }) => {
    if (!plant.current || reducedMotion) return;
    const time = clock.getElapsedTime();
    const scroll = progress?.get() ?? 0;
    plant.current.rotation.z = Math.sin(time * 0.42) * 0.012 + (scroll - 0.5) * 0.18;
    plant.current.rotation.x = Math.sin(time * 0.31) * 0.012;
    const focus = scroll < 0.5 ? scroll * 2 : (1 - scroll) * 2;
    camera.position.set(-0.28 + focus * 0.38, 0.08 + scroll * 0.22, 6.4 - focus * 1.35);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  });

  return (
    <group ref={plant} position={[0.12, -1.65, 0]} rotation={[0, -0.28, -0.04]}>
      <mesh geometry={stemGeometry} castShadow>
        <meshStandardMaterial color="#718152" roughness={0.82} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => {
        const height = 0.42 + index * 0.37;
        const size = 0.88 + Math.sin(index * 2.1) * 0.11;
        const angle = index * 2.38;
        return <Leaf key={index} height={height} angle={angle} size={size} color={leafColors[index]} geometry={leafGeometry} veins={veinGeometry} />;
      })}
      <Leaf height={2.48} angle={0.2} size={0.78} color="#96a36b" geometry={leafGeometry} veins={veinGeometry} />
      <mesh position={[0.02, -0.02, 0]}>
        <cylinderGeometry args={[0.38, 0.5, 0.13, 48]} />
        <meshStandardMaterial color="#88795d" roughness={1} />
      </mesh>
    </group>
  );
}

export default function Scene({ onReady, progress }: { onReady?: () => void; progress?: MotionValue<number> }) {
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '80px' });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="scene-canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? 'always' : 'never'}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
        camera={{ position: [0, 0, 6.4], fov: 36 }}
        onCreated={() => {
          container.current?.classList.add('webgl-ready');
          onReady?.();
        }}
        fallback={null}
      >
        <ambientLight intensity={1.25} />
        <directionalLight position={[3, 5, 4]} intensity={2.1} />
        <directionalLight position={[-4, 1, -2]} intensity={0.65} color="#d2b78b" />
        <BotanicalSpecimen progress={progress} />
      </Canvas>
    </div>
  );
}
