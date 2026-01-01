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
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const bulkEditService_js_1 = require("../../../../editor/browser/services/bulkEditService.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const editOperation_js_1 = require("../../../../editor/common/core/editOperation.js");
const position_js_1 = require("../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../editor/common/core/range.js");
const language_js_1 = require("../../../../editor/common/languages/language.js");
const languageConfigurationRegistry_js_1 = require("../../../../editor/common/languages/languageConfigurationRegistry.js");
const model_js_1 = require("../../../../editor/common/model.js");
const editorWorker_js_1 = require("../../../../editor/common/services/editorWorker.js");
const languageService_js_1 = require("../../../../editor/common/services/languageService.js");
const model_js_2 = require("../../../../editor/common/services/model.js");
const modelService_js_1 = require("../../../../editor/common/services/modelService.js");
const resolverService_js_1 = require("../../../../editor/common/services/resolverService.js");
const treeSitterLibraryService_js_1 = require("../../../../editor/common/services/treeSitter/treeSitterLibraryService.js");
const editorTestServices_js_1 = require("../../../../editor/test/browser/editorTestServices.js");
const testLanguageConfigurationService_js_1 = require("../../../../editor/test/common/modes/testLanguageConfigurationService.js");
const testTreeSitterLibraryService_js_1 = require("../../../../editor/test/common/services/testTreeSitterLibraryService.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../platform/configuration/test/common/testConfigurationService.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const testDialogService_js_1 = require("../../../../platform/dialogs/test/common/testDialogService.js");
const environment_js_1 = require("../../../../platform/environment/common/environment.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const instantiationService_js_1 = require("../../../../platform/instantiation/common/instantiationService.js");
const serviceCollection_js_1 = require("../../../../platform/instantiation/common/serviceCollection.js");
const label_js_1 = require("../../../../platform/label/common/label.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const testNotificationService_js_1 = require("../../../../platform/notification/test/common/testNotificationService.js");
const testThemeService_js_1 = require("../../../../platform/theme/test/common/testThemeService.js");
const undoRedo_js_1 = require("../../../../platform/undoRedo/common/undoRedo.js");
const undoRedoService_js_1 = require("../../../../platform/undoRedo/common/undoRedoService.js");
const uriIdentity_js_1 = require("../../../../platform/uriIdentity/common/uriIdentity.js");
const uriIdentityService_js_1 = require("../../../../platform/uriIdentity/common/uriIdentityService.js");
const workspace_js_1 = require("../../../../platform/workspace/common/workspace.js");
const bulkEditService_js_2 = require("../../../contrib/bulkEdit/browser/bulkEditService.js");
const editorGroupsService_js_1 = require("../../../services/editor/common/editorGroupsService.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const environmentService_js_1 = require("../../../services/environment/common/environmentService.js");
const proxyIdentifier_js_1 = require("../../../services/extensions/common/proxyIdentifier.js");
const labelService_js_1 = require("../../../services/label/common/labelService.js");
const lifecycle_js_2 = require("../../../services/lifecycle/common/lifecycle.js");
const panecomposite_js_1 = require("../../../services/panecomposite/browser/panecomposite.js");
const textfiles_js_1 = require("../../../services/textfile/common/textfiles.js");
const workingCopyFileService_js_1 = require("../../../services/workingCopy/common/workingCopyFileService.js");
const workingCopyService_js_1 = require("../../../services/workingCopy/common/workingCopyService.js");
const workbenchTestServices_js_1 = require("../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../test/common/workbenchTestServices.js");
const mainThreadBulkEdits_js_1 = require("../../browser/mainThreadBulkEdits.js");
const mainThreadEditors_js_1 = require("../../browser/mainThreadEditors.js");
const mainThreadEditor_js_1 = require("../../browser/mainThreadEditor.js");
const mainThreadDocuments_js_1 = require("../../browser/mainThreadDocuments.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const textResourceConfiguration_js_1 = require("../../../../editor/common/services/textResourceConfiguration.js");
const clipboardService_js_1 = require("../../../../platform/clipboard/common/clipboardService.js");
const testClipboardService_js_1 = require("../../../../platform/clipboard/test/common/testClipboardService.js");
const testCodeEditor_js_1 = require("../../../../editor/test/browser/testCodeEditor.js");
suite('MainThreadEditors', () => {
    let disposables;
    const existingResource = uri_js_1.URI.parse('foo:existing');
    const resource = uri_js_1.URI.parse('foo:bar');
    let modelService;
    let bulkEdits;
    let editors;
    let editorLocator;
    let testEditor;
    const movedResources = new Map();
    const copiedResources = new Map();
    const createdResources = new Set();
    const deletedResources = new Set();
    const editorId = 'testEditorId';
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        movedResources.clear();
        copiedResources.clear();
        createdResources.clear();
        deletedResources.clear();
        const configService = new testConfigurationService_js_1.TestConfigurationService();
        const dialogService = new testDialogService_js_1.TestDialogService();
        const notificationService = new testNotificationService_js_1.TestNotificationService();
        const undoRedoService = new undoRedoService_js_1.UndoRedoService(dialogService, notificationService);
        const themeService = new testThemeService_js_1.TestThemeService();
        const services = new serviceCollection_js_1.ServiceCollection();
        services.set(bulkEditService_js_1.IBulkEditService, new descriptors_js_1.SyncDescriptor(bulkEditService_js_2.BulkEditService));
        services.set(label_js_1.ILabelService, new descriptors_js_1.SyncDescriptor(labelService_js_1.LabelService));
        services.set(log_js_1.ILogService, new log_js_1.NullLogService());
        services.set(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_2.TestContextService());
        services.set(environment_js_1.IEnvironmentService, workbenchTestServices_js_1.TestEnvironmentService);
        services.set(environmentService_js_1.IWorkbenchEnvironmentService, workbenchTestServices_js_1.TestEnvironmentService);
        services.set(configuration_js_1.IConfigurationService, configService);
        services.set(dialogs_js_1.IDialogService, dialogService);
        services.set(notification_js_1.INotificationService, notificationService);
        services.set(undoRedo_js_1.IUndoRedoService, undoRedoService);
        services.set(textResourceConfiguration_js_1.ITextResourcePropertiesService, new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_2.TestTextResourcePropertiesService));
        services.set(model_js_2.IModelService, new descriptors_js_1.SyncDescriptor(modelService_js_1.ModelService));
        services.set(codeEditorService_js_1.ICodeEditorService, new editorTestServices_js_1.TestCodeEditorService(themeService));
        services.set(files_js_1.IFileService, new workbenchTestServices_js_2.TestFileService());
        services.set(uriIdentity_js_1.IUriIdentityService, new descriptors_js_1.SyncDescriptor(uriIdentityService_js_1.UriIdentityService));
        services.set(treeSitterLibraryService_js_1.ITreeSitterLibraryService, new testTreeSitterLibraryService_js_1.TestTreeSitterLibraryService());
        services.set(editorService_js_1.IEditorService, disposables.add(new workbenchTestServices_js_1.TestEditorService()));
        services.set(lifecycle_js_2.ILifecycleService, new workbenchTestServices_js_1.TestLifecycleService());
        services.set(workingCopyService_js_1.IWorkingCopyService, new workbenchTestServices_js_1.TestWorkingCopyService());
        services.set(editorGroupsService_js_1.IEditorGroupsService, new workbenchTestServices_js_1.TestEditorGroupsService());
        services.set(clipboardService_js_1.IClipboardService, new testClipboardService_js_1.TestClipboardService());
        services.set(textfiles_js_1.ITextFileService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                // eslint-disable-next-line local/code-no-any-casts
                this.files = {
                    onDidSave: event_js_1.Event.None,
                    onDidRevert: event_js_1.Event.None,
                    onDidChangeDirty: event_js_1.Event.None,
                    onDidChangeEncoding: event_js_1.Event.None
                };
                // eslint-disable-next-line local/code-no-any-casts
                this.untitled = {
                    onDidChangeEncoding: event_js_1.Event.None
                };
            }
            isDirty() { return false; }
            create(operations) {
                for (const o of operations) {
                    createdResources.add(o.resource);
                }
                return Promise.resolve(Object.create(null));
            }
            async getEncodedReadable(resource, value) {
                return undefined;
            }
        });
        services.set(workingCopyFileService_js_1.IWorkingCopyFileService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onDidRunWorkingCopyFileOperation = event_js_1.Event.None;
            }
            createFolder(operations) {
                this.create(operations);
            }
            create(operations) {
                for (const operation of operations) {
                    createdResources.add(operation.resource);
                }
                return Promise.resolve(Object.create(null));
            }
            move(operations) {
                const { source, target } = operations[0].file;
                movedResources.set(source, target);
                return Promise.resolve(Object.create(null));
            }
            copy(operations) {
                const { source, target } = operations[0].file;
                copiedResources.set(source, target);
                return Promise.resolve(Object.create(null));
            }
            delete(operations) {
                for (const operation of operations) {
                    deletedResources.add(operation.resource);
                }
                return Promise.resolve(undefined);
            }
        });
        services.set(resolverService_js_1.ITextModelService, new class extends (0, mock_js_1.mock)() {
            createModelReference(resource) {
                const textEditorModel = new class extends (0, mock_js_1.mock)() {
                    constructor() {
                        super(...arguments);
                        this.textEditorModel = modelService.getModel(resource);
                    }
                };
                textEditorModel.isReadonly = () => false;
                return Promise.resolve(new lifecycle_js_1.ImmortalReference(textEditorModel));
            }
        });
        services.set(editorWorker_js_1.IEditorWorkerService, new class extends (0, mock_js_1.mock)() {
        });
        services.set(panecomposite_js_1.IPaneCompositePartService, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onDidPaneCompositeOpen = event_js_1.Event.None;
                this.onDidPaneCompositeClose = event_js_1.Event.None;
            }
            getActivePaneComposite() {
                return undefined;
            }
        });
        services.set(language_js_1.ILanguageService, disposables.add(new languageService_js_1.LanguageService()));
        services.set(languageConfigurationRegistry_js_1.ILanguageConfigurationService, new testLanguageConfigurationService_js_1.TestLanguageConfigurationService());
        const instaService = new instantiationService_js_1.InstantiationService(services);
        bulkEdits = instaService.createInstance(mainThreadBulkEdits_js_1.MainThreadBulkEdits, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)(null));
        const documents = instaService.createInstance(mainThreadDocuments_js_1.MainThreadDocuments, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)(null));
        // Create editor locator
        editorLocator = {
            getEditor(id) {
                return id === editorId ? testEditor : undefined;
            },
            findTextEditorIdFor() { return undefined; },
            getIdOfCodeEditor() { return undefined; }
        };
        editors = instaService.createInstance(mainThreadEditors_js_1.MainThreadTextEditors, editorLocator, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)(null));
        modelService = instaService.invokeFunction(accessor => accessor.get(model_js_2.IModelService));
        // Create a test code editor using the helper
        const model = modelService.createModel('Hello world!', null, existingResource);
        const testCodeEditor = disposables.add((0, testCodeEditor_js_1.createTestCodeEditor)(model));
        testEditor = disposables.add(instaService.createInstance(mainThreadEditor_js_1.MainThreadTextEditor, editorId, model, testCodeEditor, { onGainedFocus() { }, onLostFocus() { } }, documents));
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test(`applyWorkspaceEdit returns false if model is changed by user`, () => {
        const model = disposables.add(modelService.createModel('something', null, resource));
        const workspaceResourceEdit = {
            resource: resource,
            versionId: model.getVersionId(),
            textEdit: {
                text: 'asdfg',
                range: new range_js_1.Range(1, 1, 1, 1)
            }
        };
        // Act as if the user edited the model
        model.applyEdits([editOperation_js_1.EditOperation.insert(new position_js_1.Position(0, 0), 'something')]);
        return bulkEdits.$tryApplyWorkspaceEdit(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ edits: [workspaceResourceEdit] })).then((result) => {
            assert_1.default.strictEqual(result, false);
        });
    });
    test(`issue #54773: applyWorkspaceEdit checks model version in race situation`, () => {
        const model = disposables.add(modelService.createModel('something', null, resource));
        const workspaceResourceEdit1 = {
            resource: resource,
            versionId: model.getVersionId(),
            textEdit: {
                text: 'asdfg',
                range: new range_js_1.Range(1, 1, 1, 1)
            }
        };
        const workspaceResourceEdit2 = {
            resource: resource,
            versionId: model.getVersionId(),
            textEdit: {
                text: 'asdfg',
                range: new range_js_1.Range(1, 1, 1, 1)
            }
        };
        const p1 = bulkEdits.$tryApplyWorkspaceEdit(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ edits: [workspaceResourceEdit1] })).then((result) => {
            // first edit request succeeds
            assert_1.default.strictEqual(result, true);
        });
        const p2 = bulkEdits.$tryApplyWorkspaceEdit(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ edits: [workspaceResourceEdit2] })).then((result) => {
            // second edit request fails
            assert_1.default.strictEqual(result, false);
        });
        return Promise.all([p1, p2]);
    });
    test('applyWorkspaceEdit: noop eol edit keeps undo stack clean', async () => {
        const initialText = 'hello\nworld';
        const model = disposables.add(modelService.createModel(initialText, null, resource));
        const initialAlternativeVersionId = model.getAlternativeVersionId();
        const insertEdit = {
            resource: resource,
            versionId: model.getVersionId(),
            textEdit: {
                range: new range_js_1.Range(1, 6, 1, 6),
                text: '2'
            }
        };
        const insertResult = await bulkEdits.$tryApplyWorkspaceEdit(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ edits: [insertEdit] }));
        assert_1.default.strictEqual(insertResult, true);
        assert_1.default.strictEqual(model.getValue(), 'hello2\nworld');
        assert_1.default.notStrictEqual(model.getAlternativeVersionId(), initialAlternativeVersionId);
        const eolEdit = {
            resource: resource,
            versionId: model.getVersionId(),
            textEdit: {
                range: new range_js_1.Range(1, 1, 1, 1),
                text: '',
                eol: model_js_1.EndOfLineSequence.LF
            }
        };
        const eolResult = await bulkEdits.$tryApplyWorkspaceEdit(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ edits: [eolEdit] }));
        assert_1.default.strictEqual(eolResult, true);
        assert_1.default.strictEqual(model.getValue(), 'hello2\nworld');
        const undoResult = model.undo();
        if (undoResult) {
            await undoResult;
        }
        assert_1.default.strictEqual(model.getValue(), initialText);
        assert_1.default.strictEqual(model.getAlternativeVersionId(), initialAlternativeVersionId);
    });
    test(`applyWorkspaceEdit with only resource edit`, () => {
        return bulkEdits.$tryApplyWorkspaceEdit(new proxyIdentifier_js_1.SerializableObjectWithBuffers({
            edits: [
                { oldResource: resource, newResource: resource, options: undefined },
                { oldResource: undefined, newResource: resource, options: undefined },
                { oldResource: resource, newResource: undefined, options: undefined }
            ]
        })).then((result) => {
            assert_1.default.strictEqual(result, true);
            assert_1.default.strictEqual(movedResources.get(resource), resource);
            assert_1.default.strictEqual(createdResources.has(resource), true);
            assert_1.default.strictEqual(deletedResources.has(resource), true);
        });
    });
    test('applyWorkspaceEdit can control undo/redo stack 1', async () => {
        const model = modelService.getModel(existingResource);
        const edit1 = {
            range: new range_js_1.Range(1, 1, 1, 2),
            text: 'h',
            forceMoveMarkers: false
        };
        const applied1 = await editors.$tryApplyEdits(editorId, model.getVersionId(), [edit1], { undoStopBefore: false, undoStopAfter: false });
        assert_1.default.strictEqual(applied1, true);
        assert_1.default.strictEqual(model.getValue(), 'hello world!');
        const edit2 = {
            range: new range_js_1.Range(1, 2, 1, 6),
            text: 'ELLO',
            forceMoveMarkers: false
        };
        const applied2 = await editors.$tryApplyEdits(editorId, model.getVersionId(), [edit2], { undoStopBefore: false, undoStopAfter: false });
        assert_1.default.strictEqual(applied2, true);
        assert_1.default.strictEqual(model.getValue(), 'hELLO world!');
        await model.undo();
        assert_1.default.strictEqual(model.getValue(), 'Hello world!');
    });
    test('applyWorkspaceEdit can control undo/redo stack 2', async () => {
        const model = modelService.getModel(existingResource);
        const edit1 = {
            range: new range_js_1.Range(1, 1, 1, 2),
            text: 'h',
            forceMoveMarkers: false
        };
        const applied1 = await editors.$tryApplyEdits(editorId, model.getVersionId(), [edit1], { undoStopBefore: false, undoStopAfter: false });
        assert_1.default.strictEqual(applied1, true);
        assert_1.default.strictEqual(model.getValue(), 'hello world!');
        const edit2 = {
            range: new range_js_1.Range(1, 2, 1, 6),
            text: 'ELLO',
            forceMoveMarkers: false
        };
        const applied2 = await editors.$tryApplyEdits(editorId, model.getVersionId(), [edit2], { undoStopBefore: true, undoStopAfter: false });
        assert_1.default.strictEqual(applied2, true);
        assert_1.default.strictEqual(model.getValue(), 'hELLO world!');
        await model.undo();
        assert_1.default.strictEqual(model.getValue(), 'hello world!');
    });
});
