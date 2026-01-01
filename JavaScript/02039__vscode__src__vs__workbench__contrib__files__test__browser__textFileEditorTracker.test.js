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
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const editor_js_1 = require("../../../../common/editor.js");
const editorService_js_1 = require("../../../../services/editor/browser/editorService.js");
const editorGroupsService_js_1 = require("../../../../services/editor/common/editorGroupsService.js");
const editorService_js_2 = require("../../../../services/editor/common/editorService.js");
const filesConfigurationService_js_1 = require("../../../../services/filesConfiguration/common/filesConfigurationService.js");
const textfiles_js_1 = require("../../../../services/textfile/common/textfiles.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const textFileEditorTracker_js_1 = require("../../browser/editors/textFileEditorTracker.js");
const files_js_2 = require("../../common/files.js");
suite('Files - TextFileEditorTracker', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    class TestTextFileEditorTracker extends textFileEditorTracker_js_1.TextFileEditorTracker {
        getDirtyTextFileTrackerDelay() {
            return 5; // encapsulated in a method for tests to override
        }
    }
    setup(() => {
        disposables.add((0, workbenchTestServices_js_1.registerTestFileEditor)());
        disposables.add((0, workbenchTestServices_js_1.registerTestResourceEditor)());
    });
    teardown(() => {
        disposables.clear();
    });
    async function createTracker(autoSaveEnabled = false) {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        const configurationService = new testConfigurationService_js_1.TestConfigurationService();
        if (autoSaveEnabled) {
            configurationService.setUserConfiguration('files', { autoSave: 'afterDelay', autoSaveDelay: 1 });
        }
        else {
            configurationService.setUserConfiguration('files', { autoSave: 'off', autoSaveDelay: 1 });
        }
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        const fileService = disposables.add(new workbenchTestServices_js_2.TestFileService());
        instantiationService.stub(filesConfigurationService_js_1.IFilesConfigurationService, disposables.add(new workbenchTestServices_js_1.TestFilesConfigurationService(instantiationService.createInstance(mockKeybindingService_js_1.MockContextKeyService), configurationService, new workbenchTestServices_js_2.TestContextService(testWorkspace_js_1.TestWorkspace), workbenchTestServices_js_1.TestEnvironmentService, disposables.add(new uriIdentityService_js_1.UriIdentityService(fileService)), fileService, new workbenchTestServices_js_2.TestMarkerService(), new workbenchTestServices_js_1.TestTextResourceConfigurationService(configurationService))));
        const part = await (0, workbenchTestServices_js_1.createEditorPart)(instantiationService, disposables);
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, part);
        const editorService = disposables.add(instantiationService.createInstance(editorService_js_1.EditorService, undefined));
        disposables.add(editorService);
        instantiationService.stub(editorService_js_2.IEditorService, editorService);
        const accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        disposables.add(accessor.textFileService.files);
        disposables.add(instantiationService.createInstance(TestTextFileEditorTracker));
        const cleanup = async () => {
            await (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
            part.dispose();
        };
        return { accessor, cleanup };
    }
    test('file change event updates model', async function () {
        const { accessor, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const model = await accessor.textFileService.files.resolve(resource);
        disposables.add(model);
        model.textEditorModel.setValue('Super Good');
        assert_1.default.strictEqual((0, textfiles_js_1.snapshotToString)(model.createSnapshot()), 'Super Good');
        await model.save();
        // change event (watcher)
        accessor.fileService.fireFileChanges(new files_js_1.FileChangesEvent([{ resource, type: files_js_1.FileChangeType.UPDATED }], false));
        await (0, async_js_1.timeout)(0); // due to event updating model async
        assert_1.default.strictEqual((0, textfiles_js_1.snapshotToString)(model.createSnapshot()), 'Hello Html');
        await cleanup();
    });
    test('dirty text file model opens as editor', async function () {
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await testDirtyTextFileModelOpensEditorDependingOnAutoSaveSetting(resource, false, false);
    });
    test('dirty text file model does not open as editor if autosave is ON', async function () {
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await testDirtyTextFileModelOpensEditorDependingOnAutoSaveSetting(resource, true, false);
    });
    test('dirty text file model opens as editor when save fails', async function () {
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await testDirtyTextFileModelOpensEditorDependingOnAutoSaveSetting(resource, false, true);
    });
    test('dirty text file model opens as editor when save fails if autosave is ON', async function () {
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await testDirtyTextFileModelOpensEditorDependingOnAutoSaveSetting(resource, true, true);
    });
    async function testDirtyTextFileModelOpensEditorDependingOnAutoSaveSetting(resource, autoSave, error) {
        const { accessor, cleanup } = await createTracker(autoSave);
        assert_1.default.ok(!accessor.editorService.isOpened({ resource, typeId: files_js_2.FILE_EDITOR_INPUT_ID, editorId: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id }));
        if (error) {
            accessor.textFileService.setWriteErrorOnce(new files_js_1.FileOperationError('fail to write', files_js_1.FileOperationResult.FILE_OTHER_ERROR));
        }
        const model = await accessor.textFileService.files.resolve(resource);
        disposables.add(model);
        model.textEditorModel.setValue('Super Good');
        if (autoSave) {
            await model.save();
            await (0, async_js_1.timeout)(10);
            if (error) {
                assert_1.default.ok(accessor.editorService.isOpened({ resource, typeId: files_js_2.FILE_EDITOR_INPUT_ID, editorId: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id }));
            }
            else {
                assert_1.default.ok(!accessor.editorService.isOpened({ resource, typeId: files_js_2.FILE_EDITOR_INPUT_ID, editorId: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id }));
            }
        }
        else {
            await awaitEditorOpening(accessor.editorService);
            assert_1.default.ok(accessor.editorService.isOpened({ resource, typeId: files_js_2.FILE_EDITOR_INPUT_ID, editorId: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id }));
        }
        await cleanup();
    }
    test('dirty untitled text file model opens as editor', function () {
        return testUntitledEditor(false);
    });
    test('dirty untitled text file model opens as editor - autosave ON', function () {
        return testUntitledEditor(true);
    });
    async function testUntitledEditor(autoSaveEnabled) {
        const { accessor, cleanup } = await createTracker(autoSaveEnabled);
        const untitledTextEditor = await accessor.textEditorService.resolveTextEditor({ resource: undefined, forceUntitled: true });
        const model = disposables.add(await untitledTextEditor.resolve());
        assert_1.default.ok(!accessor.editorService.isOpened(untitledTextEditor));
        model.textEditorModel?.setValue('Super Good');
        await awaitEditorOpening(accessor.editorService);
        assert_1.default.ok(accessor.editorService.isOpened(untitledTextEditor));
        await cleanup();
    }
    function awaitEditorOpening(editorService) {
        return event_js_1.Event.toPromise(event_js_1.Event.once(editorService.onDidActiveEditorChange));
    }
    test('non-dirty files reload on window focus', async function () {
        const { accessor, cleanup } = await createTracker();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor(await accessor.textEditorService.resolveTextEditor({ resource, options: { override: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id } }));
        accessor.hostService.setFocus(false);
        accessor.hostService.setFocus(true);
        await awaitModelResolveEvent(accessor.textFileService, resource);
        await cleanup();
    });
    function awaitModelResolveEvent(textFileService, resource) {
        return new Promise(resolve => {
            const listener = textFileService.files.onDidResolve(e => {
                if ((0, resources_js_1.isEqual)(e.model.resource, resource)) {
                    listener.dispose();
                    resolve();
                }
            });
        });
    }
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
