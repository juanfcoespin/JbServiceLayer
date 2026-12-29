import crypto from "crypto";
import serviceFacade from "../../../services/service.facade";
import { ApiKeyRecord, CreateApiKeyInput, CreateApiKeyResult, RevokeApiKeyInput, UpdateApiKeyInput } from "./Apikey.schemas";

const PUBLIC_COLUMNS = `
    "ID", "NOMBRE", "DESCRIPCION", "KEY_PREFIX", "AMBIENTE", "ACTIVO",
    "EXPIRA_EN", "ULTIMO_USO", "ULTIMA_IP", "CREADO_POR", "CREADO_EN",
    "REVOCADO_POR", "REVOCADO_EN", "MOTIVO_REVOCACION"
`;

export class ApikeyBusiness {

    generateApiKey = (): string => {
        return crypto.randomBytes(32).toString("hex").toUpperCase();
    };

    hashApiKey = (apiKey: string): string => {
        return crypto
            .createHash("sha256")
            .update(apiKey.trim())
            .digest("hex");
    };

    getKeyPrefix = (apiKey: string): string => {
        return apiKey.trim().slice(0, 12);
    };

    private toHanaTimestamp(value?: string | Date | null): string | null {
        if (value === null || value === undefined) {
            return null;
        }

        if (typeof value === "string" && value.trim() === "") {
            return null;
        }

        const date = value instanceof Date ? value : new Date(value);
        if (Number.isNaN(date.getTime())) {
            throw new Error("Fecha de expiración inválida");
        }

        return date.toISOString().slice(0, 19).replace("T", " ");
    }

    getApikey = async (ambiente?: string): Promise<ApiKeyRecord[]> => {
        const params: unknown[] = [];
        let sql = `
            SELECT ${PUBLIC_COLUMNS}
            FROM "API_KEYS"
        `;

        if (ambiente && ambiente.trim() !== "") {
            sql += ` WHERE "AMBIENTE" = ?`;
            params.push(ambiente.trim());
        }

        sql += ` ORDER BY "CREADO_EN" DESC`;

        const apikeys = await serviceFacade.hanaDb.query<ApiKeyRecord>(sql, params);
        console.info("✅ Apikeys obtenidas exitosamente");
        return apikeys;
    };

    findApikeyById = async (id: number): Promise<ApiKeyRecord | null> => {
        const sql = `
            SELECT ${PUBLIC_COLUMNS}
            FROM "API_KEYS"
            WHERE "ID" = ?
        `;
        const rows = await serviceFacade.hanaDb.query<ApiKeyRecord>(sql, [id]);
        return rows[0] ?? null;
    };

    findApikey = async (keyHash: string): Promise<ApiKeyRecord | null> => {
        const sql = `
            SELECT ${PUBLIC_COLUMNS}
            FROM "API_KEYS"
            WHERE "KEY_HASH" = ?
        `;
        const rows = await serviceFacade.hanaDb.query<ApiKeyRecord>(sql, [keyHash]);
        return rows[0] ?? null;
    };

    validateApikey = async (rawApiKey: string, ambiente?: string): Promise<ApiKeyRecord | null> => {
        const keyHash = this.hashApiKey(rawApiKey);
        const params: unknown[] = [keyHash];

        let sql = `
            SELECT ${PUBLIC_COLUMNS}
            FROM "API_KEYS"
            WHERE "KEY_HASH" = ?
              AND "ACTIVO" = TRUE
              AND ("EXPIRA_EN" IS NULL OR "EXPIRA_EN" > CURRENT_TIMESTAMP)
        `;

        if (ambiente && ambiente.trim() !== "") {
            sql += ` AND "AMBIENTE" = ?`;
            params.push(ambiente.trim());
        }

        const rows = await serviceFacade.hanaDb.query<ApiKeyRecord>(sql, params);
        return rows[0] ?? null;
    };

