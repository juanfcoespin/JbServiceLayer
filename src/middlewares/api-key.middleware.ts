import type { RequestHandler } from "express";
import { ApikeyBusiness } from "../modules/Configuracion/Apikey/Apikey.business";

const apikeyBusiness = new ApikeyBusiness();

// Rutas públicas que no requieren autenticación por API Key
const PUBLIC_PATHS = ["/", "/openapi.json", "/metrics"];

export const apiKeyMiddleware: RequestHandler = async (req, res, next) => {
  // Permitir acceso a la documentación y endpoints públicos
  if (PUBLIC_PATHS.includes(req.path) || req.path.startsWith("/docs")) {
    return next();
  }

  try {
    const apiKey = req.header("x-api-key")?.trim();

    if (!apiKey) {
      res.status(401).json({
        message: "❌ Acceso no autorizado: APIKey es requerido",
      });
      return;
    }

    const apiKeyRecord = await apikeyBusiness.validateApikey(apiKey);

    if (!apiKeyRecord) {
      res.status(401).json({
        message: "❌ Acceso denegado: APIKey inválida, revocada o expirada",
      });
      return;
    }

    res.locals.apiKey = apiKeyRecord;

    const rawIp =
      req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
      req.ip ||
      req.socket.remoteAddress ||
      null;
    const clientIp = rawIp ? rawIp.slice(0, 45) : null;

    apikeyBusiness.registrarUso(apiKeyRecord.ID, clientIp).catch((err) => {
      console.error("⚠️ Error registrando último uso de APIKey:", err);
    });

    console.info(`🔑 APIKey [${apiKeyRecord.NOMBRE} / ${apiKeyRecord.KEY_PREFIX}] validada para [${req.method}] ${req.originalUrl}`);
    next();
  } catch (error) {
    console.error("❌ Error interno validando APIKey:", error);
    res.status(500).json({
      message: "❌ Error interno al validar la APIKey",
    });
  }
};
