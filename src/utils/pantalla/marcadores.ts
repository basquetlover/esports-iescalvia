import type {
  DatosPantalla,
  EquipoPantalla,
  PartidoPantalla,
  PistaPantalla,
  MarcadorPantalla,
  SetPantalla,
} from "@components/pantalla/tipos";

import type { EstadoVoleibol, SetVoleibol } from "@utils/acta/voleibol";

import { esPartidoEnDirecto, esPartidoFinalizado } from "./rotacion";

// ============================================================
// TIPOS
// ============================================================

export type PartidoPorPista = {
  pista: PistaPantalla | null;
  partido: PartidoPantalla;
  finalizado: boolean;
};

// ============================================================
// EQUIPOS
// ============================================================

export function obtenerNombreEquipo(
  equipo: EquipoPantalla | null,
  origen?: string | null,
): string {
  return equipo?.nombre?.trim() || origen?.trim() || "Per determinar";
}

export function obtenerInicialesEquipo(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);

  if (palabras.length === 0) {
    return "?";
  }

  if (palabras.length === 1) {
    return palabras[0].slice(0, 2).toUpperCase();
  }

  return palabras
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join("")
    .toUpperCase();
}

// ============================================================
// ESTADOS
// ============================================================

export function obtenerTextoEstadoPartido(partido: PartidoPantalla): string {
  const estado = String(partido.estado ?? "").toUpperCase();

  switch (estado) {
    case "EN_CURSO":
      return "En directe";

    case "PAUSADO":
      return "Aturat";

    case "FINALIZADO":
      return "Finalitzat";

    case "CANCELADO":
      return "Cancel·lat";

    case "APLAZADO":
      return "Ajornat";

    default:
      return "Programat";
  }
}

// ============================================================
// SET ACTUAL
// ============================================================

export function obtenerTextoPeriodo(
  marcador: MarcadorPantalla | null,
): string | null {
  if (!marcador) {
    return null;
  }

  if (marcador.nombre_periodo) {
    return marcador.nombre_periodo;
  }

  if (marcador.tipo !== "SETS" || marcador.periodo == null) {
    return null;
  }

  const setActual = marcador.sets?.find(
    (set) => set.numero === marcador.periodo,
  );

  if (setActual?.tipo === "EXTRA") {
    return "Extra set";
  }

  return `Set ${marcador.periodo}`;
}

// ============================================================
// SETS FINALIZADOS
// ============================================================

export function obtenerSetsFinalizados(
  marcador: MarcadorPantalla | null,
): SetPantalla[] {
  return [...(marcador?.sets ?? [])]
    .filter((set) => set.finalizado)
    .sort((a, b) => a.numero - b.numero);
}

// ============================================================
// ADAPTADOR DE SETS
// ============================================================

function convertirSet(set: SetVoleibol): SetPantalla {
  return {
    numero: set.numero,

    tipo: set.tipo,

    local: set.puntosLocal,

    visitante: set.puntosVisitante,

    finalizado: set.finalizado,
  };
}

// ============================================================
// ADAPTADOR DEL MOTOR DE VOLEIBOL
// ============================================================
//
// No calcula puntos ni determina ganadores.
//
// Utiliza directamente el estado generado por
// calcularEstadoVoleibol.
//
// ============================================================

export function crearMarcadorVoleibol(
  partidoID: string,
  estado: EstadoVoleibol,
  actualizadoAt: string,
): MarcadorPantalla {
  const sets = [
    ...estado.setsFinalizados,
    ...(estado.setActual ? [estado.setActual] : []),
  ];

  const setVisible =
    estado.setActual ??
    estado.setsFinalizados[estado.setsFinalizados.length - 1] ??
    null;

  return {
    partido_id: partidoID,

    tipo: "SETS",

    local: setVisible?.puntosLocal ?? 0,

    visitante: setVisible?.puntosVisitante ?? 0,

    periodo: setVisible?.numero ?? null,

    nombre_periodo: setVisible
      ? setVisible.tipo === "EXTRA"
        ? "Extra set"
        : `Set ${setVisible.numero}`
      : null,

    sets_local: estado.setsGanadosLocal,

    sets_visitante: estado.setsGanadosVisitante,

    sets: sets.map(convertirSet),

    puntos_totales_local: estado.puntosTotalesLocal,

    puntos_totales_visitante: estado.puntosTotalesVisitante,

    actualizado_at: actualizadoAt,
  };
}

