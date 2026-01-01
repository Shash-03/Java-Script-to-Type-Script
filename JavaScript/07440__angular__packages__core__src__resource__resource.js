"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceImpl = void 0;
exports.resource = resource;
exports.encapsulateResourceError = encapsulateResourceError;
exports.isErrorLike = isErrorLike;
const untracked_1 = require("../render3/reactivity/untracked");
const computed_1 = require("../render3/reactivity/computed");
const signal_1 = require("../render3/reactivity/signal");
const effect_1 = require("../render3/reactivity/effect");
const injector_1 = require("../di/injector");
const contextual_1 = require("../di/contextual");
const injector_compatibility_1 = require("../di/injector_compatibility");
const pending_tasks_1 = require("../pending_tasks");
const linked_signal_1 = require("../render3/reactivity/linked_signal");
const destroy_ref_1 = require("../linker/destroy_ref");
function resource(options) {
    if (ngDevMode && !options?.injector) {
        (0, contextual_1.assertInInjectionContext)(resource);
    }
    const oldNameForParams = options.request;
    const params = (options.params ?? oldNameForParams ?? (() => null));
    return new ResourceImpl(params, getLoader(options), options.defaultValue, options.equal ? wrapEqualityFn(options.equal) : undefined, options.debugName, options.injector ?? (0, injector_compatibility_1.inject)(injector_1.Injector));
}
/**
 * Base class which implements `.value` as a `WritableSignal` by delegating `.set` and `.update`.
 */
class BaseWritableResource {
    constructor(value, debugName) {
        this.isError = (0, computed_1.computed)(() => this.status() === 'error');
        // Use a computed here to avoid triggering reactive consumers if the value changes while staying
        // either defined or undefined.
        this.isValueDefined = (0, computed_1.computed)(() => {
            // Check if it's in an error state first to prevent the error from bubbling up.
            if (this.isError()) {
                return false;
            }
            return this.value() !== undefined;
        });
        this.value = value;
        this.value.set = this.set.bind(this);
        this.value.update = this.update.bind(this);
        this.value.asReadonly = signal_1.signalAsReadonlyFn;
        this.isLoading = (0, computed_1.computed)(() => this.status() === 'loading' || this.status() === 'reloading', ngDevMode ? createDebugNameObject(debugName, 'isLoading') : undefined);
    }
    update(updateFn) {
        this.set(updateFn((0, untracked_1.untracked)(this.value)));
    }
    hasValue() {
        return this.isValueDefined();
    }
    asReadonly() {
        return this;
    }
}
/**
 * Implementation for `resource()` which uses a `linkedSignal` to manage the resource's state.
 */
