"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCM = void 0;
const viewlet_1 = require("./viewlet");
const code_1 = require("./code");
const VIEWLET = 'div[id="workbench.view.scm"]';
const SCM_INPUT_NATIVE_EDIT_CONTEXT = `${VIEWLET} .scm-editor .native-edit-context`;
const SCM_INPUT_TEXTAREA = `${VIEWLET} .scm-editor textarea`;
const SCM_RESOURCE = `${VIEWLET} .monaco-list-row .resource`;
const REFRESH_COMMAND = `div[id="workbench.parts.sidebar"] .actions-container a.action-label[aria-label="Refresh"]`;
const COMMIT_COMMAND = `div[id="workbench.parts.sidebar"] .actions-container a.action-label[aria-label="Commit"]`;
const SCM_RESOURCE_CLICK = (name) => `${SCM_RESOURCE} .monaco-icon-label[aria-label*="${name}"] .label-name`;
const SCM_RESOURCE_ACTION_CLICK = (name, actionName) => `${SCM_RESOURCE} .monaco-icon-label[aria-label*="${name}"] .actions .action-label[aria-label="${actionName}"]`;
function toChange(element) {
    const name = (0, code_1.findElement)(element, e => /\blabel-name\b/.test(e.className));
    const type = element.attributes['data-tooltip'] || '';
    const actionElementList = (0, code_1.findElements)(element, e => /\baction-label\b/.test(e.className));
    const actions = actionElementList.map(e => e.attributes['title']);
    return {
        name: name.textContent || '',
        type,
        actions
    };
}
class SCM extends viewlet_1.Viewlet {
    constructor(code) {
        super(code);
    }
    async openSCMViewlet() {
        await this.code.dispatchKeybinding('ctrl+shift+g', async () => { await this.code.waitForElement(this._editContextSelector()); });
    }
    async waitForChange(name, type) {
        const func = (change) => change.name === name && (!type || change.type === type);
        await this.code.waitForElements(SCM_RESOURCE, true, elements => elements.some(e => func(toChange(e))));
    }
    async refreshSCMViewlet() {
        await this.code.waitAndClick(REFRESH_COMMAND);
    }
    async openChange(name) {
        await this.code.waitAndClick(SCM_RESOURCE_CLICK(name));
    }
    async stage(name) {
        await this.code.waitAndClick(SCM_RESOURCE_ACTION_CLICK(name, 'Stage Changes'));
        await this.waitForChange(name, 'Index Modified');
    }
    async unstage(name) {
        await this.code.waitAndClick(SCM_RESOURCE_ACTION_CLICK(name, 'Unstage Changes'));
        await this.waitForChange(name, 'Modified');
    }
    async commit(message) {
        await this.code.waitAndClick(this._editContextSelector());
        await this.code.waitForActiveElement(this._editContextSelector());
        await this.code.waitForSetValue(this._editContextSelector(), message);
        await this.code.waitAndClick(COMMIT_COMMAND);
    }
    _editContextSelector() {
        return !this.code.editContextEnabled ? SCM_INPUT_TEXTAREA : SCM_INPUT_NATIVE_EDIT_CONTEXT;
    }
}
exports.SCM = SCM;
