"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Props {
  blownOut: boolean;
  reducedMotion: boolean;
}

const IDLE_POS = new THREE.Vector3(0, 2, 4.6);
const CLOSE_POS = new THREE.Vector3(0.3, 1.6, 2.6);
const HERO_POS = new THREE.Vector3(1.8, 2.4, 5.2);
const IDLE_TARGET = new THREE.Vector3(0, 0.4, 0);
const CLOSE_TARGET = new THREE.Vector3(0, 0.9, 0);
const HERO_TARGET = new THREE.Vector3(0, 0.3, 0);

export function CameraRig({ blownOut, reducedMotion }: Props) {
  const camera = useThree((s) => s.camera);
  const targetRef = useRef(IDLE_TARGET.clone());
  const elapsedRef = useRef(0);
  const tmpTarget = useRef(new THREE.Vector3());
  const tmpPos = useRef(new THREE.Vector3());

  useEffect(() => {
    if (blownOut) elapsedRef.current = 0;
  }, [blownOut]);

  useFrame((_, dt) => {
    if (!blownOut) return;
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    let phase: "zoom" | "hold" | "pullback";
    let localT: number;
    if (t < 0.9) {
      phase = "zoom";
      localT = THREE.MathUtils.smoothstep(t / 0.9, 0, 1);
    } else if (t < 1.6) {
      phase = "hold";
      localT = 1;
    } else {
      phase = "pullback";
      localT = THREE.MathUtils.smoothstep(Math.min((t - 1.6) / 1.8, 1), 0, 1);
    }

    const pos = tmpPos.current;
    const target = tmpTarget.current;

    if (phase === "zoom") {
      pos.copy(IDLE_POS).lerp(CLOSE_POS, localT);
      target.copy(IDLE_TARGET).lerp(CLOSE_TARGET, localT);
    } else if (phase === "hold") {
      pos.copy(CLOSE_POS);
      target.copy(CLOSE_TARGET);
      if (!reducedMotion) {
        pos.x += Math.sin(t * 34) * 0.015;
        pos.y += Math.cos(t * 28) * 0.012;
      }
    } else {
      pos.copy(CLOSE_POS).lerp(HERO_POS, localT);
      target.copy(CLOSE_TARGET).lerp(HERO_TARGET, localT);
    }

    camera.position.lerp(pos, 1 - Math.pow(0.001, dt));
    targetRef.current.lerp(target, 1 - Math.pow(0.001, dt));
    camera.lookAt(targetRef.current);
  });

  return null;
}
