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
// add all jest-extended matchers
// see https://jest-extended.jestcommunity.dev/docs/matchers/
const node_util_1 = require("node:util");
const matchers = __importStar(require("jest-extended"));
const jest_snapshot_1 = require("jest-snapshot");
const CallSite_1 = require("../../../src/runtime/utils/CallSite");
const createErrorMessageWithContext_1 = require("../../../src/runtime/utils/createErrorMessageWithContext");
process.env.PRISMA_HIDE_PREVIEW_FLAG_WARNINGS = 'true';
expect.extend(matchers);
expect.extend({
    toMatchPrismaErrorSnapshot(received) {
        if (!(received instanceof Error)) {
            return {
                message: () => 'Expected instance of error',
                pass: false,
            };
        }
        // @ts-expect-error: jest-snapshot and jest typings are incompatible,
        // even though custom snapshot matchers supposed to work this way
        return jest_snapshot_1.toMatchSnapshot.call(this, sanitizeLineNumbers(received.message));
    },
    toMatchPrismaErrorInlineSnapshot(received, ...rest) {
        if (!(received instanceof Error)) {
            return {
                message: () => 'Expected instance of error',
                pass: false,
            };
        }
        // @ts-expect-error: jest-snapshot and jest typings are incompatible,
        // even though custom snapshot matchers supposed to work this way
        return jest_snapshot_1.toMatchInlineSnapshot.call(this, sanitizeLineNumbers(received.message), ...rest);
    },
});
function sanitizeLineNumbers(message) {
    return (0, node_util_1.stripVTControlCharacters)(message).replace(/^(\s*→?\s+)\d+/gm, '$1XX');
}
/**
 * Utility that busts test flakiness by running the same test multiple times.
 * This is especially useful for tests that fail locally but not on CI.
 * @param n Number of times to repeat the test
 * @returns
 */
function testRepeat(n) {
    const getRepeatProxy = (jestCall) => {
        return new Proxy(jestCall, {
            // re-wrap the jest call to be repeated
            apply(target, thisArg, [name, cb, timeout]) {
                for (let i = 0; i < n; i++) {
                    target(`${name} #${i}`, cb, timeout);
                }
            },
            // if not a call but eg. jest.concurrent
            get(target, prop) {
                return getRepeatProxy(target[prop]);
            },
        });
    };
    return getRepeatProxy(test);
}
// allows to .skip.skip.skip... a test
const skip = new Proxy(it.skip, {
    get(target, prop) {
        if (prop === 'skip')
            return it.skip;
        return target[prop];
    },
});
globalThis.beforeAll = process.env.TEST_GENERATE_ONLY === 'true' ? () => { } : beforeAll;
globalThis.afterAll = process.env.TEST_GENERATE_ONLY === 'true' ? () => { } : afterAll;
globalThis.beforeEach = process.env.TEST_GENERATE_ONLY === 'true' ? () => { } : beforeEach;
globalThis.afterEach = process.env.TEST_GENERATE_ONLY === 'true' ? () => { } : afterEach;
globalThis.test = process.env.TEST_GENERATE_ONLY === 'true' ? skip : test;
globalThis.testIf = (condition) => (condition && process.env.TEST_GENERATE_ONLY !== 'true' ? test : skip);
globalThis.skipTestIf = (condition) => (condition || process.env.TEST_GENERATE_ONLY === 'true' ? skip : test);
globalThis.describeIf = (condition) => (condition ? describe : describe.skip);
globalThis.testRepeat = testRepeat;
// @ts-ignore, a global variable that is injected by us to make our snapshots
// work in clients that cannot read from disk (e.g. wasm or edge clients)
globalThis.$getTemplateParameters = createErrorMessageWithContext_1.getTemplateParameters;
// @ts-ignore, a global variable that is injected by us to make our snapshots
// work in clients that cannot read from disk (e.g. wasm or edge clients)
globalThis.$EnabledCallSite = CallSite_1.EnabledCallSite;
