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
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const accessibilitySignalService_js_1 = require("../../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const editorAutoSave_js_1 = require("../../../../browser/parts/editor/editorAutoSave.js");
const editor_js_1 = require("../../../../common/editor.js");
const editorService_js_1 = require("../../../../services/editor/browser/editorService.js");
const editorGroupsService_js_1 = require("../../../../services/editor/common/editorGroupsService.js");
const editorService_js_2 = require("../../../../services/editor/common/editorService.js");
const filesConfigurationService_js_1 = require("../../../../services/filesConfiguration/common/filesConfigurationService.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
suite('EditorAutoSave', () => {
    const disposables = new lifecycle_js_1.DisposableStore();
    setup(() => {
        disposables.add((0, workbenchTestServices_js_1.registerTestFileEditor)());
    });
    teardown(() => {
        disposables.clear();
    });
    async function createEditorAutoSave(autoSaveConfig) {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        const configurationService = new testConfigurationService_js_1.TestConfigurationService();
        configurationService.setUserConfiguration('files', autoSaveConfig);
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        // eslint-disable-next-line local/code-no-any-casts
        instantiationService.stub(accessibilitySignalService_js_1.IAccessibilitySignalService, {
            playSignal: async () => { },
            isSoundEnabled(signal) { return false; },
        });
        instantiationService.stub(filesConfigurationService_js_1.IFilesConfigurationService, disposables.add(new workbenchTestServices_js_1.TestFilesConfigurationService(instantiationService.createInstance(mockKeybindingService_js_1.MockContextKeyService), configurationService, new workbenchTestServices_js_2.TestContextService(testWorkspace_js_1.TestWorkspace), workbenchTestServices_js_1.TestEnvironmentService, disposables.add(new uriIdentityService_js_1.UriIdentityService(disposables.add(new workbenchTestServices_js_2.TestFileService()))), disposables.add(new workbenchTestServices_js_2.TestFileService()), new workbenchTestServices_js_2.TestMarkerService(), new workbenchTestServices_js_1.TestTextResourceConfigurationService(configurationService))));
        const part = await (0, workbenchTestServices_js_1.createEditorPart)(instantiationService, disposables);
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, part);
        const editorService = disposables.add(instantiationService.createInstance(editorService_js_1.EditorService, undefined));
        instantiationService.stub(editorService_js_2.IEditorService, editorService);
        const accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        disposables.add(accessor.textFileService.files);
        disposables.add(instantiationService.createInstance(editorAutoSave_js_1.EditorAutoSave));
        return accessor;
    }
    test('editor auto saves after short delay if configured', async function () {
        const accessor = await createEditorAutoSave({ autoSave: 'afterDelay', autoSaveDelay: 1 });
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const model = disposables.add(await accessor.textFileService.files.resolve(resource));
        model.textEditorModel?.setValue('Super Good');
        assert_1.default.ok(model.isDirty());
        await awaitModelSaved(model);
        assert_1.default.strictEqual(model.isDirty(), false);
    });
    test('editor auto saves on focus change if configured', async function () {
        const accessor = await createEditorAutoSave({ autoSave: 'onFocusChange' });
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        await accessor.editorService.openEditor({ resource, options: { override: editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id } });
        const model = disposables.add(await accessor.textFileService.files.resolve(resource));
        model.textEditorModel?.setValue('Super Good');
        assert_1.default.ok(model.isDirty());
        const editorPane = await accessor.editorService.openEditor({ resource: utils_js_1.toResource.call(this, '/path/index_other.txt') });
        await awaitModelSaved(model);
        assert_1.default.strictEqual(model.isDirty(), false);
        await editorPane?.group.closeAllEditors();
    });
    function awaitModelSaved(model) {
        return event_js_1.Event.toPromise(event_js_1.Event.once(model.onDidChangeDirty));
    }
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
