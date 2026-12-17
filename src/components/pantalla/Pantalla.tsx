import type { DatosPantalla, ConfiguracionPantalla } from "./tipos";

import { CONFIGURACION_PANTALLA_DEFAULT } from "../../const/Pantalla";

import useDatosPantalla from "../../hooks/pantalla/useDatosPantalla";
import useMarcadoresVisibles from "../../hooks/pantalla/useMarcadoresVisibles";

import ContenedorPantalla from "./ContenedorPantalla";
import MotorLayouts from "./MotorLayouts";

import MiniMarcadores from "./marcadores/MiniMarcadores";

import Marcadores from "./layouts/Marcadores";
import Bracket from "./layouts/Bracket";
import MarcadorBracket from "./layouts/MarcadorBracket";
import ProximosPartidos from "./layouts/ProximosPartidos";
import UltimosResultados from "./layouts/UltimosResultados";
import Identidad from "./layouts/Identidad";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  datosIniciales: DatosPantalla;

  configuracion?: ConfiguracionPantalla;

  logo?: string | null;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function Pantalla({
  datosIniciales,
  configuracion = CONFIGURACION_PANTALLA_DEFAULT,
  logo = null,
}: Props) {
  // ==========================================================
  // ENDPOINT
  // ==========================================================

  const parametros = new URLSearchParams({
    torneoID: datosIniciales.torneo.id,

    edicionID: datosIniciales.edicion.id,
  });

  const endpoint = `/api/pantalla?${parametros.toString()}`;

  // ==========================================================
  // DATOS Y REALTIME
  // ==========================================================

  const { datos } = useDatosPantalla({
    edicionID: datosIniciales.edicion.id,

    datosIniciales,

    endpoint,
  });

  const datosActuales = datos ?? datosIniciales;

  // ==========================================================
  // MARCADORES VISIBLES
  // ==========================================================

  const marcadores = useMarcadoresVisibles(datosActuales, configuracion);

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <ContenedorPantalla ocultarCursor>
      <MotorLayouts
        datos={datosActuales}
        configuracion={configuracion}
        habilitarTeclado
      >
        {({ layoutActual }) => {
          const tipo = layoutActual?.tipo ?? "IDENTIDAD";

          // ================================================
          // MINIMARCADORES
          // ================================================

          const mostrarMinimarcadores =
            configuracion.mostrar_minimarcadores &&
            marcadores.length > 0 &&
            tipo !== "MARCADOR" &&
            tipo !== "MARCADOR_BRACKET" &&
            (layoutActual?.mostrar_minimarcadores ?? true);

          // ================================================
          // SELECCIONAR LAYOUT
          // ================================================

          function renderizarLayout() {
            switch (tipo) {
              case "MARCADOR":
                return (
                  <Marcadores
                    datos={datosActuales}
                    configuracion={configuracion}
                    marcadores={marcadores}
                  />
                );

              case "BRACKET":
                if (!layoutActual) {
                  break;
                }

                return (
                  <Bracket
                    datos={datosActuales}
                    configuracion={configuracion}
                    layout={layoutActual}
                    mostrarMinimarcadores={mostrarMinimarcadores}
                  />
                );

              case "MARCADOR_BRACKET":
                if (!layoutActual) {
                  break;
                }

                return (
                  <MarcadorBracket
                    datos={datosActuales}
                    configuracion={configuracion}
                    layout={layoutActual}
                  />
                );

              case "PROXIMOS_PARTIDOS":
                return (
                  <ProximosPartidos
                    datos={datosActuales}
                    configuracion={configuracion}
                    mostrarMinimarcadores={mostrarMinimarcadores}
                  />
                );

              case "ULTIMOS_RESULTADOS":
                return (
                  <UltimosResultados
                    datos={datosActuales}
                    configuracion={configuracion}
                    mostrarMinimarcadores={mostrarMinimarcadores}
                  />
                );

              default:
                break;
            }

            return (
              <Identidad
                datos={datosActuales}
                configuracion={configuracion}
                mostrarMinimarcadores={mostrarMinimarcadores}
                logo={datosActuales.torneo.logo ?? logo}
              />
            );
          }

          // ================================================
          // PANTALLA
          // ================================================

          return (
            <div className="relative h-full w-full overflow-hidden">
              <div className="absolute inset-0">{renderizarLayout()}</div>

              <div className="pointer-events-none absolute inset-0 z-20">
                <MiniMarcadores
                  marcadores={marcadores}
                  configuracion={configuracion}
                  visible={mostrarMinimarcadores}
                />
              </div>
            </div>
          );
        }}
      </MotorLayouts>
    </ContenedorPantalla>
  );
}
