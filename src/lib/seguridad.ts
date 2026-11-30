// ─── Modelo compartido de seguridad y contraindicaciones ─────────────────────
// Sin dependencias de Node.js: seguro para Server Components y Client Components.

export type NivelRiesgo = "bajo" | "moderado" | "alto";

export type EstadoSeguridad = "revisada" | "pendiente";

export type SeveridadRestriccion = "prohibido" | "precaucion";

export type ViaRestriccion = "interna" | "topica" | "todas";

export type GrupoRiesgo =
  | "embarazo"
  | "lactancia"
  | "ninos"
  | "medicacion"
  | "hipertension"
  | "hepatico"
  | "renal"
  | "alergia"
  | "uso-interno"
  | "hipotension"
  | "digestivo"
  | "neurologico"
  | "autoinmune"
  | "tiroides";

export interface RestriccionUso {
  grupo: GrupoRiesgo;
  severidad: SeveridadRestriccion;
  motivo?: string;
  via?: ViaRestriccion;
}

export interface PlantaSeguridad {
  acciones: string[];
  accionesTerapeuticas: { accion: string }[];
  precauciones: string[];
  contraindicaciones: string[];
  toxicidad: string | null;
  nivelRiesgo: NivelRiesgo;
  estadoSeguridad: EstadoSeguridad;
  evitarEn: RestriccionUso[];
  interacciones: string[];
}

export interface GrupoRiesgoMeta {
  id: GrupoRiesgo;
  label: string;
  corto: string;
  icono: string;
  descripcion: string;
  principal: boolean;
}

export const GRUPOS_RIESGO_LISTA: GrupoRiesgoMeta[] = [
  {
    id: "embarazo",
    label: "Embarazo",
    corto: "Embarazo",
    icono: "🤰",
    descripcion: "Plantas abortivas, uterotónicas, emenagogas o sin datos clínicos suficientes durante la gestación.",
    principal: true,
  },
  {
    id: "lactancia",
    label: "Lactancia",
    corto: "Lactancia",
    icono: "🤱",
    descripcion: "Compuestos que pueden pasar a la leche materna, reducir su producción o carecen de estudios de seguridad.",
    principal: true,
  },
  {
    id: "ninos",
    label: "Niños pequeños",
    corto: "Niños",
    icono: "👶",
    descripcion: "Aceites esenciales concentrados, alcaloides o principios activos no aptos en población pediátrica.",
    principal: true,
  },
  {
    id: "medicacion",
    label: "Toma medicación",
    corto: "Medicación",
    icono: "💊",
    descripcion: "Posibles interacciones con anticoagulantes, antidepresivos, sedantes, hipoglucemiantes, anticonceptivos u otros fármacos.",
    principal: true,
  },
  {
    id: "hipertension",
    label: "Hipertensión o corazón",
    corto: "Hipertensión",
    icono: "❤️‍🩹",
    descripcion: "Pueden elevar la presión arterial, provocar arritmias o interferir con cuadros cardíacos.",
    principal: true,
  },
  {
    id: "hepatico",
    label: "Hígado o vesícula",
    corto: "Hígado / Vesícula",
    icono: "🫁",
    descripcion: "Riesgo hepatotóxico o contraindicación en cálculos y obstrucción de vías biliares.",
    principal: true,
  },
  {
    id: "renal",
    label: "Problemas renales",
    corto: "Riñones",
    icono: "💧",
    descripcion: "Contraindicadas en insuficiencia renal, restricción hídrica o tendencia a cálculos de oxalato.",
    principal: true,
  },
  {
    id: "alergia",
    label: "Alergias conocidas",
    corto: "Alergias",
    icono: "🌼",
    descripcion: "Sensibilidad a familias botánicas (Asteraceae, Lamiaceae, Anacardiaceae) o alergia a salicilatos/aspirina.",
    principal: true,
  },
  {
    id: "uso-interno",
    label: "Solo uso externo",
    corto: "No ingerir",
    icono: "🚫",
    descripcion: "Especies o preparados tóxicos por vía oral: únicamente aptos para uso tópico puntual.",
    principal: false,
  },
  {
    id: "hipotension",
    label: "Presión baja",
    corto: "Hipotensión",
    icono: "📉",
    descripcion: "Efecto hipotensor que puede acentuar mareos o caídas de presión arterial.",
    principal: false,
  },
  {
    id: "digestivo",
    label: "Estómago o intestino",
    corto: "Digestivo",
    icono: "🫃",
    descripcion: "Úlcera péptica, gastritis aguda, reflujo severo, obstrucción o inflamación intestinal y estreñimiento severo.",
    principal: false,
  },
  {
    id: "neurologico",
    label: "Epilepsia o neurológico",
    corto: "Neurológico",
    icono: "🧠",
    descripcion: "Principios neurotóxicos, convulsivantes o psicoactivos (p. ej. tuyona, THC).",
    principal: false,
  },
  {
    id: "autoinmune",
    label: "Autoinmune o trasplantes",
    corto: "Autoinmune",
    icono: "🛡️",
    descripcion: "Plantas inmunoestimulantes que pueden interferir con enfermedades autoinmunes o tratamientos inmunosupresores.",
    principal: false,
  },
  {
    id: "tiroides",
    label: "Tiroides",
    corto: "Tiroides",
    icono: "🦋",
    descripcion: "Pueden modular la función tiroidea o interferir en cuadros de hipo o hipertiroidismo.",
    principal: false,
  },
];

