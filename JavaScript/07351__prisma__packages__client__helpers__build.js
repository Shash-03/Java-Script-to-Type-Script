"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const build_1 = require("../../../helpers/compile/build");
const fillPlugin_1 = require("../../../helpers/compile/plugins/fill-plugin/fillPlugin");
const nodeProtocolPlugin_1 = require("../../../helpers/compile/plugins/nodeProtocolPlugin");
const noSideEffectsPlugin_1 = require("../../../helpers/compile/plugins/noSideEffectsPlugin");
const wasmQueryCompilerDir = path_1.default.dirname(require.resolve('@prisma/query-compiler-wasm/package.json'));
const fillPluginDir = path_1.default.join('..', '..', 'helpers', 'compile', 'plugins', 'fill-plugin');
const functionPolyfillPath = path_1.default.join(fillPluginDir, 'fillers', 'function.ts');
const runtimeDir = path_1.default.resolve(__dirname, '..', 'runtime');
const DRIVER_ADAPTER_SUPPORTED_PROVIDERS = ['postgresql', 'sqlite', 'mysql', 'sqlserver', 'cockroachdb'];
const MODULE_FORMATS = ['esm', 'cjs'];
const QUERY_COMPILER_BUILD_TYPES = ['fast', 'small'];
function getOutExtension(format) {
    return {
        esm: { '.js': '.mjs' },
        cjs: { '.js': '.js' },
    }[format];
}
const shouldMinify = !process.env.DEV && process.env.MINIFY !== 'false';
const NODE_ESM_BANNER = `\
import * as __banner_node_module from "node:module";
import * as __banner_node_path from "node:path";
import * as process from "node:process";
import * as __banner_node_url from "node:url";
const __filename = __banner_node_url.fileURLToPath(import.meta.url);
globalThis['__dirname'] = __banner_node_path.dirname(__filename);
const require = __banner_node_module.createRequire(import.meta.url);`;
// we define the config for runtime
function nodeRuntimeBuildConfig(targetBuildType, format) {
    return {
        format,
        name: targetBuildType,
        entryPoints: ['src/runtime/index.ts'],
        outfile: `runtime/${targetBuildType}`,
        outExtension: getOutExtension(format),
        bundle: true,
        minify: shouldMinify,
        sourcemap: 'linked',
        emitTypes: ['library', 'client'].includes(targetBuildType),
        external: ['@prisma/client-runtime-utils'],
        define: {
            NODE_CLIENT: 'true',
            TARGET_BUILD_TYPE: JSON.stringify(targetBuildType),
            // that fixes an issue with lz-string umd builds
            'define.amd': 'false',
        },
        plugins: [(0, noSideEffectsPlugin_1.noSideEffectsPlugin)(/^(arg|lz-string)$/), nodeProtocolPlugin_1.nodeProtocolPlugin],
        banner: format === 'esm' ? { js: NODE_ESM_BANNER } : undefined,
    };
}
function wasmBindgenRuntimeConfig(provider, format, buildType) {
    return {
        format,
        name: `query_compiler_${buildType}_bg.${provider}`,
        entryPoints: [`@prisma/query-compiler-wasm/${provider}/query_compiler_${buildType}_bg.js`],
        outfile: `runtime/query_compiler_${buildType}_bg.${provider}`,
        outExtension: getOutExtension(format),
        minify: shouldMinify,
        plugins: [
            (0, fillPlugin_1.fillPlugin)({
                defaultFillers: false,
                fillerOverrides: {
                    Function: {
                        define: 'fn',
                        globals: functionPolyfillPath,
                    },
                },
            }),
        ],
    };
}
// we define the config for browser
function browserBuildConfigs() {
    return MODULE_FORMATS.map((format) => ({
        format,
        name: 'browser',
        entryPoints: ['src/runtime/index-browser.ts'],
        outfile: 'runtime/index-browser',
        outExtension: getOutExtension(format),
        target: ['chrome58', 'firefox57', 'safari11', 'edge16'],
        bundle: true,
        minify: shouldMinify,
        sourcemap: 'linked',
        external: ['@prisma/client-runtime-utils'],
    }));
}
/**
 * Overrides meant for edge and wasm builds
 * If at some point they diverge feel free to split them
 */
