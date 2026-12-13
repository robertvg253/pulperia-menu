"use client";

import { useEffect, useRef, useState } from "react";

interface SmartPreloaderProps {
  restaurantName: string;
  brandColor: string;
  logoPath: string;
  menuPages: readonly string[];
  minDurationMs: number;
  timeoutMs: number;
  onReveal?: () => void;
}

const SVG_SIZE = 220;
const RING_RADIUS = 98;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function preloadAndDecodeImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = "async";

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const handleLoaded = () => {
      if (typeof img.decode === "function") {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onload = handleLoaded;
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      if (img.naturalWidth > 0) {
        handleLoaded();
      } else {
        finish();
      }
    }
  });
}

export function SmartPreloader({
  restaurantName,
  brandColor,
  logoPath,
  menuPages,
  minDurationMs,
  timeoutMs,
  onReveal,
}: SmartPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [isMounted, setIsMounted] = useState(true);
  const [logoFailed, setLogoFailed] = useState(!logoPath);

  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const onRevealRef = useRef(onReveal);

  useEffect(() => {
    onRevealRef.current = onReveal;
  }, [onReveal]);

  useEffect(() => {
    const imgEl = logoImgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth === 0) {
      const id = window.requestAnimationFrame(() => setLogoFailed(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [logoPath]);

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    let cancelled = false;
    let rafId = 0;
    let holdTimerId: number | null = null;
    let unmountTimerId: number | null = null;

    const mountTime = performance.now();
    let lastFrameTime = mountTime;
    let currentProgress = 0;

    let imagesReady = menuPages.length === 0;
    let minTimeElapsed = minDurationMs <= 0;
    let finishing = false;
    let sprintStartTime = 0;
    let sprintStartValue = 0;

    const SPRINT_DURATION_MS = 320;
    const HOLD_AT_100_MS = 300;
    const FADE_DURATION_MS = 500;

    const unlockScroll = () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };

    const tryStartFinish = (force = false) => {
      if (cancelled || finishing) return;
      if (!force && (!imagesReady || !minTimeElapsed)) return;
      finishing = true;
      sprintStartTime = performance.now();
      sprintStartValue = currentProgress;
    };

    // Precarga y decodificación de todas las páginas .webp del menú
    let loadedCount = 0;
    const totalImages = menuPages.length;

    if (totalImages > 0) {
      const allPromises = menuPages.map((src) =>
        preloadAndDecodeImage(src).then(() => {
          loadedCount += 1;
        }),
      );

      Promise.all(allPromises).then(() => {
        imagesReady = true;
        tryStartFinish();
      });
    }

    // Garantía de tiempo mínimo visible (2 segundos)
    const minTimerId = window.setTimeout(() => {
      minTimeElapsed = true;
      tryStartFinish();
    }, minDurationMs);

    // Timeout de seguridad de 12 segundos ante fallos o red muy lenta
    const safetyTimerId = window.setTimeout(() => {
      tryStartFinish(true);
    }, timeoutMs);

    const tick = (now: number) => {
      if (cancelled) return;

      const dtSeconds = Math.min((now - lastFrameTime) / 1000, 0.1);
      lastFrameTime = now;

      if (!finishing) {
        const elapsed = now - mountTime;
        const timeRatio =
          minDurationMs > 0 ? Math.min(1, elapsed / minDurationMs) : 1;

        // Curva orgánica 0% -> 90% sincronizada con el tiempo mínimo y avance real de descarga
        const easedTimeCap = (1 - Math.pow(1 - timeRatio, 2.2)) * 90;
        const downloadFactor =
          totalImages > 0 ? 0.55 + (loadedCount / totalImages) * 0.45 : 1;
        const target = Math.min(90, easedTimeCap * downloadFactor);

        const smoothing = 1 - Math.exp(-7.5 * dtSeconds);
        currentProgress = Math.min(
          90,
          currentProgress + (target - currentProgress) * smoothing,
        );

        // Si el tiempo mínimo ya pasó pero aún faltan imágenes, acercarse suavemente y detenerse en 90%
        if (timeRatio >= 1 && currentProgress < 90) {
          currentProgress = Math.min(
            90,
            currentProgress + (90 - currentProgress) * (1 - Math.exp(-3 * dtSeconds)),
          );
        }

        if (elapsed >= minDurationMs && !minTimeElapsed) {
          minTimeElapsed = true;
          tryStartFinish();
        }
      } else {
        // Transición rápida y fluida hasta 100% una vez listo todo
        const elapsedSprint = now - sprintStartTime;
        const t = Math.min(1, elapsedSprint / SPRINT_DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 3);
        currentProgress =
          sprintStartValue + (100 - sprintStartValue) * eased;

        if (t >= 1) {
          currentProgress = 100;
          setProgress(100);

          holdTimerId = window.setTimeout(() => {
            if (cancelled) return;
            unlockScroll();
            setIsFading(true);
            onRevealRef.current?.();

            unmountTimerId = window.setTimeout(() => {
              if (cancelled) return;
              setIsMounted(false);
            }, FADE_DURATION_MS);
          }, HOLD_AT_100_MS);

          return;
        }
      }

      setProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(minTimerId);
      window.clearTimeout(safetyTimerId);
      if (holdTimerId !== null) window.clearTimeout(holdTimerId);
      if (unmountTimerId !== null) window.clearTimeout(unmountTimerId);
      unlockScroll();
    };
  }, [menuPages, minDurationMs, timeoutMs]);

  if (!isMounted) return null;

  const displayPercent = Math.min(100, Math.round(progress));
  const strokeDashoffset =
    RING_CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, progress)) / 100);
  const fallbackTitle = `MENÚ ${restaurantName.toUpperCase()}`;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Cargando menú de ${restaurantName}: ${displayPercent}%`}
      style={{ backgroundColor: brandColor }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 transition-opacity duration-500 ease-out ${
        isFading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-7">
        {/* Anillo circular de progreso SVG rodeando el logo */}
        <div className="relative flex h-[224px] w-[224px] items-center justify-center sm:h-[244px] sm:w-[244px]">
          <svg
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
            className="h-full w-full -rotate-90 overflow-visible"
            aria-hidden="true"
          >
            {/* Halo exterior muy sutil */}
            <circle
              cx={SVG_SIZE / 2}
              cy={SVG_SIZE / 2}
              r={RING_RADIUS + 6}
              fill="none"
              stroke="rgba(255, 255, 255, 0.06)"
              strokeWidth="1"
            />
            {/* Carril base del anillo */}
            <circle
              cx={SVG_SIZE / 2}
              cy={SVG_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="2"
            />
            {/* Anillo de progreso real (0% a 100%) con brillo blanco sutil */}
            <circle
              cx={SVG_SIZE / 2}
              cy={SVG_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              style={{
                filter: "drop-shadow(0 0 6px rgba(255, 255, 255, 0.45))",
              }}
            />
          </svg>

          {/* Logo real centrado dentro del anillo */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-5">
            {!logoFailed && logoPath ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                ref={logoImgRef}
                src={logoPath}
                alt={restaurantName}
                draggable={false}
                onError={() => setLogoFailed(true)}
                className="h-[176px] w-[176px] select-none object-contain brightness-0 invert sm:h-[192px] sm:w-[192px]"
              />
            ) : (
              <span className="font-display text-center text-2xl font-bold tracking-[0.2em] text-white uppercase sm:text-3xl">
                {fallbackTitle}
              </span>
            )}
          </div>
        </div>

        {/* Barra fina y porcentaje discreto */}
        <div className="flex w-36 flex-col items-center gap-2.5">
          <div className="h-[1.5px] w-full overflow-hidden bg-white/15">
            <div
              className="h-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.55)]"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <span className="text-[11px] font-medium tracking-[0.28em] text-white/80 tabular-nums">
            {displayPercent}%
          </span>
        </div>
      </div>
    </div>
  );
}
