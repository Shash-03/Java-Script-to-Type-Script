"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToggleCellToolbarPositionAction = void 0;
const nls_js_1 = require("../../../../../../nls.js");
const actions_js_1 = require("../../../../../../platform/actions/common/actions.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const coreActions_js_1 = require("../../controller/coreActions.js");
const notebookCommon_js_1 = require("../../../common/notebookCommon.js");
const TOGGLE_CELL_TOOLBAR_POSITION = 'notebook.toggleCellToolbarPosition';
class ToggleCellToolbarPositionAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: TOGGLE_CELL_TOOLBAR_POSITION,
            title: (0, nls_js_1.localize2)('notebook.toggleCellToolbarPosition', 'Toggle Cell Toolbar Position'),
            menu: [{
                    id: actions_js_1.MenuId.NotebookCellTitle,
                    group: 'View',
                    order: 1
                }],
            category: coreActions_js_1.NOTEBOOK_ACTIONS_CATEGORY,
            f1: false
        });
    }
    async run(accessor, context) {
        const editor = context && context.ui ? context.notebookEditor : undefined;
        if (editor && editor.hasModel()) {
            // from toolbar
            const viewType = editor.textModel.viewType;
            const configurationService = accessor.get(configuration_js_1.IConfigurationService);
            const toolbarPosition = configurationService.getValue(notebookCommon_js_1.NotebookSetting.cellToolbarLocation);
            const newConfig = this.togglePosition(viewType, toolbarPosition);
            await configurationService.updateValue(notebookCommon_js_1.NotebookSetting.cellToolbarLocation, newConfig);
        }
    }
    togglePosition(viewType, toolbarPosition) {
        if (typeof toolbarPosition === 'string') {
            // legacy
            if (['left', 'right', 'hidden'].indexOf(toolbarPosition) >= 0) {
                // valid position
                const newViewValue = toolbarPosition === 'right' ? 'left' : 'right';
                const config = {
                    default: toolbarPosition
                };
                config[viewType] = newViewValue;
                return config;
            }
            else {
                // invalid position
                const config = {
                    default: 'right',
                };
                config[viewType] = 'left';
                return config;
            }
        }
        else {
            const oldValue = toolbarPosition[viewType] ?? toolbarPosition['default'] ?? 'right';
            const newViewValue = oldValue === 'right' ? 'left' : 'right';
            const newConfig = {
                ...toolbarPosition
            };
            newConfig[viewType] = newViewValue;
            return newConfig;
        }
    }
}
exports.ToggleCellToolbarPositionAction = ToggleCellToolbarPositionAction;
(0, actions_js_1.registerAction2)(ToggleCellToolbarPositionAction);
