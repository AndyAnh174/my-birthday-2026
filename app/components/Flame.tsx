"use client";

import { Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WICK_Y } from "./Candle";

interface FlameProps {
  blownOut: boolean;
  reducedMotion: boolean;
}

export function Flame({ blownOut, reducedMotion }: FlameProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const groupRef = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uFlicker: { value: reducedMotion ? 0 : 1 },
      uCore: { value: new THREE.Color("#fff4b8") },
      uMid: { value: new THREE.Color("#ffaa33") },
      uTip: { value: new THREE.Color("#ff3d00") },
    }),
    [reducedMotion],
  );

  useFrame((_, dt) => {
    const target = blownOut ? 0 : 1;
    const u = matRef.current?.uniforms;
    if (u) {
      u.uTime.value += dt;
      u.uIntensity.value = THREE.MathUtils.lerp(
        u.uIntensity.value,
        target,
        dt * 4,
      );
    }
    if (lightRef.current) {
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        blownOut ? 0 : 2.6,
        dt * 4,
      );
    }
    if (groupRef.current && u) {
      const flick = reducedMotion
        ? 1
        : 1 + Math.sin(u.uTime.value * 18) * 0.04 + Math.sin(u.uTime.value * 9.3) * 0.03;
      const s = u.uIntensity.value * flick;
      groupRef.current.scale.set(s, s, s);
      groupRef.current.visible = u.uIntensity.value > 0.01;
    }
  });

  return (
    <group ref={groupRef} position={[0, WICK_Y, 0]}>
      <pointLight
        ref={lightRef}
        color="#ffb766"
        intensity={2.6}
        distance={5}
        decay={2}
        castShadow
      />
      <Billboard>
        <mesh position={[0, 0.36, 0]}>
          <planeGeometry args={[0.6, 0.9]} />
          <shaderMaterial
            ref={matRef}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
          />
        </mesh>
      </Billboard>
    </group>
  );
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uFlicker;
  uniform vec3 uCore;
  uniform vec3 uMid;
  uniform vec3 uTip;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - vec2(0.5, 0.2);

    float wobble = (noise(vec2(uv.y * 3.0, uTime * 2.5)) - 0.5) * 0.2 * uFlicker;
    centered.x += wobble * (1.0 - uv.y);

    float radius = length(centered * vec2(2.2, 0.9));
    float shape = smoothstep(0.55, 0.0, radius);

    float bottomMask = smoothstep(0.0, 0.15, uv.y);
    float topMask = smoothstep(0.95, 0.35, uv.y);
    shape *= bottomMask * topMask;

    float coreMask = smoothstep(0.4, 0.0, length(centered * vec2(3.2, 1.6)));
    coreMask *= smoothstep(0.85, 0.25, uv.y);

    vec3 color = mix(uTip, uMid, smoothstep(0.0, 0.45, shape));
    color = mix(color, uCore, coreMask);

    float alpha = shape * uIntensity;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(color * (1.6 + coreMask * 1.2), alpha);
  }
`;
