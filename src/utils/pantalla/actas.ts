import type { MarcadorPantalla } from "@components/pantalla/tipos";

import {
  calcularEstadoVoleibol,
  normalizarConfiguracionVoleibol,
} from "@utils/acta/voleibol";

import type {
  ConfiguracionVoleibol,
  EventoCompatibleVoleibol,
} from "@utils/acta/voleibol";

import { crearMarcadorVoleibol } from "./marcadores";

// ============================================================
// TIPOS
// ============================================================

export type ActaPantallaDB = {
  id: string;
  partido_id: string;
  edicion_id: string;
  estado: string;
  configuracion_snapshot: unknown;
};

export type EventoPantallaDB = EventoCompatibleVoleibol & {
  id: string;
  acta_id: string;
  tipo_evento: string;
  equipo_id: string | null;
  estado: string;
  orden: number;
};

// ============================================================
// CONFIGURACIÓN DE VOLEIBOL
// ============================================================

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return valor !== null && typeof valor === "object" && !Array.isArray(valor);
}

function obtenerConfiguracionVoleibol(
  snapshot: unknown,
): ConfiguracionVoleibol {
  const origen =
    esRegistro(snapshot) && esRegistro(snapshot.voleibol)
      ? snapshot.voleibol
      : {};

  const configuracion: Partial<ConfiguracionVoleibol> = {};

  const campos = [
    "setsParaGanar",
    "puntosSet",
    "diferenciaSet",
    "puntosExtraSet",
    "diferenciaExtraSet",
  ] as const;

  for (const campo of campos) {
    const valor = origen[campo];

    if (valor == null) {
      continue;
    }

    if (typeof valor !== "number") {
      throw new Error(`Configuració de voleibol no vàlida: ${campo}`);
    }

    configuracion[campo] = valor;
  }

  return normalizarConfiguracionVoleibol(configuracion);
}

// ============================================================
// MARCADOR DE FÚTBOL
// ============================================================

function crearMarcadorFutbol(
  partidoID: string,
  equipoLocalID: string,
  equipoVisitanteID: string,
  eventos: EventoPantallaDB[],
  actualizadoAt: string,
): MarcadorPantalla {
  const marcador: MarcadorPantalla = {
    partido_id: partidoID,

    tipo: "GOLES",

    local: 0,
    visitante: 0,

    amarillas_local: 0,
    amarillas_visitante: 0,

    rojas_local: 0,
    rojas_visitante: 0,

    actualizado_at: actualizadoAt,
  };

  for (const evento of eventos) {
    if (evento.estado !== "ACTIVO") {
      continue;
    }

    const local = evento.equipo_id === equipoLocalID;

    const visitante = evento.equipo_id === equipoVisitanteID;

    if (!local && !visitante) {
      continue;
    }

    switch (evento.tipo_evento) {
      case "GOL":
      case "PENALTI_MARCADO":
        if (local) {
          marcador.local += 1;
        } else {
          marcador.visitante += 1;
        }
        break;

      case "TARJETA_AMARILLA":
        if (local) {
          marcador.amarillas_local = (marcador.amarillas_local ?? 0) + 1;
        } else {
          marcador.amarillas_visitante =
            (marcador.amarillas_visitante ?? 0) + 1;
        }
        break;

      case "TARJETA_ROJA":
        if (local) {
          marcador.rojas_local = (marcador.rojas_local ?? 0) + 1;
        } else {
          marcador.rojas_visitante = (marcador.rojas_visitante ?? 0) + 1;
        }
        break;
    }
  }

  return marcador;
}

// ============================================================
// OBTENER MARCADOR DESDE EL ACTA
// ============================================================

export function obtenerMarcadorActa({
  deporte,
  acta,
  eventos,
  equipoLocalID,
  equipoVisitanteID,
  actualizadoAt,
}: {
  deporte: string | null;

  acta: ActaPantallaDB;

  eventos: EventoPantallaDB[];

  equipoLocalID: string;

  equipoVisitanteID: string;

  actualizadoAt: string;
}): MarcadorPantalla | null {
  const deporteNormalizado = (deporte ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

  if (
    !equipoLocalID ||
    !equipoVisitanteID ||
    equipoLocalID === equipoVisitanteID
  ) {
    return null;
  }

  if (deporteNormalizado === "VOLEIBOL") {
    const configuracion = obtenerConfiguracionVoleibol(
      acta.configuracion_snapshot,
    );

    const estado = calcularEstadoVoleibol(
      eventos,
      equipoLocalID,
      equipoVisitanteID,
      configuracion,
    );

    return crearMarcadorVoleibol(acta.partido_id, estado, actualizadoAt);
  }

  if (deporteNormalizado === "FUTBOL") {
    return crearMarcadorFutbol(
      acta.partido_id,
      equipoLocalID,
      equipoVisitanteID,
      eventos,
      actualizadoAt,
    );
  }

  return null;
}
