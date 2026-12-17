import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReactNode } from "react";

import type {
  DatosPantalla,
  ConfiguracionPantalla,
  InstanciaLayoutPantalla,
  EstadoRotacionPantalla,
  TipoLayoutPantalla,
} from "./tipos";

import {
  generarCicloLayouts,
  obtenerLayoutsManuales,
} from "@utils/pantalla/rotacion";

// ============================================================
// TIPOS
// ============================================================

export type ControlesMotorLayouts = {
  estado: EstadoRotacionPantalla;

  layoutActual: InstanciaLayoutPantalla | null;

  layoutsCiclo: InstanciaLayoutPantalla[];

  layoutsManuales: InstanciaLayoutPantalla[];

  siguiente: () => void;

  anterior: () => void;

  pausar: () => void;

  reanudar: () => void;

  alternarPausa: () => void;

  reiniciar: () => void;

  seleccionarLayout: (id: string) => void;

  activarAutomatico: () => void;
};

type Props = {
  datos: DatosPantalla;

  configuracion: ConfiguracionPantalla;

  habilitarTeclado?: boolean;

  children: (controles: ControlesMotorLayouts) => ReactNode;
};

// ============================================================
// HELPERS
// ============================================================

function obtenerDuracion(layout: InstanciaLayoutPantalla | null): number {
  return Math.max(1, layout?.duracion_segundos ?? 8) * 1000;
}

function esElementoEditable(elemento: EventTarget | null): boolean {
  if (!(elemento instanceof HTMLElement)) {
    return false;
  }

  return (
    elemento.isContentEditable ||
    Boolean(
      elemento.closest("input, textarea, select, [contenteditable='true']"),
    )
  );
}

// ============================================================
// COMPONENTE
// ============================================================

