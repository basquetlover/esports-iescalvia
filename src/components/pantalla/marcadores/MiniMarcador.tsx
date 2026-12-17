import type { PartidoPantalla } from "../tipos";

import { COLORES_PANTALLA as C } from "../../../const/Pantalla";

import {
  obtenerNombreEquipo,
  obtenerTextoPeriodo,
  obtenerTextoEstadoPartido,
} from "@utils/pantalla/marcadores";

import EscudoEquipo from "./EscudoEquipo";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  partido: PartidoPantalla;

  nombrePista?: string | null;

  mostrarEscudos?: boolean;

  compacto?: boolean;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function MiniMarcador({
  partido,
  nombrePista,
  mostrarEscudos = true,
  compacto = false,
}: Props) {
  const marcador = partido.marcador;

  const nombreLocal = obtenerNombreEquipo(
    partido.equipo_local,
    partido.origen_local,
  );

  const nombreVisitante = obtenerNombreEquipo(
    partido.equipo_visitante,
    partido.origen_visitante,
  );

  const periodo = obtenerTextoPeriodo(marcador);

  const finalizado = partido.estado === "FINALIZADO";

  const colorCabecera = finalizado ? C.borde : C.principal;

  const faseRonda = [partido.ronda_nombre, partido.fase_nombre]
    .filter(Boolean)
    .join(" · ");

  const puntuacionLocal = marcador?.local ?? "—";

  const puntuacionVisitante = marcador?.visitante ?? "—";

  const tamanoEscudo = compacto ? 34 : 62;

  return (
    <article
      className="
        flex
        h-full
        min-h-0
        min-w-0
        flex-col
        overflow-hidden
        rounded-[12px]
      "
      style={{
        backgroundColor: C.tarjeta,
      }}
    >
      {/* Cabecera */}

      <div
        className="
          grid
          shrink-0
          items-center
          gap-3
          px-6
        "
        style={{
          height: compacto ? 30 : 48,

          gridTemplateColumns: "auto minmax(0, 1fr) auto",

          backgroundColor: colorCabecera,
        }}
      >
        <span
          className="
            truncate
            font-extrabold
            uppercase
          "
          style={{
            fontSize: compacto ? 17 : 26,
          }}
        >
          {nombrePista || partido.pista_nombre || "Partit"}
        </span>

        <span
          className="
            truncate
            text-center
            font-medium
            uppercase
          "
          style={{
            fontSize: compacto ? 14 : 22,
          }}
        >
          {faseRonda}
        </span>

        <span
          className="
            whitespace-nowrap
            font-bold
            uppercase
          "
          style={{
            fontSize: compacto ? 16 : 24,
          }}
        >
          {finalizado
            ? "Finalitzat"
            : periodo || obtenerTextoEstadoPartido(partido)}
        </span>
      </div>

      {/* Contenido */}

      <div
        className="
          grid
          min-h-0
          flex-1
          items-center
          gap-3
        "
        style={{
          padding: compacto ? "4px 12px" : "10px 24px",

          gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
        }}
      >
        {/* Equipo local */}

        <div
          className="
            flex
            min-w-0
            items-center
            gap-4
          "
        >
          <EscudoEquipo
            nombre={nombreLocal}
            escudo={partido.equipo_local?.escudo}
            tamano={tamanoEscudo}
            mostrar={mostrarEscudos}
          />

          <div
            className="
              flex
              min-w-0
              flex-col
              gap-1
            "
          >
            <span
              className="
                line-clamp-2
                break-words
                font-extrabold
                uppercase
                leading-tight
              "
              style={{
                fontSize: compacto ? 19 : nombreLocal.length > 24 ? 25 : 32,
              }}
            >
              {nombreLocal}
            </span>

            {marcador?.tipo === "SETS" && marcador.sets_local != null && (
              <span
                className="
                    font-semibold
                    uppercase
                  "
                style={{
                  fontSize: compacto ? 14 : 22,

                  color: C.textoSuave,
                }}
              >
                Sets: {marcador.sets_local}
              </span>
            )}
          </div>
        </div>

        {/* Puntuación */}

        <div
          className="
            flex
            shrink-0
            flex-col
            items-center
            justify-center
            gap-1
          "
        >
          <div
            className="
              flex
              items-center
              justify-center
              gap-4
              font-black
              leading-none
              tabular-nums
            "
            style={{
              fontSize: compacto ? 40 : 80,
            }}
          >
            <span>{puntuacionLocal}</span>

            <span
              style={{
                color: C.textoSuave,

                fontSize: compacto ? 24 : 42,
              }}
            >
              —
            </span>

            <span>{puntuacionVisitante}</span>
          </div>

          {!compacto && (
            <span
              className="
                text-[20px]
                font-semibold
                uppercase
              "
              style={{
                color: finalizado ? C.textoSuave : C.acento,
              }}
            >
              {obtenerTextoEstadoPartido(partido)}
            </span>
          )}
        </div>

        {/* Equipo visitante */}

        <div
          className="
            flex
            min-w-0
            flex-row-reverse
            items-center
            gap-4
            text-right
          "
        >
          <EscudoEquipo
            nombre={nombreVisitante}
            escudo={partido.equipo_visitante?.escudo}
            tamano={tamanoEscudo}
            color="#42677C"
            mostrar={mostrarEscudos}
          />

          <div
            className="
              flex
              min-w-0
              flex-col
              gap-1
            "
          >
            <span
              className="
                line-clamp-2
                break-words
                font-extrabold
                uppercase
                leading-tight
              "
              style={{
                fontSize: compacto ? 19 : nombreVisitante.length > 24 ? 25 : 32,
              }}
            >
              {nombreVisitante}
            </span>

            {marcador?.tipo === "SETS" && marcador.sets_visitante != null && (
              <span
                className="
                    font-semibold
                    uppercase
                  "
                style={{
                  fontSize: compacto ? 14 : 22,

                  color: C.textoSuave,
                }}
              >
                Sets: {marcador.sets_visitante}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
