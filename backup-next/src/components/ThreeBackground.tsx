"use client";

import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

interface Node {
  pos: THREE.Vector3;
  targetPos: THREE.Vector3;
  velocity: THREE.Vector3;
  speed: number;
}

interface Packet {
  pos: THREE.Vector3;
  startNodeIdx: number;
  endNodeIdx: number;
  progress: number;
  speed: number;
}

const count = 45; // lightweight node count
const maxPackets = 40; // number of simultaneous data packets

// Custom CRT/Scanline and Glitch shader definition
const CRTShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGlitch: { value: 0 },
    uResolution: { value: new THREE.Vector2() },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGlitch;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    vec2 curve(vec2 uv) {
      uv = (uv - 0.5) * 2.0;
      uv.x *= 1.0 + pow((abs(uv.y) / 5.0), 2.0);
      uv.y *= 1.0 + pow((abs(uv.x) / 4.0), 2.0);
      uv = (uv / 2.0) + 0.5;
      uv = uv * 0.95 + 0.025; // Scale down slightly to fit the curvature
      return uv;
    }

    void main() {
      vec2 uv = curve(vUv);

      // CRT bezel crop (draw black screen edge border)
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.05, 0.05, 0.05, 1.0);
        return;
      }

      vec2 glitchUv = uv;
      // Glitch effect: Horizontal offset slicing and distortion
      if (uGlitch > 0.02) {
        float glitchTime = uTime * 20.0;
        // Horizontal shake
        float shake = sin(glitchTime) * sin(glitchTime * 1.7) * 0.02 * uGlitch;
        
        // Random line tearing
        float lineNoise = sin(uv.y * 50.0 + glitchTime);
        if (lineNoise > 0.85 - 0.2 * uGlitch) {
          glitchUv.x += shake * 4.0;
        } else if (lineNoise < -0.9 + 0.1 * uGlitch) {
          glitchUv.x -= shake * 2.0;
        } else {
          glitchUv.x += shake * 0.1;
        }
      }

      // Chromatic Aberration
      float aberrationShift = 0.0035 + 0.015 * uGlitch;
      float r = texture2D(tDiffuse, glitchUv - vec2(aberrationShift, 0.0)).r;
      float g = texture2D(tDiffuse, glitchUv).g;
      float b = texture2D(tDiffuse, glitchUv + vec2(aberrationShift, 0.0)).b;

      // Color composite
      vec3 color = vec3(r, g, b);

      // Horizontal Scanlines
      float scanlines = sin(uv.y * uResolution.y * 1.5) * 0.065;
      color -= scanlines;

      // Vignette
      float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
      vignette = clamp(pow(16.0 * vignette, 0.35), 0.0, 1.0);
      color *= vignette;

      // Screen noise/grain
      float noiseVal = (rand(uv + uTime) - 0.5) * 0.045;
      color += noiseVal;

      // Vertical rolling scan bar (simulating CRT refresh rate)
      float rollBar = sin(uv.y * 3.0 - uTime * 2.0);
      if (rollBar > 0.98) {
        color += vec3(0.08);
      }

      // Screen flicker
      float flicker = 1.0 - 0.015 * sin(uTime * 75.0);
      color *= flicker;

      // Safety orange phosphor boost
      // Boost the orange accents (#ff4d00) to feel like retro amber CRTs
      if (color.r > 0.1) {
        color.r = clamp(color.r * 1.15, 0.0, 1.0);
        color.g = clamp(color.g * 1.05, 0.0, 1.0);
      }

      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

