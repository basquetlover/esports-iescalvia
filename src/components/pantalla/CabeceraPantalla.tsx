import { useEffect, useState } from "react";

import type { TorneoPantalla, EdicionPantalla } from "./tipos";

import {
  COLORES_PANTALLA,
  PANTALLA_MARGEN,
  PANTALLA_ALTURA_CABECERA,
} from "../../const/Pantalla";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  torneo: TorneoPantalla;

  edicion: EdicionPantalla;

  titulo?: string | null;

  mostrarReloj?: boolean;

  destacado?: boolean;
};

// ============================================================
// HELPERS
// ============================================================

function obtenerHoraActual() {
  return new Intl.DateTimeFormat("ca-ES", {
    hour: "2-digit",

    minute: "2-digit",

    hour12: false,

    timeZone: "Europe/Madrid",
  }).format(new Date());
}

// ============================================================
// COMPONENTE
// ============================================================

export default function CabeceraPantalla({
  torneo,
  edicion,
  titulo = null,
  mostrarReloj = true,
  destacado = false,
}: Props) {
  const [hora, setHora] = useState("");

  // ============================================================
  // RELOJ
  // ============================================================

  useEffect(() => {
    if (!mostrarReloj) {
      return;
    }

    const actualizar = () => {
      setHora(obtenerHoraActual());
    };

    actualizar();

    const intervalo = window.setInterval(actualizar, 1000);

    return () => {
      window.clearInterval(intervalo);
    };
  }, [mostrarReloj]);

  const colorAcento = destacado
    ? COLORES_PANTALLA.oro
    : COLORES_PANTALLA.acento;

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <header
      className="
        relative
        grid
        w-full
        shrink-0
        items-center
      "
      style={{
        height: PANTALLA_ALTURA_CABECERA,

        paddingLeft: PANTALLA_MARGEN,

        paddingRight: PANTALLA_MARGEN,

        paddingTop: 8,

        gridTemplateColumns: "1fr 1.5fr 1fr",
      }}
    >
      {/* Línea superior */}

      <div
        className="
          absolute
          inset-x-0
          top-0
          h-2
        "
        style={{
          backgroundColor: destacado
            ? COLORES_PANTALLA.oro
            : COLORES_PANTALLA.secundario,
        }}
      />

      {/* Torneo */}

      <div
        className="
          flex
          min-w-0
          flex-col
          justify-center
          gap-2
        "
      >
        <span
          className="
            truncate
            text-[26px]
            font-bold
            uppercase
            tracking-wide
          "
          style={{
            color: colorAcento,
          }}
        >
          Esports IES Calvià
        </span>

        <span
          className="
            truncate
            text-[34px]
            font-bold
            uppercase
            leading-tight
          "
        >
          {torneo.nombre}
        </span>
      </div>

      {/* Título del layout */}

      <div
        className="
          flex
          min-w-0
          items-center
          justify-center
          px-6
          text-center
        "
      >
        {titulo && (
          <h1
            className="
              text-[52px]
              font-extrabold
              uppercase
              leading-tight
            "
            style={{
              color: destacado ? COLORES_PANTALLA.oro : COLORES_PANTALLA.texto,
            }}
          >
            {titulo}
          </h1>
        )}
      </div>

      {/* Hora y edición */}

      <div
        className="
          flex
          min-w-0
          flex-col
          items-end
          justify-center
          gap-1
          text-right
        "
      >
        {mostrarReloj && (
          <span
            className="
              text-[44px]
              font-bold
              leading-none
              tabular-nums
            "
          >
            {hora}
          </span>
        )}

        <span
          className="
            max-w-full
            truncate
            text-[25px]
            font-medium
            uppercase
          "
          style={{
            color: COLORES_PANTALLA.textoSuave,
          }}
        >
          {edicion.nombre}
        </span>
      </div>
    </header>
  );
}
