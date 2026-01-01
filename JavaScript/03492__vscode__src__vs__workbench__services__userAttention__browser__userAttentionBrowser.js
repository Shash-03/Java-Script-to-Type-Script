"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserAttentionServiceEnv = exports.UserAttentionService = void 0;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const window_js_1 = require("../../../../base/browser/window.js");
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
// eslint-disable-next-line local/code-no-deep-import-of-internal
const time_js_1 = require("../../../../base/common/observableInternal/experimental/time.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const userAttentionService_js_1 = require("../common/userAttentionService.js");
/**
 * The user attention timeout in milliseconds.
 * User is considered attentive if there was activity within this time frame.
 */
const USER_ATTENTION_TIMEOUT_MS = 60000;
class UserAttentionService extends lifecycle_js_1.Disposable {
    constructor(instantiationService, _logService) {
        super();
        this._logService = _logService;
        const hostAdapter = this._register(instantiationService.createInstance(UserAttentionServiceEnv));
        this.isVsCodeFocused = hostAdapter.isVsCodeFocused;
        this.isUserActive = hostAdapter.isUserActive;
        this._isTracingEnabled = (0, observable_js_1.observableFromEvent)(this, this._logService.onDidChangeLogLevel, () => this._logService.getLevel() === log_js_1.LogLevel.Trace);
        const hadRecentActivity = (0, time_js_1.wasTrueRecently)(this.isUserActive, USER_ATTENTION_TIMEOUT_MS, this._store);
        this.hasUserAttention = (0, observable_js_1.derived)(this, reader => {
            return hadRecentActivity.read(reader);
        });
        this._timeKeeper = this._register(new time_js_1.TotalTrueTimeObservable(this.hasUserAttention));
        this._register((0, observable_js_1.autorun)(reader => {
            if (!this._isTracingEnabled.read(reader)) {
                return;
            }
            reader.store.add((0, observable_js_1.autorun)(innerReader => {
                const focused = this.isVsCodeFocused.read(innerReader);
                this._logService.trace(`[UserAttentionService] VS Code focus changed: ${focused}`);
            }));
            reader.store.add((0, observable_js_1.autorun)(innerReader => {
                const hasAttention = this.hasUserAttention.read(innerReader);
                this._logService.trace(`[UserAttentionService] User attention changed: ${hasAttention}`);
            }));
        }));
    }
    fireAfterGivenFocusTimePassed(focusTimeMs, callback) {
        return this._timeKeeper.fireWhenTimeIncreasedBy(focusTimeMs, callback);
    }
    get totalFocusTimeMs() {
        return this._timeKeeper.totalTimeMs();
    }
}
exports.UserAttentionService = UserAttentionService;
class UserAttentionServiceEnv extends lifecycle_js_1.Disposable {
    constructor(_hostService, _logService) {
        super();
        this._hostService = _hostService;
        this._logService = _logService;
        this._isUserActive = (0, observable_js_1.observableValue)(this, false);
        this.isVsCodeFocused = (0, observable_js_1.observableFromEvent)(this, this._hostService.onDidChangeFocus, () => this._hostService.hasFocus);
        this.isUserActive = this._isUserActive;
        const onActivity = () => {
            this._markUserActivity();
        };
        this._register(event_js_1.Event.runAndSubscribe(dom.onDidRegisterWindow, ({ window, disposables }) => {
            disposables.add(dom.addDisposableListener(window.document, 'keydown', onActivity, eventListenerOptions));
            disposables.add(dom.addDisposableListener(window.document, 'mousemove', onActivity, eventListenerOptions));
            disposables.add(dom.addDisposableListener(window.document, 'mousedown', onActivity, eventListenerOptions));
            disposables.add(dom.addDisposableListener(window.document, 'touchstart', onActivity, eventListenerOptions));
        }, { window: window_js_1.mainWindow, disposables: this._store }));
        if (this._hostService.hasFocus) {
            this._markUserActivity();
        }
    }
    _markUserActivity() {
        if (this._activityDebounceTimeout !== undefined) {
            clearTimeout(this._activityDebounceTimeout);
        }
        else {
            this._logService.trace('[UserAttentionService] User activity detected');
            this._isUserActive.set(true, undefined);
        }
        // An activity event accounts for 500ms for immediate use activity
        this._activityDebounceTimeout = setTimeout(() => {
            this._isUserActive.set(false, undefined);
            this._activityDebounceTimeout = undefined;
        }, 500);
    }
}
exports.UserAttentionServiceEnv = UserAttentionServiceEnv;
const eventListenerOptions = {
    passive: true,
    capture: true,
};
(0, extensions_js_1.registerSingleton)(userAttentionService_js_1.IUserAttentionService, UserAttentionService, extensions_js_1.InstantiationType.Delayed);
