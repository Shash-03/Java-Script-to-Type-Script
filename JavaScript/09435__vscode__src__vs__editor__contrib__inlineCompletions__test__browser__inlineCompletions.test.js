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
const range_js_1 = require("../../../../common/core/range.js");
const utils_js_2 = require("./utils.js");
const selection_js_1 = require("../../../../common/core/selection.js");
suite('Inline Completions', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Does not trigger automatically if disabled', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider, inlineSuggest: { enabled: false } }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('foo');
            await (0, async_js_1.timeout)(1000);
            // Provider is not called, no ghost text is shown.
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), []);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['']);
        });
    });
    test('Ghost text is shown after trigger', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('foo');
            provider.setReturnValue({ insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 4) });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,4)', text: 'foo', triggerKind: 1, }
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', 'foo[bar]']);
        });
    });
    test('Ghost text is shown automatically when configured', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider, inlineSuggest: { enabled: true } }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('foo');
            provider.setReturnValue({ insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 4) });
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,4)', text: 'foo', triggerKind: 0, }
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', 'foo[bar]']);
        });
    });
    test('Ghost text is updated automatically', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            provider.setReturnValue({ insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 4) });
            context.keyboardType('foo');
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            provider.setReturnValue({ insertText: 'foobizz', range: new range_js_1.Range(1, 1, 1, 6) });
            context.keyboardType('b');
            context.keyboardType('i');
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,4)', text: 'foo', triggerKind: 1, },
                { position: '(1,6)', text: 'foobi', triggerKind: 0, }
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', 'foo[bar]', 'foob[ar]', 'foobi', 'foobi[zz]']);
        });
    });
    test('Unindent whitespace', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('  ');
            provider.setReturnValue({ insertText: 'foo', range: new range_js_1.Range(1, 2, 1, 3) });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', '  [foo]']);
            model.accept(editor);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,3)', text: '  ', triggerKind: 1, },
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), [' foo']);
        });
    });
    test('Unindent tab', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('\t\t');
            provider.setReturnValue({ insertText: 'foo', range: new range_js_1.Range(1, 2, 1, 3) });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', '\t\t[foo]']);
            model.accept(editor);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,3)', text: '\t\t', triggerKind: 1, },
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['\tfoo']);
        });
    });
    test('No unindent after indentation', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('buzz  ');
            provider.setReturnValue({ insertText: 'foo', range: new range_js_1.Range(1, 6, 1, 7) });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['']);
            model.accept(editor);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,7)', text: 'buzz  ', triggerKind: 1, },
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), []);
        });
    });
    test('Next/previous', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('foo');
            provider.setReturnValue({ insertText: 'foobar1', range: new range_js_1.Range(1, 1, 1, 4) });
            model.trigger();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', 'foo[bar1]']);
            provider.setReturnValues([
                { insertText: 'foobar1', range: new range_js_1.Range(1, 1, 1, 4) },
                { insertText: 'foobizz2', range: new range_js_1.Range(1, 1, 1, 4) },
                { insertText: 'foobuzz3', range: new range_js_1.Range(1, 1, 1, 4) }
            ]);
            model.next();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['foo[bizz2]']);
            model.next();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['foo[buzz3]']);
            model.next();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['foo[bar1]']);
            model.previous();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['foo[buzz3]']);
            model.previous();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['foo[bizz2]']);
            model.previous();
            await (0, async_js_1.timeout)(1000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['foo[bar1]']);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,4)', text: 'foo', triggerKind: 0, },
                { position: '(1,4)', text: 'foo', triggerKind: 1, },
            ]);
        });
    });
    test('Calling the provider is debounced', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            model.trigger();
            context.keyboardType('f');
            await (0, async_js_1.timeout)(40);
            context.keyboardType('o');
            await (0, async_js_1.timeout)(40);
            context.keyboardType('o');
            await (0, async_js_1.timeout)(40);
            // The provider is not called
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), []);
            await (0, async_js_1.timeout)(400);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(1,4)', text: 'foo', triggerKind: 0, }
            ]);
            provider.assertNotCalledTwiceWithin50ms();
        });
    });
    test('Backspace is debounced', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider, inlineSuggest: { enabled: true } }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('foo');
            provider.setReturnValue({ insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 4) });
            await (0, async_js_1.timeout)(1000);
            for (let j = 0; j < 2; j++) {
                for (let i = 0; i < 3; i++) {
                    context.leftDelete();
                    await (0, async_js_1.timeout)(5);
                }
                context.keyboardType('bar');
            }
            await (0, async_js_1.timeout)(400);
            provider.assertNotCalledTwiceWithin50ms();
        });
    });
    suite('Forward Stability', () => {
        test('Typing agrees', async function () {
            // The user types the text as suggested and the provider is forward-stable
            const provider = new utils_js_2.MockInlineCompletionsProvider();
            await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
                provider.setReturnValue({ insertText: 'foobar', });
                context.keyboardType('foo');
                model.trigger();
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                    { position: '(1,4)', text: 'foo', triggerKind: 0, }
                ]);
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', 'foo[bar]']);
                context.keyboardType('b');
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), (['foob[ar]']));
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                    { position: '(1,5)', text: 'foob', triggerKind: 0, }
                ]);
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), []);
                context.keyboardType('a');
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), (['fooba[r]']));
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                    { position: '(1,6)', text: 'fooba', triggerKind: 0, }
                ]);
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), []);
            });
        });
        async function setupScenario({ editor, editorViewModel, model, context, store }, provider) {
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['']);
            provider.setReturnValue({ insertText: 'foo bar' });
            context.keyboardType('f');
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(10000);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([{ position: '(1,2)', triggerKind: 1, text: 'f' }]));
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), (['f[oo bar]']));
            provider.setReturnValue({ insertText: 'foo baz' });
            await (0, async_js_1.timeout)(10000);
        }
        test('Support forward instability', async function () {
            // The user types the text as suggested and the provider reports a different suggestion.
            const provider = new utils_js_2.MockInlineCompletionsProvider();
            await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async (ctx) => {
                await setupScenario(ctx, provider);
                ctx.context.keyboardType('o');
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), ['fo[o bar]']);
                await (0, async_js_1.timeout)(10000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                    { position: '(1,3)', text: 'fo', triggerKind: 0, }
                ]);
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), ['fo[o baz]']);
            });
        });
        test('when accepting word by word', async function () {
            // The user types the text as suggested and the provider reports a different suggestion.
            // Even when triggering explicitly, we want to keep the suggestion.
            const provider = new utils_js_2.MockInlineCompletionsProvider();
            await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async (ctx) => {
                await setupScenario(ctx, provider);
                await ctx.model.acceptNextWord();
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), (['foo[ bar]']));
                await (0, async_js_1.timeout)(10000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([{ position: '(1,4)', triggerKind: 0, text: 'foo' }]));
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), ([]));
                await ctx.model.triggerExplicitly(); // reset to provider truth
                await (0, async_js_1.timeout)(10000);
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), ([]));
            });
        });
        test('when accepting undo', async function () {
            // The user types the text as suggested and the provider reports a different suggestion.
            const provider = new utils_js_2.MockInlineCompletionsProvider();
            await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async (ctx) => {
                await setupScenario(ctx, provider);
                await ctx.model.acceptNextWord();
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), (['foo[ bar]']));
                await (0, async_js_1.timeout)(10000);
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), ([]));
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([{ position: '(1,4)', triggerKind: 0, text: 'foo' }]));
                await ctx.editor.getModel().undo();
                await (0, async_js_1.timeout)(10000);
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), (['f[oo bar]']));
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([{ position: '(1,2)', triggerKind: 0, text: 'f' }]));
                await ctx.editor.getModel().redo();
                await (0, async_js_1.timeout)(10000);
                assert_1.default.deepStrictEqual(ctx.context.getAndClearViewStates(), (['foo[ bar]']));
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([{ position: '(1,4)', triggerKind: 0, text: 'foo' }]));
            });
        });
        test('Support backward instability', async function () {
            // The user deletes text and the suggestion changes
            const provider = new utils_js_2.MockInlineCompletionsProvider();
            await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
                context.keyboardType('fooba');
                provider.setReturnValue({ insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 6) });
                model.triggerExplicitly();
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                    { position: '(1,6)', text: 'fooba', triggerKind: 1, }
                ]);
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ['', 'fooba[r]']);
                provider.setReturnValue({ insertText: 'foobaz', range: new range_js_1.Range(1, 1, 1, 5) });
                context.leftDelete();
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                    { position: '(1,5)', text: 'foob', triggerKind: 0, }
                ]);
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), [
                    'foob[ar]',
                    'foob[az]'
                ]);
            });
        });
        test('Push item to preserve to front', async function () {
            const provider = new utils_js_2.MockInlineCompletionsProvider(true);
            await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
                provider.setReturnValue({ insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 4) });
                context.keyboardType('foo');
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([
                    {
                        position: '(1,4)',
                        triggerKind: 0,
                        text: 'foo'
                    }
                ]));
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ([
                    '',
                    'foo[bar]'
                ]));
                provider.setReturnValues([{ insertText: 'foobar1', range: new range_js_1.Range(1, 1, 1, 4) }, { insertText: 'foobar', range: new range_js_1.Range(1, 1, 1, 4) }]);
                await model.triggerExplicitly();
                await (0, async_js_1.timeout)(1000);
                assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([
                    {
                        position: '(1,4)',
                        triggerKind: 1,
                        text: 'foo'
                    }
                ]));
                assert_1.default.deepStrictEqual(context.getAndClearViewStates(), ([]));
            });
        });
    });
    test('No race conditions', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider, }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('h');
            provider.setReturnValue({ insertText: 'helloworld', range: new range_js_1.Range(1, 1, 1, 2) }, 1000);
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1030);
            context.keyboardType('ello');
            provider.setReturnValue({ insertText: 'helloworld', range: new range_js_1.Range(1, 1, 1, 6) }, 1000);
            // after 20ms: Inline completion provider answers back
            // after 50ms: Debounce is triggered
            await (0, async_js_1.timeout)(2000);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), [
                '',
                'hello[world]',
            ]);
        });
    });
    test('Do not reuse cache from previous session (#132516)', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider, inlineSuggest: { enabled: true } }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('hello\n');
            context.cursorLeft();
            context.keyboardType('x');
            context.leftDelete();
            provider.setReturnValue({ insertText: 'helloworld', range: new range_js_1.Range(1, 1, 1, 6) }, 1000);
            await (0, async_js_1.timeout)(2000);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                {
                    position: '(1,6)',
                    text: 'hello\n',
                    triggerKind: 0,
                }
            ]);
            provider.setReturnValue({ insertText: 'helloworld', range: new range_js_1.Range(2, 1, 2, 6) }, 1000);
            context.cursorDown();
            context.keyboardType('hello');
            await (0, async_js_1.timeout)(40);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), []);
            // Update ghost text
            context.keyboardType('w');
            context.leftDelete();
            await (0, async_js_1.timeout)(2000);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), [
                { position: '(2,6)', triggerKind: 0, text: 'hello\nhello' },
            ]);
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), [
                '',
                'hello[world]\n',
                'hello\n',
                'hello\nhello[world]',
            ]);
        });
    });
    test('Additional Text Edits', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('buzz\nbaz');
            provider.setReturnValue({
                insertText: 'bazz',
                range: new range_js_1.Range(2, 1, 2, 4),
                additionalTextEdits: [{
                        range: new range_js_1.Range(1, 1, 1, 5),
                        text: 'bla'
                    }],
            });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            model.accept(editor);
            assert_1.default.deepStrictEqual(provider.getAndClearCallHistory(), ([{ position: '(2,4)', triggerKind: 1, text: 'buzz\nbaz' }]));
            assert_1.default.deepStrictEqual(context.getAndClearViewStates(), [
                '',
                'buzz\nbaz[z]',
                'bla\nbazz',
            ]);
        });
    });
});
suite('Multi Cursor Support', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Basic', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('console\nconsole\n');
            editor.setSelections([
                new selection_js_1.Selection(1, 1000, 1, 1000),
                new selection_js_1.Selection(2, 1000, 2, 1000),
            ]);
            provider.setReturnValue({
                insertText: 'console.log("hello");',
                range: new range_js_1.Range(1, 1, 1, 1000),
            });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            model.accept(editor);
            assert_1.default.deepStrictEqual(editor.getValue(), [
                `console.log("hello");`,
                `console.log("hello");`,
                ``
            ].join('\n'));
        });
    });
    test('Multi Part', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('console.log()\nconsole.log\n');
            editor.setSelections([
                new selection_js_1.Selection(1, 12, 1, 12),
                new selection_js_1.Selection(2, 1000, 2, 1000),
            ]);
            provider.setReturnValue({
                insertText: 'console.log("hello");',
                range: new range_js_1.Range(1, 1, 1, 1000),
            });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            model.accept(editor);
            assert_1.default.deepStrictEqual(editor.getValue(), [
                `console.log("hello");`,
                `console.log`,
                ``
            ].join('\n'));
        });
    });
    test('Multi Part and Different Cursor Columns', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('console.log()\nconsole.warn\n');
            editor.setSelections([
                new selection_js_1.Selection(1, 12, 1, 12),
                new selection_js_1.Selection(2, 14, 2, 14),
            ]);
            provider.setReturnValue({
                insertText: 'console.log("hello");',
                range: new range_js_1.Range(1, 1, 1, 1000),
            });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            model.accept(editor);
            assert_1.default.deepStrictEqual(editor.getValue(), [
                `console.log("hello");`,
                `console.warn`,
                ``
            ].join('\n'));
        });
    });
    async function acceptNextWord(model, editor, timesToAccept = 1) {
        for (let i = 0; i < timesToAccept; i++) {
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            await model.acceptNextWord();
        }
    }
    test('Basic Partial Completion', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('let\nlet\n');
            editor.setSelections([
                new selection_js_1.Selection(1, 1000, 1, 1000),
                new selection_js_1.Selection(2, 1000, 2, 1000),
            ]);
            provider.setReturnValue({
                insertText: `let a = 'some word'; `,
                range: new range_js_1.Range(1, 1, 1, 1000),
            });
            await acceptNextWord(model, editor, 2);
            assert_1.default.deepStrictEqual(editor.getValue(), [
                `let a`,
                `let a`,
                ``
            ].join('\n'));
        });
    });
    test('Partial Multi-Part Completion', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType('for ()\nfor \n');
            editor.setSelections([
                new selection_js_1.Selection(1, 5, 1, 5),
                new selection_js_1.Selection(2, 1000, 2, 1000),
            ]);
            provider.setReturnValue({
                insertText: `for (let i = 0; i < 10; i++) {`,
                range: new range_js_1.Range(1, 1, 1, 1000),
            });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            await acceptNextWord(model, editor, 3);
            assert_1.default.deepStrictEqual(editor.getValue(), [
                `for (let i)`,
                `for `,
                ``
            ].join('\n'));
        });
    });
    test('Partial Mutli-Part and Different Cursor Columns Completion', async function () {
        const provider = new utils_js_2.MockInlineCompletionsProvider();
        await (0, utils_js_2.withAsyncTestCodeEditorAndInlineCompletionsModel)('', { fakeClock: true, provider }, async ({ editor, editorViewModel, model, context }) => {
            context.keyboardType(`console.log()\nconsole.warnnnn\n`);
            editor.setSelections([
                new selection_js_1.Selection(1, 12, 1, 12),
                new selection_js_1.Selection(2, 16, 2, 16),
            ]);
            provider.setReturnValue({
                insertText: `console.log("hello" + " " + "world");`,
                range: new range_js_1.Range(1, 1, 1, 1000),
            });
            model.triggerExplicitly();
            await (0, async_js_1.timeout)(1000);
            await acceptNextWord(model, editor, 4);
            assert_1.default.deepStrictEqual(editor.getValue(), [
                `console.log("hello" + )`,
                `console.warnnnn`,
                ``
            ].join('\n'));
        });
    });
});
