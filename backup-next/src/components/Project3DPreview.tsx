"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// 1. Simple RDBMS (03) Database Platter Drum
const DatabaseBarrel: React.FC<{ isHovered: boolean }> = ({ isHovered }) => {
  const groupRef = useRef<THREE.Group>(null);
  const headRef1 = useRef<THREE.Mesh>(null);
  const headRef2 = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * (isHovered ? 1.6 : 0.6);
    }

    // Animate Read/Write Head Actuators
    if (headRef1.current) {
      headRef1.current.position.y = Math.sin(t * 2.5) * 0.35;
      headRef1.current.position.x = 1.05 + Math.sin(t * 3.5) * 0.12;
    }
    if (headRef2.current) {
      headRef2.current.position.y = Math.cos(t * 1.8) * 0.35;
      headRef2.current.position.z = 1.05 + Math.cos(t * 2.2) * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Cylinder stack representing hard disk platters */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.2, 24]} />
        <meshBasicMaterial color="#ff4d00" wireframe />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.2, 24]} />
        <meshBasicMaterial color="#ffffff" wireframe />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.2, 24]} />
        <meshBasicMaterial color="#ff4d00" wireframe />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.2, 24]} />
        <meshBasicMaterial color="#ffffff" wireframe />
      </mesh>

      {/* Central Spindle Shaft */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 1.4, 8]} />
        <meshBasicMaterial color="#ff4d00" wireframe />
      </mesh>

      {/* Read/Write Heads & Arms */}
      <group ref={headRef1} position={[1.1, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.3, 0.05, 0.05]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.15, 0, 0]}>
          <boxGeometry args={[0.05, 0.12, 0.05]} />
          <meshBasicMaterial color="#ff4d00" />
        </mesh>
      </group>

      <group ref={headRef2} position={[0, 0, 1.1]}>
        <mesh>
          <boxGeometry args={[0.05, 0.05, 0.3]} />
          <meshBasicMaterial color="#ff8800" />
        </mesh>
        <mesh position={[0, 0, -0.15]}>
          <boxGeometry args={[0.05, 0.12, 0.05]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
};

// 2. Digital Ant Farm (08) Maze Pathfinding Graph Solver
const AntFarm: React.FC<{ isHovered: boolean }> = ({ isHovered }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Define fixed graph nodes for pathfinding
  const nodes = useMemo(() => [
    new THREE.Vector3(-1.3, -0.7, -0.5),
    new THREE.Vector3(-0.5, 0.7, -0.7),
    new THREE.Vector3(0.6, 0.5, -0.3),
    new THREE.Vector3(1.2, -0.5, 0.3),
    new THREE.Vector3(0.3, -0.6, 0.7),
    new THREE.Vector3(-0.7, 0.1, 0.5),
  ], []);

  // Set up 15 virtual "ants" flowing through the nodes
  const ants = useMemo(() => {
    const list = [];
    for (let i = 0; i < 18; i++) {
      const currentNodeIdx = Math.floor(Math.random() * nodes.length);
      list.push({
        currentNodeIdx,
        nextNodeIdx: (currentNodeIdx + 1) % nodes.length,
        progress: Math.random(),
        speed: 0.012 + Math.random() * 0.015,
        pos: new THREE.Vector3(),
      });
    }
    return list;
  }, [nodes]);

  const antPointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * (isHovered ? 1.2 : 0.45);
      groupRef.current.rotation.x = Math.sin(t * 0.3) * 0.15;
    }

    // Animate ants along the shortest-path loop
    const positions = new Float32Array(ants.length * 3);
    ants.forEach((ant, idx) => {
      const start = nodes[ant.currentNodeIdx];
      const end = nodes[ant.nextNodeIdx];
      
      ant.pos.lerpVectors(start, end, ant.progress);
      ant.progress += ant.speed * (isHovered ? 2.5 : 1.0);

      if (ant.progress >= 1.0) {
        ant.progress = 0;
        ant.currentNodeIdx = ant.nextNodeIdx;
        ant.nextNodeIdx = (ant.currentNodeIdx + 1) % nodes.length;
        ant.speed = 0.012 + Math.random() * 0.015;
      }

      positions[idx * 3] = ant.pos.x;
      positions[idx * 3 + 1] = ant.pos.y;
      positions[idx * 3 + 2] = ant.pos.z;
    });

    if (antPointsRef.current) {
      antPointsRef.current.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );
      antPointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Maze Node Junctions */}
      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color="#ff4d00" />
        </mesh>
      ))}

      {/* Path Network Edges */}
      <lineLoop>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(nodes.flatMap(n => [n.x, n.y, n.z])), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ff4d00" transparent opacity={0.35} />
      </lineLoop>

      {/* Outer Low-Poly Grid Boundaries */}
      <mesh>
        <boxGeometry args={[2.6, 1.8, 1.8]} />
        <meshBasicMaterial color="#ff4d00" wireframe transparent opacity={0.12} />
      </mesh>

      {/* Active Glowing Ants (Particles) */}
      <points ref={antPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(ants.length * 3), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff"
          size={0.18}
          sizeAttenuation={true}
          transparent
          opacity={0.95}
        />
      </points>
    </group>
  );
};

