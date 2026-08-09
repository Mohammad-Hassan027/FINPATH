import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';

interface RiskShieldProps {
  score: number;
}

function MetallicShieldMesh({ score }: { score: number }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);

  // Dynamic color calculation based on score threshold
  const color = score >= 75 ? '#10B981' : score >= 45 ? '#F59E0B' : '#EF4444';
  const emissiveIntensity = score >= 75 ? 0.4 : score >= 45 ? 0.6 : 0.9;

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.4;
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.2;
    }
  });

  return (
    <group scale={1.1}>
      {/* Outer Rotating Shield Geometric Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[1.5, 0.04, 16, 100]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emissiveIntensity}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Main 3D Metallic Risk Shield Mesh */}
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.2}>
        <mesh ref={meshRef} position={[0, 0, 0]}>
          <cylinderGeometry args={[1.1, 0.4, 0.3, 6]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
            roughness={0.15}
            metalness={0.85}
            flatShading
          />
        </mesh>
      </Float>

      {/* Inner Glowing Crystal Core */}
      <mesh position={[0, 0, 0]}>
        <octahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={color}
          emissiveIntensity={1.2}
          wireframe
        />
      </mesh>
    </group>
  );
}

export function RiskShield3DCanvas({ score }: RiskShieldProps) {
  return (
    <div className="w-full h-[220px] relative flex items-center justify-center">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 3.8], fov: 45 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <pointLight position={[-5, -5, -5]} intensity={1.0} color="#10B981" />
        
        <MetallicShieldMesh score={score} />

        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.5} />
      </Canvas>

      {/* Center Score Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className={`text-4xl font-extrabold font-mono drop-shadow-md ${
          score >= 75 ? 'text-emerald-400' : score >= 45 ? 'text-amber-400' : 'text-red-400 animate-pulse'
        }`}>
          {score}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          / 100 Safety Index
        </span>
      </div>
    </div>
  );
}
