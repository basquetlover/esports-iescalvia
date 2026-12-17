import type { DatosPantalla, ConfiguracionPantalla } from "../tipos";

import {
  COLORES_PANTALLA as C,
  PANTALLA_ANCHO,
  PANTALLA_ALTO,
  PANTALLA_MARGEN,
  PANTALLA_SEPARACION,
  PANTALLA_ALTURA_CABECERA,
  PANTALLA_ALTURA_MINIMARCADORES,
} from "../../../const/Pantalla";

import { obtenerProximosPorPista } from "@utils/pantalla/proximosPartidos";

import CabeceraPantalla from "../CabeceraPantalla";

import PartidoProximo from "../proximos/PartidoProximo";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  datos: DatosPantalla;
  configuracion: ConfiguracionPantalla;
  mostrarMinimarcadores: boolean;
};

// ============================================================
// CONSTANTES
// ============================================================

const PARTIDOS_POR_PISTA = 3;

const ALTO_CABECERA_PISTA = 62;

const SEPARACION_PARTIDOS = 16;

// ============================================================
// COMPONENTE
// ============================================================

export default function ProximosPartidos({
  datos,
  configuracion,
  mostrarMinimarcadores,
}: Props) {
  const grupos = obtenerProximosPorPista(datos, PARTIDOS_POR_PISTA);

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
    PANTALLA_SEPARACION -
    PANTALLA_MARGEN -
    reservaInferior;

  const columnas = Math.max(1, grupos.length);

  const altoPartido = Math.min(
    210,

    (alto - ALTO_CABECERA_PISTA - SEPARACION_PARTIDOS * PARTIDOS_POR_PISTA) /
      PARTIDOS_POR_PISTA,
  );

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
        titulo="Pròxims partits"
        mostrarReloj={configuracion.mostrar_reloj}
      />

      {/* ================================================
          CONTENIDO
      ================================================ */}

      <div
        className="absolute"
        style={{
          top: PANTALLA_ALTURA_CABECERA + PANTALLA_SEPARACION,

          left: PANTALLA_MARGEN,

          width: ancho,

          height: alto,
        }}
      >
        {grupos.length > 0 ? (
          <div
            className="grid h-full"
            style={{
              gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,

              gap: PANTALLA_SEPARACION,
            }}
          >
            {grupos.map((grupo) => (
              <section
                key={grupo.id}
                className="
                  flex
                  min-w-0
                  flex-col
                "
                style={{
                  gap: SEPARACION_PARTIDOS,
                }}
              >
                {/* ======================================
                    CABECERA PISTA
                ====================================== */}

                <header
                  className="
                    flex
                    shrink-0
                    items-center
                    justify-between
                    gap-4
                    overflow-hidden
                  "
                  style={{
                    height: ALTO_CABECERA_PISTA,

                    backgroundColor: grupo.pista
                      ? C.principal
                      : C.tarjetaSecundaria,

                    borderRadius: 10,

                    padding: "0 24px",
                  }}
                >
                  <h2
                    className="
                      min-w-0
                      truncate
                      font-extrabold
                      uppercase
                    "
                    style={{
                      fontSize: 32,
                    }}
                  >
                    {grupo.nombre}
                  </h2>

                  {grupo.partidoActual && (
                    <div
                      className="
                        flex
                        shrink-0
                        items-center
                        gap-2
                      "
                    >
                      <span
                        className="rounded-full"
                        style={{
                          width: 10,
                          height: 10,
                          backgroundColor: C.acento,
                        }}
                      />

                      <span
                        className="font-bold"
                        style={{
                          color: C.acento,
                          fontSize: 18,
                        }}
                      >
                        En directe
                      </span>
                    </div>
                  )}
                </header>

                {/* ======================================
                    PARTIDOS
                ====================================== */}

                {grupo.partidos.map((elemento) => (
                  <PartidoProximo
                    key={elemento.partido.id}
                    elemento={elemento}
                    alto={altoPartido}
                    mostrarEscudos={configuracion.mostrar_escudos}
                  />
                ))}

                {/* ======================================
                    SIN PRÓXIMOS PARTIDOS
                ====================================== */}

                {grupo.partidos.length === 0 && (
                  <div
                    className="
                      flex
                      flex-1
                      flex-col
                      items-center
                      justify-center
                      gap-4
                      rounded-xl
                    "
                    style={{
                      backgroundColor: C.superficie,

                      border: `1px solid ${C.borde}`,
                    }}
                  >
                    <span
                      className="font-bold"
                      style={{
                        fontSize: 32,
                      }}
                    >
                      Cap partit pendent
                    </span>

                    <span
                      style={{
                        color: C.textoSuave,
                        fontSize: 23,
                      }}
                    >
                      No hi ha més partits programats
                    </span>
                  </div>
                )}
              </section>
            ))}
          </div>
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
              "
            >
              Cap partit pendent
            </h2>

            <p
              className="text-[30px]"
              style={{
                color: C.textoSuave,
              }}
            >
              No hi ha pròxims partits programats
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
