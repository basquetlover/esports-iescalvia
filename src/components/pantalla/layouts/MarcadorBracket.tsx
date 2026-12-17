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
} from "../../../const/Pantalla";

import { obtenerMarcadoresVisibles } from "@utils/pantalla/marcadores";

import CabeceraPantalla from "../CabeceraPantalla";

import CuadroEliminatorio from "../bracket/CuadroEliminatorio";

import Marcador from "../marcadores/Marcador";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  datos: DatosPantalla;
  configuracion: ConfiguracionPantalla;
  layout: InstanciaLayoutPantalla;
};

// ============================================================
// CONSTANTES
// ============================================================

const ANCHO_CONTENIDO = PANTALLA_ANCHO - PANTALLA_MARGEN * 2;

const ALTO_CONTENIDO =
  PANTALLA_ALTO -
  PANTALLA_ALTURA_CABECERA -
  PANTALLA_MARGEN -
  PANTALLA_SEPARACION;

const ALTO_MARCADORES = 270;

const ALTO_BRACKET = ALTO_CONTENIDO - ALTO_MARCADORES - PANTALLA_SEPARACION;

// ============================================================
// COMPONENTE
// ============================================================

export default function MarcadorBracket({
  datos,
  configuracion,
  layout,
}: Props) {
  // ==========================================================
  // BRACKET ACTUAL
  // ==========================================================

  const bracket =
    datos.brackets.find((elemento) => elemento.fase.id === layout.fase_id) ??
    datos.brackets[0] ??
    null;

  // ==========================================================
  // MARCADORES
  // ==========================================================

  const marcadores = obtenerMarcadoresVisibles(
    datos,
    configuracion.mantener_resultado_final_segundos,
  );

  const cantidad = marcadores.length;

  const columnas = Math.max(1, cantidad);

  const anchoDisponible =
    (ANCHO_CONTENIDO - PANTALLA_SEPARACION * (columnas - 1)) / columnas;

  const anchoOriginal = cantidad === 1 ? 1824 : 900;

  const altoOriginal = 820;

  const escala = Math.min(
    anchoDisponible / anchoOriginal,
    ALTO_MARCADORES / altoOriginal,
  );

  const anchoMarcador = anchoOriginal * escala;

  const altoMarcador = altoOriginal * escala;

  // ==========================================================
  // INDICADOR DE FASE
  // ==========================================================

  const indice = layout.bracket_indice ?? 1;

  const total = layout.bracket_total ?? 1;

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <section
      className="absolute inset-0 overflow-hidden"
      style={{
        backgroundColor: C.fondo,
      }}
    >
      <CabeceraPantalla
        torneo={datos.torneo}
        edicion={datos.edicion}
        titulo={bracket?.fase.nombre ?? "Competició"}
        mostrarReloj={configuracion.mostrar_reloj}
      />

      {total > 1 && (
        <span
          className="absolute z-10 font-bold"
          style={{
            top: PANTALLA_ALTURA_CABECERA - 12,
            right: PANTALLA_MARGEN,
            color: C.textoSuave,
            fontSize: 20,
          }}
        >
          {indice} / {total}
        </span>
      )}

      <div
        className="absolute flex flex-col"
        style={{
          top: PANTALLA_ALTURA_CABECERA + PANTALLA_SEPARACION,

          left: PANTALLA_MARGEN,

          width: ANCHO_CONTENIDO,

          height: ALTO_CONTENIDO,

          gap: PANTALLA_SEPARACION,
        }}
      >
        {/* ================================================
            BRACKET
        ================================================ */}

        {bracket && (
          <CuadroEliminatorio
            bracket={bracket}
            ancho={ANCHO_CONTENIDO}
            alto={cantidad > 0 ? ALTO_BRACKET : ALTO_CONTENIDO}
            mostrarEscudos={configuracion.mostrar_escudos}
            mostrarSecundarios={cantidad === 0}
          />
        )}

        {/* ================================================
            MARCADORES
        ================================================ */}

        {cantidad > 0 && (
          <div
            className="
              flex
              shrink-0
              items-center
              justify-center
            "
            style={{
              height: ALTO_MARCADORES,
              gap: PANTALLA_SEPARACION,
            }}
          >
            {marcadores.map(({ partido, pista }) => (
              <div
                key={partido.id}
                className="
                    relative
                    shrink-0
                    overflow-hidden
                  "
                style={{
                  width: anchoMarcador,
                  height: altoMarcador,
                }}
              >
                <div
                  className="absolute left-0 top-0"
                  style={{
                    width: anchoOriginal,
                    height: altoOriginal,
                    transform: `scale(${escala})`,
                    transformOrigin: "top left",
                  }}
                >
                  <Marcador
                    partido={partido}
                    nombrePista={
                      pista?.nombre ?? partido.pista_nombre ?? undefined
                    }
                    variante={cantidad === 1 ? "INDIVIDUAL" : "DOBLE"}
                    mostrarEscudos={configuracion.mostrar_escudos}
                    destacado={false}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
