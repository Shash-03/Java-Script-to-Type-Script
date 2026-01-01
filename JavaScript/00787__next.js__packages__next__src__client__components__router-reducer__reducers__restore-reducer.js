"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.restoreReducer = restoreReducer;
const create_href_from_url_1 = require("../create-href-from-url");
const compute_changed_path_1 = require("../compute-changed-path");
const ppr_navigations_1 = require("../ppr-navigations");
const navigate_reducer_1 = require("./navigate-reducer");
function restoreReducer(state, action) {
    // This action is used to restore the router state from the history state.
    // However, it's possible that the history state no longer contains the `FlightRouterState`.
    // We will copy over the internal state on pushState/replaceState events, but if a history entry
    // occurred before hydration, or if the user navigated to a hash using a regular anchor link,
    // the history state will not contain the `FlightRouterState`.
    // In this case, we'll continue to use the existing tree so the router doesn't get into an invalid state.
    let treeToRestore;
    let renderedSearch;
    const historyState = action.historyState;
    if (historyState) {
        treeToRestore = historyState.tree;
        renderedSearch = historyState.renderedSearch;
    }
    else {
        treeToRestore = state.tree;
        renderedSearch = state.renderedSearch;
    }
    const currentUrl = new URL(state.canonicalUrl, location.origin);
    const restoredUrl = action.url;
    const restoredCanonicalUrl = (0, create_href_from_url_1.createHrefFromUrl)(restoredUrl);
    const restoredNextUrl = (0, compute_changed_path_1.extractPathFromFlightRouterState)(treeToRestore) ?? restoredUrl.pathname;
    const now = Date.now();
    const accumulation = {
        scrollableSegments: null,
        separateRefreshUrls: null,
    };
    const task = (0, ppr_navigations_1.startPPRNavigation)(now, currentUrl, state.cache, state.tree, treeToRestore, ppr_navigations_1.FreshnessPolicy.HistoryTraversal, null, null, null, null, false, false, accumulation);
    if (task === null) {
        const mutable = {
            preserveCustomHistoryState: true,
        };
        return (0, navigate_reducer_1.handleExternalUrl)(state, mutable, restoredCanonicalUrl, false);
    }
    (0, ppr_navigations_1.spawnDynamicRequests)(task, restoredUrl, restoredNextUrl, ppr_navigations_1.FreshnessPolicy.HistoryTraversal, accumulation);
    return {
        // Set canonical url
        canonicalUrl: restoredCanonicalUrl,
        renderedSearch,
        pushRef: {
            pendingPush: false,
            mpaNavigation: false,
            // Ensures that the custom history state that was set is preserved when applying this update.
            preserveCustomHistoryState: true,
        },
        focusAndScrollRef: state.focusAndScrollRef,
        cache: task.node,
        // Restore provided tree
        tree: treeToRestore,
        nextUrl: restoredNextUrl,
        // TODO: We need to restore previousNextUrl, too, which represents the
        // Next-Url that was used to fetch the data. Anywhere we fetch using the
        // canonical URL, there should be a corresponding Next-Url.
        previousNextUrl: null,
        debugInfo: null,
    };
}
