"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebviewEditorInputSerializer = void 0;
exports.reviveWebviewExtensionDescription = reviveWebviewExtensionDescription;
exports.reviveWebviewIconPath = reviveWebviewIconPath;
exports.restoreWebviewOptions = restoreWebviewOptions;
exports.restoreWebviewContentOptions = restoreWebviewContentOptions;
const uri_js_1 = require("../../../../base/common/uri.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const webviewEditorInput_js_1 = require("./webviewEditorInput.js");
const themables_js_1 = require("../../../../base/common/themables.js");
class WebviewEditorInputSerializer {
    constructor(_webviewWorkbenchService) {
        this._webviewWorkbenchService = _webviewWorkbenchService;
    }
    canSerialize(input) {
        return this._webviewWorkbenchService.shouldPersist(input);
    }
    serialize(input) {
        if (!this.canSerialize(input)) {
            return undefined;
        }
        const data = this.toJson(input);
        try {
            return JSON.stringify(data);
        }
        catch {
            return undefined;
        }
    }
    deserialize(_instantiationService, serializedEditorInput) {
        const data = this.fromJson(JSON.parse(serializedEditorInput));
        return this._webviewWorkbenchService.openRevivedWebview({
            webviewInitInfo: {
                providedViewType: data.providedId,
                origin: data.origin,
                title: data.title,
                options: data.webviewOptions,
                contentOptions: data.contentOptions,
                extension: data.extension,
            },
            viewType: data.viewType,
            title: data.title,
            iconPath: data.iconPath,
            state: data.state,
            group: data.group
        });
    }
    fromJson(data) {
        return {
            ...data,
            extension: reviveWebviewExtensionDescription(data.extensionId, data.extensionLocation),
            iconPath: reviveWebviewIconPath(data.iconPath),
            state: reviveState(data.state),
            webviewOptions: restoreWebviewOptions(data.options),
            contentOptions: restoreWebviewContentOptions(data.options),
        };
    }
    toJson(input) {
        return {
            origin: input.webview.origin,
            viewType: input.viewType,
            providedId: input.providerId,
            title: input.getName(),
            options: { ...input.webview.options, ...input.webview.contentOptions },
            extensionLocation: input.extension?.location,
            extensionId: input.extension?.id.value,
            state: input.webview.state,
            iconPath: input.iconPath
                ? themables_js_1.ThemeIcon.isThemeIcon(input.iconPath)
                    ? input.iconPath
                    : { light: input.iconPath.light, dark: input.iconPath.dark, }
                : undefined,
            group: input.group
        };
    }
}
exports.WebviewEditorInputSerializer = WebviewEditorInputSerializer;
WebviewEditorInputSerializer.ID = webviewEditorInput_js_1.WebviewInput.typeId;
function reviveWebviewExtensionDescription(extensionId, extensionLocation) {
    if (!extensionId) {
        return undefined;
    }
    const location = reviveUri(extensionLocation);
    if (!location) {
        return undefined;
    }
    return {
        id: new extensions_js_1.ExtensionIdentifier(extensionId),
        location,
    };
}
function reviveWebviewIconPath(data) {
    if (!data) {
        return undefined;
    }
    if (themables_js_1.ThemeIcon.isThemeIcon(data)) {
        return data;
    }
    const light = reviveUri(data.light);
    const dark = reviveUri(data.dark);
    return light && dark ? { light, dark } : undefined;
}
function reviveUri(data) {
    if (!data) {
        return undefined;
    }
    try {
        if (typeof data === 'string') {
            return uri_js_1.URI.parse(data);
        }
        return uri_js_1.URI.from(data);
    }
    catch {
        return undefined;
    }
}
function reviveState(state) {
    return typeof state === 'string' ? state : undefined;
}
function restoreWebviewOptions(options) {
    return options;
}
function restoreWebviewContentOptions(options) {
    return {
        ...options,
        localResourceRoots: options.localResourceRoots?.map(uri => reviveUri(uri)),
    };
}
