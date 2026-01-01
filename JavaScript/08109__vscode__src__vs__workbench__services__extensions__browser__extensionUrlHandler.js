"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtensionUrlHandlerOverrideRegistry = exports.IExtensionUrlHandler = void 0;
const nls_js_1 = require("../../../../nls.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const extensions_js_1 = require("../common/extensions.js");
const extensions_js_2 = require("../../../../platform/extensions/common/extensions.js");
const extensions_js_3 = require("../../../../platform/instantiation/common/extensions.js");
const contributions_js_1 = require("../../../common/contributions.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const contextkeys_js_1 = require("../../../../platform/contextkey/common/contextkeys.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const window_js_1 = require("../../../../base/browser/window.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
const strings_js_1 = require("../../../../base/common/strings.js");
const FIVE_MINUTES = 5 * 60 * 1000;
const THIRTY_SECONDS = 30 * 1000;
const URL_TO_HANDLE = 'extensionUrlHandler.urlToHandle';
const USER_TRUSTED_EXTENSIONS_CONFIGURATION_KEY = 'extensions.confirmedUriHandlerExtensionIds';
const USER_TRUSTED_EXTENSIONS_STORAGE_KEY = 'extensionUrlHandler.confirmedExtensions';
function isExtensionId(value) {
    return /^[a-z0-9][a-z0-9\-]*\.[a-z0-9][a-z0-9\-]*$/i.test(value);
}
class UserTrustedExtensionIdStorage {
    get extensions() {
        const userTrustedExtensionIdsJson = this.storageService.get(USER_TRUSTED_EXTENSIONS_STORAGE_KEY, storage_js_1.StorageScope.PROFILE, '[]');
        try {
            return JSON.parse(userTrustedExtensionIdsJson);
        }
        catch {
            return [];
        }
    }
    constructor(storageService) {
        this.storageService = storageService;
    }
    has(id) {
        return this.extensions.indexOf(id) > -1;
    }
    add(id) {
        this.set([...this.extensions, id]);
    }
    set(ids) {
        this.storageService.store(USER_TRUSTED_EXTENSIONS_STORAGE_KEY, JSON.stringify(ids), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
    }
}
exports.IExtensionUrlHandler = (0, instantiation_js_1.createDecorator)('extensionUrlHandler');
class ExtensionUrlHandlerOverrideRegistry {
    static registerHandler(handler) {
        this.handlers.add(handler);
        return (0, lifecycle_js_1.toDisposable)(() => this.handlers.delete(handler));
    }
    static getHandler(uri) {
        for (const handler of this.handlers) {
            if (handler.canHandleURL(uri)) {
                return handler;
            }
        }
        return undefined;
    }
}
exports.ExtensionUrlHandlerOverrideRegistry = ExtensionUrlHandlerOverrideRegistry;
ExtensionUrlHandlerOverrideRegistry.handlers = new Set();
/**
 * This class handles URLs which are directed towards extensions.
 * If a URL is directed towards an inactive extension, it buffers it,
 * activates the extension and re-opens the URL once the extension registers
 * a URL handler. If the extension never registers a URL handler, the urls
 * will eventually be garbage collected.
 *
 * It also makes sure the user confirms opening URLs directed towards extensions.
 */
class ExtensionUrlHandler {
    constructor(urlService, extensionService, dialogService, commandService, hostService, storageService, configurationService, notificationService, productService) {
        this.extensionService = extensionService;
        this.dialogService = dialogService;
        this.commandService = commandService;
        this.hostService = hostService;
        this.storageService = storageService;
        this.configurationService = configurationService;
        this.notificationService = notificationService;
        this.productService = productService;
        this.extensionHandlers = new Map();
        this.uriBuffer = new Map();
        this.userTrustedExtensionsStorage = new UserTrustedExtensionIdStorage(storageService);
        const interval = (0, dom_js_1.disposableWindowInterval)(window_js_1.mainWindow, () => this.garbageCollect(), THIRTY_SECONDS);
        const urlToHandleValue = this.storageService.get(URL_TO_HANDLE, storage_js_1.StorageScope.WORKSPACE);
        if (urlToHandleValue) {
            this.storageService.remove(URL_TO_HANDLE, storage_js_1.StorageScope.WORKSPACE);
            this.handleURL(uri_js_1.URI.revive(JSON.parse(urlToHandleValue)), { trusted: true });
        }
        this.disposable = (0, lifecycle_js_1.combinedDisposable)(urlService.registerHandler(this), interval);
        const cache = ExtensionUrlBootstrapHandler.cache;
        setTimeout(() => cache.forEach(([uri, option]) => this.handleURL(uri, option)));
    }
    async handleURL(uri, options) {
        if (!isExtensionId(uri.authority)) {
            return false;
        }
        const overrideHandler = ExtensionUrlHandlerOverrideRegistry.getHandler(uri);
        if (overrideHandler) {
            const handled = await overrideHandler.handleURL(uri);
            if (handled) {
                return handled;
            }
        }
        const extensionId = uri.authority;
        const initialHandler = this.extensionHandlers.get(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
        let extensionDisplayName;
        if (!initialHandler) {
            // The extension is not yet activated, so let's check if it is installed and enabled
            const extension = await this.extensionService.getExtension(extensionId);
            if (!extension) {
                await this.handleUnhandledURL(uri, extensionId, options);
                return true;
            }
            else {
                extensionDisplayName = extension.displayName ?? '';
            }
        }
        else {
            extensionDisplayName = initialHandler.extensionDisplayName;
        }
        const trusted = options?.trusted
            || this.productService.trustedExtensionProtocolHandlers?.some(value => (0, strings_js_1.equalsIgnoreCase)(value, extensionId))
            || this.didUserTrustExtension(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
        if (!trusted) {
            const uriString = uri.toString(false);
            let uriLabel = uriString;
            if (uriLabel.length > 40) {
                uriLabel = `${uriLabel.substring(0, 30)}...${uriLabel.substring(uriLabel.length - 5)}`;
            }
            const result = await this.dialogService.confirm({
                message: (0, nls_js_1.localize)('confirmUrl', "Allow '{0}' extension to open this URI?", extensionDisplayName),
                checkbox: {
                    label: (0, nls_js_1.localize)('rememberConfirmUrl', "Do not ask me again for this extension"),
                },
                primaryButton: (0, nls_js_1.localize)({ key: 'open', comment: ['&& denotes a mnemonic'] }, "&&Open"),
                custom: {
                    markdownDetails: [{
                            markdown: new htmlContent_js_1.MarkdownString(`<div title="${uriString}" aria-label='${uriString}'>${uriLabel}</div>`, { supportHtml: true }),
                        }]
                }
            });
            if (!result.confirmed) {
                return true;
            }
            if (result.checkboxChecked) {
                this.userTrustedExtensionsStorage.add(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
            }
        }
        const handler = this.extensionHandlers.get(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
        if (handler) {
            if (!initialHandler) {
                // forward it directly
                return await this.handleURLByExtension(extensionId, handler, uri, options);
            }
            // let the ExtensionUrlHandler instance handle this
            return false;
        }
        // collect URI for eventual extension activation
        const timestamp = new Date().getTime();
        let uris = this.uriBuffer.get(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
        if (!uris) {
            uris = [];
            this.uriBuffer.set(extensions_js_2.ExtensionIdentifier.toKey(extensionId), uris);
        }
        uris.push({ timestamp, uri });
        // activate the extension using ActivationKind.Immediate because URI handling might be part
        // of resolving authorities (via authentication extensions)
        await this.extensionService.activateByEvent(`onUri:${extensions_js_2.ExtensionIdentifier.toKey(extensionId)}`, extensions_js_1.ActivationKind.Immediate);
        return true;
    }
    registerExtensionHandler(extensionId, handler) {
        this.extensionHandlers.set(extensions_js_2.ExtensionIdentifier.toKey(extensionId), handler);
        const uris = this.uriBuffer.get(extensions_js_2.ExtensionIdentifier.toKey(extensionId)) || [];
        for (const { uri } of uris) {
            this.handleURLByExtension(extensionId, handler, uri);
        }
        this.uriBuffer.delete(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
    }
    unregisterExtensionHandler(extensionId) {
        this.extensionHandlers.delete(extensions_js_2.ExtensionIdentifier.toKey(extensionId));
    }
    async handleURLByExtension(extensionId, handler, uri, options) {
        return await handler.handleURL(uri, options);
    }
    async handleUnhandledURL(uri, extensionId, options) {
        try {
            await this.commandService.executeCommand('workbench.extensions.installExtension', extensionId, {
                justification: {
                    reason: `${(0, nls_js_1.localize)('installDetail', "This extension wants to open a URI:")}\n${uri.toString()}`,
                    action: (0, nls_js_1.localize)('openUri', "Open URI")
                },
                enable: true,
                installPreReleaseVersion: this.productService.quality !== 'stable'
            });
        }
        catch (error) {
            if (!(0, errors_js_1.isCancellationError)(error)) {
                this.notificationService.error(error);
            }
            return;
        }
        const extension = await this.extensionService.getExtension(extensionId);
        if (extension) {
            await this.handleURL(uri, { ...options, trusted: true });
        }
        /* Extension cannot be added and require window reload */
        else {
            const result = await this.dialogService.confirm({
                message: (0, nls_js_1.localize)('reloadAndHandle', "Extension '{0}' is not loaded. Would you like to reload the window to load the extension and open the URL?", extensionId),
                primaryButton: (0, nls_js_1.localize)({ key: 'reloadAndOpen', comment: ['&& denotes a mnemonic'] }, "&&Reload Window and Open")
            });
            if (!result.confirmed) {
                return;
            }
            this.storageService.store(URL_TO_HANDLE, JSON.stringify(uri.toJSON()), storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
            await this.hostService.reload();
        }
    }
    // forget about all uris buffered more than 5 minutes ago
    garbageCollect() {
        const now = new Date().getTime();
        const uriBuffer = new Map();
        this.uriBuffer.forEach((uris, extensionId) => {
            uris = uris.filter(({ timestamp }) => now - timestamp < FIVE_MINUTES);
            if (uris.length > 0) {
                uriBuffer.set(extensionId, uris);
            }
        });
        this.uriBuffer = uriBuffer;
    }
    didUserTrustExtension(id) {
        if (this.userTrustedExtensionsStorage.has(id)) {
            return true;
        }
        return this.getConfirmedTrustedExtensionIdsFromConfiguration().indexOf(id) > -1;
    }
    getConfirmedTrustedExtensionIdsFromConfiguration() {
        const trustedExtensionIds = this.configurationService.getValue(USER_TRUSTED_EXTENSIONS_CONFIGURATION_KEY);
        if (!Array.isArray(trustedExtensionIds)) {
            return [];
        }
        return trustedExtensionIds;
    }
    dispose() {
        this.disposable.dispose();
        this.extensionHandlers.clear();
        this.uriBuffer.clear();
    }
}
(0, extensions_js_3.registerSingleton)(exports.IExtensionUrlHandler, ExtensionUrlHandler, extensions_js_3.InstantiationType.Eager);
/**
 * This class handles URLs before `ExtensionUrlHandler` is instantiated.
 * More info: https://github.com/microsoft/vscode/issues/73101
 */
class ExtensionUrlBootstrapHandler {
    static get cache() {
        ExtensionUrlBootstrapHandler.disposable.dispose();
        const result = ExtensionUrlBootstrapHandler._cache;
        ExtensionUrlBootstrapHandler._cache = [];
        return result;
    }
    constructor(urlService) {
        ExtensionUrlBootstrapHandler.disposable = urlService.registerHandler(this);
    }
    async handleURL(uri, options) {
        if (!isExtensionId(uri.authority)) {
            return false;
        }
        ExtensionUrlBootstrapHandler._cache.push([uri, options]);
        return true;
    }
}
ExtensionUrlBootstrapHandler.ID = 'workbench.contrib.extensionUrlBootstrapHandler';
ExtensionUrlBootstrapHandler._cache = [];
(0, contributions_js_1.registerWorkbenchContribution2)(ExtensionUrlBootstrapHandler.ID, ExtensionUrlBootstrapHandler, contributions_js_1.WorkbenchPhase.BlockRestore /* registration only */);
class ManageAuthorizedExtensionURIsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.extensions.action.manageAuthorizedExtensionURIs',
            title: (0, nls_js_1.localize2)('manage', 'Manage Authorized Extension URIs...'),
            category: (0, nls_js_1.localize2)('extensions', 'Extensions'),
            menu: {
                id: actions_js_1.MenuId.CommandPalette,
                when: contextkeys_js_1.IsWebContext.toNegated()
            }
        });
    }
    async run(accessor) {
        const storageService = accessor.get(storage_js_1.IStorageService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const storage = new UserTrustedExtensionIdStorage(storageService);
        const items = storage.extensions.map((label) => ({ label, picked: true }));
        if (items.length === 0) {
            await quickInputService.pick([{ label: (0, nls_js_1.localize)('no', 'There are currently no authorized extension URIs.') }]);
            return;
        }
        const result = await quickInputService.pick(items, { canPickMany: true });
        if (!result) {
            return;
        }
        storage.set(result.map(item => item.label));
    }
}
(0, actions_js_1.registerAction2)(ManageAuthorizedExtensionURIsAction);