// 3. Fity Budget (02) Geometric 3D Bar Chart
const BudgetChart: React.FC<{ isHovered: boolean }> = ({ isHovered }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Design details for financial bars
  const barData = [
    { x: -0.9, color: "#ff4d00", waveOffset: 0 },
    { x: -0.45, color: "#ffffff", waveOffset: 1.2 },
    { x: 0, color: "#ff8800", waveOffset: 2.4 },
    { x: 0.45, color: "#ffffff", waveOffset: 3.6 },
    { x: 0.9, color: "#ff4d00", waveOffset: 4.8 },
  ];

  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * (isHovered ? 1.8 : 0.55);
    }

    barData.forEach((bar, idx) => {
      const mesh = meshRefs.current[idx];
      if (mesh) {
        // Compute fluctuating height using a sine wave
        const multiplier = isHovered ? 1.8 : 1.0;
        const scaleY = 1.0 + Math.sin(t * 4.0 + bar.waveOffset) * 0.55 * multiplier;
        mesh.scale.y = scaleY;
        // Keep the base of the bar fixed on the floor grid
        mesh.position.y = -0.5 + (0.45 * scaleY) / 2;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {/* Baseline Ledger Grid */}
      <gridHelper args={[2.8, 12, "#ff4d00", "#555555"]} position={[0, -0.5, 0]} />

      {/* Render fluctuating ledger bars */}
      {barData.map((bar, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={[bar.x, -0.5, 0]}
        >
          <boxGeometry args={[0.22, 0.45, 0.22]} />
          <meshBasicMaterial color={bar.color} wireframe />
        </mesh>
      ))}

      {/* Transparent Ledger bounds cage */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[2.3, 1.4, 1.1]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.07} />
      </mesh>
    </group>
  );
};

// Main export containing dynamic selector wrapper
interface Project3DPreviewProps {
  projectId: string;
}

export const Project3DPreview: React.FC<Project3DPreviewProps> = ({ projectId }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-full h-full bg-[#0d0d0d] border-b-4 border-[#ff4d00]" />;
  }

  // Choose the appropriate 3D component
  const renderIcon = () => {
    switch (projectId) {
      case "03": // Simple RDBMS
        return <DatabaseBarrel isHovered={isHovered} />;
      case "08": // Digital Ant Farm
        return <AntFarm isHovered={isHovered} />;
      case "02": // Fity Budget
        return <BudgetChart isHovered={isHovered} />;
      default:
        return null;
    }
  };

  return (
    <div
      className="relative w-full aspect-[3/2] overflow-hidden border-b-4 border-[#ff4d00] bg-[#0d0d0d]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Canvas
        camera={{ position: [0, 0.1, 2.5], fov: 50 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.7} />
        {renderIcon()}
      </Canvas>
      
      {/* Technical telemetry stamp inside 3D viewer */}
      <div className="absolute bottom-2 left-2 font-mono text-[9px] text-[#ff4d00]/60 pointer-events-none select-none">
        {"WEBGL_STREAM // ACTIVE_STAMP_"}{projectId}{" // HVR:"}{isHovered ? "TRUE" : "FALSE"}
      </div>
    </div>
  );
};

export default Project3DPreview;
