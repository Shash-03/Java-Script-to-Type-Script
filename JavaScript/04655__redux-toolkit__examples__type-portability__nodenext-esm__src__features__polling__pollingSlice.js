"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.selectPollingConfigByApp = exports.unwrapped = exports.selectGlobalPollingEnabled = exports.updatePolling = exports.toggleGlobalPolling = exports._updatePolling = exports._toggleGlobalPolling = exports.selectors = exports.selectSlice = exports.reducerPath = exports.reducer = exports.name = exports.injectInto = exports.getSelectors = exports.getInitialState = exports.caseReducers = exports.actions = exports.pollingSlice = exports.initialState = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
exports.initialState = {
    enabled: true,
    apps: {
        counters: {
            enabled: true,
            interval: 0,
        },
        times: {
            enabled: true,
            interval: 0,
        },
        posts: {
            enabled: true,
            interval: 0,
        },
    },
};
exports.pollingSlice = (0, toolkit_1.createSlice)({
    name: 'polling',
    initialState: exports.initialState,
    reducers: (creators) => {
        return {
            toggleGlobalPolling: creators.reducer((state) => {
                state.enabled = !state.enabled;
            }),
            updatePolling(state, { payload, }) {
                const { app, ...rest } = payload;
                state.apps[app] = {
                    ...state.apps[app],
                    ...rest,
                };
            },
        };
    },
    selectors: {
        selectGlobalPollingEnabled: (pollingState) => pollingState.enabled,
    },
});
exports.actions = exports.pollingSlice.actions, exports.caseReducers = exports.pollingSlice.caseReducers, exports.getInitialState = exports.pollingSlice.getInitialState, exports.getSelectors = exports.pollingSlice.getSelectors, exports.injectInto = exports.pollingSlice.injectInto, exports.name = exports.pollingSlice.name, exports.reducer = exports.pollingSlice.reducer, exports.reducerPath = exports.pollingSlice.reducerPath, exports.selectSlice = exports.pollingSlice.selectSlice, exports.selectors = exports.pollingSlice.selectors;
exports._toggleGlobalPolling = exports.caseReducers.toggleGlobalPolling, exports._updatePolling = exports.caseReducers.updatePolling;
_a = exports.pollingSlice.actions, exports.toggleGlobalPolling = _a.toggleGlobalPolling, exports.updatePolling = _a.updatePolling;
exports.selectGlobalPollingEnabled = exports.selectors.selectGlobalPollingEnabled;
exports.unwrapped = exports.selectGlobalPollingEnabled.unwrapped;
const selectPollingConfigByApp = (state, app) => state.polling.apps[app];
exports.selectPollingConfigByApp = selectPollingConfigByApp;
