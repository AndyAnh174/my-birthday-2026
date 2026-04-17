"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WICK_Y } from "./Candle";

interface SmokeProps {
  active: boolean;
}

const COUNT = 18;
const LIFETIME = 2.2;

interface Particle {
  age: number;
  speed: number;
  drift: number;
  seed: number;
}

export function Smoke({ active }: SmokeProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef<THREE.Object3D | null>(null);
  const colorRef = useRef<THREE.Color | null>(null);
  const particlesRef = useRef<Particle[] | null>(null);
  const startedRef = useRef(false);
  if (dummyRef.current === null) dummyRef.current = new THREE.Object3D();
  if (colorRef.current === null) colorRef.current = new THREE.Color();

  useEffect(() => {
    particlesRef.current = Array.from({ length: COUNT }, (_, i) => ({
      age: -((i / COUNT) * LIFETIME * 0.6),
      speed: 0.45 + Math.random() * 0.3,
      drift: (Math.random() - 0.5) * 0.4,
      seed: Math.random() * 10,
    }));
  }, []);

  useFrame((_, dt) => {
    const mesh = meshRef.current;
    const particles = particlesRef.current;
    const dummy = dummyRef.current;
    const color = colorRef.current;
    if (!mesh || !particles || !dummy || !color) return;
    if (!active) {
      startedRef.current = false;
      mesh.visible = false;
      return;
    }
    if (!startedRef.current) {
      startedRef.current = true;
      for (let i = 0; i < COUNT; i++) {
        particles[i].age = -((i / COUNT) * LIFETIME * 0.6);
      }
    }
    mesh.visible = true;

    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      p.age += dt;
      if (p.age > LIFETIME) p.age -= LIFETIME + 0.3;

      const t = Math.max(p.age, 0) / LIFETIME;
      const y = t * p.speed * 2.2;
      const wobble = Math.sin(p.age * 3 + p.seed) * 0.08;
      dummy.position.set(wobble + p.drift * t, y, wobble * 0.6);
      const s = 0.04 + t * 0.35;
      dummy.scale.setScalar(s);
      dummy.rotation.z = p.seed + p.age * 0.5;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const alpha = t < 0 ? 0 : Math.min(1, t * 2) * (1 - t);
      color.setRGB(0.85, 0.85, 0.9).multiplyScalar(alpha * 0.6);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, COUNT]}
      position={[0, WICK_Y, 0]}
      visible={false}
    >
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.5}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
