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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Debug = void 0;
exports.getLogs = getLogs;
exports.clearLogs = clearLogs;
const kleur = __importStar(require("kleur/colors"));
const colors_1 = require("kleur/colors");
const MAX_ARGS_HISTORY = 100;
const COLORS = ['green', 'yellow', 'blue', 'magenta', 'cyan', 'red'];
const argsHistory = [];
let lastTimestamp = Date.now();
let lastColor = 0;
const processEnv = typeof process !== 'undefined' ? process.env : {};
globalThis.DEBUG ?? (globalThis.DEBUG = processEnv.DEBUG ?? '');
globalThis.DEBUG_COLORS ?? (globalThis.DEBUG_COLORS = processEnv.DEBUG_COLORS ? processEnv.DEBUG_COLORS === 'true' : true);
/**
 * Top-level utilities to configure the debug module.
 *
 * @example
 * ```ts
 * import Debug from '@prisma/debug'
 * Debug.enable('prisma:client')
 * const debug = Debug('prisma:client')
 * debug('Hello World')
 * ```
 */
const topProps = {
    enable(namespace) {
        if (typeof namespace === 'string') {
            globalThis.DEBUG = namespace;
        }
    },
    disable() {
        const prev = globalThis.DEBUG;
        globalThis.DEBUG = '';
        return prev;
    },
    // this is the core logic to check if logging should happen or not
    enabled(namespace) {
        // these are the namespaces that we are listening to in DEBUG=...
        const listenedNamespaces = globalThis.DEBUG.split(',').map((s) => {
            return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); // escape regex except "*"
        });
        // we take incoming namespaces and check then against listened
        const isListened = listenedNamespaces.some((listenedNamespace) => {
            if (listenedNamespace === '' || listenedNamespace[0] === '-')
                return false;
            return namespace.match(RegExp(listenedNamespace.split('*').join('.*') + '$'));
        });
        // we take incoming namespaces and check then against excluded
        const isExcluded = listenedNamespaces.some((listenedNamespace) => {
            if (listenedNamespace === '' || listenedNamespace[0] !== '-')
                return false;
            return namespace.match(RegExp(listenedNamespace.slice(1).split('*').join('.*') + '$'));
        });
        return isListened && !isExcluded;
    },
    log: (...args) => {
        const [namespace, format, ...rest] = args;
        // Note: `console.warn` / `console.log` use `util.format` internally, so they can handle
        // `printf`-style string interpolation.
        const logWithFormatting = console.warn ?? console.log;
        // console only formats first arg, concat ns+format
        logWithFormatting(`${namespace} ${format}`, ...rest);
    },
    formatters: {}, // not implemented
};
/**
 * Create a new debug instance with the given namespace.
 *
 * @example
 * ```ts
 * import Debug from '@prisma/debug'
 * const debug = Debug('prisma:client')
 * debug('Hello World')
 * ```
 */
function debugCreate(namespace) {
    const instanceProps = {
        color: COLORS[lastColor++ % COLORS.length],
        enabled: topProps.enabled(namespace),
        namespace: namespace,
        log: topProps.log,
        extend: () => { }, // not implemented
    };
    const debugCall = (...args) => {
        const { enabled, namespace, color, log } = instanceProps;
        // we push the args to our history of args
        if (args.length !== 0) {
            argsHistory.push([namespace, ...args]);
        }
        // if it is too big, then we remove some
        if (argsHistory.length > MAX_ARGS_HISTORY) {
            argsHistory.shift();
        }
        if (topProps.enabled(namespace) || enabled) {
            const stringArgs = args.map((arg) => {
                if (typeof arg === 'string') {
                    return arg;
                }
                return safeStringify(arg);
            });
            const ms = `+${Date.now() - lastTimestamp}ms`;
            lastTimestamp = Date.now();
            if (globalThis.DEBUG_COLORS) {
                log(kleur[color]((0, colors_1.bold)(namespace)), ...stringArgs, kleur[color](ms));
            }
            else {
                log(namespace, ...stringArgs, ms);
            }
        }
    };
    return new Proxy(debugCall, {
        get: (_, prop) => instanceProps[prop],
        set: (_, prop, value) => (instanceProps[prop] = value),
    });
}
const Debug = new Proxy(debugCreate, {
    get: (_, prop) => topProps[prop],
    set: (_, prop, value) => (topProps[prop] = value),
});
exports.Debug = Debug;
function safeStringify(value, indent = 2) {
    const cache = new Set();
    return JSON.stringify(value, (key, value) => {
        if (typeof value === 'object' && value !== null) {
            if (cache.has(value)) {
                return `[Circular *]`;
            }
            cache.add(value);
        }
        else if (typeof value === 'bigint') {
            return value.toString();
        }
        return value;
    }, indent);
}
/**
 * We can get the logs for all the last {@link MAX_ARGS_HISTORY} ${@link debugCall} that
 * have happened in the different packages. Useful to generate error report links.
 * @see https://stackoverflow.com/questions/417142/what-is-the-maximum-length-of-a-url-in-different-browsers
 * @param numChars
 * @returns
 */
function getLogs(numChars = 7500) {
    const logs = argsHistory
        .map(([namespace, ...args]) => {
        return `${namespace} ${args
            .map((arg) => {
            if (typeof arg === 'string') {
                return arg;
            }
            else {
                return JSON.stringify(arg);
            }
        })
            .join(' ')}`;
    })
        .join('\n');
    if (logs.length < numChars) {
        return logs;
    }
    return logs.slice(-numChars);
}
function clearLogs() {
    argsHistory.length = 0;
}
exports.default = Debug;
