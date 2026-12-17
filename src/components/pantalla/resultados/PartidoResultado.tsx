import type { EquipoPantalla, PartidoPantalla } from "../tipos";

import { COLORES_PANTALLA as C } from "../../../const/Pantalla";

import { obtenerNombreEquipo } from "@utils/pantalla/marcadores";

import EscudoEquipo from "../marcadores/EscudoEquipo";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  partido: PartidoPantalla;
  mostrarEscudos?: boolean;
  alto?: number;
};

type PropsEquipo = {
  equipo: EquipoPantalla | null;
  origen: string | null;
  ganador: boolean;
  perdedor: boolean;
  visitante?: boolean;
  mostrarEscudos: boolean;
  tamanoEscudo: number;
};

// ============================================================
// EQUIPO
// ============================================================

function EquipoResultado({
  equipo,
  origen,
  ganador,
  perdedor,
  visitante = false,
  mostrarEscudos,
  tamanoEscudo,
}: PropsEquipo) {
  const nombre = obtenerNombreEquipo(equipo, origen);

  return (
    <div
      className="
        flex
        h-full
        min-w-0
        items-center
        gap-3
        rounded-lg
        px-3
      "
      style={{
        flexDirection: visitante ? "row-reverse" : "row",

        backgroundColor: ganador ? `${C.principal}55` : "transparent",
      }}
    >
      {equipo && mostrarEscudos && (
        <EscudoEquipo
          nombre={nombre}
          escudo={equipo.escudo}
          tamano={tamanoEscudo}
        />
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
          fontSize: Math.min(30, tamanoEscudo * 0.53),

          textAlign: visitante ? "right" : "left",

          color: perdedor ? C.textoSecundario : C.texto,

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

export default function PartidoResultado({
  partido,
  mostrarEscudos = true,
  alto = 148,
}: Props) {
  const resultado = partido.resultado;

  if (!resultado?.confirmado) {
    return null;
  }

  const ganadorID = resultado.ganador_equipo_id;

  const ganadorLocal =
    Boolean(ganadorID) && ganadorID === partido.equipo_local?.id;

  const ganadorVisitante =
    Boolean(ganadorID) && ganadorID === partido.equipo_visitante?.id;

  const fase = partido.ronda_nombre ?? partido.fase_nombre ?? "Partit";

  const tamanoEscudo = Math.min(64, alto * 0.39);

  const tamanoResultado = Math.min(66, alto * 0.39);

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <article
      className="
        flex
        min-w-0
        flex-col
        overflow-hidden
      "
      style={{
        height: alto,

        backgroundColor: C.tarjeta,

        borderRadius: 12,

        border: `1px solid ${C.borde}`,
      }}
    >
      {/* CABECERA */}

      <header
        className="
          flex
          shrink-0
          items-center
          justify-between
          gap-4
        "
        style={{
          height: 44,

          padding: "0 22px",

          borderBottom: `1px solid ${C.borde}`,
        }}
      >
        <span
          className="
            min-w-0
            truncate
            font-bold
            uppercase
          "
          style={{
            color: C.textoSuave,
            fontSize: 20,
          }}
        >
          {fase}
        </span>

        <div
          className="
            flex
            shrink-0
            items-center
            gap-3
          "
          style={{
            color: C.textoSecundario,
            fontSize: 18,
          }}
        >
          {partido.pista_nombre && (
            <>
              <span>{partido.pista_nombre}</span>

              <span>·</span>
            </>
          )}

          <span className="font-bold uppercase">Finalitzat</span>
        </div>
      </header>

      {/* RESULTADO */}

      <div
        className="
          grid
          min-h-0
          flex-1
          items-center
        "
        style={{
          gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",

          gap: 8,

          padding: "8px 12px",
        }}
      >
        <EquipoResultado
          equipo={partido.equipo_local}
          origen={partido.origen_local}
          ganador={ganadorLocal}
          perdedor={ganadorVisitante}
          mostrarEscudos={mostrarEscudos}
          tamanoEscudo={tamanoEscudo}
        />

        <div
          className="
            flex
            shrink-0
            items-center
            justify-center
            gap-3
            font-extrabold
            tabular-nums
          "
        >
          <span
            style={{
              minWidth: tamanoResultado * 0.65,

              textAlign: "right",

              fontSize: tamanoResultado,

              color: ganadorLocal ? C.acento : C.texto,
            }}
          >
            {resultado.marcador_local ?? "—"}
          </span>

          <span
            style={{
              fontSize: 28,
              color: C.textoSuave,
            }}
          >
            –
          </span>

          <span
            style={{
              minWidth: tamanoResultado * 0.65,

              textAlign: "left",

              fontSize: tamanoResultado,

              color: ganadorVisitante ? C.acento : C.texto,
            }}
          >
            {resultado.marcador_visitante ?? "—"}
          </span>
        </div>

        <EquipoResultado
          equipo={partido.equipo_visitante}
          origen={partido.origen_visitante}
          ganador={ganadorVisitante}
          perdedor={ganadorLocal}
          visitante
          mostrarEscudos={mostrarEscudos}
          tamanoEscudo={tamanoEscudo}
        />
      </div>
    </article>
  );
}
