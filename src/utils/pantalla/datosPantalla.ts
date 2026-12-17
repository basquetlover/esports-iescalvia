import { supabaseAdmin } from "@utils/supabase";

import type {
  FaseEliminatoria,
  RondaEliminatoria,
  PartidoEliminatoria,
  PlazaEliminatoria,
  ResultadoEliminatoria,
} from "@components/tornejos/seccions/BracketEliminatoria";

import type {
  DatosPantalla,
  EquipoPantalla,
  PistaPantalla,
  PartidoPantalla,
  BracketPantalla,
} from "@components/pantalla/tipos";

import { obtenerMarcadorActa } from "./actas";

import type { ActaPantallaDB, EventoPantallaDB } from "./actas";

// ============================================================
// TIPOS INTERNOS
// ============================================================

type FaseDB = Omit<FaseEliminatoria, "tipo"> & {
  tipo: string;
};

type PartidoDB = PartidoEliminatoria & {
  finalizado_at: string | null;
};

type GrupoDB = {
  id: string;
  fase_id: string;
  nombre: string;
};

type RespuestaConsulta<T> = {
  data: T | null;
  error: unknown;
};

// ============================================================
// CONSTANTES
// ============================================================

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ESTADOS_PUBLICOS = new Set([
  "ACTIVA",
  "FINALIZADA",
  "EN_PREPARACIO",
  "EN_PREPARACIÓN",
  "EN_PREPARACION",
]);

// ============================================================
// HELPERS
// ============================================================

function comprobarConsulta<T>(respuesta: RespuestaConsulta<T>): T | null {
  if (respuesta.error) {
    throw respuesta.error;
  }

  return respuesta.data;
}

function obtenerTimestamp(fecha: string | null | undefined): number {
  if (!fecha) {
    return 0;
  }

  const timestamp = Date.parse(fecha);

  return Number.isFinite(timestamp) ? timestamp : 0;
}

// ============================================================
// RESULTADOS
// ============================================================

function crearMapaResultados(
  resultados: ResultadoEliminatoria[],
): Map<string, ResultadoEliminatoria> {
  const mapa = new Map<string, ResultadoEliminatoria>();

  const ordenados = [...resultados].sort((a, b) => {
    const prioridad = Number(b.confirmado) - Number(a.confirmado);

    if (prioridad !== 0) {
      return prioridad;
    }

    return obtenerTimestamp(b.updated_at) - obtenerTimestamp(a.updated_at);
  });

  for (const resultado of ordenados) {
    if (!mapa.has(resultado.partido_id)) {
      mapa.set(resultado.partido_id, resultado);
    }
  }

  return mapa;
}

// ============================================================
// PLAZAS
// ============================================================

function obtenerEquipoPlaza(
  plaza: PlazaEliminatoria | undefined,
  equipos: Map<string, EquipoPantalla>,
): EquipoPantalla | null {
  const equipoID = plaza?.equipo_resuelto_id ?? plaza?.equipo_origen_id ?? null;

  return equipoID ? (equipos.get(equipoID) ?? null) : null;
}

function obtenerOrigenPlaza(
  plaza: PlazaEliminatoria | undefined,
  partidos: Map<string, PartidoDB>,
  grupos: Map<string, GrupoDB>,
  fases: Map<string, FaseDB>,
): string | null {
  if (!plaza) {
    return null;
  }

  const tipo = String(plaza.origen_tipo ?? "").toUpperCase();

  if (plaza.origen_partido_id) {
    const partido = partidos.get(plaza.origen_partido_id);

    const referencia = partido?.codigo ?? partido?.nombre ?? "partit anterior";

    if (tipo.includes("GANADOR")) {
      return `Guanyador ${referencia}`;
    }

    if (tipo.includes("PERDEDOR")) {
      return `Perdedor ${referencia}`;
    }

    return referencia;
  }

  if (plaza.origen_grupo_id) {
    const grupo = grupos.get(plaza.origen_grupo_id);

    if (grupo) {
      return plaza.origen_posicion != null
        ? `${plaza.origen_posicion}è · ${grupo.nombre}`
        : grupo.nombre;
    }
  }

  if (plaza.origen_fase_id) {
    const fase = fases.get(plaza.origen_fase_id);

    if (fase) {
      return plaza.origen_posicion != null
        ? `${plaza.origen_posicion}è · ${fase.nombre}`
        : fase.nombre;
    }
  }

  return null;
}

