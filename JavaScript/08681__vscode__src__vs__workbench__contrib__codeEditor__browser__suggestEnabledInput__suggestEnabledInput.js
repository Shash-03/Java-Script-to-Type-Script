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
exports.ContextScopedSuggestEnabledInputWithHistory = exports.SuggestEnabledInputWithHistory = exports.SuggestEnabledInput = void 0;
const dom_js_1 = require("../../../../../base/browser/dom.js");
const fonts_js_1 = require("../../../../../base/browser/fonts.js");
const widget_js_1 = require("../../../../../base/browser/ui/widget.js");
const event_js_1 = require("../../../../../base/common/event.js");
const history_js_1 = require("../../../../../base/common/history.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const objects_js_1 = require("../../../../../base/common/objects.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
require("./suggestEnabledInput.css");
const editorExtensions_js_1 = require("../../../../../editor/browser/editorExtensions.js");
const codeEditorWidget_js_1 = require("../../../../../editor/browser/widget/codeEditor/codeEditorWidget.js");
const editOperation_js_1 = require("../../../../../editor/common/core/editOperation.js");
const position_js_1 = require("../../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const wordHelper_js_1 = require("../../../../../editor/common/core/wordHelper.js");
const languages = __importStar(require("../../../../../editor/common/languages.js"));
const contextmenu_js_1 = require("../../../../../editor/contrib/contextmenu/browser/contextmenu.js");
const snippetController2_js_1 = require("../../../../../editor/contrib/snippet/browser/snippetController2.js");
const suggestController_js_1 = require("../../../../../editor/contrib/suggest/browser/suggestController.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const contextScopedHistoryWidget_js_1 = require("../../../../../platform/history/browser/contextScopedHistoryWidget.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const colorRegistry_js_1 = require("../../../../../platform/theme/common/colorRegistry.js");
const menuPreventer_js_1 = require("../menuPreventer.js");
const selectionClipboard_js_1 = require("../selectionClipboard.js");
const simpleEditorOptions_js_1 = require("../simpleEditorOptions.js");
class SuggestEnabledInput extends widget_js_1.Widget {
    constructor(id, parent, suggestionProvider, ariaLabel, resourceHandle, options, defaultInstantiationService, modelService, contextKeyService, languageFeaturesService, configurationService) {
        super();
        this._onShouldFocusResults = new event_js_1.Emitter();
        this.onShouldFocusResults = this._onShouldFocusResults.event;
        this._onInputDidChange = new event_js_1.Emitter();
        this.onInputDidChange = this._onInputDidChange.event;
        this._onDidFocus = this._register(new event_js_1.Emitter());
        this.onDidFocus = this._onDidFocus.event;
        this._onDidBlur = this._register(new event_js_1.Emitter());
        this.onDidBlur = this._onDidBlur.event;
        this.stylingContainer = (0, dom_js_1.append)(parent, (0, dom_js_1.$)('.suggest-input-container'));
        this.element = parent;
        this.placeholderText = (0, dom_js_1.append)(this.stylingContainer, (0, dom_js_1.$)('.suggest-input-placeholder', undefined, options.placeholderText || ''));
        const editorOptions = (0, objects_js_1.mixin)((0, simpleEditorOptions_js_1.getSimpleEditorOptions)(configurationService), getSuggestEnabledInputOptions(ariaLabel));
        editorOptions.overflowWidgetsDomNode = options.overflowWidgetsDomNode;
        const scopedContextKeyService = this.getScopedContextKeyService(contextKeyService);
        const instantiationService = scopedContextKeyService
            ? this._register(defaultInstantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, scopedContextKeyService])))
            : defaultInstantiationService;
        this.inputWidget = this._register(instantiationService.createInstance(codeEditorWidget_js_1.CodeEditorWidget, this.stylingContainer, editorOptions, {
            contributions: editorExtensions_js_1.EditorExtensionsRegistry.getSomeEditorContributions([
                suggestController_js_1.SuggestController.ID,
                snippetController2_js_1.SnippetController2.ID,
                contextmenu_js_1.ContextMenuController.ID,
                menuPreventer_js_1.MenuPreventer.ID,
                selectionClipboard_js_1.SelectionClipboardContributionID,
            ]),
            isSimpleWidget: true,
        }));
        this._register(configurationService.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('editor.accessibilitySupport') ||
                e.affectsConfiguration('editor.cursorBlinking')) {
                const accessibilitySupport = configurationService.getValue('editor.accessibilitySupport');
                const cursorBlinking = configurationService.getValue('editor.cursorBlinking');
                this.inputWidget.updateOptions({
                    accessibilitySupport,
                    cursorBlinking
                });
            }
        }));
        this._register(this.inputWidget.onDidFocusEditorText(() => this._onDidFocus.fire()));
        this._register(this.inputWidget.onDidBlurEditorText(() => this._onDidBlur.fire()));
        const scopeHandle = uri_js_1.URI.parse(resourceHandle);
        this.inputModel = modelService.createModel('', null, scopeHandle, true);
        this._register(this.inputModel);
        this.inputWidget.setModel(this.inputModel);
        this._register(this.inputWidget.onDidPaste(() => this.setValue(this.getValue()))); // setter cleanses
        this._register((this.inputWidget.onDidFocusEditorText(() => {
            if (options.focusContextKey) {
                options.focusContextKey.set(true);
            }
            this.stylingContainer.classList.add('synthetic-focus');
        })));
        this._register((this.inputWidget.onDidBlurEditorText(() => {
            if (options.focusContextKey) {
                options.focusContextKey.set(false);
            }
            this.stylingContainer.classList.remove('synthetic-focus');
        })));
        this._register(event_js_1.Event.chain(this.inputWidget.onKeyDown, $ => $.filter(e => e.keyCode === keyCodes_js_1.KeyCode.Enter))(e => { e.preventDefault(); /** Do nothing. Enter causes new line which is not expected. */ }, this));
        this._register(event_js_1.Event.chain(this.inputWidget.onKeyDown, $ => $.filter(e => e.keyCode === keyCodes_js_1.KeyCode.DownArrow && (platform_js_1.isMacintosh ? e.metaKey : e.ctrlKey)))(() => this._onShouldFocusResults.fire(), this));
        let preexistingContent = this.getValue();
        const inputWidgetModel = this.inputWidget.getModel();
        if (inputWidgetModel) {
            this._register(inputWidgetModel.onDidChangeContent(() => {
                const content = this.getValue();
                this.placeholderText.style.visibility = content ? 'hidden' : 'visible';
                if (preexistingContent.trim() === content.trim()) {
                    return;
                }
                this._onInputDidChange.fire(undefined);
                preexistingContent = content;
            }));
        }
        const validatedSuggestProvider = {
            provideResults: suggestionProvider.provideResults,
            sortKey: suggestionProvider.sortKey || (a => a),
            triggerCharacters: suggestionProvider.triggerCharacters || [],
            wordDefinition: suggestionProvider.wordDefinition ? (0, wordHelper_js_1.ensureValidWordDefinition)(suggestionProvider.wordDefinition) : undefined,
            alwaysShowSuggestions: !!suggestionProvider.alwaysShowSuggestions,
        };
        this.setValue(options.value || '');
        this._register(languageFeaturesService.completionProvider.register({ scheme: scopeHandle.scheme, pattern: '**/' + scopeHandle.path, hasAccessToAllModels: true }, {
            _debugDisplayName: `suggestEnabledInput/${id}`,
            triggerCharacters: validatedSuggestProvider.triggerCharacters,
            provideCompletionItems: (model, position, _context) => {
                const query = model.getValue();
                const zeroIndexedColumn = position.column - 1;
                let alreadyTypedCount = 0, zeroIndexedWordStart = 0;
                if (validatedSuggestProvider.wordDefinition) {
                    const wordAtText = (0, wordHelper_js_1.getWordAtText)(position.column, validatedSuggestProvider.wordDefinition, query, 0);
                    alreadyTypedCount = wordAtText?.word.length ?? 0;
                    zeroIndexedWordStart = wordAtText ? wordAtText.startColumn - 1 : 0;
                }
                else {
                    zeroIndexedWordStart = query.lastIndexOf(' ', zeroIndexedColumn - 1) + 1;
                    alreadyTypedCount = zeroIndexedColumn - zeroIndexedWordStart;
                }
                // dont show suggestions if the user has typed something, but hasn't used the trigger character
                if (!validatedSuggestProvider.alwaysShowSuggestions && alreadyTypedCount > 0 && validatedSuggestProvider.triggerCharacters?.indexOf(query[zeroIndexedWordStart]) === -1) {
                    return { suggestions: [] };
                }
                return {
                    suggestions: suggestionProvider.provideResults(query).map((result) => {
                        let label;
                        let rest;
                        if (typeof result === 'string') {
                            label = result;
                        }
                        else {
                            label = result.label;
                            rest = result;
                        }
                        return {
                            label,
                            insertText: label,
                            range: range_js_1.Range.fromPositions(position.delta(0, -alreadyTypedCount), position),
                            sortText: validatedSuggestProvider.sortKey(label),
                            kind: languages.CompletionItemKind.Keyword,
                            ...rest
                        };
                    })
                };
            }
        }));
        this.style(options.styleOverrides || {});
    }
    getScopedContextKeyService(_contextKeyService) {
        return undefined;
    }
    updateAriaLabel(label) {
        this.inputWidget.updateOptions({ ariaLabel: label });
    }
    setValue(val) {
        val = val.replace(/\s/g, ' ');
        const fullRange = this.inputModel.getFullModelRange();
        this.inputWidget.executeEdits('suggestEnabledInput.setValue', [editOperation_js_1.EditOperation.replace(fullRange, val)]);
        this.inputWidget.setScrollTop(0);
        this.inputWidget.setPosition(new position_js_1.Position(1, val.length + 1));
    }
    getValue() {
        return this.inputWidget.getValue();
    }
    style(styleOverrides) {
        this.stylingContainer.style.backgroundColor = (0, colorRegistry_js_1.asCssVariable)(styleOverrides.inputBackground ?? colorRegistry_js_1.inputBackground);
        this.stylingContainer.style.color = (0, colorRegistry_js_1.asCssVariable)(styleOverrides.inputForeground ?? colorRegistry_js_1.inputForeground);
        this.placeholderText.style.color = (0, colorRegistry_js_1.asCssVariable)(styleOverrides.inputPlaceholderForeground ?? colorRegistry_js_1.inputPlaceholderForeground);
        this.stylingContainer.style.borderWidth = '1px';
        this.stylingContainer.style.borderStyle = 'solid';
        this.stylingContainer.style.borderColor = (0, colorRegistry_js_1.asCssVariableWithDefault)(styleOverrides.inputBorder ?? colorRegistry_js_1.inputBorder, 'transparent');
        // eslint-disable-next-line no-restricted-syntax
        const cursor = this.stylingContainer.getElementsByClassName('cursor')[0];
        if (cursor) {
            cursor.style.backgroundColor = (0, colorRegistry_js_1.asCssVariable)(styleOverrides.inputForeground ?? colorRegistry_js_1.inputForeground);
        }
    }
    focus(selectAll) {
        this.inputWidget.focus();
        if (selectAll && this.inputWidget.getValue()) {
            this.selectAll();
        }
    }
    onHide() {
        this.inputWidget.onHide();
    }
    layout(dimension) {
        this.inputWidget.layout(dimension);
        this.placeholderText.style.width = `${dimension.width - 2}px`;
    }
    selectAll() {
        this.inputWidget.setSelection(new range_js_1.Range(1, 1, 1, this.getValue().length + 1));
    }
}
exports.SuggestEnabledInput = SuggestEnabledInput;
class SuggestEnabledInputWithHistory extends SuggestEnabledInput {
    constructor({ id, parent, ariaLabel, suggestionProvider, resourceHandle, suggestOptions, history }, instantiationService, modelService, contextKeyService, languageFeaturesService, configurationService) {
        super(id, parent, suggestionProvider, ariaLabel, resourceHandle, suggestOptions, instantiationService, modelService, contextKeyService, languageFeaturesService, configurationService);
        this.history = this._register(new history_js_1.HistoryNavigator(new Set(history), 100));
    }
    addToHistory() {
        const value = this.getValue();
        if (value && value !== this.getCurrentValue()) {
            this.history.add(value);
        }
    }
    getHistory() {
        return this.history.getHistory();
    }
    showNextValue() {
        if (!this.history.has(this.getValue())) {
            this.addToHistory();
        }
        let next = this.getNextValue();
        if (next) {
            next = next === this.getValue() ? this.getNextValue() : next;
        }
        this.setValue(next ?? '');
    }
    showPreviousValue() {
        if (!this.history.has(this.getValue())) {
            this.addToHistory();
        }
        let previous = this.getPreviousValue();
        if (previous) {
            previous = previous === this.getValue() ? this.getPreviousValue() : previous;
        }
        if (previous) {
            this.setValue(previous);
            this.inputWidget.setPosition({ lineNumber: 0, column: 0 });
        }
    }
    clearHistory() {
        this.history.clear();
    }
    getCurrentValue() {
        let currentValue = this.history.current();
        if (!currentValue) {
            currentValue = this.history.last();
            this.history.next();
        }
        return currentValue;
    }
    getPreviousValue() {
        return this.history.previous() || this.history.first();
    }
    getNextValue() {
        return this.history.next();
    }
}
exports.SuggestEnabledInputWithHistory = SuggestEnabledInputWithHistory;
class ContextScopedSuggestEnabledInputWithHistory extends SuggestEnabledInputWithHistory {
    constructor(options, instantiationService, modelService, contextKeyService, languageFeaturesService, configurationService) {
        super(options, instantiationService, modelService, contextKeyService, languageFeaturesService, configurationService);
        const { historyNavigationBackwardsEnablement, historyNavigationForwardsEnablement } = this.historyContext;
        this._register(this.inputWidget.onDidChangeCursorPosition(({ position }) => {
            const viewModel = this.inputWidget._getViewModel();
            const lastLineNumber = viewModel.getLineCount();
            const lastLineCol = viewModel.getLineLength(lastLineNumber) + 1;
            const viewPosition = viewModel.coordinatesConverter.convertModelPositionToViewPosition(position);
            historyNavigationBackwardsEnablement.set(viewPosition.lineNumber === 1 && viewPosition.column === 1);
            historyNavigationForwardsEnablement.set(viewPosition.lineNumber === lastLineNumber && viewPosition.column === lastLineCol);
        }));
    }
    getScopedContextKeyService(contextKeyService) {
        const scopedContextKeyService = this._register(contextKeyService.createScoped(this.element));
        this.historyContext = this._register((0, contextScopedHistoryWidget_js_1.registerAndCreateHistoryNavigationContext)(scopedContextKeyService, this));
        return scopedContextKeyService;
    }
}
exports.ContextScopedSuggestEnabledInputWithHistory = ContextScopedSuggestEnabledInputWithHistory;
(0, simpleEditorOptions_js_1.setupSimpleEditorSelectionStyling)('.suggest-input-container');
function getSuggestEnabledInputOptions(ariaLabel) {
    return {
        fontSize: 13,
        lineHeight: 20,
        wordWrap: 'off',
        scrollbar: { vertical: 'hidden', },
        roundedSelection: false,
        guides: {
            indentation: false
        },
        cursorWidth: 1,
        fontFamily: fonts_js_1.DEFAULT_FONT_FAMILY,
        ariaLabel: ariaLabel || '',
        snippetSuggestions: 'none',
        suggest: { filterGraceful: false, showIcons: false },
        autoClosingBrackets: 'never'
    };
}
