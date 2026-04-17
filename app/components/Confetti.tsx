"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ConfettiProps {
  active: boolean;
  reducedMotion: boolean;
}

const COUNT = 160;
const COLORS = ["#ffd700", "#ff8fb8", "#ff3d00", "#7ddfff", "#9f7cff", "#c8f78f"];

interface Piece {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  drx: number;
  dry: number;
  drz: number;
}

function seedPiece(p: Piece) {
  const angle = Math.random() * Math.PI * 2;
  const speed = 0.6 + Math.random() * 0.9;
  p.x = (Math.random() - 0.5) * 1.2;
  p.y = 4.5 + Math.random() * 2;
  p.z = (Math.random() - 0.5) * 1.2;
  p.vx = Math.cos(angle) * speed * 0.3;
  p.vy = -0.8 - Math.random() * 0.6;
  p.vz = Math.sin(angle) * speed * 0.3;
  p.rx = Math.random() * Math.PI;
  p.ry = Math.random() * Math.PI;
  p.rz = Math.random() * Math.PI;
  p.drx = (Math.random() - 0.5) * 6;
  p.dry = (Math.random() - 0.5) * 6;
  p.drz = (Math.random() - 0.5) * 6;
}

export function Confetti({ active, reducedMotion }: ConfettiProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummyRef = useRef<THREE.Object3D | null>(null);
  const piecesRef = useRef<Piece[] | null>(null);
  if (dummyRef.current === null) dummyRef.current = new THREE.Object3D();

  useEffect(() => {
    const arr: Piece[] = Array.from({ length: COUNT }, () => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      drx: 0,
      dry: 0,
      drz: 0,
    }));
    arr.forEach(seedPiece);
    piecesRef.current = arr;

    if (meshRef.current) {
      const colors = new Float32Array(COUNT * 3);
      const c = new THREE.Color();
      for (let i = 0; i < COUNT; i++) {
        c.set(COLORS[i % COLORS.length]);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      meshRef.current.instanceColor = new THREE.InstancedBufferAttribute(
        colors,
        3,
      );
    }
  }, []);

  useEffect(() => {
    if (active && piecesRef.current) piecesRef.current.forEach(seedPiece);
  }, [active]);

  useFrame((_, dt) => {
    const mesh = meshRef.current;
    const pieces = piecesRef.current;
    const dummy = dummyRef.current;
    if (!mesh || !pieces || !dummy) return;
    mesh.visible = active;
    if (!active) return;
    const step = reducedMotion ? dt * 0.5 : dt;
    for (let i = 0; i < COUNT; i++) {
      const p = pieces[i];
      p.vy += -1.8 * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.z += p.vz * step;
      p.rx += p.drx * step;
      p.ry += p.dry * step;
      p.rz += p.drz * step;
      if (p.y < -1.5) seedPiece(p);
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(0.06, 0.09, 0.005);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, COUNT]}
      visible={false}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial vertexColors side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
