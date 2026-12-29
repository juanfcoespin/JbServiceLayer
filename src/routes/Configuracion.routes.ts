import { Router } from "express";
import { ApikeyController } from "../modules/Configuracion/Apikey/Apikey.controller";

export const ConfiguracionRouter = Router();
const apikeyController = new ApikeyController();

// Generación rápida de API Key (existente)
ConfiguracionRouter.get("/generate-api-key", apikeyController.generateApiKey);

// Gestión de API Keys
ConfiguracionRouter.get("/apikeys", apikeyController.findAllApikeys);
ConfiguracionRouter.post("/apikeys", apikeyController.createApikey);
ConfiguracionRouter.post("/apikeys/validate", apikeyController.validateApikey);
ConfiguracionRouter.get("/apikeys/hash/:keyHash", apikeyController.findApikey);
ConfiguracionRouter.get("/apikeys/:id", apikeyController.findApikeyById);
ConfiguracionRouter.patch("/apikeys/:id/revoke", apikeyController.revokeApikey);
ConfiguracionRouter.patch("/apikeys/:id", apikeyController.updateApikey);
ConfiguracionRouter.delete("/apikeys/:id", apikeyController.deleteApikey);