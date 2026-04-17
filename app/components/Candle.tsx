"use client";

import { Text3D } from "@react-three/drei";
import { CAKE_TOP_Y } from "./Cake";

const CANDLE_HEIGHT = 0.9;
const CANDLE_BASE_Y = CAKE_TOP_Y + 0.02;

export const WICK_Y = CANDLE_BASE_Y + CANDLE_HEIGHT + 0.05;

export function Candle() {
  return (
    <group>
      <Text3D
        font="/fonts/helvetiker_bold.typeface.json"
        size={CANDLE_HEIGHT}
        height={0.32}
        curveSegments={12}
        bevelEnabled
        bevelThickness={0.02}
        bevelSize={0.02}
        bevelSegments={3}
        position={[-0.58, CANDLE_BASE_Y, -0.16]}
        castShadow
      >
        21
        <meshStandardMaterial
          color="#ff8fb8"
          roughness={0.35}
          metalness={0.05}
          emissive="#2a0a16"
          emissiveIntensity={0.4}
        />
      </Text3D>

      <mesh position={[0, WICK_Y - 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.12, 8]} />
        <meshStandardMaterial color="#2b1a10" roughness={0.9} />
      </mesh>
    </group>
  );
}
