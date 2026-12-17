import type { EquipoPantalla, PartidoPantalla } from "../tipos";

import { COLORES_PANTALLA as C } from "../../../const/Pantalla";

import { obtenerNombreEquipo } from "@utils/pantalla/marcadores";

import { esPartidoEnDirecto } from "@utils/pantalla/rotacion";

import EscudoEquipo from "../marcadores/EscudoEquipo";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  partido: PartidoPantalla;
  ancho: number;
  alto: number;
  mostrarEscudos?: boolean;
  esFinal?: boolean;
};

type PropsEquipo = {
  equipo: EquipoPantalla | null;
  origen: string | null;
  puntuacion: number | null;
  ganador: boolean;
  perdedor: boolean;
  mostrarEscudos: boolean;
  tamanoTexto: number;
  tamanoEscudo: number;
};

// ============================================================
// EQUIPO
// ============================================================

function EquipoBracket({
  equipo,
  origen,
  puntuacion,
  ganador,
  perdedor,
  mostrarEscudos,
  tamanoTexto,
  tamanoEscudo,
}: PropsEquipo) {
  const nombre = obtenerNombreEquipo(equipo, origen);

  return (
    <div
      className="
        flex
        min-h-0
        min-w-0
        flex-1
        items-center
        gap-2
        overflow-hidden
        px-2
      "
      style={{
        backgroundColor: ganador ? `${C.principal}55` : "transparent",

        opacity: perdedor ? 0.65 : 1,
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
          truncate
          font-bold
          leading-tight
        "
        style={{
          fontSize: tamanoTexto,

          color: equipo ? C.texto : C.textoSuave,
        }}
      >
        {nombre}
      </span>

      <span
        className="
          shrink-0
          text-right
          font-extrabold
          tabular-nums
        "
        style={{
          minWidth: tamanoTexto * 1.4,

          fontSize: tamanoTexto + 3,

          color: ganador ? C.acento : C.texto,
        }}
      >
        {puntuacion ?? "—"}
      </span>
    </div>
  );
}

// ============================================================
// COMPONENTE
// ============================================================

export default function PartidoBracket({
  partido,
  ancho,
  alto,
  mostrarEscudos = true,
  esFinal = false,
}: Props) {
  const directo = esPartidoEnDirecto(partido);

  const finalizado = partido.estado === "FINALIZADO";

  const confirmado = partido.resultado?.confirmado === true;

  const ganadorID =
    finalizado && confirmado ? partido.resultado?.ganador_equipo_id : null;

  const ganadorLocal =
    Boolean(ganadorID) && ganadorID === partido.equipo_local?.id;

  const ganadorVisitante =
    Boolean(ganadorID) && ganadorID === partido.equipo_visitante?.id;

  const marcador = partido.marcador;

  // ==========================================================
  // RESULTADO
  // ==========================================================
  //
  // En el bracket mostramos el resultado global.
  // En voleibol son los sets ganados.
  //
  // Al finalizar tiene prioridad el resultado
  // oficial registrado en la competición.
  // ==========================================================

  const puntuacionLocal =
    finalizado && confirmado
      ? (partido.resultado?.marcador_local ?? null)
      : directo && marcador
        ? marcador.tipo === "SETS"
          ? (marcador.sets_local ?? null)
          : marcador.local
        : null;

  const puntuacionVisitante =
    finalizado && confirmado
      ? (partido.resultado?.marcador_visitante ?? null)
      : directo && marcador
        ? marcador.tipo === "SETS"
          ? (marcador.sets_visitante ?? null)
          : marcador.visitante
        : null;

  // ==========================================================
  // DIMENSIONES
  // ==========================================================

  const altoCabecera = Math.max(14, Math.min(26, alto * 0.23));

  const altoFila = (alto - altoCabecera) / 2;

  const tamanoTexto = Math.max(
    9,

    Math.min(21, ancho * 0.083, altoFila * 0.53),
  );

  const tamanoEscudo = Math.max(
    10,

    Math.min(30, altoFila - 6),
  );

  const colorBorde = directo ? C.secundario : esFinal ? C.oro : C.borde;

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
        width: ancho,

        height: alto,

        backgroundColor: C.tarjeta,

        borderRadius: 9,

        border: `${directo || esFinal ? 2 : 1}px solid ${colorBorde}`,
      }}
    >
      {/* Cabecera */}

      <div
        className="
          flex
          shrink-0
          items-center
          justify-between
          gap-2
          overflow-hidden
          px-2
        "
        style={{
          height: altoCabecera,

          backgroundColor: esFinal
            ? C.oro
            : directo
              ? C.principal
              : C.tarjetaSecundaria,

          color: esFinal ? C.fondo : C.textoSecundario,

          fontSize: Math.max(9, Math.min(15, altoCabecera * 0.65)),
        }}
      >
        <span
          className="
            min-w-0
            truncate
            font-bold
            uppercase
          "
        >
          {partido.codigo || partido.nombre || "Partit"}
        </span>

        {directo ? (
          <span
            className="
              flex
              shrink-0
              items-center
              gap-1
              font-bold
            "
          >
            <span
              className="rounded-full"
              style={{
                width: 7,
                height: 7,
                backgroundColor: esFinal ? C.fondo : C.acento,
              }}
            />
            EN DIRECTE
          </span>
        ) : finalizado ? (
          <span className="shrink-0">FINALITZAT</span>
        ) : partido.pista_nombre ? (
          <span className="truncate">{partido.pista_nombre}</span>
        ) : null}
      </div>

      {/* Equipo local */}

      <EquipoBracket
        equipo={partido.equipo_local}
        origen={partido.origen_local}
        puntuacion={puntuacionLocal}
        ganador={ganadorLocal}
        perdedor={ganadorVisitante}
        mostrarEscudos={mostrarEscudos}
        tamanoTexto={tamanoTexto}
        tamanoEscudo={tamanoEscudo}
      />

      <div
        className="shrink-0"
        style={{
          height: 1,
          backgroundColor: C.borde,
        }}
      />

      {/* Equipo visitante */}

      <EquipoBracket
        equipo={partido.equipo_visitante}
        origen={partido.origen_visitante}
        puntuacion={puntuacionVisitante}
        ganador={ganadorVisitante}
        perdedor={ganadorLocal}
        mostrarEscudos={mostrarEscudos}
        tamanoTexto={tamanoTexto}
        tamanoEscudo={tamanoEscudo}
      />
    </article>
  );
}
