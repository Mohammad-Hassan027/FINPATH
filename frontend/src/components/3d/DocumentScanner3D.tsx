import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';

function Document3DMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.15;
      meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.08;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <boxGeometry args={[2.0, 2.7, 0.05]} />
        <meshStandardMaterial
          color="#1E293B"
          metalness={0.8}
          roughness={0.2}
          emissive="#06B6D4"
          emissiveIntensity={0.15}
        />
      </mesh>
    </Float>
  );
}

export function DocumentScanner3D({ isScanning }: { isScanning: boolean }) {
  return (
    <div className="w-full h-[260px] relative rounded-xl overflow-hidden glass-panel border border-cyan-500/30 flex items-center justify-center">
      {/* WebGL 3D Document Canvas */}
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 3.5], fov: 45 }}
        className="w-full h-full cursor-grab"
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <pointLight position={[0, 0, 2]} intensity={0.8} color="#10B981" />
        
        <Document3DMesh />
        <OrbitControls enableZoom={false} />
      </Canvas>

      {/* Framer Motion Scanning Laser Line */}
      {isScanning && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden flex flex-col justify-between">
          <motion.div
            className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#06b6d4] z-20"
            initial={{ y: 0 }}
            animate={{ y: [0, 240, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          />
          <div className="absolute inset-0 bg-cyan-500/10 backdrop-blur-[1px] animate-pulse" />
        </div>
      )}

      {/* HUD Info Badge */}
      <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-slate-900/80 border border-slate-700/60 text-[10px] text-cyan-400 font-mono flex items-center gap-1.5">
        <span className={`w-2 h-2 rounded-full ${isScanning ? 'bg-cyan-400 animate-ping' : 'bg-emerald-400'}`} />
        {isScanning ? 'GEMINI 1.5 FLASH OCR SCAN ACTIVE...' : 'READY FOR OCR DOCUMENT SCAN'}
      </div>
    </div>
  );
}
