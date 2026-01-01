"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
Object.defineProperty(exports, "__esModule", { value: true });
// deno-lint-ignore-file no-console
const test_util_ts_1 = require("./test_util.ts");
Deno.test(async function functionParameterBindingSuccess() {
    const { promise, resolve } = Promise.withResolvers();
    let count = 0;
    const nullProto = (newCount) => {
        count = newCount;
        resolve();
    };
    Reflect.setPrototypeOf(nullProto, null);
    setTimeout(nullProto, 500, 1);
    await promise;
    // count should be reassigned
    (0, test_util_ts_1.assertEquals)(count, 1);
});
Deno.test(async function stringifyAndEvalNonFunctions() {
    // eval can only access global scope
    const global = globalThis;
    global.globalPromise = Promise.withResolvers();
    global.globalCount = 0;
    const notAFunction = "globalThis.globalCount++; globalThis.globalPromise.resolve();";
    setTimeout(notAFunction, 500);
    await global.globalPromise.promise;
    // count should be incremented
    (0, test_util_ts_1.assertEquals)(global.globalCount, 1);
    Reflect.deleteProperty(global, "globalPromise");
    Reflect.deleteProperty(global, "globalCount");
});
Deno.test(async function timeoutSuccess() {
    const { promise, resolve } = Promise.withResolvers();
    let count = 0;
    setTimeout(() => {
        count++;
        resolve();
    }, 500);
    await promise;
    // count should increment
    (0, test_util_ts_1.assertEquals)(count, 1);
});
Deno.test(async function timeoutEvalNoScopeLeak() {
    // eval can only access global scope
    const global = globalThis;
    global.globalPromise = Promise.withResolvers();
    setTimeout(`
    try {
      console.log(core);
      globalThis.globalPromise.reject(new Error("Didn't throw."));
    } catch (error) {
      globalThis.globalPromise.resolve(error);
    }`, 0);
    const error = await global.globalPromise.promise;
    (0, test_util_ts_1.assertEquals)(error.name, "ReferenceError");
    Reflect.deleteProperty(global, "globalPromise");
});
Deno.test(async function evalPrimordial() {
    const global = globalThis;
    global.globalPromise = Promise.withResolvers();
    const originalEval = globalThis.eval;
    let wasCalled = false;
    globalThis.eval = (argument) => {
        wasCalled = true;
        return originalEval(argument);
    };
    setTimeout("globalThis.globalPromise.resolve();", 0);
    await global.globalPromise.promise;
    (0, test_util_ts_1.assert)(!wasCalled);
    Reflect.deleteProperty(global, "globalPromise");
    globalThis.eval = originalEval;
});
Deno.test(async function timeoutArgs() {
    const { promise, resolve } = Promise.withResolvers();
    const arg = 1;
    let capturedArgs = [];
    setTimeout(function () {
        capturedArgs = [...arguments];
        resolve();
    }, 10, arg, arg.toString(), [arg]);
    await promise;
    (0, test_util_ts_1.assertEquals)(capturedArgs, [
        arg,
        arg.toString(),
        [arg],
    ]);
});
Deno.test(async function timeoutCancelSuccess() {
    let count = 0;
    const id = setTimeout(() => {
        count++;
    }, 1);
    // Cancelled, count should not increment
    clearTimeout(id);
    await (0, test_util_ts_1.delay)(600);
    (0, test_util_ts_1.assertEquals)(count, 0);
});
Deno.test(async function timeoutCancelMultiple() {
    function uncalled() {
        throw new Error("This function should not be called.");
    }
    // Set timers and cancel them in the same order.
    const t1 = setTimeout(uncalled, 10);
    const t2 = setTimeout(uncalled, 10);
    const t3 = setTimeout(uncalled, 10);
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(t3);
    // Set timers and cancel them in reverse order.
    const t4 = setTimeout(uncalled, 20);
    const t5 = setTimeout(uncalled, 20);
    const t6 = setTimeout(uncalled, 20);
    clearTimeout(t6);
    clearTimeout(t5);
    clearTimeout(t4);
    // Sleep until we're certain that the cancelled timers aren't gonna fire.
    await (0, test_util_ts_1.delay)(50);
});
Deno.test(async function timeoutCancelInvalidSilentFail() {
    // Expect no panic
    const { promise, resolve } = Promise.withResolvers();
    let count = 0;
    const id = setTimeout(() => {
        count++;
        // Should have no effect
        clearTimeout(id);
        resolve();
    }, 500);
    await promise;
    (0, test_util_ts_1.assertEquals)(count, 1);
    // Should silently fail (no panic)
    clearTimeout(2147483647);
});
Deno.test(async function intervalSuccess() {
    const { promise, resolve } = Promise.withResolvers();
    let count = 0;
    const id = setInterval(() => {
        count++;
        clearInterval(id);
        resolve();
    }, 100);
    await promise;
    // Clear interval
    clearInterval(id);
    // count should increment twice
    (0, test_util_ts_1.assertEquals)(count, 1);
    // Similar false async leaking alarm.
    // Force next round of polling.
    await (0, test_util_ts_1.delay)(0);
});
Deno.test(async function intervalCancelSuccess() {
    let count = 0;
    const id = setInterval(() => {
        count++;
    }, 1);
    clearInterval(id);
    await (0, test_util_ts_1.delay)(500);
    (0, test_util_ts_1.assertEquals)(count, 0);
});
Deno.test(async function intervalOrdering() {
    const timers = [];
    let timeouts = 0;
    function onTimeout() {
        ++timeouts;
        for (let i = 1; i < timers.length; i++) {
            clearTimeout(timers[i]);
        }
    }
    for (let i = 0; i < 10; i++) {
        timers[i] = setTimeout(onTimeout, 1);
    }
    await (0, test_util_ts_1.delay)(500);
    (0, test_util_ts_1.assertEquals)(timeouts, 1);
});
Deno.test(function intervalCancelInvalidSilentFail() {
    // Should silently fail (no panic)
    clearInterval(2147483647);
});
// If a repeating timer is dispatched, the next interval that should first is based on
// when the timer is dispatched, not when the timer handler completes.
Deno.test(async function callbackTakesLongerThanInterval() {
    const { promise, resolve } = Promise.withResolvers();
    const output = [];
    let last = 0;
    const id = setInterval(() => {
        const now = performance.now();
        if (last > 0) {
            output.push(now - last);
            if (output.length >= 10) {
                resolve();
                clearTimeout(id);
            }
        }
        last = now;
        while (performance.now() - now < 300) {
            /* hot loop */
        }
    }, 100);
    await promise;
    const total = output.reduce((t, n) => t + n, 0) / output.length;
    console.log(output);
    (0, test_util_ts_1.assert)(total < 350 && total > 299, "Total was out of range: " + total);
});
// https://github.com/denoland/deno/issues/11398
Deno.test(async function clearTimeoutAfterNextTimerIsDue1() {
    const { promise, resolve } = Promise.withResolvers();
    setTimeout(() => {
        resolve();
    }, 300);
    const interval = setInterval(() => {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400);
        // Both the interval and the timeout's due times are now in the past.
        clearInterval(interval);
    }, 100);
    await promise;
});
// https://github.com/denoland/deno/issues/11398
Deno.test(async function clearTimeoutAfterNextTimerIsDue2() {
    const { promise, resolve } = Promise.withResolvers();
    const timeout1 = setTimeout(test_util_ts_1.unreachable, 100);
    setTimeout(() => {
        resolve();
    }, 200);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
    // Both of the timeouts' due times are now in the past.
    clearTimeout(timeout1);
    await promise;
});
Deno.test(async function fireCallbackImmediatelyWhenDelayOverMaxValue() {
    let count = 0;
    setTimeout(() => {
        count++;
    }, 2 ** 31);
    await (0, test_util_ts_1.delay)(1);
    (0, test_util_ts_1.assertEquals)(count, 1);
});
Deno.test(async function timeoutCallbackThis() {
    const { promise, resolve } = Promise.withResolvers();
    let capturedThis;
    const obj = {
        foo() {
            capturedThis = this;
            resolve();
        },
    };
    setTimeout(obj.foo, 1);
    await promise;
    (0, test_util_ts_1.assertEquals)(capturedThis, globalThis);
});
Deno.test(async function timeoutBindThis() {
    const thisCheckPassed = [null, undefined, globalThis];
    const thisCheckFailed = [
        0,
        "",
        true,
        false,
        {},
        [],
        "foo",
        () => { },
        Object.prototype,
    ];
    for (const thisArg of thisCheckPassed) {
        const { promise, resolve } = Promise.withResolvers();
        let hasThrown = 0;
        try {
            setTimeout.call(thisArg, () => resolve(), 1);
            hasThrown = 1;
        }
        catch (err) {
            if (err instanceof TypeError) {
                hasThrown = 2;
            }
            else {
                hasThrown = 3;
            }
        }
        await promise;
        (0, test_util_ts_1.assertEquals)(hasThrown, 1);
    }
    for (const thisArg of thisCheckFailed) {
        let hasThrown = 0;
        try {
            setTimeout.call(thisArg, () => { }, 1);
            hasThrown = 1;
        }
        catch (err) {
            if (err instanceof TypeError) {
                hasThrown = 2;
            }
            else {
                hasThrown = 3;
            }
        }
        (0, test_util_ts_1.assertEquals)(hasThrown, 2);
    }
});
Deno.test(function clearTimeoutShouldConvertToNumber() {
    let called = false;
    const obj = {
        valueOf() {
            called = true;
            return 1;
        },
    };
    clearTimeout(obj);
    (0, test_util_ts_1.assert)(called);
});
Deno.test(function setTimeoutShouldThrowWithBigint() {
    let hasThrown = 0;
    try {
        setTimeout(() => { }, 1n);
        hasThrown = 1;
    }
    catch (err) {
        if (err instanceof TypeError) {
            hasThrown = 2;
        }
        else {
            hasThrown = 3;
        }
    }
    (0, test_util_ts_1.assertEquals)(hasThrown, 2);
});
Deno.test(function clearTimeoutShouldThrowWithBigint() {
    let hasThrown = 0;
    try {
        clearTimeout(1n);
        hasThrown = 1;
    }
    catch (err) {
        if (err instanceof TypeError) {
            hasThrown = 2;
        }
        else {
            hasThrown = 3;
        }
    }
    (0, test_util_ts_1.assertEquals)(hasThrown, 2);
});
Deno.test(function testFunctionName() {
    (0, test_util_ts_1.assertEquals)(clearTimeout.name, "clearTimeout");
    (0, test_util_ts_1.assertEquals)(clearInterval.name, "clearInterval");
});
Deno.test(function testFunctionParamsLength() {
    (0, test_util_ts_1.assertEquals)(setTimeout.length, 1);
    (0, test_util_ts_1.assertEquals)(setInterval.length, 1);
    (0, test_util_ts_1.assertEquals)(clearTimeout.length, 0);
    (0, test_util_ts_1.assertEquals)(clearInterval.length, 0);
});
Deno.test(function clearTimeoutAndClearIntervalNotBeEquals() {
    (0, test_util_ts_1.assertNotEquals)(clearTimeout, clearInterval);
});
Deno.test(async function timerOrdering() {
    const array = [];
    const { promise: donePromise, resolve } = Promise.withResolvers();
    function push(n) {
        array.push(n);
        if (array.length === 6) {
            resolve();
        }
    }
    setTimeout(() => {
        push(1);
        setTimeout(() => push(4));
    }, 0);
    setTimeout(() => {
        push(2);
        setTimeout(() => push(5));
    }, 0);
    setTimeout(() => {
        push(3);
        setTimeout(() => push(6));
    }, 0);
    await donePromise;
    (0, test_util_ts_1.assertEquals)(array, [1, 2, 3, 4, 5, 6]);
});
Deno.test(async function timerBasicMicrotaskOrdering() {
    let s = "";
    let count = 0;
    const { promise, resolve } = Promise.withResolvers();
    setTimeout(() => {
        Promise.resolve().then(() => {
            count++;
            s += "de";
            if (count === 2) {
                resolve();
            }
        });
    });
    setTimeout(() => {
        count++;
        s += "no";
        if (count === 2) {
            resolve();
        }
    });
    await promise;
    (0, test_util_ts_1.assertEquals)(s, "deno");
});
Deno.test(async function timerNestedMicrotaskOrdering() {
    let s = "";
    const { promise, resolve } = Promise.withResolvers();
    s += "0";
    setTimeout(() => {
        s += "4";
        setTimeout(() => (s += "A"));
        Promise.resolve()
            .then(() => {
            setTimeout(() => {
                s += "B";
                resolve();
            });
        })
            .then(() => {
            s += "5";
        });
    });
    setTimeout(() => (s += "6"));
    Promise.resolve().then(() => (s += "2"));
    Promise.resolve().then(() => setTimeout(() => {
        s += "7";
        Promise.resolve()
            .then(() => (s += "8"))
            .then(() => {
            s += "9";
        });
    }));
    Promise.resolve().then(() => Promise.resolve().then(() => (s += "3")));
    s += "1";
    await promise;
    (0, test_util_ts_1.assertEquals)(s, "0123456789AB");
});
Deno.test(function testQueueMicrotask() {
    (0, test_util_ts_1.assertEquals)(typeof queueMicrotask, "function");
});
Deno.test(async function timerIgnoresDateOverride() {
    const OriginalDate = Date;
    const { promise, resolve, reject } = Promise.withResolvers();
    let hasThrown = 0;
    try {
        const overrideCalled = () => {
            reject("global Date override used over original Date object");
            return 0;
        };
        const DateOverride = () => {
            overrideCalled();
        };
        globalThis.Date = DateOverride;
        globalThis.Date.now = overrideCalled;
        globalThis.Date.UTC = overrideCalled;
        globalThis.Date.parse = overrideCalled;
        queueMicrotask(() => {
            resolve();
        });
        await promise;
        hasThrown = 1;
    }
    catch (err) {
        if (typeof err === "string") {
            (0, test_util_ts_1.assertEquals)(err, "global Date override used over original Date object");
            hasThrown = 2;
        }
        else if (err instanceof TypeError) {
            hasThrown = 3;
        }
        else {
            hasThrown = 4;
        }
    }
    finally {
        globalThis.Date = OriginalDate;
    }
    (0, test_util_ts_1.assertEquals)(hasThrown, 1);
});
Deno.test({
    name: "unrefTimer",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const timer = setTimeout(() => console.log("1"), 1);
      Deno.unrefTimer(timer);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "");
    },
});
Deno.test({
    name: "unrefTimer - mix ref and unref 1",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const timer1 = setTimeout(() => console.log("1"), 200);
      const timer2 = setTimeout(() => console.log("2"), 400);
      const timer3 = setTimeout(() => console.log("3"), 600);
      Deno.unrefTimer(timer3);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "1\n2\n");
    },
});
Deno.test({
    name: "unrefTimer - mix ref and unref 2",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const timer1 = setTimeout(() => console.log("1"), 200);
      const timer2 = setTimeout(() => console.log("2"), 400);
      const timer3 = setTimeout(() => console.log("3"), 600);
      Deno.unrefTimer(timer1);
      Deno.unrefTimer(timer2);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "1\n2\n3\n");
    },
});
Deno.test({
    name: "unrefTimer - unref interval",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      let i = 0;
      const timer1 = setInterval(() => {
        console.log("1");
        i++;
        if (i === 5) {
          Deno.unrefTimer(timer1);
        }
      }, 10);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "1\n1\n1\n1\n1\n");
    },
});
Deno.test({
    name: "unrefTimer - unref then ref 1",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const timer1 = setTimeout(() => console.log("1"), 10);
      Deno.unrefTimer(timer1);
      Deno.refTimer(timer1);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "1\n");
    },
});
Deno.test({
    name: "unrefTimer - unref then ref",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const timer1 = setTimeout(() => {
        console.log("1");
        Deno.refTimer(timer2);
      }, 10);
      const timer2 = setTimeout(() => console.log("2"), 20);
      Deno.unrefTimer(timer2);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "1\n2\n");
    },
});
Deno.test({
    name: "unrefTimer - invalid calls do nothing",
    fn: () => {
        Deno.unrefTimer(NaN);
        Deno.refTimer(NaN);
    },
});
Deno.test({
    name: "AbortSignal.timeout() with no listeners",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const signal = AbortSignal.timeout(2000);

      // This unref timer expires before the signal, and if it does expire, then
      // it means the signal has kept the event loop alive.
      const timer = setTimeout(() => console.log("Unexpected!"), 1500);
      Deno.unrefTimer(timer);
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "");
    },
});
Deno.test({
    name: "AbortSignal.timeout() with listeners",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const signal = AbortSignal.timeout(1000);
      signal.addEventListener("abort", () => console.log("Event fired!"));
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "Event fired!\n");
    },
});
Deno.test({
    name: "AbortSignal.timeout() with removed listeners",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const signal = AbortSignal.timeout(2000);

      const callback = () => console.log("Unexpected: Event fired");
      signal.addEventListener("abort", callback);

      setTimeout(() => {
        console.log("Removing the listener.");
        signal.removeEventListener("abort", callback);
      }, 500);

      Deno.unrefTimer(
        setTimeout(() => console.log("Unexpected: Unref timer"), 1500)
      );
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "Removing the listener.\n");
    },
});
Deno.test({
    name: "AbortSignal.timeout() with listener for a non-abort event",
    permissions: { run: true, read: true },
    fn: async () => {
        const [statusCode, output] = await (0, test_util_ts_1.execCode)(`
      const signal = AbortSignal.timeout(2000);

      signal.addEventListener("someOtherEvent", () => {
        console.log("Unexpected: someOtherEvent called");
      });

      Deno.unrefTimer(
        setTimeout(() => console.log("Unexpected: Unref timer"), 1500)
      );
    `);
        (0, test_util_ts_1.assertEquals)(statusCode, 0);
        (0, test_util_ts_1.assertEquals)(output, "");
    },
});
// Regression test for https://github.com/denoland/deno/issues/19866
Deno.test({
    name: "regression for #19866",
    fn: async () => {
        const timeoutsFired = [];
        // deno-lint-ignore require-await
        async function start(n) {
            let i = 0;
            const intervalId = setInterval(() => {
                i++;
                if (i > 2) {
                    clearInterval(intervalId);
                }
                timeoutsFired.push(n);
            }, 20);
        }
        for (let n = 0; n < 100; n++) {
            start(n);
        }
        // 3s should be plenty of time for all the intervals to fire
        // but it might still be flaky on CI.
        await new Promise((resolve) => setTimeout(resolve, 3000));
        (0, test_util_ts_1.assertEquals)(timeoutsFired.length, 300);
    },
});
// Regression test for https://github.com/denoland/deno/issues/20367
Deno.test({
    name: "regression for #20367",
    fn: async () => {
        const { promise, resolve } = Promise.withResolvers();
        const start = performance.now();
        setTimeout(() => {
            const end = performance.now();
            resolve(end - start);
        }, 1000);
        clearTimeout(setTimeout(() => { }, 1000));
        const result = await promise;
        (0, test_util_ts_1.assert)(result >= 1000);
    },
});
// Regression test for https://github.com/denoland/deno/issues/20663
Deno.test({
    name: "regression for #20663",
    fn: () => {
        AbortSignal.timeout(2000);
    },
});
Deno.test(async function setTimeoutWithStringCallback() {
    const global = globalThis;
    global.timeoutStringTest = 0;
    global.timeoutStringPromise = Promise.withResolvers();
    setTimeout("globalThis.timeoutStringTest = 42; globalThis.timeoutStringPromise.resolve();", 10);
    await global.timeoutStringPromise.promise;
    (0, test_util_ts_1.assertEquals)(global.timeoutStringTest, 42);
    Reflect.deleteProperty(global, "timeoutStringTest");
    Reflect.deleteProperty(global, "timeoutStringPromise");
});
Deno.test(async function setIntervalWithStringCallback() {
    const global = globalThis;
    global.intervalStringTest = 0;
    global.intervalStringPromise = Promise.withResolvers();
    const id = setInterval("globalThis.intervalStringTest += 10; if (globalThis.intervalStringTest >= 20) globalThis.intervalStringPromise.resolve();", 10);
    global.intervalStringPromise.promise.then(() => clearInterval(id));
    await global.intervalStringPromise.promise;
    (0, test_util_ts_1.assert)(global.intervalStringTest >= 20);
    Reflect.deleteProperty(global, "intervalStringTest");
    Reflect.deleteProperty(global, "intervalStringPromise");
});
