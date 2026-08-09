import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Html } from '@react-three/drei';
import * as THREE from 'three';

interface NetworkNode {
  position: [number, number, number];
  color: string;
  name: string;
  category: string;
  verified: boolean;
}

function ParticleNetwork() {
  const pointsRef = useRef<THREE.Points>(null!);
  const linesRef = useRef<THREE.LineSegments>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  // Generate node positions & colors
  const { positions, colors, linesGeometry, nodes } = useMemo(() => {
    const count = 45;
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const nodeList: NetworkNode[] = [];

    const verifiedColor = new THREE.Color('#10B981');
    const warningColor = new THREE.Color('#F59E0B');
    const dangerColor = new THREE.Color('#EF4444');

    const sampleEntities = [
      { name: 'State Bank of India', verified: true, category: 'BANK' },
      { name: 'HDFC Bank', verified: true, category: 'BANK' },
      { name: 'KreditBee', verified: true, category: 'NBFC' },
      { name: 'Bajaj Finance', verified: true, category: 'NBFC' },
      { name: 'ICICI Loans24', verified: false, category: 'IMPERSONATOR' },
      { name: 'Cash Star 7 Days', verified: false, category: 'SCAM_APK' },
      { name: 'Fast Rupee', verified: false, category: 'UNREGISTERED' }
    ];

    for (let i = 0; i < count; i++) {
      const radius = 2.4 + Math.random() * 0.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      const isScam = i % 5 === 0;
      const isWarning = i % 7 === 0;
      const c = isScam ? dangerColor : isWarning ? warningColor : verifiedColor;

      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;

      const entity = sampleEntities[i % sampleEntities.length];
      nodeList.push({
        position: [x, y, z],
        color: isScam ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981',
        name: entity.name,
        category: entity.category,
        verified: !isScam
      });
    }

    // Connect close points with lines
    const lineIndices: number[] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 1.3) {
          lineIndices.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
          lineIndices.push(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineIndices, 3));

    return {
      positions: pos,
      colors: cols,
      linesGeometry: lineGeo,
      nodes: nodeList
    };
  }, []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Network Connecting Lines */}
      <lineSegments geometry={linesGeometry}>
        <lineBasicMaterial color="#06B6D4" transparent opacity={0.25} />
      </lineSegments>

      {/* Pulsating Nodes */}
      {nodes.slice(0, 14).map((node, index) => (
        <Float key={index} speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
          <mesh position={node.position}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={0.8}
              roughness={0.2}
              metalness={0.8}
            />
            {index < 5 && (
              <Html distanceFactor={8} position={[0, 0.12, 0]}>
                <div className={`px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap backdrop-blur-md flex items-center gap-1 shadow-lg border ${
                  node.verified
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/30'
                    : 'bg-red-950/80 text-red-400 border-red-500/40 animate-pulse'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${node.verified ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {node.name}
                </div>
              </Html>
            )}
          </mesh>
        </Float>
      ))}

      {/* Inner Metallic Core Sphere */}
      <mesh>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshPhysicalMaterial
          color="#0F172A"
          roughness={0.1}
          metalness={0.9}
          transmission={0.6}
          thickness={1.2}
          clearcoat={1}
          wireframe
        />
      </mesh>
    </group>
  );
}

export function Hero3DCanvas() {
  return (
    <div className="w-full h-[420px] md:h-[500px] relative rounded-2xl overflow-hidden glass-panel border border-slate-800">
      {/* Overlay Ambient Glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-fin-dark via-transparent to-transparent z-10 pointer-events-none" />
      
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 48 }}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-10, -10, -5]} intensity={0.8} color="#10B981" />
        <pointLight position={[5, 5, 5]} intensity={0.6} color="#06B6D4" />
        
        <ParticleNetwork />
        
        <OrbitControls
          enableZoom={false}
          autoRotate
          autoRotateSpeed={0.8}
          maxPolarAngle={Math.PI / 1.8}
          minPolarAngle={Math.PI / 2.5}
        />
      </Canvas>

      <div className="absolute bottom-4 right-4 z-20 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60 text-[11px] text-slate-400 backdrop-blur-md flex items-center gap-2 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        3D Interactive Safety Network Graph (Drag to Rotate)
      </div>
    </div>
  );
}
