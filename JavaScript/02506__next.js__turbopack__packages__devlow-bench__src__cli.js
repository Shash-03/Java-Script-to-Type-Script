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
const minimist_1 = __importDefault(require("minimist"));
const describe_js_1 = require("./describe.js");
const path_1 = require("path");
const index_js_1 = require("./index.js");
const compose_js_1 = __importDefault(require("./interfaces/compose.js"));
const url_1 = require("url");
(async () => {
    const knownArgs = new Set([
        'scenario',
        's',
        'json',
        'j',
        'console',
        'datadog',
        'snowflake',
        'interactive',
        'i',
        'help',
        'h',
        '?',
        '_',
    ]);
    const args = (0, minimist_1.default)(process.argv.slice(2), {
        alias: {
            s: 'scenario',
            j: 'json',
            i: 'interactive',
            '?': 'help',
            h: 'help',
        },
    });
    if (args.help || (Object.keys(args).length === 1 && args._.length === 0)) {
        console.log('Usage: devlow-bench [options] <scenario files>');
        console.log('## Selecting scenarios');
        console.log('  --scenario=<filter>, -s=<filter>   Only run the scenario with the given name');
        console.log('  --interactive, -i                  Select scenarios and variants interactively');
        console.log('  --<prop>=<value>                   Filter by any variant property defined in scenarios');
        console.log('## Output');
        console.log('  --json=<path>, -j=<path>           Write the results to the given path as JSON');
        console.log('  --console                          Print the results to the console');
        console.log('  --datadog[=<hostname>]             Upload the results to Datadog');
        console.log('                                     (requires DATADOG_API_KEY environment variables)');
        console.log('  --snowflake[=<batch-uri>]          Upload the results to Snowflake');
        console.log('                                     (requires SNOWFLAKE_TOPIC_NAME and SNOWFLAKE_SCHEMA_ID and environment variables)');
        console.log('## Help');
        console.log('  --help, -h, -?                     Show this help');
    }
    const scenarios = [];
    (0, describe_js_1.setCurrentScenarios)(scenarios);
    for (const path of args._) {
        await Promise.resolve(`${(0, url_1.pathToFileURL)((0, path_1.join)(process.cwd(), path)).toString()}`).then(s => __importStar(require(s)));
    }
    (0, describe_js_1.setCurrentScenarios)(null);
    const cliIface = {
        filterScenarios: async (scenarios) => {
            if (args.scenario) {
                const filter = [].concat(args.scenario);
                return scenarios.filter((s) => filter.some((filter) => s.name.includes(filter)));
            }
            return scenarios;
        },
        filterScenarioVariants: async (variants) => {
            const propEntries = Object.entries(args).filter(([key]) => !knownArgs.has(key));
            if (propEntries.length === 0)
                return variants;
            for (const [key, value] of propEntries) {
                const values = (Array.isArray(value) ? value : [value]).map((v) => v.toString());
                variants = variants.filter((variant) => {
                    const prop = variant.props[key];
                    if (typeof prop === 'undefined')
                        return false;
                    const str = prop.toString();
                    return values.some((v) => str.includes(v));
                });
            }
            return variants;
        },
    };
    let ifaces = [
        cliIface,
        args.interactive && (await Promise.resolve().then(() => __importStar(require('./interfaces/interactive.js')))).default(),
        args.json && (await Promise.resolve().then(() => __importStar(require('./interfaces/json.js')))).default(args.json),
        args.datadog &&
            (await Promise.resolve().then(() => __importStar(require('./interfaces/datadog.js')))).default(typeof args.datadog === 'string' ? { host: args.datadog } : undefined),
        args.snowflake &&
            (await Promise.resolve().then(() => __importStar(require('./interfaces/snowflake.js')))).default(typeof args.snowflake === 'string'
                ? { gatewayUri: args.snowflake }
                : undefined),
        args.console !== false &&
            (await Promise.resolve().then(() => __importStar(require('./interfaces/console.js')))).default(),
    ].filter((x) => x);
    await (0, index_js_1.runScenarios)(scenarios, (0, compose_js_1.default)(...ifaces));
})().catch((e) => {
    console.error(e.stack);
    process.exit(1);
});
