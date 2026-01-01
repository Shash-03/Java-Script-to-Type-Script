"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CellEditorOptions = void 0;
const event_js_1 = require("../../../../../../base/common/event.js");
const nls_js_1 = require("../../../../../../nls.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const configurationRegistry_js_1 = require("../../../../../../platform/configuration/common/configurationRegistry.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const platform_js_1 = require("../../../../../../platform/registry/common/platform.js");
const contextkeys_js_1 = require("../../../../../common/contextkeys.js");
const coreActions_js_1 = require("../../controller/coreActions.js");
const notebookContextKeys_js_1 = require("../../../common/notebookContextKeys.js");
const cellPart_js_1 = require("../cellPart.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
//todo@Yoyokrazy implenets is needed or not?
class CellEditorOptions extends cellPart_js_1.CellContentPart {
    set tabSize(value) {
        if (this._tabSize !== value) {
            this._tabSize = value;
            this._onDidChange.fire();
        }
    }
    get tabSize() {
        return this._tabSize;
    }
    set indentSize(value) {
        if (this._indentSize !== value) {
            this._indentSize = value;
            this._onDidChange.fire();
        }
    }
    get indentSize() {
        return this._indentSize;
    }
    set insertSpaces(value) {
        if (this._insertSpaces !== value) {
            this._insertSpaces = value;
            this._onDidChange.fire();
        }
    }
    get insertSpaces() {
        return this._insertSpaces;
    }
    constructor(base, notebookOptions, configurationService) {
        super();
        this.base = base;
        this.notebookOptions = notebookOptions;
        this.configurationService = configurationService;
        this._lineNumbers = 'inherit';
        this._onDidChange = this._register(new event_js_1.Emitter());
        this.onDidChange = this._onDidChange.event;
        this._register(base.onDidChange(() => {
            this._recomputeOptions();
        }));
        this._value = this._computeEditorOptions();
    }
    updateState(element, e) {
        if (e.cellLineNumberChanged) {
            this.setLineNumbers(element.lineNumbers);
        }
    }
    _recomputeOptions() {
        this._value = this._computeEditorOptions();
        this._onDidChange.fire();
    }
    _computeEditorOptions() {
        const value = this.base.value; // base IEditorOptions
        // TODO @Yoyokrazy find a different way to get the editor overrides, this is not the right way
        const cellEditorOverridesRaw = this.notebookOptions.getDisplayOptions().editorOptionsCustomizations;
        const indentSize = cellEditorOverridesRaw?.['editor.indentSize'];
        if (indentSize !== undefined) {
            this.indentSize = indentSize;
        }
        const insertSpaces = cellEditorOverridesRaw?.['editor.insertSpaces'];
        if (insertSpaces !== undefined) {
            this.insertSpaces = insertSpaces;
        }
        const tabSize = cellEditorOverridesRaw?.['editor.tabSize'];
        if (tabSize !== undefined) {
            this.tabSize = tabSize;
        }
        let cellRenderLineNumber = value.lineNumbers;
        switch (this._lineNumbers) {
            case 'inherit':
                // inherit from the notebook setting
                if (this.configurationService.getValue('notebook.lineNumbers') === 'on') {
                    if (value.lineNumbers === 'off') {
                        cellRenderLineNumber = 'on';
                    } // otherwise just use the editor setting
                }
                else {
                    cellRenderLineNumber = 'off';
                }
                break;
            case 'on':
                // should turn on, ignore the editor line numbers off options
                if (value.lineNumbers === 'off') {
                    cellRenderLineNumber = 'on';
                } // otherwise just use the editor setting
                break;
            case 'off':
                cellRenderLineNumber = 'off';
                break;
        }
        const overrides = {};
        if (value.lineNumbers !== cellRenderLineNumber) {
            overrides.lineNumbers = cellRenderLineNumber;
        }
        if (this.notebookOptions.getLayoutConfiguration().disableRulers) {
            overrides.rulers = [];
        }
        return {
            ...value,
            ...overrides,
        };
    }
    getUpdatedValue(internalMetadata, cellUri) {
        const options = this.getValue(internalMetadata, cellUri);
        delete options.hover; // This is toggled by a debug editor contribution
        return options;
    }
    getValue(internalMetadata, cellUri) {
        return {
            ...this._value,
            ...{
                padding: this.notebookOptions.computeEditorPadding(internalMetadata, cellUri)
            }
        };
    }
    getDefaultValue() {
        return {
            ...this._value,
            ...{
                padding: { top: 12, bottom: 12 }
            }
        };
    }
    setLineNumbers(lineNumbers) {
        this._lineNumbers = lineNumbers;
        this._recomputeOptions();
    }
}
exports.CellEditorOptions = CellEditorOptions;
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    id: 'notebook',
    order: 100,
    type: 'object',
    'properties': {
        'notebook.lineNumbers': {
            type: 'string',
            enum: ['off', 'on'],
            default: 'off',
            markdownDescription: (0, nls_js_1.localize)('notebook.lineNumbers', "Controls the display of line numbers in the cell editor.")
        }
    }
});
(0, actions_js_1.registerAction2)(class ToggleLineNumberAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'notebook.toggleLineNumbers',
            title: (0, nls_js_1.localize2)('notebook.toggleLineNumbers', 'Toggle Notebook Line Numbers'),
            precondition: notebookContextKeys_js_1.NOTEBOOK_EDITOR_FOCUSED,
            menu: [
                {
                    id: actions_js_1.MenuId.NotebookToolbar,
                    group: 'notebookLayout',
                    order: 2,
                    when: contextkey_js_1.ContextKeyExpr.equals('config.notebook.globalToolbar', true)
                }
            ],
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            f1: true,
            toggled: {
                condition: contextkey_js_1.ContextKeyExpr.notEquals('config.notebook.lineNumbers', 'off'),
                title: (0, nls_js_1.localize)('notebook.showLineNumbers', "Notebook Line Numbers"),
            }
        });
    }
    async run(accessor) {
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const renderLiNumbers = configurationService.getValue('notebook.lineNumbers') === 'on';
        if (renderLiNumbers) {
            configurationService.updateValue('notebook.lineNumbers', 'off');
        }
        else {
            configurationService.updateValue('notebook.lineNumbers', 'on');
        }
    }
});
(0, actions_js_1.registerAction2)(class ToggleActiveLineNumberAction extends coreActions_js_1.NotebookMultiCellAction {
    constructor() {
        super({
            id: 'notebook.cell.toggleLineNumbers',
            title: (0, nls_js_1.localize)('notebook.cell.toggleLineNumbers.title', "Show Cell Line Numbers"),
            precondition: contextkeys_js_1.ActiveEditorContext.isEqualTo(notebookCommon_js_1.NOTEBOOK_EDITOR_ID),
            menu: [{
                    id: actions_js_1.MenuId.NotebookCellTitle,
                    group: 'View',
                    order: 1
                }],
            toggled: contextkey_js_1.ContextKeyExpr.or(notebookContextKeys_js_1.NOTEBOOK_CELL_LINE_NUMBERS.isEqualTo('on'), contextkey_js_1.ContextKeyExpr.and(notebookContextKeys_js_1.NOTEBOOK_CELL_LINE_NUMBERS.isEqualTo('inherit'), contextkey_js_1.ContextKeyExpr.equals('config.notebook.lineNumbers', 'on')))
        });
    }
    async runWithContext(accessor, context) {
        if (context.ui) {
            this.updateCell(accessor.get(configuration_js_1.IConfigurationService), context.cell);
        }
        else {
            const configurationService = accessor.get(configuration_js_1.IConfigurationService);
            context.selectedCells.forEach(cell => {
                this.updateCell(configurationService, cell);
            });
        }
    }
    updateCell(configurationService, cell) {
        const renderLineNumbers = configurationService.getValue('notebook.lineNumbers') === 'on';
        const cellLineNumbers = cell.lineNumbers;
        // 'on', 'inherit' 	-> 'on'
        // 'on', 'off'		-> 'off'
        // 'on', 'on'		-> 'on'
        // 'off', 'inherit'	-> 'off'
        // 'off', 'off'		-> 'off'
        // 'off', 'on'		-> 'on'
        const currentLineNumberIsOn = cellLineNumbers === 'on' || (cellLineNumbers === 'inherit' && renderLineNumbers);
        if (currentLineNumberIsOn) {
            cell.lineNumbers = 'off';
        }
        else {
            cell.lineNumbers = 'on';
        }
    }
});
