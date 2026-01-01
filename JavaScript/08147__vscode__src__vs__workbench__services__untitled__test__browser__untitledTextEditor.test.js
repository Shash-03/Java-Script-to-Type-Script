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
const uri_js_1 = require("../../../../../base/common/uri.js");
const path_js_1 = require("../../../../../base/common/path.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const textfiles_js_1 = require("../../../textfile/common/textfiles.js");
const modesRegistry_js_1 = require("../../../../../editor/common/languages/modesRegistry.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const untitledTextEditorInput_js_1 = require("../../common/untitledTextEditorInput.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const editor_js_1 = require("../../../../common/editor.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const stream_js_1 = require("../../../../../base/common/stream.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const languageDetectionWorkerService_js_1 = require("../../../languageDetection/common/languageDetectionWorkerService.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const async_js_1 = require("../../../../../base/common/async.js");
suite('Untitled text editors', () => {
    class TestUntitledTextEditorInput extends untitledTextEditorInput_js_1.UntitledTextEditorInput {
        getModel() { return this.model; }
    }
    const disposables = new lifecycle_js_1.DisposableStore();
    let instantiationService;
    let accessor;
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        disposables.add(accessor.untitledTextEditorService);
    });
    teardown(() => {
        disposables.clear();
    });
    test('basics', async () => {
        const service = accessor.untitledTextEditorService;
        const workingCopyService = accessor.workingCopyService;
        const events = [];
        disposables.add(service.onDidCreate(model => {
            events.push(model);
        }));
        const input1 = instantiationService.createInstance(TestUntitledTextEditorInput, service.create());
        await input1.resolve();
        assert_1.default.strictEqual(service.get(input1.resource), input1.getModel());
        assert_1.default.ok(!accessor.untitledTextEditorService.isUntitledWithAssociatedResource(input1.resource));
        assert_1.default.strictEqual(events.length, 1);
        assert_1.default.strictEqual(events[0].resource.toString(), input1.getModel().resource.toString());
        assert_1.default.ok(service.get(input1.resource));
        assert_1.default.ok(!service.get(uri_js_1.URI.file('testing')));
        assert_1.default.ok(input1.hasCapability(editor_js_1.EditorInputCapabilities.Untitled));
        assert_1.default.ok(!input1.hasCapability(editor_js_1.EditorInputCapabilities.Readonly));
        assert_1.default.ok(!input1.isReadonly());
        assert_1.default.ok(!input1.hasCapability(editor_js_1.EditorInputCapabilities.Singleton));
        assert_1.default.ok(!input1.hasCapability(editor_js_1.EditorInputCapabilities.RequiresTrust));
        assert_1.default.ok(!input1.hasCapability(editor_js_1.EditorInputCapabilities.Scratchpad));
        const input2 = instantiationService.createInstance(TestUntitledTextEditorInput, service.create());
        assert_1.default.strictEqual(service.get(input2.resource), input2.getModel());
        // toUntyped()
        const untypedInput = input1.toUntyped({ preserveViewState: 0 });
        assert_1.default.strictEqual(untypedInput.forceUntitled, true);
        // get()
        assert_1.default.strictEqual(service.get(input1.resource), input1.getModel());
        assert_1.default.strictEqual(service.get(input2.resource), input2.getModel());
        // revert()
        await input1.revert(0);
        assert_1.default.ok(input1.isDisposed());
        assert_1.default.ok(!service.get(input1.resource));
        // dirty
        const model = await input2.resolve();
        assert_1.default.strictEqual(await service.resolve({ untitledResource: input2.resource }), model);
        assert_1.default.ok(service.get(model.resource));
        assert_1.default.strictEqual(events.length, 2);
        assert_1.default.strictEqual(events[1].resource.toString(), input2.resource.toString());
        assert_1.default.ok(!input2.isDirty());
        const resourcePromise = awaitDidChangeDirty(accessor.untitledTextEditorService);
        model.textEditorModel?.setValue('foo bar');
        const resource = await resourcePromise;
        assert_1.default.strictEqual(resource.toString(), input2.resource.toString());
        assert_1.default.ok(input2.isDirty());
        const dirtyUntypedInput = input2.toUntyped({ preserveViewState: 0 });
        assert_1.default.strictEqual(dirtyUntypedInput.contents, 'foo bar');
        assert_1.default.strictEqual(dirtyUntypedInput.resource, undefined);
        const dirtyUntypedInputWithResource = input2.toUntyped({ preserveViewState: 0, preserveResource: true });
        assert_1.default.strictEqual(dirtyUntypedInputWithResource.contents, 'foo bar');
        assert_1.default.strictEqual(dirtyUntypedInputWithResource?.resource?.toString(), input2.resource.toString());
        const dirtyUntypedInputWithoutContent = input2.toUntyped();
        assert_1.default.strictEqual(dirtyUntypedInputWithoutContent.resource?.toString(), input2.resource.toString());
        assert_1.default.strictEqual(dirtyUntypedInputWithoutContent.contents, undefined);
        assert_1.default.ok(workingCopyService.isDirty(input2.resource));
        assert_1.default.strictEqual(workingCopyService.dirtyCount, 1);
        await input1.revert(0);
        await input2.revert(0);
        assert_1.default.ok(!service.get(input1.resource));
        assert_1.default.ok(!service.get(input2.resource));
        assert_1.default.ok(!input2.isDirty());
        assert_1.default.ok(!model.isDirty());
        assert_1.default.ok(!workingCopyService.isDirty(input2.resource));
        assert_1.default.strictEqual(workingCopyService.dirtyCount, 0);
        await input1.revert(0);
        assert_1.default.ok(input1.isDisposed());
        assert_1.default.ok(!service.get(input1.resource));
        input2.dispose();
        assert_1.default.ok(!service.get(input2.resource));
    });
    function awaitDidChangeDirty(service) {
        return new Promise(resolve => {
            const listener = service.onDidChangeDirty(async (model) => {
                listener.dispose();
                resolve(model.resource);
            });
        });
    }
    test('associated resource is dirty', async () => {
        const service = accessor.untitledTextEditorService;
        const file = uri_js_1.URI.file((0, path_js_1.join)('C:\\', '/foo/file.txt'));
        let onDidChangeDirtyModel = undefined;
        disposables.add(service.onDidChangeDirty(model => {
            onDidChangeDirtyModel = model;
        }));
        const model = disposables.add(service.create({ associatedResource: file }));
        assert_1.default.ok(accessor.untitledTextEditorService.isUntitledWithAssociatedResource(model.resource));
        const untitled = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, model));
        assert_1.default.ok(untitled.isDirty());
        assert_1.default.strictEqual(model, onDidChangeDirtyModel);
        const resolvedModel = await untitled.resolve();
        assert_1.default.ok(resolvedModel.hasAssociatedFilePath);
        assert_1.default.strictEqual(untitled.isDirty(), true);
    });
    test('no longer dirty when content gets empty (not with associated resource)', async () => {
        const service = accessor.untitledTextEditorService;
        const workingCopyService = accessor.workingCopyService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        // dirty
        const model = disposables.add(await input.resolve());
        model.textEditorModel?.setValue('foo bar');
        assert_1.default.ok(model.isDirty());
        assert_1.default.ok(workingCopyService.isDirty(model.resource, model.typeId));
        model.textEditorModel?.setValue('');
        assert_1.default.ok(!model.isDirty());
        assert_1.default.ok(!workingCopyService.isDirty(model.resource, model.typeId));
    });
    test('via create options', async () => {
        const service = accessor.untitledTextEditorService;
        const input1 = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        const model1 = disposables.add(await input1.resolve());
        model1.textEditorModel.setValue('foo bar');
        assert_1.default.ok(model1.isDirty());
        model1.textEditorModel.setValue('');
        assert_1.default.ok(!model1.isDirty());
        const input2 = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create({ initialValue: 'Hello World' })));
        const model2 = disposables.add(await input2.resolve());
        assert_1.default.strictEqual((0, textfiles_js_1.snapshotToString)(model2.createSnapshot()), 'Hello World');
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, disposables.add(service.create())));
        const input3 = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create({ untitledResource: input.resource })));
        const model3 = disposables.add(await input3.resolve());
        assert_1.default.strictEqual(model3.resource.toString(), input.resource.toString());
        const file = uri_js_1.URI.file((0, path_js_1.join)('C:\\', '/foo/file44.txt'));
        const input4 = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create({ associatedResource: file })));
        const model4 = disposables.add(await input4.resolve());
        assert_1.default.ok(model4.hasAssociatedFilePath);
        assert_1.default.ok(model4.isDirty());
    });
    test('associated path remains dirty when content gets empty', async () => {
        const service = accessor.untitledTextEditorService;
        const file = uri_js_1.URI.file((0, path_js_1.join)('C:\\', '/foo/file.txt'));
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create({ associatedResource: file })));
        // dirty
        const model = disposables.add(await input.resolve());
        model.textEditorModel?.setValue('foo bar');
        assert_1.default.ok(model.isDirty());
        model.textEditorModel?.setValue('');
        assert_1.default.ok(model.isDirty());
    });
    test('initial content is dirty', async () => {
        const service = accessor.untitledTextEditorService;
        const workingCopyService = accessor.workingCopyService;
        const untitled = disposables.add(instantiationService.createInstance(TestUntitledTextEditorInput, service.create({ initialValue: 'Hello World' })));
        assert_1.default.ok(untitled.isDirty());
        const backup = (await untitled.getModel().backup(cancellation_js_1.CancellationToken.None)).content;
        if ((0, stream_js_1.isReadableStream)(backup)) {
            const value = await (0, buffer_js_1.streamToBuffer)(backup);
            assert_1.default.strictEqual(value.toString(), 'Hello World');
        }
        else if ((0, stream_js_1.isReadable)(backup)) {
            const value = (0, buffer_js_1.readableToBuffer)(backup);
            assert_1.default.strictEqual(value.toString(), 'Hello World');
        }
        else {
            assert_1.default.fail('Missing untitled backup');
        }
        // dirty
        const model = disposables.add(await untitled.resolve());
        assert_1.default.ok(model.isDirty());
        assert_1.default.strictEqual(workingCopyService.dirtyCount, 1);
    });
    test('created with files.defaultLanguage setting', () => {
        const defaultLanguage = 'javascript';
        const config = accessor.testConfigurationService;
        config.setUserConfiguration('files', { 'defaultLanguage': defaultLanguage });
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(service.create());
        assert_1.default.strictEqual(input.getLanguageId(), defaultLanguage);
        config.setUserConfiguration('files', { 'defaultLanguage': undefined });
    });
    test('created with files.defaultLanguage setting (${activeEditorLanguage})', async () => {
        const config = accessor.testConfigurationService;
        config.setUserConfiguration('files', { 'defaultLanguage': '${activeEditorLanguage}' });
        accessor.editorService.activeTextEditorLanguageId = 'typescript';
        const service = accessor.untitledTextEditorService;
        const model = disposables.add(service.create());
        assert_1.default.strictEqual(model.getLanguageId(), 'typescript');
        config.setUserConfiguration('files', { 'defaultLanguage': undefined });
        accessor.editorService.activeTextEditorLanguageId = undefined;
    });
    test('created with language overrides files.defaultLanguage setting', () => {
        const language = 'typescript';
        const defaultLanguage = 'javascript';
        const config = accessor.testConfigurationService;
        config.setUserConfiguration('files', { 'defaultLanguage': defaultLanguage });
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(service.create({ languageId: language }));
        assert_1.default.strictEqual(input.getLanguageId(), language);
        config.setUserConfiguration('files', { 'defaultLanguage': undefined });
    });
    test('can change language afterwards', async () => {
        const languageId = 'untitled-input-test';
        disposables.add(accessor.languageService.registerLanguage({
            id: languageId,
        }));
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create({ languageId: languageId })));
        assert_1.default.strictEqual(input.getLanguageId(), languageId);
        const model = disposables.add(await input.resolve());
        assert_1.default.strictEqual(model.getLanguageId(), languageId);
        input.setLanguageId(modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID);
        assert_1.default.strictEqual(input.getLanguageId(), modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID);
    });
    test('remembers that language was set explicitly', async () => {
        const language = 'untitled-input-test';
        disposables.add(accessor.languageService.registerLanguage({
            id: language,
        }));
        const service = accessor.untitledTextEditorService;
        const model = disposables.add(service.create());
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, model));
        assert_1.default.ok(!input.hasLanguageSetExplicitly);
        input.setLanguageId(modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID);
        assert_1.default.ok(input.hasLanguageSetExplicitly);
        assert_1.default.strictEqual(input.getLanguageId(), modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID);
    });
    // Issue #159202
    test('remembers that language was set explicitly if set by another source (i.e. ModelService)', async () => {
        const language = 'untitled-input-test';
        disposables.add(accessor.languageService.registerLanguage({
            id: language,
        }));
        const service = accessor.untitledTextEditorService;
        const model = disposables.add(service.create());
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, model));
        disposables.add(await input.resolve());
        assert_1.default.ok(!input.hasLanguageSetExplicitly);
        model.textEditorModel.setLanguage(accessor.languageService.createById(language));
        assert_1.default.ok(input.hasLanguageSetExplicitly);
        assert_1.default.strictEqual(model.getLanguageId(), language);
    });
    test('Language is not set explicitly if set by language detection source', async () => {
        const language = 'untitled-input-test';
        disposables.add(accessor.languageService.registerLanguage({
            id: language,
        }));
        const service = accessor.untitledTextEditorService;
        const model = disposables.add(service.create());
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, model));
        await input.resolve();
        assert_1.default.ok(!input.hasLanguageSetExplicitly);
        model.textEditorModel.setLanguage(accessor.languageService.createById(language), 
        // This is really what this is testing
        languageDetectionWorkerService_js_1.LanguageDetectionLanguageEventSource);
        assert_1.default.ok(!input.hasLanguageSetExplicitly);
        assert_1.default.strictEqual(model.getLanguageId(), language);
    });
    test('service#onDidChangeEncoding', async () => {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        disposables.add(service.onDidChangeEncoding(model => {
            counter++;
            assert_1.default.strictEqual(model.resource.toString(), input.resource.toString());
        }));
        // encoding
        const model = disposables.add(await input.resolve());
        await model.setEncoding('utf16');
        assert_1.default.strictEqual(counter, 1);
    });
    test('service#onDidChangeLabel', async () => {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        disposables.add(service.onDidChangeLabel(model => {
            counter++;
            assert_1.default.strictEqual(model.resource.toString(), input.resource.toString());
        }));
        // label
        const model = disposables.add(await input.resolve());
        model.textEditorModel?.setValue('Foo Bar');
        assert_1.default.strictEqual(counter, 1);
    });
    test('service#onWillDispose', async () => {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        disposables.add(service.onWillDispose(model => {
            counter++;
            assert_1.default.strictEqual(model.resource.toString(), input.resource.toString());
        }));
        const model = disposables.add(await input.resolve());
        assert_1.default.strictEqual(counter, 0);
        model.dispose();
        assert_1.default.strictEqual(counter, 1);
    });
    test('service#getValue', async () => {
        const service = accessor.untitledTextEditorService;
        const input1 = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        const model1 = disposables.add(await input1.resolve());
        model1.textEditorModel.setValue('foo bar');
        assert_1.default.strictEqual(service.getValue(model1.resource), 'foo bar');
        model1.dispose();
        // When a model doesn't exist, it should return undefined
        assert_1.default.strictEqual(service.getValue(uri_js_1.URI.parse('https://www.microsoft.com')), undefined);
    });
    test('model#onDidChangeContent', async function () {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        const model = disposables.add(await input.resolve());
        disposables.add(model.onDidChangeContent(() => counter++));
        model.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(counter, 1, 'Dirty model should trigger event');
        model.textEditorModel?.setValue('bar');
        assert_1.default.strictEqual(counter, 2, 'Content change when dirty should trigger event');
        model.textEditorModel?.setValue('');
        assert_1.default.strictEqual(counter, 3, 'Manual revert should trigger event');
        model.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(counter, 4, 'Dirty model should trigger event');
    });
    test('model#onDidRevert and input disposed when reverted', async function () {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        const model = disposables.add(await input.resolve());
        disposables.add(model.onDidRevert(() => counter++));
        model.textEditorModel?.setValue('foo');
        await model.revert();
        assert_1.default.ok(input.isDisposed());
        assert_1.default.ok(counter === 1);
    });
    test('model#onDidChangeName and input name', async function () {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        let model = disposables.add(await input.resolve());
        disposables.add(model.onDidChangeName(() => counter++));
        model.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(input.getName(), 'foo');
        assert_1.default.strictEqual(model.name, 'foo');
        assert_1.default.strictEqual(counter, 1);
        model.textEditorModel?.setValue('bar');
        assert_1.default.strictEqual(input.getName(), 'bar');
        assert_1.default.strictEqual(model.name, 'bar');
        assert_1.default.strictEqual(counter, 2);
        model.textEditorModel?.setValue('');
        assert_1.default.strictEqual(input.getName(), 'Untitled-1');
        assert_1.default.strictEqual(model.name, 'Untitled-1');
        model.textEditorModel?.setValue('        ');
        assert_1.default.strictEqual(input.getName(), 'Untitled-1');
        assert_1.default.strictEqual(model.name, 'Untitled-1');
        model.textEditorModel?.setValue('([]}'); // require actual words
        assert_1.default.strictEqual(input.getName(), 'Untitled-1');
        assert_1.default.strictEqual(model.name, 'Untitled-1');
        model.textEditorModel?.setValue('([]}hello   '); // require actual words
        assert_1.default.strictEqual(input.getName(), '([]}hello');
        assert_1.default.strictEqual(model.name, '([]}hello');
        model.textEditorModel?.setValue('12345678901234567890123456789012345678901234567890'); // trimmed at 40chars max
        assert_1.default.strictEqual(input.getName(), '1234567890123456789012345678901234567890');
        assert_1.default.strictEqual(model.name, '1234567890123456789012345678901234567890');
        model.textEditorModel?.setValue('123456789012345678901234567890123456789🌞'); // do not break grapehems (#111235)
        assert_1.default.strictEqual(input.getName(), '123456789012345678901234567890123456789');
        assert_1.default.strictEqual(model.name, '123456789012345678901234567890123456789');
        model.textEditorModel?.setValue('hello\u202Eworld'); // do not allow RTL in names (#190133)
        assert_1.default.strictEqual(input.getName(), 'helloworld');
        assert_1.default.strictEqual(model.name, 'helloworld');
        assert_1.default.strictEqual(counter, 7);
        model.textEditorModel?.setValue('Hello\nWorld');
        assert_1.default.strictEqual(counter, 8);
        function createSingleEditOp(text, positionLineNumber, positionColumn, selectionLineNumber = positionLineNumber, selectionColumn = positionColumn) {
            const range = new range_js_1.Range(selectionLineNumber, selectionColumn, positionLineNumber, positionColumn);
            return {
                range,
                text,
                forceMoveMarkers: false
            };
        }
        model.textEditorModel?.applyEdits([createSingleEditOp('hello', 2, 2)]);
        assert_1.default.strictEqual(counter, 8); // change was not on first line
        input.dispose();
        model.dispose();
        const inputWithContents = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create({ initialValue: 'Foo' })));
        model = disposables.add(await inputWithContents.resolve());
        assert_1.default.strictEqual(inputWithContents.getName(), 'Foo');
    });
    test('model#onDidChangeDirty', async function () {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        const model = disposables.add(await input.resolve());
        disposables.add(model.onDidChangeDirty(() => counter++));
        model.textEditorModel?.setValue('foo');
        assert_1.default.strictEqual(counter, 1, 'Dirty model should trigger event');
        model.textEditorModel?.setValue('bar');
        assert_1.default.strictEqual(counter, 1, 'Another change does not fire event');
    });
    test('model#onDidChangeEncoding', async function () {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        let counter = 0;
        const model = disposables.add(await input.resolve());
        disposables.add(model.onDidChangeEncoding(() => counter++));
        await model.setEncoding('utf16');
        assert_1.default.strictEqual(counter, 1, 'Dirty model should trigger event');
        await model.setEncoding('utf16');
        assert_1.default.strictEqual(counter, 1, 'Another change to same encoding does not fire event');
    });
    test('canDispose with dirty model', async function () {
        const service = accessor.untitledTextEditorService;
        const input = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        const model = disposables.add(await input.resolve());
        model.textEditorModel?.setValue('foo');
        const canDisposePromise = service.canDispose(model);
        assert_1.default.ok(canDisposePromise instanceof Promise);
        let canDispose = false;
        (async () => {
            canDispose = await canDisposePromise;
        })();
        assert_1.default.strictEqual(canDispose, false);
        model.revert({ soft: true });
        await (0, async_js_1.timeout)(0);
        assert_1.default.strictEqual(canDispose, true);
        const canDispose2 = service.canDispose(model);
        assert_1.default.strictEqual(canDispose2, true);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
