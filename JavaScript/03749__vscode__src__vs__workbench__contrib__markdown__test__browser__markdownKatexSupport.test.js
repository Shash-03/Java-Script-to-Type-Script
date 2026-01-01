"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const dom_js_1 = require("../../../../../base/browser/dom.js");
const domSanitize_js_1 = require("../../../../../base/browser/domSanitize.js");
const markdownRenderer_js_1 = require("../../../../../base/browser/markdownRenderer.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
const snapshot_js_1 = require("../../../../../base/test/common/snapshot.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const markedKatexSupport_js_1 = require("../../browser/markedKatexSupport.js");
suite('Markdown Katex Support Test', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    async function renderMarkdownWithKatex(str) {
        const katex = await markedKatexSupport_js_1.MarkedKatexSupport.loadExtension((0, dom_js_1.getWindow)(document), {});
        const rendered = store.add((0, markdownRenderer_js_1.renderMarkdown)(new htmlContent_js_1.MarkdownString(str), {
            sanitizerConfig: markedKatexSupport_js_1.MarkedKatexSupport.getSanitizerOptions({
                allowedTags: domSanitize_js_1.basicMarkupHtmlTags,
                allowedAttributes: domSanitize_js_1.defaultAllowedAttrs,
            }),
            markedExtensions: [katex],
        }));
        return rendered;
    }
    test('Basic inline equation', async () => {
        const rendered = await renderMarkdownWithKatex('Hello $\\frac{1}{2}$ World!');
        assert_1.default.ok(rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should support inline equation wrapped in parans', async () => {
        const rendered = await renderMarkdownWithKatex('Hello ($\\frac{1}{2}$) World!');
        assert_1.default.ok(rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should support blocks immediately after paragraph', async () => {
        const rendered = await renderMarkdownWithKatex([
            'Block example:',
            '$$',
            '\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}',
            '$$',
        ].join('\n'));
        assert_1.default.ok(rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should not render math when dollar sign is preceded by word character', async () => {
        const rendered = await renderMarkdownWithKatex('for ($i = 1; $i -le 20; $i++) { echo "hello world"; Start-Sleep 1 }');
        assert_1.default.ok(!rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should not render math when dollar sign is followed by word character', async () => {
        const rendered = await renderMarkdownWithKatex('The cost is $10dollars for this item');
        assert_1.default.ok(!rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should still render math with special characters around dollars', async () => {
        const rendered = await renderMarkdownWithKatex('Hello ($\\frac{1}{2}$) and [$x^2$] work fine');
        assert_1.default.ok(rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should still render math at start and end of line', async () => {
        const rendered = await renderMarkdownWithKatex('$\\frac{1}{2}$ at start, and at end $x^2$');
        assert_1.default.ok(rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
    test('Should not render math when dollar signs appear in jQuery expressions', async () => {
        const rendered = await renderMarkdownWithKatex('$.getJSON, $.ajax, $.get and $("#dialogDetalleZona").dialog(...) / $("#dialogDetallePDC").dialog(...)');
        assert_1.default.ok(!rendered.element.innerHTML.includes('katex'));
        await (0, snapshot_js_1.assertSnapshot)(rendered.element.innerHTML);
    });
});
