import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, Cloud, Clouds } from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";

function Mountain({
  position,
  scale = 1,
  color = "#f2f6fa",
  peakColor = "#ffffff",
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  peakColor?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <coneGeometry args={[3, 5, 6]} />
        <meshStandardMaterial color={color} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <coneGeometry args={[1.2, 1.6, 6]} />
        <meshStandardMaterial color={peakColor} flatShading roughness={0.6} />
      </mesh>
    </group>
  );
}

function Climber() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.position.y = -1.2 + Math.sin(t * 2) * 0.05;
    ref.current.rotation.y = Math.sin(t * 0.4) * 0.2;
  });
  return (
    <group ref={ref} position={[0, -1.2, 2]}>
      {/* body */}
      <mesh position={[0, 0.4, 0]}>
        <capsuleGeometry args={[0.18, 0.5, 4, 8]} />
        <meshStandardMaterial color="#c35328" />
      </mesh>
      {/* head */}
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#fd7e49" />
      </mesh>
      {/* backpack */}
      <mesh position={[0, 0.4, -0.15]}>
        <boxGeometry args={[0.28, 0.4, 0.15]} />
        <meshStandardMaterial color="#1db191" />
      </mesh>
      {/* flag */}
      <mesh position={[0.2, 0.9, 0]} rotation={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.01, 0.01, 0.9]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0.32, 1.15, 0]} rotation={[0, 0, -0.2]}>
        <planeGeometry args={[0.25, 0.18]} />
        <meshStandardMaterial color="#1db191" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function SnowParticles() {
  const ref = useRef<THREE.Points>(null);
  const count = 400;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 30;
    positions[i * 3 + 1] = Math.random() * 15;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  useFrame(() => {
    if (!ref.current) return;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= 0.015;
      arr[i * 3] += Math.sin((arr[i * 3 + 1] + i) * 0.5) * 0.002;
      if (arr[i * 3 + 1] < -2) arr[i * 3 + 1] = 15;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#ffffff" transparent opacity={0.8} />
    </points>
  );
}

function Camera() {
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    state.camera.position.x = Math.sin(t * 0.15) * 1.2;
    state.camera.lookAt(0, 0.5, 0);
  });
  return null;
}

export function EverestScene({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Canvas
        shadows
        camera={{ position: [0, 1.5, 8], fov: 55 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#0b1728"]} />
        <fog attach="fog" args={["#0b1728", 10, 25]} />

        <ambientLight intensity={0.5} />
        <directionalLight
          position={[6, 10, 5]}
          intensity={1.2}
          color="#fd7e49"
          castShadow
        />
        <directionalLight position={[-6, 4, -5]} intensity={0.4} color="#1db191" />

        <Suspense fallback={null}>
          <Stars radius={50} depth={40} count={2000} factor={3} fade speed={0.5} />

          {/* Mountain range */}
          <Mountain position={[-5, -2, -4]} scale={1.4} color="#a8b8c8" />
          <Mountain position={[5, -1.5, -3]} scale={1.6} color="#98a8b8" />
          <Mountain position={[0, -1, -5]} scale={2.2} color="#e8eef4" peakColor="#ffffff" />
          <Mountain position={[-2, -2.2, -1]} scale={0.9} color="#8a9baa" />
          <Mountain position={[3, -2, -1.5]} scale={1.0} color="#7d8d9c" />

          {/* Ground */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial color="#dfe8ef" />
          </mesh>

          <Climber />

          <Clouds material={THREE.MeshBasicMaterial}>
            <Cloud segments={20} bounds={[8, 2, 2]} volume={4} color="#c35328" opacity={0.35} position={[-4, 3, -3]} />
            <Cloud segments={20} bounds={[8, 2, 2]} volume={4} color="#fd7e49" opacity={0.4} position={[4, 4, -4]} />
            <Cloud segments={12} bounds={[6, 1.5, 1.5]} volume={3} color="#1db191" opacity={0.25} position={[0, 5, -6]} />
          </Clouds>

          <SnowParticles />
          <Camera />
        </Suspense>
      </Canvas>
    </div>
  );
}