"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInstrumentationModule = getInstrumentationModule;
exports.instrumentationOnRequestError = instrumentationOnRequestError;
exports.ensureInstrumentationRegistered = ensureInstrumentationRegistered;
const node_path_1 = __importDefault(require("node:path"));
const is_error_1 = __importDefault(require("../../../lib/is-error"));
const constants_1 = require("../../../lib/constants");
const interop_default_1 = require("../../../lib/interop-default");
const instrumentation_node_extensions_1 = require("./instrumentation-node-extensions");
let cachedInstrumentationModule;
async function getInstrumentationModule(projectDir, distDir) {
    if (cachedInstrumentationModule) {
        return cachedInstrumentationModule;
    }
    try {
        cachedInstrumentationModule = (0, interop_default_1.interopDefault)(await require(node_path_1.default.join(projectDir, distDir, 'server', `${constants_1.INSTRUMENTATION_HOOK_FILENAME}.js`)));
        return cachedInstrumentationModule;
    }
    catch (err) {
        if ((0, is_error_1.default)(err) &&
            err.code !== 'ENOENT' &&
            err.code !== 'MODULE_NOT_FOUND' &&
            err.code !== 'ERR_MODULE_NOT_FOUND') {
            throw err;
        }
    }
}
let instrumentationModulePromise = null;
async function registerInstrumentation(projectDir, distDir) {
    // Ensure registerInstrumentation is not called in production build
    if (process.env.NEXT_PHASE === 'phase-production-build') {
        return;
    }
    if (!instrumentationModulePromise) {
        instrumentationModulePromise = getInstrumentationModule(projectDir, distDir);
    }
    const instrumentation = await instrumentationModulePromise;
    if (instrumentation?.register) {
        try {
            await instrumentation.register();
            (0, instrumentation_node_extensions_1.afterRegistration)();
        }
        catch (err) {
            err.message = `An error occurred while loading instrumentation hook: ${err.message}`;
            throw err;
        }
    }
}
async function instrumentationOnRequestError(projectDir, distDir, ...args) {
    const instrumentation = await getInstrumentationModule(projectDir, distDir);
    try {
        await instrumentation?.onRequestError?.(...args);
    }
    catch (err) {
        // Log the soft error and continue, since the original error has already been thrown
        console.error('Error in instrumentation.onRequestError:', err);
    }
}
let registerInstrumentationPromise = null;
function ensureInstrumentationRegistered(projectDir, distDir) {
    if (!registerInstrumentationPromise) {
        registerInstrumentationPromise = registerInstrumentation(projectDir, distDir);
    }
    return registerInstrumentationPromise;
}
