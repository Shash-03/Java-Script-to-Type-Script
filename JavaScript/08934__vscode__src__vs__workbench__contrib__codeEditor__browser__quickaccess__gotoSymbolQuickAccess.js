"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.GotoSymbolQuickAccessProvider = void 0;
const nls_js_1 = require("../../../../../nls.js");
const quickInput_js_1 = require("../../../../../platform/quickinput/common/quickInput.js");
const platform_js_1 = require("../../../../../platform/registry/common/platform.js");
const quickAccess_js_1 = require("../../../../../platform/quickinput/common/quickAccess.js");
const gotoSymbolQuickAccess_js_1 = require("../../../../../editor/contrib/quickAccess/browser/gotoSymbolQuickAccess.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const async_js_1 = require("../../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const fuzzyScorer_js_1 = require("../../../../../base/common/fuzzyScorer.js");
const languages_js_1 = require("../../../../../editor/common/languages.js");
const filters_js_1 = require("../../../../../base/common/filters.js");
const errors_js_1 = require("../../../../../base/common/errors.js");
const keybindingsRegistry_js_1 = require("../../../../../platform/keybinding/common/keybindingsRegistry.js");
const outline_js_1 = require("../../../../services/outline/browser/outline.js");
const editorBrowser_js_1 = require("../../../../../editor/browser/editorBrowser.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const accessibilityConfiguration_js_1 = require("../../../accessibility/browser/accessibilityConfiguration.js");
const iconLabels_js_1 = require("../../../../../base/common/iconLabels.js");
class GotoSymbolQuickAccessProvider extends gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider {
    constructor(editorService, editorGroupService, configurationService, languageFeaturesService, outlineService, outlineModelService) {
        super(languageFeaturesService, outlineModelService, {
            openSideBySideDirection: () => this.configuration.openSideBySideDirection
        });
        this.editorService = editorService;
        this.editorGroupService = editorGroupService;
        this.configurationService = configurationService;
        this.outlineService = outlineService;
        this.onDidActiveTextEditorControlChange = this.editorService.onDidActiveEditorChange;
    }
    //#region DocumentSymbols (text editor required)
    get configuration() {
        const editorConfig = this.configurationService.getValue().workbench?.editor;
        return {
            openEditorPinned: !editorConfig?.enablePreviewFromQuickOpen || !editorConfig?.enablePreview,
            openSideBySideDirection: editorConfig?.openSideBySideDirection
        };
    }
    get activeTextEditorControl() {
        // TODO: this distinction should go away by adopting `IOutlineService`
        // for all editors (either text based ones or not). Currently text based
        // editors are not yet using the new outline service infrastructure but the
        // "classical" document symbols approach.
        if ((0, editorBrowser_js_1.isCompositeEditor)(this.editorService.activeEditorPane?.getControl())) {
            return undefined;
        }
        return this.editorService.activeTextEditorControl;
    }
    gotoLocation(context, options) {
        // Check for sideBySide use
        if ((options.keyMods.alt || (this.configuration.openEditorPinned && options.keyMods.ctrlCmd) || options.forceSideBySide) && this.editorService.activeEditor) {
            context.restoreViewState?.(); // since we open to the side, restore view state in this editor
            const editorOptions = {
                selection: options.range,
                pinned: options.keyMods.ctrlCmd || this.configuration.openEditorPinned,
                preserveFocus: options.preserveFocus
            };
            this.editorGroupService.sideGroup.openEditor(this.editorService.activeEditor, editorOptions);
        }
        // Otherwise let parent handle it
        else {
            super.gotoLocation(context, options);
        }
    }
    async getSymbolPicks(model, filter, options, disposables, token) {
        // If the registry does not know the model, we wait for as long as
        // the registry knows it. This helps in cases where a language
        // registry was not activated yet for providing any symbols.
        // To not wait forever, we eventually timeout though.
        const result = await Promise.race([
            this.waitForLanguageSymbolRegistry(model, disposables),
            (0, async_js_1.timeout)(GotoSymbolQuickAccessProvider.SYMBOL_PICKS_TIMEOUT)
        ]);
        if (!result || token.isCancellationRequested) {
            return [];
        }
        return this.doGetSymbolPicks(this.getDocumentSymbols(model, token), (0, fuzzyScorer_js_1.prepareQuery)(filter), options, token, model);
    }
    //#endregion
    provideWithoutTextEditor(picker) {
        if (this.canPickWithOutlineService()) {
            return this.doGetOutlinePicks(picker);
        }
        return super.provideWithoutTextEditor(picker);
    }
    canPickWithOutlineService() {
        return this.editorService.activeEditorPane ? this.outlineService.canCreateOutline(this.editorService.activeEditorPane) : false;
    }
    doGetOutlinePicks(picker) {
        const pane = this.editorService.activeEditorPane;
        if (!pane) {
            return lifecycle_js_1.Disposable.None;
        }
        const cts = new cancellation_js_1.CancellationTokenSource();
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add((0, lifecycle_js_1.toDisposable)(() => cts.dispose(true)));
        picker.busy = true;
        this.outlineService.createOutline(pane, outline_js_1.OutlineTarget.QuickPick, cts.token).then(outline => {
            if (!outline) {
                return;
            }
            if (cts.token.isCancellationRequested) {
                outline.dispose();
                return;
            }
            disposables.add(outline);
            const viewState = outline.captureViewState();
            disposables.add((0, lifecycle_js_1.toDisposable)(() => {
                if (picker.selectedItems.length === 0) {
                    viewState.dispose();
                }
            }));
            const entries = outline.config.quickPickDataSource.getQuickPickElements();
            const items = entries.map((entry, idx) => {
                return {
                    kind: languages_js_1.SymbolKind.File,
                    index: idx,
                    score: 0,
                    label: entry.label,
                    description: entry.description,
                    ariaLabel: entry.ariaLabel,
                    iconClasses: entry.iconClasses
                };
            });
            disposables.add(picker.onDidAccept(() => {
                picker.hide();
                const [entry] = picker.selectedItems;
                if (entry && entries[entry.index]) {
                    outline.reveal(entries[entry.index].element, {}, false, false);
                }
            }));
            const updatePickerItems = () => {
                const filteredItems = items.filter(item => {
                    if (picker.value === '@') {
                        // default, no filtering, scoring...
                        item.score = 0;
                        item.highlights = undefined;
                        return true;
                    }
                    const trimmedQuery = picker.value.substring(gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX.length).trim();
                    const parsedLabel = (0, iconLabels_js_1.parseLabelWithIcons)(item.label);
                    const score = (0, filters_js_1.fuzzyScore)(trimmedQuery, trimmedQuery.toLowerCase(), 0, parsedLabel.text, parsedLabel.text.toLowerCase(), 0, { firstMatchCanBeWeak: true, boostFullMatch: true });
                    if (!score) {
                        return false;
                    }
                    item.score = score[1];
                    item.highlights = { label: (0, iconLabels_js_1.matchesFuzzyIconAware)(trimmedQuery, parsedLabel) ?? undefined };
                    return true;
                });
                if (filteredItems.length === 0) {
                    const label = (0, nls_js_1.localize)('empty', 'No matching entries');
                    picker.items = [{ label, index: -1, kind: languages_js_1.SymbolKind.String }];
                    picker.ariaLabel = label;
                }
                else {
                    picker.items = filteredItems;
                }
            };
            updatePickerItems();
            disposables.add(picker.onDidChangeValue(updatePickerItems));
            const previewDisposable = new lifecycle_js_1.MutableDisposable();
            disposables.add(previewDisposable);
            disposables.add(picker.onDidChangeActive(() => {
                const [entry] = picker.activeItems;
                if (entry && entries[entry.index]) {
                    previewDisposable.value = outline.preview(entries[entry.index].element);
                }
                else {
                    previewDisposable.clear();
                }
            }));
        }).catch(err => {
            (0, errors_js_1.onUnexpectedError)(err);
            picker.hide();
        }).finally(() => {
            picker.busy = false;
        });
        return disposables;
    }
}
exports.GotoSymbolQuickAccessProvider = GotoSymbolQuickAccessProvider;
//#endregion
//#region public methods to use this picker from other pickers
GotoSymbolQuickAccessProvider.SYMBOL_PICKS_TIMEOUT = 8000;
class GotoSymbolAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: GotoSymbolAction.ID,
            title: {
                ...(0, nls_js_1.localize2)('gotoSymbol', "Go to Symbol in Editor..."),
                mnemonicTitle: (0, nls_js_1.localize)({ key: 'miGotoSymbolInEditor', comment: ['&& denotes a mnemonic'] }, "Go to &&Symbol in Editor..."),
            },
            f1: true,
            keybinding: {
                when: contextkey_js_1.ContextKeyExpr.and(accessibilityConfiguration_js_1.accessibleViewIsShown.negate(), accessibilityConfiguration_js_1.accessibilityHelpIsShown.negate()),
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyO
            },
            menu: [{
                    id: actions_js_1.MenuId.MenubarGoMenu,
                    group: '4_symbol_nav',
                    order: 1
                }]
        });
    }
    run(accessor) {
        accessor.get(quickInput_js_1.IQuickInputService).quickAccess.show(GotoSymbolQuickAccessProvider.PREFIX, { itemActivation: quickInput_js_1.ItemActivation.NONE });
    }
}
GotoSymbolAction.ID = 'workbench.action.gotoSymbol';
(0, actions_js_1.registerAction2)(GotoSymbolAction);
platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess).registerQuickAccessProvider({
    ctor: GotoSymbolQuickAccessProvider,
    prefix: gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX,
    contextKey: 'inFileSymbolsPicker',
    placeholder: (0, nls_js_1.localize)('gotoSymbolQuickAccessPlaceholder', "Type the name of a symbol to go to."),
    helpEntries: [
        {
            description: (0, nls_js_1.localize)('gotoSymbolQuickAccess', "Go to Symbol in Editor"),
            prefix: gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX,
            commandId: GotoSymbolAction.ID,
            commandCenterOrder: 40
        },
        {
            description: (0, nls_js_1.localize)('gotoSymbolByCategoryQuickAccess', "Go to Symbol in Editor by Category"),
            prefix: gotoSymbolQuickAccess_js_1.AbstractGotoSymbolQuickAccessProvider.PREFIX_BY_CATEGORY
        }
    ]
});
