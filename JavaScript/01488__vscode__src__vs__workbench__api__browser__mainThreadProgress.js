"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainThreadProgress = void 0;
const progress_js_1 = require("../../../platform/progress/common/progress.js");
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const nls_js_1 = require("../../../nls.js");
const errors_js_1 = require("../../../base/common/errors.js");
const actions_js_1 = require("../../../base/common/actions.js");
const notification_js_1 = require("../../../platform/notification/common/notification.js");
let MainThreadProgress = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadProgress)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var MainThreadProgress = _classThis = class {
        constructor(extHostContext, progressService, _commandService) {
            this._commandService = _commandService;
            this._progress = new Map();
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostProgress);
            this._progressService = progressService;
        }
        dispose() {
            this._progress.forEach(handle => handle.resolve());
            this._progress.clear();
        }
        async $startProgress(handle, options, extensionId) {
            const task = this._createTask(handle);
            if (options.location === progress_js_1.ProgressLocation.Notification && extensionId) {
                const sourceIsUrgent = MainThreadProgress.URGENT_PROGRESS_SOURCES.includes(extensionId);
                const notificationOptions = {
                    ...options,
                    priority: sourceIsUrgent ? notification_js_1.NotificationPriority.URGENT : notification_js_1.NotificationPriority.DEFAULT,
                    location: progress_js_1.ProgressLocation.Notification,
                    secondaryActions: [(0, actions_js_1.toAction)({
                            id: extensionId,
                            label: (0, nls_js_1.localize)('manageExtension', "Manage Extension"),
                            run: () => this._commandService.executeCommand('_extensions.manage', extensionId)
                        })]
                };
                options = notificationOptions;
            }
            try {
                this._progressService.withProgress(options, task, () => this._proxy.$acceptProgressCanceled(handle));
            }
            catch (err) {
                // the withProgress-method will throw synchronously when invoked with bad options
                // which is then an enternal/extension error
                (0, errors_js_1.onUnexpectedExternalError)(err);
            }
        }
        $progressReport(handle, message) {
            const entry = this._progress.get(handle);
            entry?.progress.report(message);
        }
        $progressEnd(handle) {
            const entry = this._progress.get(handle);
            if (entry) {
                entry.resolve();
                this._progress.delete(handle);
            }
        }
        _createTask(handle) {
            return (progress) => {
                return new Promise(resolve => {
                    this._progress.set(handle, { resolve, progress });
                });
            };
        }
    };
    __setFunctionName(_classThis, "MainThreadProgress");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadProgress = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
    })();
    _classThis.URGENT_PROGRESS_SOURCES = [
        'vscode.github-authentication',
        'vscode.microsoft-authentication'
    ];
    (() => {
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadProgress = _classThis;
})();
exports.MainThreadProgress = MainThreadProgress;
