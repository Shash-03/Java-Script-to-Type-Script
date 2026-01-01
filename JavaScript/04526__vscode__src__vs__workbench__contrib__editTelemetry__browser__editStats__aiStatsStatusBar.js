"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiStatsStatusBar = void 0;
const dom_js_1 = require("../../../../../base/browser/dom.js");
const actionbar_js_1 = require("../../../../../base/browser/ui/actionbar/actionbar.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const hotReloadHelpers_js_1 = require("../../../../../base/common/hotReloadHelpers.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../nls.js");
const hover_js_1 = require("../../../../../platform/hover/browser/hover.js");
const statusbar_js_1 = require("../../../../services/statusbar/browser/statusbar.js");
const settingIds_js_1 = require("../settingIds.js");
require("./media.css");
class AiStatsStatusBar extends lifecycle_js_1.Disposable {
    constructor(_aiStatsFeature, _statusbarService, _commandService, _telemetryService) {
        super();
        this._aiStatsFeature = _aiStatsFeature;
        this._statusbarService = _statusbarService;
        this._commandService = _commandService;
        this._telemetryService = _telemetryService;
        this._register((0, observable_js_1.autorun)((reader) => {
            const statusBarItem = this._createStatusBar().keepUpdated(reader.store);
            const store = this._register(new lifecycle_js_1.DisposableStore());
            reader.store.add(this._statusbarService.addEntry({
                name: (0, nls_js_1.localize)('inlineSuggestions', "Inline Suggestions"),
                ariaLabel: (0, nls_js_1.localize)('inlineSuggestionsStatusBar', "Inline suggestions status bar"),
                text: '',
                tooltip: {
                    element: async (_token) => {
                        this._sendHoverTelemetry();
                        store.clear();
                        const elem = this._createStatusBarHover();
                        return elem.keepUpdated(store).element;
                    },
                    markdownNotSupportedFallback: undefined,
                },
                content: statusBarItem.element,
            }, 'aiStatsStatusBar', statusbar_js_1.StatusbarAlignment.RIGHT, 100));
        }));
    }
    _sendHoverTelemetry() {
        this._telemetryService.publicLog2('aiStatsStatusBar.hover', {
            aiRate: this._aiStatsFeature.aiRate.get(),
        });
    }
    _createStatusBar() {
        return dom_js_1.n.div({
            style: {
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: '3px',
                marginRight: '3px',
            }
        }, [
            dom_js_1.n.div({
                class: 'ai-stats-status-bar',
                style: {
                    display: 'flex',
                    flexDirection: 'column',
                    width: 50,
                    height: 6,
                    borderRadius: 6,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                }
            }, [
                dom_js_1.n.div({
                    style: {
                        flex: 1,
                        display: 'flex',
                        overflow: 'hidden',
                        borderRadius: 6,
                        border: '1px solid transparent',
                    }
                }, [
                    dom_js_1.n.div({
                        style: {
                            width: this._aiStatsFeature.aiRate.map(v => `${v * 100}%`),
                            backgroundColor: 'currentColor',
                        }
                    })
                ])
            ])
        ]);
    }
    _createStatusBarHover() {
        const aiRatePercent = this._aiStatsFeature.aiRate.map(r => `${Math.round(r * 100)}%`);
        return dom_js_1.n.div({
            class: 'ai-stats-status-bar',
        }, [
            dom_js_1.n.div({
                class: 'header',
                style: {
                    minWidth: '200px',
                }
            }, [
                dom_js_1.n.div({ style: { flex: 1 } }, [(0, nls_js_1.localize)('aiStatsStatusBarHeader', "AI Usage Statistics")]),
                dom_js_1.n.div({ style: { marginLeft: 'auto' } }, actionBar([
                    {
                        action: {
                            id: 'aiStats.statusBar.settings',
                            label: '',
                            enabled: true,
                            run: () => openSettingsCommand({ ids: [settingIds_js_1.AI_STATS_SETTING_ID] }).run(this._commandService),
                            class: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.gear),
                            tooltip: (0, nls_js_1.localize)('aiStats.statusBar.configure', "Configure")
                        },
                        options: { icon: true, label: false, hoverDelegate: hover_js_1.nativeHoverDelegate }
                    }
                ]))
            ]),
            dom_js_1.n.div({ style: { display: 'flex' } }, [
                dom_js_1.n.div({ style: { flex: 1, paddingRight: '4px' } }, [
                    (0, nls_js_1.localize)('text1', "AI vs Typing Average: {0}", aiRatePercent.get()),
                ]),
                /*
                TODO: Write article that explains the ratio and link to it.

                n.div({ style: { marginLeft: 'auto' } }, actionBar([
                    {
                        action: {
                            id: 'aiStatsStatusBar.openSettings',
                            label: '',
                            enabled: true,
                            run: () => { },
                            class: ThemeIcon.asClassName(Codicon.info),
                            tooltip: ''
                        },
                        options: { icon: true, label: true, }
                    }
                ]))*/
            ]),
            dom_js_1.n.div({ style: { flex: 1, paddingRight: '4px' } }, [
                (0, nls_js_1.localize)('text2', "Accepted inline suggestions today: {0}", this._aiStatsFeature.acceptedInlineSuggestionsToday.get()),
            ]),
        ]);
    }
}
exports.AiStatsStatusBar = AiStatsStatusBar;
_a = AiStatsStatusBar;
AiStatsStatusBar.hot = (0, hotReloadHelpers_js_1.createHotClass)(_a);
function actionBar(actions, options) {
    return (0, observable_js_1.derived)((_reader) => dom_js_1.n.div({
        class: [],
        style: {},
        ref: elem => {
            const actionBar = _reader.store.add(new actionbar_js_1.ActionBar(elem, options));
            for (const { action, options } of actions) {
                actionBar.push(action, options);
            }
        }
    }));
}
class CommandWithArgs {
    constructor(commandId, args = []) {
        this.commandId = commandId;
        this.args = args;
    }
    run(commandService) {
        commandService.executeCommand(this.commandId, ...this.args);
    }
}
function openSettingsCommand(options = {}) {
    return new CommandWithArgs('workbench.action.openSettings', [{
            query: options.ids ? options.ids.map(id => `@id:${id}`).join(' ') : undefined,
        }]);
}
