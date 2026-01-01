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
const uri_js_1 = require("../../../../../base/common/uri.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const descriptors_js_1 = require("../../../../../platform/instantiation/common/descriptors.js");
const editorGroupsService_js_1 = require("../../../editor/common/editorGroupsService.js");
const historyService_js_1 = require("../../browser/historyService.js");
const editorService_js_1 = require("../../../editor/common/editorService.js");
const editorService_js_2 = require("../../../editor/browser/editorService.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const history_js_1 = require("../../common/history.js");
const async_js_1 = require("../../../../../base/common/async.js");
const event_js_1 = require("../../../../../base/common/event.js");
const editor_js_1 = require("../../../../common/editor.js");
const editorInput_js_1 = require("../../../../common/editor/editorInput.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const selection_js_1 = require("../../../../../editor/common/core/selection.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const sideBySideEditorInput_js_1 = require("../../../../common/editor/sideBySideEditorInput.js");
suite('HistoryService', function () {
    const TEST_EDITOR_ID = 'MyTestEditorForEditorHistory';
    const TEST_EDITOR_INPUT_ID = 'testEditorInputForHistoyService';
    async function createServices(scope = history_js_1.GoScope.DEFAULT, configureSearchExclude = false) {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        const part = await (0, workbenchTestServices_js_1.createEditorPart)(instantiationService, disposables);
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, part);
        const editorService = disposables.add(instantiationService.createInstance(editorService_js_2.EditorService, undefined));
        instantiationService.stub(editorService_js_1.IEditorService, editorService);
        const configurationService = new testConfigurationService_js_1.TestConfigurationService();
        if (scope === history_js_1.GoScope.EDITOR_GROUP) {
            configurationService.setUserConfiguration('workbench.editor.navigationScope', 'editorGroup');
        }
        else if (scope === history_js_1.GoScope.EDITOR) {
            configurationService.setUserConfiguration('workbench.editor.navigationScope', 'editor');
        }
        if (configureSearchExclude) {
            configurationService.setUserConfiguration('search', { exclude: { '**/node_modules/**': true } });
        }
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        const historyService = disposables.add(instantiationService.createInstance(historyService_js_1.HistoryService));
        instantiationService.stub(history_js_1.IHistoryService, historyService);
        const accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        return [part, historyService, editorService, accessor.textFileService, instantiationService, configurationService];
    }
    const disposables = new lifecycle_js_1.DisposableStore();
    setup(() => {
        disposables.add((0, workbenchTestServices_js_1.registerTestEditor)(TEST_EDITOR_ID, [new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_1.TestFileEditorInput)]));
        disposables.add((0, workbenchTestServices_js_1.registerTestSideBySideEditor)());
        disposables.add((0, workbenchTestServices_js_1.registerTestFileEditor)());
    });
    teardown(() => {
        disposables.clear();
    });
    test('back / forward: basics', async () => {
        const [part, historyService] = await createServices();
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input1, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input2, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        await historyService.goBack();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        await historyService.goForward();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
    });
    test('back / forward: is editor group aware', async function () {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const otherResource = utils_js_1.toResource.call(this, '/path/other.html');
        const pane1 = await editorService.openEditor({ resource, options: { pinned: true } });
        const pane2 = await editorService.openEditor({ resource, options: { pinned: true } }, editorService_js_1.SIDE_GROUP);
        // [index.txt] | [>index.txt<]
        assert_1.default.notStrictEqual(pane1, pane2);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } }, pane2?.group);
        // [index.txt] | [index.txt] [>other.html<]
        await historyService.goBack();
        // [index.txt] | [>index.txt<] [other.html]
        assert_1.default.strictEqual(part.activeGroup.id, pane2?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource.toString());
        await historyService.goBack();
        // [>index.txt<] | [index.txt] [other.html]
        assert_1.default.strictEqual(part.activeGroup.id, pane1?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource.toString());
        await historyService.goForward();
        // [index.txt] | [>index.txt<] [other.html]
        assert_1.default.strictEqual(part.activeGroup.id, pane2?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource.toString());
        await historyService.goForward();
        // [index.txt] | [index.txt] [>other.html<]
        assert_1.default.strictEqual(part.activeGroup.id, pane2?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), otherResource.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: in-editor text selection changes (user)', async function () {
        const [, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(1, 2, 1, 2));
        await setTextSelection(historyService, pane, new selection_js_1.Selection(15, 1, 15, 1)); // will be merged and dropped
        await setTextSelection(historyService, pane, new selection_js_1.Selection(16, 1, 16, 1)); // will be merged and dropped
        await setTextSelection(historyService, pane, new selection_js_1.Selection(17, 1, 17, 1));
        await setTextSelection(historyService, pane, new selection_js_1.Selection(30, 5, 30, 8));
        await setTextSelection(historyService, pane, new selection_js_1.Selection(40, 1, 40, 1));
        await historyService.goBack(history_js_1.GoFilter.NONE);
        assertTextSelection(new selection_js_1.Selection(30, 5, 30, 8), pane);
        await historyService.goBack(history_js_1.GoFilter.NONE);
        assertTextSelection(new selection_js_1.Selection(17, 1, 17, 1), pane);
        await historyService.goBack(history_js_1.GoFilter.NONE);
        assertTextSelection(new selection_js_1.Selection(1, 2, 1, 2), pane);
        await historyService.goForward(history_js_1.GoFilter.NONE);
        assertTextSelection(new selection_js_1.Selection(17, 1, 17, 1), pane);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: in-editor text selection changes (navigation)', async function () {
        const [, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(2, 2, 2, 10)); // this is our starting point
        await setTextSelection(historyService, pane, new selection_js_1.Selection(5, 3, 5, 20), editor_js_1.EditorPaneSelectionChangeReason.NAVIGATION); // this is our first target definition
        await setTextSelection(historyService, pane, new selection_js_1.Selection(120, 8, 120, 18), editor_js_1.EditorPaneSelectionChangeReason.NAVIGATION); // this is our second target definition
        await setTextSelection(historyService, pane, new selection_js_1.Selection(300, 3, 300, 20)); // unrelated user navigation
        await setTextSelection(historyService, pane, new selection_js_1.Selection(500, 3, 500, 20)); // unrelated user navigation
        await setTextSelection(historyService, pane, new selection_js_1.Selection(200, 3, 200, 20)); // unrelated user navigation
        await historyService.goBack(history_js_1.GoFilter.NAVIGATION); // this should reveal the last navigation entry because we are not at it currently
        assertTextSelection(new selection_js_1.Selection(120, 8, 120, 18), pane);
        await historyService.goBack(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goBack(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goForward(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(120, 8, 120, 18), pane);
        await historyService.goPrevious(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goPrevious(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(120, 8, 120, 18), pane);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: in-editor text selection changes (jump)', async function () {
        const [, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(2, 2, 2, 10), editor_js_1.EditorPaneSelectionChangeReason.USER);
        await setTextSelection(historyService, pane, new selection_js_1.Selection(5, 3, 5, 20), editor_js_1.EditorPaneSelectionChangeReason.JUMP);
        await setTextSelection(historyService, pane, new selection_js_1.Selection(120, 8, 120, 18), editor_js_1.EditorPaneSelectionChangeReason.JUMP);
        await historyService.goBack(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goBack(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(2, 2, 2, 10), pane);
        await historyService.goForward(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goLast(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(120, 8, 120, 18), pane);
        await historyService.goPrevious(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goPrevious(history_js_1.GoFilter.NAVIGATION);
        assertTextSelection(new selection_js_1.Selection(120, 8, 120, 18), pane);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: selection changes with JUMP or NAVIGATION source are not merged (#143833)', async function () {
        const [, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(2, 2, 2, 10), editor_js_1.EditorPaneSelectionChangeReason.USER);
        await setTextSelection(historyService, pane, new selection_js_1.Selection(5, 3, 5, 20), editor_js_1.EditorPaneSelectionChangeReason.JUMP);
        await setTextSelection(historyService, pane, new selection_js_1.Selection(6, 3, 6, 20), editor_js_1.EditorPaneSelectionChangeReason.NAVIGATION);
        await historyService.goBack(history_js_1.GoFilter.NONE);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goBack(history_js_1.GoFilter.NONE);
        assertTextSelection(new selection_js_1.Selection(2, 2, 2, 10), pane);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: edit selection changes', async function () {
        const [, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(2, 2, 2, 10));
        await setTextSelection(historyService, pane, new selection_js_1.Selection(50, 3, 50, 20), editor_js_1.EditorPaneSelectionChangeReason.EDIT);
        await setTextSelection(historyService, pane, new selection_js_1.Selection(300, 3, 300, 20)); // unrelated user navigation
        await setTextSelection(historyService, pane, new selection_js_1.Selection(500, 3, 500, 20)); // unrelated user navigation
        await setTextSelection(historyService, pane, new selection_js_1.Selection(200, 3, 200, 20)); // unrelated user navigation
        await setTextSelection(historyService, pane, new selection_js_1.Selection(5, 3, 5, 20), editor_js_1.EditorPaneSelectionChangeReason.EDIT);
        await setTextSelection(historyService, pane, new selection_js_1.Selection(200, 3, 200, 20)); // unrelated user navigation
        await historyService.goBack(history_js_1.GoFilter.EDITS); // this should reveal the last navigation entry because we are not at it currently
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        await historyService.goBack(history_js_1.GoFilter.EDITS);
        assertTextSelection(new selection_js_1.Selection(50, 3, 50, 20), pane);
        await historyService.goForward(history_js_1.GoFilter.EDITS);
        assertTextSelection(new selection_js_1.Selection(5, 3, 5, 20), pane);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    async function setTextSelection(historyService, pane, selection, reason = editor_js_1.EditorPaneSelectionChangeReason.USER) {
        const promise = event_js_1.Event.toPromise(historyService.onDidChangeEditorNavigationStack);
        pane.setSelection(selection, reason);
        await promise;
    }
    function assertTextSelection(expected, pane) {
        const options = pane.options;
        if (!options) {
            assert_1.default.fail('EditorPane has no selection');
        }
        assert_1.default.strictEqual(options.selection?.startLineNumber, expected.startLineNumber);
        assert_1.default.strictEqual(options.selection?.startColumn, expected.startColumn);
        assert_1.default.strictEqual(options.selection?.endLineNumber, expected.endLineNumber);
        assert_1.default.strictEqual(options.selection?.endColumn, expected.endColumn);
    }
    test('back / forward: tracks editor moves across groups', async function () {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const resource1 = utils_js_1.toResource.call(this, '/path/one.txt');
        const resource2 = utils_js_1.toResource.call(this, '/path/two.html');
        const pane1 = await editorService.openEditor({ resource: resource1, options: { pinned: true } });
        await editorService.openEditor({ resource: resource2, options: { pinned: true } });
        // [one.txt] [>two.html<]
        const sideGroup = part.addGroup(part.activeGroup, editorGroupsService_js_1.GroupDirection.RIGHT);
        // [one.txt] [>two.html<] | <empty>
        const editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        pane1?.group.moveEditor(pane1.input, sideGroup);
        await editorChangePromise;
        // [one.txt] | [>two.html<]
        await historyService.goBack();
        // [>one.txt<] | [two.html]
        assert_1.default.strictEqual(part.activeGroup.id, pane1?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource1.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: tracks group removals', async function () {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const resource1 = utils_js_1.toResource.call(this, '/path/one.txt');
        const resource2 = utils_js_1.toResource.call(this, '/path/two.html');
        const pane1 = await editorService.openEditor({ resource: resource1, options: { pinned: true } });
        const pane2 = await editorService.openEditor({ resource: resource2, options: { pinned: true } }, editorService_js_1.SIDE_GROUP);
        // [one.txt] | [>two.html<]
        assert_1.default.notStrictEqual(pane1, pane2);
        await pane1?.group.closeAllEditors();
        // [>two.html<]
        await historyService.goBack();
        // [>two.html<]
        assert_1.default.strictEqual(part.activeGroup.id, pane2?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource2.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: editor navigation stack - navigation', async function () {
        const [, , editorService, , instantiationService] = await createServices();
        const stack = instantiationService.createInstance(historyService_js_1.EditorNavigationStack, history_js_1.GoFilter.NONE, history_js_1.GoScope.DEFAULT);
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const otherResource = utils_js_1.toResource.call(this, '/path/index.html');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        let changed = false;
        disposables.add(stack.onDidChange(() => changed = true));
        assert_1.default.strictEqual(stack.canGoBack(), false);
        assert_1.default.strictEqual(stack.canGoForward(), false);
        assert_1.default.strictEqual(stack.canGoLast(), false);
        // Opening our first editor emits change event
        stack.notifyNavigation(pane, { reason: editor_js_1.EditorPaneSelectionChangeReason.USER });
        assert_1.default.strictEqual(changed, true);
        changed = false;
        assert_1.default.strictEqual(stack.canGoBack(), false);
        assert_1.default.strictEqual(stack.canGoLast(), true);
        // Opening same editor is not treated as new history stop
        stack.notifyNavigation(pane, { reason: editor_js_1.EditorPaneSelectionChangeReason.USER });
        assert_1.default.strictEqual(stack.canGoBack(), false);
        // Opening different editor allows to go back
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane, { reason: editor_js_1.EditorPaneSelectionChangeReason.USER });
        assert_1.default.strictEqual(changed, true);
        changed = false;
        assert_1.default.strictEqual(stack.canGoBack(), true);
        await stack.goBack();
        assert_1.default.strictEqual(stack.canGoBack(), false);
        assert_1.default.strictEqual(stack.canGoForward(), true);
        assert_1.default.strictEqual(stack.canGoLast(), true);
        await stack.goForward();
        assert_1.default.strictEqual(stack.canGoBack(), true);
        assert_1.default.strictEqual(stack.canGoForward(), false);
        await stack.goPrevious();
        assert_1.default.strictEqual(stack.canGoBack(), false);
        assert_1.default.strictEqual(stack.canGoForward(), true);
        await stack.goPrevious();
        assert_1.default.strictEqual(stack.canGoBack(), true);
        assert_1.default.strictEqual(stack.canGoForward(), false);
        await stack.goBack();
        await stack.goLast();
        assert_1.default.strictEqual(stack.canGoBack(), true);
        assert_1.default.strictEqual(stack.canGoForward(), false);
        stack.dispose();
        assert_1.default.strictEqual(stack.canGoBack(), false);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: editor navigation stack - mutations', async function () {
        const [, , editorService, , instantiationService] = await createServices();
        const stack = disposables.add(instantiationService.createInstance(historyService_js_1.EditorNavigationStack, history_js_1.GoFilter.NONE, history_js_1.GoScope.DEFAULT));
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const otherResource = utils_js_1.toResource.call(this, '/path/index.html');
        const unrelatedResource = utils_js_1.toResource.call(this, '/path/unrelated.html');
        const pane = await editorService.openEditor({ resource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        // Clear
        assert_1.default.strictEqual(stack.canGoBack(), true);
        stack.clear();
        assert_1.default.strictEqual(stack.canGoBack(), false);
        await editorService.openEditor({ resource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        // Remove unrelated resource does not cause any harm (via internal event)
        await stack.goBack();
        assert_1.default.strictEqual(stack.canGoForward(), true);
        stack.remove(new files_js_1.FileOperationEvent(unrelatedResource, files_js_1.FileOperation.DELETE));
        assert_1.default.strictEqual(stack.canGoForward(), true);
        // Remove (via internal event)
        await stack.goForward();
        assert_1.default.strictEqual(stack.canGoBack(), true);
        stack.remove(new files_js_1.FileOperationEvent(resource, files_js_1.FileOperation.DELETE));
        assert_1.default.strictEqual(stack.canGoBack(), false);
        stack.clear();
        await editorService.openEditor({ resource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        // Remove (via external event)
        assert_1.default.strictEqual(stack.canGoBack(), true);
        stack.remove(new files_js_1.FileChangesEvent([{ resource, type: files_js_1.FileChangeType.DELETED }], !platform_js_1.isLinux));
        assert_1.default.strictEqual(stack.canGoBack(), false);
        stack.clear();
        await editorService.openEditor({ resource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        // Remove (via editor)
        assert_1.default.strictEqual(stack.canGoBack(), true);
        stack.remove(pane.input);
        assert_1.default.strictEqual(stack.canGoBack(), false);
        stack.clear();
        await editorService.openEditor({ resource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        // Remove (via group)
        assert_1.default.strictEqual(stack.canGoBack(), true);
        stack.remove(pane.group.id);
        assert_1.default.strictEqual(stack.canGoBack(), false);
        stack.clear();
        await editorService.openEditor({ resource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        await editorService.openEditor({ resource: otherResource, options: { pinned: true } });
        stack.notifyNavigation(pane);
        // Move
        const stat = {
            ctime: 0,
            etag: '',
            mtime: 0,
            isDirectory: false,
            isFile: true,
            isSymbolicLink: false,
            name: 'other.txt',
            readonly: false,
            locked: false,
            size: 0,
            resource: utils_js_1.toResource.call(this, '/path/other.txt'),
            children: undefined
        };
        stack.move(new files_js_1.FileOperationEvent(resource, files_js_1.FileOperation.MOVE, stat));
        await stack.goBack();
        assert_1.default.strictEqual(pane?.input?.resource?.toString(), stat.resource.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: editor group scope', async function () {
        const [part, historyService, editorService, , instantiationService] = await createServices(history_js_1.GoScope.EDITOR_GROUP);
        const resource1 = utils_js_1.toResource.call(this, '/path/one.txt');
        const resource2 = utils_js_1.toResource.call(this, '/path/two.html');
        const resource3 = utils_js_1.toResource.call(this, '/path/three.html');
        const pane1 = await editorService.openEditor({ resource: resource1, options: { pinned: true } });
        await editorService.openEditor({ resource: resource2, options: { pinned: true } });
        await editorService.openEditor({ resource: resource3, options: { pinned: true } });
        // [one.txt] [two.html] [>three.html<]
        const sideGroup = part.addGroup(part.activeGroup, editorGroupsService_js_1.GroupDirection.RIGHT);
        // [one.txt] [two.html] [>three.html<] | <empty>
        const pane2 = await editorService.openEditor({ resource: resource1, options: { pinned: true } }, sideGroup);
        await editorService.openEditor({ resource: resource2, options: { pinned: true } });
        await editorService.openEditor({ resource: resource3, options: { pinned: true } });
        // [one.txt] [two.html] [>three.html<] | [one.txt] [two.html] [>three.html<]
        await historyService.goBack();
        await historyService.goBack();
        await historyService.goBack();
        assert_1.default.strictEqual(part.activeGroup.id, pane2?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource1.toString());
        // [one.txt] [two.html] [>three.html<] | [>one.txt<] [two.html] [three.html]
        await editorService.openEditor({ resource: resource3, options: { pinned: true } }, pane1?.group);
        await historyService.goBack();
        await historyService.goBack();
        await historyService.goBack();
        assert_1.default.strictEqual(part.activeGroup.id, pane1?.group.id);
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource1.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('back / forward: editor  scope', async function () {
        const [part, historyService, editorService, , instantiationService] = await createServices(history_js_1.GoScope.EDITOR);
        const resource1 = utils_js_1.toResource.call(this, '/path/one.txt');
        const resource2 = utils_js_1.toResource.call(this, '/path/two.html');
        const pane = await editorService.openEditor({ resource: resource1, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(2, 2, 2, 10));
        await setTextSelection(historyService, pane, new selection_js_1.Selection(50, 3, 50, 20));
        await editorService.openEditor({ resource: resource2, options: { pinned: true } });
        await setTextSelection(historyService, pane, new selection_js_1.Selection(12, 2, 12, 10));
        await setTextSelection(historyService, pane, new selection_js_1.Selection(150, 3, 150, 20));
        await historyService.goBack();
        assertTextSelection(new selection_js_1.Selection(12, 2, 12, 10), pane);
        await historyService.goBack();
        assertTextSelection(new selection_js_1.Selection(12, 2, 12, 10), pane); // no change
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource2.toString());
        await editorService.openEditor({ resource: resource1, options: { pinned: true } });
        await historyService.goBack();
        assertTextSelection(new selection_js_1.Selection(2, 2, 2, 10), pane);
        await historyService.goBack();
        assertTextSelection(new selection_js_1.Selection(2, 2, 2, 10), pane); // no change
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource?.toString(), resource1.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('go to last edit location', async function () {
        const [, historyService, editorService, textFileService, instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const otherResource = utils_js_1.toResource.call(this, '/path/index.html');
        await editorService.openEditor({ resource });
        const model = await textFileService.files.resolve(resource);
        model.textEditorModel.setValue('Hello World');
        await (0, async_js_1.timeout)(10); // history debounces change events
        await editorService.openEditor({ resource: otherResource });
        const onDidActiveEditorChange = new async_js_1.DeferredPromise();
        disposables.add(editorService.onDidActiveEditorChange(e => {
            onDidActiveEditorChange.complete(e);
        }));
        historyService.goLast(history_js_1.GoFilter.EDITS);
        await onDidActiveEditorChange.p;
        assert_1.default.strictEqual(editorService.activeEditor?.resource?.toString(), resource.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('reopen closed editor', async function () {
        const [, historyService, editorService, , instantiationService] = await createServices();
        const resource = utils_js_1.toResource.call(this, '/path/index.txt');
        const pane = await editorService.openEditor({ resource });
        await pane?.group.closeAllEditors();
        const onDidActiveEditorChange = new async_js_1.DeferredPromise();
        disposables.add(editorService.onDidActiveEditorChange(e => {
            onDidActiveEditorChange.complete(e);
        }));
        historyService.reopenLastClosedEditor();
        await onDidActiveEditorChange.p;
        assert_1.default.strictEqual(editorService.activeEditor?.resource?.toString(), resource.toString());
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('getHistory', async () => {
        class TestFileEditorInputWithUntyped extends workbenchTestServices_js_1.TestFileEditorInput {
            toUntyped() {
                return {
                    resource: this.resource,
                    options: {
                        override: 'testOverride'
                    }
                };
            }
        }
        const [part, historyService, editorService, , instantiationService] = await createServices(undefined, true);
        let history = historyService.getHistory();
        assert_1.default.strictEqual(history.length, 0);
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1/node_modules/test.txt'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input1, { pinned: true });
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input2, { pinned: true });
        const input3 = disposables.add(new TestFileEditorInputWithUntyped(uri_js_1.URI.parse('foo://bar3'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input3, { pinned: true });
        const input4 = disposables.add(new TestFileEditorInputWithUntyped(uri_js_1.URI.file('bar4'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input4, { pinned: true });
        history = historyService.getHistory();
        assert_1.default.strictEqual(history.length, 4);
        // first entry is untyped because it implements `toUntyped` and has a supported scheme
        assert_1.default.strictEqual((0, editor_js_1.isResourceEditorInput)(history[0]) && !(history[0] instanceof editorInput_js_1.EditorInput), true);
        assert_1.default.strictEqual(history[0].options?.override, 'testOverride');
        // second entry is not untyped even though it implements `toUntyped` but has unsupported scheme
        assert_1.default.strictEqual(history[1] instanceof editorInput_js_1.EditorInput, true);
        assert_1.default.strictEqual(history[2] instanceof editorInput_js_1.EditorInput, true);
        assert_1.default.strictEqual(history[3] instanceof editorInput_js_1.EditorInput, true);
        historyService.removeFromHistory(input2);
        history = historyService.getHistory();
        assert_1.default.strictEqual(history.length, 3);
        assert_1.default.strictEqual(history[0].resource?.toString(), input4.resource.toString());
        input1.dispose(); // disposing the editor will apply `search.exclude` rules
        history = historyService.getHistory();
        assert_1.default.strictEqual(history.length, 2);
        // side by side
        const input5 = disposables.add(new TestFileEditorInputWithUntyped(uri_js_1.URI.parse('file://bar5'), TEST_EDITOR_INPUT_ID));
        const input6 = disposables.add(new TestFileEditorInputWithUntyped(uri_js_1.URI.file('file://bar1/node_modules/test.txt'), TEST_EDITOR_INPUT_ID));
        const input7 = new sideBySideEditorInput_js_1.SideBySideEditorInput(undefined, undefined, input6, input5, editorService);
        await part.activeGroup.openEditor(input7, { pinned: true });
        history = historyService.getHistory();
        assert_1.default.strictEqual(history.length, 3);
        input7.dispose();
        history = historyService.getHistory();
        assert_1.default.strictEqual(history.length, 3); // only input5 survived, input6 is excluded via search.exclude
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('getLastActiveFile', async () => {
        const [part, historyService] = await createServices();
        assert_1.default.ok(!historyService.getLastActiveFile('foo'));
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input1, { pinned: true });
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input2, { pinned: true });
        assert_1.default.strictEqual(historyService.getLastActiveFile('foo')?.toString(), input2.resource.toString());
        assert_1.default.strictEqual(historyService.getLastActiveFile('foo', 'bar2')?.toString(), input2.resource.toString());
        assert_1.default.strictEqual(historyService.getLastActiveFile('foo', 'bar1')?.toString(), input1.resource.toString());
    });
    test('open next/previous recently used editor (single group)', async () => {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1'), TEST_EDITOR_INPUT_ID));
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input1, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        await part.activeGroup.openEditor(input2, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        let editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openPreviouslyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openNextRecentlyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openPreviouslyUsedEditor(part.activeGroup.id);
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openNextRecentlyUsedEditor(part.activeGroup.id);
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('open next/previous recently used editor (multi group)', async () => {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const rootGroup = part.activeGroup;
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1'), TEST_EDITOR_INPUT_ID));
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        const sideGroup = part.addGroup(rootGroup, editorGroupsService_js_1.GroupDirection.RIGHT);
        await rootGroup.openEditor(input1, { pinned: true });
        await sideGroup.openEditor(input2, { pinned: true });
        let editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openPreviouslyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup, rootGroup);
        assert_1.default.strictEqual(rootGroup.activeEditor, input1);
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openNextRecentlyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup, sideGroup);
        assert_1.default.strictEqual(sideGroup.activeEditor, input2);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('open next/previous recently is reset when other input opens', async () => {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1'), TEST_EDITOR_INPUT_ID));
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        const input3 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar3'), TEST_EDITOR_INPUT_ID));
        const input4 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar4'), TEST_EDITOR_INPUT_ID));
        await part.activeGroup.openEditor(input1, { pinned: true });
        await part.activeGroup.openEditor(input2, { pinned: true });
        await part.activeGroup.openEditor(input3, { pinned: true });
        let editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openPreviouslyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        await (0, async_js_1.timeout)(0);
        await part.activeGroup.openEditor(input4, { pinned: true });
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openPreviouslyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        historyService.openNextRecentlyUsedEditor();
        await editorChangePromise;
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input4);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    test('transient editors suspends editor change tracking', async () => {
        const [part, historyService, editorService, , instantiationService] = await createServices();
        const input1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar1'), TEST_EDITOR_INPUT_ID));
        const input2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar2'), TEST_EDITOR_INPUT_ID));
        const input3 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar3'), TEST_EDITOR_INPUT_ID));
        const input4 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar4'), TEST_EDITOR_INPUT_ID));
        const input5 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.parse('foo://bar5'), TEST_EDITOR_INPUT_ID));
        let editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange);
        await part.activeGroup.openEditor(input1, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        await editorChangePromise;
        await part.activeGroup.openEditor(input2, { transient: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input2);
        await part.activeGroup.openEditor(input3, { transient: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input3);
        editorChangePromise = event_js_1.Event.toPromise(editorService.onDidActiveEditorChange)
            .then(() => event_js_1.Event.toPromise(editorService.onDidActiveEditorChange));
        await part.activeGroup.openEditor(input4, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input4);
        await part.activeGroup.openEditor(input5, { pinned: true });
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input5);
        // stack should be [input1, input4, input5]
        await historyService.goBack();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input4);
        await historyService.goBack();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        await historyService.goBack();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input1);
        await historyService.goForward();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input4);
        await historyService.goForward();
        assert_1.default.strictEqual(part.activeGroup.activeEditor, input5);
        return (0, workbenchTestServices_js_1.workbenchTeardown)(instantiationService);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