export const GRUPOS_RIESGO_META: Record<GrupoRiesgo, GrupoRiesgoMeta> =
  GRUPOS_RIESGO_LISTA.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<GrupoRiesgo, GrupoRiesgoMeta>
  );

export const GRUPOS_RIESGO_VALIDOS = new Set<string>(
  GRUPOS_RIESGO_LISTA.map((g) => g.id)
);

export const GRUPOS_RIESGO_PRINCIPALES = GRUPOS_RIESGO_LISTA.filter(
  (g) => g.principal
);

export const GRUPOS_RIESGO_SECUNDARIOS = GRUPOS_RIESGO_LISTA.filter(
  (g) => !g.principal
);

export const VIA_LABELS: Record<ViaRestriccion, string> = {
  interna: "Vía interna",
  topica: "Uso tópico",
  todas: "Cualquier vía",
};

export const NIVEL_RIESGO_META: Record<
  NivelRiesgo,
  {
    label: string;
    corto: string;
    icono: string;
    badgeClass: string;
    panelClass: string;
    borderClass: string;
  }
> = {
  alto: {
    label: "Riesgo alto · Uso restringido",
    corto: "Riesgo alto",
    icono: "🚫",
    badgeClass: "badge-riesgo-alto",
    panelClass: "bg-petal-50/90 border-petal-300",
    borderClass: "border-petal-300",
  },
  moderado: {
    label: "Precaución moderada",
    corto: "Precaución",
    icono: "⚠️",
    badgeClass: "badge-riesgo-moderado",
    panelClass: "bg-ambar-50/90 border-ambar-300",
    borderClass: "border-ambar-300",
  },
  bajo: {
    label: "Perfil de riesgo bajo",
    corto: "Riesgo bajo",
    icono: "🌿",
    badgeClass: "badge-riesgo-bajo",
    panelClass: "bg-hueso-100/80 border-hueso-300",
    borderClass: "border-hueso-300",
  },
};

/**
 * Determina el ciclo visual de la planta (fuente única de verdad para cards y detalle).
 * Corrige el umbral anterior (`contraindicaciones.length > 2`) para que cualquier planta
 * con toxicidad, riesgo alto o restricción estricta ("prohibido") muestre el estado de Precaución.
 */
export function getCicloVital(
  planta: PlantaSeguridad
): "brote" | "floracion" | "marchitez" {
  const tieneProhibicion = planta.evitarEn.some(
    (r) => r.severidad === "prohibido"
  );
  if (planta.nivelRiesgo === "alto" || Boolean(planta.toxicidad) || tieneProhibicion) {
    return "marchitez";
  }
  if (planta.accionesTerapeuticas.length >= 4 || planta.acciones.length >= 4) {
    return "floracion";
  }
  return "brote";
}

export type EstadoEvaluacionFiltro =
  | "prohibido"
  | "precaucion"
  | "pendiente"
  | "ok";

export interface ResultadoEvaluacionFiltro {
  estado: EstadoEvaluacionFiltro;
  coincidencias: RestriccionUso[];
  tieneInteracciones: boolean;
}

/**
 * Evalúa si una planta tiene restricciones para los grupos de riesgo seleccionados por el usuario.
 */
export function evaluarPlantaParaGrupos(
  planta: PlantaSeguridad,
  grupos: GrupoRiesgo[]
): ResultadoEvaluacionFiltro {
  if (grupos.length === 0) {
    return { estado: "ok", coincidencias: [], tieneInteracciones: false };
  }

  const seleccion = new Set<GrupoRiesgo>(grupos);
  const coincidencias = planta.evitarEn.filter((r) => seleccion.has(r.grupo));

  // Si el usuario marcó "medicacion" y la planta declara interacciones aunque no repita el grupo
  const tieneInteracciones =
    seleccion.has("medicacion") && planta.interacciones.length > 0;

  if (tieneInteracciones && !coincidencias.some((c) => c.grupo === "medicacion")) {
    coincidencias.push({
      grupo: "medicacion",
      severidad: "precaucion",
      motivo: planta.interacciones.slice(0, 2).join("; "),
      via: "interna",
    });
  }

  if (coincidencias.some((c) => c.severidad === "prohibido")) {
    return { estado: "prohibido", coincidencias, tieneInteracciones };
  }

  if (coincidencias.length > 0) {
    return { estado: "precaucion", coincidencias, tieneInteracciones };
  }

  if (planta.estadoSeguridad === "pendiente") {
    return { estado: "pendiente", coincidencias: [], tieneInteracciones: false };
  }

  return { estado: "ok", coincidencias: [], tieneInteracciones: false };
}

