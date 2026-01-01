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
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const textEditorModel_js_1 = require("../../../../common/editor/textEditorModel.js");
const language_js_1 = require("../../../../../editor/common/languages/language.js");
const languageService_js_1 = require("../../../../../editor/common/services/languageService.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const modelService_js_1 = require("../../../../../editor/common/services/modelService.js");
const textModel_js_1 = require("../../../../../editor/common/model/textModel.js");
const textResourceConfiguration_js_1 = require("../../../../../editor/common/services/textResourceConfiguration.js");
const undoRedo_js_1 = require("../../../../../platform/undoRedo/common/undoRedo.js");
const undoRedoService_js_1 = require("../../../../../platform/undoRedo/common/undoRedoService.js");
const testDialogService_js_1 = require("../../../../../platform/dialogs/test/common/testDialogService.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
const testNotificationService_js_1 = require("../../../../../platform/notification/test/common/testNotificationService.js");
const notification_js_1 = require("../../../../../platform/notification/common/notification.js");
const workbenchTestServices_js_1 = require("../../../common/workbenchTestServices.js");
const themeService_js_1 = require("../../../../../platform/theme/common/themeService.js");
const testThemeService_js_1 = require("../../../../../platform/theme/test/common/testThemeService.js");
const editorModel_js_1 = require("../../../../common/editor/editorModel.js");
const mime_js_1 = require("../../../../../base/common/mime.js");
const languageDetectionWorkerServiceImpl_js_1 = require("../../../../services/languageDetection/browser/languageDetectionWorkerServiceImpl.js");
const environmentService_js_1 = require("../../../../services/environment/common/environmentService.js");
const workbenchTestServices_js_2 = require("../../workbenchTestServices.js");
const testLanguageConfigurationService_js_1 = require("../../../../../editor/test/common/modes/testLanguageConfigurationService.js");
const languageConfigurationRegistry_js_1 = require("../../../../../editor/common/languages/languageConfigurationRegistry.js");
const testAccessibilityService_js_1 = require("../../../../../platform/accessibility/test/common/testAccessibilityService.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const treeSitterLibraryService_js_1 = require("../../../../../editor/common/services/treeSitter/treeSitterLibraryService.js");
const testTreeSitterLibraryService_js_1 = require("../../../../../editor/test/common/services/testTreeSitterLibraryService.js");
suite('EditorModel', () => {
    class MyEditorModel extends editorModel_js_1.EditorModel {
    }
    class MyTextEditorModel extends textEditorModel_js_1.BaseTextEditorModel {
        testCreateTextEditorModel(value, resource, preferredLanguageId) {
            return super.createTextEditorModel(value, resource, preferredLanguageId);
        }
        isReadonly() {
            return false;
        }
    }
    function stubModelService(instantiationService) {
        const dialogService = new testDialogService_js_1.TestDialogService();
        const notificationService = new testNotificationService_js_1.TestNotificationService();
        const undoRedoService = new undoRedoService_js_1.UndoRedoService(dialogService, notificationService);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, workbenchTestServices_js_2.TestEnvironmentService);
        instantiationService.stub(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService());
        instantiationService.stub(textResourceConfiguration_js_1.ITextResourcePropertiesService, new workbenchTestServices_js_1.TestTextResourcePropertiesService(instantiationService.get(configuration_js_1.IConfigurationService)));
        instantiationService.stub(dialogs_js_1.IDialogService, dialogService);
        instantiationService.stub(notification_js_1.INotificationService, notificationService);
        instantiationService.stub(undoRedo_js_1.IUndoRedoService, undoRedoService);
        instantiationService.stub(editorService_js_1.IEditorService, disposables.add(new workbenchTestServices_js_2.TestEditorService()));
        instantiationService.stub(themeService_js_1.IThemeService, new testThemeService_js_1.TestThemeService());
        instantiationService.stub(languageConfigurationRegistry_js_1.ILanguageConfigurationService, disposables.add(new testLanguageConfigurationService_js_1.TestLanguageConfigurationService()));
        instantiationService.stub(storage_js_1.IStorageService, disposables.add(new workbenchTestServices_js_1.TestStorageService()));
        instantiationService.stub(treeSitterLibraryService_js_1.ITreeSitterLibraryService, new testTreeSitterLibraryService_js_1.TestTreeSitterLibraryService());
        return disposables.add(instantiationService.createInstance(modelService_js_1.ModelService));
    }
    let instantiationService;
    let languageService;
    const disposables = new lifecycle_js_1.DisposableStore();
    setup(() => {
        instantiationService = disposables.add(new instantiationServiceMock_js_1.TestInstantiationService());
        languageService = instantiationService.stub(language_js_1.ILanguageService, languageService_js_1.LanguageService);
    });
    teardown(() => {
        disposables.clear();
    });
    test('basics', async () => {
        let counter = 0;
        const model = disposables.add(new MyEditorModel());
        disposables.add(model.onWillDispose(() => {
            (0, assert_1.default)(true);
            counter++;
        }));
        await model.resolve();
        assert_1.default.strictEqual(model.isDisposed(), false);
        assert_1.default.strictEqual(model.isResolved(), true);
        model.dispose();
        assert_1.default.strictEqual(counter, 1);
        assert_1.default.strictEqual(model.isDisposed(), true);
    });
    test('BaseTextEditorModel', async () => {
        const modelService = stubModelService(instantiationService);
        const model = disposables.add(new MyTextEditorModel(modelService, languageService, disposables.add(instantiationService.createInstance(languageDetectionWorkerServiceImpl_js_1.LanguageDetectionService)), instantiationService.createInstance(testAccessibilityService_js_1.TestAccessibilityService)));
        await model.resolve();
        disposables.add(model.testCreateTextEditorModel((0, textModel_js_1.createTextBufferFactory)('foo'), null, mime_js_1.Mimes.text));
        assert_1.default.strictEqual(model.isResolved(), true);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
