"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UninstallShellScriptAction = exports.InstallShellScriptAction = void 0;
const nls_js_1 = require("../../../nls.js");
const actions_js_1 = require("../../../platform/actions/common/actions.js");
const product_js_1 = __importDefault(require("../../../platform/product/common/product.js"));
const dialogs_js_1 = require("../../../platform/dialogs/common/dialogs.js");
const native_js_1 = require("../../../platform/native/common/native.js");
const errorMessage_js_1 = require("../../../base/common/errorMessage.js");
const productService_js_1 = require("../../../platform/product/common/productService.js");
const errors_js_1 = require("../../../base/common/errors.js");
const shellCommandCategory = (0, nls_js_1.localize2)('shellCommand', 'Shell Command');
class InstallShellScriptAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.installCommandLine',
            title: (0, nls_js_1.localize2)('install', "Install '{0}' command in PATH", product_js_1.default.applicationName),
            category: shellCommandCategory,
            f1: true
        });
    }
    async run(accessor) {
        const nativeHostService = accessor.get(native_js_1.INativeHostService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const productService = accessor.get(productService_js_1.IProductService);
        try {
            await nativeHostService.installShellCommand();
            dialogService.info((0, nls_js_1.localize)('successIn', "Shell command '{0}' successfully installed in PATH.", productService.applicationName));
        }
        catch (error) {
            if ((0, errors_js_1.isCancellationError)(error)) {
                return;
            }
            dialogService.error((0, errorMessage_js_1.toErrorMessage)(error));
        }
    }
}
exports.InstallShellScriptAction = InstallShellScriptAction;
class UninstallShellScriptAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.uninstallCommandLine',
            title: (0, nls_js_1.localize2)('uninstall', "Uninstall '{0}' command from PATH", product_js_1.default.applicationName),
            category: shellCommandCategory,
            f1: true
        });
    }
    async run(accessor) {
        const nativeHostService = accessor.get(native_js_1.INativeHostService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const productService = accessor.get(productService_js_1.IProductService);
        try {
            await nativeHostService.uninstallShellCommand();
            dialogService.info((0, nls_js_1.localize)('successFrom', "Shell command '{0}' successfully uninstalled from PATH.", productService.applicationName));
        }
        catch (error) {
            if ((0, errors_js_1.isCancellationError)(error)) {
                return;
            }
            dialogService.error((0, errorMessage_js_1.toErrorMessage)(error));
        }
    }
}
exports.UninstallShellScriptAction = UninstallShellScriptAction;
