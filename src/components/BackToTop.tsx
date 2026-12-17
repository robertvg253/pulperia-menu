"use client";

import { useEffect, useState } from "react";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

interface MenuFooterProps {
  restaurantName: string;
  brandColor: string;
}

export function MenuFooter({ restaurantName, brandColor }: MenuFooterProps) {
  return (
    <footer
      style={{ backgroundColor: brandColor }}
      className="w-full px-6 pt-12 pb-[max(3.5rem,calc(2rem+env(safe-area-inset-bottom)))] text-white"
    >
      <div className="mx-auto flex max-w-[540px] flex-col items-center gap-6">
        <div className="h-px w-16 bg-white/20" aria-hidden="true" />

        <button
          type="button"
          onClick={scrollToTop}
          className="group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-white/30 bg-[#0D0D0D] px-7 py-3.5 text-xs font-medium tracking-[0.22em] text-white uppercase transition-all duration-300 hover:border-white/80 hover:bg-white/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <path d="M10 16V4" />
            <path d="m5 9 5-5 5 5" />
          </svg>
          <span>Volver al inicio</span>
        </button>

        <p className="text-[10px] tracking-[0.28em] text-white/40 uppercase">
          {restaurantName}
        </p>
      </div>
    </footer>
  );
}

interface FloatingBackToTopProps {
  ready: boolean;
}

export function FloatingBackToTop({ ready }: FloatingBackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      const scrollableDistance = scrollHeight - viewportHeight;

      if (scrollableDistance <= 0) {
        setVisible(false);
        return;
      }

      const ratio = window.scrollY / scrollableDistance;
      const distanceFromBottom = scrollableDistance - window.scrollY;
      // Mostrar al superar el 50% del menú y ocultar suavemente al llegar al botón del footer
      setVisible(ratio > 0.5 && distanceFromBottom > 120);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  const isShown = ready && visible;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Volver al inicio"
      tabIndex={isShown ? 0 : -1}
      className={`fixed right-5 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-30 flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-white/30 bg-[#0D0D0D]/85 text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:border-white/80 hover:bg-white/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        isShown
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M10 16V4" />
        <path d="m5 9 5-5 5 5" />
      </svg>
    </button>
  );
}
