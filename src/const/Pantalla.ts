import type { ConfiguracionPantalla } from "@components/pantalla/tipos";

// ============================================================
// RESOLUCIÓN
// ============================================================

export const PANTALLA_ANCHO = 1920;

export const PANTALLA_ALTO = 1080;

export const PANTALLA_MARGEN = 48;

export const PANTALLA_SEPARACION = 24;

export const PANTALLA_ALTURA_CABECERA = 140;

export const PANTALLA_ALTURA_MINIMARCADORES = 200;

// ============================================================
// COLORES
// ============================================================

export const COLORES_PANTALLA = {
  fondo: "#0B1C30",

  superficie: "#142D43",

  tarjeta: "#17354B",

  tarjetaSecundaria: "#1C3B50",

  principal: "#0F766E",

  secundario: "#14B8A6",

  acento: "#5EEAD4",

  texto: "#FFFFFF",

  textoSecundario: "#B5CAD5",

  textoSuave: "#99B6C8",

  borde: "#294A5C",

  directo: "#14B8A6",

  calentamiento: "#60A5FA",

  preparacion: "#FBBF24",

  error: "#EF4444",

  oro: "#D8B65D",

  plata: "#CBD5E1",

  bronce: "#CD7F32",
} as const;

// ============================================================
// CONFIGURACIÓN PREDETERMINADA
// ============================================================

export const CONFIGURACION_PANTALLA_DEFAULT: ConfiguracionPantalla = {
  modo: "AUTOMATICO",

  mostrar_reloj: true,

  mostrar_escudos: true,

  mostrar_minimarcadores: true,

  mantener_resultado_final_segundos: 20,

  layouts: [
    // ======================================================
    // MARCADORES
    // ======================================================

    {
      id: "marcador-inicial",

      tipo: "MARCADOR",

      nombre: "Marcador en directe",

      orden: 10,

      activo: true,

      duracion_segundos: 30,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: false,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // BRACKETS
    // ======================================================

    {
      id: "brackets",

      tipo: "BRACKET",

      nombre: "Quadres eliminatoris",

      orden: 20,

      activo: true,

      duracion_segundos: 20,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // SEGUNDO MARCADOR
    // ======================================================

    {
      id: "marcador-intermedio",

      tipo: "MARCADOR",

      nombre: "Marcador en directe",

      orden: 30,

      activo: true,

      duracion_segundos: 30,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: false,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // MARCADOR Y BRACKET
    // ======================================================

    {
      id: "marcador-bracket",

      tipo: "MARCADOR_BRACKET",

      nombre: "Marcador i quadre eliminatori",

      orden: 35,

      activo: false,

      duracion_segundos: 20,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: false,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // PRÓXIMOS PARTIDOS
    // ======================================================

    {
      id: "proximos-partidos",

      tipo: "PROXIMOS_PARTIDOS",

      nombre: "Pròxims partits",

      orden: 40,

      activo: true,

      duracion_segundos: 15,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // ÚLTIMOS RESULTADOS
    // ======================================================

    {
      id: "ultimos-resultados",

      tipo: "ULTIMOS_RESULTADOS",

      nombre: "Darrers resultats",

      orden: 50,

      activo: true,

      duracion_segundos: 15,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // IDENTIDAD Y CARRUSEL
    // ======================================================

    {
      id: "identidad",

      tipo: "IDENTIDAD",

      nombre: "Identitat i escuts",

      orden: 60,

      activo: true,

      duracion_segundos: 8,

      frecuencia_ciclos: 2,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: false,
    },

    // ======================================================
    // ESTADÍSTICAS INDIVIDUALES
    // ======================================================

    {
      id: "estadisticas-individuales",

      tipo: "ESTADISTICAS_INDIVIDUALES",

      nombre: "Estadístiques individuals",

      orden: 70,

      activo: false,

      duracion_segundos: 15,

      frecuencia_ciclos: 3,

      desfase_ciclos: 1,

      mostrar_minimarcadores: true,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // ESTADÍSTICAS COLECTIVAS
    // ======================================================

    {
      id: "estadisticas-equipos",

      tipo: "ESTADISTICAS_EQUIPOS",

      nombre: "Estadístiques d'equips",

      orden: 80,

      activo: false,

      duracion_segundos: 15,

      frecuencia_ciclos: 3,

      desfase_ciclos: 2,

      mostrar_minimarcadores: true,

      modo_reproduccion: "ROTACION",

      omitir_sin_datos: true,
    },

    // ======================================================
    // AVISOS
    // ======================================================

    {
      id: "aviso",

      tipo: "AVISO",

      nombre: "Avís de l'organització",

      orden: 90,

      activo: true,

      duracion_segundos: 15,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "MANUAL",

      omitir_sin_datos: true,
    },

    // ======================================================
    // FINALISTAS
    // ======================================================

    {
      id: "presentacion-finalistas",

      tipo: "PRESENTACION_FINALISTAS",

      nombre: "Presentació dels finalistes",

      orden: 100,

      activo: true,

      duracion_segundos: 20,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "EVENTO",

      omitir_sin_datos: true,
    },

    // ======================================================
    // FINAL
    // ======================================================

    {
      id: "final",

      tipo: "FINAL",

      nombre: "Final",

      orden: 110,

      activo: true,

      duracion_segundos: 30,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: false,

      modo_reproduccion: "EVENTO",

      omitir_sin_datos: true,
    },

    // ======================================================
    // CAMPEÓN
    // ======================================================

    {
      id: "campeon",

      tipo: "CAMPEON",

      nombre: "Campió",

      orden: 120,

      activo: true,

      duracion_segundos: 30,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "EVENTO",

      omitir_sin_datos: true,
    },

    // ======================================================
    // PODIO
    // ======================================================

    {
      id: "podio",

      tipo: "PODIO",

      nombre: "Podi",

      orden: 130,

      activo: true,

      duracion_segundos: 30,

      frecuencia_ciclos: 1,

      desfase_ciclos: 0,

      mostrar_minimarcadores: true,

      modo_reproduccion: "EVENTO",

      omitir_sin_datos: true,
    },
  ],
};
