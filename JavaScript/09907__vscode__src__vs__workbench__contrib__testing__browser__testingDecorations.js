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
exports.TestingDecorations = exports.TestingDecorationService = void 0;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const keyboardEvent_js_1 = require("../../../../base/browser/keyboardEvent.js");
const markdownRenderer_js_1 = require("../../../../base/browser/markdownRenderer.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const arraysFind_js_1 = require("../../../../base/common/arraysFind.js");
const async_js_1 = require("../../../../base/common/async.js");
const event_js_1 = require("../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
const iconLabels_js_1 = require("../../../../base/common/iconLabels.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../base/common/map.js");
const numbers_js_1 = require("../../../../base/common/numbers.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const strings_js_1 = require("../../../../base/common/strings.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const uint_js_1 = require("../../../../base/common/uint.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const editorOptions_js_1 = require("../../../../editor/common/config/editorOptions.js");
const editorColorRegistry_js_1 = require("../../../../editor/common/core/editorColorRegistry.js");
const position_js_1 = require("../../../../editor/common/core/position.js");
const model_js_1 = require("../../../../editor/common/model.js");
const nls_js_1 = require("../../../../nls.js");
const menuEntryActionViewItem_js_1 = require("../../../../platform/actions/browser/menuEntryActionViewItem.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const editorLineNumberMenu_js_1 = require("../../codeEditor/browser/editorLineNumberMenu.js");
const configuration_js_1 = require("../common/configuration.js");
const constants_js_1 = require("../common/constants.js");
const testId_js_1 = require("../common/testId.js");
const testResult_js_1 = require("../common/testResult.js");
const testService_js_1 = require("../common/testService.js");
const testTypes_js_1 = require("../common/testTypes.js");
const testingDecorations_js_1 = require("../common/testingDecorations.js");
const testingStates_js_1 = require("../common/testingStates.js");
const testingUri_js_1 = require("../common/testingUri.js");
const testItemContextOverlay_js_1 = require("./explorerProjections/testItemContextOverlay.js");
const icons_js_1 = require("./icons.js");
const testMessageColorizer_js_1 = require("./testMessageColorizer.js");
const testResultsSubject_js_1 = require("./testResultsView/testResultsSubject.js");
const testingOutputPeek_js_1 = require("./testingOutputPeek.js");
const MAX_INLINE_MESSAGE_LENGTH = 128;
const MAX_TESTS_IN_SUBMENU = 30;
const GLYPH_MARGIN_LANE = model_js_1.GlyphMarginLane.Center;
function isOriginalInDiffEditor(codeEditorService, codeEditor) {
    const diffEditors = codeEditorService.listDiffEditors();
    for (const diffEditor of diffEditors) {
        if (diffEditor.getOriginalEditor() === codeEditor) {
            return true;
        }
    }
    return false;
}
/** Value for saved decorations, providing fast accessors for the hot 'syncDecorations' path */
class CachedDecorations {
    constructor() {
        this.runByIdKey = new Map();
    }
    get size() {
        return this.runByIdKey.size;
    }
    /** Gets a test run decoration that contains exactly the given test IDs */
    getForExactTests(testIds) {
        const key = testIds.sort().join('\0\0');
        return this.runByIdKey.get(key);
    }
    /** Adds a new test run decroation */
    addTest(d) {
        const key = d.testIds.sort().join('\0\0');
        this.runByIdKey.set(key, d);
    }
    /** Finds an extension by VS Code event ID */
    getById(decorationId) {
        for (const d of this.runByIdKey.values()) {
            if (d.id === decorationId) {
                return d;
            }
        }
        return undefined;
    }
    /** Iterate over all decorations */
    *[Symbol.iterator]() {
        for (const d of this.runByIdKey.values()) {
            yield d;
        }
    }
}
class TestingDecorationService extends lifecycle_js_1.Disposable {
    constructor(codeEditorService, configurationService, testService, results, instantiationService, modelService) {
        super();
        this.configurationService = configurationService;
        this.testService = testService;
        this.results = results;
        this.instantiationService = instantiationService;
        this.modelService = modelService;
        this.generation = 0;
        this.changeEmitter = new event_js_1.Emitter();
        this.decorationCache = new map_js_1.ResourceMap();
        /**
         * List of messages that should be hidden because an editor changed their
         * underlying ranges. I think this is good enough, because:
         *  - Message decorations are never shown across reloads; this does not
         *    need to persist
         *  - Message instances are stable for any completed test results for
         *    the duration of the session.
         */
        this.invalidatedMessages = new WeakSet();
        /** @inheritdoc */
        this.onDidChange = this.changeEmitter.event;
        this._register(codeEditorService.registerDecorationType('test-message-decoration', TestMessageDecoration.decorationId, {}, undefined));
        this._register(modelService.onModelRemoved(e => this.decorationCache.delete(e.uri)));
        const debounceInvalidate = this._register(new async_js_1.RunOnceScheduler(() => this.invalidate(), 100));
        // If ranges were updated in the document, mark that we should explicitly
        // sync decorations to the published lines, since we assume that everything
        // is up to date. This prevents issues, as in #138632, #138835, #138922.
        this._register(this.testService.onWillProcessDiff(diff => {
            for (const entry of diff) {
                if (entry.op !== testTypes_js_1.TestDiffOpType.DocumentSynced) {
                    continue;
                }
                const rec = this.decorationCache.get(entry.uri);
                if (rec) {
                    rec.rangeUpdateVersionId = entry.docv;
                }
            }
            if (!debounceInvalidate.isScheduled()) {
                debounceInvalidate.schedule();
            }
        }));
        this._register(event_js_1.Event.any(this.results.onResultsChanged, this.results.onTestChanged, this.testService.excluded.onTestExclusionsChanged, event_js_1.Event.filter(configurationService.onDidChangeConfiguration, e => e.affectsConfiguration(configuration_js_1.TestingConfigKeys.GutterEnabled)))(() => {
            if (!debounceInvalidate.isScheduled()) {
                debounceInvalidate.schedule();
            }
        }));
        this._register(editorLineNumberMenu_js_1.GutterActionsRegistry.registerGutterActionsGenerator((context, result) => {
            const model = context.editor.getModel();
            const testingDecorations = TestingDecorations.get(context.editor);
            if (!model || !testingDecorations?.currentUri) {
                return;
            }
            const currentDecorations = this.syncDecorations(testingDecorations.currentUri);
            if (!currentDecorations.size) {
                return;
            }
            const modelDecorations = model.getLinesDecorations(context.lineNumber, context.lineNumber);
            for (const { id } of modelDecorations) {
                const decoration = currentDecorations.getById(id);
                if (decoration) {
                    const { object: actions } = decoration.getContextMenuActions();
                    for (const action of actions) {
                        result.push(action, '1_testing');
                    }
                }
            }
        }));
    }
    /** @inheritdoc */
    invalidateResultMessage(message) {
        this.invalidatedMessages.add(message);
        this.invalidate();
    }
    /** @inheritdoc */
    syncDecorations(resource) {
        const model = this.modelService.getModel(resource);
        if (!model) {
            return new CachedDecorations();
        }
        const cached = this.decorationCache.get(resource);
        if (cached && cached.generation === this.generation && (cached.rangeUpdateVersionId === undefined || cached.rangeUpdateVersionId !== model.getVersionId())) {
            return cached.value;
        }
        return this.applyDecorations(model);
    }
    /** @inheritdoc */
    getDecoratedTestPosition(resource, testId) {
        const model = this.modelService.getModel(resource);
        if (!model) {
            return undefined;
        }
        const decoration = iterator_js_1.Iterable.find(this.syncDecorations(resource), v => v instanceof RunTestDecoration && v.isForTest(testId));
        if (!decoration) {
            return undefined;
        }
        // decoration is collapsed, so the range is meaningless; only position matters.
        return model.getDecorationRange(decoration.id)?.getStartPosition();
    }
    invalidate() {
        this.generation++;
        this.changeEmitter.fire();
    }
    /**
     * Sets whether alternate actions are shown for the model.
     */
    updateDecorationsAlternateAction(resource, isAlt) {
        const model = this.modelService.getModel(resource);
        const cached = this.decorationCache.get(resource);
        if (!model || !cached || cached.isAlt === isAlt) {
            return;
        }
        cached.isAlt = isAlt;
        model.changeDecorations(accessor => {
            for (const decoration of cached.value) {
                if (decoration instanceof RunTestDecoration && decoration.editorDecoration.alternate) {
                    accessor.changeDecorationOptions(decoration.id, isAlt ? decoration.editorDecoration.alternate : decoration.editorDecoration.options);
                }
            }
        });
    }
    /**
     * Applies the current set of test decorations to the given text model.
     */
    applyDecorations(model) {
        const gutterEnabled = (0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.GutterEnabled);
        const cached = this.decorationCache.get(model.uri);
        const testRangesUpdated = cached?.rangeUpdateVersionId === model.getVersionId();
        const lastDecorations = cached?.value ?? new CachedDecorations();
        const newDecorations = model.changeDecorations(accessor => {
            const newDecorations = new CachedDecorations();
            const runDecorations = new testingDecorations_js_1.TestDecorations();
            for (const test of this.testService.collection.getNodeByUrl(model.uri)) {
                if (!test.item.range) {
                    continue;
                }
                const stateLookup = this.results.getStateById(test.item.extId);
                const line = test.item.range.startLineNumber;
                runDecorations.push({ line, id: '', test, resultItem: stateLookup?.[1] });
            }
            for (const [line, tests] of runDecorations.lines()) {
                const multi = tests.length > 1;
                let existing = lastDecorations.getForExactTests(tests.map(t => t.test.item.extId));
                // see comment in the constructor for what's going on here
                if (existing && testRangesUpdated && model.getDecorationRange(existing.id)?.startLineNumber !== line) {
                    existing = undefined;
                }
                if (existing) {
                    if (existing.replaceOptions(tests, gutterEnabled)) {
                        accessor.changeDecorationOptions(existing.id, existing.editorDecoration.options);
                    }
                    newDecorations.addTest(existing);
                }
                else {
                    newDecorations.addTest(multi
                        ? this.instantiationService.createInstance(MultiRunTestDecoration, tests, gutterEnabled, model)
                        : this.instantiationService.createInstance(RunSingleTestDecoration, tests[0].test, tests[0].resultItem, model, gutterEnabled));
                }
            }
            const saveFromRemoval = new Set();
            for (const decoration of newDecorations) {
                if (decoration.id === '') {
                    decoration.id = accessor.addDecoration(decoration.editorDecoration.range, decoration.editorDecoration.options);
                }
                else {
                    saveFromRemoval.add(decoration.id);
                }
            }
            for (const decoration of lastDecorations) {
                if (!saveFromRemoval.has(decoration.id)) {
                    accessor.removeDecoration(decoration.id);
                }
            }
            this.decorationCache.set(model.uri, {
                generation: this.generation,
                rangeUpdateVersionId: cached?.rangeUpdateVersionId,
                value: newDecorations,
            });
            return newDecorations;
        });
        return newDecorations || lastDecorations;
    }
}
exports.TestingDecorationService = TestingDecorationService;
class TestingDecorations extends lifecycle_js_1.Disposable {
    /**
     * Gets the decorations associated with the given code editor.
     */
    static get(editor) {
        return editor.getContribution(constants_js_1.Testing.DecorationsContributionId);
    }
    get currentUri() { return this._currentUri; }
    constructor(editor, codeEditorService, testService, decorations, uriIdentityService, results, configurationService, instantiationService) {
        super();
        this.editor = editor;
        this.codeEditorService = codeEditorService;
        this.testService = testService;
        this.decorations = decorations;
        this.uriIdentityService = uriIdentityService;
        this.results = results;
        this.configurationService = configurationService;
        this.instantiationService = instantiationService;
        this.expectedWidget = this._register(new lifecycle_js_1.MutableDisposable());
        this.actualWidget = this._register(new lifecycle_js_1.MutableDisposable());
        this.errorContentWidgets = this._register(new lifecycle_js_1.DisposableMap());
        this.loggedMessageDecorations = new Map();
        this._register(codeEditorService.registerDecorationType('test-message-decoration', TestMessageDecoration.decorationId, {}, undefined, editor));
        this.attachModel(editor.getModel()?.uri);
        this._register(decorations.onDidChange(() => {
            if (this._currentUri) {
                decorations.syncDecorations(this._currentUri);
            }
        }));
        const msgThrottler = this._register(new async_js_1.Throttler());
        this._register(this.results.onTestChanged(ev => {
            if (ev.reason !== testResult_js_1.TestResultItemChangeReason.NewMessage) {
                return;
            }
            msgThrottler.queue(() => {
                this.applyResults();
                return (0, async_js_1.timeout)(100);
            });
        }));
        this._register(event_js_1.Event.any(this.results.onResultsChanged, editor.onDidChangeModel, this.testService.showInlineOutput.onDidChange)(() => this.applyResults()));
        const win = dom.getWindow(editor.getDomNode());
        this._register(dom.addDisposableListener(win, 'keydown', e => {
            if (new keyboardEvent_js_1.StandardKeyboardEvent(e).keyCode === keyCodes_js_1.KeyCode.Alt && this._currentUri) {
                decorations.updateDecorationsAlternateAction(this._currentUri, true);
            }
        }));
        this._register(dom.addDisposableListener(win, 'keyup', e => {
            if (new keyboardEvent_js_1.StandardKeyboardEvent(e).keyCode === keyCodes_js_1.KeyCode.Alt && this._currentUri) {
                decorations.updateDecorationsAlternateAction(this._currentUri, false);
            }
        }));
        this._register(dom.addDisposableListener(win, 'blur', () => {
            if (this._currentUri) {
                decorations.updateDecorationsAlternateAction(this._currentUri, false);
            }
        }));
        this._register(this.editor.onKeyUp(e => {
            if (e.keyCode === keyCodes_js_1.KeyCode.Alt && this._currentUri) {
                decorations.updateDecorationsAlternateAction(this._currentUri, false);
            }
        }));
        this._register(this.editor.onDidChangeModel(e => this.attachModel(e.newModelUrl || undefined)));
        this._register(this.editor.onMouseDown(e => {
            if (e.target.position && this.currentUri) {
                const modelDecorations = editor.getModel()?.getLineDecorations(e.target.position.lineNumber) ?? [];
                if (!modelDecorations.length) {
                    return;
                }
                const cache = decorations.syncDecorations(this.currentUri);
                for (const { id } of modelDecorations) {
                    if (cache.getById(id)?.click(e)) {
                        e.event.stopPropagation();
                        return;
                    }
                }
            }
        }));
        this._register(event_js_1.Event.accumulate(this.editor.onDidChangeModelContent, 0, undefined, this._store)(evts => {
            const model = editor.getModel();
            if (!this._currentUri || !model) {
                return;
            }
            let changed = false;
            for (const [message, deco] of this.loggedMessageDecorations) {
                // invalidate decorations if either the line they're on was changed,
                // or if the range of the test was changed. The range of the test is
                // not always present, so check bo.
                const invalidate = evts.some(e => e.changes.some(c => c.range.startLineNumber <= deco.line && c.range.endLineNumber >= deco.line
                    || (deco.resultItem?.item.range && deco.resultItem.item.range.startLineNumber <= c.range.startLineNumber && deco.resultItem.item.range.endLineNumber >= c.range.endLineNumber)));
                if (invalidate) {
                    changed = true;
                    TestingDecorations.invalidatedTests.add(deco.resultItem || message);
                }
            }
            if (changed) {
                this.applyResults();
            }
        }));
        const updateFontFamilyVar = () => {
            this.editor.getContainerDomNode().style.setProperty('--testMessageDecorationFontFamily', editor.getOption(editorOptions_js_1.EditorOption.fontFamily));
            this.editor.getContainerDomNode().style.setProperty('--testMessageDecorationFontSize', `${editor.getOption(editorOptions_js_1.EditorOption.fontSize)}px`);
        };
        this._register(this.editor.onDidChangeConfiguration((e) => {
            if (e.hasChanged(editorOptions_js_1.EditorOption.fontFamily)) {
                updateFontFamilyVar();
            }
        }));
        updateFontFamilyVar();
    }
    attachModel(uri) {
        switch (uri && (0, testingUri_js_1.parseTestUri)(uri)?.type) {
            case testingUri_js_1.TestUriType.ResultExpectedOutput:
                this.expectedWidget.value = new ExpectedLensContentWidget(this.editor);
                this.actualWidget.clear();
                break;
            case testingUri_js_1.TestUriType.ResultActualOutput:
                this.expectedWidget.clear();
                this.actualWidget.value = new ActualLensContentWidget(this.editor);
                break;
            default:
                this.expectedWidget.clear();
                this.actualWidget.clear();
        }
        if (isOriginalInDiffEditor(this.codeEditorService, this.editor)) {
            uri = undefined;
        }
        this._currentUri = uri;
        if (!uri) {
            return;
        }
        this.decorations.syncDecorations(uri);
        (async () => {
            for await (const _tests of (0, testService_js_1.testsInFile)(this.testService, this.uriIdentityService, uri, false)) {
                // consume the iterator so that all tests in the file get expanded. Or
                // at least until the URI changes. If new items are requested, changes
                // will be trigged in the `onDidProcessDiff` callback.
                if (this._currentUri !== uri) {
                    break;
                }
            }
        })();
    }
    applyResults() {
        const model = this.editor.getModel();
        if (!model) {
            return this.clearResults();
        }
        const uriStr = model.uri.toString();
        const seenLines = new Set();
        this.applyResultsContentWidgets(uriStr, seenLines);
        this.applyResultsLoggedMessages(uriStr, seenLines);
    }
    clearResults() {
        this.errorContentWidgets.clearAndDisposeAll();
    }
    isMessageInvalidated(message) {
        return TestingDecorations.invalidatedTests.has(message);
    }
    applyResultsContentWidgets(uriStr, seenLines) {
        const seen = new Set();
        if ((0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.ShowAllMessages)) {
            this.results.results.forEach(lastResult => this.applyContentWidgetsFromResult(lastResult, uriStr, seen, seenLines));
        }
        else if (this.results.results.length) {
            this.applyContentWidgetsFromResult(this.results.results[0], uriStr, seen, seenLines);
        }
        for (const message of this.errorContentWidgets.keys()) {
            if (!seen.has(message)) {
                this.errorContentWidgets.deleteAndDispose(message);
            }
        }
    }
    applyContentWidgetsFromResult(lastResult, uriStr, seen, seenLines) {
        for (const test of lastResult.tests) {
            if (TestingDecorations.invalidatedTests.has(test)) {
                continue;
            }
            for (let taskId = 0; taskId < test.tasks.length; taskId++) {
                const state = test.tasks[taskId];
                // push error decorations first so they take precedence over normal output
                for (let i = 0; i < state.messages.length; i++) {
                    const m = state.messages[i];
                    if (m.type !== testTypes_js_1.TestMessageType.Error || this.isMessageInvalidated(m)) {
                        continue;
                    }
                    const line = m.location?.uri.toString() === uriStr
                        ? m.location.range.startLineNumber
                        : m.stackTrace && (0, arraysFind_js_1.mapFindFirst)(m.stackTrace, (f) => f.position && f.uri?.toString() === uriStr ? f.position.lineNumber : undefined);
                    if (line === undefined || seenLines.has(line)) {
                        continue;
                    }
                    seenLines.add(line);
                    let deco = this.errorContentWidgets.get(m);
                    if (!deco) {
                        const lineLength = this.editor.getModel()?.getLineLength(line) ?? 100;
                        deco = this.instantiationService.createInstance(TestErrorContentWidget, this.editor, new position_js_1.Position(line, lineLength + 1), m, test, (0, testingUri_js_1.buildTestUri)({
                            type: testingUri_js_1.TestUriType.ResultActualOutput,
                            messageIndex: i,
                            taskIndex: taskId,
                            resultId: lastResult.id,
                            testExtId: test.item.extId,
                        }));
                        this.errorContentWidgets.set(m, deco);
                    }
                    seen.add(m);
                }
            }
        }
    }
    applyResultsLoggedMessages(uriStr, messageLines) {
        this.editor.changeDecorations(accessor => {
            const seen = new Set();
            if ((0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.ShowAllMessages)) {
                this.results.results.forEach(r => this.applyLoggedMessageFromResult(r, uriStr, seen, messageLines, accessor));
            }
            else if (this.results.results.length) {
                this.applyLoggedMessageFromResult(this.results.results[0], uriStr, seen, messageLines, accessor);
            }
            for (const [message, { id }] of this.loggedMessageDecorations) {
                if (!seen.has(message)) {
                    accessor.removeDecoration(id);
                }
            }
        });
    }
    applyLoggedMessageFromResult(lastResult, uriStr, seen, messageLines, accessor) {
        if (!this.testService.showInlineOutput.value || !(lastResult instanceof testResult_js_1.LiveTestResult)) {
            return;
        }
        const tryAdd = (resultItem, m, uri) => {
            if (this.isMessageInvalidated(m) || m.location?.uri.toString() !== uriStr) {
                return;
            }
            seen.add(m);
            const line = m.location.range.startLineNumber;
            if (messageLines.has(line) || this.loggedMessageDecorations.has(m)) {
                return;
            }
            const deco = this.instantiationService.createInstance(TestMessageDecoration, m, uri, this.editor.getModel());
            messageLines.add(line);
            const id = accessor.addDecoration(deco.editorDecoration.range, deco.editorDecoration.options);
            this.loggedMessageDecorations.set(m, { id, line, resultItem });
        };
        for (const test of lastResult.tests) {
            if (TestingDecorations.invalidatedTests.has(test)) {
                continue;
            }
            for (let taskId = 0; taskId < test.tasks.length; taskId++) {
                const state = test.tasks[taskId];
                for (let i = state.messages.length - 1; i >= 0; i--) {
                    const m = state.messages[i];
                    if (m.type === testTypes_js_1.TestMessageType.Output) {
                        tryAdd(test, m, (0, testingUri_js_1.buildTestUri)({
                            type: testingUri_js_1.TestUriType.ResultActualOutput,
                            messageIndex: i,
                            taskIndex: taskId,
                            resultId: lastResult.id,
                            testExtId: test.item.extId,
                        }));
                    }
                }
            }
        }
        for (const task of lastResult.tasks) {
            for (const m of task.otherMessages) {
                tryAdd(undefined, m);
            }
        }
    }
}
exports.TestingDecorations = TestingDecorations;
/**
 * Results invalidated by editor changes.
 */
TestingDecorations.invalidatedTests = new WeakSet();
const collapseRange = (originalRange) => ({
    startLineNumber: originalRange.startLineNumber,
    endLineNumber: originalRange.startLineNumber,
    startColumn: originalRange.startColumn,
    endColumn: originalRange.startColumn,
});
const createRunTestDecoration = (tests, states, visible, defaultGutterAction) => {
    const range = tests[0]?.item.range;
    if (!range) {
        throw new Error('Test decorations can only be created for tests with a range');
    }
    if (!visible) {
        return {
            range: collapseRange(range),
            options: { isWholeLine: true, description: 'run-test-decoration' },
        };
    }
    let computedState = testTypes_js_1.TestResultState.Unset;
    const hoverMessageParts = [];
    let testIdWithMessages;
    let retired = false;
    for (let i = 0; i < tests.length; i++) {
        const test = tests[i];
        const resultItem = states[i];
        const state = resultItem?.computedState ?? testTypes_js_1.TestResultState.Unset;
        if (hoverMessageParts.length < 10) {
            hoverMessageParts.push((0, constants_js_1.labelForTestInState)(test.item.label, state));
        }
        computedState = (0, testingStates_js_1.maxPriority)(computedState, state);
        retired = retired || !!resultItem?.retired;
        if (!testIdWithMessages && resultItem?.tasks.some(t => t.messages.length)) {
            testIdWithMessages = test.item.extId;
        }
    }
    const hasMultipleTests = tests.length > 1 || tests[0].children.size > 0;
    const primaryIcon = computedState === testTypes_js_1.TestResultState.Unset
        ? (hasMultipleTests ? icons_js_1.testingRunAllIcon : icons_js_1.testingRunIcon)
        : icons_js_1.testingStatesToIcons.get(computedState);
    const alternateIcon = defaultGutterAction === configuration_js_1.DefaultGutterClickAction.Debug
        ? (hasMultipleTests ? icons_js_1.testingRunAllIcon : icons_js_1.testingRunIcon)
        : (hasMultipleTests ? icons_js_1.testingDebugAllIcon : icons_js_1.testingDebugIcon);
    let hoverMessage;
    let glyphMarginClassName = 'testing-run-glyph';
    if (retired) {
        glyphMarginClassName += ' retired';
    }
    const defaultOptions = {
        description: 'run-test-decoration',
        showIfCollapsed: true,
        get hoverMessage() {
            if (!hoverMessage) {
                const building = hoverMessage = new htmlContent_js_1.MarkdownString('', true).appendText(hoverMessageParts.join(', ') + '.');
                if (testIdWithMessages) {
                    const args = encodeURIComponent(JSON.stringify([testIdWithMessages]));
                    building.appendMarkdown(` [${(0, nls_js_1.localize)('peekTestOutout', 'Peek Test Output')}](command:vscode.peekTestError?${args})`);
                }
            }
            return hoverMessage;
        },
        glyphMargin: { position: GLYPH_MARGIN_LANE },
        glyphMarginClassName: `${themables_js_1.ThemeIcon.asClassName(primaryIcon)} ${glyphMarginClassName}`,
        stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        zIndex: 10000,
    };
    const alternateOptions = {
        ...defaultOptions,
        glyphMarginClassName: `${themables_js_1.ThemeIcon.asClassName(alternateIcon)} ${glyphMarginClassName}`,
    };
    return {
        range: collapseRange(range),
        options: defaultOptions,
        alternate: alternateOptions,
    };
};
class TitleLensContentWidget {
    constructor(editor) {
        this.editor = editor;
        /** @inheritdoc */
        this.allowEditorOverflow = false;
        /** @inheritdoc */
        this.suppressMouseDown = true;
        this._domNode = dom.$('span');
        queueMicrotask(() => {
            this.applyStyling();
            this.editor.addContentWidget(this);
        });
    }
    applyStyling() {
        let fontSize = this.editor.getOption(editorOptions_js_1.EditorOption.codeLensFontSize);
        let height;
        if (!fontSize || fontSize < 5) {
            fontSize = (this.editor.getOption(editorOptions_js_1.EditorOption.fontSize) * .9) | 0;
            height = this.editor.getOption(editorOptions_js_1.EditorOption.lineHeight);
        }
        else {
            height = (fontSize * Math.max(1.3, this.editor.getOption(editorOptions_js_1.EditorOption.lineHeight) / this.editor.getOption(editorOptions_js_1.EditorOption.fontSize))) | 0;
        }
        const editorFontInfo = this.editor.getOption(editorOptions_js_1.EditorOption.fontInfo);
        const node = this._domNode;
        node.classList.add('testing-diff-lens-widget');
        node.textContent = this.getText();
        node.style.lineHeight = `${height}px`;
        node.style.fontSize = `${fontSize}px`;
        node.style.fontFamily = `var(--${"testingDiffLensFontFamily" /* LensContentWidgetVars.FontFamily */})`;
        node.style.fontFeatureSettings = `var(--${"testingDiffLensFontFeatures" /* LensContentWidgetVars.FontFeatures */})`;
        const containerStyle = this.editor.getContainerDomNode().style;
        containerStyle.setProperty("testingDiffLensFontFamily" /* LensContentWidgetVars.FontFamily */, this.editor.getOption(editorOptions_js_1.EditorOption.codeLensFontFamily) ?? 'inherit');
        containerStyle.setProperty("testingDiffLensFontFeatures" /* LensContentWidgetVars.FontFeatures */, editorFontInfo.fontFeatureSettings);
        this.editor.changeViewZones(accessor => {
            if (this.viewZoneId) {
                accessor.removeZone(this.viewZoneId);
            }
            this.viewZoneId = accessor.addZone({
                afterLineNumber: 0,
                afterColumn: uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER,
                domNode: document.createElement('div'),
                heightInPx: 20,
            });
        });
    }
    /** @inheritdoc */
    getDomNode() {
        return this._domNode;
    }
    /** @inheritdoc */
    dispose() {
        this.editor.changeViewZones(accessor => {
            if (this.viewZoneId) {
                accessor.removeZone(this.viewZoneId);
            }
        });
        this.editor.removeContentWidget(this);
    }
    /** @inheritdoc */
    getPosition() {
        return {
            position: { column: 0, lineNumber: 0 },
            preference: [editorBrowser_js_1.ContentWidgetPositionPreference.ABOVE],
        };
    }
}
class ExpectedLensContentWidget extends TitleLensContentWidget {
    getId() {
        return 'expectedTestingLens';
    }
    getText() {
        return (0, nls_js_1.localize)('expected.title', 'Expected');
    }
}
class ActualLensContentWidget extends TitleLensContentWidget {
    getId() {
        return 'actualTestingLens';
    }
    getText() {
        return (0, nls_js_1.localize)('actual.title', 'Actual');
    }
}
class RunTestDecoration {
    get line() {
        return this.editorDecoration.range.startLineNumber;
    }
    get testIds() {
        return this.tests.map(t => t.test.item.extId);
    }
    constructor(tests, visible, model, codeEditorService, testService, contextMenuService, commandService, configurationService, testProfileService, contextKeyService, menuService) {
        this.tests = tests;
        this.visible = visible;
        this.model = model;
        this.codeEditorService = codeEditorService;
        this.testService = testService;
        this.contextMenuService = contextMenuService;
        this.commandService = commandService;
        this.configurationService = configurationService;
        this.testProfileService = testProfileService;
        this.contextKeyService = contextKeyService;
        this.menuService = menuService;
        /** @inheritdoc */
        this.id = '';
        this.displayedStates = tests.map(t => t.resultItem?.computedState);
        this.editorDecoration = createRunTestDecoration(tests.map(t => t.test), tests.map(t => t.resultItem), visible, (0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.DefaultGutterClickAction));
        this.editorDecoration.options.glyphMarginHoverMessage = new htmlContent_js_1.MarkdownString().appendText(this.getGutterLabel());
    }
    /** @inheritdoc */
    click(e) {
        if (e.target.type !== editorBrowser_js_1.MouseTargetType.GUTTER_GLYPH_MARGIN
            || e.target.detail.glyphMarginLane !== GLYPH_MARGIN_LANE
            // handled by editor gutter context menu
            || e.event.rightButton
            || platform_js_1.isMacintosh && e.event.leftButton && e.event.ctrlKey) {
            return false;
        }
        const alternateAction = e.event.altKey;
        switch ((0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.DefaultGutterClickAction)) {
            case configuration_js_1.DefaultGutterClickAction.ContextMenu:
                this.showContextMenu(e);
                break;
            case configuration_js_1.DefaultGutterClickAction.Debug:
                this.runWith(alternateAction ? testTypes_js_1.TestRunProfileBitset.Run : testTypes_js_1.TestRunProfileBitset.Debug);
                break;
            case configuration_js_1.DefaultGutterClickAction.Coverage:
                this.runWith(alternateAction ? testTypes_js_1.TestRunProfileBitset.Debug : testTypes_js_1.TestRunProfileBitset.Coverage);
                break;
            case configuration_js_1.DefaultGutterClickAction.Run:
            default:
                this.runWith(alternateAction ? testTypes_js_1.TestRunProfileBitset.Debug : testTypes_js_1.TestRunProfileBitset.Run);
                break;
        }
        return true;
    }
    /**
     * Updates the decoration to match the new set of tests.
     * @returns true if options were changed, false otherwise
     */
    replaceOptions(newTests, visible) {
        const displayedStates = newTests.map(t => t.resultItem?.computedState);
        if (visible === this.visible && (0, arrays_js_1.equals)(this.displayedStates, displayedStates)) {
            return false;
        }
        this.tests = newTests;
        this.displayedStates = displayedStates;
        this.visible = visible;
        const { options, alternate } = createRunTestDecoration(newTests.map(t => t.test), newTests.map(t => t.resultItem), visible, (0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.DefaultGutterClickAction));
        this.editorDecoration.options = options;
        this.editorDecoration.alternate = alternate;
        this.editorDecoration.options.glyphMarginHoverMessage = new htmlContent_js_1.MarkdownString().appendText(this.getGutterLabel());
        return true;
    }
    /**
     * Gets whether this decoration serves as the run button for the given test ID.
     */
    isForTest(testId) {
        return this.tests.some(t => t.test.item.extId === testId);
    }
    runWith(profile) {
        return this.testService.runTests({
            tests: (0, testService_js_1.simplifyTestsToExecute)(this.testService.collection, this.tests.map(({ test }) => test)),
            group: profile,
        });
    }
    showContextMenu(e) {
        const editor = this.codeEditorService.listCodeEditors().find(e => e.getModel() === this.model);
        editor?.getContribution(editorLineNumberMenu_js_1.EditorLineNumberContextMenu.ID)?.show(e);
    }
    getGutterLabel() {
        switch ((0, configuration_js_1.getTestingConfiguration)(this.configurationService, configuration_js_1.TestingConfigKeys.DefaultGutterClickAction)) {
            case configuration_js_1.DefaultGutterClickAction.ContextMenu:
                return (0, nls_js_1.localize)('testing.gutterMsg.contextMenu', 'Click for test options');
            case configuration_js_1.DefaultGutterClickAction.Debug:
                return (0, nls_js_1.localize)('testing.gutterMsg.debug', 'Click to debug tests, right click for more options');
            case configuration_js_1.DefaultGutterClickAction.Coverage:
                return (0, nls_js_1.localize)('testing.gutterMsg.coverage', 'Click to run tests with coverage, right click for more options');
            case configuration_js_1.DefaultGutterClickAction.Run:
            default:
                return (0, nls_js_1.localize)('testing.gutterMsg.run', 'Click to run tests, right click for more options');
        }
    }
    /**
     * Gets context menu actions relevant for a singel test.
     */
    getTestContextMenuActions(test, resultItem) {
        const testActions = [];
        const capabilities = this.testProfileService.capabilitiesForTest(test.item);
        [
            { bitset: testTypes_js_1.TestRunProfileBitset.Run, label: (0, nls_js_1.localize)('run test', 'Run Test') },
            { bitset: testTypes_js_1.TestRunProfileBitset.Debug, label: (0, nls_js_1.localize)('debug test', 'Debug Test') },
            { bitset: testTypes_js_1.TestRunProfileBitset.Coverage, label: (0, nls_js_1.localize)('coverage test', 'Run with Coverage') },
        ].forEach(({ bitset, label }) => {
            if (capabilities & bitset) {
                testActions.push(new actions_js_1.Action(`testing.gutter.${bitset}`, label, undefined, undefined, () => this.testService.runTests({ group: bitset, tests: [test] })));
            }
        });
        if (capabilities & testTypes_js_1.TestRunProfileBitset.HasNonDefaultProfile) {
            testActions.push(new actions_js_1.Action('testing.runUsing', (0, nls_js_1.localize)('testing.runUsing', 'Execute Using Profile...'), undefined, undefined, async () => {
                const profile = await this.commandService.executeCommand('vscode.pickTestProfile', { onlyForTest: test });
                if (!profile) {
                    return;
                }
                this.testService.runResolvedTests({
                    group: profile.group,
                    targets: [{
                            profileId: profile.profileId,
                            controllerId: profile.controllerId,
                            testIds: [test.item.extId]
                        }]
                });
            }));
        }
        if (resultItem && (0, testingStates_js_1.isFailedState)(resultItem.computedState)) {
            testActions.push(new actions_js_1.Action('testing.gutter.peekFailure', (0, nls_js_1.localize)('peek failure', 'Peek Error'), undefined, undefined, () => this.commandService.executeCommand('vscode.peekTestError', test.item.extId)));
        }
        if (resultItem?.computedState === testTypes_js_1.TestResultState.Running) {
            testActions.push(new actions_js_1.Action('testing.gutter.cancel', (0, nls_js_1.localize)('testing.cancelRun', 'Cancel Test Run'), undefined, undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.CancelTestRunAction)));
        }
        testActions.push(new actions_js_1.Action('testing.gutter.reveal', (0, nls_js_1.localize)('reveal test', 'Reveal in Test Explorer'), undefined, undefined, () => this.commandService.executeCommand('_revealTestInExplorer', test.item.extId)));
        const contributed = this.getContributedTestActions(test, capabilities);
        return { object: actions_js_1.Separator.join(testActions, contributed), dispose() { testActions.forEach(a => a.dispose()); } };
    }
    getContributedTestActions(test, capabilities) {
        const contextOverlay = this.contextKeyService.createOverlay((0, testItemContextOverlay_js_1.getTestItemContextOverlay)(test, capabilities));
        const arg = (0, testService_js_1.getContextForTestItem)(this.testService.collection, test.item.extId);
        const menu = this.menuService.getMenuActions(actions_js_2.MenuId.TestItemGutter, contextOverlay, { shouldForwardArgs: true, arg });
        return (0, menuEntryActionViewItem_js_1.getFlatContextMenuActions)(menu);
    }
}
class MultiRunTestDecoration extends RunTestDecoration {
    constructor(tests, visible, model, codeEditorService, testService, contextMenuService, commandService, configurationService, testProfileService, contextKeyService, menuService, quickInputService) {
        super(tests, visible, model, codeEditorService, testService, contextMenuService, commandService, configurationService, testProfileService, contextKeyService, menuService);
        this.quickInputService = quickInputService;
    }
    getContextMenuActions() {
        const disposable = new lifecycle_js_1.DisposableStore();
        const allActions = [];
        [
            { bitset: testTypes_js_1.TestRunProfileBitset.Run, label: (0, nls_js_1.localize)('run all test', 'Run All Tests') },
            { bitset: testTypes_js_1.TestRunProfileBitset.Coverage, label: (0, nls_js_1.localize)('run all test with coverage', 'Run All Tests with Coverage') },
            { bitset: testTypes_js_1.TestRunProfileBitset.Debug, label: (0, nls_js_1.localize)('debug all test', 'Debug All Tests') },
        ].forEach(({ bitset, label }, i) => {
            const canRun = this.tests.some(({ test }) => this.testProfileService.capabilitiesForTest(test.item) & bitset);
            if (canRun) {
                allActions.push(new actions_js_1.Action(`testing.gutter.run${i}`, label, undefined, undefined, () => this.runWith(bitset)));
            }
        });
        disposable.add((0, lifecycle_js_1.toDisposable)(() => allActions.forEach(a => a.dispose())));
        const testItems = this.tests.map((testItem) => ({
            currentLabel: testItem.test.item.label,
            testItem,
            parent: testId_js_1.TestId.fromString(testItem.test.item.extId).parentId,
        }));
        const getLabelConflicts = (tests) => {
            const labelCount = new Map();
            for (const test of tests) {
                labelCount.set(test.currentLabel, (labelCount.get(test.currentLabel) || 0) + 1);
            }
            return tests.filter(e => labelCount.get(e.currentLabel) > 1);
        };
        let conflicts, hasParent = true;
        while ((conflicts = getLabelConflicts(testItems)).length && hasParent) {
            for (const conflict of conflicts) {
                if (conflict.parent) {
                    const parent = this.testService.collection.getNodeById(conflict.parent.toString());
                    conflict.currentLabel = parent?.item.label + ' > ' + conflict.currentLabel;
                    conflict.parent = conflict.parent.parentId;
                }
                else {
                    hasParent = false;
                }
            }
        }
        testItems.sort((a, b) => {
            const ai = a.testItem.test.item;
            const bi = b.testItem.test.item;
            return (ai.sortText || ai.label).localeCompare(bi.sortText || bi.label);
        });
        let testSubmenus = testItems.map(({ currentLabel, testItem }) => {
            const actions = this.getTestContextMenuActions(testItem.test, testItem.resultItem);
            disposable.add(actions);
            let label = (0, iconLabels_js_1.stripIcons)(currentLabel);
            const lf = label.indexOf('\n');
            if (lf !== -1) {
                label = label.slice(0, lf);
            }
            return new actions_js_1.SubmenuAction(testItem.test.item.extId, label, actions.object);
        });
        const overflow = testSubmenus.length - MAX_TESTS_IN_SUBMENU;
        if (overflow > 0) {
            testSubmenus = testSubmenus.slice(0, MAX_TESTS_IN_SUBMENU);
            testSubmenus.push(new actions_js_1.Action('testing.gutter.overflow', (0, nls_js_1.localize)('testOverflowItems', '{0} more tests...', overflow), undefined, undefined, () => this.pickAndRun(testItems)));
        }
        return { object: actions_js_1.Separator.join(allActions, testSubmenus), dispose: () => disposable.dispose() };
    }
    async pickAndRun(testItems) {
        const doPick = (items, title) => new Promise(resolve => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const pick = disposables.add(this.quickInputService.createQuickPick());
            pick.placeholder = title;
            pick.items = items;
            disposables.add(pick.onDidHide(() => {
                resolve(undefined);
                disposables.dispose();
            }));
            disposables.add(pick.onDidAccept(() => {
                resolve(pick.selectedItems[0]);
                disposables.dispose();
            }));
            pick.show();
        });
        const item = await doPick(testItems.map(({ currentLabel, testItem }) => ({ label: currentLabel, test: testItem.test, result: testItem.resultItem })), (0, nls_js_1.localize)('selectTestToRun', 'Select a test to run'));
        if (!item) {
            return;
        }
        const actions = this.getTestContextMenuActions(item.test, item.result);
        try {
            (await doPick(actions.object, item.label))?.run();
        }
        finally {
            actions.dispose();
        }
    }
}
class RunSingleTestDecoration extends RunTestDecoration {
    constructor(test, resultItem, model, visible, codeEditorService, testService, commandService, contextMenuService, configurationService, testProfiles, contextKeyService, menuService) {
        super([{ test, resultItem }], visible, model, codeEditorService, testService, contextMenuService, commandService, configurationService, testProfiles, contextKeyService, menuService);
    }
    getContextMenuActions() {
        return this.getTestContextMenuActions(this.tests[0].test, this.tests[0].resultItem);
    }
}
const lineBreakRe = /\r?\n\s*/g;
class TestMessageDecoration {
    constructor(testMessage, messageUri, textModel, peekOpener, editorService) {
        this.testMessage = testMessage;
        this.messageUri = messageUri;
        this.peekOpener = peekOpener;
        this.id = '';
        this.contentIdClass = `test-message-inline-content-id${(0, uuid_js_1.generateUuid)()}`;
        const location = testMessage.location;
        this.line = (0, numbers_js_1.clamp)(location.range.startLineNumber, 0, textModel.getLineCount());
        const severity = testMessage.type;
        const message = testMessage.message;
        const options = editorService.resolveDecorationOptions(TestMessageDecoration.decorationId, true);
        options.hoverMessage = typeof message === 'string' ? new htmlContent_js_1.MarkdownString().appendText(message) : message;
        options.zIndex = 10; // todo: in spite of the z-index, this appears behind gitlens
        options.className = `testing-inline-message-severity-${severity}`;
        options.isWholeLine = true;
        options.stickiness = model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges;
        options.collapseOnReplaceEdit = true;
        let inlineText = (0, testMessageColorizer_js_1.renderTestMessageAsText)(message).replace(lineBreakRe, ' ');
        if (inlineText.length > MAX_INLINE_MESSAGE_LENGTH) {
            inlineText = inlineText.slice(0, MAX_INLINE_MESSAGE_LENGTH - 1) + '…';
        }
        options.after = {
            content: inlineText,
            inlineClassName: `test-message-inline-content test-message-inline-content-s${severity} ${this.contentIdClass} ${messageUri ? 'test-message-inline-content-clickable' : ''}`
        };
        options.showIfCollapsed = true;
        const rulerColor = severity === testTypes_js_1.TestMessageType.Error
            ? editorColorRegistry_js_1.overviewRulerError
            : editorColorRegistry_js_1.overviewRulerInfo;
        if (rulerColor) {
            options.overviewRuler = { color: (0, themeService_js_1.themeColorFromId)(rulerColor), position: model_js_1.OverviewRulerLane.Right };
        }
        const lineLength = textModel.getLineLength(this.line);
        const column = lineLength ? (lineLength + 1) : location.range.endColumn;
        this.editorDecoration = {
            options,
            range: {
                startLineNumber: this.line,
                startColumn: column,
                endColumn: column,
                endLineNumber: this.line,
            }
        };
    }
    click(e) {
        if (e.event.rightButton) {
            return false;
        }
        if (!this.messageUri) {
            return false;
        }
        if (e.target.element?.className.includes(this.contentIdClass)) {
            this.peekOpener.peekUri(this.messageUri);
        }
        return false;
    }
    getContextMenuActions() {
        return { object: [], dispose: () => { } };
    }
}
TestMessageDecoration.inlineClassName = 'test-message-inline-content';
TestMessageDecoration.decorationId = `testmessage-${(0, uuid_js_1.generateUuid)()}`;
const ERROR_CONTENT_WIDGET_HEIGHT = 20;
class TestErrorContentWidget extends lifecycle_js_1.Disposable {
    get line() {
        return this.position.lineNumber;
    }
    constructor(editor, position, message, resultItem, uri, peekOpener) {
        super();
        this.editor = editor;
        this.position = position;
        this.message = message;
        this.resultItem = resultItem;
        this.peekOpener = peekOpener;
        this.id = (0, uuid_js_1.generateUuid)();
        /** @inheritdoc */
        this.allowEditorOverflow = false;
        this.node = dom.h('div.test-error-content-widget', [
            dom.h('div.inner@inner', [
                dom.h('div.arrow@arrow'),
                dom.h(`span${themables_js_1.ThemeIcon.asCSSSelector(icons_js_1.testingStatesToIcons.get(testTypes_js_1.TestResultState.Failed))}`),
                dom.h('span.content@name'),
            ]),
        ]);
        const setMarginTop = () => {
            const lineHeight = editor.getLineHeightForPosition(position);
            this.node.root.style.marginTop = (lineHeight - ERROR_CONTENT_WIDGET_HEIGHT) / 2 + 'px';
        };
        setMarginTop();
        this._register(editor.onDidChangeLineHeight(e => {
            if (e.affects(position)) {
                setMarginTop();
            }
        }));
        this._register(editor.onDidChangeConfiguration(e => {
            if (e.hasChanged(editorOptions_js_1.EditorOption.lineHeight)) {
                setMarginTop();
            }
        }));
        let text;
        if (message.expected !== undefined && message.actual !== undefined) {
            text = `${(0, strings_js_1.truncateMiddle)(message.actual.replace(/\s+/g, ' '), 30)} != ${(0, strings_js_1.truncateMiddle)(message.expected.replace(/\s+/g, ' '), 30)}`;
        }
        else {
            const msg = (0, markdownRenderer_js_1.renderAsPlaintext)(message.message);
            const lf = msg.indexOf('\n');
            text = lf === -1 ? msg : msg.slice(0, lf);
        }
        this._register(dom.addDisposableListener(this.node.root, dom.EventType.CLICK, e => {
            this.peekOpener.peekUri(uri);
            e.preventDefault();
        }));
        const ctrl = testingOutputPeek_js_1.TestingOutputPeekController.get(editor);
        if (ctrl) {
            this._register((0, observable_js_1.autorun)(reader => {
                const subject = ctrl.subject.read(reader);
                const isCurrent = subject instanceof testResultsSubject_js_1.MessageSubject && subject.message === message;
                this.node.root.classList.toggle('is-current', isCurrent);
            }));
        }
        this.node.name.innerText = text || 'Test Failed';
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '15');
        svg.setAttribute('height', '10');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('viewBox', '0 0 15 10');
        const leftArrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        leftArrow.setAttribute('d', 'M15 0 L10 0 L0 5 L10 10 L15 10 Z');
        svg.append(leftArrow);
        this.node.arrow.appendChild(svg);
        this._register(editor.onDidChangeModelContent(e => {
            for (const c of e.changes) {
                if (c.range.startLineNumber > this.line) {
                    continue;
                }
                if (c.range.startLineNumber <= this.line && c.range.endLineNumber >= this.line
                    || (resultItem.item.range && resultItem.item.range.startLineNumber <= c.range.startLineNumber && resultItem.item.range.endLineNumber >= c.range.endLineNumber)) {
                    TestingDecorations.invalidatedTests.add(this.resultItem);
                    this.dispose(); // todo
                }
                const adjust = (0, strings_js_1.count)(c.text, '\n') - (c.range.endLineNumber - c.range.startLineNumber);
                if (adjust !== 0) {
                    this.position = this.position.delta(adjust);
                    this.editor.layoutContentWidget(this);
                }
            }
        }));
        editor.addContentWidget(this);
        this._register((0, lifecycle_js_1.toDisposable)(() => editor.removeContentWidget(this)));
    }
    getId() {
        return this.id;
    }
    getDomNode() {
        return this.node.root;
    }
    getPosition() {
        return {
            position: this.position,
            preference: [editorBrowser_js_1.ContentWidgetPositionPreference.EXACT],
        };
    }
    afterRender(_position, coordinate) {
        if (coordinate) {
            const { verticalScrollbarWidth } = this.editor.getLayoutInfo();
            const scrollWidth = this.editor.getScrollWidth();
            this.node.inner.style.maxWidth = `${scrollWidth - verticalScrollbarWidth - coordinate.left - 20}px`;
        }
    }
}
