"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.devToolsConfigMiddleware = devToolsConfigMiddleware;
exports.getDevToolsConfig = getDevToolsConfig;
const fs_1 = require("fs");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const middleware_response_1 = require("./middleware-response");
const devtools_config_schema_1 = require("../shared/devtools-config-schema");
const deepmerge_1 = require("../shared/deepmerge");
const DEVTOOLS_CONFIG_FILENAME = 'next-devtools-config.json';
const DEVTOOLS_CONFIG_MIDDLEWARE_ENDPOINT = '/__nextjs_devtools_config';
function devToolsConfigMiddleware({ distDir, sendUpdateSignal, }) {
    const configPath = (0, path_1.join)(distDir, 'cache', DEVTOOLS_CONFIG_FILENAME);
    return async function devToolsConfigMiddlewareHandler(req, res, next) {
        const { pathname } = new URL(`http://n${req.url}`);
        if (pathname !== DEVTOOLS_CONFIG_MIDDLEWARE_ENDPOINT) {
            return next();
        }
        if (req.method !== 'POST') {
            return middleware_response_1.middlewareResponse.methodNotAllowed(res);
        }
        const currentConfig = await getDevToolsConfig(distDir);
        const chunks = [];
        for await (const chunk of req) {
            chunks.push(Buffer.from(chunk));
        }
        let body = Buffer.concat(chunks).toString('utf8');
        try {
            body = JSON.parse(body);
        }
        catch (error) {
            console.error('[Next.js DevTools] Invalid config body passed:', error);
            return middleware_response_1.middlewareResponse.badRequest(res);
        }
        const validation = devtools_config_schema_1.devToolsConfigSchema.safeParse(body);
        if (!validation.success) {
            console.error('[Next.js DevTools] Invalid config passed:', validation.error.message);
            return middleware_response_1.middlewareResponse.badRequest(res);
        }
        const newConfig = (0, deepmerge_1.deepMerge)(currentConfig, validation.data);
        await (0, promises_1.writeFile)(configPath, JSON.stringify(newConfig, null, 2));
        sendUpdateSignal(newConfig);
        return middleware_response_1.middlewareResponse.noContent(res);
    };
}
async function getDevToolsConfig(distDir) {
    const configPath = (0, path_1.join)(distDir, 'cache', DEVTOOLS_CONFIG_FILENAME);
    if (!(0, fs_1.existsSync)(configPath)) {
        await (0, promises_1.mkdir)((0, path_1.dirname)(configPath), { recursive: true });
        await (0, promises_1.writeFile)(configPath, JSON.stringify({}));
        return {};
    }
    return JSON.parse(await (0, promises_1.readFile)(configPath, 'utf8'));
}
