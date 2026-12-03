"use client";

import dynamic from "next/dynamic";

// Kayıtlar tarayıcıda (localStorage) tutulduğu ve bugünün tarihine bağlı olduğu için
// bu bileşen yalnızca tarayıcıda çalışır.
const StudyTracker = dynamic(() => import("@/components/StudyTracker"), {
  ssr: false,
  loading: () => <p className="text-sm text-neutral-500">Yükleniyor…</p>,
});

export default function CalismaPage() {
  return <StudyTracker />;
}