const commonRuntimesOverrides = {
    // we remove eval and Function for vercel
    eval: { define: 'undefined' },
    Function: {
        define: 'fn',
        globals: functionPolyfillPath,
    },
};
const runtimesCommonBuildConfig = {
    target: 'ES2022',
    entryPoints: ['src/runtime/index.ts'],
    bundle: true,
    minify: shouldMinify,
    sourcemap: 'linked',
    emitTypes: false,
    define: {
        // that helps us to tree-shake unused things out
        NODE_CLIENT: 'false',
        'globalThis.DEBUG_COLORS': 'false',
        // that fixes an issue with lz-string umd builds
        'define.amd': 'false',
    },
    logLevel: 'error',
    legalComments: 'none',
    external: ['@prisma/client-runtime-utils'],
};
function wasmFileToBase64(wasmBuffer, format = 'esm') {
    const base64 = wasmBuffer.toString('base64');
    const moduleExports = format === 'esm' ? 'export { wasm }' : 'module.exports = { wasm }';
    const encodedWasmContent = `const wasm = "${base64}";\n${moduleExports}\n`;
    return encodedWasmContent;
}
// we define the config for wasm
function wasmEdgeRuntimeBuildConfig(format, name) {
    return {
        ...runtimesCommonBuildConfig,
        format,
        target: 'ES2022',
        name,
        outfile: `runtime/${name}`,
        outExtension: getOutExtension(format),
        define: {
            ...runtimesCommonBuildConfig.define,
            TARGET_BUILD_TYPE: `"${name}"`,
        },
        plugins: [
            (0, fillPlugin_1.fillPlugin)({
                // not yet enabled in edge build while driverAdapters is not GA
                fillerOverrides: { ...commonRuntimesOverrides, ...fillPlugin_1.smallBuffer, ...fillPlugin_1.smallDecimal },
            }),
            {
                name: 'wasm-base64-encoder',
                setup(build) {
                    build.onEnd(() => {
                        const extToModuleFormatMap = {
                            esm: 'mjs',
                            cjs: 'js',
                        };
                        for (const provider of DRIVER_ADAPTER_SUPPORTED_PROVIDERS) {
                            for (const buildType of QUERY_COMPILER_BUILD_TYPES) {
                                const wasmFilePath = path_1.default.join(wasmQueryCompilerDir, provider, `query_compiler_${buildType}_bg.wasm`);
                                try {
                                    const wasmBuffer = fs_1.default.readFileSync(wasmFilePath);
                                    for (const [moduleFormat, extension] of Object.entries(extToModuleFormatMap)) {
                                        const base64FilePath = path_1.default.join(runtimeDir, `query_compiler_${buildType}_bg.${provider}.wasm-base64.${extension}`);
                                        const base64Content = wasmFileToBase64(wasmBuffer, moduleFormat);
                                        fs_1.default.writeFileSync(base64FilePath, base64Content);
                                    }
                                }
                                catch (error) {
                                    throw new Error(`Failed to create base64 encoded WASM file for ${provider}`, {
                                        cause: error,
                                    });
                                }
                            }
                        }
                    });
                },
            },
        ],
    };
}
// old-style generator compatiblity shim for studio
const generatorBuildConfig = {
    name: 'generator',
    entryPoints: ['src/generation/generator.ts'],
    outfile: 'generator-build/index',
    bundle: true,
    emitTypes: false,
};
// default-index.js file in scripts
const defaultIndexConfig = {
    name: 'default-index',
    entryPoints: ['src/scripts/default-index.ts'],
    outfile: 'scripts/default-index',
    bundle: true,
    emitTypes: false,
};
function writeDtsRexport(fileName) {
    fs_1.default.writeFileSync(path_1.default.join(runtimeDir, fileName), 'export * from "./client"\n');
}
function* allNodeRuntimeBuildConfigs() {
    for (const format of MODULE_FORMATS) {
        yield nodeRuntimeBuildConfig('client', format);
    }
}
function* allWasmEdgeRuntimeConfigs() {
    for (const format of MODULE_FORMATS) {
        yield wasmEdgeRuntimeBuildConfig(format, `wasm-compiler-edge`);
    }
}
function* allWasmBindgenRuntimeConfigs() {
    for (const provider of DRIVER_ADAPTER_SUPPORTED_PROVIDERS) {
        for (const format of MODULE_FORMATS) {
            for (const buildType of QUERY_COMPILER_BUILD_TYPES) {
                yield wasmBindgenRuntimeConfig(provider, format, buildType);
            }
        }
    }
}
void (0, build_1.build)([
    generatorBuildConfig,
    ...allNodeRuntimeBuildConfigs(),
    ...browserBuildConfigs(),
    ...allWasmEdgeRuntimeConfigs(),
    ...allWasmBindgenRuntimeConfigs(),
    defaultIndexConfig,
]).then(() => {
    writeDtsRexport('wasm-compiler-edge.d.ts');
});
