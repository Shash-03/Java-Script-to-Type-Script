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
exports.MainThreadTerminalShellIntegration = void 0;
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const capabilities_js_1 = require("../../../platform/terminal/common/capabilities/capabilities.js");
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const extHostTypes_js_1 = require("../common/extHostTypes.js");
let MainThreadTerminalShellIntegration = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadTerminalShellIntegration)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = lifecycle_js_1.Disposable;
    var MainThreadTerminalShellIntegration = _classThis = class extends _classSuper {
        constructor(extHostContext, _terminalService, workbenchEnvironmentService, _extensionService) {
            super();
            this._terminalService = _terminalService;
            this._extensionService = _extensionService;
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostTerminalShellIntegration);
            const instanceDataListeners = new Map();
            this._register((0, lifecycle_js_1.toDisposable)(() => {
                for (const listener of instanceDataListeners.values()) {
                    listener.dispose();
                }
            }));
            // onDidChangeTerminalShellIntegration initial state
            for (const terminal of this._terminalService.instances) {
                const cmdDetection = terminal.capabilities.get(capabilities_js_1.TerminalCapability.CommandDetection);
                if (cmdDetection) {
                    this._enableShellIntegration(terminal);
                }
            }
            // onDidChangeTerminalShellIntegration via command detection
            const onDidAddCommandDetection = this._store.add(this._terminalService.createOnInstanceEvent(instance => {
                return event_js_1.Event.map(instance.capabilities.onDidAddCommandDetectionCapability, () => instance);
            })).event;
            this._store.add(onDidAddCommandDetection(e => this._enableShellIntegration(e)));
            // onDidChangeTerminalShellIntegration via cwd
            const cwdChangeEvent = this._store.add(this._terminalService.createOnInstanceCapabilityEvent(capabilities_js_1.TerminalCapability.CwdDetection, e => e.onDidChangeCwd));
            this._store.add(cwdChangeEvent.event(e => {
                this._proxy.$cwdChange(e.instance.instanceId, e.data);
            }));
            // onDidChangeTerminalShellIntegration via env
            const envChangeEvent = this._store.add(this._terminalService.createOnInstanceCapabilityEvent(capabilities_js_1.TerminalCapability.ShellEnvDetection, e => e.onDidChangeEnv));
            this._store.add(envChangeEvent.event(e => {
                if (e.data.value && typeof e.data.value === 'object') {
                    const envValue = e.data.value;
                    // Extract keys and values
                    const keysArr = Object.keys(envValue);
                    const valuesArr = Object.values(envValue);
                    this._proxy.$shellEnvChange(e.instance.instanceId, keysArr, valuesArr, e.data.isTrusted);
                }
            }));
            // onDidStartTerminalShellExecution
            const commandDetectionStartEvent = this._store.add(this._terminalService.createOnInstanceCapabilityEvent(capabilities_js_1.TerminalCapability.CommandDetection, e => e.onCommandExecuted));
            let currentCommand;
            this._store.add(commandDetectionStartEvent.event(e => {
                // Prevent duplicate events from being sent in case command detection double fires the
                // event
                if (e.data === currentCommand) {
                    return;
                }
                // String paths are not exposed in the extension API
                currentCommand = e.data;
                const instanceId = e.instance.instanceId;
                this._proxy.$shellExecutionStart(instanceId, instanceSupportsExecuteCommandApi(e.instance), e.data.command, convertToExtHostCommandLineConfidence(e.data), e.data.isTrusted, e.data.cwd);
                // TerminalShellExecution.createDataStream
                // Debounce events to reduce the message count - when this listener is disposed the events will be flushed
                instanceDataListeners.get(instanceId)?.dispose();
                instanceDataListeners.set(instanceId, event_js_1.Event.accumulate(e.instance.onData, 50, true, this._store)(events => {
                    this._proxy.$shellExecutionData(instanceId, events.join(''));
                }));
            }));
            // onDidEndTerminalShellExecution
            const commandDetectionEndEvent = this._store.add(this._terminalService.createOnInstanceCapabilityEvent(capabilities_js_1.TerminalCapability.CommandDetection, e => e.onCommandFinished));
            this._store.add(commandDetectionEndEvent.event(e => {
                currentCommand = undefined;
                const instanceId = e.instance.instanceId;
                instanceDataListeners.get(instanceId)?.dispose();
                // Shell integration C (executed) and D (command finished) sequences should always be in
                // their own events, so send this immediately. This means that the D sequence will not
                // be included as it's currently being parsed when the command finished event fires.
                this._proxy.$shellExecutionEnd(instanceId, e.data.command, convertToExtHostCommandLineConfidence(e.data), e.data.isTrusted, e.data.exitCode);
            }));
            // Clean up after dispose
            this._store.add(this._terminalService.onDidDisposeInstance(e => this._proxy.$closeTerminal(e.instanceId)));
        }
        $executeCommand(terminalId, commandLine) {
            this._terminalService.getInstanceFromId(terminalId)?.runCommand(commandLine, true);
        }
        _enableShellIntegration(instance) {
            this._extensionService.activateByEvent('onTerminalShellIntegration:*');
            if (instance.shellType) {
                this._extensionService.activateByEvent(`onTerminalShellIntegration:${instance.shellType}`);
            }
            this._proxy.$shellIntegrationChange(instance.instanceId, instanceSupportsExecuteCommandApi(instance));
            const cwdDetection = instance.capabilities.get(capabilities_js_1.TerminalCapability.CwdDetection);
            if (cwdDetection) {
                this._proxy.$cwdChange(instance.instanceId, cwdDetection.getCwd());
            }
        }
    };
    __setFunctionName(_classThis, "MainThreadTerminalShellIntegration");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadTerminalShellIntegration = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadTerminalShellIntegration = _classThis;
})();
exports.MainThreadTerminalShellIntegration = MainThreadTerminalShellIntegration;
function convertToExtHostCommandLineConfidence(command) {
    switch (command.commandLineConfidence) {
        case 'high':
            return extHostTypes_js_1.TerminalShellExecutionCommandLineConfidence.High;
        case 'medium':
            return extHostTypes_js_1.TerminalShellExecutionCommandLineConfidence.Medium;
        case 'low':
        default:
            return extHostTypes_js_1.TerminalShellExecutionCommandLineConfidence.Low;
    }
}
function instanceSupportsExecuteCommandApi(instance) {
    return instance.shellLaunchConfig.type !== 'Task';
}
