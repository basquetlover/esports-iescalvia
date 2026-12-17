import { useCallback, useEffect, useRef, useState } from "react";

import { useRealtimeBroadcast } from "@components/realtime/SupabaseRealtime";

import type { DatosPantalla } from "@components/pantalla/tipos";

// ============================================================
// TIPOS
// ============================================================

type Props = {
  edicionID: string;

  datosIniciales: DatosPantalla;

  endpoint: string;
};

type RespuestaDatosPantalla = {
  datos: DatosPantalla;
};

// ============================================================
// HOOK
// ============================================================

export default function useDatosPantalla({
  edicionID,
  datosIniciales,
  endpoint,
}: Props) {
  const [datos, setDatos] = useState<DatosPantalla>(datosIniciales);

  const [actualizando, setActualizando] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const activoRef = useRef(false);

  const peticionRef = useRef<AbortController | null>(null);

  const pendienteRef = useRef(false);

  const generacionRef = useRef(0);

  // ==========================================================
  // CICLO DE VIDA
  // ==========================================================

  useEffect(() => {
    activoRef.current = true;

    generacionRef.current += 1;

    pendienteRef.current = false;

    setDatos(datosIniciales);

    setActualizando(false);

    setError(null);

    return () => {
      activoRef.current = false;

      generacionRef.current += 1;

      pendienteRef.current = false;

      peticionRef.current?.abort();

      peticionRef.current = null;
    };
  }, [edicionID, endpoint, datosIniciales]);

  // ==========================================================
  // ACTUALIZAR DATOS
  // ==========================================================

  const actualizarDatos = useCallback(async () => {
    if (!activoRef.current) {
      return;
    }

    // Si existe una petición en curso,
    // dejamos pendiente una actualización.

    if (peticionRef.current) {
      pendienteRef.current = true;

      return;
    }

    const generacion = generacionRef.current;

    const sigueActivo = () =>
      activoRef.current && generacionRef.current === generacion;

    setActualizando(true);

    try {
      do {
        pendienteRef.current = false;

        const controlador = new AbortController();

        peticionRef.current = controlador;

        try {
          const respuesta = await fetch(endpoint, {
            method: "GET",

            cache: "no-store",

            credentials: "same-origin",

            signal: controlador.signal,

            headers: {
              Accept: "application/json",
            },
          });

          if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
          }

          const contenido = (await respuesta.json()) as RespuestaDatosPantalla;

          if (!contenido.datos || contenido.datos.edicion?.id !== edicionID) {
            throw new Error("Les dades de l'edició no són vàlides");
          }

          if (sigueActivo()) {
            setDatos(contenido.datos);

            setError(null);
          }
        } catch (errorPeticion) {
          if (controlador.signal.aborted || !sigueActivo()) {
            return;
          }

          console.error(
            "[PANTALLA] Error actualitzant les dades:",
            errorPeticion,
          );

          setError("No s'han pogut actualitzar les dades");

          // Conservamos los últimos datos válidos.
        } finally {
          if (peticionRef.current === controlador) {
            peticionRef.current = null;
          }
        }
      } while (sigueActivo() && pendienteRef.current);
    } finally {
      if (sigueActivo()) {
        setActualizando(false);
      }
    }
  }, [edicionID, endpoint]);

  // ==========================================================
  // SUPABASE REALTIME
  // ==========================================================

  const estadoRealtime = useRealtimeBroadcast({
    canal: edicionID ? `actes-actives-edicio-${edicionID}` : "",

    evento: "actualitzada",

    onCambio: () => {
      void actualizarDatos();
    },
  });

  // ==========================================================
  // RESULTADO
  // ==========================================================

  return {
    datos,

    actualizando,

    error,

    estadoRealtime,

    actualizarDatos,
  };
}
