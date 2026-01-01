"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DialogService = void 0;
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const dialogs_js_2 = require("../../../common/dialogs.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
class DialogService extends lifecycle_js_1.Disposable {
    constructor(environmentService, logService) {
        super();
        this.environmentService = environmentService;
        this.logService = logService;
        this.model = this._register(new dialogs_js_2.DialogsModel());
        this.onWillShowDialog = this.model.onWillShowDialog;
        this.onDidShowDialog = this.model.onDidShowDialog;
    }
    skipDialogs() {
        if (this.environmentService.enableSmokeTestDriver) {
            this.logService.warn('DialogService: Dialog requested during smoke test.');
        }
        // integration tests
        return this.environmentService.isExtensionDevelopment && !!this.environmentService.extensionTestsLocationURI;
    }
    async confirm(confirmation) {
        if (this.skipDialogs()) {
            this.logService.trace('DialogService: refused to show confirmation dialog in tests.');
            return { confirmed: true };
        }
        const handle = this.model.show({ confirmArgs: { confirmation } });
        return await handle.result;
    }
    async prompt(prompt) {
        if (this.skipDialogs()) {
            throw new Error(`DialogService: refused to show dialog in tests. Contents: ${prompt.message}`);
        }
        const handle = this.model.show({ promptArgs: { prompt } });
        const dialogResult = await handle.result;
        return {
            result: await dialogResult.result,
            checkboxChecked: dialogResult.checkboxChecked
        };
    }
    async input(input) {
        if (this.skipDialogs()) {
            throw new Error('DialogService: refused to show input dialog in tests.');
        }
        const handle = this.model.show({ inputArgs: { input } });
        return await handle.result;
    }
    async info(message, detail) {
        await this.prompt({ type: severity_js_1.default.Info, message, detail });
    }
    async warn(message, detail) {
        await this.prompt({ type: severity_js_1.default.Warning, message, detail });
    }
    async error(message, detail) {
        await this.prompt({ type: severity_js_1.default.Error, message, detail });
    }
    async about() {
        if (this.skipDialogs()) {
            throw new Error('DialogService: refused to show about dialog in tests.');
        }
        const handle = this.model.show({});
        await handle.result;
    }
}
exports.DialogService = DialogService;
(0, extensions_js_1.registerSingleton)(dialogs_js_1.IDialogService, DialogService, extensions_js_1.InstantiationType.Delayed);
