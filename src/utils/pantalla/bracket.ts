import type {
  BracketPantalla,
  PartidoPantalla,
} from "@components/pantalla/tipos";

import type { RondaEliminatoria } from "@components/tornejos/seccions/BracketEliminatoria";

// ============================================================
// TIPOS
// ============================================================

export type LadoBracket = "IZQUIERDA" | "CENTRO" | "DERECHA";

export type ColumnaBracket = {
  id: string;
  ronda: RondaEliminatoria;
  lado: LadoBracket;
  indice: number;
  x: number;
  ancho: number;
};

export type PartidoPosicionado = {
  partido: PartidoPantalla;
  ronda: RondaEliminatoria;
  lado: LadoBracket;
  columna: number;
  x: number;
  y: number;
  ancho: number;
  alto: number;
};

export type ConexionBracket = {
  id: string;
  origen: PartidoPosicionado;
  destino: PartidoPosicionado;
  recorrido: string;
};

export type DistribucionBracket = {
  ancho: number;
  alto: number;
  columnas: ColumnaBracket[];
  partidos: PartidoPosicionado[];
  conexiones: ConexionBracket[];
  secundarios: PartidoPantalla[];
};

// ============================================================
// CONSTANTES
// ============================================================

const TIPOS_PRINCIPALES = [
  "TREINTADOSAVOS",
  "DIECISEISAVOS",
  "OCTAVOS",
  "CUARTOS",
  "SEMIFINAL",
  "FINAL",
];

// ============================================================
// HELPERS
// ============================================================

function normalizarTipo(tipo: string) {
  return tipo.trim().toUpperCase();
}

export function obtenerNombreRonda(ronda: RondaEliminatoria): string {
  if (ronda.nombre?.trim()) {
    return ronda.nombre.trim();
  }

  switch (normalizarTipo(ronda.tipo)) {
    case "TREINTADOSAVOS":
      return "Trenta-dosens";

    case "DIECISEISAVOS":
      return "Setzens";

    case "OCTAVOS":
      return "Vuitens";

    case "CUARTOS":
      return "Quarts";

    case "SEMIFINAL":
      return "Semifinals";

    case "FINAL":
      return "Final";

    case "TERCER_PUESTO":
      return "3r i 4t lloc";

    case "CLASIFICACION":
      return "Classificació";

    case "PERSONALIZADA":
      return "Consolació";

    default:
      return ronda.tipo;
  }
}

// ============================================================
// DISTRIBUCIÓN
// ============================================================

