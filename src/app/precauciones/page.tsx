import type { Metadata } from "next";
import Link from "next/link";
import {
  getAllPlantas,
  getPlantasPorGrupoRiesgo,
  getResumenSeguridad,
} from "@/lib/plantas";
import { GRUPOS_RIESGO_LISTA, VIA_LABELS } from "@/lib/seguridad";

export const metadata: Metadata = {
  title: "Cuándo no usar · Guía de seguridad",
  description:
    "Contraindicaciones, situaciones de riesgo e interacciones medicamentosas de las plantas medicinales del herbarium.",
};

export const dynamic = "force-static";

export default async function PrecaucionesPage() {
  const [porGrupo, resumen, todas] = await Promise.all([
    getPlantasPorGrupoRiesgo(),
    getResumenSeguridad(),
    getAllPlantas(),
  ]);

  const pendientes = todas.filter((p) => p.estadoSeguridad === "pendiente");

  return (
    <div className="space-y-12">
      {/* ── Header ───────────────────────────────────────────────── */}
      <header className="bloom-1 pt-4 space-y-5">
        <p className="font-body text-xs tracking-[0.25em] uppercase text-petal-600">
          Herbarium · Uso responsable
        </p>
        <h1 className="font-display text-5xl sm:text-7xl font-light text-humo-800 leading-tight">
          Cuándo <span className="italic text-petal-600">no usar</span>
        </h1>
        <p className="font-body text-sm sm:text-base text-humo-500 max-w-2xl leading-relaxed">
          Que una planta sea natural no significa que sea inocua en todos los
          casos. Esta guía agrupa las especies del herbario según situaciones
          como embarazo, lactancia, infancia, interacciones con medicamentos o
          condiciones médicas.
        </p>

        {/* Aviso legal destacado */}
        <div className="rounded-2xl border border-ambar-300 bg-ambar-50/80 p-4 sm:p-5 max-w-3xl">
          <p className="font-body text-xs sm:text-sm text-ambar-800 leading-relaxed">
            <strong>Aviso importante:</strong> esta información es solo
            orientativa y educativa; no reemplaza el criterio de un médico,
            obstetra, pediatra o farmacéutico. Si estás embarazada, en período
            de lactancia o tomás medicación crónica, consultá siempre antes de
            consumir preparados herbales.
          </p>
        </div>
      </header>

      {/* ── Estadísticas de seguridad ────────────────────────────── */}
      <section className="bloom-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            n: resumen.riesgoAlto,
            label: "Riesgo alto",
            accent: "text-petal-700",
          },
          {
            n: resumen.evitarEmbarazo,
            label: "Aviso en embarazo",
            accent: "text-ambar-700",
          },
          {
            n: resumen.conInteracciones,
            label: "Con interacciones",
            accent: "text-humo-700",
          },
          {
            n: resumen.pendientes,
            label: "Revisión pendiente",
            accent: "text-humo-500",
          },
        ].map(({ n, label, accent }) => (
          <div
            key={label}
            className="card-herbarium p-4 text-center bg-hueso-100/70"
          >
            <p className={`font-display text-4xl font-light ${accent}`}>{n}</p>
            <p className="font-body text-[11px] tracking-widest uppercase text-humo-400 mt-1">
              {label}
            </p>
          </div>
        ))}
      </section>

      {/* ── Índice rápido de situaciones ─────────────────────────── */}
      <section className="bloom-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400">
            Saltar a una situación
          </p>
          <Link
            href="/plantas"
            className="font-body text-xs text-salvia-600 hover:text-salvia-700 underline underline-offset-4"
          >
            Usar filtro interactivo en el registro completo →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {GRUPOS_RIESGO_LISTA.map((grupo) => {
            const datos = porGrupo[grupo.id];
            const totalGrupo =
              (datos?.prohibidas.length || 0) + (datos?.precaucion.length || 0);
            if (totalGrupo === 0) return null;
            return (
              <a
                key={grupo.id}
                href={`#grupo-${grupo.id}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
                           bg-hueso-100 hover:bg-petal-50 border border-hueso-300 hover:border-petal-300
                           font-body text-xs text-humo-700 transition-colors"
              >
                <span>{grupo.icono}</span>
                <span>{grupo.corto}</span>
                <span className="text-[10px] text-humo-400">({totalGrupo})</span>
              </a>
            );
          })}
        </div>
      </section>

      <hr className="divider-organic" />

      {/* ── Tarjetas agrupadas por situación ─────────────────────── */}
      <section className="space-y-6">
        {GRUPOS_RIESGO_LISTA.map((grupo, idx) => {
          const datos = porGrupo[grupo.id];
          const prohibidas = datos?.prohibidas || [];
          const precaucion = datos?.precaucion || [];
          if (prohibidas.length === 0 && precaucion.length === 0) return null;

          return (
            <div
              key={grupo.id}
              id={`grupo-${grupo.id}`}
              className={`card-herbarium p-6 sm:p-7 space-y-5 scroll-mt-24 bloom-${Math.min(idx + 1, 6)}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-light text-humo-800 flex items-center gap-2.5">
                    <span>{grupo.icono}</span>
                    <span>{grupo.label}</span>
                  </h2>
                  <p className="font-body text-xs sm:text-sm text-humo-500 max-w-2xl leading-relaxed">
                    {grupo.descripcion}
                  </p>
                </div>

                <Link
                  href={`/plantas?evitar=${grupo.id}`}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full
                             bg-hueso-50 hover:bg-salvia-50 border border-hueso-300 hover:border-salvia-300
                             font-body text-xs text-humo-600 hover:text-salvia-700 transition-colors self-start"
                >
                  Filtrar en /plantas →
                </Link>
              </div>

              {/* Prohibidas / Contraindicación estricta */}
              {prohibidas.length > 0 && (
                <div className="space-y-2.5">
                  <p className="font-body text-[11px] font-medium tracking-[0.16em] uppercase text-petal-700">
                    🚫 No usar · Contraindicación estricta ({prohibidas.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {prohibidas.map(({ planta, restriccion }) => (
                      <Link
                        key={planta.slug}
                        href={`/plantas/${planta.slug}#seguridad`}
                        title={
                          restriccion.motivo
                            ? `${restriccion.motivo}${restriccion.via ? ` (${VIA_LABELS[restriccion.via]})` : ""}`
                            : undefined
                        }
                        className="badge-riesgo-alto hover:bg-petal-200 transition-colors"
                      >
                        <span>{planta.nombre}</span>
                        {restriccion.via === "interna" && (
                          <span className="text-[10px] opacity-75">
                            · oral
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Precaución / Evitar sin supervisión */}
              {precaucion.length > 0 && (
                <div className="space-y-2.5">
                  <p className="font-body text-[11px] font-medium tracking-[0.16em] uppercase text-ambar-700">
                    ⚠️ Precaución · Evitar dosis concentradas o sin supervisión (
                    {precaucion.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {precaucion.map(({ planta, restriccion }) => (
                      <Link
                        key={planta.slug}
                        href={`/plantas/${planta.slug}#seguridad`}
                        title={
                          restriccion.motivo
                            ? `${restriccion.motivo}${restriccion.via ? ` (${VIA_LABELS[restriccion.via]})` : ""}`
                            : undefined
                        }
                        className="badge-riesgo-moderado hover:bg-ambar-200 transition-colors"
                      >
                        <span>{planta.nombre}</span>
                        {restriccion.via === "topica" && (
                          <span className="text-[10px] opacity-75">
                            · tópico
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* ── Especies con revisión de seguridad pendiente ─────────── */}
      {pendientes.length > 0 && (
        <section className="card-herbarium bg-hueso-100/70 border-hueso-300 p-6 sm:p-7 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-light text-humo-800 flex items-center gap-2">
              <span>ℹ️</span>
              <span>Especies con revisión clínica pendiente ({pendientes.length})</span>
            </h2>
            <p className="font-body text-xs sm:text-sm text-humo-500 max-w-3xl leading-relaxed">
              Estas especies nativas o de uso regional cuentan con escasos
              estudios toxicológicos clínicos en humanos. No aparecer como
              «prohibida» en las listas anteriores{" "}
              <strong>no significa que sea segura</strong> en embarazo,
              lactancia, infancia o junto con medicación.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {pendientes.map((planta) => (
              <Link
                key={planta.slug}
                href={`/plantas/${planta.slug}#seguridad`}
                className="badge-pendiente hover:bg-hueso-300/70 transition-colors"
              >
                {planta.nombre}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
