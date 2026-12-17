import type { EquipoPantalla } from "../tipos";

import { COLORES_PANTALLA as C } from "../../../const/Pantalla";

import { obtenerNombreEquipo } from "@utils/pantalla/marcadores";

import {
  formatearHoraPartido,
  obtenerTextoEstadoProximo,
} from "@utils/pantalla/proximosPartidos";

import type {
  ProximoPartidoPantalla,
  EstadoProximoPartido,
} from "@utils/pantalla/proximosPartidos";

import EscudoEquipo from "../marcadores/EscudoEquipo";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  elemento: ProximoPartidoPantalla;
  mostrarEscudos?: boolean;
  alto?: number;
};

type PropsEquipo = {
  equipo: EquipoPantalla | null;
  origen: string | null;
  lado: "LOCAL" | "VISITANTE";
  mostrarEscudos: boolean;
  tamano: number;
};

// ============================================================
// COLORES
// ============================================================

const COLORES_ESTADO: Record<EstadoProximoPartido, string> = {
  CALENTAMIENTO: C.calentamiento,
  PREPARACION: C.preparacion,
  PROGRAMADO: C.textoSuave,
};

// ============================================================
// EQUIPO
// ============================================================

function EquipoProximo({
  equipo,
  origen,
  lado,
  mostrarEscudos,
  tamano,
}: PropsEquipo) {
  const nombre = obtenerNombreEquipo(equipo, origen);

  const visitante = lado === "VISITANTE";

  return (
    <div
      className="
        flex
        min-w-0
        flex-1
        items-center
        gap-4
      "
      style={{
        flexDirection: visitante ? "row-reverse" : "row",
      }}
    >
      {mostrarEscudos && equipo && (
        <EscudoEquipo nombre={nombre} escudo={equipo.escudo} tamano={tamano} />
      )}

      <span
        className="
          min-w-0
          flex-1
          overflow-hidden
          font-bold
          leading-tight
        "
        style={{
          fontSize: tamano * 0.48,

          textAlign: visitante ? "right" : "left",

          color: equipo ? C.texto : C.textoSuave,

          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
        }}
      >
        {nombre}
      </span>
    </div>
  );
}

// ============================================================
// COMPONENTE
// ============================================================

export default function PartidoProximo({
  elemento,
  mostrarEscudos = true,
  alto = 170,
}: Props) {
  const { partido, estado } = elemento;

  const color = COLORES_ESTADO[estado];

  const fase = partido.ronda_nombre ?? partido.fase_nombre ?? "";

  const tamanoEscudo = Math.min(68, alto * 0.4);

  const calentamiento = estado === "CALENTAMIENTO";

  return (
    <article
      className="
        relative
        flex
        min-w-0
        shrink-0
        flex-col
        overflow-hidden
      "
      style={{
        height: alto,

        backgroundColor: C.tarjeta,

        borderRadius: 12,

        border: `2px solid ${estado === "PROGRAMADO" ? C.borde : color}`,
      }}
    >
      {/* Indicador lateral */}

      <div
        className="absolute inset-y-0 left-0"
        style={{
          width: 7,
          backgroundColor: color,
        }}
      />

      {/* ================================================
          CABECERA
      ================================================ */}

      <header
        className="
          flex
          shrink-0
          items-center
          justify-between
          gap-4
        "
        style={{
          minHeight: 50,

          padding: "8px 24px",

          borderBottom: `1px solid ${C.borde}`,

          backgroundColor: calentamiento ? `${color}12` : "transparent",
        }}
      >
        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >
          <span
            className="shrink-0 rounded-full"
            style={{
              width: 10,
              height: 10,
              backgroundColor: color,
            }}
          />

          <span
            className="
              truncate
              font-extrabold
              uppercase
            "
            style={{
              color,
              fontSize: 22,
            }}
          >
            {obtenerTextoEstadoProximo(estado)}
          </span>
        </div>

        <div
          className="
            flex
            min-w-0
            items-center
            justify-end
            gap-3
          "
          style={{
            color: C.textoSecundario,
            fontSize: 21,
          }}
        >
          <span className="shrink-0 font-bold">
            {formatearHoraPartido(partido.fecha_hora)}
          </span>

          {fase && (
            <>
              <span>·</span>

              <span className="truncate">{fase}</span>
            </>
          )}
        </div>
      </header>

      {/* ================================================
          EQUIPOS
      ================================================ */}

      <div
        className="
          flex
          min-h-0
          flex-1
          items-center
          gap-4
        "
        style={{
          padding: "10px 24px",
        }}
      >
        <EquipoProximo
          equipo={partido.equipo_local}
          origen={partido.origen_local}
          lado="LOCAL"
          mostrarEscudos={mostrarEscudos}
          tamano={tamanoEscudo}
        />

        <span
          className="
            shrink-0
            font-extrabold
          "
          style={{
            color: C.textoSuave,
            fontSize: 24,
          }}
        >
          VS
        </span>

        <EquipoProximo
          equipo={partido.equipo_visitante}
          origen={partido.origen_visitante}
          lado="VISITANTE"
          mostrarEscudos={mostrarEscudos}
          tamano={tamanoEscudo}
        />
      </div>

      {/* ================================================
          INDICACIÓN DE CALENTAMIENTO
      ================================================ */}

      {calentamiento && (
        <div
          className="
            shrink-0
            text-center
            font-semibold
          "
          style={{
            paddingBottom: 8,
            color,
            fontSize: 17,
          }}
        >
          Zona d'escalfament entre pistes
        </div>
      )}
    </article>
  );
}