// ============================================================
// FECHA DE FINALIZACIÓN
// ============================================================

function obtenerFechaFinalizacion(partido: PartidoPantalla): number | null {
  const fecha =
    partido.resultado?.confirmado_at ??
    partido.resultado?.updated_at ??
    partido.actualizado_at;

  if (!fecha) {
    return null;
  }

  const timestamp = Date.parse(fecha);

  return Number.isFinite(timestamp) ? timestamp : null;
}

// ============================================================
// MARCADORES VISIBLES
// ============================================================

export function obtenerMarcadoresVisibles(
  datos: DatosPantalla,
  mantenerResultadoFinalSegundos = 20,
  ahora = Date.now(),
): PartidoPorPista[] {
  const pistas = [...datos.pistas].sort(
    (a, b) => a.orden - b.orden || a.id.localeCompare(b.id),
  );

  const marcadores: PartidoPorPista[] = [];

  const retencionMs = Math.max(0, mantenerResultadoFinalSegundos) * 1000;

  const pistasConocidas = new Set(pistas.map((pista) => pista.id));

  for (const pista of pistas) {
    const partidos = datos.partidos.filter(
      (partido) => partido.pista_id === pista.id,
    );

    // Prioridad absoluta al partido en directo.

    const partidoDirecto = partidos
      .filter(esPartidoEnDirecto)
      .sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id))[0];

    if (partidoDirecto) {
      marcadores.push({
        pista,
        partido: partidoDirecto,
        finalizado: false,
      });

      continue;
    }

    // Mantener temporalmente el último resultado.

    const partidoFinalizado = partidos
      .filter(esPartidoFinalizado)
      .filter((partido) => {
        const fecha = obtenerFechaFinalizacion(partido);

        if (fecha === null) {
          return false;
        }

        const transcurrido = ahora - fecha;

        return transcurrido >= 0 && transcurrido < retencionMs;
      })
      .sort(
        (a, b) =>
          (obtenerFechaFinalizacion(b) ?? 0) -
          (obtenerFechaFinalizacion(a) ?? 0),
      )[0];

    if (partidoFinalizado) {
      marcadores.push({
        pista,
        partido: partidoFinalizado,
        finalizado: true,
      });
    }
  }

  // Partidos en directo sin pista conocida.
  // No duplicamos partidos de pistas ya procesadas.

  for (const partido of datos.partidos) {
    if (
      esPartidoEnDirecto(partido) &&
      !pistasConocidas.has(partido.pista_id ?? "")
    ) {
      marcadores.push({
        pista: null,
        partido,
        finalizado: false,
      });
    }
  }

  return marcadores;
}

// ============================================================
// CADUCIDAD DE RESULTADOS RETENIDOS
// ============================================================
//
// Permite programar un único timeout local.
//
// No realiza consultas a Supabase.
// No utiliza polling.
//
// ============================================================

export function obtenerProximaCaducidadMarcadores(
  datos: DatosPantalla,
  mantenerResultadoFinalSegundos = 20,
  ahora = Date.now(),
): number | null {
  const retencionMs = Math.max(0, mantenerResultadoFinalSegundos) * 1000;

  const caducidades = datos.partidos
    .filter(esPartidoFinalizado)
    .map((partido) => {
      const fecha = obtenerFechaFinalizacion(partido);

      return fecha === null ? null : fecha + retencionMs;
    })
    .filter((fecha): fecha is number => fecha !== null && fecha > ahora);

  return caducidades.length > 0 ? Math.min(...caducidades) : null;
}
