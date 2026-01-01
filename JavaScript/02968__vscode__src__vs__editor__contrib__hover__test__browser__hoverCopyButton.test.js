"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable no-restricted-syntax */
const assert_1 = __importDefault(require("assert"));
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const hoverCopyButton_js_1 = require("../../browser/hoverCopyButton.js");
const testClipboardService_js_1 = require("../../../../../platform/clipboard/test/common/testClipboardService.js");
const nullHoverService_js_1 = require("../../../../../platform/hover/test/browser/nullHoverService.js");
const window_js_1 = require("../../../../../base/browser/window.js");
suite('Hover Copy Button', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    let clipboardService;
    let hoverService;
    let container;
    setup(() => {
        clipboardService = new testClipboardService_js_1.TestClipboardService();
        hoverService = nullHoverService_js_1.NullHoverService;
        container = window_js_1.mainWindow.document.createElement('div');
        window_js_1.mainWindow.document.body.appendChild(container);
    });
    teardown(() => {
        disposables.clear();
        if (container.parentElement) {
            container.parentElement.removeChild(container);
        }
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('should create button element in container', () => {
        disposables.add(new hoverCopyButton_js_1.HoverCopyButton(container, () => 'test content', clipboardService, hoverService));
        const buttonElement = container.querySelector('.hover-copy-button');
        assert_1.default.ok(buttonElement, 'Button element should be created');
        assert_1.default.strictEqual(buttonElement?.getAttribute('role'), 'button');
        assert_1.default.strictEqual(buttonElement?.getAttribute('tabindex'), '0');
        assert_1.default.strictEqual(buttonElement?.getAttribute('aria-label'), 'Copy');
    });
    test('should add hover-row-with-copy class to container', () => {
        assert_1.default.ok(!container.classList.contains('hover-row-with-copy'), 'Container should not have class before button creation');
        disposables.add(new hoverCopyButton_js_1.HoverCopyButton(container, () => 'test content', clipboardService, hoverService));
        assert_1.default.ok(container.classList.contains('hover-row-with-copy'), 'Container should have hover-row-with-copy class after button creation');
    });
    test('should have copy icon', () => {
        disposables.add(new hoverCopyButton_js_1.HoverCopyButton(container, () => 'test content', clipboardService, hoverService));
        const icon = container.querySelector('.codicon-copy');
        assert_1.default.ok(icon, 'Copy icon should be present');
    });
    test('should copy content on click', async () => {
        const testContent = 'test content to copy';
        disposables.add(new hoverCopyButton_js_1.HoverCopyButton(container, () => testContent, clipboardService, hoverService));
        const buttonElement = container.querySelector('.hover-copy-button');
        assert_1.default.ok(buttonElement);
        buttonElement.click();
        const copiedText = await clipboardService.readText();
        assert_1.default.strictEqual(copiedText, testContent, 'Content should be copied to clipboard');
    });
    test('should copy content on Enter key', async () => {
        const testContent = 'test content for enter key';
        disposables.add(new hoverCopyButton_js_1.HoverCopyButton(container, () => testContent, clipboardService, hoverService));
        const buttonElement = container.querySelector('.hover-copy-button');
        assert_1.default.ok(buttonElement);
        // Simulate Enter key press - need to override keyCode for StandardKeyboardEvent
        const keyEvent = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            bubbles: true
        });
        Object.defineProperty(keyEvent, 'keyCode', { get: () => 13 }); // Enter keyCode
        buttonElement.dispatchEvent(keyEvent);
        const copiedText = await clipboardService.readText();
        assert_1.default.strictEqual(copiedText, testContent, 'Content should be copied on Enter key');
    });
    test('should copy content on Space key', async () => {
        const testContent = 'test content for space key';
        disposables.add(new hoverCopyButton_js_1.HoverCopyButton(container, () => testContent, clipboardService, hoverService));
        const buttonElement = container.querySelector('.hover-copy-button');
        assert_1.default.ok(buttonElement);
        // Simulate Space key press - need to override keyCode for StandardKeyboardEvent
        const keyEvent = new KeyboardEvent('keydown', {
            key: ' ',
            code: 'Space',
            bubbles: true
        });
        Object.defineProperty(keyEvent, 'keyCode', { get: () => 32 }); // Space keyCode
        buttonElement.dispatchEvent(keyEvent);
        const copiedText = await clipboardService.readText();
        assert_1.default.strictEqual(copiedText, testContent, 'Content should be copied on Space key');
    });
});
