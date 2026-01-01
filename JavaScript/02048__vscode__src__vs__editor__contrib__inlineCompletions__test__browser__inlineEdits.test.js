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
const async_js_1 = require("../../../../../base/common/async.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const utils_js_2 = require("./utils.js");
suite('Inline Edits', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const val = new utils_js_2.AnnotatedText(`
class Point {
	constructor(public x: number, public y: number) {}

	getLength2D(): number {
		return↓ Math.sqrt(this.x * this.x + this.y * this.y↓);
	}

	getJson(): string {
		return ↓Ü;
	}
}
`);
    async function runTest(cb) {
        const provider = new utils_js_2.MockSearchReplaceCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)(val.value, { fakeClock: true, provider, inlineSuggest: { enabled: true } }, async (ctx) => {
            const view = new utils_js_2.InlineEditContext(ctx.model, ctx.editor);
            ctx.store.add(view);
            await cb(ctx, provider, view);
        });
    }
    test('Can Accept Inline Edit', async function () {
        await runTest(async ({ context, model, editor, editorViewModel }, provider, view) => {
            provider.add(`getLength2D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}`, `getLength3D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}`);
            await model.trigger();
            await (0, async_js_1.timeout)(10000);
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                undefined,
                '\n\tget❰Length2↦Length3❱D(): numbe...\n...y * this.y❰ + th...his.z❱);\n'
            ]));
            model.accept();
            assert_1.default.deepStrictEqual(editor.getValue(), `
class Point {
	constructor(public x: number, public y: number) {}

	getLength3D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}

	getJson(): string {
		return Ü;
	}
}
`);
        });
    });
    test('Can Type Inline Edit', async function () {
        await runTest(async ({ context, model, editor, editorViewModel }, provider, view) => {
            provider.add(`getLength2D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}`, `getLength3D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}`);
            await model.trigger();
            await (0, async_js_1.timeout)(10000);
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                undefined,
                '\n\tget❰Length2↦Length3❱D(): numbe...\n...y * this.y❰ + th...his.z❱);\n'
            ]));
            editor.setPosition(val.getMarkerPosition(1));
            editorViewModel.type(' + t');
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                '\n\tget❰Length2↦Length3❱D(): numbe...\n...this.y + t❰his.z...his.z❱);\n'
            ]));
            editorViewModel.type('his.z * this.z');
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                '\n\tget❰Length2↦Length3❱D(): numbe...'
            ]));
        });
    });
    test('Inline Edit Is Correctly Shifted When Typing', async function () {
        await runTest(async ({ context, model, editor, editorViewModel }, provider, view) => {
            provider.add('Ü', '{x: this.x, y: this.y}');
            await model.trigger();
            await (0, async_js_1.timeout)(10000);
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                undefined,
                '...\n\t\treturn ❰Ü↦{x: t...is.y}❱;\n'
            ]));
            editor.setPosition(val.getMarkerPosition(2));
            editorViewModel.type('{');
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                '...\t\treturn {❰Ü↦x: th...is.y}❱;\n'
            ]));
        });
    });
    test('Inline Edit Stays On Unrelated Edit', async function () {
        await runTest(async ({ context, model, editor, editorViewModel }, provider, view) => {
            provider.add(`getLength2D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}`, `getLength3D(): number {
		return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
	}`);
            await model.trigger();
            await (0, async_js_1.timeout)(10000);
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                undefined,
                '\n\tget❰Length2↦Length3❱D(): numbe...\n...y * this.y❰ + th...his.z❱);\n'
            ]));
            editor.setPosition(val.getMarkerPosition(0));
            editorViewModel.type('/* */');
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                '\n\tget❰Length2↦Length3❱D(): numbe...\n...y * this.y❰ + th...his.z❱);\n'
            ]));
            await (0, async_js_1.timeout)(10000);
            assert_1.default.deepStrictEqual(view.getAndClearViewStates(), ([
                undefined
            ]));
        });
    });
});
