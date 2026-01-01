"use strict";
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
Object.defineProperty(exports, "__esModule", { value: true });
const node_async_hooks_1 = require("node:async_hooks");
const promise_with_resolvers_1 = require("../../shared/lib/promise-with-resolvers");
const fast_set_immediate_external_1 = require("./fast-set-immediate.external");
const app_render_scheduling_1 = require("../app-render/app-render-scheduling");
function createLogger() {
    const logs = [];
    const log = (...args) => {
        const { inspect } = require('node:util');
        const { writeFileSync } = require('node:fs');
        let logLine = args
            .map((arg) => typeof arg === 'string' ? arg : inspect(arg, { colors: true }))
            .join(' ');
        logs.push(logLine);
        writeFileSync(process.stdout.fd, logLine + '\n');
    };
    return { logs, log };
}
it('runs immediates after each task', async () => {
    const { log, logs } = createLogger();
    const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
    setTimeout(() => {
        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
        log('timeout 1');
        setImmediate(() => {
            log('timeout 1 -> immediate 1');
            process.nextTick(() => {
                log('timeout 1 -> immediate 1 -> nextTick 1');
                queueMicrotask(() => {
                    log('timeout 1 -> immediate 1 -> nextTick 1 -> microtask 1');
                });
                queueMicrotask(() => {
                    process.nextTick(() => {
                        log('timeout 1 -> immediate 1 -> nextTick 1 -> microtask 2 -> nextTick');
                    });
                });
            });
        });
        setImmediate(() => {
            log('timeout 1 -> immediate 2');
        });
        process.nextTick(() => {
            log('timeout 1 -> nextTick 1');
            queueMicrotask(() => {
                log('timeout 1 -> nextTick 1 -> microtask 1');
            });
            queueMicrotask(() => {
                process.nextTick(() => {
                    log('timeout 1 -> nextTick 1 -> microtask 2 -> nextTick');
                });
            });
            process.nextTick(() => {
                log('timeout 1 -> nextTick 1 -> nextTick 1');
            });
        });
    });
    setTimeout(() => {
        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
        log('timeout 2');
        setImmediate(() => {
            log('timeout 2 -> immediate 1');
            setImmediate(() => {
                log('timeout 2 -> immediate 1 -> immediate 1');
            });
        });
    });
    setTimeout(() => {
        log('timeout 3');
        try {
            (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
            done.resolve();
        }
        catch (err) {
            done.reject(err);
        }
    });
    await done.promise;
    expect(logs).toEqual([
        // ===================================
        'timeout 1',
        'timeout 1 -> nextTick 1',
        'timeout 1 -> nextTick 1 -> nextTick 1',
        'timeout 1 -> nextTick 1 -> microtask 1',
        'timeout 1 -> nextTick 1 -> microtask 2 -> nextTick',
        // ======================
        'timeout 1 -> immediate 1',
        'timeout 1 -> immediate 1 -> nextTick 1',
        'timeout 1 -> immediate 1 -> nextTick 1 -> microtask 1',
        'timeout 1 -> immediate 1 -> nextTick 1 -> microtask 2 -> nextTick',
        // ======================
        'timeout 1 -> immediate 2',
        // ===================================
        'timeout 2',
        // ======================
        'timeout 2 -> immediate 1',
        // ======================
        'timeout 2 -> immediate 1 -> immediate 1',
        // ===================================
        'timeout 3',
    ]);
});
it('only affects the task it is called in', async () => {
    const { log, logs } = createLogger();
    const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
    // This test includes a native setImmediate, so we want to avoid
    // flakiness due to timer/immediate interleaving
    const scheduleTimeout = (0, app_render_scheduling_1.createAtomicTimerGroup)();
    scheduleTimeout(() => {
        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
        log('timeout 1');
        setImmediate(() => {
            log('timeout 1 -> immediate 1 (fast)');
            setImmediate(() => {
                log('timeout 1 -> immediate 1 (fast) -> immediate 1 (fast)');
            });
        });
    });
    scheduleTimeout(() => {
        log('timeout 2');
        try {
            (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
            // resolved elsewhere
        }
        catch (err) {
            done.reject(err);
        }
        // NOTE: native immediate
        setImmediate(() => {
            log('timeout 2 -> immediate 1 (native)');
            done.resolve();
        });
    });
    scheduleTimeout(() => {
        log('timeout 3');
        try {
            (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
            // resolved elsewhere
        }
        catch (err) {
            done.reject(err);
        }
    });
    await done.promise;
    expect(logs).toEqual([
        // ===================================
        'timeout 1',
        // ======================
        'timeout 1 -> immediate 1 (fast)',
        // ======================
        'timeout 1 -> immediate 1 (fast) -> immediate 1 (fast)',
        // ===================================
        'timeout 2',
        // ===================================
        'timeout 3',
        // ======================
        'timeout 2 -> immediate 1 (native)',
    ]);
});
it('does not run immediates scheduled before it was called', async () => {
    const { log, logs } = createLogger();
    const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
    // This test includes a native setImmediate, so we want to avoid
    // flakiness due to timer/immediate interleaving
    const scheduleTimeout = (0, app_render_scheduling_1.createAtomicTimerGroup)();
    scheduleTimeout(() => {
        log('timeout 1');
        // NOTE: native immediate
        setImmediate(() => {
            log('timeout 1 -> immediate 1 (native)');
            done.resolve();
        });
        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
        setImmediate(() => {
            log('timeout 1 -> immediate 2 (fast)');
        });
    });
    scheduleTimeout(() => {
        log('timeout 2');
        try {
            (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
            // resolved elsewhere
        }
        catch (err) {
            done.reject(err);
        }
    });
    await done.promise;
    expect(logs).toEqual([
        // ===================================
        'timeout 1',
        // ======================
        'timeout 1 -> immediate 2 (fast)',
        // ===================================
        'timeout 2',
        // ======================
        'timeout 1 -> immediate 1 (native)',
    ]);
});
it('runs immediates scheduled in nextTick', async () => {
    const { log, logs } = createLogger();
    const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
    setTimeout(() => {
        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
        log('timeout 1');
        process.nextTick(() => {
            setImmediate(() => {
                log('timeout 1 -> nextTick -> immediate 1');
                process.nextTick(() => {
                    setImmediate(() => {
                        log('timeout 1 -> nextTick -> immediate 1 -> nextTick -> immediate 1');
                    });
                });
            });
        });
    });
    setTimeout(() => {
        log('timeout 2');
        try {
            (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
            done.resolve();
        }
        catch (err) {
            done.reject(err);
        }
    });
    await done.promise;
    expect(logs).toEqual([
        // ===================================
        'timeout 1',
        // ======================
        'timeout 1 -> nextTick -> immediate 1',
        // ======================
        'timeout 1 -> nextTick -> immediate 1 -> nextTick -> immediate 1',
        // ===================================
        'timeout 2',
    ]);
});
it('runs ticks and microtasks from immediates before moving onto the next task', async () => {
    const { log, logs } = createLogger();
    const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
    setTimeout(() => {
        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
        log('timeout 1');
        setImmediate(() => {
            log('timeout 1 -> immediate 1');
            queueMicrotask(() => {
                log('timeout 1 -> immediate 1 -> microtask 1');
                queueMicrotask(() => {
                    log('timeout 1 -> immediate 1 -> microtask 1 -> microtask 1');
                });
                process.nextTick(() => {
                    log('timeout 1 -> immediate 1 -> microtask 1 -> nextTick');
                });
            });
            process.nextTick(() => {
                log('timeout 1 -> immediate 1 -> nextTick');
            });
        });
    });
    setTimeout(() => {
        log('timeout 2');
        try {
            (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
            done.resolve();
        }
        catch (err) {
            done.reject(err);
        }
    });
    await done.promise;
    expect(logs).toEqual([
        // ===================================
        'timeout 1',
        // ======================
        'timeout 1 -> immediate 1',
        'timeout 1 -> immediate 1 -> nextTick',
        'timeout 1 -> immediate 1 -> microtask 1',
        'timeout 1 -> immediate 1 -> microtask 1 -> microtask 1',
        'timeout 1 -> immediate 1 -> microtask 1 -> nextTick',
        // ===================================
        'timeout 2',
    ]);
});
describe('alternate sources of immediates', () => {
    it('promisify(setImmediate)', async () => {
        // `setImmediate` defines a `util.promisify.custom`, and so does our patch.
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const { promisify } = require('node:util');
        const promisifiedSetImmediate = promisify(setImmediate);
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            promisifiedSetImmediate().then(() => {
                log('timeout 1 -> immediate 1');
            });
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ======================
            'timeout 2',
        ]);
    });
    it('require("node:timers").setImmediate', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const timers = require('node:timers');
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            timers.setImmediate(() => {
                log('timeout 1 -> immediate 1');
            });
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ======================
            'timeout 2',
        ]);
    });
    it('require("node:timers/promises").setImmediate', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const timersPromises = require('node:timers/promises');
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            timersPromises.setImmediate().then(() => {
                log('timeout 1 -> immediate 1');
            });
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ======================
            'timeout 2',
        ]);
    });
});
describe('patched function behavior', () => {
    describe('setImmediate', () => {
        it('extra arguments are passed to callback', async () => {
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            const passedArgs = [1, 2, 3];
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                setImmediate((...receivedArgs) => {
                    try {
                        expect(passedArgs).toEqual(receivedArgs);
                        done.resolve();
                    }
                    catch (err) {
                        done.reject(err);
                    }
                }, ...passedArgs);
            });
            await done.promise;
        });
        it('validates the first argument', async () => {
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                try {
                    expect(() => setImmediate(undefined)).toThrow(/The "callback" argument must be of type function. Received undefined/);
                    expect(() => setImmediate('not a callback')).toThrow(/The "callback" argument must be of type function. Received type string/);
                    done.resolve();
                }
                catch (err) {
                    done.reject(err);
                }
            });
            await done.promise;
        });
    });
    describe('process.nextTick', () => {
        it('extra arguments are passed to callback', async () => {
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            const passedArgs = [1, 2, 3];
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                process.nextTick((...receivedArgs) => {
                    try {
                        expect(passedArgs).toEqual(receivedArgs);
                        done.resolve();
                    }
                    catch (err) {
                        done.reject(err);
                    }
                }, ...passedArgs);
            });
            await done.promise;
        });
        it('validates the first argument', async () => {
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                try {
                    expect(() => process.nextTick(undefined)).toThrow(/The "callback" argument must be of type function. Received undefined/);
                    expect(() => process.nextTick('not a callback')).toThrow(/The "callback" argument must be of type function. Received type string/);
                    done.resolve();
                }
                catch (err) {
                    done.reject(err);
                }
            });
            await done.promise;
        });
    });
});
describe('async context propagation', () => {
    it('propagates AsyncLocalStorage to setImmediate', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const Ctx = new node_async_hooks_1.AsyncLocalStorage();
        Ctx.run('outer', () => {
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                log(`timeout 1 :: ${Ctx.getStore()}`);
                setImmediate(() => {
                    // The outer context should be readable here
                    log(`timeout 1 -> immediate 1 :: ${Ctx.getStore()}`);
                    // Shadow the outer context
                    Ctx.run('inner', () => {
                        setImmediate(() => {
                            // The inner context should be readable here
                            log(`timeout 1 -> immediate 1 -> immediate 1 :: ${Ctx.getStore()}`);
                        });
                    });
                });
            });
        });
        setTimeout(() => {
            // The context should not be readable here
            log(`timeout 2 :: ${Ctx.getStore()}`);
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1 :: outer',
            // ======================
            'timeout 1 -> immediate 1 :: outer',
            // ======================
            'timeout 1 -> immediate 1 -> immediate 1 :: inner',
            // ===================================
            'timeout 2 :: undefined',
        ]);
    });
    it('does not break AsyncLocalStorage propagation in process.nextTick', async () => {
        // We don't alter the implementation of `process.nextTick` much,
        // but we do patch it, so as a sanity check it's worth verifying that
        // we're not breaking async context propagation.
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const Ctx = new node_async_hooks_1.AsyncLocalStorage();
        Ctx.run('hello', () => {
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                log(`timeout 1 :: ${Ctx.getStore()}`);
                process.nextTick(() => {
                    // the context should be readable here
                    log(`timeout 1 -> nextTick :: ${Ctx.getStore()}`);
                });
            });
        });
        setTimeout(() => {
            // The context should not be readable here
            log(`timeout 2 :: ${Ctx.getStore()}`);
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1 :: hello',
            // ======================
            'timeout 1 -> nextTick :: hello',
            // ===================================
            'timeout 2 :: undefined',
        ]);
    });
});
describe('allows cancelling immediates', () => {
    it('synchronously', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            setImmediate(() => {
                log('timeout 1 -> immediate 1');
            });
            const immediate2 = setImmediate(() => {
                log('timeout 1 -> immediate 2');
            });
            clearImmediate(immediate2);
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ===================================
            'timeout 2',
        ]);
    });
    it('from a nextTick', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            setImmediate(() => {
                log('timeout 1 -> immediate 1');
            });
            const immediate2 = setImmediate(() => {
                log('timeout 1 -> immediate 2');
            });
            process.nextTick(() => {
                clearImmediate(immediate2);
            });
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ===================================
            'timeout 2',
        ]);
    });
    it('from another immediate', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            setImmediate(() => {
                log('timeout 1 -> immediate 1');
                clearImmediate(immediate2);
            });
            const immediate2 = setImmediate(() => {
                log('timeout 1 -> immediate 2');
            });
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ===================================
            'timeout 2',
        ]);
    });
    it('promisified - with an AbortSignal after creating', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const { promisify } = require('node:util');
        const promisifiedSetImmediate = promisify(setImmediate);
        const abortError = new Error('Stop right there');
        let thrownOnAbort;
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            setImmediate(() => {
                log('timeout 1 -> immediate 1');
            });
            const abortController = new AbortController();
            promisifiedSetImmediate(undefined, {
                signal: abortController.signal,
            }).then(() => {
                log('timeout 1 -> immediate 2');
            }, (err) => {
                thrownOnAbort = err;
            });
            abortController.abort(abortError);
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ===================================
            'timeout 2',
        ]);
        expect(thrownOnAbort).toBe(abortError);
    });
    it('promisified - with an AbortSignal that was already aborted', async () => {
        const { log, logs } = createLogger();
        const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
        const { promisify } = require('node:util');
        const promisifiedSetImmediate = promisify(setImmediate);
        const abortError = new Error('Stop right there');
        let thrownOnAbort;
        setTimeout(() => {
            (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
            log('timeout 1');
            setImmediate(() => {
                log('timeout 1 -> immediate 1');
            });
            const abortController = new AbortController();
            abortController.abort(abortError);
            promisifiedSetImmediate(undefined, {
                signal: abortController.signal,
            }).then(() => {
                log('timeout 1 -> immediate 2');
            }, (err) => {
                thrownOnAbort = err;
            });
        });
        setTimeout(() => {
            log('timeout 2');
            try {
                (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                done.resolve();
            }
            catch (err) {
                done.reject(err);
            }
        });
        await done.promise;
        expect(logs).toEqual([
            // ===================================
            'timeout 1',
            // ======================
            'timeout 1 -> immediate 1',
            // ===================================
            'timeout 2',
        ]);
        expect(thrownOnAbort).toBe(abortError);
    });
});
describe('uncaught errors in setImmediate do not affect surrounding tasks or other immediates', () => {
    const trackUncaughtErrors = (handler) => {
        // We have to use this instead of `process.on("uncaughtException")`,
        // because if an actual "uncaughtException" event fires, Jest will fail the test.
        const onUncaughtException = (err) => {
            handler(err, 'uncaughtException');
        };
        process.setUncaughtExceptionCaptureCallback(onUncaughtException);
        // If an unhandled rejection occurs, Jest will fail the test.
        // Here, we're triggering one deliberately, so we need to work around Jest's behavior.
        // This seems to be the best we can do, and there's no official solution:
        // https://github.com/jestjs/jest/issues/5620
        const prevListeners = process.rawListeners('unhandledRejection');
        process.removeAllListeners('unhandledRejection');
        const onUnhandledRejection = (err) => {
            handler(err, 'unhandledRejection');
        };
        process.on('unhandledRejection', onUnhandledRejection);
        return {
            [Symbol.dispose]() {
                process.setUncaughtExceptionCaptureCallback(null);
                process.off('unhandledRejection', onUnhandledRejection);
                for (const listener of prevListeners) {
                    process.on('unhandledRejection', listener);
                }
            },
        };
    };
    it('sync errors trigger uncaughtException', async () => {
        const env_1 = { stack: [], error: void 0, hasError: false };
        try {
            const { log, logs } = createLogger();
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            const Ctx = new node_async_hooks_1.AsyncLocalStorage();
            const contextValue = 'hello';
            let triggeredError = undefined;
            const _ = __addDisposableResource(env_1, trackUncaughtErrors((error, kind) => {
                log(`${kind} - ${Ctx.getStore()}`);
                triggeredError = { error, kind };
            }), false);
            const error = new Error('kaboom');
            Ctx.run(contextValue, () => {
                setTimeout(() => {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    log('timeout 1');
                    setImmediate(() => {
                        log('timeout 1 -> immediate 1');
                        // In the patch, we rethrow the synchronous error asynchronously,
                        // so unfortunately ticks will run before uncaughtException.
                        process.nextTick(() => {
                            log('timeout 1 -> immediate 1 -> nextTick');
                        });
                        throw error;
                    });
                    setImmediate(() => {
                        log('timeout 1 -> immediate 2');
                    });
                });
            });
            setTimeout(() => {
                log('timeout 2');
                // This ensures that we don't fall into this task in an invalid state.
                try {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                    done.resolve();
                }
                catch (err) {
                    done.reject(err);
                }
            });
            await done.promise;
            expect(triggeredError).toEqual({ error, kind: 'uncaughtException' });
            expect(logs).toEqual([
                // ===================================
                'timeout 1',
                // ======================
                'timeout 1 -> immediate 1',
                'timeout 1 -> immediate 1 -> nextTick', // undesirable (too early) but acceptable
                // FIXME: no async context in uncaughtException
                // `uncaughtException - ${contextValue}`,
                `uncaughtException - undefined`,
                // ======================
                'timeout 1 -> immediate 2',
                // ===================================
                'timeout 2',
            ]);
        }
        catch (e_1) {
            env_1.error = e_1;
            env_1.hasError = true;
        }
        finally {
            __disposeResources(env_1);
        }
    });
    it('sync errors in nextTick trigger uncaughtException', async () => {
        const env_2 = { stack: [], error: void 0, hasError: false };
        try {
            const { log, logs } = createLogger();
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            const Ctx = new node_async_hooks_1.AsyncLocalStorage();
            const contextValue = 'hello';
            let triggeredError = undefined;
            const _ = __addDisposableResource(env_2, trackUncaughtErrors((error, kind) => {
                // Ideally, we can read the async context in an uncaughtException handler
                log(`${kind} - ${Ctx.getStore()}`);
                triggeredError = { error, kind };
            }), false);
            const error = new Error('kaboom');
            Ctx.run(contextValue, () => {
                setTimeout(() => {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    log('timeout 1');
                    setImmediate(() => {
                        log('timeout 1 -> immediate 1');
                        process.nextTick(() => {
                            log(`timeout 1 -> immediate 1 -> nextTick - ${Ctx.getStore()}`);
                            throw error;
                        });
                    });
                    setImmediate(() => {
                        log('timeout 1 -> immediate 2');
                    });
                });
            });
            setTimeout(() => {
                log('timeout 2');
                // This ensures that we don't fall into this task in an invalid state.
                try {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                    done.resolve();
                }
                catch (err) {
                    done.reject(err);
                }
            });
            await done.promise;
            expect(triggeredError).toEqual({ error, kind: 'uncaughtException' });
            expect(logs).toEqual([
                // ===================================
                'timeout 1',
                // ======================
                'timeout 1 -> immediate 1',
                `timeout 1 -> immediate 1 -> nextTick - ${contextValue}`,
                // FIXME: no async context in uncaughtException
                // `uncaughtException - ${contextValue}`,
                `uncaughtException - undefined`,
                // ======================
                'timeout 1 -> immediate 2',
                // ===================================
                'timeout 2',
            ]);
        }
        catch (e_2) {
            env_2.error = e_2;
            env_2.hasError = true;
        }
        finally {
            __disposeResources(env_2);
        }
    });
    it('sync errors in nextTick before immediate', async () => {
        const env_3 = { stack: [], error: void 0, hasError: false };
        try {
            const { log, logs } = createLogger();
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            let triggeredError = undefined;
            const _ = __addDisposableResource(env_3, trackUncaughtErrors((error, kind) => {
                log(kind);
                triggeredError = { error, kind };
            }), false);
            const error = new Error('kaboom');
            setTimeout(() => {
                (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                log('timeout 1');
                process.nextTick(() => {
                    log('timeout 1 -> nextTick');
                    throw error;
                });
                setImmediate(() => {
                    log('timeout 1 -> immediate 1');
                });
                setImmediate(() => {
                    log('timeout 1 -> immediate 2');
                });
            });
            setTimeout(() => {
                log('timeout 2');
                // This ensures that we don't fall into this task in an invalid state.
                try {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                    done.resolve();
                }
                catch (err) {
                    done.reject(err);
                }
            });
            await done.promise;
            expect(triggeredError).toEqual({ error, kind: 'uncaughtException' });
            expect(logs).toEqual([
                // ===================================
                'timeout 1',
                'timeout 1 -> nextTick',
                'uncaughtException',
                // ======================
                'timeout 1 -> immediate 1',
                // ======================
                'timeout 1 -> immediate 2',
                // ===================================
                'timeout 2',
            ]);
        }
        catch (e_3) {
            env_3.error = e_3;
            env_3.hasError = true;
        }
        finally {
            __disposeResources(env_3);
        }
    });
    describe('unhandled rejections', () => {
        const unhandledRejectionCases = [
            {
                name: 'Promise.resolve().then(...)',
                immediate: (name, error, log) => {
                    log(name);
                    void Promise.resolve().then(() => {
                        log(`${name} :: erroring`);
                        throw error;
                    });
                },
            },
            {
                name: 'throw in unawaited async IIFE',
                immediate: (name, error, log) => {
                    log(name);
                    void (async () => {
                        await Promise.resolve();
                        log(`${name} :: erroring`);
                        throw error;
                    })();
                },
            },
            {
                name: 'Promise.reject(...)',
                immediate: (name, error, log) => {
                    log(name);
                    log(`${name} :: erroring`);
                    Promise.reject(error);
                },
            },
            {
                name: 'throw in async immediate',
                immediate: async (name, error, log) => {
                    log(name);
                    await Promise.resolve();
                    log(`${name} :: erroring`);
                    throw error;
                },
            },
        ];
        it.each(unhandledRejectionCases)('$name', async ({ immediate }) => {
            const env_4 = { stack: [], error: void 0, hasError: false };
            try {
                const { log, logs } = createLogger();
                const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
                const Ctx = new node_async_hooks_1.AsyncLocalStorage();
                const contextValue = 'hello';
                let triggeredError = undefined;
                const _ = __addDisposableResource(env_4, trackUncaughtErrors((error, kind) => {
                    // async context should be preserved
                    log(`${kind} - ${Ctx.getStore()}`);
                    triggeredError = { error, kind };
                }), false);
                const error = new Error('kaboom');
                Ctx.run(contextValue, () => {
                    setTimeout(() => {
                        (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                        log('timeout 1');
                        setImmediate(() => {
                            return immediate('timeout 1 -> immediate 1', error, log);
                        });
                        setImmediate(() => {
                            log('timeout 1 -> immediate 2');
                        });
                    });
                });
                setTimeout(() => {
                    log('timeout 2');
                    // This ensures that we don't fall into this task in an invalid state.
                    try {
                        (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                        done.resolve();
                    }
                    catch (err) {
                        done.reject(err);
                    }
                });
                await done.promise;
                expect(triggeredError).toEqual({ error, kind: 'unhandledRejection' });
                expect(logs).toEqual([
                    // ===================================
                    'timeout 1',
                    // ======================
                    'timeout 1 -> immediate 1',
                    'timeout 1 -> immediate 1 :: erroring',
                    // FIXME: we would like to observe the rejection here...
                    // `unhandledRejection - ${contextValue}`,
                    // ======================
                    'timeout 1 -> immediate 2',
                    // FIXME: ...but it happens here, after the second immediate:
                    `unhandledRejection - ${contextValue}`,
                    // This is because unhandled rejections are only processed after the nextTick queue is empty:
                    // https://github.com/nodejs/node/blob/d546e7fd0bc3cbb4bcc2baae6f3aa44d2e81a413/lib/internal/process/task_queues.js#L104-L105
                    // and in our implementation, the second immediate is actually a nextTick.
                    // ===================================
                    'timeout 2',
                ]);
            }
            catch (e_4) {
                env_4.error = e_4;
                env_4.hasError = true;
            }
            finally {
                __disposeResources(env_4);
            }
        });
    });
});
describe('error recovery', () => {
    describe('when crashing, it bails out to native setImmediate and does not break subsequent calls', () => {
        const expectCorrectRunToWork = async () => {
            const { log, logs } = createLogger();
            const done = (0, promise_with_resolvers_1.createPromiseWithResolvers)();
            setTimeout(() => {
                try {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                }
                catch (err) {
                    return done.reject(err);
                }
                log('timeout 1');
                setImmediate(() => {
                    log('timeout 1 -> immediate 1');
                });
                setImmediate(() => {
                    log('timeout 1 -> immediate 2');
                });
            });
            setTimeout(() => {
                log('timeout 2');
                try {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                    done.resolve();
                }
                catch (err) {
                    done.reject(err);
                }
            });
            await done.promise;
            expect(logs).toEqual([
                'timeout 1',
                'timeout 1 -> immediate 1',
                'timeout 1 -> immediate 2',
                'timeout 2',
            ]);
        };
        const schedulingCases = [
            {
                description: 'in sync code',
                scheduleCrash: (cb) => {
                    cb();
                },
            },
            {
                description: 'in nextTick',
                scheduleCrash: (cb) => {
                    process.nextTick(() => {
                        cb();
                    });
                },
            },
            {
                description: 'in microtask',
                scheduleCrash: (cb) => {
                    queueMicrotask(() => {
                        cb();
                    });
                },
            },
            {
                description: 'after microtasks',
                scheduleCrash: (cb) => {
                    queueMicrotask(() => {
                        process.nextTick(() => {
                            cb();
                        });
                    });
                },
            },
        ];
        describe.each([
            {
                description: 'starting capture twice in the same task',
                invalidCall: () => {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                },
            },
            {
                description: 'expectNoPendingImmediates in the same task as capture',
                invalidCall: () => {
                    (0, fast_set_immediate_external_1.expectNoPendingImmediates)();
                },
            },
        ])('crash reason - $description', ({ invalidCall }) => {
            it.each(schedulingCases)('after a crash - $description', async ({ scheduleCrash }) => {
                // In the first run, we trigger a crash
                const { log, logs } = createLogger();
                const dones = [
                    (0, promise_with_resolvers_1.createPromiseWithResolvers)(),
                    (0, promise_with_resolvers_1.createPromiseWithResolvers)(),
                    (0, promise_with_resolvers_1.createPromiseWithResolvers)(),
                ];
                // This test includes a native setImmediate, so we want to avoid
                // flakiness due to timer/immediate interleaving
                const scheduleTimeout = (0, app_render_scheduling_1.createAtomicTimerGroup)();
                scheduleTimeout(() => {
                    // NOTE: native immediate
                    setImmediate(() => {
                        log('immediate 1 (native)');
                        dones[0].resolve();
                    });
                });
                scheduleTimeout(() => {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    log('timeout 1');
                    setImmediate(() => {
                        log('timeout 1 -> immediate 1 (patched)');
                        dones[1].resolve();
                    });
                    setImmediate(() => {
                        log('timeout 1 -> immediate 2 (patched)');
                        dones[2].resolve();
                    });
                    scheduleCrash(() => {
                        expect(() => invalidCall()).toThrow();
                    });
                });
                await Promise.all(dones.map((d) => d.promise));
                expect(logs).toEqual([
                    'timeout 1',
                    // The queued immediates should be rescheduled using native `setImmediate`,
                    // so we should observe them happening after the native one we scheduled earlier
                    'immediate 1 (native)',
                    'timeout 1 -> immediate 1 (patched)',
                    'timeout 1 -> immediate 2 (patched)',
                ]);
                // The next run should work correctly
                await expectCorrectRunToWork();
            });
            it.each(schedulingCases)('after a crash in a patched immediate - $description', async ({ scheduleCrash }) => {
                // In the first run, we trigger a crash
                const { log, logs } = createLogger();
                const dones = [
                    (0, promise_with_resolvers_1.createPromiseWithResolvers)(),
                    (0, promise_with_resolvers_1.createPromiseWithResolvers)(),
                    (0, promise_with_resolvers_1.createPromiseWithResolvers)(),
                ];
                // This test includes a native setImmediate, so we want to avoid
                // flakiness due to timer/immediate interleaving
                const scheduleTimeout = (0, app_render_scheduling_1.createAtomicTimerGroup)();
                scheduleTimeout(() => {
                    // NOTE: native immediate
                    setImmediate(() => {
                        log('immediate 1 (native)');
                        dones[0].resolve();
                    });
                });
                scheduleTimeout(() => {
                    (0, fast_set_immediate_external_1.DANGEROUSLY_runPendingImmediatesAfterCurrentTask)();
                    log('timeout 1');
                    setImmediate(() => {
                        log('timeout 1 -> immediate 1 (patched)');
                        dones[1].resolve();
                    });
                    setImmediate(() => {
                        log('timeout 1 -> immediate 2 (patched)');
                        scheduleCrash(() => {
                            expect(() => (0, fast_set_immediate_external_1.expectNoPendingImmediates)()).toThrow();
                        });
                    });
                    setImmediate(() => {
                        log('timeout 1 -> immediate 3 (patched)');
                        dones[2].resolve();
                    });
                });
                await Promise.all(dones.map((d) => d.promise));
                expect(logs).toEqual([
                    'timeout 1',
                    'timeout 1 -> immediate 1 (patched)',
                    'timeout 1 -> immediate 2 (patched)',
                    // The remaining queued immediate should be rescheduled using native `setImmediate`,
                    // so we should observe it happening after the native one we scheduled earlier
                    'immediate 1 (native)',
                    'timeout 1 -> immediate 3 (patched)',
                ]);
                // The next run should work correctly
                await expectCorrectRunToWork();
            });
        });
    });
});
