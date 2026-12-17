import type {
  PartidoPantalla,
  EquipoPantalla,
  MarcadorPantalla,
} from "../tipos";

import { COLORES_PANTALLA as C } from "../../../const/Pantalla";

import {
  obtenerNombreEquipo,
  obtenerTextoEstadoPartido,
  obtenerTextoPeriodo,
  obtenerSetsFinalizados,
} from "@utils/pantalla/marcadores";

import EscudoEquipo from "./EscudoEquipo";

// ============================================================
// TIPOS
// ============================================================

type VarianteMarcador = "DOBLE" | "INDIVIDUAL";

type LadoEquipo = "LOCAL" | "VISITANTE";

type Props = {
  partido: PartidoPantalla;

  nombrePista?: string | null;

  variante?: VarianteMarcador;

  mostrarEscudos?: boolean;

  destacado?: boolean;
};

type PropsEquipo = {
  equipo: EquipoPantalla | null;

  origen?: string | null;

  marcador: MarcadorPantalla | null;

  lado: LadoEquipo;

  variante: VarianteMarcador;

  mostrarEscudos: boolean;
};

// ============================================================
// DATO SECUNDARIO
// ============================================================

function DatoSecundario({
  nombre,
  valor,
  color = C.texto,
}: {
  nombre: string;
  valor?: number | null;
  color?: string;
}) {
  if (valor == null) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1">
      <span
        className="
          text-[22px]
          font-semibold
          uppercase
        "
        style={{
          color: C.textoSuave,
        }}
      >
        {nombre}
      </span>

      <span
        className="
          text-[40px]
          font-extrabold
          leading-none
        "
        style={{ color }}
      >
        {valor}
      </span>
    </div>
  );
}

// ============================================================
// DATOS SECUNDARIOS DEL EQUIPO
// ============================================================

function DatosEquipo({
  marcador,
  lado,
}: {
  marcador: MarcadorPantalla | null;
  lado: LadoEquipo;
}) {
  if (!marcador) {
    return null;
  }

  const local = lado === "LOCAL";

  if (marcador.tipo === "SETS") {
    return (
      <DatoSecundario
        nombre="Sets guanyats"
        valor={local ? marcador.sets_local : marcador.sets_visitante}
        color={C.acento}
      />
    );
  }

  if (marcador.tipo === "GOLES") {
    return (
      <>
        <DatoSecundario
          nombre="Grogues"
          valor={
            local ? marcador.amarillas_local : marcador.amarillas_visitante
          }
          color="#FBBF24"
        />

        <DatoSecundario
          nombre="Vermelles"
          valor={local ? marcador.rojas_local : marcador.rojas_visitante}
          color="#F87171"
        />
      </>
    );
  }

  return null;
}

// ============================================================
// EQUIPO
// ============================================================

