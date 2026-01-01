"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalIconPicker = void 0;
const dom_js_1 = require("../../../../base/browser/dom.js");
const hoverWidget_js_1 = require("../../../../base/browser/ui/hover/hoverWidget.js");
const codiconsLibrary_js_1 = require("../../../../base/common/codiconsLibrary.js");
const lazy_js_1 = require("../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const defaultStyles_js_1 = require("../../../../platform/theme/browser/defaultStyles.js");
const iconRegistry_js_1 = require("../../../../platform/theme/common/iconRegistry.js");
const iconSelectBox_js_1 = require("../../../services/userDataProfile/browser/iconSelectBox.js");
const icons = new lazy_js_1.Lazy(() => {
    const iconDefinitions = (0, iconRegistry_js_1.getIconRegistry)().getIcons();
    const includedChars = new Set();
    const dedupedIcons = iconDefinitions.filter(e => {
        if (e.id === codiconsLibrary_js_1.codiconsLibrary.blank.id) {
            return false;
        }
        if (themables_js_1.ThemeIcon.isThemeIcon(e.defaults)) {
            return false;
        }
        if (includedChars.has(e.defaults.fontCharacter)) {
            return false;
        }
        includedChars.add(e.defaults.fontCharacter);
        return true;
    });
    return dedupedIcons;
});
class TerminalIconPicker extends lifecycle_js_1.Disposable {
    constructor(instantiationService, _hoverService, _layoutService) {
        super();
        this._hoverService = _hoverService;
        this._layoutService = _layoutService;
        this._iconSelectBox = instantiationService.createInstance(iconSelectBox_js_1.WorkbenchIconSelectBox, {
            icons: icons.value,
            inputBoxStyles: defaultStyles_js_1.defaultInputBoxStyles
        });
    }
    async pickIcons() {
        const dimension = new dom_js_1.Dimension(486, 260);
        return new Promise(resolve => {
            this._register(this._iconSelectBox.onDidSelect(e => {
                resolve(e);
                this._iconSelectBox.dispose();
            }));
            this._iconSelectBox.clearInput();
            const body = (0, dom_js_1.getActiveDocument)().body;
            const bodyRect = body.getBoundingClientRect();
            const hoverWidget = this._hoverService.showInstantHover({
                content: this._iconSelectBox.domNode,
                target: {
                    targetElements: [body],
                    x: bodyRect.left + (bodyRect.width - dimension.width) / 2,
                    y: bodyRect.top + this._layoutService.activeContainerOffset.top
                },
                position: {
                    hoverPosition: hoverWidget_js_1.HoverPosition.BELOW,
                },
                persistence: {
                    sticky: true,
                },
            }, true);
            if (hoverWidget) {
                this._register(hoverWidget);
            }
            this._iconSelectBox.layout(dimension);
            this._iconSelectBox.focus();
        });
    }
}
exports.TerminalIconPicker = TerminalIconPicker;
