"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MicPermission = "idle" | "prompt" | "granted" | "denied";

export interface BlowDetectorState {
  permission: MicPermission;
  level: number;
  blowing: boolean;
  request: () => Promise<void>;
  stop: () => void;
}

const BLOW_THRESHOLD = 0.18;
const BLOW_SUSTAIN_MS = 250;

export function useBlowDetector(onBlow: () => void): BlowDetectorState {
  const [permission, setPermission] = useState<MicPermission>("idle");
  const [level, setLevel] = useState(0);
  const [blowing, setBlowing] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const sustainStartRef = useRef<number | null>(null);
  const firedRef = useRef(false);
  const onBlowRef = useRef(onBlow);

  useEffect(() => {
    onBlowRef.current = onBlow;
  }, [onBlow]);

  const stop = useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close();
    ctxRef.current = null;
    analyserRef.current = null;
  }, []);

  const request = useCallback(async () => {
    if (permission === "granted") return;
    setPermission("prompt");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.4;
      source.connect(analyser);
      analyserRef.current = analyser;

      const buffer = new Uint8Array(analyser.fftSize);

      const loop = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) {
          const v = (buffer[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buffer.length);
        setLevel(rms);

        if (rms > BLOW_THRESHOLD) {
          if (sustainStartRef.current == null) {
            sustainStartRef.current = performance.now();
          } else if (
            !firedRef.current &&
            performance.now() - sustainStartRef.current >= BLOW_SUSTAIN_MS
          ) {
            firedRef.current = true;
            setBlowing(true);
            onBlowRef.current();
          }
        } else {
          sustainStartRef.current = null;
          if (blowing) setBlowing(false);
        }
        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
      setPermission("granted");
    } catch {
      setPermission("denied");
    }
  }, [permission, blowing]);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { permission, level, blowing, request, stop };
}
