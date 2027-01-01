import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function OrbitalSatellite({
  radius,
  speed,
  color,
  size,
  inclination,
}: {
  radius: number;
  speed: number;
  color: string;
  size: number;
  inclination: number;
}) {
  const orbitRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.z += speed * 0.01;
      orbitRef.current.rotation.x = inclination;
    }
  });

  return (
    <group ref={orbitRef}>
      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>

      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[size * 3, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.12}
        />
      </mesh>
    </group>
  );
}

function Globe() {
  const globeRef = useRef<THREE.Group>(null);
  const orbitOne = useRef<THREE.Group>(null);
  const orbitTwo = useRef<THREE.Group>(null);
  const orbitThree = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  // Globe surface particles
  const globeParticles = useMemo(() => {
    const positions: number[] = [];
    const count = 1800;
    const radius = 1.4;

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const horizontalRadius = Math.sqrt(1 - y * y);
      const angle = Math.PI * (3 - Math.sqrt(5)) * i;

      positions.push(
        Math.cos(angle) * horizontalRadius * radius,
        y * radius,
        Math.sin(angle) * horizontalRadius * radius
      );
    }

    return new Float32Array(positions);
  }, []);

  // Floating space particles
  const starPositions = useMemo(() => {
    const positions: number[] = [];

    for (let i = 0; i < 700; i++) {
      positions.push(
        (Math.sin(i * 127.1) * 0.5 + 0.5) * 10 - 5,
        (Math.sin(i * 311.7) * 0.5 + 0.5) * 8 - 4,
        (Math.sin(i * 74.7) * 0.5 + 0.5) * 5 - 2.5
      );
    }

    return new Float32Array(positions);
  }, []);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    // Globe rotation
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.18;
      globeRef.current.rotation.x = Math.sin(time * 0.3) * 0.08;
    }

    // Three orbital systems
    if (orbitOne.current) {
      orbitOne.current.rotation.z += delta * 0.35;
      orbitOne.current.rotation.x = 0.7;
    }

    if (orbitTwo.current) {
      orbitTwo.current.rotation.z -= delta * 0.24;
      orbitTwo.current.rotation.y = Math.sin(time * 0.4) * 0.3;
    }

    if (orbitThree.current) {
      orbitThree.current.rotation.y += delta * 0.3;
      orbitThree.current.rotation.x = 1.2;
    }

    // Pulsating energy core
    if (coreRef.current) {
      const pulse = 1 + Math.sin(time * 2.5) * 0.045;
      coreRef.current.scale.setScalar(pulse);
    }

    // Scanning ring animation
    if (scanRef.current) {
      scanRef.current.rotation.y += delta * 0.9;
      scanRef.current.rotation.x =
        Math.sin(time * 0.7) * 0.5;
    }

    // Floating space environment
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.015;
      starsRef.current.rotation.x =
        Math.sin(time * 0.15) * 0.04;
    }
  });

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.7} />

      <pointLight
        position={[3, 3, 4]}
        intensity={25}
        color="#a78bfa"
      />

      <pointLight
        position={[-4, -2, -3]}
        intensity={20}
        color="#6d28d9"
      />

      <pointLight
        position={[0, 4, -2]}
        intensity={12}
        color="#c4b5fd"
      />

      {/* Background stars */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#c4b5fd"
          size={0.025}
          transparent
          opacity={0.65}
          sizeAttenuation
        />
      </points>

      {/* Main globe */}
      <group ref={globeRef}>
        {/* Energy core */}
        <mesh ref={coreRef}>
          <sphereGeometry args={[1.32, 64, 64]} />
          <meshBasicMaterial
            color="#31106b"
            transparent
            opacity={0.22}
          />
        </mesh>

        {/* Globe wireframe */}
        <mesh>
          <sphereGeometry args={[1.4, 48, 48]} />
          <meshBasicMaterial
            color="#8b5cf6"
            wireframe
            transparent
            opacity={0.32}
          />
        </mesh>

        {/* Surface particles */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[globeParticles, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#d8b4fe"
            size={0.022}
            transparent
            opacity={0.95}
            sizeAttenuation
          />
        </points>

        {/* Inner energy sphere */}
        <mesh>
          <sphereGeometry args={[1.25, 48, 48]} />
          <meshBasicMaterial
            color="#7c3aed"
            transparent
            opacity={0.055}
          />
        </mesh>
      </group>

      {/* Main orbital ring */}
      <group ref={orbitOne}>
        <mesh>
          <torusGeometry args={[1.85, 0.008, 12, 200]} />
          <meshBasicMaterial color="#c4b5fd" />
        </mesh>

        <OrbitalSatellite
          radius={1.85}
          speed={1.4}
          color="#ffffff"
          size={0.055}
          inclination={0}
        />

        <OrbitalSatellite
          radius={1.85}
          speed={-0.8}
          color="#a78bfa"
          size={0.035}
          inclination={0}
        />
      </group>

      {/* Second orbital ring */}
      <group ref={orbitTwo}>
        <mesh>
          <torusGeometry args={[2.05, 0.006, 8, 200]} />
          <meshBasicMaterial
            color="#7c3aed"
            transparent
            opacity={0.8}
          />
        </mesh>

        <OrbitalSatellite
          radius={2.05}
          speed={1.2}
          color="#e9d5ff"
          size={0.045}
          inclination={0}
        />
      </group>

      {/* Third orbital ring */}
      <group ref={orbitThree}>
        <mesh>
          <torusGeometry args={[2.25, 0.004, 8, 200]} />
          <meshBasicMaterial
            color="#8b5cf6"
            transparent
            opacity={0.45}
          />
        </mesh>
      </group>

      {/* Moving scan ring */}
      <mesh ref={scanRef}>
        <torusGeometry args={[1.48, 0.012, 8, 180]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.8}
        />
      </mesh>
    </>
  );
}

export default function GlobeScene() {
  return (
    <div className="globe-scene">
      <Canvas
        camera={{ position: [0, 0, 5.7], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <Globe />
      </Canvas>
    </div>
  );
}
