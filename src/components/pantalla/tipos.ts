import type {
  FaseEliminatoria,
  RondaEliminatoria,
  PartidoEliminatoria,
  PlazaEliminatoria,
  EquipoEliminatoria,
  GrupoEliminatoria,
  PistaEliminatoria,
  ResultadoEliminatoria,
} from "@components/tornejos/seccions/BracketEliminatoria";

// ============================================================
// LAYOUTS
// ============================================================

export type TipoLayoutPantalla =
  | "MARCADOR"
  | "BRACKET"
  | "MARCADOR_BRACKET"
  | "PROXIMOS_PARTIDOS"
  | "ULTIMOS_RESULTADOS"
  | "IDENTIDAD"
  | "PRESENTACION_FINALISTAS"
  | "FINAL"
  | "AVISO"
  | "CAMPEON"
  | "PODIO"
  | "CUENTA_ATRAS"
  | "ESTADISTICAS_INDIVIDUALES"
  | "ESTADISTICAS_EQUIPOS"
  | "CLASIFICACION_GRUPOS"
  | "NORMATIVA"
  | "FOTOGRAFIAS"
  | "COLABORADORES"
  | "AGRADECIMIENTOS";

export type ModoPantalla = "AUTOMATICO" | "MANUAL";

export type ModoReproduccionLayout = "ROTACION" | "EVENTO" | "MANUAL";

// ============================================================
// TORNEO Y EDICIÓN
// ============================================================

export type TorneoPantalla = {
  id: string;
  nombre: string;
  deporte: string | null;
  banner: string | null;
  logo: string | null;
};

export type EdicionPantalla = {
  id: string;
  torneo_id: string;
  nombre: string;
  estado: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  sede: string | null;
};

// ============================================================
// EQUIPOS Y PISTAS
// ============================================================

export type EquipoPantalla = EquipoEliminatoria;

export type PistaPantalla = PistaEliminatoria & {
  orden: number;
};

// ============================================================
// MARCADORES
// ============================================================

export type TipoMarcadorPantalla = "PUNTOS" | "SETS" | "GOLES";

export type SetPantalla = {
  numero: number;

  tipo: "NORMAL" | "EXTRA";

  local: number;
  visitante: number;

  finalizado: boolean;
};

export type MarcadorPantalla = {
  partido_id: string;

  tipo: TipoMarcadorPantalla;

  // Puntuación actual.
  // En voleibol corresponde al set en curso
  // o al último set disputado.

  local: number;
  visitante: number;

  periodo?: number | null;
  nombre_periodo?: string | null;

  // Voleibol

  sets_local?: number;
  sets_visitante?: number;

  sets?: SetPantalla[];

  puntos_totales_local?: number;
  puntos_totales_visitante?: number;

  // Fútbol

  amarillas_local?: number;
  amarillas_visitante?: number;

  rojas_local?: number;
  rojas_visitante?: number;

  actualizado_at: string;
};

// ============================================================
// PARTIDOS
// ============================================================

export type PartidoPantalla = PartidoEliminatoria & {
  equipo_local: EquipoPantalla | null;
  equipo_visitante: EquipoPantalla | null;

  origen_local: string | null;
  origen_visitante: string | null;

  fase_nombre: string | null;
  ronda_nombre: string | null;

  pista_nombre: string | null;

  marcador: MarcadorPantalla | null;

  resultado: ResultadoEliminatoria | null;

  calentamiento: boolean;

  actualizado_at: string | null;
};

// ============================================================
// BRACKETS
// ============================================================

export type BracketPantalla = {
  fase: FaseEliminatoria;

  rondas: RondaEliminatoria[];

  partidos: PartidoPantalla[];

  plazas: PlazaEliminatoria[];

  resultados: ResultadoEliminatoria[];

  campeon: EquipoPantalla | null;
};

// ============================================================
// AVISOS
// ============================================================

export type AvisoPantalla = {
  id: string;

  titulo: string;
  mensaje: string;

  tipo: "INFORMACION" | "IMPORTANTE" | "URGENTE";

  activo: boolean;
};

// ============================================================
// DATOS GENERALES
// ============================================================

export type DatosPantalla = {
  torneo: TorneoPantalla;
  edicion: EdicionPantalla;

  equipos: EquipoPantalla[];
  pistas: PistaPantalla[];

  grupos: GrupoEliminatoria[];

  partidos: PartidoPantalla[];

  brackets: BracketPantalla[];

  avisos: AvisoPantalla[];

  actualizado_at: string;
};

// ============================================================
// CONFIGURACIÓN DE LAYOUTS
// ============================================================

export type ConfiguracionLayoutPantalla = {
  id: string;

  tipo: TipoLayoutPantalla;

  nombre: string;
  orden: number;

  activo: boolean;

  duracion_segundos: number;

  frecuencia_ciclos: number;
  desfase_ciclos: number;

  mostrar_minimarcadores: boolean;

  modo_reproduccion: ModoReproduccionLayout;

  omitir_sin_datos: boolean;
};

// ============================================================
// INSTANCIAS DE REPRODUCCIÓN
// ============================================================

export type InstanciaLayoutPantalla = {
  id: string;

  configuracion_id: string;

  tipo: TipoLayoutPantalla;

  nombre: string;

  duracion_segundos: number;

  mostrar_minimarcadores: boolean;

  fase_id?: string;

  bracket_indice?: number;
  bracket_total?: number;
};

// ============================================================
// CONFIGURACIÓN GENERAL
// ============================================================

export type ConfiguracionPantalla = {
  modo: ModoPantalla;

  // Hora actual de la cabecera.
  // No corresponde a un reloj deportivo.

  mostrar_reloj: boolean;

  mostrar_escudos: boolean;
  mostrar_minimarcadores: boolean;

  mantener_resultado_final_segundos: number;

  layouts: ConfiguracionLayoutPantalla[];
};

// ============================================================
// ESTADO DE ROTACIÓN
// ============================================================

export type EstadoRotacionPantalla = {
  ciclo: number;

  indice: number;

  pausado: boolean;

  layout_actual: InstanciaLayoutPantalla | null;

  segundos_restantes: number;
};
