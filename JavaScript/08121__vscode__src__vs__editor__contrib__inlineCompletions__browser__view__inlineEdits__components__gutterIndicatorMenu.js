"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.GutterIndicatorMenuContent = void 0;
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const actionbar_js_1 = require("../../../../../../../base/browser/ui/actionbar/actionbar.js");
const iconLabels_js_1 = require("../../../../../../../base/browser/ui/iconLabel/iconLabels.js");
const keybindingLabel_js_1 = require("../../../../../../../base/browser/ui/keybindingLabel/keybindingLabel.js");
const codicons_js_1 = require("../../../../../../../base/common/codicons.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const platform_js_1 = require("../../../../../../../base/common/platform.js");
const themables_js_1 = require("../../../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../../../nls.js");
const hover_js_1 = require("../../../../../../../platform/hover/browser/hover.js");
const defaultStyles_js_1 = require("../../../../../../../platform/theme/browser/defaultStyles.js");
const colorRegistry_js_1 = require("../../../../../../../platform/theme/common/colorRegistry.js");
const editorOptions_js_1 = require("../../../../../../common/config/editorOptions.js");
const commandIds_js_1 = require("../../../controller/commandIds.js");
class GutterIndicatorMenuContent {
    constructor(_editorObs, _data, _close, _contextKeyService, _keybindingService, _commandService) {
        this._editorObs = _editorObs;
        this._data = _data;
        this._close = _close;
        this._contextKeyService = _contextKeyService;
        this._keybindingService = _keybindingService;
        this._commandService = _commandService;
        this._inlineEditsShowCollapsed = this._editorObs.getOption(editorOptions_js_1.EditorOption.inlineSuggest).map(s => s.edits.showCollapsed);
    }
    toDisposableLiveElement() {
        return this._createHoverContent().toDisposableLiveElement();
    }
    _createHoverContent() {
        const activeElement = (0, observable_js_1.observableValue)('active', undefined);
        const createOptionArgs = (options) => {
            return {
                title: options.title,
                icon: options.icon,
                keybinding: typeof options.commandId === 'string' ? this._getKeybinding(options.commandArgs ? undefined : options.commandId) : (0, observable_js_1.derived)(this, reader => typeof options.commandId === 'string' ? undefined : this._getKeybinding(options.commandArgs ? undefined : options.commandId.read(reader)).read(reader)),
                isActive: activeElement.map(v => v === options.id),
                onHoverChange: v => activeElement.set(v ? options.id : undefined, undefined),
                onAction: () => {
                    this._close(true);
                    return this._commandService.executeCommand(typeof options.commandId === 'string' ? options.commandId : options.commandId.get(), ...(options.commandArgs ?? []));
                },
            };
        };
        const title = header(this._data.displayName);
        const gotoAndAccept = option(createOptionArgs({
            id: 'gotoAndAccept',
            title: `${(0, nls_js_1.localize)('goto', "Go To")} / ${(0, nls_js_1.localize)('accept', "Accept")}`,
            icon: codicons_js_1.Codicon.check,
            commandId: commandIds_js_1.inlineSuggestCommitId,
        }));
        const reject = option(createOptionArgs({
            id: 'reject',
            title: (0, nls_js_1.localize)('reject', "Reject"),
            icon: codicons_js_1.Codicon.close,
            commandId: commandIds_js_1.hideInlineCompletionId
        }));
        const alternativeCommand = this._data.alternativeAction ? option(createOptionArgs({
            id: 'alternativeCommand',
            title: this._data.alternativeAction.command.title,
            icon: this._data.alternativeAction.icon,
            commandId: commandIds_js_1.inlineSuggestCommitAlternativeActionId,
        })) : undefined;
        const extensionCommands = this._data.extensionCommands.map((c, idx) => option(createOptionArgs({
            id: c.command.id + '_' + idx,
            title: c.command.title,
            icon: c.icon ?? codicons_js_1.Codicon.symbolEvent,
            commandId: c.command.id,
            commandArgs: c.command.arguments
        })));
        const showModelEnabled = false;
        const modelOptions = showModelEnabled ? this._data.modelInfo?.models.map((m) => option({
            title: m.name,
            icon: m.id === this._data.modelInfo?.currentModelId ? codicons_js_1.Codicon.check : codicons_js_1.Codicon.circle,
            keybinding: (0, observable_js_1.constObservable)(undefined),
            isActive: activeElement.map(v => v === 'model_' + m.id),
            onHoverChange: v => activeElement.set(v ? 'model_' + m.id : undefined, undefined),
            onAction: () => {
                this._close(true);
                this._data.setModelId?.(m.id);
            },
        })) ?? [] : [];
        const toggleCollapsedMode = this._inlineEditsShowCollapsed.map(showCollapsed => showCollapsed ?
            option(createOptionArgs({
                id: 'showExpanded',
                title: (0, nls_js_1.localize)('showExpanded', "Show Expanded"),
                icon: codicons_js_1.Codicon.expandAll,
                commandId: commandIds_js_1.toggleShowCollapsedId
            }))
            : option(createOptionArgs({
                id: 'showCollapsed',
                title: (0, nls_js_1.localize)('showCollapsed', "Show Collapsed"),
                icon: codicons_js_1.Codicon.collapseAll,
                commandId: commandIds_js_1.toggleShowCollapsedId
            })));
        const snooze = option(createOptionArgs({
            id: 'snooze',
            title: (0, nls_js_1.localize)('snooze', "Snooze"),
            icon: codicons_js_1.Codicon.bellSlash,
            commandId: 'editor.action.inlineSuggest.snooze'
        }));
        const settings = option(createOptionArgs({
            id: 'settings',
            title: (0, nls_js_1.localize)('settings', "Settings"),
            icon: codicons_js_1.Codicon.gear,
            commandId: 'workbench.action.openSettings',
            commandArgs: ['@tag:nextEditSuggestions']
        }));
        const actions = this._data.action ? [this._data.action] : [];
        const actionBarFooter = actions.length > 0 ? actionBar(actions.map(action => ({
            id: action.id,
            label: action.title + '...',
            enabled: true,
            run: () => this._commandService.executeCommand(action.id, ...(action.arguments ?? [])),
            class: undefined,
            tooltip: action.tooltip ?? action.title
        })), { hoverDelegate: hover_js_1.nativeHoverDelegate /* unable to show hover inside another hover */ }) : undefined;
        return hoverContent([
            title,
            gotoAndAccept,
            alternativeCommand,
            reject,
            toggleCollapsedMode,
            modelOptions.length ? separator() : undefined,
            ...modelOptions,
            extensionCommands.length ? separator() : undefined,
            snooze,
            settings,
            ...extensionCommands,
            actionBarFooter ? separator() : undefined,
            actionBarFooter
        ]);
    }
    _getKeybinding(commandId) {
        if (!commandId) {
            return (0, observable_js_1.constObservable)(undefined);
        }
        return (0, observable_js_1.observableFromEvent)(this._contextKeyService.onDidChangeContext, () => this._keybindingService.lookupKeybinding(commandId)); // TODO: use contextkeyservice to use different renderings
    }
}
exports.GutterIndicatorMenuContent = GutterIndicatorMenuContent;
function hoverContent(content) {
    return dom_js_1.n.div({
        class: 'content',
        style: {
            margin: 4,
            minWidth: 180,
        }
    }, content);
}
function header(title) {
    return dom_js_1.n.div({
        class: 'header',
        style: {
            color: (0, colorRegistry_js_1.asCssVariable)(colorRegistry_js_1.descriptionForeground),
            fontSize: '13px',
            fontWeight: '600',
            padding: '0 4px',
            lineHeight: 28,
        }
    }, [title]);
}
function option(props) {
    return (0, observable_js_1.derived)({ name: 'inlineEdits.option' }, (_reader) => dom_js_1.n.div({
        class: ['monaco-menu-option', props.isActive?.map(v => v && 'active')],
        onmouseenter: () => props.onHoverChange?.(true),
        onmouseleave: () => props.onHoverChange?.(false),
        onclick: props.onAction,
        onkeydown: e => {
            if (e.key === 'Enter') {
                props.onAction?.();
            }
        },
        tabIndex: 0,
        style: {
            borderRadius: 3, // same as hover widget border radius
        }
    }, [
        dom_js_1.n.elem('span', {
            style: {
                fontSize: 16,
                display: 'flex',
            }
        }, [themables_js_1.ThemeIcon.isThemeIcon(props.icon) ? (0, iconLabels_js_1.renderIcon)(props.icon) : props.icon.map(icon => (0, iconLabels_js_1.renderIcon)(icon))]),
        dom_js_1.n.elem('span', {}, [props.title]),
        dom_js_1.n.div({
            style: { marginLeft: 'auto' },
            ref: elem => {
                const keybindingLabel = _reader.store.add(new keybindingLabel_js_1.KeybindingLabel(elem, platform_js_1.OS, {
                    disableTitle: true,
                    ...defaultStyles_js_1.defaultKeybindingLabelStyles,
                    keybindingLabelShadow: undefined,
                    keybindingLabelForeground: (0, colorRegistry_js_1.asCssVariable)(colorRegistry_js_1.descriptionForeground),
                    keybindingLabelBackground: 'transparent',
                    keybindingLabelBorder: 'transparent',
                    keybindingLabelBottomBorder: undefined,
                }));
                _reader.store.add((0, observable_js_1.autorun)(reader => {
                    keybindingLabel.set(props.keybinding.read(reader));
                }));
            }
        })
    ]));
}
// TODO: make this observable
function actionBar(actions, options) {
    return (0, observable_js_1.derived)({ name: 'inlineEdits.actionBar' }, (_reader) => dom_js_1.n.div({
        class: ['action-widget-action-bar'],
        style: {
            padding: '3px 24px',
        }
    }, [
        dom_js_1.n.div({
            ref: elem => {
                const actionBar = _reader.store.add(new actionbar_js_1.ActionBar(elem, options));
                actionBar.push(actions, { icon: false, label: true });
            }
        })
    ]));
}
function separator() {
    return dom_js_1.n.div({
        id: 'inline-edit-gutter-indicator-menu-separator',
        class: 'menu-separator',
        style: {
            color: (0, colorRegistry_js_1.asCssVariable)(colorRegistry_js_1.editorActionListForeground),
            padding: '2px 0',
        }
    }, dom_js_1.n.div({
        style: {
            borderBottom: `1px solid ${(0, colorRegistry_js_1.asCssVariable)(colorRegistry_js_1.editorHoverBorder)}`,
        }
    }));
}
