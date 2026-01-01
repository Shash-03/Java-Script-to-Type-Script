"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManageExtensionsQuickAccessProvider = exports.InstallExtensionQuickAccessProvider = void 0;
const pickerQuickAccess_js_1 = require("../../../../platform/quickinput/browser/pickerQuickAccess.js");
const nls_js_1 = require("../../../../nls.js");
class InstallExtensionQuickAccessProvider extends pickerQuickAccess_js_1.PickerQuickAccessProvider {
    constructor(extensionsWorkbenchService, galleryService, extensionsService, notificationService, logService) {
        super(InstallExtensionQuickAccessProvider.PREFIX);
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.galleryService = galleryService;
        this.extensionsService = extensionsService;
        this.notificationService = notificationService;
        this.logService = logService;
    }
    _getPicks(filter, disposables, token) {
        // Nothing typed
        if (!filter) {
            return [{
                    label: (0, nls_js_1.localize)('type', "Type an extension name to install or search.")
                }];
        }
        const genericSearchPickItem = {
            label: (0, nls_js_1.localize)('searchFor', "Press Enter to search for extension '{0}'.", filter),
            accept: () => this.extensionsWorkbenchService.openSearch(filter)
        };
        // Extension ID typed: try to find it
        if (/\./.test(filter)) {
            return this.getPicksForExtensionId(filter, genericSearchPickItem, token);
        }
        // Extension name typed: offer to search it
        return [genericSearchPickItem];
    }
    async getPicksForExtensionId(filter, fallback, token) {
        try {
            const [galleryExtension] = await this.galleryService.getExtensions([{ id: filter }], token);
            if (token.isCancellationRequested) {
                return []; // return early if canceled
            }
            if (!galleryExtension) {
                return [fallback];
            }
            return [{
                    label: (0, nls_js_1.localize)('install', "Press Enter to install extension '{0}'.", filter),
                    accept: () => this.installExtension(galleryExtension, filter)
                }];
        }
        catch (error) {
            if (token.isCancellationRequested) {
                return []; // expected error
            }
            this.logService.error(error);
            return [fallback];
        }
    }
    async installExtension(extension, name) {
        try {
            await this.extensionsWorkbenchService.openSearch(`@id:${name}`);
            await this.extensionsService.installFromGallery(extension);
        }
        catch (error) {
            this.notificationService.error(error);
        }
    }
}
exports.InstallExtensionQuickAccessProvider = InstallExtensionQuickAccessProvider;
InstallExtensionQuickAccessProvider.PREFIX = 'ext install ';
class ManageExtensionsQuickAccessProvider extends pickerQuickAccess_js_1.PickerQuickAccessProvider {
    constructor(extensionsWorkbenchService) {
        super(ManageExtensionsQuickAccessProvider.PREFIX);
        this.extensionsWorkbenchService = extensionsWorkbenchService;
    }
    _getPicks() {
        return [{
                label: (0, nls_js_1.localize)('manage', "Press Enter to manage your extensions."),
                accept: () => this.extensionsWorkbenchService.openSearch('')
            }];
    }
}
exports.ManageExtensionsQuickAccessProvider = ManageExtensionsQuickAccessProvider;
ManageExtensionsQuickAccessProvider.PREFIX = 'ext ';
