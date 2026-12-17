import type {
  DatosPantalla,
  ConfiguracionPantalla,
  InstanciaLayoutPantalla,
} from "../tipos";

import {
  COLORES_PANTALLA as C,
  PANTALLA_ANCHO,
  PANTALLA_ALTO,
  PANTALLA_MARGEN,
  PANTALLA_SEPARACION,
  PANTALLA_ALTURA_CABECERA,
  PANTALLA_ALTURA_MINIMARCADORES,
} from "../../../const/Pantalla";

import CabeceraPantalla from "../CabeceraPantalla";

import CuadroEliminatorio from "../bracket/CuadroEliminatorio";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  datos: DatosPantalla;

  configuracion: ConfiguracionPantalla;

  layout: InstanciaLayoutPantalla;

  mostrarMinimarcadores: boolean;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function Bracket({
  datos,
  configuracion,
  layout,
  mostrarMinimarcadores,
}: Props) {
  const bracket =
    datos.brackets.find((elemento) => elemento.fase.id === layout.fase_id) ??
    datos.brackets[0] ??
    null;

  // ==========================================================
  // DIMENSIONES
  // ==========================================================

  const ancho = PANTALLA_ANCHO - PANTALLA_MARGEN * 2;

  const reservaInferior = mostrarMinimarcadores
    ? PANTALLA_ALTURA_MINIMARCADORES + PANTALLA_SEPARACION
    : 0;

  const alto =
    PANTALLA_ALTO -
    PANTALLA_ALTURA_CABECERA -
    PANTALLA_MARGEN -
    PANTALLA_SEPARACION -
    reservaInferior;

  // ==========================================================
  // INDICADOR DE BRACKETS
  // ==========================================================

  const indice = layout.bracket_indice ?? 1;

  const total = layout.bracket_total ?? 1;

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <section
      className="
        absolute
        inset-0
        overflow-hidden
      "
      style={{
        backgroundColor: C.fondo,
      }}
    >
      <CabeceraPantalla
        torneo={datos.torneo}
        edicion={datos.edicion}
        titulo={bracket?.fase.nombre ?? "Eliminatòries"}
        mostrarReloj={configuracion.mostrar_reloj}
      />

      {/* Indicador de fase */}

      {total > 1 && (
        <div
          className="
            absolute
            z-10
            font-bold
            tabular-nums
          "
          style={{
            top: PANTALLA_ALTURA_CABECERA - 12,

            right: PANTALLA_MARGEN,

            fontSize: 20,

            color: C.textoSuave,
          }}
        >
          {indice} / {total}
        </div>
      )}

      {/* Contenido */}

      <div
        className="absolute"
        style={{
          top: PANTALLA_ALTURA_CABECERA + PANTALLA_SEPARACION,

          left: PANTALLA_MARGEN,

          width: ancho,

          height: alto,
        }}
      >
        {bracket ? (
          <CuadroEliminatorio
            bracket={bracket}
            ancho={ancho}
            alto={alto}
            mostrarEscudos={configuracion.mostrar_escudos}
          />
        ) : (
          <div
            className="
              flex
              h-full
              flex-col
              items-center
              justify-center
              gap-5
            "
          >
            <h2
              className="
                text-[56px]
                font-extrabold
                uppercase
              "
            >
              Eliminatòries
            </h2>

            <p
              className="
                text-[30px]
                font-medium
              "
              style={{
                color: C.textoSuave,
              }}
            >
              El quadre encara no està disponible
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
