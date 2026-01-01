"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _PrismaClientJsGenerator_instances, _PrismaClientJsGenerator_shouldResolvePrismaClient, _PrismaClientJsGenerator_runtimePath, _PrismaClientJsGenerator_cachedPrismaClientPath, _PrismaClientJsGenerator_getPrismaClientPath, _PrismaClientJsGenerator_getRuntimePath;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaClientJsGenerator = void 0;
const node_path_1 = __importDefault(require("node:path"));
const engines_version_1 = require("@prisma/engines-version");
const internals_1 = require("@prisma/internals");
const package_json_1 = require("../package.json");
const generateClient_1 = require("./generateClient");
const resolvePrismaClient_1 = require("./resolvePrismaClient");
// const MISSING_CUSTOM_OUTPUT_PATH_WARNING = `\
// ${yellow('Warning:')} You did not specify an output path for your \`generator\` in schema.prisma. \
// This behavior is deprecated and will no longer be supported in Prisma 7.0.0. To learn more \
// visit https://pris.ly/cli/output-path`
class PrismaClientJsGenerator {
    constructor({ shouldResolvePrismaClient = true, runtimePath } = {}) {
        _PrismaClientJsGenerator_instances.add(this);
        this.name = 'prisma-client-js';
        _PrismaClientJsGenerator_shouldResolvePrismaClient.set(this, void 0);
        _PrismaClientJsGenerator_runtimePath.set(this, void 0);
        _PrismaClientJsGenerator_cachedPrismaClientPath.set(this, void 0);
        __classPrivateFieldSet(this, _PrismaClientJsGenerator_shouldResolvePrismaClient, shouldResolvePrismaClient, "f");
        __classPrivateFieldSet(this, _PrismaClientJsGenerator_runtimePath, runtimePath, "f");
    }
    async getManifest(config) {
        // TODO: warning disabled for now until we fixed issues around custom output paths - see ORM-976
        // if (!config.output) {
        //   console.warn(MISSING_CUSTOM_OUTPUT_PATH_WARNING)
        // }
        // If `this.#shouldResolvePrismaClient` is true, which is normally the case,
        // we find the default output path by resolving the path to the
        // `@prisma/client` package. While we resolve the absolute path to the
        // package itself, the generator will rewrite it to replace
        // `.../@prisma/client` with `.../.prisma/client`, as long as
        // `config.isCustomOutput` is false.
        //
        // If a custom output path is provided, then the default output path doesn't
        // matter and we could use a static value here, but that unfortunately
        // wouldn't allow us to avoid resolving the client directory and would only
        // delay that until the `generate` method call because we copy the runtime
        // files if a custom output path is used, and we also copy the WASM modules
        // regardles of the output path. Not copying the runtime files is a breaking
        // change, so we can only completely get rid of this behaviour in the new
        // generator.
        //
        // If `this.#shouldResolvePrismaClient` is false, which is the case when
        // using the JSON-RPC compatibility adapter for Prisma Studio, we should use
        // a static value here.
        const defaultOutput = __classPrivateFieldGet(this, _PrismaClientJsGenerator_shouldResolvePrismaClient, "f") ? await __classPrivateFieldGet(this, _PrismaClientJsGenerator_instances, "m", _PrismaClientJsGenerator_getPrismaClientPath).call(this, config) : '.prisma/client';
        return {
            defaultOutput,
            prettyName: 'Prisma Client',
            version: package_json_1.version,
            requiresEngines: [],
            requiresEngineVersion: engines_version_1.enginesVersion,
        };
    }
    async generate(options) {
        const outputDir = (0, internals_1.parseEnvValue)(options.generator.output);
        await (0, generateClient_1.generateClient)({
            datamodel: options.datamodel,
            schemaPath: options.schemaPath,
            binaryPaths: options.binaryPaths,
            datasources: options.datasources,
            outputDir,
            copyRuntime: Boolean(options.generator.config.copyRuntime),
            copyRuntimeSourceMaps: Boolean(process.env.PRISMA_COPY_RUNTIME_SOURCEMAPS),
            runtimeSourcePath: await __classPrivateFieldGet(this, _PrismaClientJsGenerator_instances, "m", _PrismaClientJsGenerator_getRuntimePath).call(this, options.generator),
            dmmf: options.dmmf,
            generator: options.generator,
            engineVersion: options.version,
            clientVersion: package_json_1.version,
            activeProvider: options.datasources[0]?.activeProvider,
            typedSql: options.typedSql,
            compilerBuild: parseCompilerBuildFromUnknown(options.generator.config.compilerBuild),
        });
    }
}
exports.PrismaClientJsGenerator = PrismaClientJsGenerator;
_PrismaClientJsGenerator_shouldResolvePrismaClient = new WeakMap(), _PrismaClientJsGenerator_runtimePath = new WeakMap(), _PrismaClientJsGenerator_cachedPrismaClientPath = new WeakMap(), _PrismaClientJsGenerator_instances = new WeakSet(), _PrismaClientJsGenerator_getPrismaClientPath = async function _PrismaClientJsGenerator_getPrismaClientPath(config) {
    if (__classPrivateFieldGet(this, _PrismaClientJsGenerator_cachedPrismaClientPath, "f")) {
        return __classPrivateFieldGet(this, _PrismaClientJsGenerator_cachedPrismaClientPath, "f");
    }
    __classPrivateFieldSet(this, _PrismaClientJsGenerator_cachedPrismaClientPath, await (0, resolvePrismaClient_1.resolvePrismaClient)(node_path_1.default.dirname(config.sourceFilePath)), "f");
    return __classPrivateFieldGet(this, _PrismaClientJsGenerator_cachedPrismaClientPath, "f");
}, _PrismaClientJsGenerator_getRuntimePath = async function _PrismaClientJsGenerator_getRuntimePath(config) {
    if (__classPrivateFieldGet(this, _PrismaClientJsGenerator_runtimePath, "f")) {
        return __classPrivateFieldGet(this, _PrismaClientJsGenerator_runtimePath, "f");
    }
    __classPrivateFieldSet(this, _PrismaClientJsGenerator_runtimePath, node_path_1.default.join(await __classPrivateFieldGet(this, _PrismaClientJsGenerator_instances, "m", _PrismaClientJsGenerator_getPrismaClientPath).call(this, config), 'runtime'), "f");
    return __classPrivateFieldGet(this, _PrismaClientJsGenerator_runtimePath, "f");
};
function parseCompilerBuildFromUnknown(value) {
    if (value === undefined) {
        return 'fast';
    }
    if (value === 'small' || value === 'fast') {
        return value;
    }
    throw new Error(`Invalid compiler build: ${JSON.stringify(value)}, expected one of: "fast", "small"`);
}
