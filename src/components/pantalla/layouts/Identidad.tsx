import { useState } from "react";

import type { DatosPantalla, ConfiguracionPantalla } from "../tipos";

import {
  COLORES_PANTALLA as C,
  PANTALLA_ANCHO,
  PANTALLA_ALTO,
  PANTALLA_MARGEN,
  PANTALLA_SEPARACION,
  PANTALLA_ALTURA_MINIMARCADORES,
} from "../../../const/Pantalla";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  datos: DatosPantalla;
  configuracion: ConfiguracionPantalla;
  mostrarMinimarcadores: boolean;

  // Se mantiene por compatibilidad con Pantalla.tsx.
  // El logo se obtiene directamente de datos.torneo.
  logo?: string | null;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function Identidad({ datos, mostrarMinimarcadores }: Props) {
  // ==========================================================
  // LOGO DEL TORNEO
  // ==========================================================

  const logoTorneo = datos.torneo.logo?.trim() || null;

  const [imagenError, setImagenError] = useState<string | null>(null);

  const mostrarLogo = Boolean(logoTorneo) && imagenError !== logoTorneo;

  // ==========================================================
  // DIMENSIONES
  // ==========================================================

  const reservaInferior = mostrarMinimarcadores
    ? PANTALLA_ALTURA_MINIMARCADORES + PANTALLA_SEPARACION
    : 0;

  const altoDisponible = PANTALLA_ALTO - PANTALLA_MARGEN * 2 - reservaInferior;

  const anchoDisponible = PANTALLA_ANCHO - PANTALLA_MARGEN * 2;

  const tamanoLogo = mostrarMinimarcadores ? 280 : 400;

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <section
      className="absolute inset-0 overflow-hidden"
      style={{
        background: `
          linear-gradient(
            135deg,
            ${C.fondo} 0%,
            #103247 55%,
            #124B50 100%
          )
        `,
      }}
    >
      {/* ====================================================
          DECORACIÓN DEL FONDO
      ==================================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          width: 900,
          height: 1600,
          top: -260,
          right: -400,
          backgroundColor: C.principal,
          opacity: 0.12,
          transform: "rotate(28deg)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          width: 350,
          height: 1600,
          top: -250,
          right: -100,
          backgroundColor: C.secundario,
          opacity: 0.06,
          transform: "rotate(28deg)",
        }}
      />

      {/* ====================================================
          LÍNEA SUPERIOR
      ==================================================== */}

      <div
        className="absolute left-0 right-0 top-0"
        style={{
          height: 8,
          backgroundColor: C.secundario,
        }}
      />

      {/* ====================================================
          CONTENIDO PRINCIPAL
      ==================================================== */}

      <div
        className="
          absolute
          flex
          flex-col
          items-center
          justify-center
          text-center
        "
        style={{
          top: PANTALLA_MARGEN,
          left: PANTALLA_MARGEN,
          width: anchoDisponible,
          height: altoDisponible,
          gap: mostrarMinimarcadores ? 24 : 36,
        }}
      >
        {/* IDENTIDAD GENERAL */}

        <span
          className="font-bold uppercase"
          style={{
            color: C.acento,
            fontSize: mostrarMinimarcadores ? 24 : 30,
            letterSpacing: "0.28em",
          }}
        >
          Esports IES Calvià
        </span>

        {/* ==================================================
            LOGO OFICIAL DEL TORNEO
        ================================================== */}

        {mostrarLogo && logoTorneo && (
          <div
            className="
              flex
              shrink-0
              items-center
              justify-center
            "
            style={{
              width: tamanoLogo,
              height: tamanoLogo,
            }}
          >
            <img
              key={logoTorneo}
              src={logoTorneo}
              alt={`Logo de ${datos.torneo.nombre}`}
              loading="eager"
              decoding="async"
              draggable={false}
              className="
                block
                h-full
                w-full
                object-contain
              "
              onError={() => {
                console.error(
                  "[PANTALLA] Error carregant el logo del torneig:",
                  logoTorneo,
                );

                setImagenError(logoTorneo);
              }}
            />
          </div>
        )}

        {/* ==================================================
            NOMBRE DEL TORNEO
        ================================================== */}

        <h1
          className="font-extrabold"
          style={{
            maxWidth: 1650,
            fontSize: mostrarMinimarcadores ? 72 : 100,
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
            color: C.texto,
            overflowWrap: "break-word",
          }}
        >
          {datos.torneo.nombre}
        </h1>

        {/* ==================================================
            SEPARADOR
        ================================================== */}

        <div
          style={{
            width: 120,
            height: 5,
            borderRadius: 999,
            backgroundColor: C.secundario,
          }}
        />

        {/* ==================================================
            EDICIÓN
        ================================================== */}

        <h2
          className="font-semibold"
          style={{
            fontSize: mostrarMinimarcadores ? 36 : 48,
            color: C.acento,
            lineHeight: 1.2,
          }}
        >
          {datos.edicion.nombre}
        </h2>

        {/* ==================================================
            SEDE
        ================================================== */}

        {datos.edicion.sede && (
          <p
            className="font-medium"
            style={{
              fontSize: mostrarMinimarcadores ? 24 : 30,
              color: C.textoSecundario,
            }}
          >
            {datos.edicion.sede}
          </p>
        )}
      </div>
    </section>
  );
}