class ResourceImpl extends BaseWritableResource {
    constructor(request, loaderFn, defaultValue, equal, debugName, injector) {
        super(
        // Feed a computed signal for the value to `BaseWritableResource`, which will upgrade it to a
        // `WritableSignal` that delegates to `ResourceImpl.set`.
        (0, computed_1.computed)(() => {
            const streamValue = this.state().stream?.();
            if (!streamValue) {
                return defaultValue;
            }
            // Prevents `hasValue()` from throwing an error when a reload happened in the error state
            if (this.state().status === 'loading' && this.error()) {
                return defaultValue;
            }
            if (!isResolved(streamValue)) {
                throw new ResourceValueError(this.error());
            }
            return streamValue.value;
        }, { equal, ...(ngDevMode ? createDebugNameObject(debugName, 'value') : undefined) }), debugName);
        this.loaderFn = loaderFn;
        this.equal = equal;
        this.debugName = debugName;
        this.resolvePendingTask = undefined;
        this.destroyed = false;
        // Extend `request()` to include a writable reload signal.
        this.extRequest = (0, linked_signal_1.linkedSignal)({
            source: request,
            computation: (request) => ({ request, reload: 0 }),
            ...(ngDevMode ? createDebugNameObject(debugName, 'extRequest') : undefined),
        });
        // The main resource state is managed in a `linkedSignal`, which allows the resource to change
        // state instantaneously when the request signal changes.
        this.state = (0, linked_signal_1.linkedSignal)({
            // Whenever the request changes,
            source: this.extRequest,
            // Compute the state of the resource given a change in status.
            computation: (extRequest, previous) => {
                const status = extRequest.request === undefined ? 'idle' : 'loading';
                if (!previous) {
                    return {
                        extRequest,
                        status,
                        previousStatus: 'idle',
                        stream: undefined,
                    };
                }
                else {
                    return {
                        extRequest,
                        status,
                        previousStatus: projectStatusOfState(previous.value),
                        // If the request hasn't changed, keep the previous stream.
                        stream: previous.value.extRequest.request === extRequest.request
                            ? previous.value.stream
                            : undefined,
                    };
                }
            },
            ...(ngDevMode ? createDebugNameObject(debugName, 'state') : undefined),
        });
        this.effectRef = (0, effect_1.effect)(this.loadEffect.bind(this), {
            injector,
            manualCleanup: true,
            ...(ngDevMode ? createDebugNameObject(debugName, 'loadEffect') : undefined),
        });
        this.pendingTasks = injector.get(pending_tasks_1.PendingTasks);
        // Cancel any pending request when the resource itself is destroyed.
        this.unregisterOnDestroy = injector.get(destroy_ref_1.DestroyRef).onDestroy(() => this.destroy());
        this.status = (0, computed_1.computed)(() => projectStatusOfState(this.state()), ngDevMode ? createDebugNameObject(debugName, 'status') : undefined);
        this.error = (0, computed_1.computed)(() => {
            const stream = this.state().stream?.();
            return stream && !isResolved(stream) ? stream.error : undefined;
        }, ngDevMode ? createDebugNameObject(debugName, 'error') : undefined);
    }
    /**
     * Called either directly via `WritableResource.set` or via `.value.set()`.
     */
    set(value) {
        if (this.destroyed) {
            return;
        }
        const error = (0, untracked_1.untracked)(this.error);
        const state = (0, untracked_1.untracked)(this.state);
        if (!error) {
            const current = (0, untracked_1.untracked)(this.value);
            if (state.status === 'local' &&
                (this.equal ? this.equal(current, value) : current === value)) {
                return;
            }
        }
        // Enter Local state with the user-defined value.
        this.state.set({
            extRequest: state.extRequest,
            status: 'local',
            previousStatus: 'local',
            stream: (0, signal_1.signal)({ value }, ngDevMode ? createDebugNameObject(this.debugName, 'stream') : undefined),
        });
        // We're departing from whatever state the resource was in previously, so cancel any in-progress
        // loading operations.
        this.abortInProgressLoad();
    }
    reload() {
        // We don't want to restart in-progress loads.
        const { status } = (0, untracked_1.untracked)(this.state);
        if (status === 'idle' || status === 'loading') {
            return false;
        }
        // Increment the request reload to trigger the `state` linked signal to switch us to `Reload`
        this.extRequest.update(({ request, reload }) => ({ request, reload: reload + 1 }));
        return true;
    }
    destroy() {
        this.destroyed = true;
        this.unregisterOnDestroy();
        this.effectRef.destroy();
        this.abortInProgressLoad();
        // Destroyed resources enter Idle state.
        this.state.set({
            extRequest: { request: undefined, reload: 0 },
            status: 'idle',
            previousStatus: 'idle',
            stream: undefined,
        });
    }
    async loadEffect() {
        const extRequest = this.extRequest();
        // Capture the previous status before any state transitions. Note that this is `untracked` since
        // we do not want the effect to depend on the state of the resource, only on the request.
        const { status: currentStatus, previousStatus } = (0, untracked_1.untracked)(this.state);
        if (extRequest.request === undefined) {
            // Nothing to load (and we should already be in a non-loading state).
            return;
        }
        else if (currentStatus !== 'loading') {
            // We're not in a loading or reloading state, so this loading request is stale.
            return;
        }
        // Cancel any previous loading attempts.
        this.abortInProgressLoad();
        // Capturing _this_ load's pending task in a local variable is important here. We may attempt to
        // resolve it twice:
        //
        //  1. when the loading function promise resolves/rejects
        //  2. when cancelling the loading operation
        //
        // After the loading operation is cancelled, `this.resolvePendingTask` no longer represents this
        // particular task, but this `await` may eventually resolve/reject. Thus, when we cancel in
        // response to (1) below, we need to cancel the locally saved task.
        let resolvePendingTask = (this.resolvePendingTask =
            this.pendingTasks.add());
        const { signal: abortSignal } = (this.pendingController = new AbortController());
        try {
            // The actual loading is run through `untracked` - only the request side of `resource` is
            // reactive. This avoids any confusion with signals tracking or not tracking depending on
            // which side of the `await` they are.
            const stream = await (0, untracked_1.untracked)(() => {
                return this.loaderFn({
                    params: extRequest.request,
                    // TODO(alxhub): cleanup after g3 removal of `request` alias.
                    request: extRequest.request,
                    abortSignal,
                    previous: {
                        status: previousStatus,
                    },
                });
            });
            // If this request has been aborted, or the current request no longer
            // matches this load, then we should ignore this resolution.
            if (abortSignal.aborted || (0, untracked_1.untracked)(this.extRequest) !== extRequest) {
                return;
            }
            this.state.set({
                extRequest,
                status: 'resolved',
                previousStatus: 'resolved',
                stream,
            });
        }
        catch (err) {
            if (abortSignal.aborted || (0, untracked_1.untracked)(this.extRequest) !== extRequest) {
                return;
            }
            this.state.set({
                extRequest,
                status: 'resolved',
                previousStatus: 'error',
                stream: (0, signal_1.signal)({ error: encapsulateResourceError(err) }, ngDevMode ? createDebugNameObject(this.debugName, 'stream') : undefined),
            });
        }
        finally {
            // Resolve the pending task now that the resource has a value.
            resolvePendingTask?.();
            resolvePendingTask = undefined;
        }
    }
    abortInProgressLoad() {
        (0, untracked_1.untracked)(() => this.pendingController?.abort());
        this.pendingController = undefined;
        // Once the load is aborted, we no longer want to block stability on its resolution.
        this.resolvePendingTask?.();
        this.resolvePendingTask = undefined;
    }
}
exports.ResourceImpl = ResourceImpl;
/**
 * Wraps an equality function to handle either value being `undefined`.
 */
