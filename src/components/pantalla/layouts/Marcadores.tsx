import type { DatosPantalla, ConfiguracionPantalla } from "../tipos";

import type { PartidoPorPista } from "@utils/pantalla/marcadores";

import {
  COLORES_PANTALLA as C,
  PANTALLA_MARGEN,
  PANTALLA_SEPARACION,
} from "../../../const/Pantalla";

import CabeceraPantalla from "../CabeceraPantalla";

import Marcador from "../marcadores/Marcador";

import MiniMarcador from "../marcadores/MiniMarcador";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  datos: DatosPantalla;

  configuracion: ConfiguracionPantalla;

  marcadores: PartidoPorPista[];
};

// ============================================================
// COMPONENTE
// ============================================================

export default function Marcadores({
  datos,
  configuracion,
  marcadores,
}: Props) {
  const cantidad = marcadores.length;

  const individual = cantidad === 1;

  const columnas = individual ? 1 : 2;

  const filas = Math.max(1, Math.ceil(cantidad / columnas));

  // ==========================================================
  // DETECTAR FINAL
  // ==========================================================

  const partidoIndividual = individual ? marcadores[0].partido : null;

  const esFinal =
    partidoIndividual !== null &&
    datos.brackets.some((bracket) =>
      bracket.rondas.some(
        (ronda) =>
          ronda.id === partidoIndividual.ronda_id &&
          String(ronda.tipo).toUpperCase() === "FINAL",
      ),
    );

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <section
      className="
        absolute
        inset-0
        flex
        flex-col
        overflow-hidden
      "
      style={{
        backgroundColor: C.fondo,
      }}
    >
      <CabeceraPantalla
        torneo={datos.torneo}
        edicion={datos.edicion}
        titulo={esFinal ? "Final" : null}
        mostrarReloj={configuracion.mostrar_reloj}
        destacado={esFinal}
      />

      {cantidad === 0 ? (
        <div
          className="
            flex
            min-h-0
            flex-1
            flex-col
            items-center
            justify-center
            gap-6
          "
        >
          <h2
            className="
              text-[64px]
              font-extrabold
              uppercase
            "
          >
            Sense partits en directe
          </h2>

          <p
            className="
              text-[32px]
              font-medium
            "
            style={{
              color: C.textoSuave,
            }}
          >
            Esperant els pròxims partits
          </p>
        </div>
      ) : (
        <div
          className="
            grid
            min-h-0
            flex-1
          "
          style={{
            marginLeft: PANTALLA_MARGEN,

            marginRight: PANTALLA_MARGEN,

            marginBottom: PANTALLA_MARGEN,

            marginTop: 20,

            gap: PANTALLA_SEPARACION,

            gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,

            gridTemplateRows: `repeat(${filas}, minmax(0, 1fr))`,
          }}
        >
          {marcadores.map(({ pista, partido }) =>
            cantidad <= 2 ? (
              <Marcador
                key={pista?.id ?? partido.id}
                partido={partido}
                nombrePista={pista?.nombre}
                variante={individual ? "INDIVIDUAL" : "DOBLE"}
                mostrarEscudos={configuracion.mostrar_escudos}
                destacado={esFinal}
              />
            ) : (
              <MiniMarcador
                key={pista?.id ?? partido.id}
                partido={partido}
                nombrePista={pista?.nombre}
                mostrarEscudos={configuracion.mostrar_escudos}
              />
            ),
          )}
        </div>
      )}
    </section>
  );
}
