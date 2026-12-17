import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function NetworkTopology() {
  const groupRef = useRef(null);
  const particlesRef = useRef(null);

  const { cyanNodes, emeraldNodes, lineGeometry, particleGeometry } = useMemo(() => {
    const rand = createSeededRandom(20261217);
    const nodeCount = 54;
    const nodes = [];

    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.3 + (rand() - 0.5) * 1.65;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.78;
      const z = radius * Math.cos(phi);

      nodes.push({
        position: new THREE.Vector3(x, y, z),
        isEmerald: i % 3 === 0,
        size: i % 5 === 0 ? 0.068 : 0.044,
      });
    }

    const edgePositions = [];
    const edgeColors = [];
    const cyanColor = new THREE.Color('#06b6d4');
    const emeraldColor = new THREE.Color('#10b981');
    const maxDistance = 1.65;

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = nodes[i].position.distanceTo(nodes[j].position);
        if (dist < maxDistance) {
          edgePositions.push(
            nodes[i].position.x,
            nodes[i].position.y,
            nodes[i].position.z,
            nodes[j].position.x,
            nodes[j].position.y,
            nodes[j].position.z
          );

          const c1 = nodes[i].isEmerald ? emeraldColor : cyanColor;
          const c2 = nodes[j].isEmerald ? emeraldColor : cyanColor;
          edgeColors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
        }
      }
    }

    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
    lines.setAttribute('color', new THREE.Float32BufferAttribute(edgeColors, 3));

    const particleCount = 120;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 3.2 + rand() * 3.8;
      const a = rand() * Math.PI * 2;
      const b = (rand() - 0.5) * Math.PI;
      pPositions[i * 3] = r * Math.cos(a) * Math.cos(b);
      pPositions[i * 3 + 1] = r * Math.sin(b) * 0.8;
      pPositions[i * 3 + 2] = r * Math.sin(a) * Math.cos(b);
    }

    const particles = new THREE.BufferGeometry();
    particles.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));

    return {
      cyanNodes: nodes.filter((n) => !n.isEmerald),
      emeraldNodes: nodes.filter((n) => n.isEmerald),
      lineGeometry: lines,
      particleGeometry: particles,
    };
  }, []);

  useEffect(() => {
    return () => {
      lineGeometry.dispose();
      particleGeometry.dispose();
    };
  }, [lineGeometry, particleGeometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { x, y } = state.pointer;

    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.085;
      const targetRotX = y * 0.22;
      const targetPosX = x * 0.28 + 1.1;
      const targetPosY = y * 0.16;

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.04
      );
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetPosX,
        0.035
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetPosY,
        0.035
      );
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y -= dt * 0.025;
      particlesRef.current.rotation.z += dt * 0.01;
    }
  });

  return (
    <>
      <group ref={groupRef} position={[1.1, 0, 0]}>
        <lineSegments geometry={lineGeometry}>
          <lineBasicMaterial vertexColors transparent opacity={0.32} />
        </lineSegments>

        {cyanNodes.map((node, index) => (
          <mesh key={`c-${index}`} position={node.position}>
            <sphereGeometry args={[node.size, 12, 12]} />
            <meshBasicMaterial color="#22d3ee" />
          </mesh>
        ))}

        {emeraldNodes.map((node, index) => (
          <mesh key={`e-${index}`} position={node.position}>
            <sphereGeometry args={[node.size, 12, 12]} />
            <meshBasicMaterial color="#34d399" />
          </mesh>
        ))}

        {/* Subtle orbital ring suggesting satellite / uplink telemetry */}
        <mesh rotation={[Math.PI / 2.6, 0.25, 0]}>
          <torusGeometry args={[3.15, 0.006, 8, 96]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.22} />
        </mesh>
      </group>

      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial
          color="#67e8f9"
          size={0.032}
          sizeAttenuation
          transparent
          opacity={0.45}
        />
      </points>
    </>
  );
}

function StaticTopologyFallback() {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <div className="absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="absolute right-16 top-1/3 h-[260px] w-[260px] rounded-full bg-emerald-500/10 blur-3xl" />
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 800 500"
        fill="none"
      >
        <g stroke="#06b6d4" strokeWidth="1" strokeOpacity="0.45">
          <line x1="480" y1="120" x2="620" y2="180" />
          <line x1="620" y1="180" x2="710" y2="110" />
          <line x1="620" y1="180" x2="570" y2="320" />
          <line x1="480" y1="120" x2="430" y2="270" />
          <line x1="430" y1="270" x2="570" y2="320" />
          <line x1="570" y1="320" x2="720" y2="290" />
          <line x1="710" y1="110" x2="720" y2="290" />
        </g>
        <circle cx="480" cy="120" r="4" fill="#22d3ee" />
        <circle cx="620" cy="180" r="5" fill="#34d399" />
        <circle cx="710" cy="110" r="3.5" fill="#22d3ee" />
        <circle cx="570" cy="320" r="4.5" fill="#22d3ee" />
        <circle cx="430" cy="270" r="3.5" fill="#34d399" />
        <circle cx="720" cy="290" r="4" fill="#34d399" />
      </svg>
    </div>
  );
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <StaticTopologyFallback />;
    }
    return this.props.children;
  }
}

export default function HeroScene() {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) {
        setWebglReady(true);
      }
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) {
    return <StaticTopologyFallback />;
  }

  return (
    <SceneErrorBoundary>
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 6.2], fov: 46 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%' }}
        >
          <NetworkTopology />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
