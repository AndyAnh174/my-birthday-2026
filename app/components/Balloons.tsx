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

const SHARDS_PER_POP = 10;
const MAX_POPS       = 5;
const TOTAL_SHARDS   = SHARDS_PER_POP * MAX_POPS;

interface Balloon {
  x: number; z: number; y: number;
  speed: number; sway: number; swaySpeed: number;
  swayPhase: number; scale: number; tilt: number;
  age: number; life: number;
  popping: boolean; popT: number;
}

interface Shard {
  active: boolean;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number; age: number; baseScale: number;
}

function seedBalloon(b: Balloon, index: number, count: number, fresh: boolean) {
  const angle  = (index / count) * Math.PI * 2 + Math.random() * 0.6;
  const radius = 1.4 + Math.random() * 2.2;
  b.x         = Math.cos(angle) * radius;
  b.z         = Math.sin(angle) * radius * 0.7;
  b.y         = fresh ? -1.2 - Math.random() * 1.4 : -0.4 - Math.random() * 0.4;
  b.speed     = 0.55 + Math.random() * 0.55;
  b.sway      = 0.12 + Math.random() * 0.18;
  b.swaySpeed = 0.6 + Math.random() * 0.8;
  b.swayPhase = Math.random() * Math.PI * 2;
  b.scale     = 0.22 + Math.random() * 0.18;
  b.tilt      = (Math.random() - 0.5) * 0.25;
  b.life      = 7 + Math.random() * 3;
  b.age       = fresh ? -Math.random() * 2.5 : Math.random() * b.life * 0.4;
  b.popping   = false;
  b.popT      = 0;
}

function spawnShards(
  shards: Shard[],
  px: number, py: number, pz: number,
  baseScale: number,
) {
  let spawned = 0;
  for (let s = 0; s < TOTAL_SHARDS && spawned < SHARDS_PER_POP; s++) {
    const sh = shards[s];
    if (sh.active) continue;
    const theta = Math.random() * Math.PI * 2;
    const phi   = (Math.random() - 0.5) * Math.PI;
    const spd   = (1.5 + Math.random() * 2) * baseScale * 5;
    sh.active    = true;
    sh.x = px; sh.y = py; sh.z = pz;
    sh.vx = Math.cos(theta) * Math.cos(phi) * spd;
    sh.vy = Math.sin(phi) * spd + 1.5;
    sh.vz = Math.sin(theta) * Math.cos(phi) * spd;
    sh.baseScale = baseScale * 0.35;
    sh.life = 0.5 + Math.random() * 0.3;
    sh.age  = 0;
    spawned++;
  }
}

