"use strict";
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
exports.IActionWidgetService = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const dom = __importStar(require("../../../base/browser/dom.js"));
const actionbar_js_1 = require("../../../base/browser/ui/actionbar/actionbar.js");
const keyCodes_js_1 = require("../../../base/common/keyCodes.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
require("./actionWidget.css");
const nls_js_1 = require("../../../nls.js");
const actionList_js_1 = require("./actionList.js");
const actions_js_1 = require("../../actions/common/actions.js");
const contextkey_js_1 = require("../../contextkey/common/contextkey.js");
const extensions_js_1 = require("../../instantiation/common/extensions.js");
const instantiation_js_1 = require("../../instantiation/common/instantiation.js");
const keybindingsRegistry_js_1 = require("../../keybinding/common/keybindingsRegistry.js");
const colorRegistry_js_1 = require("../../theme/common/colorRegistry.js");
(0, colorRegistry_js_1.registerColor)('actionBar.toggledBackground', colorRegistry_js_1.inputActiveOptionBackground, (0, nls_js_1.localize)('actionBar.toggledBackground', 'Background color for toggled action items in action bar.'));
const ActionWidgetContextKeys = {
    Visible: new contextkey_js_1.RawContextKey('codeActionMenuVisible', false, (0, nls_js_1.localize)('codeActionMenuVisible', "Whether the action widget list is visible"))
};
exports.IActionWidgetService = (0, instantiation_js_1.createDecorator)('actionWidgetService');
class ActionWidgetService extends lifecycle_js_1.Disposable {
    get isVisible() {
        return ActionWidgetContextKeys.Visible.getValue(this._contextKeyService) || false;
    }
    constructor(_contextViewService, _contextKeyService, _instantiationService) {
        super();
        this._contextViewService = _contextViewService;
        this._contextKeyService = _contextKeyService;
        this._instantiationService = _instantiationService;
        this._list = this._register(new lifecycle_js_1.MutableDisposable());
    }
    show(user, supportsPreview, items, delegate, anchor, container, actionBarActions, accessibilityProvider) {
        const visibleContext = ActionWidgetContextKeys.Visible.bindTo(this._contextKeyService);
        const list = this._instantiationService.createInstance(actionList_js_1.ActionList, user, supportsPreview, items, delegate, accessibilityProvider);
        this._contextViewService.showContextView({
            getAnchor: () => anchor,
            render: (container) => {
                visibleContext.set(true);
                return this._renderWidget(container, list, actionBarActions ?? []);
            },
            onHide: (didCancel) => {
                visibleContext.reset();
                this._onWidgetClosed(didCancel);
            },
        }, container, false);
    }
    acceptSelected(preview) {
        this._list.value?.acceptSelected(preview);
    }
    focusPrevious() {
        this._list?.value?.focusPrevious();
    }
    focusNext() {
        this._list?.value?.focusNext();
    }
    hide(didCancel) {
        this._list.value?.hide(didCancel);
        this._list.clear();
    }
    clear() {
        this._list.clear();
    }
    _renderWidget(element, list, actionBarActions) {
        const widget = document.createElement('div');
        widget.classList.add('action-widget');
        element.appendChild(widget);
        this._list.value = list;
        if (this._list.value) {
            widget.appendChild(this._list.value.domNode);
        }
        else {
            throw new Error('List has no value');
        }
        const renderDisposables = new lifecycle_js_1.DisposableStore();
        // Invisible div to block mouse interaction in the rest of the UI
        const menuBlock = document.createElement('div');
        const block = element.appendChild(menuBlock);
        block.classList.add('context-view-block');
        renderDisposables.add(dom.addDisposableListener(block, dom.EventType.MOUSE_DOWN, e => e.stopPropagation()));
        // Invisible div to block mouse interaction with the menu
        const pointerBlockDiv = document.createElement('div');
        const pointerBlock = element.appendChild(pointerBlockDiv);
        pointerBlock.classList.add('context-view-pointerBlock');
        // Removes block on click INSIDE widget or ANY mouse movement
        renderDisposables.add(dom.addDisposableListener(pointerBlock, dom.EventType.POINTER_MOVE, () => pointerBlock.remove()));
        renderDisposables.add(dom.addDisposableListener(pointerBlock, dom.EventType.MOUSE_DOWN, () => pointerBlock.remove()));
        // Action bar
        let actionBarWidth = 0;
        if (actionBarActions.length) {
            const actionBar = this._createActionBar('.action-widget-action-bar', actionBarActions);
            if (actionBar) {
                widget.appendChild(actionBar.getContainer().parentElement);
                renderDisposables.add(actionBar);
                actionBarWidth = actionBar.getContainer().offsetWidth;
            }
        }
        const width = this._list.value?.layout(actionBarWidth);
        widget.style.width = `${width}px`;
        const focusTracker = renderDisposables.add(dom.trackFocus(element));
        renderDisposables.add(focusTracker.onDidBlur(() => this.hide(true)));
        return renderDisposables;
    }
    _createActionBar(className, actions) {
        if (!actions.length) {
            return undefined;
        }
        const container = dom.$(className);
        const actionBar = new actionbar_js_1.ActionBar(container);
        actionBar.push(actions, { icon: false, label: true });
        return actionBar;
    }
    _onWidgetClosed(didCancel) {
        this._list.value?.hide(didCancel);
    }
}
(0, extensions_js_1.registerSingleton)(exports.IActionWidgetService, ActionWidgetService, extensions_js_1.InstantiationType.Delayed);
const weight = keybindingsRegistry_js_1.KeybindingWeight.EditorContrib + 1000;
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'hideCodeActionWidget',
            title: (0, nls_js_1.localize2)('hideCodeActionWidget.title', "Hide action widget"),
            precondition: ActionWidgetContextKeys.Visible,
            keybinding: {
                weight,
                primary: keyCodes_js_1.KeyCode.Escape,
                secondary: [keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Escape]
            },
        });
    }
    run(accessor) {
        accessor.get(exports.IActionWidgetService).hide(true);
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'selectPrevCodeAction',
            title: (0, nls_js_1.localize2)('selectPrevCodeAction.title', "Select previous action"),
            precondition: ActionWidgetContextKeys.Visible,
            keybinding: {
                weight,
                primary: keyCodes_js_1.KeyCode.UpArrow,
                secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow],
                mac: { primary: keyCodes_js_1.KeyCode.UpArrow, secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow, keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyP] },
            }
        });
    }
    run(accessor) {
        const widgetService = accessor.get(exports.IActionWidgetService);
        if (widgetService instanceof ActionWidgetService) {
            widgetService.focusPrevious();
        }
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'selectNextCodeAction',
            title: (0, nls_js_1.localize2)('selectNextCodeAction.title', "Select next action"),
            precondition: ActionWidgetContextKeys.Visible,
            keybinding: {
                weight,
                primary: keyCodes_js_1.KeyCode.DownArrow,
                secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow],
                mac: { primary: keyCodes_js_1.KeyCode.DownArrow, secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow, keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyN] }
            }
        });
    }
    run(accessor) {
        const widgetService = accessor.get(exports.IActionWidgetService);
        if (widgetService instanceof ActionWidgetService) {
            widgetService.focusNext();
        }
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: actionList_js_1.acceptSelectedActionCommand,
            title: (0, nls_js_1.localize2)('acceptSelected.title', "Accept selected action"),
            precondition: ActionWidgetContextKeys.Visible,
            keybinding: {
                weight,
                primary: keyCodes_js_1.KeyCode.Enter,
                secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Period],
            }
        });
    }
    run(accessor) {
        const widgetService = accessor.get(exports.IActionWidgetService);
        if (widgetService instanceof ActionWidgetService) {
            widgetService.acceptSelected();
        }
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: actionList_js_1.previewSelectedActionCommand,
            title: (0, nls_js_1.localize2)('previewSelected.title', "Preview selected action"),
            precondition: ActionWidgetContextKeys.Visible,
            keybinding: {
                weight,
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Enter,
            }
        });
    }
    run(accessor) {
        const widgetService = accessor.get(exports.IActionWidgetService);
        if (widgetService instanceof ActionWidgetService) {
            widgetService.acceptSelected(true);
        }
    }
});
