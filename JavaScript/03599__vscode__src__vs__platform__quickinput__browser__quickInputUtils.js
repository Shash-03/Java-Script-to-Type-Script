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
exports.quickInputButtonToAction = quickInputButtonToAction;
exports.quickInputButtonsToActionArrays = quickInputButtonsToActionArrays;
exports.renderQuickInputDescription = renderQuickInputDescription;
const dom = __importStar(require("../../../base/browser/dom.js"));
const domStylesheetsJs = __importStar(require("../../../base/browser/domStylesheets.js"));
const cssJs = __importStar(require("../../../base/browser/cssValue.js"));
const event_js_1 = require("../../../base/browser/event.js");
const event_js_2 = require("../../../base/common/event.js");
const keyboardEvent_js_1 = require("../../../base/browser/keyboardEvent.js");
const touch_js_1 = require("../../../base/browser/touch.js");
const iconLabels_js_1 = require("../../../base/browser/ui/iconLabel/iconLabels.js");
const idGenerator_js_1 = require("../../../base/common/idGenerator.js");
const keyCodes_js_1 = require("../../../base/common/keyCodes.js");
const linkedText_js_1 = require("../../../base/common/linkedText.js");
require("./media/quickInput.css");
const nls_js_1 = require("../../../nls.js");
const iconPathToClass = {};
const iconClassGenerator = new idGenerator_js_1.IdGenerator('quick-input-button-icon-');
function getIconClass(iconPath) {
    if (!iconPath) {
        return undefined;
    }
    let iconClass;
    const key = iconPath.dark.toString();
    if (iconPathToClass[key]) {
        iconClass = iconPathToClass[key];
    }
    else {
        iconClass = iconClassGenerator.nextId();
        domStylesheetsJs.createCSSRule(`.${iconClass}, .hc-light .${iconClass}`, `background-image: ${cssJs.asCSSUrl(iconPath.light || iconPath.dark)}`);
        domStylesheetsJs.createCSSRule(`.vs-dark .${iconClass}, .hc-black .${iconClass}`, `background-image: ${cssJs.asCSSUrl(iconPath.dark)}`);
        iconPathToClass[key] = iconClass;
    }
    return iconClass;
}
class QuickInputToggleButtonAction {
    constructor(id, label, tooltip, className, enabled, _checked, _run) {
        this.id = id;
        this.label = label;
        this.tooltip = tooltip;
        this.enabled = enabled;
        this._checked = _checked;
        this._run = _run;
        this.class = className;
    }
    get checked() {
        return this._checked;
    }
    set checked(value) {
        this._checked = value;
        // Toggles behave like buttons. When clicked, they run... the only difference is that their checked state also changes.
        this._run();
    }
    run() {
        this._checked = !this._checked;
        return this._run();
    }
}
function quickInputButtonToAction(button, id, run) {
    let cssClasses = button.iconClass || getIconClass(button.iconPath);
    if (button.alwaysVisible) {
        cssClasses = cssClasses ? `${cssClasses} always-visible` : 'always-visible';
    }
    const handler = () => {
        if (button.toggle) {
            button.toggle.checked = !button.toggle.checked;
        }
        return run();
    };
    const action = button.toggle
        ? new QuickInputToggleButtonAction(id, button.tooltip || '', '', cssClasses, true, button.toggle.checked, handler)
        : {
            id,
            label: '',
            tooltip: button.tooltip || '',
            class: cssClasses,
            enabled: true,
            run: handler,
        };
    return action;
}
function quickInputButtonsToActionArrays(buttons, idPrefix, onTrigger) {
    const primary = [];
    const secondary = [];
    buttons.forEach((button, index) => {
        const action = quickInputButtonToAction(button, `${idPrefix}-${index}`, async () => onTrigger(button));
        if (button.label) {
            action.label = button.label;
        }
        if (button.secondary) {
            secondary.push(action);
        }
        else {
            primary.push(action);
        }
    });
    return { primary, secondary };
}
function renderQuickInputDescription(description, container, actionHandler) {
    dom.reset(container);
    const parsed = (0, linkedText_js_1.parseLinkedText)(description);
    let tabIndex = 0;
    for (const node of parsed.nodes) {
        if (typeof node === 'string') {
            container.append(...(0, iconLabels_js_1.renderLabelWithIcons)(node));
        }
        else {
            let title = node.title;
            if (!title && node.href.startsWith('command:')) {
                title = (0, nls_js_1.localize)('executeCommand', "Click to execute command '{0}'", node.href.substring('command:'.length));
            }
            else if (!title) {
                title = node.href;
            }
            const anchor = dom.$('a', { href: node.href, title, tabIndex: tabIndex++ }, node.label);
            anchor.style.textDecoration = 'underline';
            const handleOpen = (e) => {
                if (dom.isEventLike(e)) {
                    dom.EventHelper.stop(e, true);
                }
                actionHandler.callback(node.href);
            };
            const onClick = actionHandler.disposables.add(new event_js_1.DomEmitter(anchor, dom.EventType.CLICK)).event;
            const onKeydown = actionHandler.disposables.add(new event_js_1.DomEmitter(anchor, dom.EventType.KEY_DOWN)).event;
            const onSpaceOrEnter = event_js_2.Event.chain(onKeydown, $ => $.filter(e => {
                const event = new keyboardEvent_js_1.StandardKeyboardEvent(e);
                return event.equals(keyCodes_js_1.KeyCode.Space) || event.equals(keyCodes_js_1.KeyCode.Enter);
            }));
            actionHandler.disposables.add(touch_js_1.Gesture.addTarget(anchor));
            const onTap = actionHandler.disposables.add(new event_js_1.DomEmitter(anchor, touch_js_1.EventType.Tap)).event;
            event_js_2.Event.any(onClick, onTap, onSpaceOrEnter)(handleOpen, null, actionHandler.disposables);
            container.appendChild(anchor);
        }
    }
}
