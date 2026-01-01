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
exports.logStartInfo = logStartInfo;
exports.getStartServerInfo = getStartServerInfo;
const env_1 = require("@next/env");
const inspector = __importStar(require("inspector"));
const Log = __importStar(require("../../build/output/log"));
const picocolors_1 = require("../../lib/picocolors");
const constants_1 = require("../../shared/lib/constants");
const config_1 = __importDefault(require("../config"));
const config_schema_1 = require("../config-schema");
function logStartInfo({ networkUrl, appUrl, envInfo, experimentalFeatures, logBundler, cacheComponents, }) {
    let versionSuffix = '';
    const parts = [];
    if (logBundler) {
        if (process.env.TURBOPACK) {
            parts.push('Turbopack');
        }
        else if (process.env.NEXT_RSPACK) {
            parts.push('Rspack');
        }
        else {
            parts.push('webpack');
        }
    }
    if (cacheComponents) {
        parts.push('Cache Components');
    }
    if (parts.length > 0) {
        versionSuffix = ` (${parts.join(', ')})`;
    }
    Log.bootstrap(`${(0, picocolors_1.bold)((0, picocolors_1.purple)(`${Log.prefixes.ready} Next.js ${process.env.__NEXT_VERSION}`))}${versionSuffix}`);
    if (appUrl) {
        Log.bootstrap(`- Local:         ${appUrl}`);
    }
    if (networkUrl) {
        Log.bootstrap(`- Network:       ${networkUrl}`);
    }
    const inspectorUrl = inspector.url();
    if (inspectorUrl) {
        // Could also parse this port from the inspector URL.
        // process.debugPort will always be defined even if the process is not being inspected.
        // The full URL seems noisy as far as I can tell.
        // Node.js will print the full URL anyway.
        const debugPort = process.debugPort;
        Log.bootstrap(`- Debugger port: ${debugPort}`);
    }
    if (envInfo?.length)
        Log.bootstrap(`- Environments: ${envInfo.join(', ')}`);
    if (experimentalFeatures?.length) {
        Log.bootstrap(`- Experiments (use with caution):`);
        for (const exp of experimentalFeatures) {
            const isValid = Object.prototype.hasOwnProperty.call(config_schema_1.experimentalSchema, exp.key);
            if (isValid) {
                const symbol = typeof exp.value === 'boolean'
                    ? exp.value === true
                        ? (0, picocolors_1.bold)('✓')
                        : (0, picocolors_1.bold)('⨯')
                    : '·';
                const suffix = typeof exp.value === 'number' || typeof exp.value === 'string'
                    ? `: ${JSON.stringify(exp.value)}`
                    : '';
                const reason = exp.reason ? ` (${exp.reason})` : '';
                Log.bootstrap(`  ${symbol} ${exp.key}${suffix}${reason}`);
            }
            else {
                Log.bootstrap(`  ? ${(0, picocolors_1.strikethrough)(exp.key)} (invalid experimental key)`);
            }
        }
    }
    // New line after the bootstrap info
    Log.info('');
}
async function getStartServerInfo({ dir, dev, debugPrerender, }) {
    let experimentalFeatures = [];
    let cacheComponents = false;
    const config = await (0, config_1.default)(dev ? constants_1.PHASE_DEVELOPMENT_SERVER : constants_1.PHASE_PRODUCTION_BUILD, dir, {
        reportExperimentalFeatures(features) {
            experimentalFeatures = features.sort(({ key: a }, { key: b }) => a.localeCompare(b));
        },
        debugPrerender,
        silent: false,
    });
    cacheComponents = !!config.cacheComponents;
    // we need to reset env if we are going to create
    // the worker process with the esm loader so that the
    // initial env state is correct
    let envInfo = [];
    const { loadedEnvFiles } = (0, env_1.loadEnvConfig)(dir, true, console, false);
    if (loadedEnvFiles.length > 0) {
        envInfo = loadedEnvFiles.map((f) => f.path);
    }
    return {
        envInfo,
        experimentalFeatures,
        cacheComponents,
    };
}
