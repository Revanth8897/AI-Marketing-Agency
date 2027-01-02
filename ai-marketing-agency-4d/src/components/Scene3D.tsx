import { MeshDistortMaterial, OrbitControls, Sparkles, Stars } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { AGENTS_META } from '../data/mockData';
import { WorkflowStep } from '../types';
import { AgentNode } from './AgentNode';

interface Scene3DProps {
  currentStep: WorkflowStep;
  isAutoTour: boolean;
  onSelectAgent: (step: WorkflowStep) => void;
}

/** 4D Morphing Spatial-Temporal Energy Field surrounding the pipeline */
const Spatial4DField: React.FC<{ currentStep: WorkflowStep }> = ({ currentStep }) => {
  const torusRef = useRef<THREE.Mesh>(null);
  const waveRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (torusRef.current) {
      torusRef.current.rotation.x = t * 0.14;
      torusRef.current.rotation.y = t * 0.22;
      const scalePulse = 1 + Math.sin(t * 0.9) * 0.04;
      torusRef.current.scale.setScalar(scalePulse);
    }
    if (waveRef.current) {
      waveRef.current.rotation.z -= delta * 0.08;
      waveRef.current.position.y = Math.sin(t * 0.5) * 0.2 - 1.6;
    }
  });

  const fieldColor =
    currentStep === 5 ? '#10b981' : currentStep >= 3 ? '#8b5cf6' : '#22d3ee';

  return (
    <group>
      {/* 4D Organic Morphing Torus-Knot Core behind the arc */}
      <mesh ref={torusRef} position={[0, 0.2, -5.5]} scale={2.4}>
        <torusKnotGeometry args={[1.35, 0.34, 140, 24]} />
        <MeshDistortMaterial
          color={fieldColor}
          emissive={fieldColor}
          emissiveIntensity={0.35}
          wireframe
          distort={0.38}
          speed={2.2}
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Subtle 4D Horizon Ring */}
      <mesh ref={waveRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -1.6, 0]}>
        <ringGeometry args={[6.8, 7.15, 96]} />
        <meshBasicMaterial
          color={fieldColor}
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const EnergyArcs: React.FC<{ currentStep: WorkflowStep }> = ({ currentStep }) => {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const curves = useMemo(() => {
    const list: THREE.QuadraticBezierCurve3[] = [];
    for (let i = 0; i < AGENTS_META.length - 1; i++) {
      const start = new THREE.Vector3(...AGENTS_META[i].position);
      const end = new THREE.Vector3(...AGENTS_META[i + 1].position);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 0.6;
      mid.z += 0.3;
      list.push(new THREE.QuadraticBezierCurve3(start, mid, end));
    }
    return list;
  }, []);

  const lineObjects = useMemo(() => {
    return curves.map((curve) => {
      const points = curve.getPoints(40);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.72,
      });
      return new THREE.Line(geometry, material);
    });
  }, [curves]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    curves.forEach((curve, idx) => {
      const mesh = pulseRefs.current[idx];
      if (!mesh) return;
      const progress = (t * 0.62 + idx * 0.2) % 1;
      const pos = curve.getPointAt(progress);
      mesh.position.copy(pos);
    });
  });

  return (
    <group>
      {lineObjects.map((lineObj, idx) => {
        const isFlowing = currentStep === 0 || currentStep >= idx + 2;
        const mat = lineObj.material as THREE.LineBasicMaterial;
        mat.color.set(isFlowing ? '#22d3ee' : '#334155');
        mat.opacity = isFlowing ? 0.72 : 0.24;

        return (
          <React.Fragment key={idx}>
            <primitive object={lineObj} />
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.085, 14, 14]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? '#22d3ee' : '#8b5cf6'}
                transparent
                opacity={isFlowing ? 0.98 : 0.35}
              />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
};

const CameraRig: React.FC<{ currentStep: WorkflowStep; isAutoTour: boolean }> = ({
  currentStep,
  isAutoTour,
}) => {
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (currentStep === 0) {
      targetPos.set(0, 1.35, 10.6);
      targetLook.set(0, 0.1, 0);
    } else {
      const activeAgent = AGENTS_META.find((a) => a.id === currentStep);
      if (activeAgent) {
        const [x, y, z] = activeAgent.position;
        targetPos.set(x * 0.82, y + 0.52, z + 5.7);
        targetLook.set(x, y - 0.05, z);
      }
    }

    const speed = isAutoTour ? 2.5 : 3.2;
    state.camera.position.lerp(targetPos, Math.min(delta * speed, 1));
    state.camera.lookAt(
      THREE.MathUtils.lerp(0, targetLook.x, 0.95),
      targetLook.y,
      targetLook.z
    );
  });

  return null;
};

export const Scene3D: React.FC<Scene3DProps> = ({
  currentStep,
  isAutoTour,
  onSelectAgent,
}) => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-auto">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.35, 10.6], fov: 48 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#050816']} />
        <fog attach="fog" args={['#050816', 10, 28]} />

        <ambientLight intensity={0.48} />
        <pointLight position={[-6, 4, 5]} intensity={2.0} color="#22d3ee" />
        <pointLight position={[0, 5, 4]} intensity={1.8} color="#8b5cf6" />
        <pointLight position={[6, 3, 5]} intensity={1.7} color="#10b981" />

        <Stars radius={52} depth={32} count={1600} factor={2.8} saturation={0.35} fade speed={0.5} />
        <Sparkles count={110} scale={[17, 6.5, 9]} size={1.9} speed={0.3} color="#22d3ee" opacity={0.4} />

        {/* 4D Morphing Spatial-Temporal Energy Field */}
        <Spatial4DField currentStep={currentStep} />

        {/* Interconnected Arcs & Energy Pulses */}
        <EnergyArcs currentStep={currentStep} />

        {/* 5 Agent Nodes */}
        {AGENTS_META.map((agent) => (
          <AgentNode
            key={agent.id}
            agent={agent}
            isActive={currentStep === agent.id}
            isCompleted={currentStep > agent.id}
            isOverview={currentStep === 0}
            onSelect={(id) => onSelectAgent(id)}
          />
        ))}

        <gridHelper args={[30, 30, '#1e293b', '#0f172a']} position={[0, -2.6, 0]} />

        <CameraRig currentStep={currentStep} isAutoTour={isAutoTour} />
        <OrbitControls
          enabled={!isAutoTour}
          enableZoom={false}
          enablePan={false}
          maxPolarAngle={Math.PI / 1.7}
          minPolarAngle={Math.PI / 3}
          maxAzimuthAngle={Math.PI / 5}
          minAzimuthAngle={-Math.PI / 5}
        />
      </Canvas>
    </div>
  );
};