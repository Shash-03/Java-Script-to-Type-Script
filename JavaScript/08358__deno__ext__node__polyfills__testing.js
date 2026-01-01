"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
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
var _NodeTestContext_denoContext, _NodeTestContext_afterHooks, _NodeTestContext_beforeHooks, _NodeTestContext_parent, _NodeTestContext_skipped, _TestSuite_denoTestContext;
Object.defineProperty(exports, "__esModule", { value: true });
exports.mock = void 0;
exports.run = run;
exports.test = test;
exports.describe = describe;
exports.suite = suite;
exports.it = it;
exports.before = before;
exports.after = after;
exports.beforeEach = beforeEach;
exports.afterEach = afterEach;
const mod_js_1 = require("ext:core/mod.js");
const { PromisePrototypeThen, ArrayPrototypePush, ArrayPrototypeForEach, SafePromiseAll, TypeError, SafeArrayIterator, SafePromisePrototypeFinally, Symbol, } = mod_js_1.primordials;
const _utils_ts_1 = require("ext:deno_node/_utils.ts");
const node_assert_1 = __importDefault(require("node:assert"));
const methodsToCopy = [
    "deepEqual",
    "deepStrictEqual",
    "doesNotMatch",
    "doesNotReject",
    "doesNotThrow",
    "equal",
    "fail",
    "ifError",
    "match",
    "notDeepEqual",
    "notDeepStrictEqual",
    "notEqual",
    "notStrictEqual",
    "partialDeepStrictEqual",
    "rejects",
    "strictEqual",
    "throws",
    "ok",
];
/** `assert` object available via t.assert */
let assertObject = undefined;
function getAssertObject() {
    if (assertObject === undefined) {
        assertObject = { __proto__: null };
        ArrayPrototypeForEach(methodsToCopy, (method) => {
            assertObject[method] = node_assert_1.default[method];
        });
    }
    return assertObject;
}
function run() {
    (0, _utils_ts_1.notImplemented)("test.run");
}
function noop() { }
const skippedSymbol = Symbol("skipped");
class NodeTestContext {
    constructor(t, parent) {
        _NodeTestContext_denoContext.set(this, void 0);
        _NodeTestContext_afterHooks.set(this, []);
        _NodeTestContext_beforeHooks.set(this, []);
        _NodeTestContext_parent.set(this, void 0);
        _NodeTestContext_skipped.set(this, false);
        __classPrivateFieldSet(this, _NodeTestContext_denoContext, t, "f");
        __classPrivateFieldSet(this, _NodeTestContext_parent, parent, "f");
    }
    get [(_NodeTestContext_denoContext = new WeakMap(), _NodeTestContext_afterHooks = new WeakMap(), _NodeTestContext_beforeHooks = new WeakMap(), _NodeTestContext_parent = new WeakMap(), _NodeTestContext_skipped = new WeakMap(), skippedSymbol)]() {
        return __classPrivateFieldGet(this, _NodeTestContext_skipped, "f") || (__classPrivateFieldGet(this, _NodeTestContext_parent, "f")?.[skippedSymbol] ?? false);
    }
    get assert() {
        return getAssertObject();
    }
    get signal() {
        (0, _utils_ts_1.notImplemented)("test.TestContext.signal");
        return null;
    }
    get name() {
        (0, _utils_ts_1.notImplemented)("test.TestContext.name");
        return null;
    }
    diagnostic(message) {
        // deno-lint-ignore no-console
        console.log("DIAGNOSTIC:", message);
    }
    get mock() {
        (0, _utils_ts_1.notImplemented)("test.TestContext.mock");
        return null;
    }
    runOnly() {
        (0, _utils_ts_1.notImplemented)("test.TestContext.runOnly");
        return null;
    }
    skip() {
        __classPrivateFieldSet(this, _NodeTestContext_skipped, true, "f");
        return null;
    }
    todo() {
        __classPrivateFieldSet(this, _NodeTestContext_skipped, true, "f");
        return null;
    }
    test(name, options, fn) {
        const prepared = prepareOptions(name, options, fn, {});
        // deno-lint-ignore no-this-alias
        const parentContext = this;
        const after = async () => {
            for (const hook of new SafeArrayIterator(__classPrivateFieldGet(this, _NodeTestContext_afterHooks, "f"))) {
                await hook();
            }
        };
        const before = async () => {
            for (const hook of new SafeArrayIterator(__classPrivateFieldGet(this, _NodeTestContext_beforeHooks, "f"))) {
                await hook();
            }
        };
        return PromisePrototypeThen(__classPrivateFieldGet(this, _NodeTestContext_denoContext, "f").step({
            name: prepared.name,
            fn: async (denoTestContext) => {
                const newNodeTextContext = new NodeTestContext(denoTestContext, parentContext);
                try {
                    await before();
                    await prepared.fn(newNodeTextContext);
                    await after();
                }
                catch (err) {
                    if (!newNodeTextContext[skippedSymbol]) {
                        throw err;
                    }
                    try {
                        await after();
                    }
                    catch { /* ignore, test is already failing */ }
                }
            },
            ignore: prepared.options.todo || prepared.options.skip,
            sanitizeExit: false,
            sanitizeOps: false,
            sanitizeResources: false,
        }), () => undefined);
    }
    before(fn, _options) {
        if (typeof fn !== "function") {
            throw new TypeError("before() requires a function");
        }
        ArrayPrototypePush(__classPrivateFieldGet(this, _NodeTestContext_beforeHooks, "f"), fn);
    }
    after(fn, _options) {
        if (typeof fn !== "function") {
            throw new TypeError("after() requires a function");
        }
        ArrayPrototypePush(__classPrivateFieldGet(this, _NodeTestContext_afterHooks, "f"), fn);
    }
    beforeEach(_fn, _options) {
        (0, _utils_ts_1.notImplemented)("test.TestContext.beforeEach");
    }
    afterEach(_fn, _options) {
        (0, _utils_ts_1.notImplemented)("test.TestContext.afterEach");
    }
}
let currentSuite = null;
class TestSuite {
    constructor(t) {
        _TestSuite_denoTestContext.set(this, void 0);
        this.steps = [];
        __classPrivateFieldSet(this, _TestSuite_denoTestContext, t, "f");
    }
    addTest(name, options, fn, overrides) {
        const prepared = prepareOptions(name, options, fn, overrides);
        const step = __classPrivateFieldGet(this, _TestSuite_denoTestContext, "f").step({
            name: prepared.name,
            fn: async (denoTestContext) => {
                const newNodeTextContext = new NodeTestContext(denoTestContext, undefined);
                try {
                    return await prepared.fn(newNodeTextContext);
                }
                catch (err) {
                    if (newNodeTextContext[skippedSymbol]) {
                        return undefined;
                    }
                    else {
                        throw err;
                    }
                }
            },
            ignore: prepared.options.todo || prepared.options.skip,
            sanitizeExit: false,
            sanitizeOps: false,
            sanitizeResources: false,
        });
        ArrayPrototypePush(this.steps, step);
    }
    addSuite(name, options, fn, overrides) {
        const prepared = prepareOptions(name, options, fn, overrides);
        // deno-lint-ignore prefer-primordials
        const { promise, resolve } = Promise.withResolvers();
        const step = __classPrivateFieldGet(this, _TestSuite_denoTestContext, "f").step({
            name: prepared.name,
            fn: wrapSuiteFn(prepared.fn, resolve),
            ignore: prepared.options.todo || prepared.options.skip,
            sanitizeExit: false,
            sanitizeOps: false,
            sanitizeResources: false,
        });
        ArrayPrototypePush(this.steps, step);
        return promise;
    }
}
_TestSuite_denoTestContext = new WeakMap();
function prepareOptions(name, options, fn, overrides) {
    if (typeof name === "function") {
        fn = name;
    }
    else if (name !== null && typeof name === "object") {
        fn = options;
        options = name;
    }
    else if (typeof options === "function") {
        fn = options;
    }
    if (options === null || typeof options !== "object") {
        options = {};
    }
    const finalOptions = { ...options, ...overrides };
    // TODO(bartlomieju): these options are currently not handled
    // const { concurrency, timeout, signal } = finalOptions;
    if (typeof fn !== "function") {
        fn = noop;
    }
    if (typeof name !== "string" || name === "") {
        name = fn.name || "<anonymous>";
    }
    return { fn, options: finalOptions, name };
}
function wrapTestFn(fn, resolve) {
    return async function (t) {
        const nodeTestContext = new NodeTestContext(t, undefined);
        try {
            await fn(nodeTestContext);
        }
        catch (err) {
            if (!nodeTestContext[skippedSymbol]) {
                throw err;
            }
        }
        finally {
            resolve();
        }
    };
}
function prepareDenoTest(name, options, fn, overrides) {
    const prepared = prepareOptions(name, options, fn, overrides);
    // TODO(iuioiua): Update once there's a primordial for `Promise.withResolvers()`.
    // deno-lint-ignore prefer-primordials
    const { promise, resolve } = Promise.withResolvers();
    const denoTestOptions = {
        name: prepared.name,
        fn: wrapTestFn(prepared.fn, resolve),
        only: prepared.options.only,
        ignore: prepared.options.todo || prepared.options.skip,
        sanitizeExit: false,
        sanitizeOps: false,
        sanitizeResources: false,
    };
    Deno.test(denoTestOptions);
    return promise;
}
function wrapSuiteFn(fn, resolve) {
    return function (t) {
        const prevSuite = currentSuite;
        const suite = currentSuite = new TestSuite(t);
        try {
            fn();
        }
        finally {
            currentSuite = prevSuite;
        }
        return SafePromisePrototypeFinally(SafePromiseAll(suite.steps), resolve);
    };
}
function prepareDenoTestForSuite(name, options, fn, overrides) {
    const prepared = prepareOptions(name, options, fn, overrides);
    // deno-lint-ignore prefer-primordials
    const { promise, resolve } = Promise.withResolvers();
    const denoTestOptions = {
        name: prepared.name,
        fn: wrapSuiteFn(prepared.fn, resolve),
        only: prepared.options.only,
        ignore: prepared.options.todo || prepared.options.skip,
        sanitizeExit: false,
        sanitizeOps: false,
        sanitizeResources: false,
    };
    Deno.test(denoTestOptions);
    return promise;
}
function test(name, options, fn, overrides) {
    if (currentSuite) {
        return currentSuite.addTest(name, options, fn, overrides);
    }
    return prepareDenoTest(name, options, fn, overrides);
}
test.skip = function skip(name, options, fn) {
    return test(name, options, fn, { skip: true });
};
test.todo = function todo(name, options, fn) {
    return test(name, options, fn, { todo: true });
};
test.only = function only(name, options, fn) {
    return test(name, options, fn, { only: true });
};
function describe(name, options, fn) {
    return suite(name, options, fn, {});
}
describe.skip = function skip(name, options, fn) {
    return suite.skip(name, options, fn);
};
describe.todo = function todo(name, options, fn) {
    return suite.todo(name, options, fn);
};
describe.only = function only(name, options, fn) {
    return suite.only(name, options, fn);
};
function suite(name, options, fn, overrides) {
    if (currentSuite) {
        return currentSuite.addSuite(name, options, fn, overrides);
    }
    return prepareDenoTestForSuite(name, options, fn, overrides);
}
suite.skip = function skip(name, options, fn) {
    return suite(name, options, fn, { skip: true });
};
suite.todo = function todo(name, options, fn) {
    return suite(name, options, fn, { todo: true });
};
suite.only = function only(name, options, fn) {
    return suite(name, options, fn, { only: true });
};
function it(name, options, fn) {
    return test(name, options, fn, {});
}
it.skip = function skip(name, options, fn) {
    return test.skip(name, options, fn);
};
it.todo = function todo(name, options, fn) {
    return test.todo(name, options, fn);
};
it.only = function only(name, options, fn) {
    return test.only(name, options, fn);
};
function before() {
    (0, _utils_ts_1.notImplemented)("test.before");
}
function after() {
    (0, _utils_ts_1.notImplemented)("test.after");
}
function beforeEach() {
    (0, _utils_ts_1.notImplemented)("test.beforeEach");
}
function afterEach() {
    (0, _utils_ts_1.notImplemented)("test.afterEach");
}
test.it = it;
test.describe = describe;
test.suite = suite;
exports.mock = {
    fn: () => {
        (0, _utils_ts_1.notImplemented)("test.mock.fn");
    },
    getter: () => {
        (0, _utils_ts_1.notImplemented)("test.mock.getter");
    },
    method: () => {
        (0, _utils_ts_1.notImplemented)("test.mock.method");
    },
    reset: () => {
        (0, _utils_ts_1.notImplemented)("test.mock.reset");
    },
    restoreAll: () => {
        (0, _utils_ts_1.notImplemented)("test.mock.restoreAll");
    },
    setter: () => {
        (0, _utils_ts_1.notImplemented)("test.mock.setter");
    },
    timers: {
        enable: () => {
            (0, _utils_ts_1.notImplemented)("test.mock.timers.enable");
        },
        reset: () => {
            (0, _utils_ts_1.notImplemented)("test.mock.timers.reset");
        },
        tick: () => {
            (0, _utils_ts_1.notImplemented)("test.mock.timers.tick");
        },
        runAll: () => {
            (0, _utils_ts_1.notImplemented)("test.mock.timers.runAll");
        },
    },
};
test.test = test;
exports.default = test;
