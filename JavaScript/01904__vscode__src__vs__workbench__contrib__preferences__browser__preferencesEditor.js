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
exports.PreferencesEditor = void 0;
require("./media/preferencesEditor.css");
const DOM = __importStar(require("../../../../base/browser/dom.js"));
const nls_js_1 = require("../../../../nls.js");
const event_js_1 = require("../../../../base/common/event.js");
const defaultStyles_js_1 = require("../../../../platform/theme/browser/defaultStyles.js");
const editorPane_js_1 = require("../../../browser/parts/editor/editorPane.js");
const preferences_js_1 = require("../common/preferences.js");
const settingsEditorColorRegistry_js_1 = require("../common/settingsEditorColorRegistry.js");
const preferencesWidgets_js_1 = require("./preferencesWidgets.js");
const actionbar_js_1 = require("../../../../base/browser/ui/actionbar/actionbar.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const preferencesEditorRegistry_js_1 = require("./preferencesEditorRegistry.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
class PreferenceTabAction extends actions_js_1.Action {
    constructor(descriptor, actionCallback) {
        super(descriptor.id, descriptor.title, '', true, actionCallback);
        this.descriptor = descriptor;
    }
}
class PreferencesEditor extends editorPane_js_1.EditorPane {
    constructor(group, telemetryService, themeService, storageService, instantiationService, contextKeyService) {
        super(PreferencesEditor.ID, group, telemetryService, themeService, storageService);
        this.instantiationService = instantiationService;
        this.editorPanesRegistry = platform_js_1.Registry.as(preferencesEditorRegistry_js_1.Extensions.PreferencesEditorPane);
        this.preferencesTabActions = [];
        this.preferencesEditorPane = this._register(new lifecycle_js_1.MutableDisposable());
        this.searchFocusContextKey = preferences_js_1.CONTEXT_PREFERENCES_SEARCH_FOCUS.bindTo(contextKeyService);
        this.element = DOM.$('.preferences-editor');
        const headerContainer = DOM.append(this.element, DOM.$('.preferences-editor-header'));
        const searchContainer = DOM.append(headerContainer, DOM.$('.search-container'));
        this.searchWidget = this._register(this.instantiationService.createInstance(preferencesWidgets_js_1.SearchWidget, searchContainer, {
            focusKey: this.searchFocusContextKey,
            inputBoxStyles: (0, defaultStyles_js_1.getInputBoxStyle)({
                inputBorder: settingsEditorColorRegistry_js_1.settingsTextInputBorder
            })
        }));
        this._register(event_js_1.Event.debounce(this.searchWidget.onDidChange, () => undefined, 300)(() => {
            this.preferencesEditorPane.value?.search(this.searchWidget.getValue());
        }));
        const preferencesTabsContainer = DOM.append(headerContainer, DOM.$('.preferences-tabs-container'));
        this.preferencesTabActionBar = this._register(new actionbar_js_1.ActionBar(preferencesTabsContainer, {
            orientation: actionbar_js_1.ActionsOrientation.HORIZONTAL,
            focusOnlyEnabledItems: true,
            ariaLabel: (0, nls_js_1.localize)('preferencesTabSwitcherBarAriaLabel', "Preferences Tab Switcher"),
            ariaRole: 'tablist',
        }));
        this.onDidChangePreferencesEditorPane(this.editorPanesRegistry.getPreferencesEditorPanes(), []);
        this._register(this.editorPanesRegistry.onDidRegisterPreferencesEditorPanes(descriptors => this.onDidChangePreferencesEditorPane(descriptors, [])));
        this._register(this.editorPanesRegistry.onDidDeregisterPreferencesEditorPanes(descriptors => this.onDidChangePreferencesEditorPane([], descriptors)));
        this.bodyElement = DOM.append(this.element, DOM.$('.preferences-editor-body'));
    }
    createEditor(parent) {
        DOM.append(parent, this.element);
    }
    layout(dimension) {
        this.dimension = dimension;
        this.searchWidget.layout(dimension);
        this.searchWidget.inputBox.inputElement.style.paddingRight = `12px`;
        this.preferencesEditorPane.value?.layout(new DOM.Dimension(this.bodyElement.clientWidth, dimension.height - 87 /* header height */));
    }
    async setInput(input, options, context, token) {
        await super.setInput(input, options, context, token);
        if (this.preferencesTabActions.length) {
            this.onDidSelectPreferencesEditorPane(this.preferencesTabActions[0].id);
        }
    }
    onDidChangePreferencesEditorPane(toAdd, toRemove) {
        for (const desc of toRemove) {
            const index = this.preferencesTabActions.findIndex(action => action.id === desc.id);
            if (index !== -1) {
                this.preferencesTabActionBar.pull(index);
                this.preferencesTabActions[index].dispose();
                this.preferencesTabActions.splice(index, 1);
            }
        }
        if (toAdd.length > 0) {
            const all = this.editorPanesRegistry.getPreferencesEditorPanes();
            for (const desc of toAdd) {
                const index = all.findIndex(action => action.id === desc.id);
                if (index !== -1) {
                    const action = new PreferenceTabAction(desc, () => this.onDidSelectPreferencesEditorPane(desc.id));
                    this.preferencesTabActions.splice(index, 0, action);
                    this.preferencesTabActionBar.push(action, { index });
                }
            }
        }
    }
    onDidSelectPreferencesEditorPane(id) {
        let selectedAction;
        for (const action of this.preferencesTabActions) {
            if (action.id === id) {
                action.checked = true;
                selectedAction = action;
            }
            else {
                action.checked = false;
            }
        }
        if (selectedAction) {
            this.searchWidget.inputBox.setPlaceHolder((0, nls_js_1.localize)('FullTextSearchPlaceholder', "Search {0}", selectedAction.descriptor.title));
            this.searchWidget.inputBox.setAriaLabel((0, nls_js_1.localize)('FullTextSearchPlaceholder', "Search {0}", selectedAction.descriptor.title));
        }
        this.renderBody(selectedAction?.descriptor);
        if (this.dimension) {
            this.layout(this.dimension);
        }
    }
    renderBody(descriptor) {
        this.preferencesEditorPane.value = undefined;
        DOM.clearNode(this.bodyElement);
        if (descriptor) {
            const editorPane = this.instantiationService.createInstance(descriptor.ctorDescriptor.ctor);
            this.preferencesEditorPane.value = editorPane;
            this.bodyElement.appendChild(editorPane.getDomNode());
        }
    }
    dispose() {
        super.dispose();
        this.preferencesTabActions.forEach(action => action.dispose());
    }
}
exports.PreferencesEditor = PreferencesEditor;
PreferencesEditor.ID = 'workbench.editor.preferences';
