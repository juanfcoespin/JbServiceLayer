export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "SAP API REST",
    description: "Documentacion interactiva de la API REST con Express y TypeScript.",
    version: "1.0.0",
  },
  servers: [
    {
      url: "/",
      description: "Servidor actual",
    },
    {
      url: "http://localhost:3300",
      description: "Servidor local",
    },
    {
      url: "http://192.168.57.1:3300",
      description: "Servidor de desarrollo",
    },
  ],
  security: [
    {
      ApiKeyAuth: [],
    },
  ],
  tags: [
    {
      name: "Estado",
      description: "Endpoints de disponibilidad de la API",
    },
    {
      name: "API Keys",
      description: "Gestion y validacion de API Keys (Configuracion)",
    },
    {
      name: "Usuarios",
      description: "Operaciones para gestion de usuarios",
    },
    {
      name: "SAP",
      description: "Operaciones integradas con SAP (Transferencias)",
    },
    {
      name: "SFA",
      description: "Endpoints de integracion SFA (Service Layer y HANA DB)",
    },
    {
      name: "Test",
      description: "Endpoints para pruebas de Service Layer",
    },
  ],
  paths: {
    "/": {
      get: {
        tags: ["Estado"],
        summary: "Estado general de la API",
        security: [],
        responses: {
          "200": {
            description: "La API esta funcionando correctamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: {
                      type: "string",
                      example: "API REST funcionando correctamente",
                    },
                    uptime: {
                      type: "number",
                      example: 12.345,
                    },
                    timestamp: {
                      type: "string",
                      format: "date-time",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/configuracion/generate-api-key": {
      get: {
        tags: ["API Keys"],
        summary: "Generar una API Key aleatoria (sin guardar)",
        description: "Genera una clave aleatoria en formato hexadecimal de 64 caracteres sin persistirla en base de datos.",
        responses: {
          "200": {
            description: "API Key generada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "getApikey",
                    },
                    data: {
                      type: "string",
                      example: "A1B2C3D4E5F60718293A4B5C6D7E8F90A1B2C3D4E5F60718293A4B5C6D7E8F90",
                    },
                  },
                },
              },
            },
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "500": {
            description: "Error al generar la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/configuracion/apikeys": {
      get: {
        tags: ["API Keys"],
        summary: "Listar API Keys",
        description: "Lista todas las API Keys registradas (sin exponer KEY_HASH). Permite filtrar opcionalmente por ambiente.",
        parameters: [
          {
            name: "ambiente",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["production", "sfa", "dev", "localhost"],
              example: "dev",
            },
            description: "Filtrar API Keys por ambiente",
          },
        ],
        responses: {
          "200": {
            description: "Listado de API Keys",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "getAllApikeys",
                    },
                    data: {
                      type: "array",
                      items: {
                        $ref: "#/components/schemas/ApiKeyRecord",
                      },
                    },
                  },
                },
              },
            },
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "500": {
            description: "Error al obtener las API Keys",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["API Keys"],
        summary: "Crear y registrar una API Key",
        description: "Genera una nueva API Key, almacena unicamente su hash SHA-256 en HANA y devuelve la clave plana una sola vez.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/CreateApiKeyInput",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "API Key creada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "createApikey",
                    },
                    data: {
                      $ref: "#/components/schemas/CreateApiKeyResult",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Datos invalidos (por ejemplo, falta el campo nombre)",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "500": {
            description: "Error al crear la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/configuracion/apikeys/validate": {
      post: {
        tags: ["API Keys"],
        summary: "Validar una API Key",
        description: "Valida una API Key contra la tabla API_KEYS. Toma el valor del header x-api-key o del campo apiKey en el body. Verifica que este activa, no expirada y opcionalmente coincida con el ambiente.",
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  apiKey: {
                    type: "string",
                    description: "API Key en texto plano (opcional si se envia en header x-api-key)",
                    example: "A1B2C3D4E5F60718293A4B5C6D7E8F90A1B2C3D4E5F60718293A4B5C6D7E8F90",
                  },
                  ambiente: {
                    type: "string",
                    enum: ["production", "sfa", "dev", "localhost"],
                    description: "Ambiente esperado (opcional)",
                    example: "dev",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "API Key valida",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "validateApikey",
                    },
                    valid: {
                      type: "boolean",
                      example: true,
                    },
                    data: {
                      $ref: "#/components/schemas/ApiKeyRecord",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Falta x-api-key en header o apiKey en body",
          },
          "401": {
            description: "API Key invalida, revocada o expirada",
          },
          "500": {
            description: "Error al validar la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/configuracion/apikeys/hash/{keyHash}": {
      get: {
        tags: ["API Keys"],
        summary: "Buscar API Key por hash SHA-256",
        parameters: [
          {
            name: "keyHash",
            in: "path",
            required: true,
            schema: {
              type: "string",
              example: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            },
            description: "Hash SHA-256 en hexadecimal (64 caracteres) de la API Key",
          },
        ],
        responses: {
          "200": {
            description: "API Key encontrada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "getApikey",
                    },
                    data: {
                      $ref: "#/components/schemas/ApiKeyRecord",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Falta el campo key_hash",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "404": {
            description: "API Key no encontrada",
          },
          "500": {
            description: "Error al obtener la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/configuracion/apikeys/{id}": {
      get: {
        tags: ["API Keys"],
        summary: "Buscar API Key por ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
              example: 1,
            },
            description: "ID numerico de la API Key",
          },
        ],
        responses: {
          "200": {
            description: "API Key encontrada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "getApikey",
                    },
                    data: {
                      $ref: "#/components/schemas/ApiKeyRecord",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "El campo id debe ser un entero positivo",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "404": {
            description: "API Key no encontrada",
          },
          "500": {
            description: "Error al obtener la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
      patch: {
        tags: ["API Keys"],
        summary: "Actualizar o reactivar una API Key",
        description: "Actualiza los campos enviados de una API Key. Enviar activo: true limpia los campos de revocacion.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
              example: 1,
            },
            description: "ID numerico de la API Key",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/UpdateApiKeyInput",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "API Key actualizada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "updateApikey",
                    },
                    data: {
                      $ref: "#/components/schemas/ApiKeyRecord",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Parametros o fecha de expiracion invalidos",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "404": {
            description: "API Key no encontrada",
          },
          "500": {
            description: "Error al actualizar la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
      delete: {
        tags: ["API Keys"],
        summary: "Eliminar una API Key",
        description: "Elimina permanentemente una API Key por su ID.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
              example: 1,
            },
            description: "ID numerico de la API Key",
          },
        ],
        responses: {
          "200": {
            description: "API Key eliminada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "deleteApikey",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "El campo id debe ser un entero positivo",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "500": {
            description: "Error al eliminar la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/configuracion/apikeys/{id}/revoke": {
      patch: {
        tags: ["API Keys"],
        summary: "Revocar una API Key",
        description: "Marca ACTIVO = FALSE y registra REVOCADO_EN, REVOCADO_POR y MOTIVO_REVOCACION.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
              example: 1,
            },
            description: "ID numerico de la API Key",
          },
        ],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/RevokeApiKeyInput",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "API Key revocada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "revokeApikey",
                    },
                    data: {
                      $ref: "#/components/schemas/ApiKeyRecord",
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "El campo id debe ser un entero positivo",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "404": {
            description: "API Key no encontrada",
          },
          "500": {
            description: "Error al revocar la API Key",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/users": {
      get: {
        tags: ["Usuarios"],
        summary: "Listar usuarios",
        responses: {
          "200": {
            description: "Listado de usuarios",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "getUsers",
                    },
                    data: {
                      type: "array",
                      items: {
                        $ref: "#/components/schemas/User",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/users/unlock": {
      patch: {
        tags: ["Usuarios"],
        summary: "Desbloquear un usuario de SAP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  UserCode: {
                    type: "string",
                    example: "manager",
                  },
                },
                required: ["UserCode"],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Usuario desbloqueado exitosamente",
          },
          "400": {
            description: "Falta el campo UserCode",
          },
          "500": {
            description: "Error al desbloquear el usuario",
          },
        },
      },
    },
    "/api/v1/users/lock": {
      patch: {
        tags: ["Usuarios"],
        summary: "Bloquear un usuario de SAP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  UserCode: {
                    type: "string",
                    example: "manager",
                  },
                },
                required: ["UserCode"],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Usuario bloqueado exitosamente",
          },
          "400": {
            description: "Falta el campo UserCode",
          },
          "500": {
            description: "Error al bloquear el usuario",
          },
        },
      },
    },
    "/api/v1/sap/tsFromPesajeToMat": {
      post: {
        tags: ["SAP"],
        summary: "Transferencia de Stock de Pesaje a Mat",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                description: "Payload de la transferencia",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Transferencia realizada con exito",
          },
          "500": {
            description: "Error al transferir",
          },
        },
      },
    },
    "/api/v1/sap/tsToUbicaciones": {
      post: {
        tags: ["SAP"],
        summary: "Transferencia de Stock entre Ubicaciones",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                description: "Payload de la transferencia a ubicaciones",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Transferencia realizada con exito",
          },
          "500": {
            description: "Error al transferir",
          },
        },
      },
    },
    "/api/v1/sfa/servicelayer": {
      post: {
        tags: ["SFA"],
        summary: "Ejecutar peticion al Service Layer de SAP",
        description: "Envia una peticion generica al Service Layer de SAP usando los parametros recibidos en el body.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/SfaServiceLayerInput",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Peticion realizada correctamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "serviceLayer",
                    },
                    data: {
                      type: "object",
                    },
                  },
                },
              },
            },
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "500": {
            description: "Error al obtener los items",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/sfa/hanadb": {
      post: {
        tags: ["SFA"],
        summary: "Ejecutar consulta SELECT en SAP HANA DB",
        description: "Ejecuta una consulta SQL de solo lectura (debe iniciar con SELECT) contra la base de datos HANA activa.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/SfaHanaDbInput",
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Consulta HANA ejecutada exitosamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "hanaDB",
                    },
                    data: {
                      type: "array",
                      items: {
                        type: "object",
                      },
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Falta el campo query o la consulta no inicia con SELECT",
          },
          "401": {
            description: "No autorizado: header x-api-key faltante o invalido",
          },
          "500": {
            description: "Error al ejecutar la consulta en HANA DB",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ErrorResponse",
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/test/{query}": {
      get: {
        tags: ["Test"],
        summary: "Probar consulta al Service Layer de SAP",
        parameters: [
          {
            name: "query",
            in: "path",
            required: true,
            schema: {
              type: "string",
              example: "Items",
            },
            description: "Endpoint a consultar en el Service Layer",
          },
        ],
        responses: {
          "200": {
            description: "Resultado de la consulta",
          },
          "500": {
            description: "Error en la peticion al Service Layer",
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "x-api-key",
        description: "API Key requerida en el header x-api-key",
      },
    },
    schemas: {
      ApiKeyRecord: {
        type: "object",
        properties: {
          ID: {
            type: "integer",
            example: 1,
          },
          NOMBRE: {
            type: "string",
            example: "App Ventas SFA",
          },
          DESCRIPCION: {
            type: "string",
            nullable: true,
            example: "Llave de integracion para pruebas de SFA",
          },
          KEY_PREFIX: {
            type: "string",
            example: "A1B2C3D4E5F6",
          },
          AMBIENTE: {
            type: "string",
            example: "dev",
          },
          ACTIVO: {
            type: "boolean",
            example: true,
          },
          EXPIRA_EN: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: "2027-12-31T23:59:59.000Z",
          },
          ULTIMO_USO: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: null,
          },
          ULTIMA_IP: {
            type: "string",
            nullable: true,
            example: null,
          },
          CREADO_POR: {
            type: "string",
            nullable: true,
            example: "admin",
          },
          CREADO_EN: {
            type: "string",
            format: "date-time",
            example: "2026-12-29T14:00:00.000Z",
          },
          REVOCADO_POR: {
            type: "string",
            nullable: true,
            example: null,
          },
          REVOCADO_EN: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: null,
          },
          MOTIVO_REVOCACION: {
            type: "string",
            nullable: true,
            example: null,
          },
        },
      },
      CreateApiKeyInput: {
        type: "object",
        required: ["nombre"],
        properties: {
          nombre: {
            type: "string",
            example: "App Ventas SFA",
          },
          descripcion: {
            type: "string",
            nullable: true,
            example: "Llave de integracion para pruebas de SFA",
          },
          ambiente: {
            type: "string",
            enum: ["production", "sfa", "dev", "localhost"],
            example: "dev",
          },
          expiraEn: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: "2027-12-31T23:59:59Z",
          },
          creadoPor: {
            type: "string",
            nullable: true,
            example: "admin",
          },
        },
      },
      CreateApiKeyResult: {
        type: "object",
        properties: {
          apiKey: {
            type: "string",
            description: "Clave en texto plano. Se muestra una sola vez al crearla.",
            example: "A1B2C3D4E5F60718293A4B5C6D7E8F90A1B2C3D4E5F60718293A4B5C6D7E8F90",
          },
          record: {
            allOf: [
              {
                $ref: "#/components/schemas/ApiKeyRecord",
              },
            ],
            nullable: true,
          },
        },
      },
      UpdateApiKeyInput: {
        type: "object",
        properties: {
          nombre: {
            type: "string",
            example: "App Ventas SFA v2",
          },
          descripcion: {
            type: "string",
            nullable: true,
            example: "Descripcion actualizada",
          },
          ambiente: {
            type: "string",
            enum: ["production", "sfa", "dev", "localhost"],
            example: "sfa",
          },
          expiraEn: {
            type: "string",
            format: "date-time",
            nullable: true,
            example: "2028-06-30T23:59:59Z",
          },
          activo: {
            type: "boolean",
            example: true,
          },
        },
      },
      RevokeApiKeyInput: {
        type: "object",
        properties: {
          revocadoPor: {
            type: "string",
            nullable: true,
            example: "admin",
          },
          motivoRevocacion: {
            type: "string",
            nullable: true,
            example: "Rotacion programada de credenciales",
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: {
            type: "string",
            example: "1",
          },
          name: {
            type: "string",
            example: "Usuario Demo",
          },
          email: {
            type: "string",
            format: "email",
            example: "demo@example.com",
          },
        },
      },
      SfaServiceLayerInput: {
        type: "object",
        required: ["query", "method"],
        properties: {
          query: {
            type: "string",
            example: "Items?$top=5&$select=ItemCode,ItemName",
          },
          method: {
            type: "string",
            enum: ["GET", "POST", "PATCH", "PUT", "DELETE"],
            example: "GET",
          },
          body: {
            type: "object",
            nullable: true,
            description: "Payload JSON opcional (para POST, PATCH o PUT)",
          },
          headers: {
            type: "object",
            additionalProperties: {
              type: "string",
            },
            example: {
              Prefer: "odata.maxpagesize=50",
            },
          },
        },
      },
      SfaHanaDbInput: {
        type: "object",
        required: ["query"],
        properties: {
          query: {
            type: "string",
            example: 'SELECT TOP 5 "ItemCode", "ItemName" FROM "OITM"',
          },
          params: {
            type: "array",
            items: {},
            example: [],
            description: "Parametros posicionales (?) opcionales para la consulta",
          },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          message: {
            type: "string",
            example: "Ocurrio un error",
          },
          error: {
            type: "string",
            example: "Detalle del error",
          },
        },
      },
    },
  },
} as const;