const NodeNetwork: React.FC = () => {
  const { pointer } = useThree();
  const lineGeometryRef = useRef<THREE.BufferGeometry>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const packetPointsRef = useRef<THREE.Points>(null);

  // Initialize nodes
  const nodes = useMemo(() => {
    const arr: Node[] = [];
    for (let i = 0; i < count; i++) {
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 5
      );
      arr.push({
        pos,
        targetPos: pos.clone(),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.015,
          (Math.random() - 0.5) * 0.015,
          (Math.random() - 0.5) * 0.015
        ),
        speed: 0.005 + Math.random() * 0.01,
      });
    }
    return arr;
  }, []);

  // Initialize data packets
  const packets = useMemo(() => {
    const arr: Packet[] = [];
    for (let i = 0; i < maxPackets; i++) {
      const startNodeIdx = Math.floor(Math.random() * count);
      
      // Find possible neighbor nodes within 3.5 units
      const neighbors: number[] = [];
      const startPos = nodes[startNodeIdx].pos;
      nodes.forEach((n, idx) => {
        if (idx !== startNodeIdx && startPos.distanceTo(n.pos) < 3.5) {
          neighbors.push(idx);
        }
      });

      const endNodeIdx = neighbors.length > 0
        ? neighbors[Math.floor(Math.random() * neighbors.length)]
        : Math.floor(Math.random() * count);

      arr.push({
        pos: startPos.clone(),
        startNodeIdx,
        endNodeIdx,
        progress: Math.random(), // Offset initial progress to prevent synchrony
        speed: 0.01 + Math.random() * 0.015,
      });
    }
    return arr;
  }, [nodes]);

  // Set up float and interaction math on frame updates
  useFrame(() => {
    const mouse3D = new THREE.Vector3(pointer.x * 10, pointer.y * 6, 0);
    const positions = new Float32Array(count * 3);
    const packetPositions = new Float32Array(maxPackets * 3);
    const maxDistance = 3.5;

    // 1. Update Node Positions & Apply Attraction/Repulsion
    nodes.forEach((node, idx) => {
      // Slow float movement
      node.pos.add(node.velocity);

      // Boundary collision check & bounce
      const limitX = 12;
      const limitY = 8;
      const limitZ = 4;
      if (Math.abs(node.pos.x) > limitX) node.velocity.x *= -1;
      if (Math.abs(node.pos.y) > limitY) node.velocity.y *= -1;
      if (Math.abs(node.pos.z) > limitZ) node.velocity.z *= -1;

      // Mouse attraction/repulsion: repel slightly, act as magnet
      const distToMouse = node.pos.distanceTo(mouse3D);
      if (distToMouse < 4.0) {
        const forceDirection = new THREE.Vector3()
          .subVectors(node.pos, mouse3D)
          .normalize();
        const force = (4.0 - distToMouse) * 0.02;
        node.pos.addScaledVector(forceDirection, force);

        // Cursor excitement trigger: shoot packets if near cursor
        if (Math.random() < 0.08) {
          // Find neighbors
          const neighbors: number[] = [];
          nodes.forEach((n, nIdx) => {
            if (nIdx !== idx && node.pos.distanceTo(n.pos) < maxDistance) {
              neighbors.push(nIdx);
            }
          });

          if (neighbors.length > 0) {
            // Find a packet to redirect/burst from this node
            const pIdx = Math.floor(Math.random() * maxPackets);
            const p = packets[pIdx];
            p.startNodeIdx = idx;
            p.endNodeIdx = neighbors[Math.floor(Math.random() * neighbors.length)];
            p.progress = 0;
            p.speed = 0.035 + Math.random() * 0.03; // Shoot packet faster
          }
        }
      }

      positions[idx * 3] = node.pos.x;
      positions[idx * 3 + 1] = node.pos.y;
      positions[idx * 3 + 2] = node.pos.z;
    });

    // Update node point positions in BufferGeometry
    if (pointsRef.current) {
      pointsRef.current.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // 2. Update Connection Lines
    const linePositions: number[] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dist = nodes[i].pos.distanceTo(nodes[j].pos);
        if (dist < maxDistance) {
          linePositions.push(
            nodes[i].pos.x, nodes[i].pos.y, nodes[i].pos.z,
            nodes[j].pos.x, nodes[j].pos.y, nodes[j].pos.z
          );
        }
      }
    }

    if (lineGeometryRef.current) {
      lineGeometryRef.current.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(linePositions, 3)
      );
      lineGeometryRef.current.attributes.position.needsUpdate = true;
    }

    // 3. Update Data Packets (particles traversing paths)
    packets.forEach((packet, idx) => {
      const startNode = nodes[packet.startNodeIdx];
      const endNode = nodes[packet.endNodeIdx];

      // Interpolate position along line
      packet.pos.lerpVectors(startNode.pos, endNode.pos, packet.progress);
      
      // Move packet forward
      packet.progress += packet.speed;

      // Handle packet arrival at destination
      if (packet.progress >= 1.0) {
        packet.progress = 0.0;
        packet.startNodeIdx = packet.endNodeIdx;

        // Pick next destination node from neighbors of new start node
        const neighbors: number[] = [];
        const currentPos = nodes[packet.startNodeIdx].pos;
        nodes.forEach((n, nIdx) => {
          if (nIdx !== packet.startNodeIdx && currentPos.distanceTo(n.pos) < maxDistance) {
            neighbors.push(nIdx);
          }
        });

        if (neighbors.length > 0) {
          packet.endNodeIdx = neighbors[Math.floor(Math.random() * neighbors.length)];
        } else {
          packet.endNodeIdx = Math.floor(Math.random() * count);
        }
        packet.speed = 0.01 + Math.random() * 0.018;
      }

      packetPositions[idx * 3] = packet.pos.x;
      packetPositions[idx * 3 + 1] = packet.pos.y;
      packetPositions[idx * 3 + 2] = packet.pos.z;
    });

    if (packetPointsRef.current) {
      packetPointsRef.current.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(packetPositions, 3)
      );
      packetPointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Node Particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(count * 3), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ff4d00" // Safety Orange
          size={0.18}
          sizeAttenuation={true}
          transparent
          opacity={0.85}
        />
      </points>

      {/* Dynamic Data Packets (Glowing Particles) */}
      <points ref={packetPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(maxPackets * 3), 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffffff" // White core glow
          size={0.24}
          sizeAttenuation={true}
          transparent
          opacity={1.0}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Network Connection Lines */}
      <lineSegments>
        <bufferGeometry ref={lineGeometryRef} />
        <lineBasicMaterial
          color="#ff4d00"
          transparent
          opacity={0.16}
          linewidth={1}
        />
      </lineSegments>
    </group>
  );
};

