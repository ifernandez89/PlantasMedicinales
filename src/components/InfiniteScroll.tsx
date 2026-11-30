"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import type { Planta } from "@/lib/plantas";
import {
  GRUPOS_RIESGO_META,
  GRUPOS_RIESGO_PRINCIPALES,
  GRUPOS_RIESGO_SECUNDARIOS,
  GRUPOS_RIESGO_VALIDOS,
  evaluarPlantaParaGrupos,
  type GrupoRiesgo,
  type ResultadoEvaluacionFiltro,
} from "@/lib/seguridad";
import PlantaCard from "./PlantaCard";
import SearchBar from "./SearchBar";

interface Props {
  plantas: Planta[];
  itemsPerPage?: number;
}

type ModoFiltroSeguridad = "resaltar" | "ocultar";

export default function InfiniteScroll({ plantas, itemsPerPage = 15 }: Props) {
  const [displayedItems, setDisplayedItems] = useState(itemsPerPage);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [gruposActivos, setGruposActivos] = useState<GrupoRiesgo[]>([]);
  const [modoFiltro, setModoFiltro] = useState<ModoFiltroSeguridad>("resaltar");
  const [mostrarMasGrupos, setMostrarMasGrupos] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Leer ?evitar=embarazo,lactancia desde la URL sin romper static export
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const evitarParam = params.get("evitar");
    if (evitarParam) {
      const validos = evitarParam
        .split(",")
        .map((s) => s.trim())
        .filter((s): s is GrupoRiesgo => GRUPOS_RIESGO_VALIDOS.has(s));
      if (validos.length > 0) {
        setGruposActivos(validos);
        if (
          validos.some((g) =>
            GRUPOS_RIESGO_SECUNDARIOS.some((sec) => sec.id === g)
          )
        ) {
          setMostrarMasGrupos(true);
        }
      }
    }
  }, []);

  // Conteo de plantas afectadas por cada grupo de riesgo (para badges en los botones)
  const conteosPorGrupo = useMemo(() => {
    const map = {} as Record<GrupoRiesgo, number>;
    for (const p of plantas) {
      const gruposPlanta = new Set<GrupoRiesgo>(p.evitarEn.map((r) => r.grupo));
      if (p.interacciones.length > 0) gruposPlanta.add("medicacion");
      gruposPlanta.forEach((g) => {
        map[g] = (map[g] || 0) + 1;
      });
    }
    return map;
  }, [plantas]);

  const toggleGrupo = (grupo: GrupoRiesgo) => {
    setGruposActivos((prev) =>
      prev.includes(grupo) ? prev.filter((g) => g !== grupo) : [...prev, grupo]
    );
  };

  // Paso 1: filtrar por texto de búsqueda
  const plantasPorTexto = useMemo(() => {
    if (!searchQuery.trim()) return plantas;

    const q = searchQuery.toLowerCase();
    return plantas.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        p.nombreCientifico?.toLowerCase().includes(q) ||
        p.otrosNombres.some((n) => n.toLowerCase().includes(q)) ||
        p.acciones.some((a) => a.toLowerCase().includes(q)) ||
        p.afecciones.some((a) => a.toLowerCase().includes(q)) ||
        p.sistemas.some((s) => s.toLowerCase().includes(q)) ||
        p.contraindicaciones.some((c) => c.toLowerCase().includes(q)) ||
        p.interacciones.some((i) => i.toLowerCase().includes(q))
    );
  }, [plantas, searchQuery]);

  // Paso 2: evaluar cada planta según los grupos seleccionados
  const {
    plantasEvaluadas,
    ocultadasPorRestriccion,
    resumenFiltro,
  } = useMemo(() => {
    const evaluadas: {
      planta: Planta;
      evaluacion?: ResultadoEvaluacionFiltro;
    }[] = [];
    const ocultadas: {
      planta: Planta;
      evaluacion: ResultadoEvaluacionFiltro;
    }[] = [];

    const resumen = {
      prohibido: 0,
      precaucion: 0,
      pendiente: 0,
      ok: 0,
    };

    if (gruposActivos.length === 0) {
      return {
        plantasEvaluadas: plantasPorTexto.map((planta) => ({
          planta,
          evaluacion: undefined as ResultadoEvaluacionFiltro | undefined,
        })),
        ocultadasPorRestriccion: ocultadas,
        resumenFiltro: resumen,
      };
    }

    for (const planta of plantasPorTexto) {
      const evaluacion = evaluarPlantaParaGrupos(planta, gruposActivos);
      resumen[evaluacion.estado]++;

      if (
        modoFiltro === "ocultar" &&
        (evaluacion.estado === "prohibido" ||
          evaluacion.estado === "precaucion")
      ) {
        ocultadas.push({ planta, evaluacion });
      } else {
        evaluadas.push({ planta, evaluacion });
      }
    }

    return {
      plantasEvaluadas: evaluadas,
      ocultadasPorRestriccion: ocultadas,
      resumenFiltro: resumen,
    };
  }, [plantasPorTexto, gruposActivos, modoFiltro]);

  const visibleItems = plantasEvaluadas.slice(0, displayedItems);
  const hasMore = displayedItems < plantasEvaluadas.length;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && displayedItems < plantasEvaluadas.length) {
          setIsLoading(true);

          setTimeout(() => {
            setDisplayedItems((prev) =>
              Math.min(prev + itemsPerPage, plantasEvaluadas.length)
            );
            setIsLoading(false);
          }, 250);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "200px",
      }
    );

    const currentLoader = loaderRef.current;
    if (currentLoader) {
      observer.observe(currentLoader);
    }

    return () => {
      if (currentLoader) {
        observer.unobserve(currentLoader);
      }
    };
  }, [displayedItems, plantasEvaluadas.length, itemsPerPage]);

  // Reset paginación cuando cambie búsqueda o restricciones
  useEffect(() => {
    setDisplayedItems(itemsPerPage);
  }, [searchQuery, gruposActivos, modoFiltro, itemsPerPage]);

  const gruposActivosTexto = gruposActivos
    .map((g) => GRUPOS_RIESGO_META[g].corto)
    .join(", ");

  return (
    <div className="space-y-8">
      {/* Buscador integrado */}
      <div className="bloom-2 pb-2">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      {/* ── Panel de filtro de seguridad / situaciones ── */}
      <section
        aria-label="Filtrar por situación o restricciones de uso"
        className="card-herbarium bg-hueso-100/80 border-hueso-200 p-5 sm:p-6 space-y-4 bloom-2"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-body text-[11px] tracking-[0.2em] uppercase text-humo-500 flex items-center gap-2">
              <span>🛡️</span>
              <span>Cuándo NO usar · Filtrar por situación</span>
            </p>
            <p className="font-body text-xs text-humo-400 mt-0.5">
              Marcá una o más situaciones para resaltar advertencias u ocultar
              plantas no recomendadas.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {gruposActivos.length > 0 && (
              <button
                type="button"
                onClick={() => setGruposActivos([])}
                className="font-body text-xs text-petal-700 hover:text-petal-800
                           bg-petal-50 hover:bg-petal-100 border border-petal-200
                           px-3 py-1.5 rounded-full transition-colors"
              >
                Limpiar ({gruposActivos.length})
              </button>
            )}
            <Link
              href="/precauciones"
              className="font-body text-xs text-salvia-600 hover:text-salvia-700
                         underline underline-offset-4 transition-colors"
            >
              Ver guía completa →
            </Link>
          </div>
        </div>

        {/* Pills principales */}
        <div className="flex flex-wrap gap-2">
          {GRUPOS_RIESGO_PRINCIPALES.map((grupo) => {
            const activo = gruposActivos.includes(grupo.id);
            const count = conteosPorGrupo[grupo.id] || 0;
            return (
              <button
                key={grupo.id}
                type="button"
                onClick={() => toggleGrupo(grupo.id)}
                aria-pressed={activo}
                title={grupo.descripcion}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            font-body text-xs transition-all duration-200 border
                            ${
                              activo
                                ? "bg-petal-600 text-hueso-50 border-petal-700 shadow-sm font-medium"
                                : "bg-hueso-50 text-humo-700 border-hueso-300 hover:border-petal-300 hover:bg-petal-50/50"
                            }`}
              >
                <span>{grupo.icono}</span>
                <span>{grupo.corto}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    activo
                      ? "bg-petal-700/80 text-hueso-100"
                      : "bg-hueso-200 text-humo-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMostrarMasGrupos((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full
                       font-body text-xs text-humo-500 hover:text-humo-700
                       bg-hueso-200/60 hover:bg-hueso-200 border border-hueso-300/80
                       transition-colors"
          >
            {mostrarMasGrupos
              ? "Menos situaciones"
              : `+ Más situaciones (${GRUPOS_RIESGO_SECUNDARIOS.length})`}
          </button>
        </div>

        {/* Pills secundarios desplegables */}
        {mostrarMasGrupos && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-hueso-200/80">
            {GRUPOS_RIESGO_SECUNDARIOS.map((grupo) => {
              const activo = gruposActivos.includes(grupo.id);
              const count = conteosPorGrupo[grupo.id] || 0;
              return (
                <button
                  key={grupo.id}
                  type="button"
                  onClick={() => toggleGrupo(grupo.id)}
                  aria-pressed={activo}
                  title={grupo.descripcion}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
                              font-body text-xs transition-all duration-200 border
                              ${
                                activo
                                  ? "bg-petal-600 text-hueso-50 border-petal-700 shadow-sm font-medium"
                                  : "bg-hueso-50 text-humo-700 border-hueso-300 hover:border-petal-300 hover:bg-petal-50/50"
                              }`}
                >
                  <span>{grupo.icono}</span>
                  <span>{grupo.corto}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      activo
                        ? "bg-petal-700/80 text-hueso-100"
                        : "bg-hueso-200 text-humo-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Controles de modo y resumen cuando hay al menos un grupo activo */}
        {gruposActivos.length > 0 && (
          <div className="pt-3 border-t border-hueso-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-body">
              <span className="text-humo-500 font-medium">
                {gruposActivosTexto}:
              </span>
              {resumenFiltro.prohibido > 0 && (
                <span className="badge-riesgo-alto">
                  🚫 {resumenFiltro.prohibido} no recomendadas
                </span>
              )}
              {resumenFiltro.precaucion > 0 && (
                <span className="badge-riesgo-moderado">
                  ⚠️ {resumenFiltro.precaucion} con precaución
                </span>
              )}
              {resumenFiltro.pendiente > 0 && (
                <span className="badge-pendiente">
                  ℹ️ {resumenFiltro.pendiente} sin revisión clínica
                </span>
              )}
              {resumenFiltro.ok > 0 && (
                <span className="badge-riesgo-bajo">
                  🌿 {resumenFiltro.ok} sin restricción registrada
                </span>
              )}
            </div>

            {/* Selector de modo: Resaltar vs Ocultar */}
            <div
              className="inline-flex rounded-full bg-hueso-200/80 p-0.5 self-start md:self-auto"
              role="group"
              aria-label="Modo de visualización de advertencias"
            >
              <button
                type="button"
                onClick={() => setModoFiltro("resaltar")}
                className={`px-3 py-1 rounded-full font-body text-xs transition-all ${
                  modoFiltro === "resaltar"
                    ? "bg-hueso-50 text-humo-800 shadow-sm font-medium"
                    : "text-humo-500 hover:text-humo-700"
                }`}
              >
                Resaltar advertencias
              </button>
              <button
                type="button"
                onClick={() => setModoFiltro("ocultar")}
                className={`px-3 py-1 rounded-full font-body text-xs transition-all ${
                  modoFiltro === "ocultar"
                    ? "bg-hueso-50 text-humo-800 shadow-sm font-medium"
                    : "text-humo-500 hover:text-humo-700"
                }`}
              >
                Ocultar no recomendadas
              </button>
            </div>
          </div>
        )}

        {gruposActivos.length > 0 && (
          <p className="font-body text-[11px] text-humo-400 leading-relaxed">
            Información orientativa basada en fitoterapia tradicional y
            monografías de referencia. No reemplaza evaluación médica ni
            farmacéutica. Las especies marcadas como «sin revisión clínica» no
            deben asumirse seguras.
          </p>
        )}
      </section>

      {/* ── Aviso de seguridad si el modo Ocultar escondió coincidencias de búsqueda ── */}
      {modoFiltro === "ocultar" &&
        searchQuery.trim() &&
        ocultadasPorRestriccion.length > 0 && (
          <div className="rounded-2xl border border-petal-300 bg-petal-50 p-4 sm:p-5 space-y-2.5">
            <p className="font-body text-sm font-medium text-petal-800 flex items-center gap-2">
              <span>🚫</span>
              <span>
                {ocultadasPorRestriccion.length}{" "}
                {ocultadasPorRestriccion.length === 1
                  ? "planta coincide"
                  : "plantas coinciden"}{" "}
                con «{searchQuery}», pero{" "}
                {ocultadasPorRestriccion.length === 1
                  ? "fue ocultada"
                  : "fueron ocultadas"}{" "}
                por tus restricciones ({gruposActivosTexto}):
              </span>
            </p>
            <ul className="space-y-1.5">
              {ocultadasPorRestriccion.slice(0, 5).map(({ planta, evaluacion }) => (
                <li
                  key={planta.slug}
                  className="font-body text-xs text-petal-700 flex flex-wrap items-baseline gap-x-2 gap-y-1"
                >
                  <Link
                    href={`/plantas/${planta.slug}#seguridad`}
                    className="font-medium underline underline-offset-2 hover:text-petal-800"
                  >
                    {planta.nombre}
                  </Link>
                  <span>—</span>
                  <span>
                    {evaluacion.coincidencias
                      .map((c) =>
                        c.motivo
                          ? `${GRUPOS_RIESGO_META[c.grupo].corto}: ${c.motivo}`
                          : GRUPOS_RIESGO_META[c.grupo].corto
                      )
                      .join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
            {ocultadasPorRestriccion.length > 5 && (
              <button
                type="button"
                onClick={() => setModoFiltro("resaltar")}
                className="font-body text-xs text-petal-700 underline underline-offset-2 hover:text-petal-800"
              >
                Ver las {ocultadasPorRestriccion.length} plantas con sus
                advertencias →
              </button>
            )}
          </div>
        )}

      {/* Grid de plantas */}
      {visibleItems.length > 0 ? (
        <>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
            {visibleItems.map(({ planta, evaluacion }, i) => (
              <PlantaCard
                key={planta.slug}
                planta={planta}
                priority={i < 6}
                index={i}
                evaluacion={evaluacion}
              />
            ))}
          </div>

          {/* Loader / Trigger */}
          {hasMore && (
            <div ref={loaderRef} className="flex justify-center py-8">
              {isLoading ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-salvia-200 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-transparent border-t-salvia-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-2xl">
                      🌱
                    </div>
                  </div>
                  <p className="font-body text-sm text-humo-400">
                    Cargando más plantas...
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="font-body text-sm text-humo-400">
                    Hacé scroll para cargar más
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Mensaje cuando se llegó al final */}
          {!hasMore && plantasEvaluadas.length > itemsPerPage && (
            <div className="text-center py-8 border-t border-hueso-200">
              <span className="text-3xl mb-2 inline-block">🌸</span>
              <p className="font-display text-lg text-humo-500">
                Has visto todas las plantas
              </p>
              <p className="font-body text-sm text-humo-400 mt-1">
                {plantasEvaluadas.length} especies
                {searchQuery && ` encontradas para "${searchQuery}"`}
              </p>
            </div>
          )}

          {/* Contador */}
          {plantasEvaluadas.length > 0 && (
            <div className="text-center font-body text-xs text-humo-400">
              Mostrando {Math.min(displayedItems, plantasEvaluadas.length)} de{" "}
              {plantasEvaluadas.length}
              {ocultadasPorRestriccion.length > 0 &&
                ` (${ocultadasPorRestriccion.length} ocultadas por restricciones)`}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bloom-3 space-y-3">
          <span className="text-6xl mb-2 inline-block opacity-30">🍂</span>
          <p className="font-display text-2xl text-humo-500">
            No encontramos plantas disponibles con estos filtros
          </p>
          <p className="font-body text-sm text-humo-400 max-w-md mx-auto">
            {ocultadasPorRestriccion.length > 0
              ? `Hay ${ocultadasPorRestriccion.length} especie(s) que coinciden con tu búsqueda pero están marcadas con restricción para ${gruposActivosTexto}.`
              : "Intentá buscar por nombre, acción, afección o ajustá los filtros de situación."}
          </p>
          {ocultadasPorRestriccion.length > 0 && (
            <button
              type="button"
              onClick={() => setModoFiltro("resaltar")}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full
                         bg-petal-100 text-petal-800 border border-petal-300
                         font-body text-xs font-medium hover:bg-petal-200 transition-colors"
            >
              Mostrar con advertencias
            </button>
          )}
        </div>
      )}
    </div>
  );
}
