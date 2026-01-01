"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const dom_js_1 = require("../../../../browser/dom.js");
const menu_js_1 = require("../../../../browser/ui/menu/menu.js");
const menubar_js_1 = require("../../../../browser/ui/menu/menubar.js");
const utils_js_1 = require("../../../common/utils.js");
function getButtonElementByAriaLabel(menubarElement, ariaLabel) {
    let i;
    for (i = 0; i < menubarElement.childElementCount; i++) {
        if (menubarElement.children[i].getAttribute('aria-label') === ariaLabel) {
            return menubarElement.children[i];
        }
    }
    return null;
}
function getTitleDivFromButtonDiv(menuButtonElement) {
    let i;
    for (i = 0; i < menuButtonElement.childElementCount; i++) {
        if (menuButtonElement.children[i].classList.contains('menubar-menu-title')) {
            return menuButtonElement.children[i];
        }
    }
    return null;
}
function getMnemonicFromTitleDiv(menuTitleDiv) {
    let i;
    for (i = 0; i < menuTitleDiv.childElementCount; i++) {
        if (menuTitleDiv.children[i].tagName.toLocaleLowerCase() === 'mnemonic') {
            return menuTitleDiv.children[i].textContent;
        }
    }
    return null;
}
function validateMenuBarItem(menubar, menubarContainer, label, readableLabel, mnemonic) {
    menubar.push([
        {
            actions: [],
            label: label
        }
    ]);
    const buttonElement = getButtonElementByAriaLabel(menubarContainer, readableLabel);
    (0, assert_1.default)(buttonElement !== null, `Button element not found for ${readableLabel} button.`);
    const titleDiv = getTitleDivFromButtonDiv(buttonElement);
    (0, assert_1.default)(titleDiv !== null, `Title div not found for ${readableLabel} button.`);
    const mnem = getMnemonicFromTitleDiv(titleDiv);
    assert_1.default.strictEqual(mnem, mnemonic, 'Mnemonic not correct');
}
suite('Menubar', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const container = (0, dom_js_1.$)('.container');
    const withMenuMenubar = (callback) => {
        const menubar = new menubar_js_1.MenuBar(container, {
            enableMnemonics: true,
            visibility: 'visible'
        }, menu_js_1.unthemedMenuStyles);
        callback(menubar);
        menubar.dispose();
        dom_js_1.ModifierKeyEmitter.disposeInstance();
    };
    test('English File menu renders mnemonics', function () {
        withMenuMenubar(menubar => {
            validateMenuBarItem(menubar, container, '&File', 'File', 'F');
        });
    });
    test('Russian File menu renders mnemonics', function () {
        withMenuMenubar(menubar => {
            validateMenuBarItem(menubar, container, '&Файл', 'Файл', 'Ф');
        });
    });
    test('Chinese File menu renders mnemonics', function () {
        withMenuMenubar(menubar => {
            validateMenuBarItem(menubar, container, '文件(&F)', '文件', 'F');
        });
    });
});
