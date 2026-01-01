"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessibilityStatus = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const nls_js_1 = require("../../../../nls.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const statusbar_js_1 = require("../../../services/statusbar/browser/statusbar.js");
class AccessibilityStatus extends lifecycle_js_1.Disposable {
    constructor(configurationService, notificationService, accessibilityService, statusbarService, openerService) {
        super();
        this.configurationService = configurationService;
        this.notificationService = notificationService;
        this.accessibilityService = accessibilityService;
        this.statusbarService = statusbarService;
        this.openerService = openerService;
        this.screenReaderNotification = null;
        this.promptedScreenReader = false;
        this.screenReaderModeElement = this._register(new lifecycle_js_1.MutableDisposable());
        this._register(commands_js_1.CommandsRegistry.registerCommand({ id: 'showEditorScreenReaderNotification', handler: () => this.showScreenReaderNotification() }));
        this.updateScreenReaderModeElement(this.accessibilityService.isScreenReaderOptimized());
        this.registerListeners();
    }
    registerListeners() {
        this._register(this.accessibilityService.onDidChangeScreenReaderOptimized(() => this.onScreenReaderModeChange()));
        this._register(this.configurationService.onDidChangeConfiguration(c => {
            if (c.affectsConfiguration('editor.accessibilitySupport')) {
                this.onScreenReaderModeChange();
            }
        }));
    }
    showScreenReaderNotification() {
        this.screenReaderNotification = this.notificationService.prompt(severity_js_1.default.Info, (0, nls_js_1.localize)('screenReaderDetectedExplanation.question', "Screen reader usage detected. Do you want to enable {0} to optimize the editor for screen reader usage?", 'editor.accessibilitySupport'), [{
                label: (0, nls_js_1.localize)('screenReaderDetectedExplanation.answerYes', "Yes"),
                run: () => {
                    this.configurationService.updateValue('editor.accessibilitySupport', 'on', configuration_js_1.ConfigurationTarget.USER);
                }
            }, {
                label: (0, nls_js_1.localize)('screenReaderDetectedExplanation.answerNo', "No"),
                run: () => {
                    this.configurationService.updateValue('editor.accessibilitySupport', 'off', configuration_js_1.ConfigurationTarget.USER);
                }
            },
            {
                label: (0, nls_js_1.localize)('screenReaderDetectedExplanation.answerLearnMore', "Learn More"),
                run: () => {
                    this.openerService.open('https://code.visualstudio.com/docs/editor/accessibility#_screen-readers');
                }
            }], {
            sticky: true,
            priority: notification_js_1.NotificationPriority.URGENT
        });
        event_js_1.Event.once(this.screenReaderNotification.onDidClose)(() => this.screenReaderNotification = null);
    }
    updateScreenReaderModeElement(visible) {
        if (visible) {
            if (!this.screenReaderModeElement.value) {
                const text = (0, nls_js_1.localize)('screenReaderDetected', "Screen Reader Optimized");
                this.screenReaderModeElement.value = this.statusbarService.addEntry({
                    name: (0, nls_js_1.localize)('status.editor.screenReaderMode', "Screen Reader Mode"),
                    text,
                    ariaLabel: text,
                    command: 'showEditorScreenReaderNotification',
                    kind: 'prominent',
                    showInAllWindows: true
                }, 'status.editor.screenReaderMode', statusbar_js_1.StatusbarAlignment.RIGHT, 100.6);
            }
        }
        else {
            this.screenReaderModeElement.clear();
        }
    }
    onScreenReaderModeChange() {
        // We only support text based editors
        const screenReaderDetected = this.accessibilityService.isScreenReaderOptimized();
        if (screenReaderDetected) {
            const screenReaderConfiguration = this.configurationService.getValue('editor.accessibilitySupport');
            if (screenReaderConfiguration === 'auto') {
                if (!this.promptedScreenReader) {
                    this.promptedScreenReader = true;
                    setTimeout(() => this.showScreenReaderNotification(), 100);
                }
            }
        }
        if (this.screenReaderNotification) {
            this.screenReaderNotification.close();
        }
        this.updateScreenReaderModeElement(this.accessibilityService.isScreenReaderOptimized());
    }
}
exports.AccessibilityStatus = AccessibilityStatus;
AccessibilityStatus.ID = 'workbench.contrib.accessibilityStatus';
