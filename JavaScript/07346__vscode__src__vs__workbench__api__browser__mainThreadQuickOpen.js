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
exports.MainThreadQuickOpen = void 0;
const lazy_js_1 = require("../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const resources_js_1 = require("../../../base/common/resources.js");
const themables_js_1 = require("../../../base/common/themables.js");
const uri_js_1 = require("../../../base/common/uri.js");
const getIconClasses_js_1 = require("../../../editor/common/services/getIconClasses.js");
const files_js_1 = require("../../../platform/files/common/files.js");
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
let MainThreadQuickOpen = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadQuickOpen)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var MainThreadQuickOpen = _classThis = class {
        constructor(extHostContext, quickInputService, labelService, customEditorLabelService, modelService, languageService) {
            this.labelService = labelService;
            this.customEditorLabelService = customEditorLabelService;
            this.modelService = modelService;
            this.languageService = languageService;
            this._items = {};
            // ---- QuickInput
            this.sessions = new Map();
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostQuickOpen);
            this._quickInputService = quickInputService;
        }
        dispose() {
            for (const [_id, session] of this.sessions) {
                session.store.dispose();
            }
        }
        $show(instance, options, token) {
            const contents = new Promise((resolve, reject) => {
                this._items[instance] = { resolve, reject };
            });
            options = {
                ...options,
                onDidFocus: el => {
                    if (el) {
                        this._proxy.$onItemSelected(el.handle);
                    }
                }
            };
            if (options.canPickMany) {
                return this._quickInputService.pick(contents, options, token).then(items => {
                    if (items) {
                        return items.map(item => item.handle);
                    }
                    return undefined;
                });
            }
            else {
                return this._quickInputService.pick(contents, options, token).then(item => {
                    if (item) {
                        return item.handle;
                    }
                    return undefined;
                });
            }
        }
        $setItems(instance, items) {
            if (this._items[instance]) {
                items.forEach(item => this.expandItemProps(item));
                this._items[instance].resolve(items);
                delete this._items[instance];
            }
            return Promise.resolve();
        }
        $setError(instance, error) {
            if (this._items[instance]) {
                this._items[instance].reject(error);
                delete this._items[instance];
            }
            return Promise.resolve();
        }
        // ---- input
        $input(options, validateInput, token) {
            const inputOptions = Object.create(null);
            if (options) {
                inputOptions.title = options.title;
                inputOptions.password = options.password;
                inputOptions.placeHolder = options.placeHolder;
                inputOptions.valueSelection = options.valueSelection;
                inputOptions.prompt = options.prompt;
                inputOptions.value = options.value;
                inputOptions.ignoreFocusLost = options.ignoreFocusOut;
            }
            if (validateInput) {
                inputOptions.validateInput = (value) => {
                    return this._proxy.$validateInput(value);
                };
            }
            return this._quickInputService.input(inputOptions, token);
        }
        $createOrUpdate(params) {
            const sessionId = params.id;
            let session = this.sessions.get(sessionId);
            if (!session) {
                const store = new lifecycle_js_1.DisposableStore();
                const input = params.type === 'quickPick' ? this._quickInputService.createQuickPick() : this._quickInputService.createInputBox();
                store.add(input);
                store.add(input.onDidAccept(() => {
                    this._proxy.$onDidAccept(sessionId);
                }));
                store.add(input.onDidTriggerButton(button => {
                    this._proxy.$onDidTriggerButton(sessionId, button.handle, button.toggle?.checked);
                }));
                store.add(input.onDidChangeValue(value => {
                    this._proxy.$onDidChangeValue(sessionId, value);
                }));
                store.add(input.onDidHide(() => {
                    this._proxy.$onDidHide(sessionId);
                }));
                if (params.type === 'quickPick') {
                    // Add extra events specific for quick pick
                    const quickPick = input;
                    store.add(quickPick.onDidChangeActive(items => {
                        this._proxy.$onDidChangeActive(sessionId, items.map(item => item.handle));
                    }));
                    store.add(quickPick.onDidChangeSelection(items => {
                        this._proxy.$onDidChangeSelection(sessionId, items.map(item => item.handle));
                    }));
                    store.add(quickPick.onDidTriggerItemButton((e) => {
                        this._proxy.$onDidTriggerItemButton(sessionId, e.item.handle, e.button.handle);
                    }));
                }
                session = {
                    input,
                    handlesToItems: new Map(),
                    store
                };
                this.sessions.set(sessionId, session);
            }
            const { input, handlesToItems } = session;
            const quickPick = input;
            for (const param in params) {
                switch (param) {
                    case 'id':
                    case 'type':
                        continue;
                    case 'visible':
                        if (params.visible) {
                            input.show();
                        }
                        else {
                            input.hide();
                        }
                        break;
                    case 'items': {
                        handlesToItems.clear();
                        params.items?.forEach((item) => {
                            this.expandItemProps(item);
                            if (item.type !== 'separator') {
                                item.buttons?.forEach(button => this.expandIconPath(button));
                                handlesToItems.set(item.handle, item);
                            }
                        });
                        quickPick.items = params.items;
                        break;
                    }
                    case 'activeItems':
                        quickPick.activeItems = params.activeItems
                            ?.map((handle) => handlesToItems.get(handle))
                            .filter(Boolean);
                        break;
                    case 'selectedItems':
                        quickPick.selectedItems = params.selectedItems
                            ?.map((handle) => handlesToItems.get(handle))
                            .filter(Boolean);
                        break;
                    case 'buttons': {
                        const buttons = [];
                        for (const button of params.buttons) {
                            if (button.handle === -1) {
                                buttons.push(this._quickInputService.backButton);
                            }
                            else {
                                this.expandIconPath(button);
                                buttons.push(button);
                            }
                        }
                        input.buttons = buttons;
                        break;
                    }
                    default:
                        // eslint-disable-next-line local/code-no-any-casts, @typescript-eslint/no-explicit-any
                        input[param] = params[param];
                        break;
                }
            }
            return Promise.resolve(undefined);
        }
        $dispose(sessionId) {
            const session = this.sessions.get(sessionId);
            if (session) {
                session.store.dispose();
                this.sessions.delete(sessionId);
            }
            return Promise.resolve(undefined);
        }
        /**
        * Derives icon, label and description for Quick Pick items that represent a resource URI.
        */
        expandItemProps(item) {
            if (item.type === 'separator') {
                return;
            }
            if (!item.resourceUri) {
                this.expandIconPath(item);
                return;
            }
            // Derive missing label and description from resourceUri.
            const resourceUri = uri_js_1.URI.from(item.resourceUri);
            item.label ?? (item.label = this.customEditorLabelService.getName(resourceUri) || '');
            if (item.label) {
                item.description ?? (item.description = this.labelService.getUriLabel(resourceUri, { relative: true }));
            }
            else {
                item.label = (0, resources_js_1.basenameOrAuthority)(resourceUri);
                item.description ?? (item.description = this.labelService.getUriLabel((0, resources_js_1.dirname)(resourceUri), { relative: true }));
            }
            // Derive icon props from resourceUri if icon is set to ThemeIcon.File or ThemeIcon.Folder.
            const icon = item.iconPathDto;
            if (themables_js_1.ThemeIcon.isThemeIcon(icon) && (themables_js_1.ThemeIcon.isFile(icon) || themables_js_1.ThemeIcon.isFolder(icon))) {
                const fileKind = themables_js_1.ThemeIcon.isFolder(icon) || (0, resources_js_1.hasTrailingPathSeparator)(resourceUri) ? files_js_1.FileKind.FOLDER : files_js_1.FileKind.FILE;
                const iconClasses = new lazy_js_1.Lazy(() => (0, getIconClasses_js_1.getIconClasses)(this.modelService, this.languageService, resourceUri, fileKind));
                Object.defineProperty(item, 'iconClasses', { get: () => iconClasses.value });
            }
            else {
                this.expandIconPath(item);
            }
        }
        /**
        * Converts IconPath DTO into iconPath/iconClass properties.
        */
        expandIconPath(target) {
            const icon = target.iconPathDto;
            if (!icon) {
                return;
            }
            else if (themables_js_1.ThemeIcon.isThemeIcon(icon)) {
                // TODO: Since IQuickPickItem and IQuickInputButton do not support ThemeIcon directly, the color ID is lost here.
                // We should consider changing changing iconPath/iconClass to IconPath in both interfaces.
                // Request for color support: https://github.com/microsoft/vscode/issues/185356..
                target.iconClass = themables_js_1.ThemeIcon.asClassName(icon);
            }
            else if ((0, uri_js_1.isUriComponents)(icon)) {
                const uri = uri_js_1.URI.from(icon);
                target.iconPath = { dark: uri, light: uri };
            }
            else {
                const { dark, light } = icon;
                target.iconPath = { dark: uri_js_1.URI.from(dark), light: uri_js_1.URI.from(light) };
            }
        }
    };
    __setFunctionName(_classThis, "MainThreadQuickOpen");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadQuickOpen = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadQuickOpen = _classThis;
})();
exports.MainThreadQuickOpen = MainThreadQuickOpen;