// CRT effect renderer pass using Three.js EffectComposer
const CRTEffect: React.FC = () => {
  const { gl, scene, camera, size } = useThree();
  const composerRef = useRef<EffectComposer | null>(null);
  const shaderPassRef = useRef<ShaderPass | null>(null);
  const glitchRef = useRef<number>(0);

  // Subscribe to navigation click/hover glitch events
  useEffect(() => {
    const triggerGlitch = () => {
      glitchRef.current = 1.0;
    };
    window.addEventListener("glitch-trigger", triggerGlitch);
    return () => {
      window.removeEventListener("glitch-trigger", triggerGlitch);
    };
  }, []);

  // Initialize Postprocessing composer
  useEffect(() => {
    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const shaderPass = new ShaderPass(CRTShader);
    shaderPass.uniforms.uResolution.value.set(size.width, size.height);
    composer.addPass(shaderPass);

    composerRef.current = composer;
    shaderPassRef.current = shaderPass;

    return () => {
      composer.dispose();
    };
  }, [gl, scene, camera, size]);

  // Sync size changes with Composer
  useEffect(() => {
    if (composerRef.current && shaderPassRef.current) {
      composerRef.current.setSize(size.width, size.height);
      shaderPassRef.current.uniforms.uResolution.value.set(size.width, size.height);
    }
  }, [size]);

  // Capture frame loop and apply CRT filter
  useFrame((state, delta) => {
    if (!composerRef.current || !shaderPassRef.current) return;

    // Decay the glitch trigger over time
    if (glitchRef.current > 0) {
      glitchRef.current = Math.max(0, glitchRef.current - delta * 3.0); // 330ms decay duration
    }

    shaderPassRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    shaderPassRef.current.uniforms.uGlitch.value = glitchRef.current;

    composerRef.current.render();
  }, 1); // priority = 1 handles custom scene rendering

  return null;
};

export const ThreeBackground: React.FC = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
        pointerEvents: "none",
        overflow: "hidden",
        backgroundColor: "transparent",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.5} />
        <NodeNetwork />
        <CRTEffect />
      </Canvas>
    </div>
  );
};

export default ThreeBackground;