function EquipoMarcador({
  equipo,
  origen,
  marcador,
  lado,
  variante,
  mostrarEscudos,
}: PropsEquipo) {
  const local = lado === "LOCAL";

  const individual = variante === "INDIVIDUAL";

  const nombre = obtenerNombreEquipo(equipo, origen);

  const puntuacion = marcador
    ? local
      ? marcador.local
      : marcador.visitante
    : null;

  const colorEquipo = local ? C.principal : "#42677C";

  const tamanoNombre = individual
    ? nombre.length > 24
      ? 46
      : 62
    : nombre.length > 24
      ? 32
      : 44;

  const tieneDatosSecundarios =
    marcador?.tipo === "SETS" || marcador?.tipo === "GOLES";

  return (
    <div
      className="
        relative
        flex
        min-h-0
        min-w-0
        flex-1
        overflow-hidden
        rounded-[14px]
      "
      style={{
        backgroundColor: C.tarjetaSecundaria,

        flexDirection: individual ? "column" : "row",

        alignItems: "center",

        justifyContent: individual ? "space-evenly" : "space-between",

        padding: individual ? 32 : 24,

        gap: individual ? 12 : 20,
      }}
    >
      {/* Escudo */}

      <EscudoEquipo
        nombre={nombre}
        escudo={equipo?.escudo}
        tamano={individual ? 144 : 108}
        color={colorEquipo}
        mostrar={mostrarEscudos}
      />

      {/* Información del equipo */}

      <div
        className="
          flex
          min-w-0
          flex-col
          justify-center
          gap-4
        "
        style={{
          flex: individual ? "none" : 1,

          alignItems: individual ? "center" : "flex-start",

          textAlign: individual ? "center" : "left",

          width: individual ? "100%" : undefined,
        }}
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
            fontSize: tamanoNombre,
          }}
        >
          {nombre}
        </span>

        {!individual && tieneDatosSecundarios && (
          <div
            className="
                flex
                flex-wrap
                items-center
                gap-x-8
                gap-y-3
              "
          >
            <DatosEquipo marcador={marcador} lado={lado} />
          </div>
        )}
      </div>

      {/* Puntuación principal */}

      <div
        className="
          shrink-0
          text-center
          font-black
          leading-none
          tabular-nums
        "
        style={{
          fontSize: individual
            ? (puntuacion ?? 0) >= 100
              ? 250
              : 320
            : (puntuacion ?? 0) >= 100
              ? 125
              : 184,

          minWidth: individual ? undefined : 220,
        }}
      >
        {puntuacion ?? "—"}
      </div>

      {/* Datos secundarios individuales */}

      {individual && tieneDatosSecundarios && (
        <div
          className="
              flex
              min-h-[85px]
              items-center
              justify-center
              gap-10
            "
        >
          <DatosEquipo marcador={marcador} lado={lado} />
        </div>
      )}
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function Marcador({
  partido,
  nombrePista,
  variante = "DOBLE",
  mostrarEscudos = true,
  destacado = false,
}: Props) {
  const individual = variante === "INDIVIDUAL";

  const marcador = partido.marcador;

  const periodo = obtenerTextoPeriodo(marcador);

  const setsFinalizados = obtenerSetsFinalizados(marcador);

  const finalizado = partido.estado === "FINALIZADO";

  const pausado = String(partido.estado) === "PAUSADO";

  const colorEstado = finalizado
    ? C.textoSuave
    : pausado
      ? C.preparacion
      : C.acento;

  const faseRonda = [partido.ronda_nombre, partido.fase_nombre]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className="
        flex
        h-full
        min-h-0
        min-w-0
        flex-col
        overflow-hidden
        rounded-[18px]
      "
      style={{
        backgroundColor: C.superficie,
      }}
    >
      {/* Cabecera */}

      <div
        className="
          flex
          shrink-0
          items-center
          justify-between
          gap-6
          px-9
        "
        style={{
          height: individual ? 82 : 100,

          backgroundColor: destacado ? C.oro : C.principal,

          color: destacado ? C.fondo : C.texto,
        }}
      >
        <span
          className="
            truncate
            text-[42px]
            font-extrabold
            uppercase
          "
        >
          {nombrePista || partido.pista_nombre || "Partit"}
        </span>

        <div
          className="
            flex
            shrink-0
            items-center
            gap-4
          "
        >
          <span
            className="
              h-[15px]
              w-[15px]
              rounded-full
            "
            style={{
              backgroundColor: destacado ? C.fondo : colorEstado,
            }}
          />

          <span
            className="
              text-[27px]
              font-bold
              uppercase
            "
          >
            {obtenerTextoEstadoPartido(partido)}
          </span>
        </div>
      </div>

      {/* Bracket y ronda */}

      {faseRonda && (
        <div
          className="
            flex
            shrink-0
            items-center
            justify-center
            px-6
            text-center
          "
          style={{ height: 74 }}
        >
          <span
            className="
              line-clamp-2
              text-[29px]
              font-semibold
              uppercase
              leading-tight
            "
            style={{
              color: C.textoSecundario,
            }}
          >
            {faseRonda}
          </span>
        </div>
      )}

      {/* Equipos */}

      <div
        className="
          flex
          min-h-0
          flex-1
          gap-6
          px-7
        "
        style={{
          flexDirection: individual ? "row" : "column",

          paddingTop: faseRonda ? 0 : 24,
        }}
      >
        <EquipoMarcador
          equipo={partido.equipo_local}
          origen={partido.origen_local}
          marcador={marcador}
          lado="LOCAL"
          variante={variante}
          mostrarEscudos={mostrarEscudos}
        />

        <EquipoMarcador
          equipo={partido.equipo_visitante}
          origen={partido.origen_visitante}
          marcador={marcador}
          lado="VISITANTE"
          variante={variante}
          mostrarEscudos={mostrarEscudos}
        />
      </div>

      {/* Información inferior */}

      <div
        className="
          flex
          shrink-0
          items-center
          justify-between
          gap-6
          px-9
        "
        style={{
          minHeight: 112,
        }}
      >
        <span
          className="
            shrink-0
            text-[34px]
            font-extrabold
            uppercase
          "
        >
          {finalizado ? "Resultat final" : (periodo ?? "")}
        </span>

        <div
          className="
            flex
            flex-wrap
            justify-end
            gap-5
          "
        >
          {setsFinalizados.map((set) => (
            <div
              key={set.numero}
              className="
                flex
                flex-col
                items-center
              "
            >
              <span
                className="
                  text-[20px]
                  font-medium
                  uppercase
                "
                style={{
                  color: C.textoSuave,
                }}
              >
                {set.tipo === "EXTRA" ? "Extra set" : `Set ${set.numero}`}
              </span>

              <span
                className="
                  text-[29px]
                  font-bold
                "
              >
                {set.local} — {set.visitante}
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
