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
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const editorTestServices_js_1 = require("../../../../../editor/test/browser/editorTestServices.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const descriptors_js_1 = require("../../../../../platform/instantiation/common/descriptors.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const url_js_1 = require("../../../../../platform/url/common/url.js");
const editor_js_1 = require("../../../../common/editor.js");
const jsonEditing_js_1 = require("../../../configuration/common/jsonEditing.js");
const testServices_js_1 = require("../../../configuration/test/common/testServices.js");
const preferencesService_js_1 = require("../../browser/preferencesService.js");
const preferences_js_1 = require("../../common/preferences.js");
const remoteAgentService_js_1 = require("../../../remote/common/remoteAgentService.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const editorGroupsService_js_1 = require("../../../editor/common/editorGroupsService.js");
suite('PreferencesService', () => {
    let testInstantiationService;
    let testObject;
    let lastOpenEditorOptions;
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        testInstantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)({}, disposables);
        class TestOpenEditorGroupView extends workbenchTestServices_js_1.TestEditorGroupView {
            openEditor(_editor, options) {
                lastOpenEditorOptions = options;
                _editor.dispose();
                return Promise.resolve(undefined);
            }
        }
        const testEditorGroupService = new workbenchTestServices_js_1.TestEditorGroupsService([new TestOpenEditorGroupView(0)]);
        testInstantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, testEditorGroupService);
        testInstantiationService.stub(jsonEditing_js_1.IJSONEditingService, testServices_js_1.TestJSONEditingService);
        testInstantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, workbenchTestServices_js_1.TestRemoteAgentService);
        testInstantiationService.stub(commands_js_1.ICommandService, editorTestServices_js_1.TestCommandService);
        testInstantiationService.stub(url_js_1.IURLService, { registerHandler: () => { } });
        // PreferencesService creates a PreferencesEditorInput which depends on IPreferencesService, add the real one, not a stub
        const collection = new serviceCollection_js_1.ServiceCollection();
        collection.set(preferences_js_1.IPreferencesService, new descriptors_js_1.SyncDescriptor(preferencesService_js_1.PreferencesService));
        const instantiationService = disposables.add(testInstantiationService.createChild(collection));
        testObject = disposables.add(instantiationService.createInstance(preferencesService_js_1.PreferencesService));
    });
    test('options are preserved when calling openEditor', async () => {
        await testObject.openSettings({ jsonEditor: false, query: 'test query' });
        const options = lastOpenEditorOptions;
        assert_1.default.strictEqual(options.focusSearch, true);
        assert_1.default.strictEqual(options.override, editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id);
        assert_1.default.strictEqual(options.query, 'test query');
    });
});
