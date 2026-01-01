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
const utils_js_1 = require("../../../../base/test/common/utils.js");
const sizeRegistry_js_1 = require("../../common/sizeRegistry.js");
// Import baseSizes to ensure base size tokens are registered
const baseSizes_js_1 = require("../../common/sizes/baseSizes.js");
suite('Size Registry', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('registerSize should register a size token', () => {
        const id = (0, sizeRegistry_js_1.registerSize)('test.size', { dark: (0, sizeRegistry_js_1.size)(10, 'px'), light: (0, sizeRegistry_js_1.size)(10, 'px'), hcDark: (0, sizeRegistry_js_1.size)(10, 'px'), hcLight: (0, sizeRegistry_js_1.size)(10, 'px') }, 'Test size');
        assert_1.default.strictEqual(id, 'test.size');
        const sizes = (0, sizeRegistry_js_1.getSizeRegistry)().getSizes();
        const testSize = sizes.find(s => s.id === 'test.size');
        assert_1.default.ok(testSize);
        assert_1.default.strictEqual(testSize.description, 'Test size');
        (0, sizeRegistry_js_1.getSizeRegistry)().deregisterSize('test.size');
    });
    test('sizeValueToCss should convert size value to CSS string', () => {
        assert_1.default.strictEqual((0, sizeRegistry_js_1.sizeValueToCss)((0, sizeRegistry_js_1.size)(10, 'px')), '10px');
        assert_1.default.strictEqual((0, sizeRegistry_js_1.sizeValueToCss)((0, sizeRegistry_js_1.size)(1.5, 'rem')), '1.5rem');
        assert_1.default.strictEqual((0, sizeRegistry_js_1.sizeValueToCss)((0, sizeRegistry_js_1.size)(100, '%')), '100%');
        assert_1.default.strictEqual((0, sizeRegistry_js_1.sizeValueToCss)((0, sizeRegistry_js_1.size)(1.2, 'em')), '1.2em');
    });
    test('asCssVariableName should convert identifier to CSS variable name', () => {
        assert_1.default.strictEqual((0, sizeRegistry_js_1.asCssVariableName)('fontSize'), '--vscode-fontSize');
        assert_1.default.strictEqual((0, sizeRegistry_js_1.asCssVariableName)('corner.radius'), '--vscode-corner-radius');
        assert_1.default.strictEqual((0, sizeRegistry_js_1.asCssVariableName)('font.size.large'), '--vscode-font-size-large');
    });
    test('asCssVariable should create CSS variable reference', () => {
        assert_1.default.strictEqual((0, sizeRegistry_js_1.asCssVariable)('fontSize'), 'var(--vscode-fontSize)');
        assert_1.default.strictEqual((0, sizeRegistry_js_1.asCssVariable)('cornerRadius'), 'var(--vscode-cornerRadius)');
    });
    test('deregisterSize should remove a size token', () => {
        (0, sizeRegistry_js_1.registerSize)('test.remove', { dark: (0, sizeRegistry_js_1.size)(5, 'px'), light: (0, sizeRegistry_js_1.size)(5, 'px'), hcDark: (0, sizeRegistry_js_1.size)(5, 'px'), hcLight: (0, sizeRegistry_js_1.size)(5, 'px') }, 'Test remove');
        let sizes = (0, sizeRegistry_js_1.getSizeRegistry)().getSizes();
        assert_1.default.ok(sizes.find(s => s.id === 'test.remove'));
        (0, sizeRegistry_js_1.getSizeRegistry)().deregisterSize('test.remove');
        sizes = (0, sizeRegistry_js_1.getSizeRegistry)().getSizes();
        assert_1.default.ok(!sizes.find(s => s.id === 'test.remove'));
    });
    test('size tokens should be available', () => {
        const sizes = (0, sizeRegistry_js_1.getSizeRegistry)().getSizes();
        // Check that base sizes are registered
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.bodyFontSize), 'bodyFontSize should be registered');
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.bodyFontSizeSmall), 'bodyFontSizeSmall should be registered');
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.codiconFontSize), 'codiconFontSize should be registered');
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.cornerRadiusMedium), 'cornerRadius.medium should be registered');
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.cornerRadiusSmall), 'cornerRadius.small should be registered');
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.cornerRadiusLarge), 'cornerRadius.large should be registered');
        assert_1.default.ok(sizes.find(s => s.id === baseSizes_js_1.strokeThickness), 'strokeThickness should be registered');
    });
    test('sizeForAllThemes should create same value for all themes', () => {
        const sizeDefaults = (0, sizeRegistry_js_1.sizeForAllThemes)(10, 'px');
        assert_1.default.deepStrictEqual(sizeDefaults.light, { value: 10, unit: 'px' });
        assert_1.default.deepStrictEqual(sizeDefaults.dark, { value: 10, unit: 'px' });
        assert_1.default.deepStrictEqual(sizeDefaults.hcDark, { value: 10, unit: 'px' });
        assert_1.default.deepStrictEqual(sizeDefaults.hcLight, { value: 10, unit: 'px' });
    });
    test('registerSize should work with sizeForAllThemes', () => {
        const id = (0, sizeRegistry_js_1.registerSize)('test.allThemes', (0, sizeRegistry_js_1.sizeForAllThemes)(5, 'rem'), 'Test all themes');
        assert_1.default.strictEqual(id, 'test.allThemes');
        const sizes = (0, sizeRegistry_js_1.getSizeRegistry)().getSizes();
        const testSize = sizes.find(s => s.id === 'test.allThemes');
        assert_1.default.ok(testSize);
        (0, sizeRegistry_js_1.getSizeRegistry)().deregisterSize('test.allThemes');
    });
});
