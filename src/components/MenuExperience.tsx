"use client";

import { useState } from "react";
import type { MenuConfig } from "@/config/menu";
import { SmartPreloader } from "@/components/SmartPreloader";
import { ScrollCue } from "@/components/ScrollCue";
import { FloatingBackToTop, MenuFooter } from "@/components/BackToTop";

interface MenuExperienceProps {
  config: MenuConfig;
}

export function MenuExperience({ config }: MenuExperienceProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <>
      <SmartPreloader
        restaurantName={config.restaurantName}
        brandColor={config.brandColor}
        logoPath={config.logoPath}
        menuPages={config.menuPages}
        minDurationMs={config.preloaderMinDurationMs}
        timeoutMs={config.preloaderTimeoutMs}
        onReveal={() => setIsRevealed(true)}
      />

      <main
        style={{ backgroundColor: config.brandColor }}
        className="min-h-screen w-full"
      >
        <h1 className="sr-only">Menú digital de {config.restaurantName}</h1>

        {/* Lienzo continuo de imágenes reales (Seamless Stack) */}
        <div
          aria-label={`Páginas del menú de ${config.restaurantName}`}
          className="mx-auto flex w-full max-w-[540px] flex-col gap-0 p-0 leading-none select-none md:shadow-2xl md:shadow-black/80"
        >
          {config.menuPages.map((src, index) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={src}
              src={src}
              alt={`${config.restaurantName} — Menú página ${index + 1}`}
              loading="eager"
              decoding="async"
              fetchPriority={index === 0 ? "high" : undefined}
              draggable={false}
              className={`m-0 block h-auto w-full border-0 p-0 align-top select-none [-webkit-touch-callout:none] [-webkit-user-drag:none] ${
                index > 0 ? "-mt-[0.5px]" : ""
              }`}
            />
          ))}
        </div>
      </main>

      <MenuFooter
        restaurantName={config.restaurantName}
        brandColor={config.brandColor}
      />

      <ScrollCue ready={isRevealed} />
      <FloatingBackToTop ready={isRevealed} />
    </>
  );
}
