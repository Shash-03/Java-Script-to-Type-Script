"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalWslRecommendationContribution = void 0;
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const path_js_1 = require("../../../../../base/common/path.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const nls_js_1 = require("../../../../../nls.js");
const notification_js_1 = require("../../../../../platform/notification/common/notification.js");
const contributions_js_1 = require("../../../../common/contributions.js");
const extensionsActions_js_1 = require("../../../extensions/browser/extensionsActions.js");
class TerminalWslRecommendationContribution extends lifecycle_js_1.Disposable {
    constructor(extensionManagementService, instantiationService, notificationService, productService, terminalService) {
        super();
        if (!platform_js_1.isWindows) {
            return;
        }
        const exeBasedExtensionTips = productService.exeBasedExtensionTips;
        if (!exeBasedExtensionTips || !exeBasedExtensionTips.wsl) {
            return;
        }
        let listener = terminalService.onDidCreateInstance(async (instance) => {
            async function isExtensionInstalled(id) {
                const extensions = await extensionManagementService.getInstalled();
                return extensions.some(e => e.identifier.id === id);
            }
            if (!instance.shellLaunchConfig.executable || (0, path_js_1.basename)(instance.shellLaunchConfig.executable).toLowerCase() !== 'wsl.exe') {
                return;
            }
            listener?.dispose();
            listener = undefined;
            const extId = Object.keys(exeBasedExtensionTips.wsl.recommendations).find(extId => exeBasedExtensionTips.wsl.recommendations[extId].important);
            if (!extId || await isExtensionInstalled(extId)) {
                return;
            }
            notificationService.prompt(notification_js_1.Severity.Info, (0, nls_js_1.localize)('useWslExtension.title', "The '{0}' extension is recommended for opening a terminal in WSL.", exeBasedExtensionTips.wsl.friendlyName), [
                {
                    label: (0, nls_js_1.localize)('install', 'Install'),
                    run: () => {
                        instantiationService.createInstance(extensionsActions_js_1.InstallRecommendedExtensionAction, extId).run();
                    }
                }
            ], {
                priority: notification_js_1.NotificationPriority.OPTIONAL,
                neverShowAgain: { id: 'terminalConfigHelper/launchRecommendationsIgnore', scope: notification_js_1.NeverShowAgainScope.APPLICATION },
                onCancel: () => { }
            });
        });
    }
}
exports.TerminalWslRecommendationContribution = TerminalWslRecommendationContribution;
TerminalWslRecommendationContribution.ID = 'terminalWslRecommendation';
(0, contributions_js_1.registerWorkbenchContribution2)(TerminalWslRecommendationContribution.ID, TerminalWslRecommendationContribution, contributions_js_1.WorkbenchPhase.Eventually);
