import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSlugs, getPlantaBySlug } from "@/lib/plantas";
import {
  GRUPOS_RIESGO_META,
  NIVEL_RIESGO_META,
  VIA_LABELS,
  getCicloVital,
} from "@/lib/seguridad";

export async function generateStaticParams() {
  return getSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const planta = await getPlantaBySlug(slug);
    return {
      title: planta.nombre,
      description: `${planta.nombre} — usos medicinales, acciones terapéuticas, contraindicaciones y precauciones.`,
    };
  } catch {
    return { title: "Planta no encontrada" };
  }
}

const cicloMeta = {
  brote:     { icon: "🌱", label: "Brote",      accentBg: "bg-salvia-500", textColor: "text-salvia-600" },
  floracion: { icon: "🌸", label: "Floración",  accentBg: "bg-petal-400",  textColor: "text-petal-600" },
  marchitez: { icon: "🍂", label: "Precaución", accentBg: "bg-petal-600",  textColor: "text-petal-700" },
};

export default async function PlantaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let planta;
  try {
    planta = await getPlantaBySlug(slug);
  } catch {
    notFound();
  }

  const ciclo = getCicloVital(planta);
  const cm = cicloMeta[ciclo];
  const riesgoMeta = NIVEL_RIESGO_META[planta.nivelRiesgo];

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const imageSrc = planta.imagen
    ? planta.imagen.startsWith("/")
      ? `${basePath}${planta.imagen}`
      : planta.imagen
    : "";

  const tieneAlertasCriticas =
    planta.evitarEn.length > 0 ||
    planta.interacciones.length > 0 ||
    Boolean(planta.toxicidad);

  return (
    <article className="space-y-16">
      {/* ── Hero lámina botánica ──────────────────────────────────── */}
      <section className="bloom-1">
        <Link
          href="/plantas"
          className="inline-flex items-center gap-2 font-body text-xs
                     tracking-widest uppercase text-humo-400
                     hover:text-salvia-500 transition-colors duration-300 mb-8"
        >
          ← Volver al registro
        </Link>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Imagen */}
          {planta.imagen && (
            <div
              className="relative aspect-[4/5] rounded-2xl overflow-hidden
                         shadow-2xl shadow-humo-900/20"
            >
              <Image
                src={imageSrc}
                alt={planta.nombre}
                fill
                className={`object-cover transition-all duration-[2000ms] ease-out
                            hover:scale-105
                            ${ciclo === "marchitez" ? "saturate-75" : ""}`}
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              {/* Overlay sutil */}
              <div
                className="absolute inset-0 bg-gradient-to-t
                           from-humo-900/40 via-transparent to-transparent"
              />

              {/* Numero de acciones (detalle editorial) */}
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <span className="font-display text-6xl font-light text-hueso-50/30 leading-none">
                  {String(planta.accionesTerapeuticas.length).padStart(2, "0")}
                </span>
                <span
                  className={`font-body text-xs tracking-widest uppercase ${cm.textColor}
                              bg-hueso-50/90 backdrop-blur-sm px-3 py-1.5 rounded-full`}
                >
                  {cm.icon} {cm.label}
                </span>
              </div>
            </div>
          )}

          {/* Info principal */}
          <div className="space-y-6 pt-4">
            {/* Clasificación */}
            <div className="space-y-1">
              {planta.familia && (
                <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400">
                  {planta.familia}
                </p>
              )}
              <h1 className="font-display text-5xl sm:text-6xl font-light text-humo-800 leading-tight">
                {planta.nombre}
              </h1>
              {planta.nombreCientifico && (
                <p className="font-display text-xl italic font-light text-humo-400">
                  {planta.nombreCientifico}
                </p>
              )}
            </div>

            {/* ── Resumen rápido de seguridad (visible arriba de la página) ── */}
            {tieneAlertasCriticas ? (
              <div
                className={`rounded-2xl border p-4 space-y-3 ${riesgoMeta.panelClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={riesgoMeta.badgeClass}>
                    <span>{riesgoMeta.icono}</span>
                    <span>{riesgoMeta.label}</span>
                  </span>
                  <a
                    href="#seguridad"
                    className="font-body text-xs text-humo-600 hover:text-humo-800 underline underline-offset-2"
                  >
                    Ver detalle completo ↓
                  </a>
                </div>

                {planta.evitarEn.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-body text-[10px] uppercase tracking-[0.18em] text-humo-500">
                      Cuándo no usar / precaución
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {planta.evitarEn.slice(0, 6).map((item) => {
                        const meta = GRUPOS_RIESGO_META[item.grupo];
                        return (
                          <a
                            key={item.grupo}
                            href="#seguridad"
                            className={
                              item.severidad === "prohibido"
                                ? "badge-riesgo-alto"
                                : "badge-riesgo-moderado"
                            }
                            title={item.motivo}
                          >
                            <span>{meta.icono}</span>
                            <span>
                              {item.severidad === "prohibido"
                                ? `No usar: ${meta.corto}`
                                : meta.corto}
                            </span>
                          </a>
                        );
                      })}
                      {planta.evitarEn.length > 6 && (
                        <a href="#seguridad" className="badge-pendiente">
                          +{planta.evitarEn.length - 6} más
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {planta.estadoSeguridad === "pendiente" && (
                  <p className="font-body text-[11px] text-humo-600">
                    ℹ️ Ficha con revisión clínica pendiente: ante duda, evitá su
                    consumo interno en embarazo, lactancia o con medicación.
                  </p>
                )}
              </div>
            ) : planta.estadoSeguridad === "pendiente" ? (
              <div className="rounded-2xl border border-hueso-300 bg-hueso-100/80 p-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-body text-xs text-humo-600 flex items-center gap-2">
                  <span>ℹ️</span>
                  <span>
                    Revisión clínica de seguridad pendiente · Consultar antes de
                    usar en embarazo, lactancia o niños.
                  </span>
                </p>
                <a
                  href="#seguridad"
                  className="font-body text-xs text-humo-500 hover:text-humo-700 underline underline-offset-2"
                >
                  Ver notas ↓
                </a>
              </div>
            ) : null}

            {/* Metadata geográfica */}
            {(planta.origen || planta.distribucion.length > 0) && (
              <div className="space-y-2 text-sm font-body text-humo-500">
                {planta.origen && (
                  <p>
                    <span className="text-humo-300">Origen ·</span>{" "}
                    {planta.origen}
                  </p>
                )}
                {planta.distribucion.length > 0 && (
                  <p>
                    <span className="text-humo-300">Distribución ·</span>{" "}
                    {planta.distribucion.join(", ")}
                  </p>
                )}
                {planta.habitat && (
                  <p>
                    <span className="text-humo-300">Hábitat ·</span>{" "}
                    {planta.habitat}
                  </p>
                )}
              </div>
            )}

            {/* Ciclo anual y Porte */}
            {(planta.epocaFloracion ||
              planta.epocaFructificacion ||
              planta.tipoCiclo) && (
              <div className="card-herbarium p-5 bg-hueso-100/40 border-hueso-200/80 rounded-xl space-y-4">
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-humo-400">
                  Ciclo anual y Porte
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm font-body text-humo-600">
                  {planta.tipoCiclo && (
                    <div className="flex items-center gap-3">
                      <span className="text-xl text-salvia-500">🌿</span>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-humo-400 font-medium leading-none">
                          Tipo
                        </p>
                        <p className="font-light mt-1 text-humo-700">
                          {planta.tipoCiclo}
                        </p>
                      </div>
                    </div>
                  )}
                  {planta.epocaFloracion && (
                    <div className="flex items-center gap-3">
                      <span className="text-xl text-petal-500">🌸</span>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-humo-400 font-medium leading-none">
                          Floración
                        </p>
                        <p className="font-light mt-1 text-humo-700">
                          {planta.epocaFloracion}
                        </p>
                      </div>
                    </div>
                  )}
                  {planta.epocaFructificacion && (
                    <div className="flex items-center gap-3">
                      <span className="text-xl text-humo-400">🍂</span>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-humo-400 font-medium leading-none">
                          Fructificación
                        </p>
                        <p className="font-light mt-1 text-humo-700">
                          {planta.epocaFructificacion}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Acciones */}
            <div>
              <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-3">
                Acciones terapéuticas
              </p>
              <div className="flex flex-wrap gap-2">
                {planta.acciones.map((a) => (
                  <Link key={a} href={`/acciones/${encodeURIComponent(a)}`}>
                    <span className="badge-accion">{a}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Sistemas */}
            {planta.sistemas.length > 0 && (
              <div>
                <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-3">
                  Sistemas corporales
                </p>
                <div className="flex flex-wrap gap-2">
                  {planta.sistemas.map((s) => (
                    <span key={s} className="badge-sistema">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Acento de ciclo */}
            <div
              className={`h-1 w-24 rounded-full ${cm.accentBg} opacity-60`}
            />
          </div>
        </div>
      </section>

      <hr className="divider-organic" />

      {/* ── Descripción ──────────────────────────────────────────── */}
      {planta.descripcionHtml && (
        <section className="bloom-2 max-w-2xl">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-6">
            Descripción
          </p>
          <div
            className="prose-botanico"
            dangerouslySetInnerHTML={{ __html: planta.descripcionHtml }}
          />
        </section>
      )}

      {/* ── Galería de láminas y ejemplares referenciados ────────── */}
      {planta.imagenes && planta.imagenes.length > 0 && (
        <section className="bloom-3">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-6">
            Láminas y ejemplares referenciados ({planta.imagenes.length})
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            {planta.imagenes.map((img, idx) => {
              const gallerySrc = img.startsWith("/") ? `${basePath}${img}` : img;
              const label = img
                .replace(/^\/imagenes\//, "")
                .replace(/\.(webp|png|jpg|jpeg)$/i, "")
                .replace(/-/g, " ");
              return (
                <div
                  key={img}
                  className="card-herbarium overflow-hidden rounded-2xl space-y-3 p-3"
                >
                  <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-hueso-200/40">
                    <Image
                      src={gallerySrc}
                      alt={`${planta.nombre} — ejemplar ${idx + 1}`}
                      fill
                      className="object-cover transition-transform duration-700 hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <p className="font-body text-xs tracking-wider uppercase text-humo-500 text-center px-2">
                    Lámina {idx + 1} · {label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Acciones terapéuticas detalladas ─────────────────────── */}
      {planta.accionesTerapeuticas.length > 0 && (
        <section className="bloom-3">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-6">
            Detalle terapéutico
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {planta.accionesTerapeuticas.map((at, i) => (
              <div
                key={at.accion}
                className={`card-herbarium p-5 space-y-4 bloom-${Math.min(i + 1, 6)}`}
              >
                <h3 className="font-display text-xl font-light text-humo-800">
                  {at.accion}
                </h3>

                {at.sistemas.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {at.sistemas.map((s) => (
                      <span key={s} className="badge-sistema">
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {at.afecciones.length > 0 && (
                  <ul className="space-y-1">
                    {at.afecciones.map((af) => (
                      <li key={af}>
                        <Link
                          href={`/afecciones/${encodeURIComponent(af)}`}
                          className="font-body text-sm text-humo-500
                                     hover:text-salvia-600 transition-colors duration-300
                                     flex items-center gap-2 group"
                        >
                          <span
                            className="w-1 h-1 rounded-full bg-salvia-300
                                       group-hover:bg-salvia-500 transition-colors"
                          />
                          {af}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Info botánica ─────────────────────────────────────────── */}
      {(planta.principiosActivos.length > 0 ||
        planta.usosEtnobotanicos.length > 0 ||
        planta.polinizadores.length > 0) && (
        <section className="bloom-4">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-6">
            Botánica y etnobotánica
          </p>
          <div className="grid sm:grid-cols-3 gap-5">
            {planta.principiosActivos.length > 0 && (
              <div className="card-herbarium p-5 space-y-3">
                <h3 className="font-display text-base italic text-humo-600">
                  Principios activos
                </h3>
                <ul className="space-y-1">
                  {planta.principiosActivos.map((p) => (
                    <li
                      key={p}
                      className="font-body text-sm text-humo-500 flex items-center gap-2"
                    >
                      <span className="text-salvia-300 text-xs">·</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {planta.usosEtnobotanicos.length > 0 && (
              <div className="card-herbarium p-5 space-y-3">
                <h3 className="font-display text-base italic text-humo-600">
                  Etnobotánica
                </h3>
                <ul className="space-y-1">
                  {planta.usosEtnobotanicos.map((u) => (
                    <li
                      key={u}
                      className="font-body text-sm text-humo-500 flex items-start gap-2"
                    >
                      <span className="text-petal-300 text-xs mt-1">·</span>
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {planta.polinizadores.length > 0 && (
              <div className="card-herbarium p-5 space-y-3">
                <h3 className="font-display text-base italic text-humo-600">
                  Polinizadores
                </h3>
                <ul className="space-y-1">
                  {planta.polinizadores.map((p) => (
                    <li
                      key={p}
                      className="font-body text-sm text-humo-500 flex items-center gap-2"
                    >
                      <span className="text-lavanda-300 text-xs">·</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Seguridad: Cuándo NO usar, interacciones y precauciones ── */}
      <section id="seguridad" className="bloom-5 scroll-mt-24">
        <div
          className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${riesgoMeta.panelClass}`}
        >
          {/* Cabecera del bloque */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{riesgoMeta.icono}</span>
              <div>
                <h2 className="font-display text-2xl font-light text-humo-800">
                  Cuándo no usar y precauciones
                </h2>
                <p className="font-body text-xs text-humo-500">
                  Consultá a un profesional de la salud antes de iniciar un uso
                  medicinal
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={riesgoMeta.badgeClass}>{riesgoMeta.corto}</span>
              {planta.estadoSeguridad === "pendiente" && (
                <span className="badge-pendiente">ℹ️ Revisión pendiente</span>
              )}
            </div>
          </div>

          {/* Alerta de toxicidad */}
          {planta.toxicidad && (
            <div className="bg-petal-100/90 border border-petal-300 rounded-xl px-4 py-3.5 space-y-1">
              <p className="font-body text-[11px] font-medium uppercase tracking-[0.18em] text-petal-700">
                Toxicidad relevante
              </p>
              <p className="font-body text-sm text-petal-800 font-medium leading-relaxed">
                {planta.toxicidad}
              </p>
            </div>
          )}

          {/* Situaciones estructuradas: Cuándo NO usar */}
          {planta.evitarEn.length > 0 && (
            <div className="space-y-3">
              <p className="font-body text-xs tracking-[0.18em] uppercase text-humo-600">
                Situaciones donde evitar o extremar precaución
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {planta.evitarEn.map((item) => {
                  const meta = GRUPOS_RIESGO_META[item.grupo];
                  const esProhibido = item.severidad === "prohibido";
                  return (
                    <div
                      key={item.grupo}
                      className={`rounded-xl border p-4 space-y-1.5 ${
                        esProhibido
                          ? "bg-hueso-50 border-petal-300"
                          : "bg-hueso-50 border-ambar-300"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-body text-sm font-medium text-humo-800 flex items-center gap-1.5">
                          <span>{meta.icono}</span>
                          <span>{meta.label}</span>
                        </span>
                        <span
                          className={
                            esProhibido
                              ? "badge-riesgo-alto"
                              : "badge-riesgo-moderado"
                          }
                        >
                          {esProhibido ? "No usar" : "Precaución"}
                        </span>
                      </div>

                      {item.motivo && (
                        <p className="font-body text-xs text-humo-600 leading-relaxed">
                          {item.motivo}
                        </p>
                      )}

                      {item.via && (
                        <p className="font-body text-[11px] text-humo-400">
                          Aplica a: {VIA_LABELS[item.via]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interacciones medicamentosas */}
          {planta.interacciones.length > 0 && (
            <div className="rounded-xl bg-hueso-50/90 border border-ambar-200 p-4 space-y-2.5">
              <p className="font-body text-xs tracking-[0.18em] uppercase text-ambar-800 flex items-center gap-1.5 font-medium">
                <span>💊</span>
                <span>Posibles interacciones medicamentosas</span>
              </p>
              <ul className="space-y-1">
                {planta.interacciones.map((inter) => (
                  <li
                    key={inter}
                    className="font-body text-sm text-humo-700 flex items-start gap-2"
                  >
                    <span className="text-ambar-500 mt-0.5">·</span>
                    <span>{inter}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Precauciones generales */}
          {planta.precauciones.length > 0 && (
            <div className="space-y-2">
              <p className="font-body text-xs tracking-[0.18em] uppercase text-humo-500">
                Precauciones de uso
              </p>
              <ul className="space-y-1.5">
                {planta.precauciones.map((p) => (
                  <li
                    key={p}
                    className="font-body text-sm text-humo-700 flex items-start gap-2"
                  >
                    <span className="text-humo-400 mt-0.5">·</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Contraindicaciones textuales registradas */}
          {planta.contraindicaciones.length > 0 && (
            <div className="space-y-2">
              <p className="font-body text-xs tracking-[0.18em] uppercase text-humo-500">
                Contraindicaciones registradas
              </p>
              <div className="flex flex-wrap gap-2">
                {planta.contraindicaciones.map((c) => (
                  <span key={c} className="badge-marchitez">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Estado explícito para especies sin contraindicaciones mayores o pendientes */}
          {planta.estadoSeguridad === "pendiente" && (
            <div className="rounded-xl bg-hueso-50/90 border border-hueso-300 px-4 py-3 text-xs font-body text-humo-600 leading-relaxed">
              <strong>Revisión clínica pendiente:</strong> esta especie cuenta
              con escasa documentación toxicológica formal en humanos. La
              ausencia de restricciones listadas <strong>no garantiza</strong>{" "}
              que sea segura durante el embarazo, la lactancia, la infancia o en
              combinación con medicamentos.
            </div>
          )}

          {planta.estadoSeguridad === "revisada" &&
            planta.evitarEn.length === 0 &&
            !planta.toxicidad && (
              <div className="rounded-xl bg-salvia-50 border border-salvia-200 px-4 py-3 text-xs font-body text-salvia-800 leading-relaxed">
                <strong>Perfil habitualmente bien tolerado:</strong> no se
                reportan contraindicaciones mayores en dosis habituales. Aun
                así, consultá a un profesional ante embarazo, lactancia,
                alergias o tratamientos médicos en curso.
              </div>
            )}

          <div className="pt-2 border-t border-humo-200/60 flex flex-wrap items-center justify-between gap-2 text-xs font-body text-humo-500">
            <span>
              ¿Buscás filtrar el herbario según una condición específica?
            </span>
            <Link
              href="/precauciones"
              className="text-salvia-700 hover:text-salvia-800 underline underline-offset-2 font-medium"
            >
              Explorar guía «Cuándo no usar» →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Fuentes ─────────────────────────────────────────────── */}
      {planta.fuentes.length > 0 && (
        <section className="bloom-6">
          <p className="font-body text-xs tracking-[0.2em] uppercase text-humo-400 mb-4">
            Fuentes
          </p>
          <ul className="space-y-2">
            {planta.fuentes.map((f: { titulo: string; tipo: string }, i) => (
              <li
                key={i}
                className="font-body text-sm text-humo-400 flex items-center gap-3"
              >
                <span className="text-salvia-300">·</span>
                {f.titulo}
                <span className="text-humo-300 text-xs">({f.tipo})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
