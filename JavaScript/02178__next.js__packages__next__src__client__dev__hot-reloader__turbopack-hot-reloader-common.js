"use strict";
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
var _TurbopackHmr_instances, _TurbopackHmr_updatedModules, _TurbopackHmr_startMsSinceEpoch, _TurbopackHmr_lastUpdateMsSinceEpoch, _TurbopackHmr_deferredReportHmrStartId, _TurbopackHmr_reportedHmrStart, _TurbopackHmr_runDeferredReportHmrStart, _TurbopackHmr_cancelDeferredReportHmrStart, _TurbopackHmr_onUpdate;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TurbopackHmr = void 0;
// How long to wait before reporting the HMR start, used to suppress irrelevant
// `BUILDING` events. Does not impact reported latency.
const TURBOPACK_HMR_START_DELAY_MS = 100;
class TurbopackHmr {
    constructor() {
        _TurbopackHmr_instances.add(this);
        _TurbopackHmr_updatedModules.set(this, void 0);
        _TurbopackHmr_startMsSinceEpoch.set(this, void 0);
        _TurbopackHmr_lastUpdateMsSinceEpoch.set(this, void 0);
        _TurbopackHmr_deferredReportHmrStartId.set(this, void 0);
        _TurbopackHmr_reportedHmrStart.set(this, void 0);
        __classPrivateFieldSet(this, _TurbopackHmr_updatedModules, new Set(), "f");
        __classPrivateFieldSet(this, _TurbopackHmr_reportedHmrStart, false, "f");
    }
    onBuilding() {
        __classPrivateFieldSet(this, _TurbopackHmr_lastUpdateMsSinceEpoch, undefined, "f");
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_cancelDeferredReportHmrStart).call(this);
        __classPrivateFieldSet(this, _TurbopackHmr_startMsSinceEpoch, Date.now(), "f");
        // report the HMR start after a short delay
        __classPrivateFieldSet(this, _TurbopackHmr_deferredReportHmrStartId, setTimeout(() => __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_runDeferredReportHmrStart).call(this), 
        // debugging feature: don't defer/suppress noisy no-op HMR update messages
        self.__NEXT_HMR_TURBOPACK_REPORT_NOISY_NOOP_EVENTS
            ? 0
            : TURBOPACK_HMR_START_DELAY_MS), "f");
    }
    onTurbopackMessage(msg) {
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_onUpdate).call(this);
        const updatedModules = extractModulesFromTurbopackMessage(msg.data);
        for (const module of updatedModules) {
            __classPrivateFieldGet(this, _TurbopackHmr_updatedModules, "f").add(module);
        }
    }
    onServerComponentChanges() {
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_onUpdate).call(this);
    }
    onReloadPage() {
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_onUpdate).call(this);
    }
    onPageAddRemove() {
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_onUpdate).call(this);
    }
    /**
     * @returns `null` if the caller should ignore the update entirely. Returns an
     *   object with `hasUpdates: false` if the caller should report the end of
     *   the HMR in the browser console, but the HMR was a no-op.
     */
    onBuilt() {
        // Check that we got *any* `TurbopackMessage`, even if
        // `updatedModules` is empty (not everything gets recorded there).
        //
        // There's also a case where `onBuilt` gets called before `onBuilding`,
        // which can happen during initial page load. Ignore that too!
        const hasUpdates = __classPrivateFieldGet(this, _TurbopackHmr_lastUpdateMsSinceEpoch, "f") != null && __classPrivateFieldGet(this, _TurbopackHmr_startMsSinceEpoch, "f") != null;
        if (!hasUpdates && !__classPrivateFieldGet(this, _TurbopackHmr_reportedHmrStart, "f")) {
            // suppress the update entirely
            __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_cancelDeferredReportHmrStart).call(this);
            return null;
        }
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_runDeferredReportHmrStart).call(this);
        const result = {
            hasUpdates,
            updatedModules: __classPrivateFieldGet(this, _TurbopackHmr_updatedModules, "f"),
            startMsSinceEpoch: __classPrivateFieldGet(this, _TurbopackHmr_startMsSinceEpoch, "f"),
            endMsSinceEpoch: __classPrivateFieldGet(this, _TurbopackHmr_lastUpdateMsSinceEpoch, "f") ?? Date.now(),
        };
        __classPrivateFieldSet(this, _TurbopackHmr_updatedModules, new Set(), "f");
        __classPrivateFieldSet(this, _TurbopackHmr_reportedHmrStart, false, "f");
        return result;
    }
}
exports.TurbopackHmr = TurbopackHmr;
_TurbopackHmr_updatedModules = new WeakMap(), _TurbopackHmr_startMsSinceEpoch = new WeakMap(), _TurbopackHmr_lastUpdateMsSinceEpoch = new WeakMap(), _TurbopackHmr_deferredReportHmrStartId = new WeakMap(), _TurbopackHmr_reportedHmrStart = new WeakMap(), _TurbopackHmr_instances = new WeakSet(), _TurbopackHmr_runDeferredReportHmrStart = function _TurbopackHmr_runDeferredReportHmrStart() {
    if (__classPrivateFieldGet(this, _TurbopackHmr_deferredReportHmrStartId, "f") != null) {
        console.log('[Fast Refresh] rebuilding');
        __classPrivateFieldSet(this, _TurbopackHmr_reportedHmrStart, true, "f");
        __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_cancelDeferredReportHmrStart).call(this);
    }
}, _TurbopackHmr_cancelDeferredReportHmrStart = function _TurbopackHmr_cancelDeferredReportHmrStart() {
    clearTimeout(__classPrivateFieldGet(this, _TurbopackHmr_deferredReportHmrStartId, "f"));
    __classPrivateFieldSet(this, _TurbopackHmr_deferredReportHmrStartId, undefined, "f");
}, _TurbopackHmr_onUpdate = function _TurbopackHmr_onUpdate() {
    __classPrivateFieldGet(this, _TurbopackHmr_instances, "m", _TurbopackHmr_runDeferredReportHmrStart).call(this);
    __classPrivateFieldSet(this, _TurbopackHmr_lastUpdateMsSinceEpoch, Date.now(), "f");
};
function extractModulesFromTurbopackMessage(data) {
    const updatedModules = new Set();
    const updates = Array.isArray(data) ? data : [data];
    for (const update of updates) {
        // TODO this won't capture changes to CSS since they don't result in a "merged" update
        if (update.type !== 'partial' ||
            update.instruction.type !== 'ChunkListUpdate' ||
            update.instruction.merged === undefined) {
            continue;
        }
        for (const mergedUpdate of update.instruction.merged) {
            for (const name of Object.keys(mergedUpdate.entries)) {
                const res = /(.*)\s+[([].*/.exec(name);
                if (res === null) {
                    continue;
                }
                updatedModules.add(res[1]);
            }
        }
    }
    return updatedModules;
}
