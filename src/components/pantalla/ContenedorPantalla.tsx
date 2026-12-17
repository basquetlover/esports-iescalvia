import { useEffect, useRef, useState } from "react";

import type { ReactNode } from "react";

import {
  PANTALLA_ANCHO,
  PANTALLA_ALTO,
  COLORES_PANTALLA,
} from "../../const/Pantalla";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  children: ReactNode;

  ocultarCursor?: boolean;
};

// ============================================================
// COMPONENTE
// ============================================================

export default function ContenedorPantalla({
  children,
  ocultarCursor = true,
}: Props) {
  const contenedorRef = useRef<HTMLDivElement>(null);

  const [escala, setEscala] = useState(1);

  // ========================================================
  // ESCALADO
  // ========================================================

  useEffect(() => {
    const contenedor = contenedorRef.current;

    if (!contenedor) {
      return;
    }

    function actualizarEscala() {
      if (!contenedor) {
        return;
      }

      const ancho = contenedor.clientWidth;

      const alto = contenedor.clientHeight;

      if (ancho <= 0 || alto <= 0) {
        return;
      }

      const escalaHorizontal = ancho / PANTALLA_ANCHO;

      const escalaVertical = alto / PANTALLA_ALTO;

      const nuevaEscala = Math.min(escalaHorizontal, escalaVertical);

      setEscala(nuevaEscala);
    }

    actualizarEscala();

    const observador = new ResizeObserver(actualizarEscala);

    observador.observe(contenedor);

    return () => {
      observador.disconnect();
    };
  }, []);

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <div
      ref={contenedorRef}
      className="
        fixed
        inset-0
        h-full
        w-full
        overflow-hidden
        bg-black
      "
    >
      <div
        className="
          pantalla-led
          absolute
          left-1/2
          top-1/2
          origin-center
          overflow-hidden
          isolate
          text-white
        "
        style={{
          width: PANTALLA_ANCHO,

          height: PANTALLA_ALTO,

          backgroundColor: COLORES_PANTALLA.fondo,

          transform: `translate(-50%, -50%) scale(${escala})`,

          cursor: ocultarCursor ? "none" : "default",
        }}
      >
        {children}
      </div>
    </div>
  );
}