export function calcularDistribucionBracket(
  bracket: BracketPantalla,
  ancho: number,
  alto: number,
): DistribucionBracket {
  const rondas = [...bracket.rondas]
    .filter((ronda) => TIPOS_PRINCIPALES.includes(normalizarTipo(ronda.tipo)))
    .filter((ronda) =>
      bracket.partidos.some(
        (partido) => partido.ronda_id === ronda.id && partido.publicado,
      ),
    )
    .sort((a, b) => a.orden - b.orden);

  const idsRondas = new Set(rondas.map((ronda) => ronda.id));

  const secundarios = bracket.partidos.filter(
    (partido) => partido.publicado && !idsRondas.has(partido.ronda_id ?? ""),
  );

  if (rondas.length === 0) {
    return {
      ancho,
      alto,
      columnas: [],
      partidos: [],
      conexiones: [],
      secundarios,
    };
  }

  // ==========================================================
  // PARTIDOS POR RONDA
  // ==========================================================

  const partidosPorRonda = new Map(
    rondas.map((ronda) => [
      ronda.id,

      bracket.partidos
        .filter((partido) => partido.publicado && partido.ronda_id === ronda.id)
        .sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id)),
    ]),
  );

  const rondaCentral =
    rondas.find((ronda) => normalizarTipo(ronda.tipo) === "FINAL") ??
    rondas[rondas.length - 1];

  const rondasLaterales = rondas.filter(
    (ronda) => ronda.id !== rondaCentral.id,
  );

  const profundidad = rondasLaterales.length;

  const numeroColumnas = profundidad * 2 + 1;

  const separacionX = numeroColumnas <= 7 ? 30 : 18;

  const anchoDisponible = ancho - separacionX * (numeroColumnas - 1);

  const anchoColumna = anchoDisponible / numeroColumnas;

  const altoCabeceras = 48;

  const altoDisponible = Math.max(1, alto - altoCabeceras);

  const columnas: ColumnaBracket[] = [];

  const posiciones = new Map<string, PartidoPosicionado>();

  // ==========================================================
  // CREAR COLUMNAS
  // ==========================================================

  function crearColumna(
    ronda: RondaEliminatoria,
    lado: LadoBracket,
    indice: number,
  ): ColumnaBracket {
    const columna: ColumnaBracket = {
      id: `${ronda.id}:${lado}`,
      ronda,
      lado,
      indice,

      x: indice * (anchoColumna + separacionX),

      ancho: anchoColumna,
    };

    columnas.push(columna);

    return columna;
  }

  const columnaCentral = crearColumna(rondaCentral, "CENTRO", profundidad);

  const columnasIzquierda = rondasLaterales.map((ronda, indice) =>
    crearColumna(ronda, "IZQUIERDA", indice),
  );

  const columnasDerecha = rondasLaterales.map((ronda, indice) =>
    crearColumna(ronda, "DERECHA", numeroColumnas - indice - 1),
  );

  // ==========================================================
  // RELACIONES ENTRE PARTIDOS
  // ==========================================================

  const origenesPorPartido = new Map<string, string[]>();

  for (const plaza of bracket.plazas) {
    if (
      !plaza.partido_id ||
      !plaza.origen_partido_id ||
      plaza.origen_tipo !== "GANADOR_PARTIDO"
    ) {
      continue;
    }

    const origenes = origenesPorPartido.get(plaza.partido_id) ?? [];

    if (!origenes.includes(plaza.origen_partido_id)) {
      origenes.push(plaza.origen_partido_id);
    }

    origenesPorPartido.set(plaza.partido_id, origenes);
  }

  // ==========================================================
  // ASIGNAR LADOS SEGÚN EL ORIGEN REAL
  // ==========================================================

  const lados = new Map<string, LadoBracket>();

  const partidosCentrales = partidosPorRonda.get(rondaCentral.id) ?? [];

  function asignarRama(
    partidoID: string,
    lado: LadoBracket,
    visitados = new Set<string>(),
  ) {
    if (visitados.has(partidoID)) {
      return;
    }

    visitados.add(partidoID);

    if (lados.has(partidoID)) {
      return;
    }

    lados.set(partidoID, lado);

    for (const origenID of origenesPorPartido.get(partidoID) ?? []) {
      asignarRama(origenID, lado, visitados);
    }
  }

  for (const partido of partidosCentrales) {
    lados.set(partido.id, "CENTRO");

    const plazaLocal = bracket.plazas.find(
      (plaza) =>
        plaza.partido_id === partido.id &&
        plaza.lado === "LOCAL" &&
        plaza.origen_tipo === "GANADOR_PARTIDO",
    );

    const plazaVisitante = bracket.plazas.find(
      (plaza) =>
        plaza.partido_id === partido.id &&
        plaza.lado === "VISITANTE" &&
        plaza.origen_tipo === "GANADOR_PARTIDO",
    );

    if (plazaLocal?.origen_partido_id) {
      asignarRama(plazaLocal.origen_partido_id, "IZQUIERDA");
    }

    if (plazaVisitante?.origen_partido_id) {
      asignarRama(plazaVisitante.origen_partido_id, "DERECHA");
    }
  }

  // ==========================================================
  // PARTIDOS SIN RELACIÓN RESUELTA
  // ==========================================================

  for (const ronda of rondasLaterales) {
    const partidos = partidosPorRonda.get(ronda.id) ?? [];

    let izquierda = partidos.filter(
      (partido) => lados.get(partido.id) === "IZQUIERDA",
    ).length;

    let derecha = partidos.filter(
      (partido) => lados.get(partido.id) === "DERECHA",
    ).length;

    for (const partido of partidos) {
      if (lados.has(partido.id)) {
        continue;
      }

      if (izquierda <= derecha) {
        lados.set(partido.id, "IZQUIERDA");

        izquierda++;
      } else {
        lados.set(partido.id, "DERECHA");

        derecha++;
      }
    }
  }

  // ==========================================================
  // ALTURA DE LAS TARJETAS
  // ==========================================================

  const maximoPartidosColumna = Math.max(
    1,

    ...columnas.map(
      (columna) =>
        (partidosPorRonda.get(columna.ronda.id) ?? []).filter(
          (partido) => lados.get(partido.id) === columna.lado,
        ).length,
    ),
  );

  const altoTarjeta = Math.min(
    114,

    (altoDisponible / maximoPartidosColumna) * 0.84,
  );

  // ==========================================================
  // POSICIONES INICIALES
  // ==========================================================

  function posicionarColumna(columna: ColumnaBracket) {
    const partidos = (partidosPorRonda.get(columna.ronda.id) ?? []).filter(
      (partido) => lados.get(partido.id) === columna.lado,
    );

    if (partidos.length === 0) {
      return;
    }

    const espacio = altoDisponible / partidos.length;

    partidos.forEach((partido, indice) => {
      posiciones.set(partido.id, {
        partido,

        ronda: columna.ronda,

        lado: columna.lado,

        columna: columna.indice,

        x: columna.x,

        y: altoCabeceras + (indice + 0.5) * espacio - altoTarjeta / 2,

        ancho: anchoColumna,

        alto: altoTarjeta,
      });
    });
  }

  columnas.forEach(posicionarColumna);

  // ==========================================================
  // ALINEAR PARTIDOS CON SUS ORÍGENES
  // ==========================================================

  for (const ronda of rondas) {
    const partidos = partidosPorRonda.get(ronda.id) ?? [];

    for (const partido of partidos) {
      const posicion = posiciones.get(partido.id);

      if (!posicion) {
        continue;
      }

      const origenes = (origenesPorPartido.get(partido.id) ?? [])
        .map((id) => posiciones.get(id))
        .filter(
          (origen): origen is PartidoPosicionado =>
            origen !== undefined && origen.ronda.orden < posicion.ronda.orden,
        );

      if (origenes.length === 0) {
        continue;
      }

      const centro =
        origenes.reduce(
          (total, origen) => total + origen.y + origen.alto / 2,
          0,
        ) / origenes.length;

      posicion.y = Math.max(
        altoCabeceras,

        Math.min(
          alto - posicion.alto,

          centro - posicion.alto / 2,
        ),
      );
    }

    // Evitar solapamientos en una misma columna.

    for (const columna of columnas.filter(
      (elemento) => elemento.ronda.id === ronda.id,
    )) {
      const elementos = [...posiciones.values()]
        .filter((elemento) => elemento.columna === columna.indice)
        .sort((a, b) => a.y - b.y);

      const separacionY = 6;

      let limite = altoCabeceras;

      for (const elemento of elementos) {
        elemento.y = Math.max(elemento.y, limite);

        limite = elemento.y + elemento.alto + separacionY;
      }

      limite = alto;

      for (const elemento of [...elementos].reverse()) {
        elemento.y = Math.min(elemento.y, limite - elemento.alto);

        limite = elemento.y - separacionY;
      }
    }
  }

  // ==========================================================
  // CONEXIONES SVG
  // ==========================================================

  const conexiones: ConexionBracket[] = [];

  for (const plaza of bracket.plazas) {
    if (
      !plaza.partido_id ||
      !plaza.origen_partido_id ||
      plaza.origen_tipo !== "GANADOR_PARTIDO"
    ) {
      continue;
    }

    const origen = posiciones.get(plaza.origen_partido_id);

    const destino = posiciones.get(plaza.partido_id);

    if (!origen || !destino) {
      continue;
    }

    if (origen.columna === destino.columna) {
      continue;
    }

    const haciaDerecha = destino.x > origen.x;

    const x1 = haciaDerecha ? origen.x + origen.ancho : origen.x;

    const x2 = haciaDerecha ? destino.x : destino.x + destino.ancho;

    const y1 = origen.y + origen.alto / 2;

    const y2 = destino.y + destino.alto / 2;

    const medio = (x1 + x2) / 2;

    conexiones.push({
      id: plaza.id,

      origen,

      destino,

      recorrido: `M ${x1} ${y1} ` + `H ${medio} ` + `V ${y2} ` + `H ${x2}`,
    });
  }

  return {
    ancho,
    alto,

    columnas: columnas.sort((a, b) => a.indice - b.indice),

    partidos: [...posiciones.values()],

    conexiones,

    secundarios,
  };
}
