"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startStudioServer = startStudioServer;
const vscode_1 = require("vscode");
const hono_1 = require("hono");
const cors_1 = require("hono/cors");
const path_1 = __importDefault(require("path"));
const promises_1 = require("fs/promises");
const get_port_1 = __importDefault(require("get-port"));
const node_server_1 = require("@hono/node-server");
const accelerate_1 = require("@prisma/studio-core-licensed/data/accelerate");
const bff_1 = require("@prisma/studio-core-licensed/data/bff");
const postgresjs_1 = require("@prisma/studio-core-licensed/data/postgresjs");
const util_1 = require("../../../../util");
/**
 * Prisma ORM specific query parameters that should be removed from the connection string
 * before passing it to the database client to avoid errors.
 */
const PRISMA_ORM_SPECIFIC_QUERY_PARAMETERS = [
    'schema',
    'connection_limit',
    'pool_timeout',
    'sslidentity',
    'sslaccept',
    'pool', // Using connection pooling with `postgres` package is unable to connect to PPG. Disabling it for now by removing the param. See https://linear.app/prisma-company/issue/TML-1670.
    'socket_timeout',
    'pgbouncer',
    'statement_cache_size',
];
function getDatabaseConfig(dbUrl) {
    const protocol = new URL(dbUrl).protocol.replace(':', '');
    switch (protocol) {
        case 'prisma+postgres':
            return {
                type: 'accelerate',
                // eslint-disable-next-line @typescript-eslint/require-await
                async createExecutor(connectionString) {
                    const url = new URL(connectionString);
                    return (0, accelerate_1.createAccelerateHttpClient)({
                        host: url.host,
                        apiKey: url.searchParams.get('api_key') ?? '',
                        // TODO: these should be dynamic based on the vscode build
                        engineHash: '9b628578b3b7cae625e8c927178f15a170e74a9c',
                        clientVersion: '6.10.1',
                        provider: 'postgres',
                    });
                },
            };
        // TODO: postgres TCP protocol does not work for PPG Dev instances yet. We need to use the HTTP URL aka `prisma+postgres://` instead.
        // See https://linear.app/prisma-company/issue/TML-1670.
        case 'postgres':
        case 'postgresql':
            return {
                type: 'postgres',
                async createExecutor(connectionString) {
                    const postgresModule = await Promise.resolve().then(() => __importStar(require('postgres')));
                    const connectionURL = new URL(connectionString);
                    for (const queryParameter of PRISMA_ORM_SPECIFIC_QUERY_PARAMETERS) {
                        connectionURL.searchParams.delete(queryParameter);
                    }
                    const postgres = postgresModule.default(connectionURL.toString());
                    return (0, postgresjs_1.createPostgresJSExecutor)(postgres);
                },
            };
        default:
            return null;
    }
}
/**
 * Starts a local server for Prisma Studio and serves the UI files.
 * @param args - An object containing the static files root URI.
 * @returns The URL of the running server.
 */
async function startStudioServer(args) {
    const { database, dbUrl, context, telemetryReporter } = args;
    const databaseConfig = getDatabaseConfig(dbUrl);
    if (!databaseConfig) {
        const protocol = URL.canParse(dbUrl) ? new URL(dbUrl).protocol.replace(':', '') : 'unknown';
        throw new Error(`Prisma Studio is not supported for the "${protocol}" protocol.`);
    }
    const executor = await databaseConfig.createExecutor(dbUrl);
    const staticFilesPath = ['dist', 'node_modules', '@prisma', 'studio-core-licensed'];
    const staticFilesRoot = vscode_1.Uri.joinPath(context.extensionUri, ...staticFilesPath);
    const app = new hono_1.Hono();
    app.use('*', (0, cors_1.cors)());
    // BFF endpoint for database queries
    app.post('/bff', async (ctx) => {
        const request = await ctx.req.json();
        const { procedure } = request;
        if (procedure === 'query') {
            const [error, results] = await executor.execute(request.query);
            if (error) {
                return ctx.json([(0, bff_1.serializeError)(error)]);
            }
            return ctx.json([null, results]);
        }
        else {
            return ctx.text('Unknown procedure', { status: 500 });
        }
    });
    const commonInformation = {
        databaseType: databaseConfig.type,
        protocol: URL.canParse(dbUrl) ? new URL(dbUrl).protocol.replace(':', '') : 'unknown',
        ppg: !database
            ? {
                databaseId: null,
                name: null,
                projectId: null,
                type: dbUrl.includes('localhost') ? 'local' : 'remote',
                workspaceId: null,
            }
            : database.type === 'local'
                ? {
                    databaseId: null,
                    name: database.name,
                    projectId: null,
                    type: 'local',
                    workspaceId: null,
                }
                : {
                    databaseId: database.databaseId,
                    name: database.name,
                    projectId: database.projectId,
                    type: 'remote',
                    workspaceId: database.workspaceId,
                },
        vscode: { machineId: vscode_1.env.machineId, sessionId: vscode_1.env.sessionId },
    };
    app.post('/telemetry', async (ctx) => {
        const { eventId, name, payload, timestamp } = await ctx.req.json();
        if ((0, util_1.isDebugOrTestSession)() || name !== 'studio_launched') {
            return ctx.body(null, 204);
        }
        void telemetryReporter
            .sendTelemetryEvent({
            check_if_update_available: false,
            client_event_id: eventId,
            command: name,
            information: JSON.stringify({ ...commonInformation, eventPayload: payload }),
            local_timestamp: timestamp,
        })
            .catch(() => {
            // noop
        });
        return ctx.body(null, 204);
    });
    // gives access to client side rendering resources
    app.get('/*', async (ctx) => {
        const reqPath = ctx.req.path.substring(1);
        const filePath = path_1.default.join(staticFilesRoot.path, reqPath);
        const fileExt = path_1.default.extname(filePath).toLowerCase();
        const contentTypeMap = {
            '.css': 'text/css',
            '.js': 'application/javascript',
            '.mjs': 'application/javascript',
            '.html': 'text/html',
            '.htm': 'text/html',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
        };
        const contentType = contentTypeMap[fileExt] ?? 'application/octet-stream';
        try {
            return ctx.body(await (0, promises_1.readFile)(filePath), 200, { 'Content-Type': contentType });
        }
        catch (error) {
            return ctx.text('File not found', 404);
        }
    });
    const port = await (0, get_port_1.default)();
    const serverUrl = `http://localhost:${port}`;
    const server = (0, node_server_1.serve)({ fetch: app.fetch, port, overrideGlobalObjects: false }, () => {
        console.log(`Studio server is running at ${serverUrl}`);
    });
    return { server, url: serverUrl };
}
