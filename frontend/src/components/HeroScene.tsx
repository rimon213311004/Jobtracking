'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Icosahedron, OrbitControls, Sphere, Stars, Torus } from '@react-three/drei';
import * as THREE from 'three';
import type { Stats } from '@/lib/types';
import { STATUS_META } from '@/lib/types';

function CoreOrb() {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * 0.15;
    mesh.current.rotation.x += delta * 0.05;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.2) * 0.03;
    mesh.current.scale.setScalar(pulse);
  });

  return (
    <group>
      <Icosahedron ref={mesh} args={[1.35, 4]}>
        <meshStandardMaterial
          color="#1e3a8a"
          emissive="#3b82f6"
          emissiveIntensity={0.45}
          roughness={0.15}
          metalness={0.9}
          wireframe
        />
      </Icosahedron>
      <Sphere args={[1.15, 64, 64]}>
        <meshStandardMaterial
          color="#0f172a"
          emissive="#1d4ed8"
          emissiveIntensity={0.3}
          roughness={0.1}
          metalness={0.95}
        />
      </Sphere>
    </group>
  );
}

interface NodeSpec {
  color: string;
  radius: number;
  speed: number;
  tilt: number;
  phase: number;
  size: number;
}

function OrbitingNode({ spec }: { spec: NodeSpec }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * spec.speed + spec.phase;
    ref.current.position.set(
      Math.cos(t) * spec.radius,
      Math.sin(t) * spec.radius * Math.sin(spec.tilt),
      Math.sin(t) * spec.radius * Math.cos(spec.tilt)
    );
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[spec.size, 20, 20]} />
      <meshStandardMaterial
        color={spec.color}
        emissive={spec.color}
        emissiveIntensity={1.6}
        toneMapped={false}
      />
    </mesh>
  );
}

// Each orbiting node represents a real application, colored by its status.
function StatusNodes({ stats }: { stats: Stats }) {
  const specs = useMemo<NodeSpec[]>(() => {
    const out: NodeSpec[] = [];
    const entries = Object.entries(STATUS_META) as [keyof typeof STATUS_META, { color: string }][];

    entries.forEach(([status, meta], groupIndex) => {
      // Cap nodes per status so a 596-application account stays performant.
      const count = Math.min(stats[status], 14);
      for (let i = 0; i < count; i++) {
        out.push({
          color: meta.color,
          radius: 2.1 + groupIndex * 0.42,
          speed: 0.22 + groupIndex * 0.06,
          tilt: groupIndex * 0.55,
          phase: (i / Math.max(count, 1)) * Math.PI * 2,
          size: 0.055,
        });
      }
    });
    return out;
  }, [stats]);

  return (
    <>
      {specs.map((spec, i) => (
        <OrbitingNode key={i} spec={spec} />
      ))}
    </>
  );
}

function OrbitRings() {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.04;
  });

  return (
    <group ref={group}>
      {[2.1, 2.52, 2.94, 3.36, 3.78].map((r, i) => (
        <Torus key={r} args={[r, 0.004, 8, 128]} rotation={[Math.PI / 2, 0, i * 0.55]}>
          <meshBasicMaterial
            color={Object.values(STATUS_META)[i].color}
            transparent
            opacity={0.28}
          />
        </Torus>
      ))}
    </group>
  );
}

export default function HeroScene({ stats }: { stats: Stats }) {
  return (
    <Canvas
      camera={{ position: [0, 1.6, 6.4], fov: 48 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[6, 6, 6]} intensity={90} color="#60a5fa" />
      <pointLight position={[-6, -3, -4]} intensity={60} color="#a855f7" />

      <Stars radius={60} depth={40} count={2200} factor={3.5} fade speed={0.7} />

      <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.5}>
        <CoreOrb />
      </Float>

      <OrbitRings />
      <StatusNodes stats={stats} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.7}
      />
    </Canvas>
  );
}
