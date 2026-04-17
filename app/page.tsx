"use client";

import dynamic from "next/dynamic";

const BirthdayScene = dynamic(() => import("./components/BirthdayScene"), {
  ssr: false,
  loading: () => <LoadingSplash />,
});

function LoadingSplash() {
  return (
    <div className="fixed inset-0 flex items-center justify-center">
      <p
        className="text-2xl tracking-wide"
        style={{ fontFamily: "var(--font-pacifico)" }}
      >
        Đang chuẩn bị bữa tiệc...
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="fixed inset-0">
      <BirthdayScene />
    </main>
  );
}
