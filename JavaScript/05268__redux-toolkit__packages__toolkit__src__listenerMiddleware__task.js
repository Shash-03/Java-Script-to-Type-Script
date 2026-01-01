"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDelay = exports.createPause = exports.runTask = exports.validateActive = void 0;
exports.raceWithSignal = raceWithSignal;
const exceptions_1 = require("./exceptions");
const utils_1 = require("./utils");
/**
 * Synchronously raises {@link TaskAbortError} if the task tied to the input `signal` has been cancelled.
 * @param signal
 * @see {TaskAbortError}
 * @throws {TaskAbortError} if the task tied to the input `signal` has been cancelled.
 */
const validateActive = (signal) => {
    if (signal.aborted) {
        throw new exceptions_1.TaskAbortError(signal.reason);
    }
};
exports.validateActive = validateActive;
/**
 * Generates a race between the promise(s) and the AbortSignal
 * This avoids `Promise.race()`-related memory leaks:
 * https://github.com/nodejs/node/issues/17469#issuecomment-349794909
 */
function raceWithSignal(signal, promise) {
    let cleanup = utils_1.noop;
    return new Promise((resolve, reject) => {
        const notifyRejection = () => reject(new exceptions_1.TaskAbortError(signal.reason));
        if (signal.aborted) {
            notifyRejection();
            return;
        }
        cleanup = (0, utils_1.addAbortSignalListener)(signal, notifyRejection);
        promise.finally(() => cleanup()).then(resolve, reject);
    }).finally(() => {
        // after this point, replace `cleanup` with a noop, so there is no reference to `signal` any more
        cleanup = utils_1.noop;
    });
}
/**
 * Runs a task and returns promise that resolves to {@link TaskResult}.
 * Second argument is an optional `cleanUp` function that always runs after task.
 *
 * **Note:** `runTask` runs the executor in the next microtask.
 * @returns
 */
const runTask = async (task, cleanUp) => {
    try {
        await Promise.resolve();
        const value = await task();
        return {
            status: 'ok',
            value,
        };
    }
    catch (error) {
        return {
            status: error instanceof exceptions_1.TaskAbortError ? 'cancelled' : 'rejected',
            error,
        };
    }
    finally {
        cleanUp?.();
    }
};
exports.runTask = runTask;
/**
 * Given an input `AbortSignal` and a promise returns another promise that resolves
 * as soon the input promise is provided or rejects as soon as
 * `AbortSignal.abort` is `true`.
 * @param signal
 * @returns
 */
const createPause = (signal) => {
    return (promise) => {
        return (0, utils_1.catchRejection)(raceWithSignal(signal, promise).then((output) => {
            (0, exports.validateActive)(signal);
            return output;
        }));
    };
};
exports.createPause = createPause;
/**
 * Given an input `AbortSignal` and `timeoutMs` returns a promise that resolves
 * after `timeoutMs` or rejects as soon as `AbortSignal.abort` is `true`.
 * @param signal
 * @returns
 */
const createDelay = (signal) => {
    const pause = (0, exports.createPause)(signal);
    return (timeoutMs) => {
        return pause(new Promise((resolve) => setTimeout(resolve, timeoutMs)));
    };
};
exports.createDelay = createDelay;
