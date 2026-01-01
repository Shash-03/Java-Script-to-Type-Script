"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createServerSearchParamsForMetadata = void 0;
exports.createSearchParamsFromClient = createSearchParamsFromClient;
exports.createServerSearchParamsForServerPage = createServerSearchParamsForServerPage;
exports.createPrerenderSearchParamsForClientPage = createPrerenderSearchParamsForClientPage;
exports.makeErroringSearchParamsForUseCache = makeErroringSearchParamsForUseCache;
const reflect_1 = require("../web/spec-extension/adapters/reflect");
const dynamic_rendering_1 = require("../app-render/dynamic-rendering");
const work_unit_async_storage_external_1 = require("../app-render/work-unit-async-storage.external");
const invariant_error_1 = require("../../shared/lib/invariant-error");
const dynamic_rendering_utils_1 = require("../dynamic-rendering-utils");
const create_deduped_by_callsite_server_error_logger_1 = require("../create-deduped-by-callsite-server-error-logger");
const reflect_utils_1 = require("../../shared/lib/utils/reflect-utils");
const utils_1 = require("./utils");
const staged_rendering_1 = require("../app-render/staged-rendering");
function createSearchParamsFromClient(underlyingSearchParams, workStore) {
    const workUnitStore = work_unit_async_storage_external_1.workUnitAsyncStorage.getStore();
    if (workUnitStore) {
        switch (workUnitStore.type) {
            case 'prerender':
            case 'prerender-client':
            case 'prerender-ppr':
            case 'prerender-legacy':
                return createStaticPrerenderSearchParams(workStore, workUnitStore);
            case 'prerender-runtime':
                throw new invariant_error_1.InvariantError('createSearchParamsFromClient should not be called in a runtime prerender.');
            case 'cache':
            case 'private-cache':
            case 'unstable-cache':
                throw new invariant_error_1.InvariantError('createSearchParamsFromClient should not be called in cache contexts.');
            case 'request':
                return createRenderSearchParams(underlyingSearchParams, workStore, workUnitStore);
            default:
                workUnitStore;
        }
    }
    (0, work_unit_async_storage_external_1.throwInvariantForMissingStore)();
}
// generateMetadata always runs in RSC context so it is equivalent to a Server Page Component
exports.createServerSearchParamsForMetadata = createServerSearchParamsForServerPage;
function createServerSearchParamsForServerPage(underlyingSearchParams, workStore) {
    const workUnitStore = work_unit_async_storage_external_1.workUnitAsyncStorage.getStore();
    if (workUnitStore) {
        switch (workUnitStore.type) {
            case 'prerender':
            case 'prerender-client':
            case 'prerender-ppr':
            case 'prerender-legacy':
                return createStaticPrerenderSearchParams(workStore, workUnitStore);
            case 'cache':
            case 'private-cache':
            case 'unstable-cache':
                throw new invariant_error_1.InvariantError('createServerSearchParamsForServerPage should not be called in cache contexts.');
            case 'prerender-runtime':
                return createRuntimePrerenderSearchParams(underlyingSearchParams, workUnitStore);
            case 'request':
                return createRenderSearchParams(underlyingSearchParams, workStore, workUnitStore);
            default:
                workUnitStore;
        }
    }
    (0, work_unit_async_storage_external_1.throwInvariantForMissingStore)();
}
function createPrerenderSearchParamsForClientPage(workStore) {
    if (workStore.forceStatic) {
        // When using forceStatic we override all other logic and always just return an empty
        // dictionary object.
        return Promise.resolve({});
    }
    const workUnitStore = work_unit_async_storage_external_1.workUnitAsyncStorage.getStore();
    if (workUnitStore) {
        switch (workUnitStore.type) {
            case 'prerender':
            case 'prerender-client':
                // We're prerendering in a mode that aborts (cacheComponents) and should stall
                // the promise to ensure the RSC side is considered dynamic
                return (0, dynamic_rendering_utils_1.makeHangingPromise)(workUnitStore.renderSignal, workStore.route, '`searchParams`');
            case 'prerender-runtime':
                throw new invariant_error_1.InvariantError('createPrerenderSearchParamsForClientPage should not be called in a runtime prerender.');
            case 'cache':
            case 'private-cache':
            case 'unstable-cache':
                throw new invariant_error_1.InvariantError('createPrerenderSearchParamsForClientPage should not be called in cache contexts.');
            case 'prerender-ppr':
            case 'prerender-legacy':
            case 'request':
                return Promise.resolve({});
            default:
                workUnitStore;
        }
    }
    (0, work_unit_async_storage_external_1.throwInvariantForMissingStore)();
}
function createStaticPrerenderSearchParams(workStore, prerenderStore) {
    if (workStore.forceStatic) {
        // When using forceStatic we override all other logic and always just return an empty
        // dictionary object.
        return Promise.resolve({});
    }
    switch (prerenderStore.type) {
        case 'prerender':
        case 'prerender-client':
            // We are in a cacheComponents (PPR or otherwise) prerender
            return makeHangingSearchParams(workStore, prerenderStore);
        case 'prerender-ppr':
        case 'prerender-legacy':
            // We are in a legacy static generation and need to interrupt the
            // prerender when search params are accessed.
            return makeErroringSearchParams(workStore, prerenderStore);
        default:
            return prerenderStore;
    }
}
function createRuntimePrerenderSearchParams(underlyingSearchParams, workUnitStore) {
    return (0, dynamic_rendering_1.delayUntilRuntimeStage)(workUnitStore, makeUntrackedSearchParams(underlyingSearchParams));
}
function createRenderSearchParams(underlyingSearchParams, workStore, requestStore) {
    if (workStore.forceStatic) {
        // When using forceStatic we override all other logic and always just return an empty
        // dictionary object.
        return Promise.resolve({});
    }
    else {
        if (process.env.NODE_ENV === 'development') {
            // Semantically we only need the dev tracking when running in `next dev`
            // but since you would never use next dev with production NODE_ENV we use this
            // as a proxy so we can statically exclude this code from production builds.
            return makeUntrackedSearchParamsWithDevWarnings(underlyingSearchParams, workStore, requestStore);
        }
        else {
            return makeUntrackedSearchParams(underlyingSearchParams);
        }
    }
}
const CachedSearchParams = new WeakMap();
const CachedSearchParamsForUseCache = new WeakMap();
function makeHangingSearchParams(workStore, prerenderStore) {
    const cachedSearchParams = CachedSearchParams.get(prerenderStore);
    if (cachedSearchParams) {
        return cachedSearchParams;
    }
    const promise = (0, dynamic_rendering_utils_1.makeHangingPromise)(prerenderStore.renderSignal, workStore.route, '`searchParams`');
    const proxiedPromise = new Proxy(promise, {
        get(target, prop, receiver) {
            if (Object.hasOwn(promise, prop)) {
                // The promise has this property directly. we must return it.
                // We know it isn't a dynamic access because it can only be something
                // that was previously written to the promise and thus not an underlying searchParam value
                return reflect_1.ReflectAdapter.get(target, prop, receiver);
            }
            switch (prop) {
                case 'then': {
                    const expression = '`await searchParams`, `searchParams.then`, or similar';
                    (0, dynamic_rendering_1.annotateDynamicAccess)(expression, prerenderStore);
                    return reflect_1.ReflectAdapter.get(target, prop, receiver);
                }
                case 'status': {
                    const expression = '`use(searchParams)`, `searchParams.status`, or similar';
                    (0, dynamic_rendering_1.annotateDynamicAccess)(expression, prerenderStore);
                    return reflect_1.ReflectAdapter.get(target, prop, receiver);
                }
                default: {
                    return reflect_1.ReflectAdapter.get(target, prop, receiver);
                }
            }
        },
    });
    CachedSearchParams.set(prerenderStore, proxiedPromise);
    return proxiedPromise;
}
function makeErroringSearchParams(workStore, prerenderStore) {
    const cachedSearchParams = CachedSearchParams.get(workStore);
    if (cachedSearchParams) {
        return cachedSearchParams;
    }
    const underlyingSearchParams = {};
    // For search params we don't construct a ReactPromise because we want to interrupt
    // rendering on any property access that was not set from outside and so we only want
    // to have properties like value and status if React sets them.
    const promise = Promise.resolve(underlyingSearchParams);
    const proxiedPromise = new Proxy(promise, {
        get(target, prop, receiver) {
            if (Object.hasOwn(promise, prop)) {
                // The promise has this property directly. we must return it.
                // We know it isn't a dynamic access because it can only be something
                // that was previously written to the promise and thus not an underlying searchParam value
                return reflect_1.ReflectAdapter.get(target, prop, receiver);
            }
            if (typeof prop === 'string' && prop === 'then') {
                const expression = '`await searchParams`, `searchParams.then`, or similar';
                if (workStore.dynamicShouldError) {
                    (0, utils_1.throwWithStaticGenerationBailoutErrorWithDynamicError)(workStore.route, expression);
                }
                else if (prerenderStore.type === 'prerender-ppr') {
                    // PPR Prerender (no cacheComponents)
                    (0, dynamic_rendering_1.postponeWithTracking)(workStore.route, expression, prerenderStore.dynamicTracking);
                }
                else {
                    // Legacy Prerender
                    (0, dynamic_rendering_1.throwToInterruptStaticGeneration)(expression, workStore, prerenderStore);
                }
            }
            return reflect_1.ReflectAdapter.get(target, prop, receiver);
        },
    });
    CachedSearchParams.set(workStore, proxiedPromise);
    return proxiedPromise;
}
/**
 * This is a variation of `makeErroringSearchParams` that always throws an
 * error on access, because accessing searchParams inside of `"use cache"` is
 * not allowed.
 */
