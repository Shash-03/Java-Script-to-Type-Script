"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserDialogHandler = void 0;
const nls_js_1 = require("../../../../nls.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const dialog_js_1 = require("../../../../base/browser/ui/dialog/dialog.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const markdownRenderer_js_1 = require("../../../../platform/markdown/browser/markdownRenderer.js");
const dialog_js_2 = require("../../../../platform/dialogs/browser/dialog.js");
class BrowserDialogHandler extends dialogs_js_1.AbstractDialogHandler {
    constructor(logService, layoutService, keybindingService, instantiationService, clipboardService, openerService, markdownRendererService) {
        super();
        this.logService = logService;
        this.layoutService = layoutService;
        this.keybindingService = keybindingService;
        this.clipboardService = clipboardService;
        this.openerService = openerService;
        this.markdownRendererService = markdownRendererService;
    }
    async prompt(prompt) {
        this.logService.trace('DialogService#prompt', prompt.message);
        const buttons = this.getPromptButtons(prompt);
        const { button, checkboxChecked } = await this.doShow(prompt.type, prompt.message, buttons, prompt.detail, prompt.cancelButton ? buttons.length - 1 : -1 /* Disabled */, prompt.checkbox, undefined, typeof prompt?.custom === 'object' ? prompt.custom : undefined);
        return this.getPromptResult(prompt, button, checkboxChecked);
    }
    async confirm(confirmation) {
        this.logService.trace('DialogService#confirm', confirmation.message);
        const buttons = this.getConfirmationButtons(confirmation);
        const { button, checkboxChecked } = await this.doShow(confirmation.type ?? 'question', confirmation.message, buttons, confirmation.detail, buttons.length - 1, confirmation.checkbox, undefined, typeof confirmation?.custom === 'object' ? confirmation.custom : undefined);
        return { confirmed: button === 0, checkboxChecked };
    }
    async input(input) {
        this.logService.trace('DialogService#input', input.message);
        const buttons = this.getInputButtons(input);
        const { button, checkboxChecked, values } = await this.doShow(input.type ?? 'question', input.message, buttons, input.detail, buttons.length - 1, input?.checkbox, input.inputs, typeof input.custom === 'object' ? input.custom : undefined);
        return { confirmed: button === 0, checkboxChecked, values };
    }
    async about(title, details, detailsToCopy) {
        const { button } = await this.doShow(severity_js_1.default.Info, title, [
            (0, nls_js_1.localize)({ key: 'copy', comment: ['&& denotes a mnemonic'] }, "&&Copy"),
            (0, nls_js_1.localize)('ok', "OK")
        ], details, 1);
        if (button === 0) {
            this.clipboardService.writeText(detailsToCopy);
        }
    }
    async doShow(type, message, buttons, detail, cancelId, checkbox, inputs, customOptions) {
        const dialogDisposables = new lifecycle_js_1.DisposableStore();
        const renderBody = customOptions ? (parent) => {
            parent.classList.add(...(customOptions.classes || []));
            customOptions.markdownDetails?.forEach(markdownDetail => {
                const result = dialogDisposables.add(this.markdownRendererService.render(markdownDetail.markdown, {
                    actionHandler: markdownDetail.actionHandler || ((link, mdStr) => {
                        return (0, markdownRenderer_js_1.openLinkFromMarkdown)(this.openerService, link, mdStr.isTrusted, true /* skip URL validation to prevent another dialog from showing which is unsupported */);
                    }),
                }));
                parent.appendChild(result.element);
                result.element.classList.add(...(markdownDetail.classes || []));
            });
        } : undefined;
        const dialog = new dialog_js_1.Dialog(this.layoutService.activeContainer, message, buttons, (0, dialog_js_2.createWorkbenchDialogOptions)({
            detail,
            cancelId,
            type: this.getDialogType(type),
            renderBody,
            icon: customOptions?.icon,
            disableCloseAction: customOptions?.disableCloseAction,
            buttonOptions: customOptions?.buttonDetails?.map(detail => ({ sublabel: detail })),
            checkboxLabel: checkbox?.label,
            checkboxChecked: checkbox?.checked,
            inputs
        }, this.keybindingService, this.layoutService, BrowserDialogHandler.ALLOWABLE_COMMANDS));
        dialogDisposables.add(dialog);
        const result = await dialog.show();
        dialogDisposables.dispose();
        return result;
    }
}
exports.BrowserDialogHandler = BrowserDialogHandler;
BrowserDialogHandler.ALLOWABLE_COMMANDS = [
    'copy',
    'cut',
    'editor.action.selectAll',
    'editor.action.clipboardCopyAction',
    'editor.action.clipboardCutAction',
    'editor.action.clipboardPasteAction'
];
