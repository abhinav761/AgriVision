import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PerspectiveCamera, Environment, ScrollControls, useScroll, MeshDistortMaterial, Sphere } from '@react-three/drei';
import * as THREE from 'three';

function PlantModel() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const scroll = useScroll();

  useFrame((state) => {
    const offset = scroll.offset; // 0 to 1

    // 1. Rotation based on scroll
    meshRef.current.rotation.y = offset * Math.PI * 2;
    
    // 2. Position movement: move from center to a side view
    meshRef.current.position.x = Math.sin(offset * Math.PI) * 2;
    meshRef.current.position.z = Math.cos(offset * Math.PI) * 2;

    // 3. Scale effect: zoom in as user scrolls
    const scale = 1 + offset * 2;
    meshRef.current.scale.set(scale, scale, scale);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <MeshDistortMaterial
        color={scroll.offset > 0.5 ? "#fbbf24" : "#064e3b"}
        speed={2}
        distort={0.3 + scroll.offset * 0.4}
        radius={1}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  );
}

function ScanLines() {
  const scroll = useScroll();
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const offset = scroll.offset;
    // Only show scan lines in the middle of the scroll
    groupRef.current.visible = offset > 0.3 && offset < 0.7;
    groupRef.current.position.y = (offset - 0.5) * 5;
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[1.1, 1.15, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function Scene() {
  return (
    <Canvas className="absolute inset-0 -z-10" camera={{ position: [0, 0, 5], fov: 45 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <Environment preset="forest" />
      
      <ScrollControls pages={3} damping={0.2}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <PlantModel />
        </Float>
        <ScanLines />
      </ScrollControls>

      <PerspectiveCamera makeDefault position={[0, 0, 5]} />
    </Canvas>
  );
}
