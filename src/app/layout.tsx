import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { menuConfig } from "@/config/menu";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const pageTitle = `Menú | ${menuConfig.restaurantName}`;

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: pageTitle,
  description: menuConfig.description,
  openGraph: {
    title: pageTitle,
    description: menuConfig.description,
    type: "website",
    locale: "es_ES",
    siteName: menuConfig.restaurantName,
    images: [
      {
        url: menuConfig.ogImage,
        alt: `Menú digital de ${menuConfig.restaurantName}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: menuConfig.description,
    images: [menuConfig.ogImage],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: pageTitle,
  },
};

export const viewport: Viewport = {
  themeColor: menuConfig.brandColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      style={{ backgroundColor: menuConfig.brandColor }}
      className={`${inter.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body
        style={{ backgroundColor: menuConfig.brandColor }}
        className="min-h-full text-white selection:bg-white/20 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
