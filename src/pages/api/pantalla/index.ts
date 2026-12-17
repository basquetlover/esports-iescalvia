import type { APIRoute } from "astro";

import { obtenerDatosPantalla } from "@utils/pantalla/datosPantalla";

export const prerender = false;

// ============================================================
// CONSTANTES
// ============================================================

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ============================================================
// RESPUESTAS
// ============================================================

function responder(datos: Record<string, unknown>, status = 200): Response {
  return Response.json(datos, {
    status,

    headers: {
      "Cache-Control": "private, no-store, no-cache, must-revalidate",
    },
  });
}

// ============================================================
// GET
// ============================================================

export const GET: APIRoute = async ({ url }) => {
  try {
    const torneoID = url.searchParams.get("torneoID")?.trim().toLowerCase();

    const edicionID = url.searchParams.get("edicionID")?.trim().toLowerCase();

    // ========================================================
    // VALIDACIONES
    // ========================================================

    if (!torneoID || !UUID.test(torneoID)) {
      return responder(
        {
          success: false,

          mensaje: "L'identificador del torneig no és vàlid.",
        },
        400,
      );
    }

    if (!edicionID || !UUID.test(edicionID)) {
      return responder(
        {
          success: false,

          mensaje: "L'identificador de l'edició no és vàlid.",
        },
        400,
      );
    }

    // ========================================================
    // DATOS
    // ========================================================

    const datos = await obtenerDatosPantalla(torneoID, edicionID);

    if (!datos) {
      return responder(
        {
          success: false,

          mensaje: "No s'ha trobat el torneig o l'edició.",
        },
        404,
      );
    }

    return responder({
      success: true,

      datos,
    });
  } catch (error) {
    console.error("[PANTALLA] Error carregant les dades:", error);

    return responder(
      {
        success: false,

        mensaje: "No s'han pogut carregar les dades de la pantalla.",
      },
      500,
    );
  }
};
