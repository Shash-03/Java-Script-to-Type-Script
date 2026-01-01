"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildMiddleware = buildMiddleware;
const rtkImports_1 = require("../rtkImports");
const batchActions_1 = require("./batchActions");
const cacheCollection_1 = require("./cacheCollection");
const cacheLifecycle_1 = require("./cacheLifecycle");
const devMiddleware_1 = require("./devMiddleware");
const invalidationByTags_1 = require("./invalidationByTags");
const polling_1 = require("./polling");
const queryLifecycle_1 = require("./queryLifecycle");
const windowEventHandling_1 = require("./windowEventHandling");
function buildMiddleware(input) {
    const { reducerPath, queryThunk, api, context, getInternalState } = input;
    const { apiUid } = context;
    const actions = {
        invalidateTags: (0, rtkImports_1.createAction)(`${reducerPath}/invalidateTags`),
    };
    const isThisApiSliceAction = (action) => action.type.startsWith(`${reducerPath}/`);
    const handlerBuilders = [
        devMiddleware_1.buildDevCheckHandler,
        cacheCollection_1.buildCacheCollectionHandler,
        invalidationByTags_1.buildInvalidationByTagsHandler,
        polling_1.buildPollingHandler,
        cacheLifecycle_1.buildCacheLifecycleHandler,
        queryLifecycle_1.buildQueryLifecycleHandler,
    ];
    const middleware = (mwApi) => {
        let initialized = false;
        const internalState = getInternalState(mwApi.dispatch);
        const builderArgs = {
            ...input,
            internalState,
            refetchQuery,
            isThisApiSliceAction,
            mwApi,
        };
        const handlers = handlerBuilders.map((build) => build(builderArgs));
        const batchedActionsHandler = (0, batchActions_1.buildBatchedActionsHandler)(builderArgs);
        const windowEventsHandler = (0, windowEventHandling_1.buildWindowEventHandler)(builderArgs);
        return (next) => {
            return (action) => {
                if (!(0, rtkImports_1.isAction)(action)) {
                    return next(action);
                }
                if (!initialized) {
                    initialized = true;
                    // dispatch before any other action
                    mwApi.dispatch(api.internalActions.middlewareRegistered(apiUid));
                }
                const mwApiWithNext = { ...mwApi, next };
                const stateBefore = mwApi.getState();
                const [actionShouldContinue, internalProbeResult] = batchedActionsHandler(action, mwApiWithNext, stateBefore);
                let res;
                if (actionShouldContinue) {
                    res = next(action);
                }
                else {
                    res = internalProbeResult;
                }
                if (!!mwApi.getState()[reducerPath]) {
                    // Only run these checks if the middleware is registered okay
                    // This looks for actions that aren't specific to the API slice
                    windowEventsHandler(action, mwApiWithNext, stateBefore);
                    if (isThisApiSliceAction(action) ||
                        context.hasRehydrationInfo(action)) {
                        // Only run these additional checks if the actions are part of the API slice,
                        // or the action has hydration-related data
                        for (const handler of handlers) {
                            handler(action, mwApiWithNext, stateBefore);
                        }
                    }
                }
                return res;
            };
        };
    };
    return { middleware, actions };
    function refetchQuery(querySubState) {
        return input.api.endpoints[querySubState.endpointName].initiate(querySubState.originalArgs, {
            subscribe: false,
            forceRefetch: true,
        });
    }
}
