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
exports.TerminalMessagePeek = exports.PlainTextMessagePeek = exports.MarkdownTestMessagePeek = exports.DiffContentProvider = void 0;
const dom = __importStar(require("../../../../../base/browser/dom.js"));
const async_js_1 = require("../../../../../base/common/async.js");
const event_js_1 = require("../../../../../base/common/event.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const codeEditorWidget_js_1 = require("../../../../../editor/browser/widget/codeEditor/codeEditorWidget.js");
const embeddedCodeEditorWidget_js_1 = require("../../../../../editor/browser/widget/codeEditor/embeddedCodeEditorWidget.js");
const diffEditorWidget_js_1 = require("../../../../../editor/browser/widget/diffEditor/diffEditorWidget.js");
const embeddedDiffEditorWidget_js_1 = require("../../../../../editor/browser/widget/diffEditor/embeddedDiffEditorWidget.js");
const peekView_js_1 = require("../../../../../editor/contrib/peekView/browser/peekView.js");
const nls_js_1 = require("../../../../../nls.js");
const capabilities_js_1 = require("../../../../../platform/terminal/common/capabilities/capabilities.js");
const terminalCapabilityStore_js_1 = require("../../../../../platform/terminal/common/capabilities/terminalCapabilityStore.js");
const terminalStrings_js_1 = require("../../../../../platform/terminal/common/terminalStrings.js");
const editorModel_js_1 = require("../../../../common/editor/editorModel.js");
const theme_js_1 = require("../../../../common/theme.js");
const views_js_1 = require("../../../../common/views.js");
const callStackWidget_js_1 = require("../../../debug/browser/callStackWidget.js");
const detachedTerminal_js_1 = require("../../../terminal/browser/detachedTerminal.js");
const xtermTerminal_js_1 = require("../../../terminal/browser/xterm/xtermTerminal.js");
const terminalColorRegistry_js_1 = require("../../../terminal/common/terminalColorRegistry.js");
const constants_js_1 = require("../../common/constants.js");
const observableValue_js_1 = require("../../common/observableValue.js");
const testResult_js_1 = require("../../common/testResult.js");
const testTypes_js_1 = require("../../common/testTypes.js");
const testMessageColorizer_js_1 = require("../testMessageColorizer.js");
const testResultsSubject_js_1 = require("./testResultsSubject.js");
class SimpleDiffEditorModel extends editorModel_js_1.EditorModel {
    constructor(_original, _modified) {
        super();
        this._original = _original;
        this._modified = _modified;
        this.original = this._original.object.textEditorModel;
        this.modified = this._modified.object.textEditorModel;
    }
    dispose() {
        super.dispose();
        this._original.dispose();
        this._modified.dispose();
    }
}
const commonEditorOptions = {
    scrollBeyondLastLine: false,
    links: true,
    lineNumbers: 'off',
    glyphMargin: false,
    scrollbar: {
        vertical: 'hidden',
        horizontal: 'auto',
        useShadows: false,
        verticalHasArrows: false,
        horizontalHasArrows: false,
        handleMouseWheel: false,
    },
    overviewRulerLanes: 0,
    fixedOverflowWidgets: true,
    readOnly: true,
    stickyScroll: { enabled: false },
    minimap: { enabled: false },
    automaticLayout: false,
};
const diffEditorOptions = {
    ...commonEditorOptions,
    enableSplitViewResizing: true,
    isInEmbeddedEditor: true,
    renderOverviewRuler: false,
    ignoreTrimWhitespace: false,
    renderSideBySide: true,
    useInlineViewWhenSpaceIsLimited: false,
    originalAriaLabel: (0, nls_js_1.localize)('testingOutputExpected', 'Expected result'),
    modifiedAriaLabel: (0, nls_js_1.localize)('testingOutputActual', 'Actual result'),
    diffAlgorithm: 'advanced',
};
function applyEditorMirrorOptions(base, cfg, update) {
    const immutable = new Set(Object.keys(base));
    function applyCurrent() {
        const configuration = cfg.getValue('editor');
        let changed = false;
        const patch = {};
        for (const [key, value] of Object.entries(configuration)) {
            if (!immutable.has(key) && base[key] !== value) {
                patch[key] = value;
                changed = true;
            }
        }
        return changed ? patch : undefined;
    }
    Object.assign(base, applyCurrent());
    return cfg.onDidChangeConfiguration(e => {
        if (e.affectsConfiguration('editor')) {
            const patch = applyCurrent();
            if (patch) {
                update(patch);
                Object.assign(base, patch);
            }
        }
    });
}
class DiffContentProvider extends lifecycle_js_1.Disposable {
    get onDidContentSizeChange() {
        return this.widget.value?.onDidContentSizeChange || event_js_1.Event.None;
    }
    constructor(editor, container, instantiationService, modelService, configurationService) {
        super();
        this.editor = editor;
        this.container = container;
        this.instantiationService = instantiationService;
        this.modelService = modelService;
        this.configurationService = configurationService;
        this.widget = this._register(new lifecycle_js_1.MutableDisposable());
        this.model = this._register(new lifecycle_js_1.MutableDisposable());
    }
    async update(subject) {
        if (!(subject instanceof testResultsSubject_js_1.MessageSubject)) {
            this.clear();
            return false;
        }
        const message = subject.message;
        if (!testTypes_js_1.ITestMessage.isDiffable(message)) {
            this.clear();
            return false;
        }
        const [original, modified] = await Promise.all([
            this.modelService.createModelReference(subject.expectedUri),
            this.modelService.createModelReference(subject.actualUri),
        ]);
        const model = this.model.value = new SimpleDiffEditorModel(original, modified);
        if (!this.widget.value) {
            const options = { ...diffEditorOptions };
            const listener = applyEditorMirrorOptions(options, this.configurationService, u => editor.updateOptions(u));
            const editor = this.widget.value = this.editor ? this.instantiationService.createInstance(embeddedDiffEditorWidget_js_1.EmbeddedDiffEditorWidget, this.container, options, {}, this.editor) : this.instantiationService.createInstance(diffEditorWidget_js_1.DiffEditorWidget, this.container, options, {});
            event_js_1.Event.once(editor.onDidDispose)(() => {
                listener.dispose();
            });
            if (this.dimension) {
                editor.layout(this.dimension);
            }
        }
        this.widget.value.setModel(model);
        this.widget.value.updateOptions(this.getOptions(isMultiline(message.expected) || isMultiline(message.actual)));
        return true;
    }
    clear() {
        this.model.clear();
        this.widget.clear();
    }
    layout(dimensions, hasMultipleFrames) {
        this.dimension = dimensions;
        const editor = this.widget.value;
        if (!editor) {
            return;
        }
        editor.layout(dimensions);
        const height = Math.max(editor.getOriginalEditor().getContentHeight(), editor.getModifiedEditor().getContentHeight());
        editor.updateOptions({ scrollbar: { ...commonEditorOptions.scrollbar, handleMouseWheel: !hasMultipleFrames } });
        this.helper = new ScrollHelper(hasMultipleFrames, height, dimensions.height);
        return height;
    }
    onScrolled(evt) {
        this.helper?.onScrolled(evt, this.widget.value?.getDomNode(), this.widget.value?.getOriginalEditor());
    }
    getOptions(isMultiline) {
        return isMultiline
            ? { ...diffEditorOptions, lineNumbers: 'on' }
            : { ...diffEditorOptions, lineNumbers: 'off' };
    }
}
exports.DiffContentProvider = DiffContentProvider;
class MarkdownTestMessagePeek extends lifecycle_js_1.Disposable {
    constructor(container, markdownRendererService) {
        super();
        this.container = container;
        this.markdownRendererService = markdownRendererService;
        this.rendered = this._register(new lifecycle_js_1.DisposableStore());
        this._register((0, lifecycle_js_1.toDisposable)(() => this.clear()));
    }
    async update(subject) {
        this.clear();
        if (!(subject instanceof testResultsSubject_js_1.MessageSubject)) {
            return false;
        }
        const message = subject.message;
        if (testTypes_js_1.ITestMessage.isDiffable(message) || typeof message.message === 'string') {
            return false;
        }
        const rendered = this.rendered.add(this.markdownRendererService.render(message.message, {}));
        rendered.element.style.userSelect = 'text';
        rendered.element.classList.add('preview-text');
        this.container.appendChild(rendered.element);
        this.element = rendered.element;
        this.rendered.add((0, lifecycle_js_1.toDisposable)(() => rendered.element.remove()));
        return true;
    }
    layout(dimension) {
        if (!this.element) {
            return undefined;
        }
        this.element.style.width = `${dimension.width - 32}px`;
        return this.element.clientHeight;
    }
    clear() {
        this.rendered.clear();
        this.element = undefined;
    }
}
exports.MarkdownTestMessagePeek = MarkdownTestMessagePeek;
class ScrollHelper {
    constructor(hasMultipleFrames, contentHeight, viewHeight) {
        this.hasMultipleFrames = hasMultipleFrames;
        this.contentHeight = contentHeight;
        this.viewHeight = viewHeight;
    }
    onScrolled(evt, container, editor) {
        if (!editor || !container) {
            return;
        }
        let delta = Math.max(0, evt.scrollTop - (this.hasMultipleFrames ? callStackWidget_js_1.CALL_STACK_WIDGET_HEADER_HEIGHT : 0));
        delta = Math.min(Math.max(0, this.contentHeight - this.viewHeight), delta);
        editor.setScrollTop(delta);
        container.style.transform = `translateY(${delta}px)`;
    }
}
class PlainTextMessagePeek extends lifecycle_js_1.Disposable {
    get onDidContentSizeChange() {
        return this.widget.value?.onDidContentSizeChange || event_js_1.Event.None;
    }
    constructor(editor, container, instantiationService, modelService, configurationService) {
        super();
        this.editor = editor;
        this.container = container;
        this.instantiationService = instantiationService;
        this.modelService = modelService;
        this.configurationService = configurationService;
        this.widgetDecorations = this._register(new lifecycle_js_1.MutableDisposable());
        this.widget = this._register(new lifecycle_js_1.MutableDisposable());
        this.model = this._register(new lifecycle_js_1.MutableDisposable());
    }
    async update(subject) {
        if (!(subject instanceof testResultsSubject_js_1.MessageSubject)) {
            this.clear();
            return false;
        }
        const message = subject.message;
        if (testTypes_js_1.ITestMessage.isDiffable(message) || message.type === testTypes_js_1.TestMessageType.Output || typeof message.message !== 'string') {
            this.clear();
            return false;
        }
        const modelRef = this.model.value = await this.modelService.createModelReference(subject.messageUri);
        if (!this.widget.value) {
            const options = { ...commonEditorOptions };
            const listener = applyEditorMirrorOptions(options, this.configurationService, u => editor.updateOptions(u));
            const editor = this.widget.value = this.editor ? this.instantiationService.createInstance(embeddedCodeEditorWidget_js_1.EmbeddedCodeEditorWidget, this.container, options, {}, this.editor) : this.instantiationService.createInstance(codeEditorWidget_js_1.CodeEditorWidget, this.container, options, { isSimpleWidget: true });
            event_js_1.Event.once(editor.onDidDispose)(() => {
                listener.dispose();
            });
            if (this.dimension) {
                editor.layout(this.dimension);
            }
        }
        this.widget.value.setModel(modelRef.object.textEditorModel);
        this.widget.value.updateOptions(commonEditorOptions);
        this.widgetDecorations.value = (0, testMessageColorizer_js_1.colorizeTestMessageInEditor)(message.message, this.widget.value);
        return true;
    }
    clear() {
        this.widgetDecorations.clear();
        this.widget.clear();
        this.model.clear();
    }
    onScrolled(evt) {
        this.helper?.onScrolled(evt, this.widget.value?.getDomNode(), this.widget.value);
    }
    layout(dimensions, hasMultipleFrames) {
        this.dimension = dimensions;
        const editor = this.widget.value;
        if (!editor) {
            return;
        }
        editor.layout(dimensions);
        const height = editor.getContentHeight();
        this.helper = new ScrollHelper(hasMultipleFrames, height, dimensions.height);
        editor.updateOptions({ scrollbar: { ...commonEditorOptions.scrollbar, handleMouseWheel: !hasMultipleFrames } });
        return height;
    }
}
exports.PlainTextMessagePeek = PlainTextMessagePeek;
class TerminalMessagePeek extends lifecycle_js_1.Disposable {
    constructor(container, isInPeekView, terminalService, viewDescriptorService, workspaceContext) {
        super();
        this.container = container;
        this.isInPeekView = isInPeekView;
        this.terminalService = terminalService;
        this.viewDescriptorService = viewDescriptorService;
        this.workspaceContext = workspaceContext;
        this.terminalCwd = this._register(new observableValue_js_1.MutableObservableValue(''));
        this.xtermLayoutDelayer = this._register(new async_js_1.Delayer(50));
        /** Active terminal instance. */
        this.terminal = this._register(new lifecycle_js_1.MutableDisposable());
        /** Listener for streaming result data */
        this.outputDataListener = this._register(new lifecycle_js_1.MutableDisposable());
    }
    async makeTerminal() {
        const prev = this.terminal.value;
        if (prev) {
            prev.xterm.clearBuffer();
            prev.xterm.clearSearchDecorations();
            // clearBuffer tries to retain the prompt. Reset prompt, scrolling state, etc.
            prev.xterm.write(`\x1bc`);
            return prev;
        }
        const capabilities = new terminalCapabilityStore_js_1.TerminalCapabilityStore();
        const cwd = this.terminalCwd;
        capabilities.add(capabilities_js_1.TerminalCapability.CwdDetection, {
            type: capabilities_js_1.TerminalCapability.CwdDetection,
            get cwds() { return [cwd.value]; },
            onDidChangeCwd: cwd.onDidChange,
            getCwd: () => cwd.value,
            updateCwd: () => { },
        });
        return this.terminal.value = await this.terminalService.createDetachedTerminal({
            rows: 10,
            cols: 80,
            readonly: true,
            capabilities,
            processInfo: new detachedTerminal_js_1.DetachedProcessInfo({ initialCwd: cwd.value }),
            colorProvider: {
                getBackgroundColor: theme => {
                    const terminalBackground = theme.getColor(terminalColorRegistry_js_1.TERMINAL_BACKGROUND_COLOR);
                    if (terminalBackground) {
                        return terminalBackground;
                    }
                    if (this.isInPeekView) {
                        return theme.getColor(peekView_js_1.peekViewResultsBackground);
                    }
                    const location = this.viewDescriptorService.getViewLocationById(constants_js_1.Testing.ResultsViewId);
                    return location === views_js_1.ViewContainerLocation.Panel
                        ? theme.getColor(theme_js_1.PANEL_BACKGROUND)
                        : theme.getColor(theme_js_1.SIDE_BAR_BACKGROUND);
                },
            }
        });
    }
    async update(subject) {
        this.outputDataListener.clear();
        if (subject instanceof testResultsSubject_js_1.TaskSubject) {
            await this.updateForTaskSubject(subject);
        }
        else if (subject instanceof testResultsSubject_js_1.TestOutputSubject || (subject instanceof testResultsSubject_js_1.MessageSubject && subject.message.type === testTypes_js_1.TestMessageType.Output)) {
            await this.updateForTestSubject(subject);
        }
        else {
            this.clear();
            return false;
        }
        return true;
    }
    async updateForTestSubject(subject) {
        const that = this;
        const testItem = subject instanceof testResultsSubject_js_1.TestOutputSubject ? subject.test.item : subject.test;
        const terminal = await this.updateGenerically({
            subject,
            noOutputMessage: (0, nls_js_1.localize)('caseNoOutput', 'The test case did not report any output.'),
            getTarget: result => result?.tasks[subject.taskIndex].output,
            *doInitialWrite(output, results) {
                that.updateCwd(testItem.uri);
                const state = subject instanceof testResultsSubject_js_1.TestOutputSubject ? subject.test : results.getStateById(testItem.extId);
                if (!state) {
                    return;
                }
                for (const message of state.tasks[subject.taskIndex].messages) {
                    if (message.type === testTypes_js_1.TestMessageType.Output) {
                        yield* output.getRangeIter(message.offset, message.length);
                    }
                }
            },
            doListenForMoreData: (output, result, write) => result.onChange(e => {
                if (e.reason === testResult_js_1.TestResultItemChangeReason.NewMessage && e.item.item.extId === testItem.extId && e.message.type === testTypes_js_1.TestMessageType.Output) {
                    for (const chunk of output.getRangeIter(e.message.offset, e.message.length)) {
                        write(chunk.buffer);
                    }
                }
            }),
        });
        if (subject instanceof testResultsSubject_js_1.MessageSubject && subject.message.type === testTypes_js_1.TestMessageType.Output && subject.message.marker !== undefined) {
            terminal?.xterm.selectMarkedRange((0, testTypes_js_1.getMarkId)(subject.message.marker, true), (0, testTypes_js_1.getMarkId)(subject.message.marker, false), /* scrollIntoView= */ true);
        }
    }
    updateForTaskSubject(subject) {
        return this.updateGenerically({
            subject,
            noOutputMessage: (0, nls_js_1.localize)('runNoOutput', 'The test run did not record any output.'),
            getTarget: result => result?.tasks[subject.taskIndex],
            doInitialWrite: (task, result) => {
                // Update the cwd and use the first test to try to hint at the correct cwd,
                // but often this will fall back to the first workspace folder.
                this.updateCwd(iterator_js_1.Iterable.find(result.tests, t => !!t.item.uri)?.item.uri);
                return task.output.buffers;
            },
            doListenForMoreData: (task, _result, write) => task.output.onDidWriteData(e => write(e.buffer)),
        });
    }
    async updateGenerically(opts) {
        const result = opts.subject.result;
        const target = opts.getTarget(result);
        if (!target) {
            return this.clear();
        }
        const terminal = await this.makeTerminal();
        let didWriteData = false;
        const pendingWrites = new observableValue_js_1.MutableObservableValue(0);
        if (result instanceof testResult_js_1.LiveTestResult) {
            for (const chunk of opts.doInitialWrite(target, result)) {
                didWriteData || (didWriteData = chunk.byteLength > 0);
                pendingWrites.value++;
                terminal.xterm.write(chunk.buffer, () => pendingWrites.value--);
            }
        }
        else {
            didWriteData = true;
            this.writeNotice(terminal, (0, nls_js_1.localize)('runNoOutputForPast', 'Test output is only available for new test runs.'));
        }
        this.attachTerminalToDom(terminal);
        this.outputDataListener.clear();
        if (result instanceof testResult_js_1.LiveTestResult && !result.completedAt) {
            const l1 = result.onComplete(() => {
                if (!didWriteData) {
                    this.writeNotice(terminal, opts.noOutputMessage);
                }
            });
            const l2 = opts.doListenForMoreData(target, result, data => {
                terminal.xterm.write(data);
                didWriteData || (didWriteData = data.byteLength > 0);
            });
            this.outputDataListener.value = (0, lifecycle_js_1.combinedDisposable)(l1, l2);
        }
        if (!this.outputDataListener.value && !didWriteData) {
            this.writeNotice(terminal, opts.noOutputMessage);
        }
        // Ensure pending writes finish, otherwise the selection in `updateForTestSubject`
        // can happen before the markers are processed.
        if (pendingWrites.value > 0) {
            await new Promise(resolve => {
                const l = pendingWrites.onDidChange(() => {
                    if (pendingWrites.value === 0) {
                        l.dispose();
                        resolve();
                    }
                });
            });
        }
        return terminal;
    }
    updateCwd(testUri) {
        const wf = (testUri && this.workspaceContext.getWorkspaceFolder(testUri))
            || this.workspaceContext.getWorkspace().folders[0];
        if (wf) {
            this.terminalCwd.value = wf.uri.fsPath;
        }
    }
    writeNotice(terminal, str) {
        terminal.xterm.write((0, terminalStrings_js_1.formatMessageForTerminal)(str));
    }
    attachTerminalToDom(terminal) {
        terminal.xterm.write('\x1b[?25l'); // hide cursor
        dom.scheduleAtNextAnimationFrame(dom.getWindow(this.container), () => this.layoutTerminal(terminal));
        terminal.attachToElement(this.container, { enableGpu: false });
    }
    clear() {
        this.outputDataListener.clear();
        this.xtermLayoutDelayer.cancel();
        this.terminal.clear();
    }
    layout(dimensions) {
        this.dimensions = dimensions;
        if (this.terminal.value) {
            this.layoutTerminal(this.terminal.value, dimensions.width, dimensions.height);
            return dimensions.height;
        }
        return undefined;
    }
    layoutTerminal({ xterm }, width = this.dimensions?.width ?? this.container.clientWidth, height = this.dimensions?.height ?? this.container.clientHeight) {
        width -= 10 + 20; // scrollbar width + margin
        this.xtermLayoutDelayer.trigger(() => {
            const scaled = (0, xtermTerminal_js_1.getXtermScaledDimensions)(dom.getWindow(this.container), xterm.getFont(), width, height);
            if (scaled) {
                xterm.resize(scaled.cols, scaled.rows);
            }
        });
    }
}
exports.TerminalMessagePeek = TerminalMessagePeek;
const isMultiline = (str) => !!str && str.includes('\n');
