"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToggleTestingPeekHistory = exports.OpenMessageInEditorAction = exports.CollapsePeekStack = exports.GoToPreviousMessageAction = exports.GoToNextMessageAction = exports.CloseTestPeek = exports.TestResultsView = exports.TestingOutputPeekController = exports.TestingPeekOpener = void 0;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const aria_js_1 = require("../../../../base/browser/ui/aria/aria.js");
const async_js_1 = require("../../../../base/common/async.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const color_js_1 = require("../../../../base/common/color.js");
const event_js_1 = require("../../../../base/common/event.js");
const iconLabels_js_1 = require("../../../../base/common/iconLabels.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const lazy_js_1 = require("../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const editorExtensions_js_1 = require("../../../../editor/browser/editorExtensions.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const embeddedCodeEditorWidget_js_1 = require("../../../../editor/browser/widget/codeEditor/embeddedCodeEditorWidget.js");
const embeddedDiffEditorWidget_js_1 = require("../../../../editor/browser/widget/diffEditor/embeddedDiffEditorWidget.js");
const editorOptions_js_1 = require("../../../../editor/common/config/editorOptions.js");
const range_js_1 = require("../../../../editor/common/core/range.js");
const editorCommon_js_1 = require("../../../../editor/common/editorCommon.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
const peekView_js_1 = require("../../../../editor/contrib/peekView/browser/peekView.js");
const nls_js_1 = require("../../../../nls.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const menuEntryActionViewItem_js_1 = require("../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const editor_js_1 = require("../../../../platform/editor/common/editor.js");
const serviceCollection_js_1 = require("../../../../platform/instantiation/common/serviceCollection.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const platformObservableUtils_js_1 = require("../../../../platform/observable/common/platformObservableUtils.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const viewPane_js_1 = require("../../../browser/parts/views/viewPane.js");
const configuration_js_1 = require("../common/configuration.js");
const constants_js_1 = require("../common/constants.js");
const observableValue_js_1 = require("../common/observableValue.js");
const storedValue_js_1 = require("../common/storedValue.js");
const testResult_js_1 = require("../common/testResult.js");
const testTypes_js_1 = require("../common/testTypes.js");
const testingContextKeys_js_1 = require("../common/testingContextKeys.js");
const testingPeekOpener_js_1 = require("../common/testingPeekOpener.js");
const testingStates_js_1 = require("../common/testingStates.js");
const testingUri_js_1 = require("../common/testingUri.js");
const testMessageColorizer_js_1 = require("./testMessageColorizer.js");
const testResultsSubject_js_1 = require("./testResultsView/testResultsSubject.js");
const testResultsViewContent_js_1 = require("./testResultsView/testResultsViewContent.js");
const theme_js_1 = require("./theme.js");
/** Iterates through every message in every result */
function* allMessages([result]) {
    if (!result) {
        return;
    }
    for (const test of result.tests) {
        for (let taskIndex = 0; taskIndex < test.tasks.length; taskIndex++) {
            const messages = test.tasks[taskIndex].messages;
            for (let messageIndex = 0; messageIndex < messages.length; messageIndex++) {
                if (messages[messageIndex].type === testTypes_js_1.TestMessageType.Error) {
                    yield { result, test, taskIndex, messageIndex };
                }
            }
        }
    }
}
function messageItReferenceToUri({ result, test, taskIndex, messageIndex }) {
    return (0, testingUri_js_1.buildTestUri)({
        type: testingUri_js_1.TestUriType.ResultMessage,
        resultId: result.id,
        testExtId: test.item.extId,
        taskIndex,
        messageIndex,
    });
}
class TestingPeekOpener extends lifecycle_js_1.Disposable {
    constructor(configuration, editorService, codeEditorService, testResults, testService, storageService, viewsService, commandService, notificationService) {
        super();
        this.configuration = configuration;
        this.editorService = editorService;
        this.codeEditorService = codeEditorService;
        this.testResults = testResults;
        this.testService = testService;
        this.viewsService = viewsService;
        this.commandService = commandService;
        this.notificationService = notificationService;
        this._register(testResults.onTestChanged(this.openPeekOnFailure, this));
        this.historyVisible = this._register(observableValue_js_1.MutableObservableValue.stored(new storedValue_js_1.StoredValue({
            key: 'testHistoryVisibleInPeek',
            scope: storage_js_1.StorageScope.PROFILE,
            target: storage_js_1.StorageTarget.USER,
        }, storageService), false));
    }
    /** @inheritdoc */
    async open() {
        let uri;
        const active = this.editorService.activeTextEditorControl;
        if ((0, editorBrowser_js_1.isCodeEditor)(active) && active.getModel()?.uri) {
            const modelUri = active.getModel()?.uri;
            if (modelUri) {
                uri = await this.getFileCandidateMessage(modelUri, active.getPosition());
            }
        }
        if (!uri) {
            uri = this.lastUri;
        }
        if (!uri) {
            uri = this.getAnyCandidateMessage();
        }
        if (!uri) {
            return false;
        }
        return this.showPeekFromUri(uri);
    }
    /** @inheritdoc */
    tryPeekFirstError(result, test, options) {
        const candidate = this.getFailedCandidateMessage(test);
        if (!candidate) {
            return false;
        }
        this.showPeekFromUri({
            type: testingUri_js_1.TestUriType.ResultMessage,
            documentUri: candidate.location.uri,
            taskIndex: candidate.taskId,
            messageIndex: candidate.index,
            resultId: result.id,
            testExtId: test.item.extId,
        }, undefined, { selection: candidate.location.range, selectionRevealType: editor_js_1.TextEditorSelectionRevealType.NearTopIfOutsideViewport, ...options });
        return true;
    }
    /** @inheritdoc */
    peekUri(uri, options = {}) {
        const parsed = (0, testingUri_js_1.parseTestUri)(uri);
        const result = parsed && this.testResults.getResult(parsed.resultId);
        if (!parsed || !result || !('testExtId' in parsed)) {
            return false;
        }
        if (!('messageIndex' in parsed)) {
            return false;
        }
        const message = result.getStateById(parsed.testExtId)?.tasks[parsed.taskIndex].messages[parsed.messageIndex];
        if (!message?.location) {
            return false;
        }
        this.showPeekFromUri({
            type: testingUri_js_1.TestUriType.ResultMessage,
            documentUri: message.location.uri,
            taskIndex: parsed.taskIndex,
            messageIndex: parsed.messageIndex,
            resultId: result.id,
            testExtId: parsed.testExtId,
        }, options.inEditor, { selection: message.location.range, ...options.options });
        return true;
    }
    /** @inheritdoc */
    closeAllPeeks() {
        for (const editor of this.codeEditorService.listCodeEditors()) {
            TestingOutputPeekController.get(editor)?.removePeek();
        }
    }
    openCurrentInEditor() {
        const current = this.getActiveControl();
        if (!current) {
            return;
        }
        const options = { pinned: false, revealIfOpened: true };
        if (current instanceof testResultsSubject_js_1.TaskSubject || current instanceof testResultsSubject_js_1.TestOutputSubject) {
            this.editorService.openEditor({ resource: current.outputUri, options });
            return;
        }
        if (current instanceof testResultsSubject_js_1.TestOutputSubject) {
            this.editorService.openEditor({ resource: current.outputUri, options });
            return;
        }
        const message = current.message;
        if (current.isDiffable) {
            this.editorService.openEditor({
                original: { resource: current.expectedUri },
                modified: { resource: current.actualUri },
                options,
            });
        }
        else if (typeof message.message === 'string') {
            this.editorService.openEditor({ resource: current.messageUri, options });
        }
        else {
            this.commandService.executeCommand('markdown.showPreview', current.messageUri).catch(err => {
                this.notificationService.error((0, nls_js_1.localize)('testing.markdownPeekError', 'Could not open markdown preview: {0}.\n\nPlease make sure the markdown extension is enabled.', err.message));
            });
        }
    }
    getActiveControl() {
        const editor = getPeekedEditorFromFocus(this.codeEditorService);
        const controller = editor && TestingOutputPeekController.get(editor);
        return controller?.subject.get() ?? this.viewsService.getActiveViewWithId(constants_js_1.Testing.ResultsViewId)?.subject;
    }
    /** @inheritdoc */
    async showPeekFromUri(uri, editor, options) {
        if ((0, editorBrowser_js_1.isCodeEditor)(editor)) {
            this.lastUri = uri;
            TestingOutputPeekController.get(editor)?.show((0, testingUri_js_1.buildTestUri)(this.lastUri));
            return true;
        }
        const pane = await this.editorService.openEditor({
            resource: uri.documentUri,
            options: { revealIfOpened: true, ...options }
        });
        const control = pane?.getControl();
        if (!(0, editorBrowser_js_1.isCodeEditor)(control)) {
            return false;
        }
        this.lastUri = uri;
        TestingOutputPeekController.get(control)?.show((0, testingUri_js_1.buildTestUri)(this.lastUri));
        return true;
    }
    /**
     * Opens the peek view on a test failure, based on user preferences.
     */
    openPeekOnFailure(evt) {
        if (evt.reason !== testResult_js_1.TestResultItemChangeReason.OwnStateChange) {
            return;
        }
        const candidate = this.getFailedCandidateMessage(evt.item);
        if (!candidate) {
            return;
        }
        if (evt.result.request.continuous && !(0, configuration_js_1.getTestingConfiguration)(this.configuration, configuration_js_1.TestingConfigKeys.AutoOpenPeekViewDuringContinuousRun)) {
            return;
        }
        const editors = this.codeEditorService.listCodeEditors();
        const cfg = (0, configuration_js_1.getTestingConfiguration)(this.configuration, configuration_js_1.TestingConfigKeys.AutoOpenPeekView);
        // don't show the peek if the user asked to only auto-open peeks for visible tests,
        // and this test is not in any of the editors' models.
        switch (cfg) {
            case configuration_js_1.AutoOpenPeekViewWhen.FailureVisible: {
                const visibleEditors = this.editorService.visibleTextEditorControls;
                const editorUris = new Set(visibleEditors.filter(editorBrowser_js_1.isCodeEditor).map(e => e.getModel()?.uri.toString()));
                if (!iterator_js_1.Iterable.some((0, testResult_js_1.resultItemParents)(evt.result, evt.item), i => i.item.uri && editorUris.has(i.item.uri.toString()))) {
                    return;
                }
                break; //continue
            }
            case configuration_js_1.AutoOpenPeekViewWhen.FailureAnywhere:
                break; //continue
            default:
                return; // never show
        }
        const controllers = editors.map(TestingOutputPeekController.get);
        if (controllers.some(c => c?.subject.get())) {
            return;
        }
        this.tryPeekFirstError(evt.result, evt.item);
    }
    /**
     * Gets the message closest to the given position from a test in the file.
     */
    async getFileCandidateMessage(uri, position) {
        let best;
        let bestDistance = Infinity;
        // Get all tests for the document. In those, find one that has a test
        // message closest to the cursor position.
        const demandedUriStr = uri.toString();
        for (const test of this.testService.collection.all) {
            const result = this.testResults.getStateById(test.item.extId);
            if (!result) {
                continue;
            }
            (0, testResultsSubject_js_1.mapFindTestMessage)(result[1], (_task, message, messageIndex, taskIndex) => {
                if (message.type !== testTypes_js_1.TestMessageType.Error || !message.location || message.location.uri.toString() !== demandedUriStr) {
                    return;
                }
                const distance = position ? Math.abs(position.lineNumber - message.location.range.startLineNumber) : 0;
                if (!best || distance <= bestDistance) {
                    bestDistance = distance;
                    best = {
                        type: testingUri_js_1.TestUriType.ResultMessage,
                        testExtId: result[1].item.extId,
                        resultId: result[0].id,
                        taskIndex,
                        messageIndex,
                        documentUri: uri,
                    };
                }
            });
        }
        return best;
    }
    /**
     * Gets any possible still-relevant message from the results.
     */
    getAnyCandidateMessage() {
        const seen = new Set();
        for (const result of this.testResults.results) {
            for (const test of result.tests) {
                if (seen.has(test.item.extId)) {
                    continue;
                }
                seen.add(test.item.extId);
                const found = (0, testResultsSubject_js_1.mapFindTestMessage)(test, (task, message, messageIndex, taskIndex) => (message.location && {
                    type: testingUri_js_1.TestUriType.ResultMessage,
                    testExtId: test.item.extId,
                    resultId: result.id,
                    taskIndex,
                    messageIndex,
                    documentUri: message.location.uri,
                }));
                if (found) {
                    return found;
                }
            }
        }
        return undefined;
    }
    /**
     * Gets the first failed message that can be displayed from the result.
     */
    getFailedCandidateMessage(test) {
        const fallbackLocation = test.item.uri && test.item.range
            ? { uri: test.item.uri, range: test.item.range }
            : undefined;
        let best;
        (0, testResultsSubject_js_1.mapFindTestMessage)(test, (task, message, messageIndex, taskId) => {
            const location = message.location || fallbackLocation;
            if (!(0, testingStates_js_1.isFailedState)(task.state) || !location) {
                return;
            }
            if (best && message.type !== testTypes_js_1.TestMessageType.Error) {
                return;
            }
            best = { taskId, index: messageIndex, message, location };
        });
        return best;
    }
}
exports.TestingPeekOpener = TestingPeekOpener;
TestingPeekOpener.ID = 'workbench.contrib.testing.peekOpener';
/**
 * Adds output/message peek functionality to code editors.
 */
class TestingOutputPeekController extends lifecycle_js_1.Disposable {
    /**
     * Gets the controller associated with the given code editor.
     */
    static get(editor) {
        return editor.getContribution(constants_js_1.Testing.OutputPeekContributionId);
    }
    constructor(editor, codeEditorService, instantiationService, testResults, contextKeyService) {
        super();
        this.editor = editor;
        this.codeEditorService = codeEditorService;
        this.instantiationService = instantiationService;
        this.testResults = testResults;
        /**
         * Currently-shown peek view.
         */
        this.peek = this._register((0, observable_js_1.disposableObservableValue)('TestingOutputPeek', undefined));
        /**
         * Gets the currently display subject. Undefined if the peek is not open.
         */
        this.subject = (0, observable_js_1.derived)(reader => this.peek.read(reader)?.current.read(reader));
        this.visible = testingContextKeys_js_1.TestingContextKeys.isPeekVisible.bindTo(contextKeyService);
        this._register(editor.onDidChangeModel(() => this.peek.set(undefined, undefined)));
        this._register(testResults.onResultsChanged(this.closePeekOnCertainResultEvents, this));
        this._register(testResults.onTestChanged(this.closePeekOnTestChange, this));
    }
    /**
     * Shows a peek for the message in the editor.
     */
    async show(uri) {
        const subject = this.retrieveTest(uri);
        if (subject) {
            this.showSubject(subject);
        }
    }
    /**
     * Shows a peek for the existing inspect subject.
     */
    async showSubject(subject) {
        if (!this.peek.get()) {
            const peek = this.instantiationService.createInstance(TestResultsPeek, this.editor);
            this.peek.set(peek, undefined);
            peek.onDidClose(() => {
                this.visible.set(false);
                this.peek.set(undefined, undefined);
            });
            this.visible.set(true);
            peek.create();
        }
        if (subject instanceof testResultsSubject_js_1.MessageSubject) {
            (0, aria_js_1.alert)((0, testMessageColorizer_js_1.renderTestMessageAsText)(subject.message.message));
        }
        this.peek.get().setModel(subject);
    }
    async openAndShow(uri) {
        const subject = this.retrieveTest(uri);
        if (!subject) {
            return;
        }
        if (!subject.revealLocation || subject.revealLocation.uri.toString() === this.editor.getModel()?.uri.toString()) {
            return this.show(uri);
        }
        const otherEditor = await this.codeEditorService.openCodeEditor({
            resource: subject.revealLocation.uri,
            options: { pinned: false, revealIfOpened: true }
        }, this.editor);
        if (otherEditor) {
            TestingOutputPeekController.get(otherEditor)?.removePeek();
            return TestingOutputPeekController.get(otherEditor)?.show(uri);
        }
    }
    /**
     * Disposes the peek view, if any.
     */
    removePeek() {
        this.peek.set(undefined, undefined);
    }
    /**
     * Collapses all displayed stack frames.
     */
    collapseStack() {
        this.peek.get()?.collapseStack();
    }
    /**
     * Shows the next message in the peek, if possible.
     */
    next() {
        const subject = this.peek.get()?.current.get();
        if (!subject) {
            return;
        }
        let first;
        let found = false;
        for (const m of allMessages(this.testResults.results)) {
            first ?? (first = m);
            if (subject instanceof testResultsSubject_js_1.TaskSubject && m.result.id === subject.result.id) {
                found = true; // open the first message found in the current result
            }
            if (found) {
                this.openAndShow(messageItReferenceToUri(m));
                return;
            }
            if (subject instanceof testResultsSubject_js_1.TestOutputSubject && subject.test.item.extId === m.test.item.extId && subject.taskIndex === m.taskIndex && subject.result.id === m.result.id) {
                found = true;
            }
            if (subject instanceof testResultsSubject_js_1.MessageSubject && subject.test.extId === m.test.item.extId && subject.messageIndex === m.messageIndex && subject.taskIndex === m.taskIndex && subject.result.id === m.result.id) {
                found = true;
            }
        }
        if (first) {
            this.openAndShow(messageItReferenceToUri(first));
        }
    }
    /**
     * Shows the previous message in the peek, if possible.
     */
    previous() {
        const subject = this.subject.get();
        if (!subject) {
            return;
        }
        let previous; // pointer to the last message
        let previousLockedIn = false; // whether the last message was verified as previous to the current subject
        let last; // overall last message
        for (const m of allMessages(this.testResults.results)) {
            last = m;
            if (!previousLockedIn) {
                if (subject instanceof testResultsSubject_js_1.TaskSubject) {
                    if (m.result.id === subject.result.id) {
                        previousLockedIn = true;
                    }
                    continue;
                }
                if (subject instanceof testResultsSubject_js_1.TestOutputSubject) {
                    if (m.test.item.extId === subject.test.item.extId && m.result.id === subject.result.id && m.taskIndex === subject.taskIndex) {
                        previousLockedIn = true;
                    }
                    continue;
                }
                if (subject.test.extId === m.test.item.extId && subject.messageIndex === m.messageIndex && subject.taskIndex === m.taskIndex && subject.result.id === m.result.id) {
                    previousLockedIn = true;
                    continue;
                }
                previous = m;
            }
        }
        const target = previous || last;
        if (target) {
            this.openAndShow(messageItReferenceToUri(target));
        }
    }
    /**
     * Removes the peek view if it's being displayed on the given test ID.
     */
    removeIfPeekingForTest(testId) {
        const c = this.subject.get();
        if (c && c instanceof testResultsSubject_js_1.MessageSubject && c.test.extId === testId) {
            this.peek.set(undefined, undefined);
        }
    }
    /**
     * If the test we're currently showing has its state change to something
     * else, then clear the peek.
     */
    closePeekOnTestChange(evt) {
        if (evt.reason !== testResult_js_1.TestResultItemChangeReason.OwnStateChange || evt.previousState === evt.item.ownComputedState) {
            return;
        }
        this.removeIfPeekingForTest(evt.item.item.extId);
    }
    closePeekOnCertainResultEvents(evt) {
        if ('started' in evt) {
            this.peek.set(undefined, undefined); // close peek when runs start
        }
        if ('removed' in evt && this.testResults.results.length === 0) {
            this.peek.set(undefined, undefined); // close the peek if results are cleared
        }
    }
    retrieveTest(uri) {
        const parts = (0, testingUri_js_1.parseTestUri)(uri);
        if (!parts) {
            return undefined;
        }
        const result = this.testResults.results.find(r => r.id === parts.resultId);
        if (!result) {
            return;
        }
        if (parts.type === testingUri_js_1.TestUriType.TaskOutput) {
            return new testResultsSubject_js_1.TaskSubject(result, parts.taskIndex);
        }
        if (parts.type === testingUri_js_1.TestUriType.TestOutput) {
            const test = result.getStateById(parts.testExtId);
            if (!test) {
                return;
            }
            return new testResultsSubject_js_1.TestOutputSubject(result, parts.taskIndex, test);
        }
        const { testExtId, taskIndex, messageIndex } = parts;
        const test = result?.getStateById(testExtId);
        if (!test || !test.tasks[parts.taskIndex]) {
            return;
        }
        return new testResultsSubject_js_1.MessageSubject(result, test, taskIndex, messageIndex);
    }
}
exports.TestingOutputPeekController = TestingOutputPeekController;
class TestResultsPeek extends peekView_js_1.PeekViewWidget {
    constructor(editor, themeService, peekViewService, testingPeek, contextKeyService, menuService, instantiationService, modelService, codeEditorService, uriIdentityService) {
        super(editor, { showFrame: true, frameWidth: 1, showArrow: true, isResizeable: true, isAccessible: true, className: 'test-output-peek' }, instantiationService);
        this.themeService = themeService;
        this.testingPeek = testingPeek;
        this.contextKeyService = contextKeyService;
        this.menuService = menuService;
        this.modelService = modelService;
        this.codeEditorService = codeEditorService;
        this.uriIdentityService = uriIdentityService;
        this.current = (0, observable_js_1.observableValue)('testPeekCurrent', undefined);
        this.resizeOnNextContentHeightUpdate = false;
        this._disposables.add(themeService.onDidColorThemeChange(this.applyTheme, this));
        peekViewService.addExclusiveWidget(editor, this);
    }
    _getMaximumHeightInLines() {
        const defaultMaxHeight = super._getMaximumHeightInLines();
        const contentHeight = this.content?.contentHeight;
        if (!contentHeight) { // undefined or 0
            return defaultMaxHeight;
        }
        if (this.testingPeek.historyVisible.value) { // don't cap height with the history split
            return defaultMaxHeight;
        }
        const lineHeight = this.editor.getOption(editorOptions_js_1.EditorOption.lineHeight);
        // 41 is experimentally determined to be the overhead of the peek view itself
        // to avoid showing scrollbars by default in its content.
        const basePeekOverhead = 41;
        return Math.min(defaultMaxHeight || Infinity, (contentHeight + basePeekOverhead) / lineHeight + 1);
    }
    applyTheme() {
        const theme = this.themeService.getColorTheme();
        const current = this.current.get();
        const isError = current instanceof testResultsSubject_js_1.MessageSubject && current.message.type === testTypes_js_1.TestMessageType.Error;
        const borderColor = (isError ? theme.getColor(theme_js_1.testingPeekBorder) : theme.getColor(theme_js_1.testingMessagePeekBorder)) || color_js_1.Color.transparent;
        const headerBg = (isError ? theme.getColor(theme_js_1.testingPeekHeaderBackground) : theme.getColor(theme_js_1.testingPeekMessageHeaderBackground)) || color_js_1.Color.transparent;
        const editorBg = theme.getColor(colorRegistry_js_1.editorBackground);
        this.style({
            arrowColor: borderColor,
            frameColor: borderColor,
            headerBackgroundColor: editorBg && headerBg ? headerBg.makeOpaque(editorBg) : headerBg,
            primaryHeadingColor: theme.getColor(peekView_js_1.peekViewTitleForeground),
            secondaryHeadingColor: theme.getColor(peekView_js_1.peekViewTitleInfoForeground)
        });
    }
    _fillContainer(container) {
        if (!this.scopedContextKeyService) {
            this.scopedContextKeyService = this._disposables.add(this.contextKeyService.createScoped(container));
            testingContextKeys_js_1.TestingContextKeys.isInPeek.bindTo(this.scopedContextKeyService).set(true);
            const instaService = this._disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, this.scopedContextKeyService])));
            this.content = this._disposables.add(instaService.createInstance(testResultsViewContent_js_1.TestResultsViewContent, this.editor, { historyVisible: this.testingPeek.historyVisible, showRevealLocationOnMessages: false, locationForProgress: constants_js_1.Testing.ResultsViewId }));
            this._disposables.add(this.content.onClose(() => {
                TestingOutputPeekController.get(this.editor)?.removePeek();
            }));
        }
        super._fillContainer(container);
    }
    _fillHead(container) {
        super._fillHead(container);
        const menuContextKeyService = this._disposables.add(this.contextKeyService.createScoped(container));
        this._disposables.add((0, platformObservableUtils_js_1.bindContextKey)(testingContextKeys_js_1.TestingContextKeys.peekHasStack, menuContextKeyService, reader => (0, testResultsSubject_js_1.inspectSubjectHasStack)(this.current.read(reader))));
        const menu = this.menuService.createMenu(actions_js_1.MenuId.TestPeekTitle, menuContextKeyService);
        const actionBar = this._actionbarWidget;
        this._disposables.add(menu.onDidChange(() => {
            actions.length = 0;
            (0, menuEntryActionViewItem_js_1.fillInActionBarActions)(menu.getActions(), actions);
            while (actionBar.getAction(1)) {
                actionBar.pull(0); // remove all but the view's default "close" button
            }
            actionBar.push(actions, { label: false, icon: true, index: 0 });
        }));
        const actions = [];
        (0, menuEntryActionViewItem_js_1.fillInActionBarActions)(menu.getActions(), actions);
        actionBar.push(actions, { label: false, icon: true, index: 0 });
    }
    _fillBody(containerElement) {
        this.content.fillBody(containerElement);
        // Resize on height updates for a short time to allow any heights made
        // by editor contributions to come into effect before.
        const contentHeightSettleTimer = this._disposables.add(new async_js_1.RunOnceScheduler(() => {
            this.resizeOnNextContentHeightUpdate = false;
        }, 500));
        this._disposables.add(this.content.onDidChangeContentHeight(height => {
            if (!this.resizeOnNextContentHeightUpdate || !height) {
                return;
            }
            const displayed = this._getMaximumHeightInLines();
            if (displayed) {
                this._relayout(Math.min(displayed, this.getVisibleEditorLines() / 2), true);
                if (!contentHeightSettleTimer.isScheduled()) {
                    contentHeightSettleTimer.schedule();
                }
            }
        }));
        this._disposables.add(this.content.onDidRequestReveal(sub => {
            TestingOutputPeekController.get(this.editor)?.show(sub instanceof testResultsSubject_js_1.MessageSubject
                ? sub.messageUri
                : sub.outputUri);
        }));
    }
    /**
     * Updates the test to be shown.
     */
    setModel(subject) {
        if (subject instanceof testResultsSubject_js_1.TaskSubject || subject instanceof testResultsSubject_js_1.TestOutputSubject) {
            this.current.set(subject, undefined);
            return this.showInPlace(subject);
        }
        const previous = this.current;
        const revealLocation = subject.revealLocation?.range.getStartPosition();
        if (!revealLocation && !previous) {
            return Promise.resolve();
        }
        this.current.set(subject, undefined);
        if (!revealLocation) {
            return this.showInPlace(subject);
        }
        this.resizeOnNextContentHeightUpdate = true;
        this.show(revealLocation, 10); // 10 is just a random number, we resize once content is available
        this.editor.revealRangeNearTopIfOutsideViewport(range_js_1.Range.fromPositions(revealLocation), editorCommon_js_1.ScrollType.Smooth);
        return this.showInPlace(subject);
    }
    /**
     * Collapses all displayed stack frames.
     */
    collapseStack() {
        this.content.collapseStack();
    }
    getVisibleEditorLines() {
        // note that we don't use the view ranges because we don't want to get
        // thrown off by large wrapping lines. Being approximate here is okay.
        return Math.round(this.editor.getDomNode().clientHeight / this.editor.getOption(editorOptions_js_1.EditorOption.lineHeight));
    }
    /**
     * Shows a message in-place without showing or changing the peek location.
     * This is mostly used if peeking a message without a location.
     */
    async showInPlace(subject) {
        if (subject instanceof testResultsSubject_js_1.MessageSubject) {
            const message = subject.message;
            this.setTitle(firstLine((0, testMessageColorizer_js_1.renderTestMessageAsText)(message.message)), (0, iconLabels_js_1.stripIcons)(subject.test.label));
        }
        else {
            this.setTitle((0, nls_js_1.localize)('testOutputTitle', 'Test Output'));
        }
        this.applyTheme();
        await this.content.reveal({ subject, preserveFocus: false });
    }
    /** @override */
    _doLayoutBody(height, width) {
        super._doLayoutBody(height, width);
        this.content.onLayoutBody(height, width);
    }
    /** @override */
    _onWidth(width) {
        super._onWidth(width);
        if (this.dimension) {
            this.dimension = new dom.Dimension(width, this.dimension.height);
        }
        this.content.onWidth(width);
    }
}
class TestResultsView extends viewPane_js_1.ViewPane {
    constructor(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService, resultService) {
        super(options, keybindingService, contextMenuService, configurationService, contextKeyService, viewDescriptorService, instantiationService, openerService, themeService, hoverService);
        this.resultService = resultService;
        this.content = new lazy_js_1.Lazy(() => this._register(this.instantiationService.createInstance(testResultsViewContent_js_1.TestResultsViewContent, undefined, {
            historyVisible: (0, observableValue_js_1.staticObservableValue)(true),
            showRevealLocationOnMessages: true,
            locationForProgress: constants_js_1.Testing.ExplorerViewId,
        })));
    }
    get subject() {
        return this.content.rawValue?.current;
    }
    showLatestRun(preserveFocus = false) {
        const result = this.resultService.results.find(r => r.tasks.length);
        if (!result) {
            return;
        }
        this.content.rawValue?.reveal({ preserveFocus, subject: new testResultsSubject_js_1.TaskSubject(result, 0) });
    }
    renderBody(container) {
        super.renderBody(container);
        // Avoid rendering into the body until it's attached the DOM, as it can
        // result in rendering issues in the terminal (#194156)
        if (this.isBodyVisible()) {
            this.renderContent(container);
        }
        else {
            this._register(event_js_1.Event.once(event_js_1.Event.filter(this.onDidChangeBodyVisibility, Boolean))(() => this.renderContent(container)));
        }
    }
    layoutBody(height, width) {
        super.layoutBody(height, width);
        this.content.rawValue?.onLayoutBody(height, width);
    }
    renderContent(container) {
        const content = this.content.value;
        content.fillBody(container);
        this._register(content.onDidRequestReveal(subject => content.reveal({ preserveFocus: true, subject })));
        const [lastResult] = this.resultService.results;
        if (lastResult && lastResult.tasks.length) {
            content.reveal({ preserveFocus: true, subject: new testResultsSubject_js_1.TaskSubject(lastResult, 0) });
        }
    }
}
exports.TestResultsView = TestResultsView;
const firstLine = (str) => {
    const index = str.indexOf('\n');
    return index === -1 ? str : str.slice(0, index);
};
function getOuterEditorFromDiffEditor(codeEditorService) {
    const diffEditors = codeEditorService.listDiffEditors();
    for (const diffEditor of diffEditors) {
        if (diffEditor.hasTextFocus() && diffEditor instanceof embeddedDiffEditorWidget_js_1.EmbeddedDiffEditorWidget) {
            return diffEditor.getParentEditor();
        }
    }
    return null;
}
class CloseTestPeek extends editorExtensions_js_1.EditorAction2 {
    constructor() {
        super({
            id: 'editor.closeTestPeek',
            title: (0, nls_js_1.localize2)('close', 'Close'),
            icon: codicons_js_1.Codicon.close,
            precondition: contextkey_js_1.ContextKeyExpr.or(testingContextKeys_js_1.TestingContextKeys.isInPeek, testingContextKeys_js_1.TestingContextKeys.isPeekVisible),
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib - 101,
                primary: keyCodes_js_1.KeyCode.Escape,
                when: contextkey_js_1.ContextKeyExpr.not('config.editor.stablePeek')
            }
        });
    }
    runEditorCommand(accessor, editor) {
        const parent = getPeekedEditorFromFocus(accessor.get(codeEditorService_js_1.ICodeEditorService));
        TestingOutputPeekController.get(parent ?? editor)?.removePeek();
    }
}
exports.CloseTestPeek = CloseTestPeek;
const navWhen = contextkey_js_1.ContextKeyExpr.and(editorContextKeys_js_1.EditorContextKeys.focus, testingContextKeys_js_1.TestingContextKeys.isPeekVisible);
/**
 * Gets the appropriate editor for peeking based on the currently focused editor.
 */
const getPeekedEditorFromFocus = (codeEditorService) => {
    const editor = codeEditorService.getFocusedCodeEditor() || codeEditorService.getActiveCodeEditor();
    return editor && getPeekedEditor(codeEditorService, editor);
};
/**
 * Gets the editor where the peek may be shown, bubbling upwards if the given
 * editor is embedded (i.e. inside a peek already).
 */
const getPeekedEditor = (codeEditorService, editor) => {
    if (TestingOutputPeekController.get(editor)?.subject.get()) {
        return editor;
    }
    if (editor instanceof embeddedCodeEditorWidget_js_1.EmbeddedCodeEditorWidget) {
        return editor.getParentEditor();
    }
    const outer = getOuterEditorFromDiffEditor(codeEditorService);
    if (outer) {
        return outer;
    }
    return editor;
};
class GoToNextMessageAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: GoToNextMessageAction.ID,
            f1: true,
            title: (0, nls_js_1.localize2)('testing.goToNextMessage', 'Go to Next Test Failure'),
            metadata: {
                description: (0, nls_js_1.localize2)('testing.goToNextMessage.description', 'Shows the next failure message in your file')
            },
            icon: codicons_js_1.Codicon.arrowDown,
            category: actionCommonCategories_js_1.Categories.Test,
            keybinding: {
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.F8,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib + 1,
                when: navWhen,
            },
            menu: [{
                    id: actions_js_1.MenuId.TestPeekTitle,
                    group: 'navigation',
                    order: 2,
                }, {
                    id: actions_js_1.MenuId.CommandPalette,
                    when: navWhen
                }],
        });
    }
    run(accessor) {
        const editor = getPeekedEditorFromFocus(accessor.get(codeEditorService_js_1.ICodeEditorService));
        if (editor) {
            TestingOutputPeekController.get(editor)?.next();
        }
    }
}
exports.GoToNextMessageAction = GoToNextMessageAction;
GoToNextMessageAction.ID = 'testing.goToNextMessage';
class GoToPreviousMessageAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: GoToPreviousMessageAction.ID,
            f1: true,
            title: (0, nls_js_1.localize2)('testing.goToPreviousMessage', 'Go to Previous Test Failure'),
            metadata: {
                description: (0, nls_js_1.localize2)('testing.goToPreviousMessage.description', 'Shows the previous failure message in your file')
            },
            icon: codicons_js_1.Codicon.arrowUp,
            category: actionCommonCategories_js_1.Categories.Test,
            keybinding: {
                primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.F8,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib + 1,
                when: navWhen
            },
            menu: [{
                    id: actions_js_1.MenuId.TestPeekTitle,
                    group: 'navigation',
                    order: 1,
                }, {
                    id: actions_js_1.MenuId.CommandPalette,
                    when: navWhen
                }],
        });
    }
    run(accessor) {
        const editor = getPeekedEditorFromFocus(accessor.get(codeEditorService_js_1.ICodeEditorService));
        if (editor) {
            TestingOutputPeekController.get(editor)?.previous();
        }
    }
}
exports.GoToPreviousMessageAction = GoToPreviousMessageAction;
GoToPreviousMessageAction.ID = 'testing.goToPreviousMessage';
class CollapsePeekStack extends actions_js_1.Action2 {
    constructor() {
        super({
            id: CollapsePeekStack.ID,
            title: (0, nls_js_1.localize2)('testing.collapsePeekStack', 'Collapse Stack Frames'),
            icon: codicons_js_1.Codicon.collapseAll,
            category: actionCommonCategories_js_1.Categories.Test,
            menu: [{
                    id: actions_js_1.MenuId.TestPeekTitle,
                    when: testingContextKeys_js_1.TestingContextKeys.peekHasStack,
                    group: 'navigation',
                    order: 4,
                }],
        });
    }
    run(accessor) {
        const editor = getPeekedEditorFromFocus(accessor.get(codeEditorService_js_1.ICodeEditorService));
        if (editor) {
            TestingOutputPeekController.get(editor)?.collapseStack();
        }
    }
}
exports.CollapsePeekStack = CollapsePeekStack;
CollapsePeekStack.ID = 'testing.collapsePeekStack';
class OpenMessageInEditorAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: OpenMessageInEditorAction.ID,
            f1: false,
            title: (0, nls_js_1.localize2)('testing.openMessageInEditor', 'Open in Editor'),
            icon: codicons_js_1.Codicon.goToFile,
            category: actionCommonCategories_js_1.Categories.Test,
            menu: [{ id: actions_js_1.MenuId.TestPeekTitle }],
        });
    }
    run(accessor) {
        accessor.get(testingPeekOpener_js_1.ITestingPeekOpener).openCurrentInEditor();
    }
}
exports.OpenMessageInEditorAction = OpenMessageInEditorAction;
OpenMessageInEditorAction.ID = 'testing.openMessageInEditor';
class ToggleTestingPeekHistory extends actions_js_1.Action2 {
    constructor() {
        super({
            id: ToggleTestingPeekHistory.ID,
            f1: true,
            title: (0, nls_js_1.localize2)('testing.toggleTestingPeekHistory', 'Toggle Test History in Peek'),
            metadata: {
                description: (0, nls_js_1.localize2)('testing.toggleTestingPeekHistory.description', 'Shows or hides the history of test runs in the peek view')
            },
            icon: codicons_js_1.Codicon.history,
            category: actionCommonCategories_js_1.Categories.Test,
            menu: [{
                    id: actions_js_1.MenuId.TestPeekTitle,
                    group: 'navigation',
                    order: 3,
                }],
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyH,
                when: testingContextKeys_js_1.TestingContextKeys.isPeekVisible.isEqualTo(true),
            },
        });
    }
    run(accessor) {
        const opener = accessor.get(testingPeekOpener_js_1.ITestingPeekOpener);
        opener.historyVisible.value = !opener.historyVisible.value;
    }
}
exports.ToggleTestingPeekHistory = ToggleTestingPeekHistory;
ToggleTestingPeekHistory.ID = 'testing.toggleTestingPeekHistory';
