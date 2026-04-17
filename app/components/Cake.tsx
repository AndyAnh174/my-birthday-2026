"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

const BOTTOM_RADIUS = 1.4;
const TOP_RADIUS = 1.0;
const BOTTOM_HEIGHT = 0.7;
const TOP_HEIGHT = 0.55;
const PLATE_RADIUS = 1.7;
// sign board dimensions (world units)
const SIGN_W = 0.82;
const SIGN_H = 0.30;
const SIGN_D = 0.04;
const SIGN_Y = BOTTOM_HEIGHT + 0.08 + TOP_HEIGHT + SIGN_H / 2 + 0.04;
const SIGN_Z = 0.5;

export function Cake() {
  const cherryPositions = useMemo(() => {
    const count = 10;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return [
        Math.cos(a) * (TOP_RADIUS - 0.12),
        BOTTOM_HEIGHT + TOP_HEIGHT + 0.08,
        Math.sin(a) * (TOP_RADIUS - 0.12),
      ] as const;
    });
  }, []);
 
  const dripPositions = useMemo(() => {
    const count = 14;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return {
        x: Math.cos(a) * BOTTOM_RADIUS,
        z: Math.sin(a) * BOTTOM_RADIUS,
        h: 0.12 + Math.sin(i * 1.7) * 0.05 + 0.06,
      };
    });
  }, []);

  const nameTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // bo góc bảng
    const r = 36;
    const w = canvas.width, h = canvas.height;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(w - r, 0);
    ctx.quadraticCurveTo(w, 0, w, r);
    ctx.lineTo(w, h - r);
    ctx.quadraticCurveTo(w, h, w - r, h);
    ctx.lineTo(r, h);
    ctx.quadraticCurveTo(0, h, 0, h - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fillStyle = "#5c2a1e";
    ctx.fill();

    // viền bảng
    ctx.strokeStyle = "#f5d5c0";
    ctx.lineWidth = 18;
    ctx.stroke();

    // chữ nét đẹp bằng Georgia
    ctx.font = `italic bold 170px Georgia, "Times New Roman", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff4b8";
    ctx.shadowColor = "#7a2d3b";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillText("Hồ Việt Anh", w / 2, h / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, []);

  useEffect(() => {
    return () => {
      nameTexture?.dispose();
    };
  }, [nameTexture]);

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[PLATE_RADIUS, PLATE_RADIUS, 0.08, 48]} />
        <meshStandardMaterial color="#d6c1a8" roughness={0.5} metalness={0.2} />
      </mesh>

      <mesh position={[0, BOTTOM_HEIGHT / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[BOTTOM_RADIUS, BOTTOM_RADIUS, BOTTOM_HEIGHT, 48]}
        />
        <meshStandardMaterial color="#c97b63" roughness={0.85} />
      </mesh>

      <mesh
        position={[0, BOTTOM_HEIGHT + 0.02, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry
          args={[BOTTOM_RADIUS + 0.02, BOTTOM_RADIUS + 0.02, 0.12, 48]}
        />
        <meshStandardMaterial color="#f5d5c0" roughness={0.6} />
      </mesh>

      {dripPositions.map((d, i) => (
        <mesh
          key={`drip-${i}`}
          position={[d.x, BOTTOM_HEIGHT - d.h / 2 + 0.05, d.z]}
          castShadow
        >
          <capsuleGeometry args={[0.06, d.h, 4, 8]} />
          <meshStandardMaterial color="#ffb6c1" roughness={0.45} />
        </mesh>
      ))}

      <mesh
        position={[0, BOTTOM_HEIGHT + 0.08 + TOP_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[TOP_RADIUS, TOP_RADIUS, TOP_HEIGHT, 48]} />
        <meshStandardMaterial color="#f5d5c0" roughness={0.55} />
      </mesh>

      <mesh
        position={[0, BOTTOM_HEIGHT + TOP_HEIGHT + 0.12, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <torusGeometry args={[TOP_RADIUS - 0.05, 0.06, 16, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>

      {cherryPositions.map((p, i) => (
        <mesh
          key={`cherry-${i}`}
          position={p as unknown as THREE.Vector3Tuple}
          castShadow
        >
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial
            color="#e53858"
            roughness={0.25}
            metalness={0.1}
          />
        </mesh>
      ))}

      {/* cọc trái + phải */}
      {[-0.22, 0.22].map((ox, i) => (
        <mesh
          key={`stake-${i}`}
          position={[ox, SIGN_Y - SIGN_H / 2 - 0.06, SIGN_Z]}
          castShadow
        >
          <cylinderGeometry args={[0.025, 0.025, 0.22, 8]} />
          <meshStandardMaterial color="#5c2a1e" roughness={0.8} />
        </mesh>
      ))}

      {/* tấm bảng */}
      {nameTexture ? (
        <mesh position={[0, SIGN_Y, SIGN_Z]} castShadow>
          <boxGeometry args={[SIGN_W, SIGN_H, SIGN_D]} />
          <meshStandardMaterial
            map={nameTexture}
            roughness={0.55}
            metalness={0.0}
            color="#ffffff"
          />
        </mesh>
      ) : (
        <mesh position={[0, SIGN_Y, SIGN_Z]} castShadow>
          <boxGeometry args={[SIGN_W, SIGN_H, SIGN_D]} />
          <meshStandardMaterial color="#5c2a1e" roughness={0.55} />
        </mesh>
      )}
    </group>
  );
}

export const CAKE_TOP_Y = BOTTOM_HEIGHT + TOP_HEIGHT + 0.12;
