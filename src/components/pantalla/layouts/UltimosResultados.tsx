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

import { obtenerUltimosResultados } from "@utils/pantalla/rotacion";

import CabeceraPantalla from "../CabeceraPantalla";
import PartidoResultado from "../resultados/PartidoResultado";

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

const MAXIMO_RESULTADOS = 8;

const SEPARACION_RESULTADOS = 16;

// ============================================================
// COMPONENTE
// ============================================================

export default function UltimosResultados({
  datos,
  configuracion,
  mostrarMinimarcadores,
}: Props) {
  const partidos = obtenerUltimosResultados(datos, MAXIMO_RESULTADOS);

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

  const columnas = partidos.length > 4 ? 2 : 1;

  const filas = Math.max(1, Math.ceil(partidos.length / columnas));

  const altoTarjeta = Math.min(
    190,
    (alto - SEPARACION_RESULTADOS * (filas - 1)) / filas,
  );

  const anchoGrid = columnas === 1 ? Math.min(1400, ancho) : ancho;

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
        titulo="Darrers resultats"
        mostrarReloj={configuracion.mostrar_reloj}
      />

      <div
        className="
          absolute
          flex
          items-center
          justify-center
        "
        style={{
          top: PANTALLA_ALTURA_CABECERA + PANTALLA_SEPARACION,

          left: PANTALLA_MARGEN,

          width: ancho,

          height: alto,
        }}
      >
        {partidos.length > 0 ? (
          <div
            className="grid"
            style={{
              width: anchoGrid,

              gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,

              gap: SEPARACION_RESULTADOS,
            }}
          >
            {partidos.map((partido) => (
              <PartidoResultado
                key={partido.id}
                partido={partido}
                alto={altoTarjeta}
                mostrarEscudos={configuracion.mostrar_escudos}
              />
            ))}
          </div>
        ) : (
          <div
            className="
              flex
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
              Encara no hi ha resultats
            </h2>

            <p
              className="text-[30px]"
              style={{
                color: C.textoSuave,
              }}
            >
              Els resultats apareixeran quan finalitzin els partits
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
