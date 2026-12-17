import type { ConfiguracionPantalla } from "../tipos";

import type { PartidoPorPista } from "@utils/pantalla/marcadores";

import {
  PANTALLA_MARGEN,
  PANTALLA_SEPARACION,
  PANTALLA_ALTURA_MINIMARCADORES,
} from "../../../const/Pantalla";

import MiniMarcador from "./MiniMarcador";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  marcadores: PartidoPorPista[];

  configuracion: ConfiguracionPantalla;

  visible?: boolean;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function MiniMarcadores({
  marcadores,
  configuracion,
  visible = true,
}: Props) {
  const cantidad = marcadores.length;

  if (cantidad === 0) {
    return null;
  }

  const columnas = cantidad === 1 ? 1 : 2;

  const filas = Math.ceil(cantidad / columnas);

  const compacto = filas > 1;

  const mostrar = visible && configuracion.mostrar_minimarcadores;

  return (
    <div
      aria-hidden={!mostrar}
      className="
        pointer-events-none
        absolute
        z-20
        grid
        min-w-0
      "
      style={{
        left: PANTALLA_MARGEN,

        right: PANTALLA_MARGEN,

        bottom: PANTALLA_MARGEN,

        height: PANTALLA_ALTURA_MINIMARCADORES,

        gap: compacto ? 12 : PANTALLA_SEPARACION,

        gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`,

        gridTemplateRows: `repeat(${filas}, minmax(0, 1fr))`,

        visibility: mostrar ? "visible" : "hidden",
      }}
    >
      {marcadores.map(({ pista, partido }) => (
        <MiniMarcador
          key={pista?.id ?? partido.id}
          partido={partido}
          nombrePista={pista?.nombre}
          mostrarEscudos={configuracion.mostrar_escudos}
          compacto={compacto}
        />
      ))}
    </div>
  );
}