/**
 * Ordena restricciones priorizando primero las estrictas ("prohibido") y grupos críticos.
 */
export function ordenarRestricciones(
  restricciones: RestriccionUso[]
): RestriccionUso[] {
  const prioridadGrupo: Record<GrupoRiesgo, number> = {
    "uso-interno": 0,
    embarazo: 1,
    lactancia: 2,
    ninos: 3,
    medicacion: 4,
    hipertension: 5,
    hepatico: 6,
    renal: 7,
    neurologico: 8,
    autoinmune: 9,
    digestivo: 10,
    hipotension: 11,
    tiroides: 12,
    alergia: 13,
  };

  return [...restricciones].sort((a, b) => {
    if (a.severidad !== b.severidad) {
      return a.severidad === "prohibido" ? -1 : 1;
    }
    return (prioridadGrupo[a.grupo] ?? 99) - (prioridadGrupo[b.grupo] ?? 99);
  });
}

/**
 * Fallback defensivo para futuras fichas que solo carguen precauciones/contraindicaciones
 * en texto libre sin el campo estructurado `evitarEn`.
 */
export function inferirSeguridadFallback(input: {
  precauciones: string[];
  contraindicaciones: string[];
  toxicidad: string | null;
}): {
  evitarEn: RestriccionUso[];
  interacciones: string[];
  nivelRiesgo: NivelRiesgo;
  estadoSeguridad: EstadoSeguridad;
} {
  const textos = [...input.contraindicaciones, ...input.precauciones];
  const combined = textos.join(" | ").toLowerCase();

  if (textos.length === 0 && !input.toxicidad) {
    return {
      evitarEn: [],
      interacciones: [],
      nivelRiesgo: "bajo",
      estadoSeguridad: "pendiente",
    };
  }

  const evitarEn: RestriccionUso[] = [];
  const interacciones: string[] = [];

  const pushUnique = (item: RestriccionUso) => {
    if (!evitarEn.some((e) => e.grupo === item.grupo)) {
      evitarEn.push(item);
    }
  };

  if (/embaraz/.test(combined)) {
    const estricto = /estrict|prohibid|abortiv|uterot|nunca|emenagog/.test(combined);
    pushUnique({
      grupo: "embarazo",
      severidad: estricto ? "prohibido" : "precaucion",
    });
  }
  if (/lactanc/.test(combined)) {
    pushUnique({ grupo: "lactancia", severidad: "precaucion" });
  }
  if (/niñ|pediátr/.test(combined)) {
    pushUnique({ grupo: "ninos", severidad: "precaucion" });
  }
  if (/anticoagulant|antidepresiv|isrs|sedant|anticoncept|inmunosupres|hipoglucem|diurétic|antihipertens|interacci/.test(combined)) {
    pushUnique({ grupo: "medicacion", severidad: "precaucion" });
  }
  if (/hipertensi|arritmi|coronari|cardíac/.test(combined)) {
    pushUnique({ grupo: "hipertension", severidad: "precaucion" });
  }
  if (/hipotensi/.test(combined)) {
    pushUnique({ grupo: "hipotension", severidad: "precaucion" });
  }
  if (/hepátic|biliar|hígado/.test(combined)) {
    pushUnique({ grupo: "hepatico", severidad: "precaucion" });
  }
  if (/renal|riñón|oxalato/.test(combined)) {
    pushUnique({ grupo: "renal", severidad: "precaucion" });
  }
  if (/alergi/.test(combined)) {
    pushUnique({ grupo: "alergia", severidad: "precaucion" });
  }
  if (/uso interno.*prohibid|no ingerir|estrictamente externo/.test(combined)) {
    pushUnique({ grupo: "uso-interno", severidad: "prohibido", via: "interna" });
  }

  const tieneProhibido = evitarEn.some((e) => e.severidad === "prohibido");
  const nivelRiesgo: NivelRiesgo =
    input.toxicidad || tieneProhibido
      ? "alto"
      : evitarEn.length > 0
      ? "moderado"
      : "bajo";

  return {
    evitarEn,
    interacciones,
    nivelRiesgo,
    estadoSeguridad: "revisada",
  };
}
