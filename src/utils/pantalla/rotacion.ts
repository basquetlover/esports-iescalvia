import type {
  DatosPantalla,
  PartidoPantalla,
  BracketPantalla,
  ConfiguracionPantalla,
  ConfiguracionLayoutPantalla,
  InstanciaLayoutPantalla,
  TipoLayoutPantalla,
} from "@components/pantalla/tipos";

// ============================================================
// ESTADOS DE LOS PARTIDOS
// ============================================================

export function esPartidoEnDirecto(partido: PartidoPantalla): boolean {
  return (
    partido.publicado &&
    (partido.estado === "EN_CURSO" || partido.estado === "PAUSADO")
  );
}

export function esPartidoFinalizado(partido: PartidoPantalla): boolean {
  return partido.publicado && partido.estado === "FINALIZADO";
}

export function esPartidoPendiente(partido: PartidoPantalla): boolean {
  return (
    partido.publicado &&
    (partido.estado === "PROGRAMADO" || partido.estado === "PENDIENTE")
  );
}

// ============================================================
// FECHAS
// ============================================================

function obtenerFecha(fecha: string | null | undefined, defecto = 0): number {
  if (!fecha) {
    return defecto;
  }

  const timestamp = Date.parse(fecha);

  return Number.isFinite(timestamp) ? timestamp : defecto;
}

// ============================================================
// PARTIDOS EN DIRECTO
// ============================================================

export function obtenerPartidosEnDirecto(
  datos: DatosPantalla,
): PartidoPantalla[] {
  const ordenPistas = new Map(
    datos.pistas.map((pista) => [pista.id, pista.orden]),
  );

  return datos.partidos.filter(esPartidoEnDirecto).sort((a, b) => {
    const ordenA = ordenPistas.get(a.pista_id ?? "") ?? Number.MAX_SAFE_INTEGER;

    const ordenB = ordenPistas.get(b.pista_id ?? "") ?? Number.MAX_SAFE_INTEGER;

    return ordenA - ordenB || a.orden - b.orden || a.id.localeCompare(b.id);
  });
}

// ============================================================
// PRÓXIMOS PARTIDOS
// ============================================================

export function obtenerProximosPartidos(
  datos: DatosPantalla,
): PartidoPantalla[] {
  return datos.partidos.filter(esPartidoPendiente).sort((a, b) => {
    if (a.calentamiento !== b.calentamiento) {
      return a.calentamiento ? -1 : 1;
    }

    const fechaA = obtenerFecha(a.fecha_hora, Number.MAX_SAFE_INTEGER);

    const fechaB = obtenerFecha(b.fecha_hora, Number.MAX_SAFE_INTEGER);

    return fechaA - fechaB || a.orden - b.orden || a.id.localeCompare(b.id);
  });
}

// ============================================================
// ÚLTIMOS RESULTADOS
// ============================================================

export function obtenerUltimosResultados(
  datos: DatosPantalla,
  limite = 8,
): PartidoPantalla[] {
  return datos.partidos
    .filter(
      (partido) =>
        esPartidoFinalizado(partido) && partido.resultado?.confirmado === true,
    )
    .sort((a, b) => {
      const fechaA = obtenerFecha(
        a.resultado?.confirmado_at ??
          a.resultado?.updated_at ??
          a.actualizado_at ??
          a.fecha_hora,
      );

      const fechaB = obtenerFecha(
        b.resultado?.confirmado_at ??
          b.resultado?.updated_at ??
          b.actualizado_at ??
          b.fecha_hora,
      );

      return fechaB - fechaA || b.orden - a.orden || a.id.localeCompare(b.id);
    })
    .slice(0, Math.max(0, limite));
}

// ============================================================
// BRACKETS DISPONIBLES
// ============================================================

export function obtenerBracketsDisponibles(
  datos: DatosPantalla,
): BracketPantalla[] {
  return datos.brackets
    .filter((bracket) => bracket.partidos.some((partido) => partido.publicado))
    .sort(
      (a, b) =>
        a.fase.orden - b.fase.orden || a.fase.id.localeCompare(b.fase.id),
    );
}

// ============================================================
// DISPONIBILIDAD DE LAYOUTS
// ============================================================

export function layoutTieneDatos(
  tipo: TipoLayoutPantalla,
  datos: DatosPantalla,
): boolean {
  switch (tipo) {
    case "MARCADOR":
      return obtenerPartidosEnDirecto(datos).length > 0;

    case "BRACKET":
      return obtenerBracketsDisponibles(datos).length > 0;

    case "MARCADOR_BRACKET":
      return (
        obtenerPartidosEnDirecto(datos).length > 0 &&
        obtenerBracketsDisponibles(datos).length > 0
      );

    case "PROXIMOS_PARTIDOS":
      return obtenerProximosPartidos(datos).length > 0;

    case "ULTIMOS_RESULTADOS":
      return obtenerUltimosResultados(datos, 1).length > 0;

    case "IDENTIDAD":
      return true;

    default:
      return false;
  }
}

// ============================================================
// FRECUENCIA DE ROTACIÓN
// ============================================================

