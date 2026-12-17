import { useEffect, useMemo, useState } from "react";

import type {
  DatosPantalla,
  ConfiguracionPantalla,
} from "@components/pantalla/tipos";

import {
  obtenerMarcadoresVisibles,
  obtenerProximaCaducidadMarcadores,
} from "@utils/pantalla/marcadores";

// ============================================================
// HOOK
// ============================================================

export default function useMarcadoresVisibles(
  datos: DatosPantalla,
  configuracion: ConfiguracionPantalla,
) {
  const [ahora, setAhora] = useState(() => Date.now());

  const retencion = configuracion.mantener_resultado_final_segundos;

  // ==========================================================
  // MARCADORES VISIBLES
  // ==========================================================

  const marcadores = useMemo(() => {
    return obtenerMarcadoresVisibles(
      datos,

      retencion,

      Math.max(ahora, Date.now()),
    );
  }, [datos, retencion, ahora]);

  // ==========================================================
  // CADUCIDAD DE RESULTADOS
  // ==========================================================

  useEffect(() => {
    const momentoActual = Date.now();

    const caducidad = obtenerProximaCaducidadMarcadores(
      datos,

      retencion,

      momentoActual,
    );

    if (caducidad === null) {
      return;
    }

    const espera = Math.max(0, caducidad - Date.now());

    const temporizador = window.setTimeout(
      () => {
        setAhora(Date.now());
      },

      espera + 50,
    );

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [datos, retencion, ahora]);

  return marcadores;
}
