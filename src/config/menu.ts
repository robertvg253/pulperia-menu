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
    "/menu/pulperia-01.webp",
    "/menu/pulperia-02.webp",
    "/menu/pulperia-03.webp",
    "/menu/pulperia-04.webp",
    "/menu/pulperia-05.webp",
    "/menu/pulperia-06.webp",
    "/menu/pulperia-07.webp",
    "/menu/pulperia-08.webp",
    "/menu/pulperia-09.webp",
    "/menu/pulperia-10.webp",
    "/menu/pulperia-11.webp",
  ],
  description: "Menú digital oficial de Pulpería.",
  ogImage: "/menu/pulperia-01.webp",
  preloaderMinDurationMs: 2_000,
  preloaderTimeoutMs: 12_000,
};
