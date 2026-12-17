import { useState } from "react";

import { COLORES_PANTALLA } from "../../../const/Pantalla";

import { obtenerInicialesEquipo } from "@utils/pantalla/marcadores";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  nombre: string;

  escudo?: string | null;

  tamano?: number;

  color?: string;

  mostrar?: boolean;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function EscudoEquipo({
  nombre,
  escudo,
  tamano = 108,
  color = COLORES_PANTALLA.principal,
  mostrar = true,
}: Props) {
  const [imagenFallida, setImagenFallida] = useState<string | null>(null);

  if (!mostrar) {
    return null;
  }

  const urlEscudo = escudo?.trim() || null;

  const mostrarImagen = urlEscudo !== null && imagenFallida !== urlEscudo;

  return (
    <div
      className="
        relative
        flex
        shrink-0
        items-center
        justify-center
        overflow-hidden
      "
      style={{
        width: tamano,

        height: tamano,
      }}
    >
      {mostrarImagen ? (
        <img
          src={urlEscudo}
          alt=""
          draggable={false}
          loading="eager"
          className="
            h-full
            w-full
            object-contain
          "
          onError={() => {
            setImagenFallida(urlEscudo);
          }}
        />
      ) : (
        <div
          className="
            flex
            h-full
            w-full
            items-center
            justify-center
            font-extrabold
            text-white
          "
          style={{
            backgroundColor: color,

            fontSize: tamano * 0.38,

            clipPath: "polygon(5% 0%, 95% 0%, 95% 65%, 50% 100%, 5% 65%)",

            paddingBottom: tamano * 0.12,
          }}
        >
          {obtenerInicialesEquipo(nombre)}
        </div>
      )}
    </div>
  );
}
