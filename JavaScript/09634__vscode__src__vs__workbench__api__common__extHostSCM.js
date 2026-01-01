"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var _ExtHostSCMInputBox_proxy, _ExtHostSCMInputBox_extHostDocuments;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtHostSCM = exports.ExtHostSCMInputBox = void 0;
/* eslint-disable local/code-no-native-private */
const uri_js_1 = require("../../../base/common/uri.js");
const event_js_1 = require("../../../base/common/event.js");
const decorators_js_1 = require("../../../base/common/decorators.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const async_js_1 = require("../../../base/common/async.js");
const extHost_protocol_js_1 = require("./extHost.protocol.js");
const arrays_js_1 = require("../../../base/common/arrays.js");
const comparers_js_1 = require("../../../base/common/comparers.js");
const extensions_js_1 = require("../../../platform/extensions/common/extensions.js");
const marshallingIds_js_1 = require("../../../base/common/marshallingIds.js");
const themables_js_1 = require("../../../base/common/themables.js");
const extHostTypeConverters_js_1 = require("./extHostTypeConverters.js");
const extensions_js_2 = require("../../services/extensions/common/extensions.js");
const network_js_1 = require("../../../base/common/network.js");
const platform_js_1 = require("../../../base/common/platform.js");
const equals_js_1 = require("../../../base/common/equals.js");
const iterator_js_1 = require("../../../base/common/iterator.js");
function isUri(thing) {
    return thing instanceof uri_js_1.URI;
}
function uriEquals(a, b) {
    if (a.scheme === network_js_1.Schemas.file && b.scheme === network_js_1.Schemas.file && platform_js_1.isLinux) {
        return a.toString() === b.toString();
    }
    return a.toString().toLowerCase() === b.toString().toLowerCase();
}
function getIconResource(decorations) {
    if (!decorations) {
        return undefined;
    }
    else if (typeof decorations.iconPath === 'string') {
        return uri_js_1.URI.file(decorations.iconPath);
    }
    else if (uri_js_1.URI.isUri(decorations.iconPath)) {
        return decorations.iconPath;
    }
    else if (themables_js_1.ThemeIcon.isThemeIcon(decorations.iconPath)) {
        return decorations.iconPath;
    }
    else {
        return undefined;
    }
}
function getHistoryItemIconDto(icon) {
    if (!icon) {
        return undefined;
    }
    else if (uri_js_1.URI.isUri(icon)) {
        return icon;
    }
    else if (themables_js_1.ThemeIcon.isThemeIcon(icon)) {
        return icon;
    }
    else {
        const iconDto = icon;
        return { light: iconDto.light, dark: iconDto.dark };
    }
}
function toSCMHistoryItemDto(historyItem) {
    const authorIcon = getHistoryItemIconDto(historyItem.authorIcon);
    const tooltip = Array.isArray(historyItem.tooltip)
        ? extHostTypeConverters_js_1.MarkdownString.fromMany(historyItem.tooltip)
        : historyItem.tooltip ? extHostTypeConverters_js_1.MarkdownString.from(historyItem.tooltip) : undefined;
    const references = historyItem.references?.map(r => ({
        ...r, icon: getHistoryItemIconDto(r.icon)
    }));
    return { ...historyItem, authorIcon, references, tooltip };
}
function toSCMHistoryItemRefDto(historyItemRef) {
    return historyItemRef ? { ...historyItemRef, icon: getHistoryItemIconDto(historyItemRef.icon) } : undefined;
}
function compareResourceThemableDecorations(a, b) {
    if (!a.iconPath && !b.iconPath) {
        return 0;
    }
    else if (!a.iconPath) {
        return -1;
    }
    else if (!b.iconPath) {
        return 1;
    }
    const aPath = typeof a.iconPath === 'string' ? a.iconPath : uri_js_1.URI.isUri(a.iconPath) ? a.iconPath.fsPath : a.iconPath.id;
    const bPath = typeof b.iconPath === 'string' ? b.iconPath : uri_js_1.URI.isUri(b.iconPath) ? b.iconPath.fsPath : b.iconPath.id;
    return (0, comparers_js_1.comparePaths)(aPath, bPath);
}
function compareResourceStatesDecorations(a, b) {
    let result = 0;
    if (a.strikeThrough !== b.strikeThrough) {
        return a.strikeThrough ? 1 : -1;
    }
    if (a.faded !== b.faded) {
        return a.faded ? 1 : -1;
    }
    if (a.tooltip !== b.tooltip) {
        return (a.tooltip || '').localeCompare(b.tooltip || '');
    }
    result = compareResourceThemableDecorations(a, b);
    if (result !== 0) {
        return result;
    }
    if (a.light && b.light) {
        result = compareResourceThemableDecorations(a.light, b.light);
    }
    else if (a.light) {
        return 1;
    }
    else if (b.light) {
        return -1;
    }
    if (result !== 0) {
        return result;
    }
    if (a.dark && b.dark) {
        result = compareResourceThemableDecorations(a.dark, b.dark);
    }
    else if (a.dark) {
        return 1;
    }
    else if (b.dark) {
        return -1;
    }
    return result;
}
function compareCommands(a, b) {
    if (a.command !== b.command) {
        return a.command < b.command ? -1 : 1;
    }
    if (a.title !== b.title) {
        return a.title < b.title ? -1 : 1;
    }
    if (a.tooltip !== b.tooltip) {
        if (a.tooltip !== undefined && b.tooltip !== undefined) {
            return a.tooltip < b.tooltip ? -1 : 1;
        }
        else if (a.tooltip !== undefined) {
            return 1;
        }
        else if (b.tooltip !== undefined) {
            return -1;
        }
    }
    if (a.arguments === b.arguments) {
        return 0;
    }
    else if (!a.arguments) {
        return -1;
    }
    else if (!b.arguments) {
        return 1;
    }
    else if (a.arguments.length !== b.arguments.length) {
        return a.arguments.length - b.arguments.length;
    }
    for (let i = 0; i < a.arguments.length; i++) {
        const aArg = a.arguments[i];
        const bArg = b.arguments[i];
        if (aArg === bArg) {
            continue;
        }
        if (isUri(aArg) && isUri(bArg) && uriEquals(aArg, bArg)) {
            continue;
        }
        return aArg < bArg ? -1 : 1;
    }
    return 0;
}
function compareResourceStates(a, b) {
    let result = (0, comparers_js_1.comparePaths)(a.resourceUri.fsPath, b.resourceUri.fsPath, true);
    if (result !== 0) {
        return result;
    }
    if (a.command && b.command) {
        result = compareCommands(a.command, b.command);
    }
    else if (a.command) {
        return 1;
    }
    else if (b.command) {
        return -1;
    }
    if (result !== 0) {
        return result;
    }
    if (a.decorations && b.decorations) {
        result = compareResourceStatesDecorations(a.decorations, b.decorations);
    }
    else if (a.decorations) {
        return 1;
    }
    else if (b.decorations) {
        return -1;
    }
    if (result !== 0) {
        return result;
    }
    if (a.multiFileDiffEditorModifiedUri && b.multiFileDiffEditorModifiedUri) {
        result = (0, comparers_js_1.comparePaths)(a.multiFileDiffEditorModifiedUri.fsPath, b.multiFileDiffEditorModifiedUri.fsPath, true);
    }
    else if (a.multiFileDiffEditorModifiedUri) {
        return 1;
    }
    else if (b.multiFileDiffEditorModifiedUri) {
        return -1;
    }
    if (result !== 0) {
        return result;
    }
    if (a.multiDiffEditorOriginalUri && b.multiDiffEditorOriginalUri) {
        result = (0, comparers_js_1.comparePaths)(a.multiDiffEditorOriginalUri.fsPath, b.multiDiffEditorOriginalUri.fsPath, true);
    }
    else if (a.multiDiffEditorOriginalUri) {
        return 1;
    }
    else if (b.multiDiffEditorOriginalUri) {
        return -1;
    }
    return result;
}
function compareArgs(a, b) {
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            return false;
        }
    }
    return true;
}
function commandEquals(a, b) {
    return a.command === b.command
        && a.title === b.title
        && a.tooltip === b.tooltip
        && (a.arguments && b.arguments ? compareArgs(a.arguments, b.arguments) : a.arguments === b.arguments);
}
function commandListEquals(a, b) {
    return (0, arrays_js_1.equals)(a, b, commandEquals);
}
class ExtHostSCMInputBox {
    get value() {
        return this._value;
    }
    set value(value) {
        value = value ?? '';
        __classPrivateFieldGet(this, _ExtHostSCMInputBox_proxy, "f").$setInputBoxValue(this._sourceControlHandle, value);
        this.updateValue(value);
    }
    get onDidChange() {
        return this._onDidChange.event;
    }
    get placeholder() {
        return this._placeholder;
    }
    set placeholder(placeholder) {
        __classPrivateFieldGet(this, _ExtHostSCMInputBox_proxy, "f").$setInputBoxPlaceholder(this._sourceControlHandle, placeholder);
        this._placeholder = placeholder;
    }
    get validateInput() {
        (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmValidation');
        return this._validateInput;
    }
    set validateInput(fn) {
        (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmValidation');
        if (fn && typeof fn !== 'function') {
            throw new Error(`[${this._extension.identifier.value}]: Invalid SCM input box validation function`);
        }
        this._validateInput = fn;
        __classPrivateFieldGet(this, _ExtHostSCMInputBox_proxy, "f").$setValidationProviderIsEnabled(this._sourceControlHandle, !!fn);
    }
    get enabled() {
        return this._enabled;
    }
    set enabled(enabled) {
        enabled = !!enabled;
        if (this._enabled === enabled) {
            return;
        }
        this._enabled = enabled;
        __classPrivateFieldGet(this, _ExtHostSCMInputBox_proxy, "f").$setInputBoxEnablement(this._sourceControlHandle, enabled);
    }
    get visible() {
        return this._visible;
    }
    set visible(visible) {
        visible = !!visible;
        if (this._visible === visible) {
            return;
        }
        this._visible = visible;
        __classPrivateFieldGet(this, _ExtHostSCMInputBox_proxy, "f").$setInputBoxVisibility(this._sourceControlHandle, visible);
    }
    get document() {
        (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmTextDocument');
        return __classPrivateFieldGet(this, _ExtHostSCMInputBox_extHostDocuments, "f").getDocument(this._documentUri);
    }
    constructor(_extension, _extHostDocuments, proxy, _sourceControlHandle, _documentUri) {
        this._extension = _extension;
        this._sourceControlHandle = _sourceControlHandle;
        this._documentUri = _documentUri;
        _ExtHostSCMInputBox_proxy.set(this, void 0);
        _ExtHostSCMInputBox_extHostDocuments.set(this, void 0);
        this._value = '';
        this._onDidChange = new event_js_1.Emitter();
        this._placeholder = '';
        this._enabled = true;
        this._visible = true;
        __classPrivateFieldSet(this, _ExtHostSCMInputBox_extHostDocuments, _extHostDocuments, "f");
        __classPrivateFieldSet(this, _ExtHostSCMInputBox_proxy, proxy, "f");
    }
    showValidationMessage(message, type) {
        (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmValidation');
        __classPrivateFieldGet(this, _ExtHostSCMInputBox_proxy, "f").$showValidationMessage(this._sourceControlHandle, message, extHostTypeConverters_js_1.SourceControlInputBoxValidationType.from(type));
    }
    $onInputBoxValueChange(value) {
        this.updateValue(value);
    }
    updateValue(value) {
        this._value = value;
        this._onDidChange.fire(value);
    }
}
exports.ExtHostSCMInputBox = ExtHostSCMInputBox;
_ExtHostSCMInputBox_proxy = new WeakMap(), _ExtHostSCMInputBox_extHostDocuments = new WeakMap();
class ExtHostSourceControlResourceGroup {
    get disposed() { return this._disposed; }
    get id() { return this._id; }
    get label() { return this._label; }
    set label(label) {
        this._label = label;
        this._proxy.$updateGroupLabel(this._sourceControlHandle, this.handle, label);
    }
    get contextValue() {
        return this._contextValue;
    }
    set contextValue(contextValue) {
        this._contextValue = contextValue;
        this._proxy.$updateGroup(this._sourceControlHandle, this.handle, this.features);
    }
    get hideWhenEmpty() { return this._hideWhenEmpty; }
    set hideWhenEmpty(hideWhenEmpty) {
        this._hideWhenEmpty = hideWhenEmpty;
        this._proxy.$updateGroup(this._sourceControlHandle, this.handle, this.features);
    }
    get features() {
        return {
            contextValue: this.contextValue,
            hideWhenEmpty: this.hideWhenEmpty
        };
    }
    get resourceStates() { return [...this._resourceStates]; }
    set resourceStates(resources) {
        this._resourceStates = [...resources];
        this._onDidUpdateResourceStates.fire();
    }
    constructor(_proxy, _commands, _sourceControlHandle, _id, _label, multiDiffEditorEnableViewChanges, _extension) {
        this._proxy = _proxy;
        this._commands = _commands;
        this._sourceControlHandle = _sourceControlHandle;
        this._id = _id;
        this._label = _label;
        this.multiDiffEditorEnableViewChanges = multiDiffEditorEnableViewChanges;
        this._extension = _extension;
        this._resourceHandlePool = 0;
        this._resourceStates = [];
        this._resourceStatesMap = new Map();
        this._resourceStatesCommandsMap = new Map();
        this._resourceStatesDisposablesMap = new Map();
        this._onDidUpdateResourceStates = new event_js_1.Emitter();
        this.onDidUpdateResourceStates = this._onDidUpdateResourceStates.event;
        this._disposed = false;
        this._onDidDispose = new event_js_1.Emitter();
        this.onDidDispose = this._onDidDispose.event;
        this._handlesSnapshot = [];
        this._resourceSnapshot = [];
        this._contextValue = undefined;
        this._hideWhenEmpty = undefined;
        this.handle = ExtHostSourceControlResourceGroup._handlePool++;
    }
    getResourceState(handle) {
        return this._resourceStatesMap.get(handle);
    }
    $executeResourceCommand(handle, preserveFocus) {
        const command = this._resourceStatesCommandsMap.get(handle);
        if (!command) {
            return Promise.resolve(undefined);
        }
        return (0, async_js_1.asPromise)(() => this._commands.executeCommand(command.command, ...(command.arguments || []), preserveFocus));
    }
    _takeResourceStateSnapshot() {
        const snapshot = [...this._resourceStates].sort(compareResourceStates);
        const diffs = (0, arrays_js_1.sortedDiff)(this._resourceSnapshot, snapshot, compareResourceStates);
        const splices = diffs.map(diff => {
            const toInsert = diff.toInsert.map(r => {
                const handle = this._resourceHandlePool++;
                this._resourceStatesMap.set(handle, r);
                const sourceUri = r.resourceUri;
                let command;
                if (r.command) {
                    if (r.command.command === 'vscode.open' || r.command.command === 'vscode.diff' || r.command.command === 'vscode.changes') {
                        const disposables = new lifecycle_js_1.DisposableStore();
                        command = this._commands.converter.toInternal(r.command, disposables);
                        this._resourceStatesDisposablesMap.set(handle, disposables);
                    }
                    else {
                        this._resourceStatesCommandsMap.set(handle, r.command);
                    }
                }
                const hasScmMultiDiffEditorProposalEnabled = (0, extensions_js_2.isProposedApiEnabled)(this._extension, 'scmMultiDiffEditor');
                const multiFileDiffEditorOriginalUri = hasScmMultiDiffEditorProposalEnabled ? r.multiDiffEditorOriginalUri : undefined;
                const multiFileDiffEditorModifiedUri = hasScmMultiDiffEditorProposalEnabled ? r.multiFileDiffEditorModifiedUri : undefined;
                const icon = getIconResource(r.decorations);
                const lightIcon = r.decorations && getIconResource(r.decorations.light) || icon;
                const darkIcon = r.decorations && getIconResource(r.decorations.dark) || icon;
                const icons = [lightIcon, darkIcon];
                const tooltip = (r.decorations && r.decorations.tooltip) || '';
                const strikeThrough = r.decorations && !!r.decorations.strikeThrough;
                const faded = r.decorations && !!r.decorations.faded;
                const contextValue = r.contextValue || '';
                const rawResource = [handle, sourceUri, icons, tooltip, strikeThrough, faded, contextValue, command, multiFileDiffEditorOriginalUri, multiFileDiffEditorModifiedUri];
                return { rawResource, handle };
            });
            return { start: diff.start, deleteCount: diff.deleteCount, toInsert };
        });
        const rawResourceSplices = splices
            .map(({ start, deleteCount, toInsert }) => [start, deleteCount, toInsert.map(i => i.rawResource)]);
        const reverseSplices = splices.reverse();
        for (const { start, deleteCount, toInsert } of reverseSplices) {
            const handles = toInsert.map(i => i.handle);
            const handlesToDelete = this._handlesSnapshot.splice(start, deleteCount, ...handles);
            for (const handle of handlesToDelete) {
                this._resourceStatesMap.delete(handle);
                this._resourceStatesCommandsMap.delete(handle);
                this._resourceStatesDisposablesMap.get(handle)?.dispose();
                this._resourceStatesDisposablesMap.delete(handle);
            }
        }
        this._resourceSnapshot = snapshot;
        return rawResourceSplices;
    }
    dispose() {
        this._disposed = true;
        this._onDidDispose.fire();
    }
}
ExtHostSourceControlResourceGroup._handlePool = 0;
let ExtHostSourceControl = (() => {
    var _a, _ExtHostSourceControl_proxy;
    let _instanceExtraInitializers = [];
    let _eventuallyAddResourceGroups_decorators;
    let _eventuallyUpdateResourceStates_decorators;
    return _a = class ExtHostSourceControl {
            get id() {
                return this._id;
            }
            get label() {
                return this._label;
            }
            get rootUri() {
                return this._rootUri;
            }
            get contextValue() {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmProviderOptions');
                return this._contextValue;
            }
            set contextValue(contextValue) {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmProviderOptions');
                if (this._contextValue === contextValue) {
                    return;
                }
                this._contextValue = contextValue;
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { contextValue });
            }
            get inputBox() { return this._inputBox; }
            get count() {
                return this._count;
            }
            set count(count) {
                if (this._count === count) {
                    return;
                }
                this._count = count;
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { count });
            }
            get quickDiffProvider() {
                return this._quickDiffProvider;
            }
            set quickDiffProvider(quickDiffProvider) {
                this._quickDiffProvider = quickDiffProvider;
                let quickDiffLabel = undefined;
                if ((0, extensions_js_2.isProposedApiEnabled)(this._extension, 'quickDiffProvider')) {
                    quickDiffLabel = quickDiffProvider?.label;
                }
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { hasQuickDiffProvider: !!quickDiffProvider, quickDiffLabel });
            }
            get secondaryQuickDiffProvider() {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'quickDiffProvider');
                return this._secondaryQuickDiffProvider;
            }
            set secondaryQuickDiffProvider(secondaryQuickDiffProvider) {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'quickDiffProvider');
                this._secondaryQuickDiffProvider = secondaryQuickDiffProvider;
                const secondaryQuickDiffLabel = secondaryQuickDiffProvider?.label;
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { hasSecondaryQuickDiffProvider: !!secondaryQuickDiffProvider, secondaryQuickDiffLabel });
            }
            get historyProvider() {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmHistoryProvider');
                return this._historyProvider;
            }
            set historyProvider(historyProvider) {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmHistoryProvider');
                this._historyProvider = historyProvider;
                this._historyProviderDisposable.value = new lifecycle_js_1.DisposableStore();
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { hasHistoryProvider: !!historyProvider });
                if (historyProvider) {
                    this._historyProviderDisposable.value.add(historyProvider.onDidChangeCurrentHistoryItemRefs(() => {
                        const historyItemRef = toSCMHistoryItemRefDto(historyProvider?.currentHistoryItemRef);
                        const historyItemRemoteRef = toSCMHistoryItemRefDto(historyProvider?.currentHistoryItemRemoteRef);
                        const historyItemBaseRef = toSCMHistoryItemRefDto(historyProvider?.currentHistoryItemBaseRef);
                        __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$onDidChangeHistoryProviderCurrentHistoryItemRefs(this.handle, historyItemRef, historyItemRemoteRef, historyItemBaseRef);
                    }));
                    this._historyProviderDisposable.value.add(historyProvider.onDidChangeHistoryItemRefs((e) => {
                        if (e.added.length === 0 && e.modified.length === 0 && e.removed.length === 0) {
                            return;
                        }
                        const added = e.added.map(ref => ({ ...ref, icon: getHistoryItemIconDto(ref.icon) }));
                        const modified = e.modified.map(ref => ({ ...ref, icon: getHistoryItemIconDto(ref.icon) }));
                        const removed = e.removed.map(ref => ({ ...ref, icon: getHistoryItemIconDto(ref.icon) }));
                        __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$onDidChangeHistoryProviderHistoryItemRefs(this.handle, { added, modified, removed, silent: e.silent });
                    }));
                }
            }
            get artifactProvider() {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmArtifactProvider');
                return this._artifactProvider;
            }
            set artifactProvider(artifactProvider) {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmArtifactProvider');
                this._artifactProvider = artifactProvider;
                this._artifactProviderDisposable.value = new lifecycle_js_1.DisposableStore();
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { hasArtifactProvider: !!artifactProvider });
                if (artifactProvider) {
                    this._artifactProviderDisposable.value.add(artifactProvider.onDidChangeArtifacts((groups) => {
                        if (groups.length !== 0) {
                            __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$onDidChangeArtifacts(this.handle, groups);
                        }
                    }));
                }
            }
            get commitTemplate() {
                return this._commitTemplate;
            }
            set commitTemplate(commitTemplate) {
                if (commitTemplate === this._commitTemplate) {
                    return;
                }
                this._commitTemplate = commitTemplate;
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { commitTemplate });
            }
            get acceptInputCommand() {
                return this._acceptInputCommand;
            }
            set acceptInputCommand(acceptInputCommand) {
                this._acceptInputDisposables.value = new lifecycle_js_1.DisposableStore();
                this._acceptInputCommand = acceptInputCommand;
                const internal = this._commands.converter.toInternal(acceptInputCommand, this._acceptInputDisposables.value);
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { acceptInputCommand: internal });
            }
            get actionButton() {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmActionButton');
                return this._actionButton;
            }
            set actionButton(actionButton) {
                (0, extensions_js_2.checkProposedApiEnabled)(this._extension, 'scmActionButton');
                // We have to do this check before converting the command to it's internal
                // representation since that would always create a command with a unique
                // identifier
                if ((0, equals_js_1.structuralEquals)(this._actionButton, actionButton)) {
                    return;
                }
                // In order to prevent disposing the action button command that are still rendered in the UI
                // until the next UI update, we ensure to dispose them after the update has been completed.
                const oldActionButtonDisposables = this._actionButtonDisposables;
                this._actionButtonDisposables = new lifecycle_js_1.DisposableStore();
                this._actionButton = actionButton;
                const actionButtonDto = actionButton !== undefined ?
                    {
                        command: {
                            ...this._commands.converter.toInternal(actionButton.command, this._actionButtonDisposables),
                            shortTitle: actionButton.command.shortTitle
                        },
                        secondaryCommands: actionButton.secondaryCommands?.map(commandGroup => {
                            return commandGroup.map(command => this._commands.converter.toInternal(command, this._actionButtonDisposables));
                        }),
                        enabled: actionButton.enabled
                    } : null;
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { actionButton: actionButtonDto })
                    .finally(() => oldActionButtonDisposables.dispose());
            }
            get statusBarCommands() {
                return this._statusBarCommands;
            }
            set statusBarCommands(statusBarCommands) {
                if (this._statusBarCommands && statusBarCommands && commandListEquals(this._statusBarCommands, statusBarCommands)) {
                    return;
                }
                // In order to prevent disposing status bar commands that are still rendered in the UI
                // until the next UI update, we ensure to dispose them after the update has been completed.
                const oldStatusBarDisposables = this._statusBarDisposables;
                this._statusBarDisposables = new lifecycle_js_1.DisposableStore();
                this._statusBarCommands = statusBarCommands;
                const internal = (statusBarCommands || []).map(c => this._commands.converter.toInternal(c, this._statusBarDisposables));
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$updateSourceControl(this.handle, { statusBarCommands: internal })
                    .finally(() => oldStatusBarDisposables.dispose());
            }
            get selected() {
                return this._selected;
            }
            constructor(_extension, _extHostDocuments, proxy, _commands, _id, _label, _rootUri, _iconPath, _isHidden, _parent) {
                this._extension = (__runInitializers(this, _instanceExtraInitializers), _extension);
                this._commands = _commands;
                this._id = _id;
                this._label = _label;
                this._rootUri = _rootUri;
                this._onDidDispose = new event_js_1.Emitter();
                this.onDidDispose = this._onDidDispose.event;
                _ExtHostSourceControl_proxy.set(this, void 0);
                this._groups = new Map();
                this._contextValue = undefined;
                this._count = undefined;
                this._quickDiffProvider = undefined;
                this._secondaryQuickDiffProvider = undefined;
                this._historyProviderDisposable = new lifecycle_js_1.MutableDisposable();
                this._artifactProviderDisposable = new lifecycle_js_1.MutableDisposable();
                this._commitTemplate = undefined;
                this._acceptInputDisposables = new lifecycle_js_1.MutableDisposable();
                this._acceptInputCommand = undefined;
                // We know what we're doing here:
                // eslint-disable-next-line local/code-no-potentially-unsafe-disposables
                this._actionButtonDisposables = new lifecycle_js_1.DisposableStore();
                // We know what we're doing here:
                // eslint-disable-next-line local/code-no-potentially-unsafe-disposables
                this._statusBarDisposables = new lifecycle_js_1.DisposableStore();
                this._statusBarCommands = undefined;
                this._selected = false;
                this._onDidChangeSelection = new event_js_1.Emitter();
                this.onDidChangeSelection = this._onDidChangeSelection.event;
                this._artifactCommandsDisposables = new lifecycle_js_1.DisposableMap();
                this.handle = _a._handlePool++;
                this.createdResourceGroups = new Map();
                this.updatedResourceGroups = new Set();
                __classPrivateFieldSet(this, _ExtHostSourceControl_proxy, proxy, "f");
                const inputBoxDocumentUri = uri_js_1.URI.from({
                    scheme: network_js_1.Schemas.vscodeSourceControl,
                    path: `${_id}/scm${this.handle}/input`,
                    query: _rootUri ? `rootUri=${encodeURIComponent(_rootUri.toString())}` : undefined
                });
                this._inputBox = new ExtHostSCMInputBox(_extension, _extHostDocuments, __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f"), this.handle, inputBoxDocumentUri);
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$registerSourceControl(this.handle, _parent?.handle, _id, _label, _rootUri, getHistoryItemIconDto(_iconPath), _isHidden, inputBoxDocumentUri);
                this.onDidDisposeParent = _parent ? _parent.onDidDispose : event_js_1.Event.None;
            }
            createResourceGroup(id, label, options) {
                const multiDiffEditorEnableViewChanges = (0, extensions_js_2.isProposedApiEnabled)(this._extension, 'scmMultiDiffEditor') && options?.multiDiffEditorEnableViewChanges === true;
                const group = new ExtHostSourceControlResourceGroup(__classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f"), this._commands, this.handle, id, label, multiDiffEditorEnableViewChanges, this._extension);
                const disposable = event_js_1.Event.once(group.onDidDispose)(() => this.createdResourceGroups.delete(group));
                this.createdResourceGroups.set(group, disposable);
                this.eventuallyAddResourceGroups();
                return group;
            }
            eventuallyAddResourceGroups() {
                const groups = [];
                const splices = [];
                for (const [group, disposable] of this.createdResourceGroups) {
                    disposable.dispose();
                    const updateListener = group.onDidUpdateResourceStates(() => {
                        this.updatedResourceGroups.add(group);
                        this.eventuallyUpdateResourceStates();
                    });
                    event_js_1.Event.once(group.onDidDispose)(() => {
                        this.updatedResourceGroups.delete(group);
                        updateListener.dispose();
                        this._groups.delete(group.handle);
                        __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$unregisterGroup(this.handle, group.handle);
                    });
                    groups.push([group.handle, group.id, group.label, group.features, group.multiDiffEditorEnableViewChanges]);
                    const snapshot = group._takeResourceStateSnapshot();
                    if (snapshot.length > 0) {
                        splices.push([group.handle, snapshot]);
                    }
                    this._groups.set(group.handle, group);
                }
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$registerGroups(this.handle, groups, splices);
                this.createdResourceGroups.clear();
            }
            eventuallyUpdateResourceStates() {
                const splices = [];
                this.updatedResourceGroups.forEach(group => {
                    const snapshot = group._takeResourceStateSnapshot();
                    if (snapshot.length === 0) {
                        return;
                    }
                    splices.push([group.handle, snapshot]);
                });
                if (splices.length > 0) {
                    __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$spliceResourceStates(this.handle, splices);
                }
                this.updatedResourceGroups.clear();
            }
            getResourceGroup(handle) {
                return this._groups.get(handle);
            }
            setSelectionState(selected) {
                this._selected = selected;
                this._onDidChangeSelection.fire(selected);
            }
            async provideArtifacts(group, token) {
                const commandsDisposables = new lifecycle_js_1.DisposableStore();
                const artifacts = await this.artifactProvider?.provideArtifacts(group, token);
                const artifactsDto = artifacts?.map(artifact => ({
                    ...artifact,
                    icon: getHistoryItemIconDto(artifact.icon),
                    command: artifact.command ? this._commands.converter.toInternal(artifact.command, commandsDisposables) : undefined
                }));
                this._artifactCommandsDisposables.get(group)?.dispose();
                this._artifactCommandsDisposables.set(group, commandsDisposables);
                return artifactsDto;
            }
            dispose() {
                this._acceptInputDisposables.dispose();
                this._actionButtonDisposables.dispose();
                this._statusBarDisposables.dispose();
                this._historyProviderDisposable.dispose();
                this._artifactProviderDisposable.dispose();
                this._artifactCommandsDisposables.dispose();
                this._groups.forEach(group => group.dispose());
                __classPrivateFieldGet(this, _ExtHostSourceControl_proxy, "f").$unregisterSourceControl(this.handle);
                this._onDidDispose.fire();
                this._onDidDispose.dispose();
            }
        },
        _ExtHostSourceControl_proxy = new WeakMap(),
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _eventuallyAddResourceGroups_decorators = [(0, decorators_js_1.debounce)(100)];
            _eventuallyUpdateResourceStates_decorators = [(0, decorators_js_1.debounce)(100)];
            __esDecorate(_a, null, _eventuallyAddResourceGroups_decorators, { kind: "method", name: "eventuallyAddResourceGroups", static: false, private: false, access: { has: obj => "eventuallyAddResourceGroups" in obj, get: obj => obj.eventuallyAddResourceGroups }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _eventuallyUpdateResourceStates_decorators, { kind: "method", name: "eventuallyUpdateResourceStates", static: false, private: false, access: { has: obj => "eventuallyUpdateResourceStates" in obj, get: obj => obj.eventuallyUpdateResourceStates }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a._handlePool = 0,
        _a;
})();
class ExtHostSCM {
    get onDidChangeActiveProvider() { return this._onDidChangeActiveProvider.event; }
    constructor(mainContext, _commands, _extHostDocuments, logService) {
        this._commands = _commands;
        this._extHostDocuments = _extHostDocuments;
        this.logService = logService;
        this._sourceControls = new Map();
        this._sourceControlsByExtension = new extensions_js_1.ExtensionIdentifierMap();
        this._onDidChangeActiveProvider = new event_js_1.Emitter();
        this._proxy = mainContext.getProxy(extHost_protocol_js_1.MainContext.MainThreadSCM);
        this._telemetry = mainContext.getProxy(extHost_protocol_js_1.MainContext.MainThreadTelemetry);
        _commands.registerArgumentProcessor({
            processArgument: arg => {
                if (arg && arg.$mid === marshallingIds_js_1.MarshalledId.ScmResource) {
                    const sourceControl = this._sourceControls.get(arg.sourceControlHandle);
                    if (!sourceControl) {
                        return arg;
                    }
                    const group = sourceControl.getResourceGroup(arg.groupHandle);
                    if (!group) {
                        return arg;
                    }
                    return group.getResourceState(arg.handle);
                }
                else if (arg && arg.$mid === marshallingIds_js_1.MarshalledId.ScmResourceGroup) {
                    const sourceControl = this._sourceControls.get(arg.sourceControlHandle);
                    if (!sourceControl) {
                        return arg;
                    }
                    return sourceControl.getResourceGroup(arg.groupHandle);
                }
                else if (arg && arg.$mid === marshallingIds_js_1.MarshalledId.ScmProvider) {
                    const sourceControl = this._sourceControls.get(arg.handle);
                    if (!sourceControl) {
                        return arg;
                    }
                    return sourceControl;
                }
                return arg;
            }
        });
    }
    createSourceControl(extension, id, label, rootUri, iconPath, isHidden, parent) {
        this.logService.trace('ExtHostSCM#createSourceControl', extension.identifier.value, id, label, rootUri);
        this._telemetry.$publicLog2('api/scm/createSourceControl', {
            extensionId: extension.identifier.value,
        });
        const parentSourceControl = parent ? iterator_js_1.Iterable.find(this._sourceControls.values(), s => s === parent) : undefined;
        const sourceControl = new ExtHostSourceControl(extension, this._extHostDocuments, this._proxy, this._commands, id, label, rootUri, iconPath, isHidden, parentSourceControl);
        this._sourceControls.set(sourceControl.handle, sourceControl);
        const sourceControls = this._sourceControlsByExtension.get(extension.identifier) || [];
        sourceControls.push(sourceControl);
        this._sourceControlsByExtension.set(extension.identifier, sourceControls);
        return sourceControl;
    }
    // Deprecated
    getLastInputBox(extension) {
        this.logService.trace('ExtHostSCM#getLastInputBox', extension.identifier.value);
        const sourceControls = this._sourceControlsByExtension.get(extension.identifier);
        const sourceControl = sourceControls && sourceControls[sourceControls.length - 1];
        return sourceControl && sourceControl.inputBox;
    }
    $provideOriginalResource(sourceControlHandle, uriComponents, token) {
        const uri = uri_js_1.URI.revive(uriComponents);
        this.logService.trace('ExtHostSCM#$provideOriginalResource', sourceControlHandle, uri.toString());
        const sourceControl = this._sourceControls.get(sourceControlHandle);
        if (!sourceControl || !sourceControl.quickDiffProvider || !sourceControl.quickDiffProvider.provideOriginalResource) {
            return Promise.resolve(null);
        }
        return (0, async_js_1.asPromise)(() => sourceControl.quickDiffProvider.provideOriginalResource(uri, token))
            .then(r => r || null);
    }
    $provideSecondaryOriginalResource(sourceControlHandle, uriComponents, token) {
        const uri = uri_js_1.URI.revive(uriComponents);
        this.logService.trace('ExtHostSCM#$provideSecondaryOriginalResource', sourceControlHandle, uri.toString());
        const sourceControl = this._sourceControls.get(sourceControlHandle);
        if (!sourceControl || !sourceControl.secondaryQuickDiffProvider || !sourceControl.secondaryQuickDiffProvider.provideOriginalResource) {
            return Promise.resolve(null);
        }
        return (0, async_js_1.asPromise)(() => sourceControl.secondaryQuickDiffProvider.provideOriginalResource(uri, token))
            .then(r => r || null);
    }
    $onInputBoxValueChange(sourceControlHandle, value) {
        this.logService.trace('ExtHostSCM#$onInputBoxValueChange', sourceControlHandle);
        const sourceControl = this._sourceControls.get(sourceControlHandle);
        if (!sourceControl) {
            return Promise.resolve(undefined);
        }
        sourceControl.inputBox.$onInputBoxValueChange(value);
        return Promise.resolve(undefined);
    }
    $executeResourceCommand(sourceControlHandle, groupHandle, handle, preserveFocus) {
        this.logService.trace('ExtHostSCM#$executeResourceCommand', sourceControlHandle, groupHandle, handle);
        const sourceControl = this._sourceControls.get(sourceControlHandle);
        if (!sourceControl) {
            return Promise.resolve(undefined);
        }
        const group = sourceControl.getResourceGroup(groupHandle);
        if (!group) {
            return Promise.resolve(undefined);
        }
        return group.$executeResourceCommand(handle, preserveFocus);
    }
    $validateInput(sourceControlHandle, value, cursorPosition) {
        this.logService.trace('ExtHostSCM#$validateInput', sourceControlHandle);
        const sourceControl = this._sourceControls.get(sourceControlHandle);
        if (!sourceControl) {
            return Promise.resolve(undefined);
        }
        if (!sourceControl.inputBox.validateInput) {
            return Promise.resolve(undefined);
        }
        return (0, async_js_1.asPromise)(() => sourceControl.inputBox.validateInput(value, cursorPosition)).then(result => {
            if (!result) {
                return Promise.resolve(undefined);
            }
            const message = extHostTypeConverters_js_1.MarkdownString.fromStrict(result.message);
            if (!message) {
                return Promise.resolve(undefined);
            }
            return Promise.resolve([message, result.type]);
        });
    }
    $setSelectedSourceControl(selectedSourceControlHandle) {
        this.logService.trace('ExtHostSCM#$setSelectedSourceControl', selectedSourceControlHandle);
        if (this._selectedSourceControlHandle === selectedSourceControlHandle) {
            return Promise.resolve(undefined);
        }
        if (selectedSourceControlHandle !== undefined) {
            this._sourceControls.get(selectedSourceControlHandle)?.setSelectionState(true);
        }
        if (this._selectedSourceControlHandle !== undefined) {
            this._sourceControls.get(this._selectedSourceControlHandle)?.setSelectionState(false);
        }
        this._selectedSourceControlHandle = selectedSourceControlHandle;
        return Promise.resolve(undefined);
    }
    async $resolveHistoryItem(sourceControlHandle, historyItemId, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const historyItem = await historyProvider?.resolveHistoryItem(historyItemId, token);
            return historyItem ? toSCMHistoryItemDto(historyItem) : undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$resolveHistoryItem', err);
            return undefined;
        }
    }
    async $resolveHistoryItemChatContext(sourceControlHandle, historyItemId, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const chatContext = await historyProvider?.resolveHistoryItemChatContext(historyItemId, token);
            return chatContext ?? undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$resolveHistoryItemChatContext', err);
            return undefined;
        }
    }
    async $resolveHistoryItemChangeRangeChatContext(sourceControlHandle, historyItemId, historyItemParentId, path, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const chatContext = await historyProvider?.resolveHistoryItemChangeRangeChatContext?.(historyItemId, historyItemParentId, path, token);
            return chatContext ?? undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$resolveHistoryItemChangeRangeChatContext', err);
            return undefined;
        }
    }
    async $resolveHistoryItemRefsCommonAncestor(sourceControlHandle, historyItemRefs, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const ancestor = await historyProvider?.resolveHistoryItemRefsCommonAncestor(historyItemRefs, token);
            return ancestor ?? undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$resolveHistoryItemRefsCommonAncestor', err);
            return undefined;
        }
    }
    async $provideHistoryItemRefs(sourceControlHandle, historyItemRefs, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const refs = await historyProvider?.provideHistoryItemRefs(historyItemRefs, token);
            return refs?.map(ref => ({ ...ref, icon: getHistoryItemIconDto(ref.icon) })) ?? undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$provideHistoryItemRefs', err);
            return undefined;
        }
    }
    async $provideHistoryItems(sourceControlHandle, options, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const historyItems = await historyProvider?.provideHistoryItems(options, token);
            return historyItems?.map(item => toSCMHistoryItemDto(item)) ?? undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$provideHistoryItems', err);
            return undefined;
        }
    }
    async $provideHistoryItemChanges(sourceControlHandle, historyItemId, historyItemParentId, token) {
        try {
            const historyProvider = this._sourceControls.get(sourceControlHandle)?.historyProvider;
            const changes = await historyProvider?.provideHistoryItemChanges(historyItemId, historyItemParentId, token);
            return changes ?? undefined;
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$provideHistoryItemChanges', err);
            return undefined;
        }
    }
    async $provideArtifactGroups(sourceControlHandle, token) {
        try {
            const artifactProvider = this._sourceControls.get(sourceControlHandle)?.artifactProvider;
            const groups = await artifactProvider?.provideArtifactGroups(token);
            return groups?.map(group => ({
                ...group,
                icon: getHistoryItemIconDto(group.icon)
            }));
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$provideArtifactGroups', err);
            return undefined;
        }
    }
    async $provideArtifacts(sourceControlHandle, group, token) {
        try {
            const sourceControl = this._sourceControls.get(sourceControlHandle);
            return sourceControl?.provideArtifacts(group, token);
        }
        catch (err) {
            this.logService.error('ExtHostSCM#$provideArtifacts', err);
            return undefined;
        }
    }
}
exports.ExtHostSCM = ExtHostSCM;
