"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const runtime_targets_1 = require("../../src/runtime-targets");
const wasm_1 = require("../../src/utils/wasm");
const assert_typescript_is_valid_1 = require("../assert-typescript-is-valid");
/**
 * Fixed input values for `buildGetWasmModule`.
 */
const ACTIVE_CONNECTOR_TYPE = 'postgresql';
const RUNTIME_BASE = '.';
function makeTypeScriptFiles({ output, compilerBuild }) {
    const CONFIG_BANNER = `let config = { compilerWasm: undefined } as
    {
      compilerWasm?: {
        getRuntime: () => Promise<unknown>
        getQueryCompilerWasmModule: () => Promise<WebAssembly.Module>
        importName: string
      }
    }
    `;
    return {
        './buildGetWasmModule.ts': `${CONFIG_BANNER}${output}`,
        [`./query_compiler_${compilerBuild}_bg.postgresql.mjs`]: 'export const runtime = ``',
        [`./query_compiler_${compilerBuild}_bg.postgresql.js`]: 'module.exports = { runtime: `` }',
        [`./query_compiler_${compilerBuild}_bg.js`]: 'export const runtime = ``',
        [`./query_compiler_${compilerBuild}_bg.postgresql.wasm-base64.js`]: 'module.exports = { wasm: `` }\n',
        [`./query_compiler_${compilerBuild}_bg.postgresql.wasm-base64.mjs`]: 'export const wasm = ``\n',
    };
}
/**
 * Possible input values for `buildGetWasmModule`.
 */
const runtimeNames = ['client', 'wasm-compiler-edge'];
const targets = runtime_targets_1.supportedInternalRuntimes;
const moduleFormats = ['cjs', 'esm'];
const builds = ['fast', 'small'];
function makeTestCombinations() {
    const combinations = [];
    for (const runtimeName of runtimeNames) {
        for (const target of targets) {
            // Skip impossible combinations
            if (['wasm-compiler-edge'].includes(runtimeName) && !['vercel-edge', 'workerd'].includes(target)) {
                continue;
            }
            for (const moduleFormat of moduleFormats) {
                for (const compilerBuild of builds) {
                    const testName = `compiler-${compilerBuild}-${runtimeName}-${target}-${moduleFormat}`;
                    combinations.push({
                        testName,
                        runtimeName,
                        target,
                        moduleFormat,
                        compilerBuild,
                    });
                }
            }
        }
    }
    return combinations;
}
const allCombinations = makeTestCombinations();
(0, vitest_1.describe)('buildGetWasmModule', () => {
    vitest_1.it.concurrent.each(allCombinations)('generates valid TypeScript', ({ testName, moduleFormat, runtimeName, target, compilerBuild }) => {
        const output = (0, wasm_1.buildGetWasmModule)({
            runtimeName,
            runtimeBase: RUNTIME_BASE,
            target,
            activeProvider: ACTIVE_CONNECTOR_TYPE,
            moduleFormat,
            compilerBuild,
        });
        (0, vitest_1.expect)(output).toMatchSnapshot(`${testName}.ts`);
        (0, assert_typescript_is_valid_1.assertTypeScriptIsValid)({
            moduleFormat,
            files: makeTypeScriptFiles({ output, compilerBuild }),
        });
    });
});
