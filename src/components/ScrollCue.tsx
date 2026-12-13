"use client";

import { useEffect, useState } from "react";

interface ScrollCueProps {
  ready: boolean;
}

export function ScrollCue({ ready }: ScrollCueProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      if (window.scrollY > 50) {
        setHidden(true);
      }
    };

    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, []);

  const isVisible = ready && !hidden;

  return (
    <div
      aria-hidden={!isVisible}
      className={`pointer-events-none fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2 transition-all duration-500 ease-out ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <div className="flex items-center gap-2.5 rounded-full border border-white/25 bg-[#0D0D0D]/85 px-4 py-2 text-white shadow-lg backdrop-blur-md">
        <span className="whitespace-nowrap text-[11px] font-medium tracking-[0.16em] text-white/95 uppercase">
          Desliza para ver el menú
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-scroll-arrow h-3.5 w-3.5 shrink-0 text-white"
          aria-hidden="true"
        >
          <path d="M10 4v12" />
          <path d="m5 11 5 5 5-5" />
        </svg>
      </div>
    </div>
  );
}
