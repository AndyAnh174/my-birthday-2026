"use client";

interface Props {
  show: boolean;
}

export function HappyBirthdayText({ show }: Props) {
  if (!show) return null;
  return (
    <div
      className="hb-text pointer-events-none fixed left-1/2 top-1/2 z-10 w-full max-w-[90vw] text-center"
      style={{
        color: "var(--accent-gold)",
        fontFamily: "var(--font-pacifico)",
        fontSize: "clamp(2.2rem, 8vw, 5.5rem)",
        lineHeight: 1.05,
        letterSpacing: "0.01em",
      }}
    >
      <div>Chúc mừng sinh nhật</div>
      <div style={{ fontSize: "0.6em", opacity: 0.92, marginTop: "0.2em" }}>
        Tuổi 21 rực rỡ
      </div>
      <div
        style={{
          fontFamily: "var(--font-geist-sans)",
          fontSize: "0.24em",
          letterSpacing: "0.4em",
          opacity: 0.8,
          marginTop: "0.8em",
          color: "var(--text-soft)",
        }}
      >
        17 · 04 · 2026
      </div>
    </div>
  );
}
