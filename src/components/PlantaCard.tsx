"use client";

import Image from "next/image";
import Link from "next/link";
import type { Planta } from "@/lib/plantas";
import {
  GRUPOS_RIESGO_META,
  getCicloVital,
  type ResultadoEvaluacionFiltro,
} from "@/lib/seguridad";

interface Props {
  planta: Planta;
  priority?: boolean;
  index?: number;
  evaluacion?: ResultadoEvaluacionFiltro;
}

const cicloConfig = {
  brote: {
    icon: "🌱",
    label: "Brote",
    overlayClass: "from-salvia-900/60 via-salvia-800/30 to-transparent",
    badgeClass: "badge-brote",
    accentClass: "bg-salvia-400",
  },
  floracion: {
    icon: "🌸",
    label: "Floración",
    overlayClass: "from-humo-900/70 via-petal-900/20 to-transparent",
    badgeClass: "badge-floracion",
    accentClass: "bg-petal-400",
  },
  marchitez: {
    icon: "🍂",
    label: "Precaución",
    overlayClass: "from-humo-900/75 via-humo-800/30 to-transparent",
    badgeClass: "badge-marchitez",
    accentClass: "bg-petal-500",
  },
};

export default function PlantaCard({
  planta,
  priority = false,
  index = 0,
  evaluacion,
}: Props) {
  const ciclo = getCicloVital(planta);
  const cfg = cicloConfig[ciclo];

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const imageSrc = planta.imagenThumb || planta.imagen;
  const finalSrc = imageSrc
    ? imageSrc.startsWith("/")
      ? `${basePath}${imageSrc}`
      : imageSrc
    : "";

  const estadoFiltro = evaluacion?.estado;
  const restriccionesPrincipales = planta.evitarEn.filter(
    (r) => r.severidad === "prohibido"
  );
  const restriccionesMostrar =
    restriccionesPrincipales.length > 0
      ? restriccionesPrincipales
      : planta.evitarEn;

  const cardBorderOverride =
    estadoFiltro === "prohibido"
      ? "border-petal-400 ring-1 ring-petal-300/70 bg-petal-50/40"
      : estadoFiltro === "precaucion"
      ? "border-ambar-400 ring-1 ring-ambar-200/80 bg-ambar-50/30"
      : "";

  return (
    <Link
      href={`/plantas/${planta.slug}`}
      className={`card-herbarium flex flex-col group bloom-${Math.min(index + 1, 6)} ${cardBorderOverride}`}
    >
      {/* ── Imagen con overlay orgánico ── */}
      <div className="relative w-full h-52 overflow-hidden">
        {finalSrc ? (
          <>
            <Image
              src={finalSrc}
              alt={planta.nombre}
              width={400}
              height={300}
              className={`object-cover w-full h-full transition-[transform,filter] duration-700 ease-out will-change-transform ${
                ciclo === "marchitez"
                  ? "group-hover:scale-105 group-hover:saturate-50 group-hover:brightness-90"
                  : "group-hover:scale-105 group-hover:brightness-105"
              }`}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              loading={priority ? "eager" : "lazy"}
              priority={priority}
            />
            {/* Gradient overlay */}
            <div
              className={`absolute inset-0 bg-gradient-to-t ${cfg.overlayClass}
                         transition-opacity duration-600 group-hover:opacity-100 opacity-70`}
            />
          </>
        ) : (
          <div className="w-full h-full bg-hueso-200 flex items-center justify-center">
            <span className="text-5xl opacity-30">{cfg.icon}</span>
          </div>
        )}

        {/* Nombre sobre la imagen */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3
            className="font-display text-2xl font-light text-hueso-50
                       transition-all duration-400
                       group-hover:translate-y-0 group-hover:opacity-100 translate-y-1 opacity-95"
          >
            {planta.nombre}
          </h3>
          {planta.nombreCientifico && (
            <p
              className="font-display text-xs italic text-hueso-200/80
                         transition-all duration-400
                         group-hover:opacity-100 group-hover:translate-y-0 opacity-0 translate-y-2"
            >
              {planta.nombreCientifico}
            </p>
          )}
        </div>

        {/* Badge ciclo vital */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {planta.nivelRiesgo === "alto" && (
            <span
              className="inline-flex items-center gap-1 bg-petal-600/95 text-hueso-50
                         text-[10px] font-body font-medium tracking-wider uppercase
                         px-2 py-0.5 rounded-full shadow-sm"
              title="Riesgo alto o contraindicación estricta"
            >
              🚫 Cuidado
            </span>
          )}
          <span
            className={`${cfg.badgeClass} text-xs bg-hueso-50/90`}
            title={cfg.label}
          >
            {cfg.icon}
          </span>
        </div>
      </div>

      {/* ── Banner contextual si hay filtro de seguridad activo ── */}
      {estadoFiltro === "prohibido" && evaluacion && (
        <div className="px-4 py-2.5 bg-petal-100 border-b border-petal-200 text-petal-800">
          <p className="font-body text-xs font-medium flex items-center gap-1.5">
            <span>🚫</span>
            <span>
              No usar en{" "}
              {evaluacion.coincidencias
                .filter((c) => c.severidad === "prohibido")
                .map((c) => GRUPOS_RIESGO_META[c.grupo].corto)
                .join(", ")}
            </span>
          </p>
          {evaluacion.coincidencias[0]?.motivo && (
            <p className="font-body text-[11px] text-petal-700 mt-0.5 line-clamp-2 leading-snug">
              {evaluacion.coincidencias[0].motivo}
            </p>
          )}
        </div>
      )}

      {estadoFiltro === "precaucion" && evaluacion && (
        <div className="px-4 py-2.5 bg-ambar-100 border-b border-ambar-200 text-ambar-800">
          <p className="font-body text-xs font-medium flex items-center gap-1.5">
            <span>⚠️</span>
            <span>
              Precaución en{" "}
              {evaluacion.coincidencias
                .map((c) => GRUPOS_RIESGO_META[c.grupo].corto)
                .join(", ")}
            </span>
          </p>
          {evaluacion.coincidencias[0]?.motivo && (
            <p className="font-body text-[11px] text-ambar-700 mt-0.5 line-clamp-2 leading-snug">
              {evaluacion.coincidencias[0].motivo}
            </p>
          )}
        </div>
      )}

      {estadoFiltro === "pendiente" && (
        <div className="px-4 py-2 bg-hueso-200/80 border-b border-hueso-300 text-humo-700">
          <p className="font-body text-[11px] flex items-center gap-1.5">
            <span>ℹ️</span>
            <span>Seguridad clínica pendiente · Consultar antes de usar</span>
          </p>
        </div>
      )}

      {/* ── Info ── */}
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1">
          {planta.acciones.slice(0, 3).map((a) => (
            <span key={a} className="badge-accion">
              {a}
            </span>
          ))}
          {planta.acciones.length > 3 && (
            <span className="badge-accion text-humo-400">
              +{planta.acciones.length - 3}
            </span>
          )}
        </div>

        {/* Resumen compacto de cuándo no usar (cuando no hay banner de filtro encima) */}
        {!estadoFiltro && restriccionesMostrar.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-hueso-200/80">
            <span className="font-body text-[10px] uppercase tracking-wider text-humo-400 mr-0.5">
              {restriccionesPrincipales.length > 0 ? "Evitar:" : "Precaución:"}
            </span>
            {restriccionesMostrar.slice(0, 2).map((r) => {
              const meta = GRUPOS_RIESGO_META[r.grupo];
              return (
                <span
                  key={r.grupo}
                  className={
                    r.severidad === "prohibido"
                      ? "inline-flex items-center gap-1 text-[11px] font-body font-medium text-petal-700 bg-petal-50 border border-petal-200 px-2 py-0.5 rounded-full"
                      : "inline-flex items-center gap-1 text-[11px] font-body text-ambar-700 bg-ambar-50 border border-ambar-200 px-2 py-0.5 rounded-full"
                  }
                >
                  <span>{meta.icono}</span>
                  <span>{meta.corto}</span>
                </span>
              );
            })}
            {restriccionesMostrar.length > 2 && (
              <span className="text-[11px] font-body text-humo-400">
                +{restriccionesMostrar.length - 2}
              </span>
            )}
          </div>
        )}

        {!estadoFiltro &&
          restriccionesMostrar.length === 0 &&
          planta.estadoSeguridad === "pendiente" && (
            <p className="font-body text-[11px] text-humo-400 pt-1 border-t border-hueso-200/80">
              ℹ️ Revisión de seguridad pendiente
            </p>
          )}

        {/* Acento de ciclo en el bottom */}
        <div
          className={`mt-auto h-0.5 rounded-full transition-all duration-600 ${cfg.accentClass}
                      group-hover:w-full group-hover:opacity-60 w-8 opacity-30`}
        />
      </div>
    </Link>
  );
}