export function Balloons({ active, reducedMotion }: BalloonsProps) {
  const balloonRefs = useRef<(THREE.Mesh | null)[]>(Array(COUNT).fill(null));
  const stringRefs  = useRef<(THREE.Mesh | null)[]>(Array(COUNT).fill(null));
  const shardMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef    = useRef<THREE.Object3D | null>(null);
  const balloonsRef = useRef<Balloon[]>(
    Array.from({ length: COUNT }, () => ({
      x: 0, z: 0, y: 0, speed: 0, sway: 0, swaySpeed: 0,
      swayPhase: 0, scale: 0, tilt: 0, age: 0, life: 0,
      popping: false, popT: 0,
    }))
  );
  const shardsRef = useRef<Shard[]>(
    Array.from({ length: TOTAL_SHARDS }, () => ({
      active: false, x: 0, y: 0, z: 0,
      vx: 0, vy: 0, vz: 0,
      life: 1, age: 0, baseScale: 0.1,
    }))
  );

  if (dummyRef.current === null) dummyRef.current = new THREE.Object3D();

  useEffect(() => {
    balloonsRef.current.forEach((b, i) => seedBalloon(b, i, COUNT, true));
  }, []);

  useEffect(() => {
    if (!active) return;
    balloonsRef.current.forEach((b, i) => seedBalloon(b, i, COUNT, true));
  }, [active]);

  useFrame((_, dt) => {
    const dummy     = dummyRef.current;
    const shardMesh = shardMeshRef.current;
    if (!dummy) return;

    const step     = reducedMotion ? dt * 0.4 : dt;
    const balloons = balloonsRef.current;

    // ---- individual balloon meshes ----
    for (let i = 0; i < COUNT; i++) {
      const mesh   = balloonRefs.current[i];
      const strMsh = stringRefs.current[i];
      if (!mesh || !strMsh) continue;

      mesh.visible   = active;
      strMsh.visible = active;
      if (!active) continue;

      const b = balloons[i];

      if (b.popping) {
        b.popT += step / 0.18;
        if (b.popT >= 1) seedBalloon(b, i, COUNT, true);

        const burst = b.scale * (1 + b.popT * 0.6) * (1 - b.popT);
        const rise  = Math.max(b.age, 0) * b.speed;
        const swX   = Math.sin(b.age * b.swaySpeed + b.swayPhase) * b.sway;
        const swZ   = Math.cos(b.age * b.swaySpeed * 0.7 + b.swayPhase) * b.sway * 0.5;
        mesh.position.set(b.x + swX, b.y + rise, b.z + swZ);
        mesh.scale.set(burst, burst * 1.22, burst);
        strMsh.visible = false;
        continue;
      }

      b.age += step;
      if (b.age > b.life) seedBalloon(b, i, COUNT, true);

      const rise = Math.max(b.age, 0) * b.speed;
      const y    = b.y + rise;
      const swX  = Math.sin(b.age * b.swaySpeed + b.swayPhase) * b.sway;
      const swZ  = Math.cos(b.age * b.swaySpeed * 0.7 + b.swayPhase) * b.sway * 0.5;
      const posX = b.x + swX;
      const posZ = b.z + swZ;

      mesh.position.set(posX, y, posZ);
      mesh.rotation.set(b.tilt, 0, Math.sin(b.age * 0.8) * 0.08);
      mesh.scale.set(b.scale, b.scale * 1.22, b.scale);

      const strLen = b.scale * 6;
      strMsh.visible = true;
      strMsh.position.set(posX, y - b.scale * 1.25 - strLen / 2, posZ);
      strMsh.rotation.set(0, 0, Math.sin(b.age * 0.8) * 0.08);
      strMsh.scale.set(0.008, strLen, 0.008);
    }

    // ---- shards ----
    if (!shardMesh) return;
    const shards = shardsRef.current;
    for (let s = 0; s < TOTAL_SHARDS; s++) {
      const sh = shards[s];
      if (!sh.active) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        shardMesh.setMatrixAt(s, dummy.matrix);
        continue;
      }
      sh.age += step;
      if (sh.age >= sh.life) {
        sh.active = false;
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        shardMesh.setMatrixAt(s, dummy.matrix);
        continue;
      }
      const t = sh.age / sh.life;
      sh.vy -= 9.8 * step;
      sh.x  += sh.vx * step;
      sh.y  += sh.vy * step;
      sh.z  += sh.vz * step;
      const sc = sh.baseScale * (1 - t);
      dummy.position.set(sh.x, sh.y, sh.z);
      dummy.rotation.set(sh.age * 8, sh.age * 5, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      shardMesh.setMatrixAt(s, dummy.matrix);
    }
    shardMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {Array.from({ length: COUNT }, (_, i) => {
        const color = COLORS[i % COLORS.length];
        return (
          <group key={i}>
            {/* bóng */}
            <mesh
              ref={(el) => { balloonRefs.current[i] = el; }}
              visible={false}
              castShadow
              onClick={(e) => {
                e.stopPropagation();
                const b = balloonsRef.current[i];
                if (b.popping || b.age < 0) return;
                b.popping = true;
                b.popT    = 0;
                const rise = Math.max(b.age, 0) * b.speed;
                const swX  = Math.sin(b.age * b.swaySpeed + b.swayPhase) * b.sway;
                const swZ  = Math.cos(b.age * b.swaySpeed * 0.7 + b.swayPhase) * b.sway * 0.5;
                spawnShards(
                  shardsRef.current,
                  b.x + swX, b.y + rise, b.z + swZ,
                  b.scale,
                );
              }}
            >
              <sphereGeometry args={[1, 20, 20]} />
              <meshBasicMaterial color={color} toneMapped={false} fog={false} />
            </mesh>

            {/* dây */}
            <mesh
              ref={(el) => { stringRefs.current[i] = el; }}
              visible={false}
            >
              <cylinderGeometry args={[1, 1, 1, 4]} />
              <meshBasicMaterial color="#f8e6c0" transparent opacity={0.55} />
            </mesh>
          </group>
        );
      })}

      {/* mảnh vỡ khi nổ — fixed color, no vertexColors */}
      <instancedMesh
        ref={shardMeshRef}
        args={[undefined, undefined, TOTAL_SHARDS]}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} fog={false} />
      </instancedMesh>
    </group>
  );
}
