export interface MenuConfig {
  /** Nombre del restaurante mostrado en metadatos, preloader (fallback) y footer */
  restaurantName: string;
  /** Color de fondo principal (hex) usado en body, preloader, footer y theme-color */
  brandColor: string;
  /** Ruta del logo real dentro de /public */
  logoPath: string;
  /** Lista ordenada de imágenes reales del menú */
  menuPages: readonly string[];
  /** Descripción para metadatos y vista previa al compartir (WhatsApp / OpenGraph) */
  description: string;
  /** Imagen para OpenGraph / WhatsApp */
  ogImage: string;
  /** Tiempo mínimo visible del preloader en milisegundos para una entrada fluida */
  preloaderMinDurationMs: number;
  /** Tiempo máximo de espera del preloader en milisegundos (failsafe) */
  preloaderTimeoutMs: number;
}

export const menuConfig: MenuConfig = {
  restaurantName: "Pulpería",
  brandColor: "#0D0D0D",
  logoPath: "/logo-pulperia.png",
  menuPages: [
    "/PULPERIA-01.webp",
    "/PULPERIA-02.webp",
    "/PULPERIA-03.webp",
    "/PULPERIA-04.webp",
    "/PULPERIA-05.webp",
    "/PULPERIA-06.webp",
    "/PULPERIA-07.webp",
    "/PULPERIA-08.webp",
    "/PULPERIA-09.webp",
  ],
  description: "Menú digital oficial de Pulpería.",
  ogImage: "/PULPERIA-01.webp",
  preloaderMinDurationMs: 2_000,
  preloaderTimeoutMs: 12_000,
};