function makeErroringSearchParamsForUseCache(workStore) {
    const cachedSearchParams = CachedSearchParamsForUseCache.get(workStore);
    if (cachedSearchParams) {
        return cachedSearchParams;
    }
    const promise = Promise.resolve({});
    const proxiedPromise = new Proxy(promise, {
        get: function get(target, prop, receiver) {
            if (Object.hasOwn(promise, prop)) {
                // The promise has this property directly. we must return it. We know it
                // isn't a dynamic access because it can only be something that was
                // previously written to the promise and thus not an underlying
                // searchParam value
                return reflect_1.ReflectAdapter.get(target, prop, receiver);
            }
            if (typeof prop === 'string' &&
                (prop === 'then' || !reflect_utils_1.wellKnownProperties.has(prop))) {
                (0, utils_1.throwForSearchParamsAccessInUseCache)(workStore, get);
            }
            return reflect_1.ReflectAdapter.get(target, prop, receiver);
        },
    });
    CachedSearchParamsForUseCache.set(workStore, proxiedPromise);
    return proxiedPromise;
}
function makeUntrackedSearchParams(underlyingSearchParams) {
    const cachedSearchParams = CachedSearchParams.get(underlyingSearchParams);
    if (cachedSearchParams) {
        return cachedSearchParams;
    }
    const promise = Promise.resolve(underlyingSearchParams);
    CachedSearchParams.set(underlyingSearchParams, promise);
    return promise;
}
function makeUntrackedSearchParamsWithDevWarnings(underlyingSearchParams, workStore, requestStore) {
    if (requestStore.asyncApiPromises) {
        // Do not cache the resulting promise. If we do, we'll only show the first "awaited at"
        // across all segments that receive searchParams.
        return makeUntrackedSearchParamsWithDevWarningsImpl(underlyingSearchParams, workStore, requestStore);
    }
    else {
        const cachedSearchParams = CachedSearchParams.get(underlyingSearchParams);
        if (cachedSearchParams) {
            return cachedSearchParams;
        }
        const promise = makeUntrackedSearchParamsWithDevWarningsImpl(underlyingSearchParams, workStore, requestStore);
        CachedSearchParams.set(requestStore, promise);
        return promise;
    }
}
function makeUntrackedSearchParamsWithDevWarningsImpl(underlyingSearchParams, workStore, requestStore) {
    const promiseInitialized = { current: false };
    const proxiedUnderlying = instrumentSearchParamsObjectWithDevWarnings(underlyingSearchParams, workStore, promiseInitialized);
    let promise;
    if (requestStore.asyncApiPromises) {
        // We wrap each instance of searchParams in a `new Promise()`.
        // This is important when all awaits are in third party which would otherwise
        // track all the way to the internal params.
        const sharedSearchParamsParent = requestStore.asyncApiPromises.sharedSearchParamsParent;
        promise = new Promise((resolve, reject) => {
            sharedSearchParamsParent.then(() => resolve(proxiedUnderlying), reject);
        });
        // @ts-expect-error
        promise.displayName = 'searchParams';
    }
    else {
        promise = (0, dynamic_rendering_utils_1.makeDevtoolsIOAwarePromise)(proxiedUnderlying, requestStore, staged_rendering_1.RenderStage.Runtime);
    }
    promise.then(() => {
        promiseInitialized.current = true;
    }, 
    // If we're in staged rendering, this promise will reject if the render
    // is aborted before it can reach the runtime stage.
    // In that case, we have to prevent an unhandled rejection from the promise
    // created by this `.then()` call.
    // This does not affect the `promiseInitialized` logic above,
    // because `proxiedUnderlying` will not be used to resolve the promise,
    // so there's no risk of any of its properties being accessed and triggering
    // an undesireable warning.
    ignoreReject);
    return instrumentSearchParamsPromiseWithDevWarnings(underlyingSearchParams, promise, workStore);
}
function ignoreReject() { }
function instrumentSearchParamsObjectWithDevWarnings(underlyingSearchParams, workStore, promiseInitialized) {
    // We have an unfortunate sequence of events that requires this initialization logic. We want to instrument the underlying
    // searchParams object to detect if you are accessing values in dev. This is used for warnings and for things like the static prerender
    // indicator. However when we pass this proxy to our Promise.resolve() below the VM checks if the resolved value is a promise by looking
    // at the `.then` property. To our dynamic tracking logic this is indistinguishable from a `then` searchParam and so we would normally trigger
    // dynamic tracking. However we know that this .then is not real dynamic access, it's just how thenables resolve in sequence. So we introduce
    // this initialization concept so we omit the dynamic check until after we've constructed our resolved promise.
    return new Proxy(underlyingSearchParams, {
        get(target, prop, receiver) {
            if (typeof prop === 'string' && promiseInitialized.current) {
                if (workStore.dynamicShouldError) {
                    const expression = (0, reflect_utils_1.describeStringPropertyAccess)('searchParams', prop);
                    (0, utils_1.throwWithStaticGenerationBailoutErrorWithDynamicError)(workStore.route, expression);
                }
            }
            return reflect_1.ReflectAdapter.get(target, prop, receiver);
        },
        has(target, prop) {
            if (typeof prop === 'string') {
                if (workStore.dynamicShouldError) {
                    const expression = (0, reflect_utils_1.describeHasCheckingStringProperty)('searchParams', prop);
                    (0, utils_1.throwWithStaticGenerationBailoutErrorWithDynamicError)(workStore.route, expression);
                }
            }
            return Reflect.has(target, prop);
        },
        ownKeys(target) {
            if (workStore.dynamicShouldError) {
                const expression = '`{...searchParams}`, `Object.keys(searchParams)`, or similar';
                (0, utils_1.throwWithStaticGenerationBailoutErrorWithDynamicError)(workStore.route, expression);
            }
            return Reflect.ownKeys(target);
        },
    });
}
function instrumentSearchParamsPromiseWithDevWarnings(underlyingSearchParams, promise, workStore) {
    // Track which properties we should warn for.
    const proxiedProperties = new Set();
    Object.keys(underlyingSearchParams).forEach((prop) => {
        if (reflect_utils_1.wellKnownProperties.has(prop)) {
            // These properties cannot be shadowed because they need to be the
            // true underlying value for Promises to work correctly at runtime
        }
        else {
            proxiedProperties.add(prop);
        }
    });
    return new Proxy(promise, {
        get(target, prop, receiver) {
            if (prop === 'then' && workStore.dynamicShouldError) {
                const expression = '`searchParams.then`';
                (0, utils_1.throwWithStaticGenerationBailoutErrorWithDynamicError)(workStore.route, expression);
            }
            if (typeof prop === 'string') {
                if (!reflect_utils_1.wellKnownProperties.has(prop) &&
                    (proxiedProperties.has(prop) ||
                        // We are accessing a property that doesn't exist on the promise nor
                        // the underlying searchParams.
                        Reflect.has(target, prop) === false)) {
                    const expression = (0, reflect_utils_1.describeStringPropertyAccess)('searchParams', prop);
                    warnForSyncAccess(workStore.route, expression);
                }
            }
            return reflect_1.ReflectAdapter.get(target, prop, receiver);
        },
        set(target, prop, value, receiver) {
            if (typeof prop === 'string') {
                proxiedProperties.delete(prop);
            }
            return Reflect.set(target, prop, value, receiver);
        },
        has(target, prop) {
            if (typeof prop === 'string') {
                if (!reflect_utils_1.wellKnownProperties.has(prop) &&
                    (proxiedProperties.has(prop) ||
                        // We are accessing a property that doesn't exist on the promise nor
                        // the underlying searchParams.
                        Reflect.has(target, prop) === false)) {
                    const expression = (0, reflect_utils_1.describeHasCheckingStringProperty)('searchParams', prop);
                    warnForSyncAccess(workStore.route, expression);
                }
            }
            return Reflect.has(target, prop);
        },
        ownKeys(target) {
            const expression = '`Object.keys(searchParams)` or similar';
            warnForSyncAccess(workStore.route, expression);
            return Reflect.ownKeys(target);
        },
    });
}
const warnForSyncAccess = (0, create_deduped_by_callsite_server_error_logger_1.createDedupedByCallsiteServerErrorLoggerDev)(createSearchAccessError);
function createSearchAccessError(route, expression) {
    const prefix = route ? `Route "${route}" ` : 'This route ';
    return new Error(`${prefix}used ${expression}. ` +
        `\`searchParams\` is a Promise and must be unwrapped with \`await\` or \`React.use()\` before accessing its properties. ` +
        `Learn more: https://nextjs.org/docs/messages/sync-dynamic-apis`);
}
