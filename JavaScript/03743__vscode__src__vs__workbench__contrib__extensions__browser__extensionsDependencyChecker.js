"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtensionDependencyChecker = void 0;
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const nls_js_1 = require("../../../../nls.js");
const extensionManagementUtil_js_1 = require("../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const actions_js_2 = require("../../../../base/common/actions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const async_js_1 = require("../../../../base/common/async.js");
class ExtensionDependencyChecker extends lifecycle_js_1.Disposable {
    constructor(extensionService, extensionsWorkbenchService, notificationService, hostService) {
        super();
        this.extensionService = extensionService;
        this.extensionsWorkbenchService = extensionsWorkbenchService;
        this.notificationService = notificationService;
        this.hostService = hostService;
        commands_js_1.CommandsRegistry.registerCommand('workbench.extensions.installMissingDependencies', () => this.installMissingDependencies());
        actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.CommandPalette, {
            command: {
                id: 'workbench.extensions.installMissingDependencies',
                category: (0, nls_js_1.localize)('extensions', "Extensions"),
                title: (0, nls_js_1.localize)('auto install missing deps', "Install Missing Dependencies")
            }
        });
    }
    async getUninstalledMissingDependencies() {
        const allMissingDependencies = await this.getAllMissingDependencies();
        const localExtensions = await this.extensionsWorkbenchService.queryLocal();
        return allMissingDependencies.filter(id => localExtensions.every(l => !(0, extensionManagementUtil_js_1.areSameExtensions)(l.identifier, { id })));
    }
    async getAllMissingDependencies() {
        await this.extensionService.whenInstalledExtensionsRegistered();
        const runningExtensionsIds = this.extensionService.extensions.reduce((result, r) => { result.add(r.identifier.value.toLowerCase()); return result; }, new Set());
        const missingDependencies = new Set();
        for (const extension of this.extensionService.extensions) {
            if (extension.extensionDependencies) {
                extension.extensionDependencies.forEach(dep => {
                    if (!runningExtensionsIds.has(dep.toLowerCase())) {
                        missingDependencies.add(dep);
                    }
                });
            }
        }
        return [...missingDependencies.values()];
    }
    async installMissingDependencies() {
        const missingDependencies = await this.getUninstalledMissingDependencies();
        if (missingDependencies.length) {
            const extensions = await this.extensionsWorkbenchService.getExtensions(missingDependencies.map(id => ({ id })), cancellation_js_1.CancellationToken.None);
            if (extensions.length) {
                await async_js_1.Promises.settled(extensions.map(extension => this.extensionsWorkbenchService.install(extension)));
                this.notificationService.notify({
                    severity: notification_js_1.Severity.Info,
                    message: (0, nls_js_1.localize)('finished installing missing deps', "Finished installing missing dependencies. Please reload the window now."),
                    actions: {
                        primary: [new actions_js_2.Action('realod', (0, nls_js_1.localize)('reload', "Reload Window"), '', true, () => this.hostService.reload())]
                    }
                });
            }
        }
        else {
            this.notificationService.info((0, nls_js_1.localize)('no missing deps', "There are no missing dependencies to install."));
        }
    }
}
exports.ExtensionDependencyChecker = ExtensionDependencyChecker;
