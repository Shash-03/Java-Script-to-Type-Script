"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VSCodePageHelper = void 0;
const constants_1 = require("./constants");
class VSCodePageHelper {
    constructor(page, timeouts = {}) {
        this.page = page;
        this.timeouts = {
            workbench: timeouts.workbench || constants_1.TIMEOUTS.DEFAULT_WORKBENCH,
            commandPalette: timeouts.commandPalette || constants_1.TIMEOUTS.DEFAULT_COMMAND_PALETTE,
            fileExplorer: timeouts.fileExplorer || constants_1.TIMEOUTS.DEFAULT_FILE_EXPLORER,
            editor: timeouts.editor || constants_1.TIMEOUTS.DEFAULT_EDITOR,
        };
    }
    static async create(electronApp, timeouts) {
        const page = await electronApp.firstWindow();
        const helper = new VSCodePageHelper(page, timeouts);
        await helper.waitForWorkbench();
        return helper;
    }
    async waitForWorkbench() {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.DOM_LOAD);
        await this.page.waitForSelector(constants_1.SELECTORS.WORKBENCH, { timeout: this.timeouts.workbench });
    }
    async openCommandPalette() {
        await this.page.keyboard.press(constants_1.KEYBOARD_SHORTCUTS.COMMAND_PALETTE);
        await this.page.waitForSelector(constants_1.SELECTORS.COMMAND_PALETTE, { timeout: this.timeouts.commandPalette });
    }
    async executeCommand(commandName) {
        await this.openCommandPalette();
        await this.page.keyboard.type(commandName);
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.COMMAND_APPEAR);
        const commandItems = await this.page.$$(constants_1.SELECTORS.COMMAND_ITEM);
        if (commandItems.length === 0) {
            throw new Error(`No commands found for: ${commandName}`);
        }
        const firstCommand = await commandItems[0].textContent();
        if (!firstCommand?.includes(commandName)) {
            throw new Error(`Expected command "${commandName}" but found "${firstCommand}"`);
        }
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.COMMAND_EXECUTION);
    }
    async executeCommandWithInput(commandName, inputValue) {
        await this.executeCommand(commandName);
        // Wait for input dialog to appear
        await this.page.waitForSelector(constants_1.SELECTORS.INPUT_BOX, { timeout: this.timeouts.commandPalette });
        // Type the input value
        await this.page.fill(constants_1.SELECTORS.INPUT_BOX, inputValue);
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.INPUT_RESPONSE);
        // Press Enter to submit
        await this.page.keyboard.press(constants_1.KEYBOARD_SHORTCUTS.ENTER);
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.STUDIO_LAUNCH);
    }
    async waitForStudioTab(timeout = 10000) {
        try {
            await this.page.waitForSelector(constants_1.SELECTORS.STUDIO_TAB, { timeout });
            return true;
        }
        catch {
            return false;
        }
    }
    async checkForStudioTab() {
        // Check if there's a Studio tab opened
        const studioTab = await this.page.$(constants_1.SELECTORS.STUDIO_TAB);
        return studioTab !== null;
    }
    async checkForWebview() {
        // Check if there's a webview element (which Studio uses)
        const webview = await this.page.$(constants_1.SELECTORS.WEBVIEW);
        return webview !== null;
    }
    async openFileExplorer() {
        await this.page.keyboard.press(constants_1.KEYBOARD_SHORTCUTS.FILE_EXPLORER);
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.EXPLORER_TOGGLE);
    }
    async openFile(filename) {
        await this.openFileExplorer();
        // Verify the file is visible in explorer
        const explorerContent = await this.page.textContent(constants_1.SELECTORS.EXPLORER);
        if (!explorerContent?.includes(filename)) {
            throw new Error(`File "${filename}" not found in explorer`);
        }
        // Open the file
        await this.page.click(`text=${filename}`);
        await this.page.waitForTimeout(constants_1.WAIT_TIMES.FILE_OPEN);
    }
    async getEditorContent() {
        const editorContent = await this.page.textContent(constants_1.SELECTORS.EDITOR);
        if (!editorContent) {
            throw new Error('No editor content found');
        }
        return editorContent;
    }
    async getCleanEditorContent() {
        const content = await this.getEditorContent();
        // Remove line numbers and extra whitespace
        return content.replace(/^\d+/gm, '').trim();
    }
}
exports.VSCodePageHelper = VSCodePageHelper;