    registrarUso = async (id: number, ip?: string | null): Promise<void> => {
        const sql = `
            UPDATE "API_KEYS"
            SET "ULTIMO_USO" = CURRENT_TIMESTAMP, "ULTIMA_IP" = ?
            WHERE "ID" = ?
        `;
        await serviceFacade.hanaDb.execute(sql, [ip ?? null, id]);
    };

    createApikey = async (body: CreateApiKeyInput): Promise<CreateApiKeyResult> => {
        const apiKey = this.generateApiKey();
        const keyPrefix = this.getKeyPrefix(apiKey);
        const keyHash = this.hashApiKey(apiKey);
        const expiraEn = this.toHanaTimestamp(body.expiraEn);

        const sql = `
            INSERT INTO "API_KEYS" (
                "NOMBRE", "DESCRIPCION", "KEY_PREFIX", "KEY_HASH",
                "AMBIENTE", "EXPIRA_EN", "CREADO_POR"
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        await serviceFacade.hanaDb.execute(sql, [
            body.nombre.trim(),
            body.descripcion ?? null,
            keyPrefix,
            keyHash,
            body.ambiente?.trim() || "production",
            expiraEn,
            body.creadoPor ?? null,
        ]);

        const record = await this.findApikey(keyHash);
        console.info("✅ Apikey creada exitosamente");
        return { apiKey, record };
    };

    updateApikey = async (id: number, body: UpdateApiKeyInput): Promise<ApiKeyRecord | null> => {
        const sets: string[] = [];
        const params: unknown[] = [];

        if (body.nombre !== undefined) {
            sets.push(`"NOMBRE" = ?`);
            params.push(body.nombre.trim());
        }

        if (body.descripcion !== undefined) {
            sets.push(`"DESCRIPCION" = ?`);
            params.push(body.descripcion ?? null);
        }

        if (body.ambiente !== undefined) {
            sets.push(`"AMBIENTE" = ?`);
            params.push(body.ambiente.trim());
        }

        if (body.expiraEn !== undefined) {
            sets.push(`"EXPIRA_EN" = ?`);
            params.push(this.toHanaTimestamp(body.expiraEn));
        }

        if (body.activo !== undefined) {
            if (body.activo) {
                sets.push(`"ACTIVO" = TRUE`);
                sets.push(`"REVOCADO_POR" = NULL`);
                sets.push(`"REVOCADO_EN" = NULL`);
                sets.push(`"MOTIVO_REVOCACION" = NULL`);
            } else {
                sets.push(`"ACTIVO" = FALSE`);
            }
        }

        if (sets.length === 0) {
            return await this.findApikeyById(id);
        }

        params.push(id);
        const sql = `UPDATE "API_KEYS" SET ${sets.join(", ")} WHERE "ID" = ?`;
        await serviceFacade.hanaDb.execute(sql, params);

        console.info("✅ Apikey actualizada exitosamente");
        return await this.findApikeyById(id);
    };

    revokeApikey = async (id: number, body: RevokeApiKeyInput = {}): Promise<ApiKeyRecord | null> => {
        const sql = `
            UPDATE "API_KEYS"
            SET "ACTIVO" = FALSE,
                "REVOCADO_EN" = CURRENT_TIMESTAMP,
                "REVOCADO_POR" = ?,
                "MOTIVO_REVOCACION" = ?
            WHERE "ID" = ?
        `;
        await serviceFacade.hanaDb.execute(sql, [
            body.revocadoPor ?? null,
            body.motivoRevocacion ?? null,
            id,
        ]);

        console.info("✅ Apikey revocada exitosamente");
        return await this.findApikeyById(id);
    };

    deleteApikey = async (id: number): Promise<void> => {
        const sql = `DELETE FROM "API_KEYS" WHERE "ID" = ?`;
        await serviceFacade.hanaDb.execute(sql, [id]);
        console.info("✅ Apikey eliminada exitosamente");
    };
}
