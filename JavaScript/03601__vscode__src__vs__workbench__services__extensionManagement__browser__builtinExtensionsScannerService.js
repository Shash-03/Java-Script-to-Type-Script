"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuiltinExtensionsScannerService = void 0;
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const extensions_js_2 = require("../../../../platform/instantiation/common/extensions.js");
const extensionManagementUtil_js_1 = require("../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const network_js_1 = require("../../../../base/common/network.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const extensionNls_js_1 = require("../../../../platform/extensionManagement/common/extensionNls.js");
const window_js_1 = require("../../../../base/browser/window.js");
class BuiltinExtensionsScannerService {
    constructor(environmentService, uriIdentityService, extensionResourceLoaderService, productService, logService) {
        this.extensionResourceLoaderService = extensionResourceLoaderService;
        this.logService = logService;
        this.builtinExtensionsPromises = [];
        if (platform_js_1.isWeb) {
            const nlsBaseUrl = productService.extensionsGallery?.nlsBaseUrl;
            // Only use the nlsBaseUrl if we are using a language other than the default, English.
            if (nlsBaseUrl && productService.commit && !platform_js_1.Language.isDefaultVariant()) {
                this.nlsUrl = uri_js_1.URI.joinPath(uri_js_1.URI.parse(nlsBaseUrl), productService.commit, productService.version, platform_js_1.Language.value());
            }
            const builtinExtensionsServiceUrl = network_js_1.FileAccess.asBrowserUri(network_js_1.builtinExtensionsPath);
            if (builtinExtensionsServiceUrl) {
                let bundledExtensions = [];
                if (environmentService.isBuilt) {
                    // Built time configuration (do NOT modify)
                    bundledExtensions = [ /*BUILD->INSERT_BUILTIN_EXTENSIONS*/];
                }
                else {
                    // Find builtin extensions by checking for DOM
                    // eslint-disable-next-line no-restricted-syntax
                    const builtinExtensionsElement = window_js_1.mainWindow.document.getElementById('vscode-workbench-builtin-extensions');
                    const builtinExtensionsElementAttribute = builtinExtensionsElement ? builtinExtensionsElement.getAttribute('data-settings') : undefined;
                    if (builtinExtensionsElementAttribute) {
                        try {
                            bundledExtensions = JSON.parse(builtinExtensionsElementAttribute);
                        }
                        catch (error) { /* ignore error*/ }
                    }
                }
                this.builtinExtensionsPromises = bundledExtensions.map(async (e) => {
                    const id = (0, extensionManagementUtil_js_1.getGalleryExtensionId)(e.packageJSON.publisher, e.packageJSON.name);
                    return {
                        identifier: { id },
                        location: uriIdentityService.extUri.joinPath(builtinExtensionsServiceUrl, e.extensionPath),
                        type: extensions_js_1.ExtensionType.System,
                        isBuiltin: true,
                        manifest: e.packageNLS ? await this.localizeManifest(id, e.packageJSON, e.packageNLS) : e.packageJSON,
                        readmeUrl: e.readmePath ? uriIdentityService.extUri.joinPath(builtinExtensionsServiceUrl, e.readmePath) : undefined,
                        changelogUrl: e.changelogPath ? uriIdentityService.extUri.joinPath(builtinExtensionsServiceUrl, e.changelogPath) : undefined,
                        targetPlatform: extensions_js_1.TargetPlatform.WEB,
                        validations: [],
                        isValid: true,
                        preRelease: false,
                    };
                });
            }
        }
    }
    async scanBuiltinExtensions() {
        return [...await Promise.all(this.builtinExtensionsPromises)];
    }
    async localizeManifest(extensionId, manifest, fallbackTranslations) {
        if (!this.nlsUrl) {
            return (0, extensionNls_js_1.localizeManifest)(this.logService, manifest, fallbackTranslations);
        }
        // the `package` endpoint returns the translations in a key-value format similar to the package.nls.json file.
        const uri = uri_js_1.URI.joinPath(this.nlsUrl, extensionId, 'package');
        try {
            const res = await this.extensionResourceLoaderService.readExtensionResource(uri);
            const json = JSON.parse(res.toString());
            return (0, extensionNls_js_1.localizeManifest)(this.logService, manifest, json, fallbackTranslations);
        }
        catch (e) {
            this.logService.error(e);
            return (0, extensionNls_js_1.localizeManifest)(this.logService, manifest, fallbackTranslations);
        }
    }
}
exports.BuiltinExtensionsScannerService = BuiltinExtensionsScannerService;
(0, extensions_js_2.registerSingleton)(extensions_js_1.IBuiltinExtensionsScannerService, BuiltinExtensionsScannerService, extensions_js_2.InstantiationType.Delayed);
