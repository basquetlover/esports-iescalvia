import { useMemo } from "react";

import type { BracketPantalla } from "../tipos";

import { COLORES_PANTALLA as C } from "../../../const/Pantalla";

import {
  calcularDistribucionBracket,
  obtenerNombreRonda,
} from "@utils/pantalla/bracket";

import PartidoBracket from "./PartidoBracket";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  bracket: BracketPantalla;
  ancho: number;
  alto: number;
  mostrarEscudos?: boolean;
  mostrarSecundarios?: boolean;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function CuadroEliminatorio({
  bracket,
  ancho,
  alto,
  mostrarEscudos = true,
  mostrarSecundarios = true,
}: Props) {
  const tieneSecundarios =
    mostrarSecundarios &&
    bracket.partidos.some(
      (partido) =>
        partido.publicado &&
        bracket.rondas.some(
          (ronda) =>
            ronda.id === partido.ronda_id &&
            ["TERCER_PUESTO", "CLASIFICACION", "PERSONALIZADA"].includes(
              ronda.tipo,
            ),
        ),
    );

  const altoSecundarios = tieneSecundarios ? 140 : 0;

  const distribucion = useMemo(
    () =>
      calcularDistribucionBracket(
        bracket,

        ancho,

        alto - altoSecundarios,
      ),

    [bracket, ancho, alto, altoSecundarios],
  );

  const secundarios = distribucion.secundarios;

  const cantidadSecundarios = secundarios.length;

  const anchoSecundario = Math.min(
    300,

    (ancho - Math.max(0, cantidadSecundarios - 1) * 16) /
      Math.max(1, cantidadSecundarios),
  );

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <div
      className="
        relative
        flex
        shrink-0
        flex-col
        overflow-hidden
      "
      style={{
        width: ancho,
        height: alto,
      }}
    >
      {/* CUADRO PRINCIPAL */}

      <div
        className="
          relative
          shrink-0
          overflow-hidden
        "
        style={{
          width: distribucion.ancho,

          height: distribucion.alto,
        }}
      >
        {/* Nombres de rondas */}

        {distribucion.columnas.map((columna) => {
          const esFinal = columna.ronda.tipo === "FINAL";

          return (
            <div
              key={columna.id}
              className="
                  absolute
                  top-0
                  flex
                  h-[42px]
                  items-center
                  justify-center
                  overflow-hidden
                  text-center
                "
              style={{
                left: columna.x,

                width: columna.ancho,
              }}
            >
              <span
                className="
                    truncate
                    font-extrabold
                    uppercase
                  "
                style={{
                  fontSize: Math.min(26, columna.ancho * 0.105),

                  color: esFinal ? C.oro : C.textoSecundario,
                }}
              >
                {obtenerNombreRonda(columna.ronda)}
              </span>
            </div>
          );
        })}

        {/* Conexiones */}

        <svg
          className="
            pointer-events-none
            absolute
            inset-0
          "
          width={distribucion.ancho}
          height={distribucion.alto}
          viewBox={`0 0 ${distribucion.ancho} ` + `${distribucion.alto}`}
          aria-hidden="true"
        >
          {distribucion.conexiones.map((conexion) => {
            const confirmado =
              conexion.origen.partido.resultado?.confirmado === true;

            const haciaFinal = conexion.destino.ronda.tipo === "FINAL";

            return (
              <path
                key={conexion.id}
                d={conexion.recorrido}
                fill="none"
                stroke={
                  haciaFinal ? C.oro : confirmado ? C.secundario : "#52778A"
                }
                strokeWidth={confirmado ? 3 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
        </svg>

        {/* Partidos */}

        {distribucion.partidos.map((elemento) => (
          <div
            key={elemento.partido.id}
            className="absolute z-10"
            style={{
              left: elemento.x,

              top: elemento.y,

              width: elemento.ancho,

              height: elemento.alto,
            }}
          >
            <PartidoBracket
              partido={elemento.partido}
              ancho={elemento.ancho}
              alto={elemento.alto}
              mostrarEscudos={mostrarEscudos}
              esFinal={elemento.ronda.tipo === "FINAL"}
            />
          </div>
        ))}
      </div>

      {/* PARTIDOS SECUNDARIOS */}

      {tieneSecundarios && cantidadSecundarios > 0 && (
        <div
          className="
              flex
              shrink-0
              flex-col
              items-center
              justify-center
              gap-2
            "
          style={{
            height: altoSecundarios,
          }}
        >
          <span
            className="
                text-[20px]
                font-bold
                uppercase
              "
            style={{
              color: C.textoSecundario,
            }}
          >
            Partits de classificació
          </span>

          <div
            className="
                flex
                items-center
                justify-center
                gap-4
              "
          >
            {secundarios.map((partido) => (
              <PartidoBracket
                key={partido.id}
                partido={partido}
                ancho={anchoSecundario}
                alto={96}
                mostrarEscudos={mostrarEscudos}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
