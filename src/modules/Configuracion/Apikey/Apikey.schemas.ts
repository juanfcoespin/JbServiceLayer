export interface ApiKeyRecord {
    ID: number;
    NOMBRE: string;
    DESCRIPCION: string | null;
    KEY_PREFIX: string;
    AMBIENTE: string;
    ACTIVO: boolean;
    EXPIRA_EN: string | Date | null;
    ULTIMO_USO: string | Date | null;
    ULTIMA_IP: string | null;
    CREADO_POR: string | null;
    CREADO_EN: string | Date;
    REVOCADO_POR: string | null;
    REVOCADO_EN: string | Date | null;
    MOTIVO_REVOCACION: string | null;
}

export interface CreateApiKeyInput {
    nombre: string;
    descripcion?: string | null;
    ambiente?: string;
    expiraEn?: string | Date | null;
    creadoPor?: string | null;
}

export interface CreateApiKeyResult {
    apiKey: string;
    record: ApiKeyRecord | null;
}

export interface UpdateApiKeyInput {
    nombre?: string;
    descripcion?: string | null;
    ambiente?: string;
    expiraEn?: string | Date | null;
    activo?: boolean;
}

export interface RevokeApiKeyInput {
    revocadoPor?: string | null;
    motivoRevocacion?: string | null;
}