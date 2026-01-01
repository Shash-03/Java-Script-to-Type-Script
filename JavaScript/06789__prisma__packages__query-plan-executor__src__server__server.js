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
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _Server_app, _Server_hono;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Server = void 0;
const zod_validator_1 = require("@hono/zod-validator");
const client_engine_runtime_1 = require("@prisma/client-engine-runtime");
const hono_1 = require("hono");
const http_exception_1 = require("hono/http-exception");
const log = __importStar(require("../log/facade"));
const app_1 = require("../logic/app");
const resource_limits_1 = require("../logic/resource-limits");
const client_telemetry_1 = require("./middleware/client-telemetry");
const fallback_logger_1 = require("./middleware/fallback-logger");
const log_1 = require("./middleware/log");
const resource_limits_2 = require("./middleware/resource-limits");
const schemas_1 = require("./schemas");
/**
 * A query plan executor server compatible with `@hono/node-server`, `Deno.serve` etc.
 */
class Server {
    constructor(app, hono) {
        _Server_app.set(this, void 0);
        _Server_hono.set(this, void 0);
        __classPrivateFieldSet(this, _Server_app, app, "f");
        __classPrivateFieldSet(this, _Server_hono, hono, "f");
    }
    static async create(options) {
        const app = await app_1.App.start(options);
        const server = createHonoServer(app, options);
        return new Server(app, server);
    }
    get fetch() {
        return __classPrivateFieldGet(this, _Server_hono, "f").fetch;
    }
    async shutdown() {
        await __classPrivateFieldGet(this, _Server_app, "f").shutdown();
    }
}
exports.Server = Server;
_Server_app = new WeakMap(), _Server_hono = new WeakMap();
function createHonoServer(app, options) {
    const server = new hono_1.Hono();
    return server
        .onError((error, c) => {
        log.error('Error processing request', {
            error,
            method: c.req.method,
            pathname: c.req.path,
            requestId: c.get('requestId'),
        });
        return getErrorResponse(error, c);
    })
        .use((0, fallback_logger_1.fallbackLoggerMiddleware)(options.perRequestLogContext))
        .use(log_1.logMiddleware)
        .use(client_telemetry_1.clientTelemetryMiddleware)
        .use((0, resource_limits_2.resourceLimitsMiddleware)(options))
        .get('/health', (c) => {
        return c.json({ status: 'ok' });
    })
        .get('/connection-info', (c) => {
        return c.json(app.getConnectionInfo());
    })
        .post('/query', (0, zod_validator_1.zValidator)('json', schemas_1.QueryRequestBody), async (c) => {
        const request = c.req.valid('json');
        const data = await app.query(request.plan, request.params, request.comments, c.get('resourceLimits'), null);
        return c.json({ data });
    })
        .post('/transaction/start', (0, zod_validator_1.zValidator)('json', schemas_1.TransactionStartRequestBody), async (c) => {
        const result = await app.startTransaction(c.req.valid('json'), c.get('resourceLimits'));
        c.header('Prisma-Transaction-Id', result.id);
        return c.json(result);
    })
        .post('/transaction/:txId/query', (0, zod_validator_1.zValidator)('json', schemas_1.QueryRequestBody), async (c) => {
        const request = c.req.valid('json');
        const data = await app.query(request.plan, request.params, request.comments, c.get('resourceLimits'), c.req.param('txId'));
        return c.json({ data });
    })
        .post('/transaction/:txId/commit', async (c) => {
        await app.commitTransaction(c.req.param('txId'));
        return c.json({});
    })
        .post('/transaction/:txId/rollback', async (c) => {
        await app.rollbackTransaction(c.req.param('txId'));
        return c.json({});
    });
}
function getErrorResponse(error, ctx) {
    if (error instanceof http_exception_1.HTTPException) {
        return error.getResponse();
    }
    else if (error instanceof resource_limits_1.ResourceLimitError) {
        return ctx.json({ error: error.message }, 422);
    }
    else if (error instanceof client_engine_runtime_1.TransactionManagerError) {
        return ctx.json({
            code: error.code,
            error: error.message,
            meta: error.meta,
        }, 409);
    }
    else if (error instanceof client_engine_runtime_1.UserFacingError) {
        return ctx.json({
            code: error.code,
            error: error.message,
            meta: error.meta,
        }, 400);
    }
    else {
        return ctx.json({ error: error.message }, 500);
    }
}
