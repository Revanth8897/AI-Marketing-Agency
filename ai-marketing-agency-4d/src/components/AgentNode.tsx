import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { AgentMeta } from '../types';

interface AgentNodeProps {
  agent: AgentMeta;
  isActive: boolean;
  isCompleted: boolean;
  isOverview: boolean;
  onSelect: (id: AgentMeta['id']) => void;
}

export const AgentNode: React.FC<AgentNodeProps> = ({
  agent,
  isActive,
  isCompleted,
  isOverview,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const targetScale = isActive ? 1.42 : hovered ? 1.18 : isOverview ? 1.0 : 0.78;
  const targetEmissive = isActive ? 2.5 : hovered ? 1.6 : isCompleted ? 1.15 : 0.45;
  const colorObj = new THREE.Color(agent.color);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, delta * 5);
      groupRef.current.scale.setScalar(s);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * (isActive ? 1.35 : 0.4);
      coreRef.current.rotation.x = Math.sin(t * 0.7 + agent.id) * 0.25;
      const mat = coreRef.current.material as THREE.MeshStandardMaterial;
      const pulse = isActive ? Math.sin(t * 4.5) * 0.5 : 0;
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        targetEmissive + pulse,
        delta * 6
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * (isActive ? 1.05 : 0.28);
      ring1Ref.current.rotation.x = Math.PI / 2.2 + Math.sin(t * 0.6 + agent.id) * 0.15;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * (isActive ? 1.25 : 0.32);
      ring2Ref.current.rotation.x = Math.PI / 3 + Math.cos(t * 0.5 + agent.id) * 0.15;
    }
  });

  return (
    <group
      position={agent.position}
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(agent.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <Float speed={isActive ? 2.8 : 1.2} rotationIntensity={0.2} floatIntensity={isActive ? 0.38 : 0.18}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial
            color={isActive || isCompleted ? colorObj : '#1e293b'}
            emissive={colorObj}
            emissiveIntensity={targetEmissive}
            roughness={0.18}
            metalness={0.88}
          />
        </mesh>

        <mesh scale={1.2}>
          <icosahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial
            color={agent.color}
            wireframe
            transparent
            opacity={isActive ? 0.6 : hovered ? 0.42 : 0.16}
          />
        </mesh>

        <mesh ref={ring1Ref}>
          <torusGeometry args={[0.72, 0.018, 12, 48]} />
          <meshBasicMaterial
            color={agent.color}
            transparent
            opacity={isActive ? 0.92 : isCompleted ? 0.55 : 0.22}
          />
        </mesh>

        <mesh ref={ring2Ref}>
          <torusGeometry args={[0.92, 0.012, 8, 48]} />
          <meshBasicMaterial
            color={agent.color}
            transparent
            opacity={isActive ? 0.55 : 0.14}
          />
        </mesh>

        <Html
          position={[0, -1.2, 0]}
          center
          distanceFactor={10}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap tracking-wide transition-all duration-300 border ${
              isActive
                ? 'bg-[#090d1f]/90 text-white border-cyan-400/80 shadow-[0_0_22px_rgba(34,211,238,0.5)] scale-110'
                : isCompleted
                ? 'bg-[#090d1f]/75 text-emerald-300 border-emerald-400/45'
                : 'bg-[#090d1f]/55 text-slate-400 border-white/10'
            }`}
          >
            <span className="opacity-65 mr-1">0{agent.id}</span>
            {agent.shortTitle}
          </div>
        </Html>
      </Float>
    </group>
  );
};