export default function MotorLayouts({
  datos,
  configuracion,
  habilitarTeclado = true,
  children,
}: Props) {
  // ==========================================================
  // ESTADOS
  // ==========================================================

  const [ciclo, setCiclo] = useState(0);

  const [pausado, setPausado] = useState(configuracion.modo === "MANUAL");

  const [layoutFijado, setLayoutFijado] =
    useState<InstanciaLayoutPantalla | null>(null);

  const [layoutAutomaticoID, setLayoutAutomaticoID] = useState<string | null>(
    null,
  );

  const [restanteMs, setRestanteMs] = useState(0);

  // ==========================================================
  // REFERENCIAS DEL TEMPORIZADOR
  // ==========================================================

  const restanteRef = useRef(0);

  const vencimientoRef = useRef<number | null>(null);

  const layoutAnteriorRef = useRef<string | null>(null);

  const temporizadorRef = useRef<number | null>(null);

  // ==========================================================
  // LAYOUTS DISPONIBLES
  // ==========================================================

  const layoutsCiclo = useMemo(
    () => generarCicloLayouts(configuracion, datos, ciclo),

    [configuracion, datos, ciclo],
  );

  const layoutsManuales = useMemo(
    () => obtenerLayoutsManuales(configuracion, datos),

    [configuracion, datos],
  );

  // ==========================================================
  // LAYOUT AUTOMÁTICO ACTUAL
  // ==========================================================

  const indiceAutomatico = layoutsCiclo.findIndex(
    (layout) => layout.id === layoutAutomaticoID,
  );

  const layoutAutomatico =
    layoutsCiclo[indiceAutomatico] ?? layoutsCiclo[0] ?? null;

  // Si el layout está fijado, se conserva aunque
  // deje de tener datos disponibles temporalmente.

  const layoutActual = layoutFijado ?? layoutAutomatico;

  const indice = layoutsCiclo.findIndex(
    (layout) => layout.id === layoutActual?.id,
  );

  const rotacionPausada = pausado || layoutFijado !== null;

  // ==========================================================
  // TEMPORIZADOR
  // ==========================================================

  const detenerTemporizador = useCallback(() => {
    if (temporizadorRef.current !== null) {
      window.clearTimeout(temporizadorRef.current);

      temporizadorRef.current = null;
    }

    if (vencimientoRef.current !== null) {
      restanteRef.current = Math.max(
        0,
        vencimientoRef.current - performance.now(),
      );

      vencimientoRef.current = null;
    }

    setRestanteMs(restanteRef.current);
  }, []);

  const establecerDuracion = useCallback(
    (duracion: number) => {
      detenerTemporizador();

      restanteRef.current = duracion;

      setRestanteMs(duracion);
    },

    [detenerTemporizador],
  );

  // ==========================================================
  // NAVEGACIÓN
  // ==========================================================

  const navegar = useCallback(
    (direccion: 1 | -1) => {
      if (layoutsCiclo.length === 0) {
        return;
      }

      detenerTemporizador();

      const posicion = layoutsCiclo.findIndex(
        (layout) => layout.id === layoutActual?.id,
      );

      let nuevoIndice =
        posicion < 0
          ? direccion === 1
            ? 0
            : layoutsCiclo.length - 1
          : posicion + direccion;

      let nuevoCiclo = ciclo;

      if (nuevoIndice >= layoutsCiclo.length) {
        nuevoCiclo = ciclo + 1;

        nuevoIndice = 0;
      }

      if (nuevoIndice < 0) {
        nuevoCiclo = Math.max(0, ciclo - 1);

        const layoutsAnteriores = generarCicloLayouts(
          configuracion,
          datos,
          nuevoCiclo,
        );

        nuevoIndice = Math.max(0, layoutsAnteriores.length - 1);
      }

      const nuevosLayouts =
        nuevoCiclo === ciclo
          ? layoutsCiclo
          : generarCicloLayouts(configuracion, datos, nuevoCiclo);

      const siguienteLayout =
        nuevosLayouts[nuevoIndice] ?? nuevosLayouts[0] ?? null;

      setCiclo(nuevoCiclo);

      setLayoutAutomaticoID(siguienteLayout?.id ?? null);

      if (layoutFijado) {
        setLayoutFijado(siguienteLayout);
      }

      establecerDuracion(obtenerDuracion(siguienteLayout));
    },

    [
      ciclo,
      configuracion,
      datos,
      layoutsCiclo,
      layoutActual?.id,
      layoutFijado,
      detenerTemporizador,
      establecerDuracion,
    ],
  );

  const siguiente = useCallback(() => navegar(1), [navegar]);

  const anterior = useCallback(() => navegar(-1), [navegar]);

  // Evitar reiniciar el temporizador cuando
  // cambian los datos de Supabase.

  const siguienteRef = useRef(siguiente);

  useEffect(() => {
    siguienteRef.current = siguiente;
  }, [siguiente]);

  // ==========================================================
  // SINCRONIZAR LAYOUT AUTOMÁTICO
  // ==========================================================

  useEffect(() => {
    const id = layoutAutomatico?.id ?? null;

    if (layoutAutomaticoID !== id) {
      setLayoutAutomaticoID(id);
    }
  }, [layoutAutomatico?.id, layoutAutomaticoID]);

  // ==========================================================
  // CAMBIO REAL DE LAYOUT
  // ==========================================================

  const layoutActualID = layoutActual?.id ?? null;

  const duracionActual = obtenerDuracion(layoutActual);

  useEffect(() => {
    if (layoutAnteriorRef.current === layoutActualID) {
      return;
    }

    layoutAnteriorRef.current = layoutActualID;

    establecerDuracion(duracionActual);
  }, [layoutActualID, duracionActual, establecerDuracion]);

  // ==========================================================
  // ROTACIÓN AUTOMÁTICA
  // ==========================================================

  useEffect(() => {
    if (rotacionPausada || !layoutActualID) {
      return;
    }

    const duracion = Math.max(0, restanteRef.current);

    vencimientoRef.current = performance.now() + duracion;

    temporizadorRef.current = window.setTimeout(() => {
      temporizadorRef.current = null;

      vencimientoRef.current = null;

      restanteRef.current = 0;

      siguienteRef.current();
    }, duracion);

    return () => {
      detenerTemporizador();
    };
  }, [rotacionPausada, layoutActualID, ciclo, detenerTemporizador]);

  // ==========================================================
  // CONTADOR LOCAL
  // ==========================================================
  //
  // Este intervalo es exclusivamente visual.
  // No realiza fetch ni consultas a Supabase.
  // ==========================================================

  useEffect(() => {
    if (rotacionPausada || !layoutActualID) {
      return;
    }

    const intervalo = window.setInterval(
      () => {
        if (vencimientoRef.current === null) {
          return;
        }

        setRestanteMs(Math.max(0, vencimientoRef.current - performance.now()));
      },

      250,
    );

    return () => {
      window.clearInterval(intervalo);
    };
  }, [rotacionPausada, layoutActualID]);

  // ==========================================================
  // PAUSAR
  // ==========================================================

  const pausar = useCallback(() => {
    detenerTemporizador();

    if (layoutActual) {
      setLayoutFijado(layoutActual);
    }

    setPausado(true);
  }, [layoutActual, detenerTemporizador]);

  // ==========================================================
  // REANUDAR
  // ==========================================================

  const reanudar = useCallback(() => {
    if (layoutFijado) {
      const equivalente = layoutsCiclo.find(
        (layout) => layout.id === layoutFijado.id,
      );

      if (equivalente) {
        setLayoutAutomaticoID(equivalente.id);
      } else {
        const primero = layoutsCiclo[0] ?? null;

        setLayoutAutomaticoID(primero?.id ?? null);

        establecerDuracion(obtenerDuracion(primero));
      }
    }

    setLayoutFijado(null);

    setPausado(false);
  }, [layoutFijado, layoutsCiclo, establecerDuracion]);

  const alternarPausa = useCallback(() => {
    if (rotacionPausada) {
      reanudar();
    } else {
      pausar();
    }
  }, [rotacionPausada, pausar, reanudar]);

  // ==========================================================
  // SELECCIÓN MANUAL
  // ==========================================================

  const seleccionarLayout = useCallback(
    (id: string) => {
      const layout =
        layoutsManuales.find((elemento) => elemento.id === id) ??
        layoutsCiclo.find((elemento) => elemento.id === id);

      if (!layout) {
        return;
      }

      establecerDuracion(obtenerDuracion(layout));

      setLayoutFijado(layout);

      setPausado(true);
    },

    [layoutsManuales, layoutsCiclo, establecerDuracion],
  );

  // ==========================================================
  // SELECCIONAR POR TIPO
  // ==========================================================

  const seleccionarTipo = useCallback(
    (tipo: TipoLayoutPantalla) => {
      const disponibles = layoutsManuales.filter(
        (layout) => layout.tipo === tipo,
      );

      if (disponibles.length === 0) {
        return;
      }

      const esBracket = tipo === "BRACKET" || tipo === "MARCADOR_BRACKET";

      if (esBracket && layoutActual?.tipo === tipo) {
        const posicion = disponibles.findIndex(
          (layout) => layout.id === layoutActual.id,
        );

        const siguienteIndice = (posicion + 1) % disponibles.length;

        seleccionarLayout(disponibles[siguienteIndice].id);

        return;
      }

      seleccionarLayout(disponibles[0].id);
    },

    [layoutsManuales, layoutActual, seleccionarLayout],
  );

  // ==========================================================
  // REINICIAR
  // ==========================================================

  const reiniciar = useCallback(() => {
    const layouts = generarCicloLayouts(configuracion, datos, 0);

    const primero = layouts[0] ?? null;

    setCiclo(0);

    setLayoutFijado(null);

    setPausado(false);

    setLayoutAutomaticoID(primero?.id ?? null);

    establecerDuracion(obtenerDuracion(primero));
  }, [configuracion, datos, establecerDuracion]);

  const activarAutomatico = reanudar;

  // ==========================================================
  // PANTALLA COMPLETA
  // ==========================================================

  const alternarPantallaCompleta = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.warn(
        "[PANTALLA] No se ha podido cambiar el modo de pantalla completa",
        error,
      );
    }
  }, []);

  // ==========================================================
  // ATAJOS DE TECLADO
  // ==========================================================

  useEffect(() => {
    if (!habilitarTeclado) {
      return;
    }

    function gestionarTeclado(evento: KeyboardEvent) {
      if (
        evento.repeat ||
        evento.ctrlKey ||
        evento.altKey ||
        evento.metaKey ||
        esElementoEditable(evento.target)
      ) {
        return;
      }

      switch (evento.key.toLowerCase()) {
        case " ":
          evento.preventDefault();

          alternarPausa();

          break;

        case "arrowright":
          evento.preventDefault();

          siguiente();

          break;

        case "arrowleft":
          evento.preventDefault();

          anterior();

          break;

        case "m":
          evento.preventDefault();

          seleccionarTipo("MARCADOR");

          break;

        case "c":
          evento.preventDefault();

          seleccionarTipo("BRACKET");

          break;

        case "b":
          evento.preventDefault();

          seleccionarTipo("MARCADOR_BRACKET");

          break;

        case "p":
          evento.preventDefault();

          seleccionarTipo("PROXIMOS_PARTIDOS");

          break;

        case "u":
          evento.preventDefault();

          seleccionarTipo("ULTIMOS_RESULTADOS");

          break;

        case "i":
          evento.preventDefault();

          seleccionarTipo("IDENTIDAD");

          break;

        case "a":
          evento.preventDefault();

          activarAutomatico();

          break;

        case "r":
          evento.preventDefault();

          reiniciar();

          break;

        case "f":
          evento.preventDefault();

          void alternarPantallaCompleta();

          break;

        default:
          break;
      }
    }

    window.addEventListener("keydown", gestionarTeclado);

    return () => {
      window.removeEventListener("keydown", gestionarTeclado);
    };
  }, [
    habilitarTeclado,
    alternarPausa,
    siguiente,
    anterior,
    seleccionarTipo,
    activarAutomatico,
    reiniciar,
    alternarPantallaCompleta,
  ]);

  // ==========================================================
  // ESTADO DEL MOTOR
  // ==========================================================

  const estado: EstadoRotacionPantalla = {
    ciclo,

    indice: Math.max(0, indice),

    pausado: rotacionPausada,

    layout_actual: layoutActual,

    segundos_restantes: Math.ceil(restanteMs / 1000),
  };

  // ==========================================================
  // RENDERIZADO
  // ==========================================================

  return (
    <>
      {children({
        estado,
        layoutActual,
        layoutsCiclo,
        layoutsManuales,
        siguiente,
        anterior,
        pausar,
        reanudar,
        alternarPausa,
        reiniciar,
        seleccionarLayout,
        activarAutomatico,
      })}
    </>
  );
}
