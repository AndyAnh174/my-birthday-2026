"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface BalloonsProps {
  active: boolean;
  reducedMotion: boolean;
}

const COUNT = 14;
const COLORS = [
  "#ff6fa5",
  "#ffd166",
  "#7ddfff",
  "#b892ff",
  "#ff8f5e",
  "#a0f0b0",
];

interface Balloon {
  x: number;
  z: number;
  y: number;
  speed: number;
  sway: number;
  swaySpeed: number;
  swayPhase: number;
  scale: number;
  tilt: number;
  age: number;
  life: number;
}

function seedBalloon(b: Balloon, index: number, count: number, fresh: boolean) {
  const angle = (index / count) * Math.PI * 2 + Math.random() * 0.6;
  const radius = 1.4 + Math.random() * 2.2;
  b.x = Math.cos(angle) * radius;
  b.z = Math.sin(angle) * radius * 0.7;
  b.y = fresh ? -1.2 - Math.random() * 1.4 : -0.4 - Math.random() * 0.4;
  b.speed = 0.55 + Math.random() * 0.55;
  b.sway = 0.12 + Math.random() * 0.18;
  b.swaySpeed = 0.6 + Math.random() * 0.8;
  b.swayPhase = Math.random() * Math.PI * 2;
  b.scale = 0.22 + Math.random() * 0.18;
  b.tilt = (Math.random() - 0.5) * 0.25;
  b.life = 7 + Math.random() * 3;
  b.age = fresh ? -Math.random() * 2.5 : Math.random() * b.life * 0.4;
}

export function Balloons({ active, reducedMotion }: BalloonsProps) {
  const balloonMeshRef = useRef<THREE.InstancedMesh>(null);
  const stringMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef<THREE.Object3D | null>(null);
  const balloonsRef = useRef<Balloon[] | null>(null);
  const colorsAppliedRef = useRef(false);
  if (dummyRef.current === null) dummyRef.current = new THREE.Object3D();

  const applyColors = (balloonMesh: THREE.InstancedMesh) => {
    const c = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      c.set(COLORS[i % COLORS.length]);
      balloonMesh.setColorAt(i, c);
    }
    if (balloonMesh.instanceColor) {
      balloonMesh.instanceColor.needsUpdate = true;
    }
    colorsAppliedRef.current = true;
  };

  useEffect(() => {
    const arr: Balloon[] = Array.from({ length: COUNT }, () => ({
      x: 0,
      z: 0,
      y: 0,
      speed: 0,
      sway: 0,
      swaySpeed: 0,
      swayPhase: 0,
      scale: 0,
      tilt: 0,
      age: 0,
      life: 0,
    }));
    arr.forEach((b, i) => seedBalloon(b, i, COUNT, true));
    balloonsRef.current = arr;

    const balloonMesh = balloonMeshRef.current;
    if (balloonMesh) {
      applyColors(balloonMesh);
    }
  }, []);

  useEffect(() => {
    if (!active || !balloonsRef.current) return;
    balloonsRef.current.forEach((b, i) => seedBalloon(b, i, COUNT, true));
  }, [active]);

  useFrame((_, dt) => {
    const balloonMesh = balloonMeshRef.current;
    const stringMesh = stringMeshRef.current;
    const balloons = balloonsRef.current;
    const dummy = dummyRef.current;
    if (!balloonMesh || !stringMesh || !balloons || !dummy) return;
    if (!colorsAppliedRef.current) applyColors(balloonMesh);
    balloonMesh.visible = active;
    stringMesh.visible = active;
    if (!active) return;

    const step = reducedMotion ? dt * 0.4 : dt;
    for (let i = 0; i < COUNT; i++) {
      const b = balloons[i];
      b.age += step;
      if (b.age > b.life) seedBalloon(b, i, COUNT, true);

      const rise = Math.max(b.age, 0) * b.speed;
      const y = b.y + rise;
      const swayX = Math.sin(b.age * b.swaySpeed + b.swayPhase) * b.sway;
      const swayZ = Math.cos(b.age * b.swaySpeed * 0.7 + b.swayPhase) * b.sway * 0.5;
      const posX = b.x + swayX;
      const posY = y;
      const posZ = b.z + swayZ;

      dummy.position.set(posX, posY, posZ);
      dummy.rotation.set(b.tilt, 0, Math.sin(b.age * 0.8) * 0.08);
      dummy.scale.set(b.scale, b.scale * 1.22, b.scale);
      dummy.updateMatrix();
      balloonMesh.setMatrixAt(i, dummy.matrix);

      const stringLength = b.scale * 6;
      dummy.position.set(posX, posY - b.scale * 1.25 - stringLength / 2, posZ);
      dummy.rotation.set(0, 0, Math.sin(b.age * 0.8) * 0.08);
      dummy.scale.set(0.008, stringLength, 0.008);
      dummy.updateMatrix();
      stringMesh.setMatrixAt(i, dummy.matrix);
    }
    balloonMesh.instanceMatrix.needsUpdate = true;
    stringMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh
        ref={balloonMeshRef}
        args={[undefined, undefined, COUNT]}
        castShadow
        visible={false}
      >
        <sphereGeometry args={[1, 20, 20]} />
        <meshBasicMaterial color="#ff4fd8" toneMapped={false} fog={false} />
      </instancedMesh>
      <instancedMesh
        ref={stringMeshRef}
        args={[undefined, undefined, COUNT]}
        visible={false}
      >
        <cylinderGeometry args={[1, 1, 1, 4]} />
        <meshBasicMaterial color="#f8e6c0" transparent opacity={0.55} />
      </instancedMesh>
    </group>
  );
}