export function layoutCorrespondeAlCiclo(
  layout: ConfiguracionLayoutPantalla,
  ciclo: number,
): boolean {
  const frecuencia = Math.max(1, Math.floor(layout.frecuencia_ciclos));

  const desfase =
    ((Math.floor(layout.desfase_ciclos) % frecuencia) + frecuencia) %
    frecuencia;

  return ciclo % frecuencia === desfase;
}

// ============================================================
// GENERAR INSTANCIAS DE UN LAYOUT
// ============================================================

export function generarInstanciasLayout(
  layout: ConfiguracionLayoutPantalla,
  datos: DatosPantalla,
  configuracion: ConfiguracionPantalla,
): InstanciaLayoutPantalla[] {
  const mostrarMinimarcadores =
    configuracion.mostrar_minimarcadores && layout.mostrar_minimarcadores;

  const duracion = Math.max(1, layout.duracion_segundos);

  if (layout.tipo === "BRACKET" || layout.tipo === "MARCADOR_BRACKET") {
    const brackets = obtenerBracketsDisponibles(datos);

    return brackets.map((bracket, indice) => ({
      id: `${layout.id}:${bracket.fase.id}`,

      configuracion_id: layout.id,

      tipo: layout.tipo,

      nombre: bracket.fase.nombre,

      duracion_segundos: duracion,

      mostrar_minimarcadores: mostrarMinimarcadores,

      fase_id: bracket.fase.id,

      bracket_indice: indice + 1,

      bracket_total: brackets.length,
    }));
  }

  return [
    {
      id: layout.id,

      configuracion_id: layout.id,

      tipo: layout.tipo,

      nombre: layout.nombre,

      duracion_segundos: duracion,

      mostrar_minimarcadores: mostrarMinimarcadores,
    },
  ];
}

// ============================================================
// LAYOUT DE RESERVA
// ============================================================

export function obtenerLayoutReserva(
  datos: DatosPantalla,
  configuracion?: ConfiguracionPantalla,
): InstanciaLayoutPantalla {
  const hayDirectos = obtenerPartidosEnDirecto(datos).length > 0;

  if (hayDirectos) {
    return {
      id: "reserva-marcador",

      configuracion_id: "reserva-marcador",

      tipo: "MARCADOR",

      nombre: "Marcador",

      duracion_segundos: 30,

      mostrar_minimarcadores: false,
    };
  }

  return {
    id: "reserva-identidad",

    configuracion_id: "reserva-identidad",

    tipo: "IDENTIDAD",

    nombre: "Identitat",

    duracion_segundos: 8,

    mostrar_minimarcadores: configuracion?.mostrar_minimarcadores ?? true,
  };
}

// ============================================================
// GENERAR CICLO AUTOMÁTICO
// ============================================================

export function generarCicloLayouts(
  configuracion: ConfiguracionPantalla,
  datos: DatosPantalla,
  ciclo: number,
): InstanciaLayoutPantalla[] {
  const layouts = [...configuracion.layouts]
    .filter(
      (layout) => layout.activo && layout.modo_reproduccion === "ROTACION",
    )
    .sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id));

  const instancias: InstanciaLayoutPantalla[] = [];

  for (const layout of layouts) {
    if (!layoutCorrespondeAlCiclo(layout, ciclo)) {
      continue;
    }

    if (layout.omitir_sin_datos && !layoutTieneDatos(layout.tipo, datos)) {
      continue;
    }

    instancias.push(...generarInstanciasLayout(layout, datos, configuracion));
  }

  if (instancias.length === 0) {
    return [obtenerLayoutReserva(datos, configuracion)];
  }

  return instancias;
}

// ============================================================
// LAYOUTS DISPONIBLES MEDIANTE TECLADO
// ============================================================

export function obtenerLayoutsManuales(
  configuracion: ConfiguracionPantalla,
  datos: DatosPantalla,
): InstanciaLayoutPantalla[] {
  const layouts = [...configuracion.layouts]
    .filter((layout) => layout.activo)
    .sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id));

  const instancias: InstanciaLayoutPantalla[] = [];

  const tiposIncluidos = new Set<TipoLayoutPantalla>();

  for (const layout of layouts) {
    if (tiposIncluidos.has(layout.tipo)) {
      continue;
    }

    // El marcador y la identidad pueden seleccionarse
    // manualmente aunque no haya partidos activos.

    const siempreDisponible =
      layout.tipo === "MARCADOR" || layout.tipo === "IDENTIDAD";

    if (!siempreDisponible && !layoutTieneDatos(layout.tipo, datos)) {
      continue;
    }

    const nuevosLayouts = generarInstanciasLayout(layout, datos, configuracion);

    if (nuevosLayouts.length === 0) {
      continue;
    }

    tiposIncluidos.add(layout.tipo);

    instancias.push(...nuevosLayouts);
  }

  return instancias;
}

// ============================================================
// DURACIÓN TOTAL DEL CICLO
// ============================================================

export function obtenerDuracionCiclo(
  layouts: InstanciaLayoutPantalla[],
): number {
  return layouts.reduce((total, layout) => total + layout.duracion_segundos, 0);
}

// ============================================================
// ÍNDICE DE UN LAYOUT
// ============================================================

export function obtenerIndiceLayout(
  layouts: InstanciaLayoutPantalla[],
  id: string | null,
): number {
  return layouts.findIndex((layout) => layout.id === id);
}
