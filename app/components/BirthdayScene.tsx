"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useCallback, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Balloons } from "./Balloons";
import { BlowControls } from "./BlowControls";
import { Cake } from "./Cake";
import { Candle } from "./Candle";
import { CameraRig } from "./CameraRig";
import { Confetti } from "./Confetti";
import { Flame } from "./Flame";
import { HappyBirthdayText } from "./HappyBirthdayText";
import { Smoke } from "./Smoke";

export default function BirthdayScene() {
  const reducedMotion = useReducedMotion();
  const [blownOut, setBlownOut] = useState(false);

  const onBlow = useCallback(() => setBlownOut(true), []);

  return (
    <>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2, 4.6], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#1a0d2e"]} />
        <fog attach="fog" args={["#1a0d2e", 8, 18]} />

        <ambientLight intensity={0.12} color="#b78cff" />
        <hemisphereLight
          args={["#ffc48a", "#2d1b4e", 0.25]}
          position={[0, 8, 0]}
        />
        <directionalLight
          position={[-4, 5, 4]}
          intensity={0.35}
          color="#ffd9a8"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={20}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0005}
        />

        <Suspense fallback={null}>
          <group position={[0, -0.9, 0]}>
            <Cake />
            <Candle />
            <Flame blownOut={blownOut} reducedMotion={reducedMotion} />
            <Smoke active={blownOut} />
            <Confetti active={blownOut} reducedMotion={reducedMotion} />
            <Balloons active={blownOut} reducedMotion={reducedMotion} />
          </group>
        </Suspense>

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.98, 0]}
          receiveShadow
        >
          <circleGeometry args={[6, 64]} />
          <meshStandardMaterial color="#1a0d2e" roughness={1} />
        </mesh>

        <OrbitControls
          enabled={!blownOut}
          enablePan={false}
          minDistance={3}
          maxDistance={8}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.1}
          autoRotate={!blownOut && !reducedMotion}
          autoRotateSpeed={0.5}
          target={[0, 0, 0]}
        />

        <CameraRig blownOut={blownOut} reducedMotion={reducedMotion} />

        <EffectComposer>
          <Bloom
            intensity={blownOut ? 1.3 : 0.9}
            luminanceThreshold={0.35}
            luminanceSmoothing={0.22}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.25} darkness={0.65} />
        </EffectComposer>
      </Canvas>

      <HappyBirthdayText show={blownOut} />
      <BlowControls onBlow={onBlow} disabled={blownOut} />

      <div className="pointer-events-none fixed left-4 top-4 z-10 text-xs leading-tight opacity-70 sm:text-sm">
        <p style={{ fontFamily: "var(--font-pacifico)" }}>
          Happy Birthday · 21
        </p>
        <p
          className="mt-0.5 tracking-[0.4em] opacity-75"
          style={{
            fontFamily: "var(--font-geist-sans)",
            fontSize: "0.68em",
          }}
        >
          17 · 04 · 2026
        </p>
      </div>
    </>
  );
}