// ============================================================
// CARGA DE EVENTOS
// ============================================================
//
// Se utiliza paginación para evitar perder eventos
// por el límite de filas de Supabase.
//
// No se trata de polling.
// ============================================================

async function obtenerEventosActas(
  idsActas: string[],
): Promise<EventoPantallaDB[]> {
  if (idsActas.length === 0) {
    return [];
  }

  const eventos: EventoPantallaDB[] = [];

  const tamanoPagina = 500;

  let desde = 0;

  while (true) {
    const respuesta = await supabaseAdmin
      .from("acta_eventos")
      .select(
        `
          id,
          acta_id,
          cliente_evento_id,
          tipo_evento,
          equipo_id,
          estado,
          orden
        `,
      )
      .in("acta_id", idsActas)
      .order("acta_id", {
        ascending: true,
      })
      .order("orden", {
        ascending: true,
      })
      .order("id", {
        ascending: true,
      })
      .range(desde, desde + tamanoPagina - 1);

    const pagina = (comprobarConsulta(respuesta) ?? []) as EventoPantallaDB[];

    eventos.push(...pagina);

    if (pagina.length < tamanoPagina) {
      break;
    }

    desde += tamanoPagina;
  }

  return eventos;
}

// ============================================================
// OBTENER DATOS DE PANTALLA
// ============================================================

