import type {
  DatosPantalla,
  PartidoPantalla,
  PistaPantalla,
} from "@components/pantalla/tipos";

import { obtenerProximosPartidos, obtenerPartidosEnDirecto } from "./rotacion";

// ============================================================
// TIPOS
// ============================================================

export type EstadoProximoPartido =
  | "CALENTAMIENTO"
  | "PREPARACION"
  | "PROGRAMADO";

export type ProximoPartidoPantalla = {
  partido: PartidoPantalla;
  estado: EstadoProximoPartido;
};

export type ProximosPartidosPista = {
  id: string;
  pista: PistaPantalla | null;
  nombre: string;
  partidoActual: PartidoPantalla | null;
  partidos: ProximoPartidoPantalla[];
};

// ============================================================
// HELPERS
// ============================================================

function obtenerFecha(fecha: string | null): number {
  if (!fecha) {
    return Number.POSITIVE_INFINITY;
  }

  const timestamp = Date.parse(fecha);

  return Number.isFinite(timestamp) ? timestamp : Number.POSITIVE_INFINITY;
}

function ordenarPartidos(a: PartidoPantalla, b: PartidoPantalla): number {
  if (a.calentamiento !== b.calentamiento) {
    return a.calentamiento ? -1 : 1;
  }

  const fechaA = obtenerFecha(a.fecha_hora);

  const fechaB = obtenerFecha(b.fecha_hora);

  if (fechaA !== fechaB) {
    return fechaA < fechaB ? -1 : 1;
  }

  return a.orden - b.orden || a.id.localeCompare(b.id);
}

// ============================================================
// FORMATEAR HORA
// ============================================================

export function formatearHoraPartido(fecha: string | null): string {
  if (!fecha) {
    return "Hora pendent";
  }

  const timestamp = Date.parse(fecha);

  if (!Number.isFinite(timestamp)) {
    return "Hora pendent";
  }

  return new Intl.DateTimeFormat("ca-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Europe/Madrid",
  }).format(timestamp);
}

// ============================================================
// ESTADO
// ============================================================

export function obtenerTextoEstadoProximo(
  estado: EstadoProximoPartido,
): string {
  switch (estado) {
    case "CALENTAMIENTO":
      return "Escalfament";

    case "PREPARACION":
      return "Preparau-vos";

    default:
      return "Programat";
  }
}

// ============================================================
// AGRUPAR PARTIDOS POR PISTA
// ============================================================

export function obtenerProximosPorPista(
  datos: DatosPantalla,
  limitePorPista = 3,
): ProximosPartidosPista[] {
  const proximos = obtenerProximosPartidos(datos).sort(ordenarPartidos);

  const directos = obtenerPartidosEnDirecto(datos);

  const pistas = [...datos.pistas].sort(
    (a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre),
  );

  const limite = Math.max(1, Math.floor(limitePorPista));

  // ==========================================================
  // CONSTRUIR GRUPO
  // ==========================================================

  function construirGrupo(pista: PistaPantalla | null): ProximosPartidosPista {
    const pistaID = pista?.id ?? null;

    const partidosPista = proximos
      .filter((partido) => partido.pista_id === pistaID)
      .slice(0, limite);

    const partidoActual =
      directos.find((partido) => partido.pista_id === pistaID) ?? null;

    let preparacionAsignada = false;

    const partidos = partidosPista.map<ProximoPartidoPantalla>((partido) => {
      let estado: EstadoProximoPartido = "PROGRAMADO";

      if (partido.calentamiento) {
        estado = "CALENTAMIENTO";
      } else if (
        pista &&
        !preparacionAsignada &&
        partido.equipo_local &&
        partido.equipo_visitante
      ) {
        estado = "PREPARACION";

        preparacionAsignada = true;
      }

      return {
        partido,
        estado,
      };
    });

    return {
      id: pistaID ?? "SIN_PISTA",

      pista,

      nombre: pista?.nombre ?? "Pista per determinar",

      partidoActual,

      partidos,
    };
  }

  const grupos = pistas.map(construirGrupo);

  // ==========================================================
  // PARTIDOS SIN PISTA ASIGNADA
  // ==========================================================

  const sinPista = construirGrupo(null);

  if (sinPista.partidos.length > 0 || sinPista.partidoActual) {
    grupos.push(sinPista);
  }

  // ==========================================================
  // MOSTRAR SOLO PISTAS RELEVANTES
  // ==========================================================

  return grupos.filter(
    (grupo) => grupo.partidos.length > 0 || grupo.partidoActual !== null,
  );
}
