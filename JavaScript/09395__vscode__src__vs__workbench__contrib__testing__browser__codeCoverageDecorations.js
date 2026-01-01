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
exports.CoverageDetailsModel = exports.CodeCoverageDecorations = void 0;
const dom = __importStar(require("../../../../base/browser/dom.js"));
const actionViewItems_js_1 = require("../../../../base/browser/ui/actionbar/actionViewItems.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const iconLabels_js_1 = require("../../../../base/browser/ui/iconLabel/iconLabels.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const arraysFind_js_1 = require("../../../../base/common/arraysFind.js");
const assert_js_1 = require("../../../../base/common/assert.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const lazy_js_1 = require("../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const editorBrowser_js_1 = require("../../../../editor/browser/editorBrowser.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const editorOptions_js_1 = require("../../../../editor/common/config/editorOptions.js");
const position_js_1 = require("../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../editor/common/core/range.js");
const model_js_1 = require("../../../../editor/common/model.js");
const nls_js_1 = require("../../../../nls.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const platformObservableUtils_js_1 = require("../../../../platform/observable/common/platformObservableUtils.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const files_js_1 = require("../../files/common/files.js");
const configuration_js_2 = require("../common/configuration.js");
const constants_js_1 = require("../common/constants.js");
const testCoverage_js_1 = require("../common/testCoverage.js");
const testCoverageService_js_1 = require("../common/testCoverageService.js");
const testId_js_1 = require("../common/testId.js");
const testTypes_js_1 = require("../common/testTypes.js");
const testingContextKeys_js_1 = require("../common/testingContextKeys.js");
const coverUtils = __importStar(require("./codeCoverageDisplayUtils.js"));
const icons_js_1 = require("./icons.js");
const testCoverageBars_js_1 = require("./testCoverageBars.js");
const CLASS_HIT = 'coverage-deco-hit';
const CLASS_MISS = 'coverage-deco-miss';
const TOGGLE_INLINE_COMMAND_TEXT = (0, nls_js_1.localize)('testing.toggleInlineCoverage', 'Toggle Inline');
const TOGGLE_INLINE_COMMAND_ID = 'testing.toggleInlineCoverage';
const BRANCH_MISS_INDICATOR_CHARS = 4;
const GO_TO_NEXT_MISSED_LINE_TITLE = (0, nls_js_1.localize2)('testing.goToNextMissedLine', "Go to Next Uncovered Line");
const GO_TO_PREVIOUS_MISSED_LINE_TITLE = (0, nls_js_1.localize2)('testing.goToPreviousMissedLine', "Go to Previous Uncovered Line");
class CodeCoverageDecorations extends lifecycle_js_1.Disposable {
    constructor(editor, instantiationService, coverage, configurationService, log, contextKeyService) {
        super();
        this.editor = editor;
        this.coverage = coverage;
        this.log = log;
        this.displayedStore = this._register(new lifecycle_js_1.DisposableStore());
        this.hoveredStore = this._register(new lifecycle_js_1.DisposableStore());
        this.decorationIds = new Map();
        this.hasInlineCoverageDetails = (0, observable_js_1.observableValue)('hasInlineCoverageDetails', false);
        this.summaryWidget = new lazy_js_1.Lazy(() => this._register(instantiationService.createInstance(CoverageToolbarWidget, this.editor)));
        const modelObs = (0, observable_js_1.observableFromEvent)(this, editor.onDidChangeModel, () => editor.getModel());
        const configObs = (0, observable_js_1.observableFromEvent)(this, editor.onDidChangeConfiguration, i => i);
        const fileCoverage = (0, observable_js_1.derived)(reader => {
            const report = coverage.selected.read(reader);
            if (!report) {
                return;
            }
            const model = modelObs.read(reader);
            if (!model) {
                return;
            }
            const file = report.getUri(model.uri);
            if (!file) {
                return;
            }
            report.didAddCoverage.read(reader); // re-read if changes when there's no report
            return { file, testId: coverage.filterToTest.read(reader) };
        });
        this._register((0, platformObservableUtils_js_1.bindContextKey)(testingContextKeys_js_1.TestingContextKeys.hasPerTestCoverage, contextKeyService, reader => !!fileCoverage.read(reader)?.file.perTestData?.size));
        this._register((0, platformObservableUtils_js_1.bindContextKey)(testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile, contextKeyService, reader => !!fileCoverage.read(reader)?.file));
        this._register((0, platformObservableUtils_js_1.bindContextKey)(testingContextKeys_js_1.TestingContextKeys.hasInlineCoverageDetails, contextKeyService, reader => this.hasInlineCoverageDetails.read(reader)));
        this._register((0, observable_js_1.autorun)(reader => {
            const c = fileCoverage.read(reader);
            if (c) {
                this.apply(editor.getModel(), c.file, c.testId, coverage.showInline.read(reader));
            }
            else {
                this.clear();
            }
        }));
        const toolbarEnabled = (0, platformObservableUtils_js_1.observableConfigValue)(configuration_js_2.TestingConfigKeys.CoverageToolbarEnabled, true, configurationService);
        this._register((0, observable_js_1.autorun)(reader => {
            const c = fileCoverage.read(reader);
            if (c && toolbarEnabled.read(reader)) {
                this.summaryWidget.value.setCoverage(c.file, c.testId);
            }
            else {
                this.summaryWidget.rawValue?.clearCoverage();
            }
        }));
        this._register((0, observable_js_1.autorun)(reader => {
            const c = fileCoverage.read(reader);
            if (c) {
                const evt = configObs.read(reader);
                if (evt?.hasChanged(editorOptions_js_1.EditorOption.lineHeight) !== false) {
                    this.updateEditorStyles();
                }
            }
        }));
        this._register(editor.onMouseMove(e => {
            const model = editor.getModel();
            if (e.target.type === editorBrowser_js_1.MouseTargetType.GUTTER_LINE_NUMBERS && model) {
                this.hoverLineNumber(editor.getModel());
            }
            else if (coverage.showInline.get() && e.target.type === editorBrowser_js_1.MouseTargetType.CONTENT_TEXT && model) {
                this.hoverInlineDecoration(model, e.target.position);
            }
            else {
                this.hoveredStore.clear();
            }
        }));
        this._register(editor.onWillChangeModel(() => {
            const model = editor.getModel();
            if (!this.details || !model) {
                return;
            }
            // Decorations adjust to local changes made in-editor, keep them synced in case the file is reopened:
            for (const decoration of model.getAllDecorations()) {
                const own = this.decorationIds.get(decoration.id);
                if (own) {
                    own.detail.range = decoration.range;
                }
            }
        }));
    }
    updateEditorStyles() {
        const lineHeight = this.editor.getOption(editorOptions_js_1.EditorOption.lineHeight);
        const { style } = this.editor.getContainerDomNode();
        style.setProperty('--vscode-testing-coverage-lineHeight', `${lineHeight}px`);
    }
    hoverInlineDecoration(model, position) {
        const allDecorations = model.getDecorationsInRange(range_js_1.Range.fromPositions(position));
        const decoration = (0, arraysFind_js_1.mapFindFirst)(allDecorations, ({ id }) => this.decorationIds.has(id) ? { id, deco: this.decorationIds.get(id) } : undefined);
        if (decoration === this.hoveredSubject) {
            return;
        }
        this.hoveredStore.clear();
        this.hoveredSubject = decoration;
        if (!decoration) {
            return;
        }
        model.changeDecorations(e => {
            e.changeDecorationOptions(decoration.id, {
                ...decoration.deco.options,
                className: `${decoration.deco.options.className} coverage-deco-hovered`,
            });
        });
        this.hoveredStore.add((0, lifecycle_js_1.toDisposable)(() => {
            this.hoveredSubject = undefined;
            model.changeDecorations(e => {
                e.changeDecorationOptions(decoration.id, decoration.deco.options);
            });
        }));
    }
    hoverLineNumber(model) {
        if (this.hoveredSubject === 'lineNo' || !this.details || this.coverage.showInline.get()) {
            return;
        }
        this.hoveredStore.clear();
        this.hoveredSubject = 'lineNo';
        model.changeDecorations(e => {
            for (const [id, decoration] of this.decorationIds) {
                const { applyHoverOptions, options } = decoration;
                const dup = { ...options };
                applyHoverOptions(dup);
                e.changeDecorationOptions(id, dup);
            }
        });
        this.hoveredStore.add(this.editor.onMouseLeave(() => {
            this.hoveredStore.clear();
        }));
        this.hoveredStore.add((0, lifecycle_js_1.toDisposable)(() => {
            this.hoveredSubject = undefined;
            model.changeDecorations(e => {
                for (const [id, decoration] of this.decorationIds) {
                    e.changeDecorationOptions(id, decoration.options);
                }
            });
        }));
    }
    /**
     * Navigate to the next missed (uncovered) line from the current cursor position.
     * @returns true if navigation occurred, false if no missed line was found
     */
    goToNextMissedLine() {
        return this.navigateToMissedLine(true);
    }
    /**
     * Navigate to the previous missed (uncovered) line from the current cursor position.
     * @returns true if navigation occurred, false if no missed line was found
     */
    goToPreviousMissedLine() {
        return this.navigateToMissedLine(false);
    }
    navigateToMissedLine(next) {
        const model = this.editor.getModel();
        const position = this.editor.getPosition();
        if (!model || !position || !this.details) {
            return false;
        }
        const currentLine = position.lineNumber;
        let closestBefore;
        let closestAfter;
        let firstMissed;
        let lastMissed;
        // Find the closest missed line before and after the current position
        for (const [, { detail, options }] of this.decorationIds) {
            // Check if this is a missed line (CLASS_MISS in lineNumberClassName)
            if (options.lineNumberClassName?.includes(CLASS_MISS)) {
                const range = detail.range;
                if (range.isEmpty()) {
                    continue;
                }
                const lineNumber = range.startLineNumber;
                const missedLine = { lineNumber, range };
                // Track first and last missed lines for wrap-around
                if (!firstMissed || lineNumber < firstMissed.lineNumber) {
                    firstMissed = missedLine;
                }
                if (!lastMissed || lineNumber > lastMissed.lineNumber) {
                    lastMissed = missedLine;
                }
                // Track closest before and after current line
                if (lineNumber < currentLine) {
                    if (!closestBefore || lineNumber > closestBefore.lineNumber) {
                        closestBefore = missedLine;
                    }
                }
                else if (lineNumber > currentLine) {
                    if (!closestAfter || lineNumber < closestAfter.lineNumber) {
                        closestAfter = missedLine;
                    }
                }
            }
        }
        // Determine target line based on direction
        const targetLine = next
            ? (closestAfter || firstMissed) // Next: closest after, or wrap to first
            : (closestBefore || lastMissed); // Previous: closest before, or wrap to last
        if (targetLine) {
            this.editor.setPosition(new position_js_1.Position(targetLine.lineNumber, 1));
            this.editor.revealLineInCenter(targetLine.lineNumber);
            return true;
        }
        return false;
    }
    async apply(model, coverage, testId, showInlineByDefault) {
        const details = this.details = await this.loadDetails(coverage, testId, model);
        if (!details) {
            this.hasInlineCoverageDetails.set(false, undefined);
            return this.clear();
        }
        // Update context key to indicate inline coverage details are available
        this.hasInlineCoverageDetails.set(details.ranges.length > 0, undefined);
        this.displayedStore.clear();
        model.changeDecorations(e => {
            for (const detailRange of details.ranges) {
                const { metadata: { detail, description }, range, primary } = detailRange;
                if (detail.type === testTypes_js_1.DetailType.Branch) {
                    const hits = detail.detail.branches[detail.branch].count;
                    const cls = hits ? CLASS_HIT : CLASS_MISS;
                    // don't bother showing the miss indicator if the condition wasn't executed at all:
                    const showMissIndicator = !hits && range.isEmpty() && detail.detail.branches.some(b => b.count);
                    const options = {
                        showIfCollapsed: showMissIndicator, // only avoid collapsing if we want to show the miss indicator
                        description: 'coverage-gutter',
                        lineNumberClassName: `coverage-deco-gutter ${cls}`,
                    };
                    const applyHoverOptions = (target) => {
                        target.hoverMessage = description;
                        if (showMissIndicator) {
                            target.after = {
                                content: '\xa0'.repeat(BRANCH_MISS_INDICATOR_CHARS), // nbsp
                                inlineClassName: `coverage-deco-branch-miss-indicator ${themables_js_1.ThemeIcon.asClassName(icons_js_1.testingCoverageMissingBranch)}`,
                                inlineClassNameAffectsLetterSpacing: true,
                                cursorStops: model_js_1.InjectedTextCursorStops.None,
                            };
                        }
                        else {
                            target.className = `coverage-deco-inline ${cls}`;
                            if (primary && typeof hits === 'number') {
                                target.before = countBadge(hits);
                            }
                        }
                    };
                    if (showInlineByDefault) {
                        applyHoverOptions(options);
                    }
                    this.decorationIds.set(e.addDecoration(range, options), { options, applyHoverOptions, detail: detailRange });
                }
                else if (detail.type === testTypes_js_1.DetailType.Statement) {
                    const cls = detail.count ? CLASS_HIT : CLASS_MISS;
                    const options = {
                        showIfCollapsed: false,
                        description: 'coverage-inline',
                        lineNumberClassName: `coverage-deco-gutter ${cls}`,
                    };
                    const applyHoverOptions = (target) => {
                        target.className = `coverage-deco-inline ${cls}`;
                        target.hoverMessage = description;
                        if (primary && typeof detail.count === 'number') {
                            target.before = countBadge(detail.count);
                        }
                    };
                    if (showInlineByDefault) {
                        applyHoverOptions(options);
                    }
                    this.decorationIds.set(e.addDecoration(range, options), { options, applyHoverOptions, detail: detailRange });
                }
            }
        });
        this.displayedStore.add((0, lifecycle_js_1.toDisposable)(() => {
            model.changeDecorations(e => {
                for (const decoration of this.decorationIds.keys()) {
                    e.removeDecoration(decoration);
                }
                this.decorationIds.clear();
            });
        }));
    }
    clear() {
        this.loadingCancellation?.cancel();
        this.loadingCancellation = undefined;
        this.displayedStore.clear();
        this.hoveredStore.clear();
        this.hasInlineCoverageDetails.set(false, undefined);
    }
    async loadDetails(coverage, testId, textModel) {
        const cts = this.loadingCancellation = new cancellation_js_1.CancellationTokenSource();
        this.displayedStore.add(this.loadingCancellation);
        try {
            const details = testId
                ? await coverage.detailsForTest(testId, this.loadingCancellation.token)
                : await coverage.details(this.loadingCancellation.token);
            if (cts.token.isCancellationRequested) {
                return;
            }
            return new CoverageDetailsModel(details, textModel);
        }
        catch (e) {
            this.log.error('Error loading coverage details', e);
        }
        return undefined;
    }
}
exports.CodeCoverageDecorations = CodeCoverageDecorations;
CodeCoverageDecorations.ID = constants_js_1.Testing.CoverageDecorationsContributionId;
const countBadge = (count) => {
    if (count === 0) {
        return undefined;
    }
    return {
        content: `${count > 99 ? '99+' : count}x`,
        cursorStops: model_js_1.InjectedTextCursorStops.None,
        inlineClassName: `coverage-deco-inline-count`,
        inlineClassNameAffectsLetterSpacing: true,
    };
};
class CoverageDetailsModel {
    constructor(details, textModel) {
        this.details = details;
        this.ranges = [];
        //#region decoration generation
        // Coverage from a provider can have a range that contains smaller ranges,
        // such as a function declaration that has nested statements. In this we
        // make sequential, non-overlapping ranges for each detail for display in
        // the editor without ugly overlaps.
        const detailRanges = details.map(detail => ({
            range: tidyLocation(detail.location),
            primary: true,
            metadata: { detail, description: this.describe(detail, textModel) }
        }));
        for (const { range, metadata: { detail } } of detailRanges) {
            if (detail.type === testTypes_js_1.DetailType.Statement && detail.branches) {
                for (let i = 0; i < detail.branches.length; i++) {
                    const branch = { type: testTypes_js_1.DetailType.Branch, branch: i, detail };
                    detailRanges.push({
                        range: tidyLocation(detail.branches[i].location || range_js_1.Range.fromPositions(range.getEndPosition())),
                        primary: true,
                        metadata: {
                            detail: branch,
                            description: this.describe(branch, textModel),
                        },
                    });
                }
            }
        }
        // type ordering is done so that function declarations come first on a tie so that
        // single-statement functions (`() => foo()` for example) get inline decorations.
        detailRanges.sort((a, b) => range_js_1.Range.compareRangesUsingStarts(a.range, b.range) || a.metadata.detail.type - b.metadata.detail.type);
        const stack = [];
        const result = this.ranges = [];
        const pop = () => {
            const next = stack.pop();
            const prev = stack[stack.length - 1];
            if (prev) {
                prev.range = prev.range.setStartPosition(next.range.endLineNumber, next.range.endColumn);
            }
            result.push(next);
        };
        for (const item of detailRanges) {
            // 1. Ensure that any ranges in the stack that ended before this are flushed
            const start = item.range.getStartPosition();
            while (stack[stack.length - 1]?.range.containsPosition(start) === false) {
                pop();
            }
            // Empty ranges (usually representing missing branches) can be added
            // without worry about overlay.
            if (item.range.isEmpty()) {
                result.push(item);
                continue;
            }
            // 2. Take the last (overlapping) item in the stack, push range before
            // the `item.range` into the result and modify its stack to push the start
            // until after the `item.range` ends.
            const prev = stack[stack.length - 1];
            if (prev) {
                const primary = prev.primary;
                const si = prev.range.setEndPosition(start.lineNumber, start.column);
                prev.range = prev.range.setStartPosition(item.range.endLineNumber, item.range.endColumn);
                prev.primary = false;
                // discard the previous range if it became empty, e.g. a nested statement
                if (prev.range.isEmpty()) {
                    stack.pop();
                }
                result.push({ range: si, primary, metadata: prev.metadata });
            }
            stack.push(item);
        }
        while (stack.length) {
            pop();
        }
        //#endregion
    }
    /** Gets the markdown description for the given detail */
    describe(detail, model) {
        if (detail.type === testTypes_js_1.DetailType.Declaration) {
            return namedDetailLabel(detail.name, detail);
        }
        else if (detail.type === testTypes_js_1.DetailType.Statement) {
            const text = wrapName(model.getValueInRange(tidyLocation(detail.location)).trim() || `<empty statement>`);
            if (detail.branches?.length) {
                const covered = detail.branches.filter(b => !!b.count).length;
                return new htmlContent_js_1.MarkdownString().appendMarkdown((0, nls_js_1.localize)('coverage.branches', '{0} of {1} of branches in {2} were covered.', covered, detail.branches.length, text));
            }
            else {
                return namedDetailLabel(text, detail);
            }
        }
        else if (detail.type === testTypes_js_1.DetailType.Branch) {
            const text = wrapName(model.getValueInRange(tidyLocation(detail.detail.location)).trim() || `<empty statement>`);
            const { count, label } = detail.detail.branches[detail.branch];
            const label2 = label ? wrapInBackticks(label) : `#${detail.branch + 1}`;
            if (!count) {
                return new htmlContent_js_1.MarkdownString().appendMarkdown((0, nls_js_1.localize)('coverage.branchNotCovered', 'Branch {0} in {1} was not covered.', label2, text));
            }
            else if (count === true) {
                return new htmlContent_js_1.MarkdownString().appendMarkdown((0, nls_js_1.localize)('coverage.branchCoveredYes', 'Branch {0} in {1} was executed.', label2, text));
            }
            else {
                return new htmlContent_js_1.MarkdownString().appendMarkdown((0, nls_js_1.localize)('coverage.branchCovered', 'Branch {0} in {1} was executed {2} time(s).', label2, text, count));
            }
        }
        (0, assert_js_1.assertNever)(detail);
    }
}
exports.CoverageDetailsModel = CoverageDetailsModel;
function namedDetailLabel(name, detail) {
    return new htmlContent_js_1.MarkdownString().appendMarkdown(!detail.count // 0 or false
        ? (0, nls_js_1.localize)('coverage.declExecutedNo', '`{0}` was not executed.', name)
        : typeof detail.count === 'number'
            ? (0, nls_js_1.localize)('coverage.declExecutedCount', '`{0}` was executed {1} time(s).', name, detail.count)
            : (0, nls_js_1.localize)('coverage.declExecutedYes', '`{0}` was executed.', name));
}
// 'tidies' the range by normalizing it into a range and removing leading
// and trailing whitespace.
function tidyLocation(location) {
    if (location instanceof position_js_1.Position) {
        return range_js_1.Range.fromPositions(location, new position_js_1.Position(location.lineNumber, 0x7FFFFFFF));
    }
    return location;
}
function wrapInBackticks(str) {
    return '`' + str.replace(/[\n\r`]/g, '') + '`';
}
function wrapName(functionNameOrCode) {
    if (functionNameOrCode.length > 50) {
        functionNameOrCode = functionNameOrCode.slice(0, 40) + '...';
    }
    return wrapInBackticks(functionNameOrCode);
}
class CoverageToolbarWidget extends lifecycle_js_1.Disposable {
    constructor(editor, configurationService, contextMenuService, testService, keybindingService, commandService, coverage, instaService) {
        super();
        this.editor = editor;
        this.configurationService = configurationService;
        this.contextMenuService = contextMenuService;
        this.testService = testService;
        this.keybindingService = keybindingService;
        this.commandService = commandService;
        this.coverage = coverage;
        this.registered = false;
        this.isRunning = false;
        this.showStore = this._register(new lifecycle_js_1.DisposableStore());
        this._domNode = dom.h('div.coverage-summary-widget', [
            dom.h('div', [
                dom.h('span.bars@bars'),
                dom.h('span.toolbar@toolbar'),
            ]),
        ]);
        this.bars = this._register(instaService.createInstance(testCoverageBars_js_1.ManagedTestCoverageBars, {
            compact: false,
            overall: false,
            container: this._domNode.bars,
        }));
        this.actionBar = this._register(instaService.createInstance(actionbar_js_1.ActionBar, this._domNode.toolbar, {
            orientation: actionbar_js_1.ActionsOrientation.HORIZONTAL,
            actionViewItemProvider: (action, options) => {
                if (action instanceof ActionWithIcon) {
                    if (action.iconOnly) {
                        action.class = themables_js_1.ThemeIcon.asClassName(action.icon);
                        return new actionViewItems_js_1.ActionViewItem(undefined, action, { ...options, label: false, icon: true });
                    }
                    const vm = new CodiconActionViewItem(undefined, action, options);
                    vm.themeIcon = action.icon;
                    return vm;
                }
                return undefined;
            }
        }));
        this._register((0, observable_js_1.autorun)(reader => {
            coverage.showInline.read(reader);
            this.setActions();
        }));
        this._register(dom.addStandardDisposableListener(this._domNode.root, dom.EventType.CONTEXT_MENU, e => {
            this.contextMenuService.showContextMenu({
                menuId: actions_js_2.MenuId.StickyScrollContext,
                getAnchor: () => e,
            });
        }));
    }
    /** @inheritdoc */
    getId() {
        return 'coverage-summary-widget';
    }
    /** @inheritdoc */
    getDomNode() {
        return this._domNode.root;
    }
    /** @inheritdoc */
    getPosition() {
        return {
            preference: editorBrowser_js_1.OverlayWidgetPositionPreference.TOP_CENTER,
            stackOrdinal: 9,
        };
    }
    clearCoverage() {
        this.current = undefined;
        this.bars.setCoverageInfo(undefined);
        this.hide();
    }
    setCoverage(coverage, testId) {
        this.current = { coverage, testId };
        this.bars.setCoverageInfo(coverage);
        if (!coverage) {
            this.hide();
        }
        else {
            this.setActions();
            this.show();
        }
    }
    setActions() {
        this.actionBar.clear();
        const current = this.current;
        if (!current) {
            return;
        }
        const toggleAction = new ActionWithIcon('toggleInline', this.coverage.showInline.get()
            ? (0, nls_js_1.localize)('testing.hideInlineCoverage', 'Hide Inline')
            : (0, nls_js_1.localize)('testing.showInlineCoverage', 'Show Inline'), icons_js_1.testingCoverageReport, undefined, () => this.coverage.showInline.set(!this.coverage.showInline.get(), undefined));
        const kb = this.keybindingService.lookupKeybinding(TOGGLE_INLINE_COMMAND_ID);
        if (kb) {
            toggleAction.tooltip = `${TOGGLE_INLINE_COMMAND_TEXT} (${kb.getLabel()})`;
        }
        const hasUncoveredStmt = current.coverage.statement.covered < current.coverage.statement.total;
        // Navigation buttons for missed coverage lines
        this.actionBar.push(new ActionWithIcon('goToPreviousMissed', GO_TO_PREVIOUS_MISSED_LINE_TITLE.value, codicons_js_1.Codicon.arrowUp, hasUncoveredStmt, () => this.commandService.executeCommand(constants_js_1.TestCommandId.CoverageGoToPreviousMissedLine), true));
        this.actionBar.push(new ActionWithIcon('goToNextMissed', GO_TO_NEXT_MISSED_LINE_TITLE.value, codicons_js_1.Codicon.arrowDown, hasUncoveredStmt, () => this.commandService.executeCommand(constants_js_1.TestCommandId.CoverageGoToNextMissedLine), true));
        this.actionBar.push(toggleAction);
        if (current.testId) {
            const testItem = current.coverage.fromResult.getTestById(current.testId.toString());
            (0, assert_js_1.assert)(!!testItem, 'got coverage for an unreported test');
            this.actionBar.push(new ActionWithIcon('perTestFilter', coverUtils.labels.showingFilterFor(testItem.label), icons_js_1.testingFilterIcon, undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.CoverageFilterToTestInEditor, this.current, this.editor)));
        }
        else if (current.coverage.perTestData?.size) {
            this.actionBar.push(new ActionWithIcon('perTestFilter', (0, nls_js_1.localize)('testing.coverageForTestAvailable', "{0} test(s) ran code in this file", current.coverage.perTestData.size), icons_js_1.testingFilterIcon, undefined, () => this.commandService.executeCommand(constants_js_1.TestCommandId.CoverageFilterToTestInEditor, this.current, this.editor)));
        }
        this.actionBar.push(new ActionWithIcon('rerun', (0, nls_js_1.localize)('testing.rerun', 'Rerun'), icons_js_1.testingRerunIcon, !this.isRunning, () => this.rerunTest()));
    }
    show() {
        if (this.registered) {
            return;
        }
        this.registered = true;
        let viewZoneId;
        const ds = this.showStore;
        this.editor.addOverlayWidget(this);
        this.editor.changeViewZones(accessor => {
            viewZoneId = accessor.addZone({
                afterLineNumber: 0,
                afterColumn: 0,
                domNode: document.createElement('div'),
                heightInPx: 30,
                ordinal: -1, // show before code lenses
            });
        });
        ds.add((0, lifecycle_js_1.toDisposable)(() => {
            this.registered = false;
            this.editor.removeOverlayWidget(this);
            this.editor.changeViewZones(accessor => {
                accessor.removeZone(viewZoneId);
            });
        }));
        ds.add(this.configurationService.onDidChangeConfiguration(e => {
            if (this.current && (e.affectsConfiguration(configuration_js_2.TestingConfigKeys.CoverageBarThresholds) || e.affectsConfiguration(configuration_js_2.TestingConfigKeys.CoveragePercent))) {
                this.setCoverage(this.current.coverage, this.current.testId);
            }
        }));
    }
    rerunTest() {
        const current = this.current;
        if (current) {
            this.isRunning = true;
            this.setActions();
            this.testService.runResolvedTests(current.coverage.fromResult.request).finally(() => {
                this.isRunning = false;
                this.setActions();
            });
        }
    }
    hide() {
        this.showStore.clear();
    }
}
(0, actions_js_2.registerAction2)(class ToggleInlineCoverage extends actions_js_2.Action2 {
    constructor() {
        super({
            id: TOGGLE_INLINE_COMMAND_ID,
            // note: ideally this would be "show inline", but the command palette does
            // not use the 'toggled' titles, so we need to make this generic.
            title: (0, nls_js_1.localize2)('coverage.toggleInline', "Toggle Inline Coverage"),
            category: actionCommonCategories_js_1.Categories.Test,
            keybinding: {
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Semicolon, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyI),
            },
            toggled: {
                condition: testingContextKeys_js_1.TestingContextKeys.inlineCoverageEnabled,
                title: (0, nls_js_1.localize)('coverage.hideInline', "Hide Inline Coverage"),
            },
            icon: icons_js_1.testingCoverageReport,
            menu: [
                { id: actions_js_2.MenuId.CommandPalette, when: testingContextKeys_js_1.TestingContextKeys.isTestCoverageOpen },
                { id: actions_js_2.MenuId.EditorTitle, when: contextkey_js_1.ContextKeyExpr.and(testingContextKeys_js_1.TestingContextKeys.hasInlineCoverageDetails, testingContextKeys_js_1.TestingContextKeys.coverageToolbarEnabled.notEqualsTo(true)), group: 'navigation' },
            ]
        });
    }
    run(accessor) {
        const coverage = accessor.get(testCoverageService_js_1.ITestCoverageService);
        coverage.showInline.set(!coverage.showInline.get(), undefined);
    }
});
(0, actions_js_2.registerAction2)(class ToggleCoverageToolbar extends actions_js_2.Action2 {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageToggleToolbar,
            title: (0, nls_js_1.localize2)('testing.toggleToolbarTitle', "Show Test Coverage Toolbar"),
            metadata: {
                description: (0, nls_js_1.localize2)('testing.toggleToolbarDesc', 'Toggle the sticky coverage bar in the editor.')
            },
            category: actionCommonCategories_js_1.Categories.Test,
            toggled: {
                condition: testingContextKeys_js_1.TestingContextKeys.coverageToolbarEnabled,
            },
            menu: [
                { id: actions_js_2.MenuId.CommandPalette, when: testingContextKeys_js_1.TestingContextKeys.isTestCoverageOpen },
                { id: actions_js_2.MenuId.StickyScrollContext, when: testingContextKeys_js_1.TestingContextKeys.isTestCoverageOpen },
                { id: actions_js_2.MenuId.EditorTitle, when: testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile, group: 'coverage', order: 1 },
            ]
        });
    }
    run(accessor) {
        const config = accessor.get(configuration_js_1.IConfigurationService);
        const value = (0, configuration_js_2.getTestingConfiguration)(config, configuration_js_2.TestingConfigKeys.CoverageToolbarEnabled);
        config.updateValue(configuration_js_2.TestingConfigKeys.CoverageToolbarEnabled, !value);
    }
});
(0, actions_js_2.registerAction2)(class FilterCoverageToTestInEditor extends actions_js_2.Action2 {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageFilterToTestInEditor,
            title: (0, nls_js_1.localize2)('testing.filterActionLabel', "Filter Coverage to Test"),
            category: actionCommonCategories_js_1.Categories.Test,
            icon: codicons_js_1.Codicon.filter,
            toggled: {
                icon: codicons_js_1.Codicon.filterFilled,
                condition: testingContextKeys_js_1.TestingContextKeys.isCoverageFilteredToTest,
            },
            menu: [
                {
                    id: actions_js_2.MenuId.EditorTitle,
                    when: contextkey_js_1.ContextKeyExpr.and(testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile, testingContextKeys_js_1.TestingContextKeys.coverageToolbarEnabled.notEqualsTo(true), testingContextKeys_js_1.TestingContextKeys.hasPerTestCoverage, contextkeys_js_1.ActiveEditorContext.isEqualTo(files_js_1.TEXT_FILE_EDITOR_ID)),
                    group: 'navigation',
                },
            ]
        });
    }
    run(accessor, coverageOrUri, editor) {
        const testCoverageService = accessor.get(testCoverageService_js_1.ITestCoverageService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const commandService = accessor.get(commands_js_1.ICommandService);
        const activeEditor = (0, editorBrowser_js_1.isCodeEditor)(editor) ? editor : accessor.get(codeEditorService_js_1.ICodeEditorService).getActiveCodeEditor();
        let coverage;
        if (coverageOrUri instanceof testCoverage_js_1.FileCoverage) {
            coverage = coverageOrUri;
        }
        else if ((0, uri_js_1.isUriComponents)(coverageOrUri)) {
            coverage = testCoverageService.selected.get()?.getUri(uri_js_1.URI.from(coverageOrUri));
        }
        else {
            const uri = activeEditor?.getModel()?.uri;
            coverage = uri && testCoverageService.selected.get()?.getUri(uri);
        }
        if (!coverage || !coverage.perTestData?.size) {
            return;
        }
        const tests = [...coverage.perTestData].map(testId_js_1.TestId.fromString);
        const commonPrefix = testId_js_1.TestId.getLengthOfCommonPrefix(tests.length, i => tests[i]);
        const result = coverage.fromResult;
        const previousSelection = testCoverageService.filterToTest.get();
        const buttons = [{
                iconClass: 'codicon-go-to-file',
                tooltip: 'Go to Test',
            }];
        const items = [
            { label: coverUtils.labels.allTests, testId: undefined },
            { type: 'separator' },
            ...tests.map(id => ({ label: coverUtils.getLabelForItem(result, id, commonPrefix), testId: id, buttons })),
        ];
        // These handle the behavior that reveals the start of coverage when the
        // user picks from the quickpick. Scroll position is restored if the user
        // exits without picking an item, or picks "all tests".
        const scrollTop = activeEditor?.getScrollTop() || 0;
        const revealScrollCts = new lifecycle_js_1.MutableDisposable();
        quickInputService.pick(items, {
            activeItem: items.find((item) => 'testId' in item && item.testId?.toString() === previousSelection?.toString()),
            placeHolder: coverUtils.labels.pickShowCoverage,
            onDidTriggerItemButton: (context) => {
                commandService.executeCommand('vscode.revealTest', context.item.testId?.toString());
            },
            onDidFocus: (entry) => {
                if (!entry.testId) {
                    revealScrollCts.clear();
                    activeEditor?.setScrollTop(scrollTop);
                    testCoverageService.filterToTest.set(undefined, undefined);
                }
                else {
                    const cts = revealScrollCts.value = new cancellation_js_1.CancellationTokenSource();
                    coverage.detailsForTest(entry.testId, cts.token).then(details => {
                        const first = details.find(d => d.type === testTypes_js_1.DetailType.Statement);
                        if (!cts.token.isCancellationRequested && first) {
                            activeEditor?.revealLineNearTop(first.location instanceof position_js_1.Position ? first.location.lineNumber : first.location.startLineNumber);
                        }
                    }, () => { });
                    testCoverageService.filterToTest.set(entry.testId, undefined);
                }
            },
        }).then(selected => {
            if (!selected) {
                activeEditor?.setScrollTop(scrollTop);
            }
            revealScrollCts.dispose();
            testCoverageService.filterToTest.set(selected ? selected.testId : previousSelection, undefined);
        });
    }
});
(0, actions_js_2.registerAction2)(class ToggleCoverageInExplorer extends actions_js_2.Action2 {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageToggleInExplorer,
            title: (0, nls_js_1.localize2)('testing.toggleCoverageInExplorerTitle', "Toggle Coverage in Explorer"),
            metadata: {
                description: (0, nls_js_1.localize2)('testing.toggleCoverageInExplorerDesc', 'Toggle the display of test coverage in the File Explorer view.')
            },
            category: actionCommonCategories_js_1.Categories.Test,
            toggled: {
                condition: contextkey_js_1.ContextKeyExpr.equals('config.testing.showCoverageInExplorer', true),
                title: (0, nls_js_1.localize)('testing.hideCoverageInExplorer', "Hide Coverage in Explorer"),
            },
            menu: [
                { id: actions_js_2.MenuId.CommandPalette, when: testingContextKeys_js_1.TestingContextKeys.isTestCoverageOpen },
            ]
        });
    }
    run(accessor) {
        const config = accessor.get(configuration_js_1.IConfigurationService);
        const value = (0, configuration_js_2.getTestingConfiguration)(config, configuration_js_2.TestingConfigKeys.ShowCoverageInExplorer);
        config.updateValue(configuration_js_2.TestingConfigKeys.ShowCoverageInExplorer, !value);
    }
});
(0, actions_js_2.registerAction2)(class GoToNextMissedCoverageLine extends actions_js_2.Action2 {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageGoToNextMissedLine,
            title: GO_TO_NEXT_MISSED_LINE_TITLE,
            metadata: {
                description: (0, nls_js_1.localize2)('testing.goToNextMissedLineDesc', 'Navigate to the next line that is not covered by tests.')
            },
            category: actionCommonCategories_js_1.Categories.Test,
            icon: codicons_js_1.Codicon.arrowDown,
            f1: true,
            precondition: testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile,
            keybinding: {
                when: contextkeys_js_1.ActiveEditorContext,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.F9,
            },
            menu: [
                { id: actions_js_2.MenuId.CommandPalette, when: testingContextKeys_js_1.TestingContextKeys.isTestCoverageOpen },
                { id: actions_js_2.MenuId.EditorTitle, when: testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile, group: 'coverage', order: 2 },
            ]
        });
    }
    run(accessor) {
        const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
        const activeEditor = codeEditorService.getActiveCodeEditor();
        if (!activeEditor) {
            return;
        }
        const contribution = activeEditor.getContribution(CodeCoverageDecorations.ID);
        contribution?.goToNextMissedLine();
    }
});
(0, actions_js_2.registerAction2)(class GoToPreviousMissedCoverageLine extends actions_js_2.Action2 {
    constructor() {
        super({
            id: constants_js_1.TestCommandId.CoverageGoToPreviousMissedLine,
            title: GO_TO_PREVIOUS_MISSED_LINE_TITLE,
            metadata: {
                description: (0, nls_js_1.localize2)('testing.goToPreviousMissedLineDesc', 'Navigate to the previous line that is not covered by tests.')
            },
            category: actionCommonCategories_js_1.Categories.Test,
            icon: codicons_js_1.Codicon.arrowUp,
            f1: true,
            precondition: testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile,
            keybinding: {
                when: contextkeys_js_1.ActiveEditorContext,
                weight: keybindingsRegistry_js_1.KeybindingWeight.EditorContrib,
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.F9,
            },
            menu: [
                { id: actions_js_2.MenuId.CommandPalette, when: testingContextKeys_js_1.TestingContextKeys.isTestCoverageOpen },
                { id: actions_js_2.MenuId.EditorTitle, when: testingContextKeys_js_1.TestingContextKeys.hasCoverageInFile, group: 'coverage', order: 3 },
            ]
        });
    }
    run(accessor) {
        const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
        const activeEditor = codeEditorService.getActiveCodeEditor();
        if (!activeEditor) {
            return;
        }
        const contribution = activeEditor.getContribution(CodeCoverageDecorations.ID);
        contribution?.goToPreviousMissedLine();
    }
});
class ActionWithIcon extends actions_js_1.Action {
    constructor(id, title, icon, enabled, run, iconOnly = false) {
        super(id, title, undefined, enabled, run);
        this.icon = icon;
        this.iconOnly = iconOnly;
    }
}
class CodiconActionViewItem extends actionViewItems_js_1.ActionViewItem {
    updateLabel() {
        if (this.options.label && this.label && this.themeIcon) {
            dom.reset(this.label, (0, iconLabels_js_1.renderIcon)(this.themeIcon), this.action.label);
        }
    }
}
