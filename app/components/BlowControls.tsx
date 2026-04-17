"use client";

import { useEffect } from "react";
import {
  useBlowDetector,
  type MicPermission,
} from "../hooks/useBlowDetector";

interface Props {
  onBlow: () => void;
  disabled: boolean;
}

export function BlowControls({ onBlow, disabled }: Props) {
  const { permission, level, request } = useBlowDetector(onBlow);

  useEffect(() => {
    if (disabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        onBlow();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onBlow, disabled]);

  if (disabled) return null;

  const micLabel: Record<MicPermission, string> = {
    idle: "Bật mic để thổi nến thật",
    prompt: "Đang xin quyền mic...",
    granted: "Mic sẵn sàng — thổi đi!",
    denied: "Không có mic? Bấm nút cũng được",
  };

  const levelPct = Math.min(100, Math.round(level * 400));

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-20 flex flex-col items-center gap-4 px-4">
      <button
        type="button"
        onClick={onBlow}
        aria-label="Thổi nến"
        className="pointer-events-auto group relative flex h-16 items-center gap-3 rounded-full bg-white/10 px-7 text-base font-medium backdrop-blur-md transition-all hover:scale-105 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent active:scale-95 sm:text-lg"
        style={{
          color: "var(--text-soft)",
          borderColor: "rgba(255, 215, 0, 0.35)",
          borderWidth: 1,
          boxShadow: "0 8px 32px rgba(255, 170, 50, 0.18)",
        }}
      >
        <span className="text-2xl" aria-hidden>
          🎂
        </span>
        <span>Thổi nến</span>
      </button>

      <div
        className="pointer-events-auto flex min-h-[28px] flex-col items-center gap-1.5 text-xs opacity-80 sm:text-sm"
        aria-live="polite"
      >
        {permission === "idle" && (
          <button
            type="button"
            onClick={() => void request()}
            className="pointer-events-auto rounded-full bg-white/5 px-3 py-1 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
          >
            🎙️ {micLabel.idle}
          </button>
        )}
        {permission === "prompt" && <span>{micLabel.prompt}</span>}
        {permission === "granted" && (
          <div className="flex items-center gap-2">
            <span>🎙️</span>
            <div
              className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10"
              aria-hidden
            >
              <div
                className="h-full rounded-full transition-[width] duration-75"
                style={{
                  width: `${levelPct}%`,
                  background:
                    "linear-gradient(90deg, #ffd700, #ffaa33, #ff3d00)",
                }}
              />
            </div>
            <span className="opacity-75">{micLabel.granted}</span>
          </div>
        )}
        {permission === "denied" && (
          <span className="opacity-75">{micLabel.denied}</span>
        )}
      </div>
    </div>
  );
}
