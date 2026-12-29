import type { Request, Response } from "express";
import { ApikeyBusiness } from "./Apikey.business";

export class ApikeyController {
    constructor(private apikeyBusiness: ApikeyBusiness = new ApikeyBusiness()) { }

    private parseId(rawId: unknown): number | null {
        if (rawId === undefined || rawId === null || rawId === "") {
            return null;
        }
        const id = Number(rawId);
        return Number.isInteger(id) && id > 0 ? id : null;
    }

    generateApiKey = async (_req: Request, res: Response) => {
        try {
            const apikey = this.apikeyBusiness.generateApiKey();
            console.info("✅ Apikey obtenida exitosamente");
            res.status(200).json({
                message: "getApikey",
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: obteniendo Apikey ", error);
            res.status(500).json({
                message: "❌ Error al obtener la Apikey",
                error: message,
            });
        }
    };

    //create
    createApikey = async (req: Request, res: Response) => {
        try {
            const nombre = req.body?.nombre;
            if (!nombre || typeof nombre !== "string" || nombre.trim() === "") {
                res.status(400).json({
                    message: "❌ El campo nombre es requerido",
                });
                return;
            }

            const apikey = await this.apikeyBusiness.createApikey(req.body);
            console.info("✅ Apikey creada exitosamente");
            res.status(201).json({
                message: "createApikey",
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: creando Apikey ", error);
            res.status(500).json({
                message: "❌ Error al crear la Apikey",
                error: message,
            });
        }
    };

    //update
    updateApikey = async (req: Request, res: Response) => {
        try {
            const id = this.parseId(req.params.id ?? req.body?.id);
            if (!id) {
                res.status(400).json({
                    message: "❌ El campo id es requerido y debe ser un entero positivo",
                });
                return;
            }

            const apikey = await this.apikeyBusiness.updateApikey(id, req.body);
            if (!apikey) {
                res.status(404).json({
                    message: "❌ APIKey no encontrada",
                });
                return;
            }

            console.info("✅ Apikey actualizada exitosamente");
            res.status(200).json({
                message: "updateApikey",
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: actualizando Apikey ", error);
            res.status(500).json({
                message: "❌ Error al actualizar la Apikey",
                error: message,
            });
        }
    };

    //delete
    deleteApikey = async (req: Request, res: Response) => {
        try {
            const id = this.parseId(req.params.id ?? req.body?.id);
            if (!id) {
                res.status(400).json({
                    message: "❌ El campo id es requerido y debe ser un entero positivo",
                });
                return;
            }

            await this.apikeyBusiness.deleteApikey(id);
            console.info("✅ Apikey eliminada exitosamente");
            res.status(200).json({
                message: "deleteApikey",
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: eliminando Apikey ", error);
            res.status(500).json({
                message: "❌ Error al eliminar la Apikey",
                error: message,
            });
        }
    };

    //find by key_hash
    findApikey = async (req: Request, res: Response) => {
        try {
            const keyHash = (req.params.keyHash ?? req.body?.key_hash ?? req.body?.keyHash ?? req.query.key_hash)?.toString().trim();
            if (!keyHash) {
                res.status(400).json({
                    message: "❌ El campo key_hash es requerido",
                });
                return;
            }

            const apikey = await this.apikeyBusiness.findApikey(keyHash);
            if (!apikey) {
                res.status(404).json({
                    message: "❌ APIKey no encontrada",
                });
                return;
            }

            console.info("✅ Apikey obtenida exitosamente");
            res.status(200).json({
                message: "getApikey",
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: obteniendo Apikey ", error);
            res.status(500).json({
                message: "❌ Error al obtener la Apikey",
                error: message,
            });
        }
    };

    //find by id
    findApikeyById = async (req: Request, res: Response) => {
        try {
            const id = this.parseId(req.params.id ?? req.body?.id);
            if (!id) {
                res.status(400).json({
                    message: "❌ El campo id es requerido y debe ser un entero positivo",
                });
                return;
            }

            const apikey = await this.apikeyBusiness.findApikeyById(id);
            if (!apikey) {
                res.status(404).json({
                    message: "❌ APIKey no encontrada",
                });
                return;
            }

            console.info("✅ Apikey obtenida exitosamente");
            res.status(200).json({
                message: "getApikey",
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: obteniendo Apikey ", error);
            res.status(500).json({
                message: "❌ Error al obtener la Apikey",
                error: message,
            });
        }
    };

    //find all
    findAllApikeys = async (req: Request, res: Response) => {
        try {
            const ambiente = req.query.ambiente?.toString();
            const apikeys = await this.apikeyBusiness.getApikey(ambiente);
            console.info("✅ Apikey obtenida exitosamente");
            res.status(200).json({
                message: "getAllApikeys",
                data: apikeys,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: obteniendo Apikey ", error);
            res.status(500).json({
                message: "❌ Error al obtener la Apikey",
                error: message,
            });
        }
    };

    //validate Apikey
    validateApikey = async (req: Request, res: Response) => {
        try {
            const rawApiKey = (req.body?.apiKey ?? req.header("x-api-key"))?.toString().trim();
            const ambiente = (req.body?.ambiente ?? req.query.ambiente)?.toString();

            if (!rawApiKey) {
                res.status(400).json({
                    message: "❌ El campo x-api-key o apiKey es requerido",
                });
                return;
            }

            const apikey = await this.apikeyBusiness.validateApikey(rawApiKey, ambiente);
            if (!apikey) {
                res.status(401).json({
                    message: "❌ APIKey inválida, revocada o expirada",
                    valid: false,
                });
                return;
            }

            console.info("✅ Apikey validada exitosamente");
            res.status(200).json({
                message: "validateApikey",
                valid: true,
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: validando Apikey ", error);
            res.status(500).json({
                message: "❌ Error al validar la Apikey",
                error: message,
            });
        }
    };

    //revoke Apikey
    revokeApikey = async (req: Request, res: Response) => {
        try {
            const id = this.parseId(req.params.id ?? req.body?.id);
            if (!id) {
                res.status(400).json({
                    message: "❌ El campo id es requerido y debe ser un entero positivo",
                });
                return;
            }

            const apikey = await this.apikeyBusiness.revokeApikey(id, {
                revocadoPor: req.body?.revocadoPor,
                motivoRevocacion: req.body?.motivoRevocacion,
            });
            if (!apikey) {
                res.status(404).json({
                    message: "❌ APIKey no encontrada",
                });
                return;
            }

            console.info("✅ Apikey revocada exitosamente");
            res.status(200).json({
                message: "revokeApikey",
                data: apikey,
            });
        } catch (error) {
            const message = error instanceof Error ? error.message : "Error desconocido";
            console.error("❌ Error: revocando Apikey ", error);
            res.status(500).json({
                message: "❌ Error al revocar la Apikey",
                error: message,
            });
        }
    };

}