function wrapEqualityFn(equal) {
    return (a, b) => (a === undefined || b === undefined ? a === b : equal(a, b));
}
function getLoader(options) {
    if (isStreamingResourceOptions(options)) {
        return options.stream;
    }
    return async (params) => {
        try {
            return (0, signal_1.signal)({ value: await options.loader(params) }, ngDevMode ? createDebugNameObject(options.debugName, 'stream') : undefined);
        }
        catch (err) {
            return (0, signal_1.signal)({ error: encapsulateResourceError(err) }, ngDevMode ? createDebugNameObject(options.debugName, 'stream') : undefined);
        }
    };
}
function isStreamingResourceOptions(options) {
    return !!options.stream;
}
/**
 * Project from a state with `ResourceInternalStatus` to the user-facing `ResourceStatus`
 */
function projectStatusOfState(state) {
    switch (state.status) {
        case 'loading':
            return state.extRequest.reload === 0 ? 'loading' : 'reloading';
        case 'resolved':
            return isResolved(state.stream()) ? 'resolved' : 'error';
        default:
            return state.status;
    }
}
function isResolved(state) {
    return state.error === undefined;
}
/**
 * Creates a debug name object for an internal signal.
 */
function createDebugNameObject(resourceDebugName, internalSignalDebugName) {
    return {
        debugName: `Resource${resourceDebugName ? '#' + resourceDebugName : ''}.${internalSignalDebugName}`,
    };
}
function encapsulateResourceError(error) {
    if (isErrorLike(error)) {
        return error;
    }
    return new ResourceWrappedError(error);
}
function isErrorLike(error) {
    return (error instanceof Error ||
        (typeof error === 'object' &&
            typeof error.name === 'string' &&
            typeof error.message === 'string'));
}
class ResourceValueError extends Error {
    constructor(error) {
        super(ngDevMode
            ? `Resource is currently in an error state (see Error.cause for details): ${error.message}`
            : error.message, { cause: error });
    }
}
class ResourceWrappedError extends Error {
    constructor(error) {
        super(ngDevMode
            ? `Resource returned an error that's not an Error instance: ${String(error)}. Check this error's .cause for the actual error.`
            : String(error), { cause: error });
    }
}
