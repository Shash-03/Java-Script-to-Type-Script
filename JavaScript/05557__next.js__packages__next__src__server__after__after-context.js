"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AfterContext = void 0;
const p_queue_1 = __importDefault(require("next/dist/compiled/p-queue"));
const invariant_error_1 = require("../../shared/lib/invariant-error");
const is_thenable_1 = require("../../shared/lib/is-thenable");
const work_async_storage_external_1 = require("../app-render/work-async-storage.external");
const revalidation_utils_1 = require("../revalidation-utils");
const async_local_storage_1 = require("../app-render/async-local-storage");
const work_unit_async_storage_external_1 = require("../app-render/work-unit-async-storage.external");
const after_task_async_storage_external_1 = require("../app-render/after-task-async-storage.external");
class AfterContext {
    constructor({ waitUntil, onClose, onTaskError }) {
        this.workUnitStores = new Set();
        this.waitUntil = waitUntil;
        this.onClose = onClose;
        this.onTaskError = onTaskError;
        this.callbackQueue = new p_queue_1.default();
        this.callbackQueue.pause();
    }
    after(task) {
        if ((0, is_thenable_1.isThenable)(task)) {
            if (!this.waitUntil) {
                errorWaitUntilNotAvailable();
            }
            this.waitUntil(task.catch((error) => this.reportTaskError('promise', error)));
        }
        else if (typeof task === 'function') {
            // TODO(after): implement tracing
            this.addCallback(task);
        }
        else {
            throw new Error('`after()`: Argument must be a promise or a function');
        }
    }
    addCallback(callback) {
        // if something is wrong, throw synchronously, bubbling up to the `after` callsite.
        if (!this.waitUntil) {
            errorWaitUntilNotAvailable();
        }
        const workUnitStore = work_unit_async_storage_external_1.workUnitAsyncStorage.getStore();
        if (workUnitStore) {
            this.workUnitStores.add(workUnitStore);
        }
        const afterTaskStore = after_task_async_storage_external_1.afterTaskAsyncStorage.getStore();
        // This is used for checking if request APIs can be called inside `after`.
        // Note that we need to check the phase in which the *topmost* `after` was called (which should be "action"),
        // not the current phase (which might be "after" if we're in a nested after).
        // Otherwise, we might allow `after(() => headers())`, but not `after(() => after(() => headers()))`.
        const rootTaskSpawnPhase = afterTaskStore
            ? afterTaskStore.rootTaskSpawnPhase // nested after
            : workUnitStore?.phase; // topmost after
        // this should only happen once.
        if (!this.runCallbacksOnClosePromise) {
            this.runCallbacksOnClosePromise = this.runCallbacksOnClose();
            this.waitUntil(this.runCallbacksOnClosePromise);
        }
        // Bind the callback to the current execution context (i.e. preserve all currently available ALS-es).
        // We do this because we want all of these to be equivalent in every regard except timing:
        //   after(() => x())
        //   after(x())
        //   await x()
        const wrappedCallback = (0, async_local_storage_1.bindSnapshot)(
        // WARNING: Don't make this a named function. It must be anonymous.
        // See: https://github.com/facebook/react/pull/34911
        async () => {
            try {
                await after_task_async_storage_external_1.afterTaskAsyncStorage.run({ rootTaskSpawnPhase }, () => callback());
            }
            catch (error) {
                this.reportTaskError('function', error);
            }
        });
        this.callbackQueue.add(wrappedCallback);
    }
    async runCallbacksOnClose() {
        await new Promise((resolve) => this.onClose(resolve));
        return this.runCallbacks();
    }
    async runCallbacks() {
        if (this.callbackQueue.size === 0)
            return;
        for (const workUnitStore of this.workUnitStores) {
            workUnitStore.phase = 'after';
        }
        const workStore = work_async_storage_external_1.workAsyncStorage.getStore();
        if (!workStore) {
            throw new invariant_error_1.InvariantError('Missing workStore in AfterContext.runCallbacks');
        }
        return (0, revalidation_utils_1.withExecuteRevalidates)(workStore, () => {
            this.callbackQueue.start();
            return this.callbackQueue.onIdle();
        });
    }
    reportTaskError(taskKind, error) {
        // TODO(after): this is fine for now, but will need better intergration with our error reporting.
        // TODO(after): should we log this if we have a onTaskError callback?
        console.error(taskKind === 'promise'
            ? `A promise passed to \`after()\` rejected:`
            : `An error occurred in a function passed to \`after()\`:`, error);
        if (this.onTaskError) {
            // this is very defensive, but we really don't want anything to blow up in an error handler
            try {
                this.onTaskError?.(error);
            }
            catch (handlerError) {
                console.error(new invariant_error_1.InvariantError('`onTaskError` threw while handling an error thrown from an `after` task', {
                    cause: handlerError,
                }));
            }
        }
    }
}
exports.AfterContext = AfterContext;
function errorWaitUntilNotAvailable() {
    throw new Error('`after()` will not work correctly, because `waitUntil` is not available in the current environment.');
}
