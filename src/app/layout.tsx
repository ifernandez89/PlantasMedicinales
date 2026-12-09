import type { Metadata, Viewport } from "next";
import Link from "next/link";
import NavMobile from "@/components/NavMobile";
import ScrollToTop from "@/components/ScrollToTop";
import ExportPDF from "@/components/ExportPDF";
import "./globals.css";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: {
    template: "%s — Herbarium",
    default: "Herbarium · Plantas Medicinales",
  },
  description:
    "Un herbarium emocional moderno. Plantas medicinales organizadas por acción terapéutica, sistema corporal y ciclo de vida.",
  manifest: `${BASE_PATH}/manifest.json`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Herbarium",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: `${BASE_PATH}/icons/icon-192x192.svg`, sizes: "192x192", type: "image/svg+xml" },
      { url: `${BASE_PATH}/icons/icon-512x512.svg`, sizes: "512x512", type: "image/svg+xml" },
    ],
    apple: [
      { url: `${BASE_PATH}/icons/apple-touch-icon.svg`, sizes: "180x180", type: "image/svg+xml" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#7ba684",
};

const navLinks = [
  { href: "/plantas",      label: "Plantas" },
  { href: "/afecciones",   label: "Afecciones" },
  { href: "/acciones",     label: "Acciones" },
  { href: "/sistemas",     label: "Sistemas" },
  { href: "/precauciones", label: "Cuándo no usar" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Jost:wght@300;400;500&display=swap"
        />
      </head>
      <body>
        {/* ─── Header ──────────────────────────────────────────────── */}
        <header className="fixed top-0 left-0 right-0 z-50
                           bg-hueso-50/80 backdrop-blur-md
                           border-b border-hueso-200/60">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

            {/* Logo */}
            <Link href="/" className="group flex items-center gap-3">
              <span className="text-salvia-500 text-lg transition-transform duration-600
                               group-hover:rotate-45 inline-block">
                ✦
              </span>
              <span className="font-display text-lg font-light tracking-[0.2em] text-humo-800 uppercase">
                Herbarium
              </span>
            </Link>

            {/* Nav desktop */}
            <nav className="hidden lg:flex items-center gap-6" aria-label="Navegación principal">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-body text-sm font-light tracking-wide text-humo-500
                             hover:text-salvia-600 transition-colors duration-300
                             relative after:absolute after:-bottom-0.5 after:left-0 after:right-0
                             after:h-px after:bg-salvia-400 after:scale-x-0
                             hover:after:scale-x-100 after:transition-transform after:duration-300"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Nav mobile */}
            <div className="flex shrink-0 items-center gap-3">
              <a href="https://cafecito.app/ifernandez89" target="_blank" rel="noopener noreferrer"
                 className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 font-body text-sm text-humo-800 hover:bg-salvia-100 focus-visible:outline focus-visible:outline-2">
                <span aria-hidden="true">&#9749;</span> Cafecito
              </a>
              <NavMobile />
            </div>
          </div>
        </header>

        {/* ─── Main ────────────────────────────────────────────────── */}
        <main className="pt-16 min-h-screen">
          <div className="max-w-6xl mx-auto px-6 py-12">
            {children}
          </div>
        </main>

        {/* ─── Footer ──────────────────────────────────────────────── */}
        <footer className="border-t border-hueso-200 mt-24">
          <div className="max-w-6xl mx-auto px-6 py-12
                          flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left space-y-1">
              <p className="font-display text-xl font-light italic text-humo-500">
                Herbarium
              </p>
              <p className="font-body text-xs text-humo-400">
                Solo con fines informativos · No reemplaza consejo médico
              </p>
              <p className="font-body text-[11px] leading-relaxed text-humo-400 max-w-xl">
                Este proyecto fue inspirado en el trabajo práctico grupal de plantas medicinales y en los herbarios de Ecoternura.
              </p>
            </div>

            {/* Ciclo en el footer */}
            <div className="flex items-center gap-3 text-humo-300">
              <span className="font-body text-xs tracking-[0.2em] uppercase text-humo-400">
                🌱 brote
              </span>
              <span className="w-12 h-px bg-gradient-to-r from-salvia-200 via-petal-200 to-humo-200" />
              <span className="font-body text-xs tracking-[0.2em] uppercase text-humo-400">
                🌸 floración
              </span>
              <span className="w-12 h-px bg-gradient-to-r from-petal-200 via-lavanda-200 to-humo-200" />
              <span className="font-body text-xs tracking-[0.2em] uppercase text-humo-400">
                🍂 marchitez
              </span>
            </div>

            {/* Links del footer */}
            <nav className="flex gap-6" aria-label="Links del footer">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-body text-xs text-humo-400 hover:text-salvia-500
                             transition-colors duration-300"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </footer>

        {/* Scroll to Top Button */}
        <ScrollToTop />

        {/* Export to PDF Button */}
        <ExportPDF />

        {/* PWA — Registro del Service Worker */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  var swPath = '${BASE_PATH}/sw.js';
                  navigator.serviceWorker.register(swPath, { scope: '${BASE_PATH}/' })
                    .catch(function() {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
