"use client";

import { useMemo } from "react";
import * as THREE from "three";

const BOTTOM_RADIUS = 1.4;
const TOP_RADIUS = 1.0;
const BOTTOM_HEIGHT = 0.7;
const TOP_HEIGHT = 0.55;
const PLATE_RADIUS = 1.7;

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
    </group>
  );
}

export const CAKE_TOP_Y = BOTTOM_HEIGHT + TOP_HEIGHT + 0.12;