export async function obtenerDatosPantalla(
  torneoID: string,
  edicionID: string,
): Promise<DatosPantalla | null> {
  if (!UUID.test(torneoID) || !UUID.test(edicionID)) {
    return null;
  }

  const actualizadoAt = new Date().toISOString();

  // ==========================================================
  // TORNEO Y EDICIÓN
  // ==========================================================

  const [respuestaTorneo, respuestaEdicion] = await Promise.all([
    supabaseAdmin
      .from("torneos")
      .select("id,nombre,deporte,banner,logo")
      .eq("id", torneoID)
      .eq("activo", true)
      .maybeSingle(),

    supabaseAdmin
      .from("ediciones")
      .select(
        `
          id,
          torneo_id,
          nombre,
          estado,
          fecha_inicio,
          fecha_fin,
          sede
        `,
      )
      .eq("id", edicionID)
      .eq("torneo_id", torneoID)
      .maybeSingle(),
  ]);

  const torneoDB = comprobarConsulta(respuestaTorneo);

  const edicionDB = comprobarConsulta(respuestaEdicion);

  if (!torneoDB || !edicionDB) {
    return null;
  }

  const estadoEdicion = String(edicionDB.estado ?? "")
    .trim()
    .toUpperCase();

  if (!ESTADOS_PUBLICOS.has(estadoEdicion)) {
    return null;
  }

  // ==========================================================
  // COMPETICIÓN
  // ==========================================================

  const [respuestaFases, respuestaPartidos, respuestaPistas] =
    await Promise.all([
      supabaseAdmin
        .from("competicion_fases")
        .select("id,edicion_id,nombre,tipo,orden,estado")
        .eq("edicion_id", edicionID)
        .order("orden"),

      supabaseAdmin
        .from("competicion_partidos")
        .select(
          `
          id,
          edicion_id,
          fase_id,
          tipo,
          grupo_id,
          ronda_id,
          codigo,
          nombre,
          orden,
          jornada,
          estado,
          fecha_hora,
          pista_id,
          duracion_estimada_min,
          publicado,
          finalizado_at
        `,
        )
        .eq("edicion_id", edicionID)
        .eq("publicado", true)
        .order("orden"),

      supabaseAdmin
        .from("competicion_pistas")
        .select("id,nombre")
        .eq("torneo_id", torneoID)
        .order("nombre"),
    ]);

  const fases = (comprobarConsulta(respuestaFases) ?? []) as FaseDB[];

  const partidosDB = (comprobarConsulta(respuestaPartidos) ??
    []) as PartidoDB[];

  const pistas: PistaPantalla[] = (
    comprobarConsulta(respuestaPistas) ?? []
  ).map((pista, indice) => ({
    id: pista.id,

    nombre: pista.nombre,

    orden: indice + 1,
  }));

  const idsFases = fases.map((fase) => fase.id);

  const idsPartidos = partidosDB.map((partido) => partido.id);

  // ==========================================================
  // RONDAS, GRUPOS, PLAZAS Y RESULTADOS
  // ==========================================================

  const [
    respuestaRondas,
    respuestaGrupos,
    respuestaPlazas,
    respuestaResultados,
  ] = await Promise.all([
    idsFases.length > 0
      ? supabaseAdmin
          .from("competicion_rondas")
          .select("id,fase_id,tipo,nombre,orden")
          .in("fase_id", idsFases)
          .order("orden")
      : Promise.resolve({
          data: [],
          error: null,
        }),

    idsFases.length > 0
      ? supabaseAdmin
          .from("competicion_grupos")
          .select("id,fase_id,nombre")
          .in("fase_id", idsFases)
      : Promise.resolve({
          data: [],
          error: null,
        }),

    idsPartidos.length > 0
      ? supabaseAdmin
          .from("competicion_plazas")
          .select(
            `
              id,
              destino_fase_id,
              destino_tipo,
              partido_id,
              lado,
              orden,
              origen_tipo,
              equipo_origen_id,
              origen_grupo_id,
              origen_fase_id,
              origen_posicion,
              origen_partido_id,
              equipo_resuelto_id
            `,
          )
          .eq("edicion_id", edicionID)
          .eq("destino_tipo", "PARTIDO")
          .in("partido_id", idsPartidos)
          .order("orden")
      : Promise.resolve({
          data: [],
          error: null,
        }),

    idsPartidos.length > 0
      ? supabaseAdmin
          .from("competicion_resultados")
          .select(
            `
              id,
              partido_id,
              marcador_local,
              marcador_visitante,
              ganador_equipo_id,
              resultado_tipo,
              confirmado,
              confirmado_at,
              updated_at
            `,
          )
          .eq("edicion_id", edicionID)
          .in("partido_id", idsPartidos)
      : Promise.resolve({
          data: [],
          error: null,
        }),
  ]);

  const rondas = (comprobarConsulta(respuestaRondas) ??
    []) as RondaEliminatoria[];

  const grupos = (comprobarConsulta(respuestaGrupos) ?? []) as GrupoDB[];

  const plazas = (comprobarConsulta(respuestaPlazas) ??
    []) as PlazaEliminatoria[];

  const resultados = (comprobarConsulta(respuestaResultados) ??
    []) as ResultadoEliminatoria[];

  // ==========================================================
  // EQUIPOS
  // ==========================================================

  const idsEquipos = Array.from(
    new Set(
      plazas
        .flatMap((plaza) => [plaza.equipo_origen_id, plaza.equipo_resuelto_id])
        .filter((id): id is string => typeof id === "string" && Boolean(id)),
    ),
  );

  const respuestaEquipos =
    idsEquipos.length > 0
      ? await supabaseAdmin
          .from("equipos")
          .select("id,nombre,escudo")
          .in("id", idsEquipos)
      : {
          data: [],
          error: null,
        };

  const equipos: EquipoPantalla[] = (
    comprobarConsulta(respuestaEquipos) ?? []
  ).map((equipo) => ({
    id: equipo.id,

    nombre: equipo.nombre ?? "Equip",

    escudo: equipo.escudo ?? null,
  }));

  // ==========================================================
  // ACTAS NECESARIAS PARA LOS MARCADORES
  // ==========================================================
  //
  // Cargamos partidos en directo y partidos
  // finalizados recientemente.
  //
  // No descargamos el historial completo
  // de todas las actas del torneo.
  // ==========================================================

  const limiteFinalizados = Date.now() - 5 * 60 * 1000;

  const idsPartidosActa = partidosDB
    .filter((partido) => {
      if (["EN_CURSO", "PAUSADO"].includes(String(partido.estado))) {
        return true;
      }

      return (
        partido.estado === "FINALIZADO" &&
        obtenerTimestamp(partido.finalizado_at) >= limiteFinalizados
      );
    })
    .map((partido) => partido.id);

  const respuestaActas =
    idsPartidosActa.length > 0
      ? await supabaseAdmin
          .from("acta_partidos")
          .select(
            `
              id,
              partido_id,
              edicion_id,
              estado,
              configuracion_snapshot
            `,
          )
          .eq("edicion_id", edicionID)
          .in("partido_id", idsPartidosActa)
      : {
          data: [],
          error: null,
        };

  const actas = (comprobarConsulta(respuestaActas) ?? []) as ActaPantallaDB[];

  const eventos = await obtenerEventosActas(actas.map((acta) => acta.id));

  // ==========================================================
  // MAPAS
  // ==========================================================

  const mapaEquipos = new Map(equipos.map((equipo) => [equipo.id, equipo]));

  const mapaFases = new Map(fases.map((fase) => [fase.id, fase]));

  const mapaRondas = new Map(rondas.map((ronda) => [ronda.id, ronda]));

  const mapaGrupos = new Map(grupos.map((grupo) => [grupo.id, grupo]));

  const mapaPistas = new Map(pistas.map((pista) => [pista.id, pista]));

  const mapaPartidosDB = new Map(
    partidosDB.map((partido) => [partido.id, partido]),
  );

  const mapaResultados = crearMapaResultados(resultados);

  const mapaActas = new Map(actas.map((acta) => [acta.partido_id, acta]));

  const mapaEventos = new Map<string, EventoPantallaDB[]>();

  for (const evento of eventos) {
    const lista = mapaEventos.get(evento.acta_id) ?? [];

    lista.push(evento);

    mapaEventos.set(evento.acta_id, lista);
  }

  const mapaPlazas = new Map<string, PlazaEliminatoria[]>();

  for (const plaza of plazas) {
    if (!plaza.partido_id) {
      continue;
    }

    const lista = mapaPlazas.get(plaza.partido_id) ?? [];

    lista.push(plaza);

    mapaPlazas.set(plaza.partido_id, lista);
  }

  // ==========================================================
  // CONSTRUIR PARTIDOS
  // ==========================================================

  const partidos: PartidoPantalla[] = partidosDB.map((partido) => {
    const plazasPartido = mapaPlazas.get(partido.id) ?? [];

    const plazaLocal = plazasPartido.find((plaza) => plaza.lado === "LOCAL");

    const plazaVisitante = plazasPartido.find(
      (plaza) => plaza.lado === "VISITANTE",
    );

    const equipoLocal = obtenerEquipoPlaza(plazaLocal, mapaEquipos);

    const equipoVisitante = obtenerEquipoPlaza(plazaVisitante, mapaEquipos);

    const resultado = mapaResultados.get(partido.id) ?? null;

    const acta = mapaActas.get(partido.id);

    let marcador: PartidoPantalla["marcador"] = null;

    if (acta && equipoLocal && equipoVisitante) {
      try {
        marcador = obtenerMarcadorActa({
          deporte: torneoDB.deporte,

          acta,

          eventos: mapaEventos.get(acta.id) ?? [],

          equipoLocalID: equipoLocal.id,

          equipoVisitanteID: equipoVisitante.id,

          actualizadoAt,
        });
      } catch (error) {
        console.error(
          `[PANTALLA] Error calculant el partit ${partido.id}:`,
          error,
        );
      }
    }

    return {
      ...partido,

      equipo_local: equipoLocal,

      equipo_visitante: equipoVisitante,

      origen_local: equipoLocal
        ? null
        : obtenerOrigenPlaza(plazaLocal, mapaPartidosDB, mapaGrupos, mapaFases),

      origen_visitante: equipoVisitante
        ? null
        : obtenerOrigenPlaza(
            plazaVisitante,
            mapaPartidosDB,
            mapaGrupos,
            mapaFases,
          ),

      fase_nombre: mapaFases.get(partido.fase_id)?.nombre ?? null,

      ronda_nombre: mapaRondas.get(partido.ronda_id ?? "")?.nombre ?? null,

      pista_nombre: mapaPistas.get(partido.pista_id ?? "")?.nombre ?? null,

      marcador,

      resultado,

      // Se integrará en el layout
      // de próximos partidos.

      calentamiento: false,

      actualizado_at: partido.finalizado_at ?? resultado?.updated_at ?? null,
    };
  });

  // ==========================================================
  // BRACKETS
  // ==========================================================

  const brackets: BracketPantalla[] = fases
    .filter((fase) => fase.tipo === "ELIMINATORIA")
    .map<BracketPantalla>((fase) => {
      const rondasFase = rondas.filter((ronda) => ronda.fase_id === fase.id);

      const partidosFase = partidos.filter(
        (partido) => partido.fase_id === fase.id,
      );

      const idsPartidosFase = new Set(
        partidosFase.map((partido) => partido.id),
      );

      const plazasFase = plazas.filter(
        (plaza) =>
          plaza.partido_id != null && idsPartidosFase.has(plaza.partido_id),
      );

      const resultadosFase = resultados.filter((resultado) =>
        idsPartidosFase.has(resultado.partido_id),
      );

      const rondaFinal = rondasFase.find(
        (ronda) => String(ronda.tipo).toUpperCase() === "FINAL",
      );

      const partidoFinal = rondaFinal
        ? partidosFase.find((partido) => partido.ronda_id === rondaFinal.id)
        : undefined;

      const ganadorID =
        partidoFinal?.estado === "FINALIZADO" &&
        partidoFinal.resultado?.confirmado
          ? partidoFinal.resultado.ganador_equipo_id
          : null;

      return {
        fase: {
          ...fase,
          tipo: "ELIMINATORIA",
        },

        rondas: rondasFase,

        partidos: partidosFase,

        plazas: plazasFase,

        resultados: resultadosFase,

        campeon: ganadorID ? (mapaEquipos.get(ganadorID) ?? null) : null,
      };
    })
    .filter((bracket) => bracket.partidos.length > 0)
    .sort((a, b) => a.fase.orden - b.fase.orden);

  // ==========================================================
  // RESPUESTA FINAL
  // ==========================================================

  return {
    torneo: {
      id: torneoDB.id,

      nombre: torneoDB.nombre ?? "Torneig",

      deporte: torneoDB.deporte ?? null,

      banner: torneoDB.banner ?? null,

      logo: torneoDB.logo ?? null,
    },
    edicion: {
      id: edicionDB.id,

      torneo_id: torneoID,

      nombre: edicionDB.nombre ?? "Edició",

      estado: edicionDB.estado ?? null,

      fecha_inicio: edicionDB.fecha_inicio ?? null,

      fecha_fin: edicionDB.fecha_fin ?? null,

      sede: edicionDB.sede ?? null,
    },

    equipos,

    pistas,

    grupos,

    partidos,

    brackets,

    avisos: [],

    actualizado_at: actualizadoAt,
  };
}
