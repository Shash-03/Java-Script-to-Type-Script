"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.setup = setup;
const automation_1 = require("../../../../automation");
const utils_1 = require("../../utils");
function setup(logger) {
    describe('Preferences', () => {
        // Shared before/after handling
        (0, utils_1.installAllHandlers)(logger);
        it('turns off editor line numbers and verifies the live change', async function () {
            const app = this.app;
            await app.workbench.settingsEditor.openUserSettingsFile();
            await app.code.waitForElements('.line-numbers', false, elements => !!elements.length);
            await app.workbench.settingsEditor.addUserSetting('editor.lineNumbers', '"off"');
            await app.code.waitForElements('.line-numbers', false, elements => !elements || elements.length === 0);
        });
        it.skip('changes "workbench.action.toggleSidebarPosition" command key binding and verifies it', async function () {
            const app = this.app;
            await app.workbench.activitybar.waitForActivityBar(automation_1.ActivityBarPosition.LEFT);
            await app.workbench.keybindingsEditor.updateKeybinding('workbench.action.toggleSidebarPosition', 'View: Toggle Primary Side Bar Position', 'ctrl+u', 'Control+U');
            await app.code.dispatchKeybinding('ctrl+u', () => app.workbench.activitybar.waitForActivityBar(automation_1.ActivityBarPosition.RIGHT));
        });
    });
    describe('Settings editor', () => {
        // Shared before/after handling
        (0, utils_1.installAllHandlers)(logger);
        it('shows a modified indicator on a modified setting', async function () {
            const app = this.app;
            await app.workbench.settingsEditor.searchSettingsUI('@id:editor.tabSize');
            await app.code.waitForSetValue('.settings-editor .setting-item-contents .setting-item-control input', '6');
            await app.code.waitForElement('.settings-editor .setting-item-contents .setting-item-modified-indicator');
            await app.code.waitForSetValue('.settings-editor .setting-item-contents .setting-item-control input', '4');
        });
        // Skipping test due to it being flaky.
        it.skip('turns off editor line numbers and verifies the live change', async function () {
            const app = this.app;
            await app.workbench.editors.newUntitledFile();
            await app.code.dispatchKeybinding('enter', async () => {
                await app.code.waitForElements('.line-numbers', false, elements => !!elements.length);
            });
            // Turn off line numbers
            await app.workbench.settingsEditor.searchSettingsUI('editor.lineNumbers');
            await app.code.waitAndClick('.settings-editor .monaco-list-rows .setting-item-control select', 2, 2);
            await app.code.waitAndClick('.context-view .option-text', 2, 2);
            await app.workbench.editors.selectTab('Untitled-1');
            await app.code.waitForElements('.line-numbers', false, elements => !elements || elements.length === 0);
        });
        // Skipping test due to it being flaky.
        it.skip('hides the toc when searching depending on the search behavior', async function () {
            const app = this.app;
            // Hide ToC when searching
            await app.workbench.settingsEditor.searchSettingsUI('workbench.settings.settingsSearchTocBehavior');
            await app.code.waitAndClick('.settings-editor .monaco-list-rows .setting-item-control select', 2, 2);
            await app.code.waitAndClick('.context-view .monaco-list-row:nth-child(1) .option-text', 2, 2);
            await app.workbench.settingsEditor.searchSettingsUI('test');
            await app.code.waitForElements('.settings-editor .settings-toc-container', false, elements => elements.length === 1 && elements[0].attributes['style'].includes('width: 0px'));
            await app.code.waitForElements('.settings-editor .settings-body .monaco-sash', false, elements => elements.length === 1 && elements[0].className.includes('disabled'));
            // Show ToC when searching
            await app.workbench.settingsEditor.searchSettingsUI('workbench.settings.settingsSearchTocBehavior');
            await app.code.waitAndClick('.settings-editor .monaco-list-rows .setting-item-control select', 2, 2);
            await app.code.waitAndClick('.context-view .monaco-list-row:nth-child(2) .option-text', 2, 2);
            await app.workbench.settingsEditor.searchSettingsUI('test');
            await app.code.waitForElements('.settings-editor .settings-toc-container', false, elements => elements.length === 1 && !elements[0].attributes['style'].includes('width: 0px'));
            await app.code.waitForElements('.settings-editor .settings-body .monaco-sash', false, elements => elements.length === 1 && !elements[0].className.includes('disabled'));
        });
    });
}
