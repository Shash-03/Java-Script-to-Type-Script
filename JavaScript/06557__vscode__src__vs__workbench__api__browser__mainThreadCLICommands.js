"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const network_js_1 = require("../../../base/common/network.js");
const platform_js_1 = require("../../../base/common/platform.js");
const types_js_1 = require("../../../base/common/types.js");
const uri_js_1 = require("../../../base/common/uri.js");
const nls_js_1 = require("../../../nls.js");
const commands_js_1 = require("../../../platform/commands/common/commands.js");
const extensionManagement_js_1 = require("../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagementCLI_js_1 = require("../../../platform/extensionManagement/common/extensionManagementCLI.js");
const extensionManagementUtil_js_1 = require("../../../platform/extensionManagement/common/extensionManagementUtil.js");
const instantiation_js_1 = require("../../../platform/instantiation/common/instantiation.js");
const serviceCollection_js_1 = require("../../../platform/instantiation/common/serviceCollection.js");
const log_js_1 = require("../../../platform/log/common/log.js");
const opener_js_1 = require("../../../platform/opener/common/opener.js");
const extensionManagement_js_2 = require("../../services/extensionManagement/common/extensionManagement.js");
// this class contains the commands that the CLI server is reying on
commands_js_1.CommandsRegistry.registerCommand('_remoteCLI.openExternal', function (accessor, uri) {
    const openerService = accessor.get(opener_js_1.IOpenerService);
    return openerService.open((0, types_js_1.isString)(uri) ? uri : uri_js_1.URI.revive(uri), { openExternal: true, allowTunneling: true });
});
commands_js_1.CommandsRegistry.registerCommand('_remoteCLI.windowOpen', function (accessor, toOpen, options) {
    const commandService = accessor.get(commands_js_1.ICommandService);
    if (!toOpen.length) {
        return commandService.executeCommand('_files.newWindow', options);
    }
    return commandService.executeCommand('_files.windowOpen', toOpen, options);
});
commands_js_1.CommandsRegistry.registerCommand('_remoteCLI.getSystemStatus', function (accessor) {
    const commandService = accessor.get(commands_js_1.ICommandService);
    return commandService.executeCommand('_issues.getSystemStatus');
});
commands_js_1.CommandsRegistry.registerCommand('_remoteCLI.manageExtensions', async function (accessor, args) {
    const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
    const extensionManagementServerService = accessor.get(extensionManagement_js_2.IExtensionManagementServerService);
    const remoteExtensionManagementService = extensionManagementServerService.remoteExtensionManagementServer?.extensionManagementService;
    if (!remoteExtensionManagementService) {
        return;
    }
    const lines = [];
    const logger = new class extends log_js_1.AbstractMessageLogger {
        log(level, message) {
            lines.push(message);
        }
    }();
    const childInstantiationService = instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([extensionManagement_js_1.IExtensionManagementService, remoteExtensionManagementService]));
    try {
        const cliService = childInstantiationService.createInstance(RemoteExtensionManagementCLI, logger);
        if (args.list) {
            await cliService.listExtensions(!!args.list.showVersions, args.list.category, undefined);
        }
        else {
            const revive = (inputs) => inputs.map(input => (0, types_js_1.isString)(input) ? input : uri_js_1.URI.revive(input));
            if (Array.isArray(args.install) && args.install.length) {
                try {
                    await cliService.installExtensions(revive(args.install), [], { isMachineScoped: true }, !!args.force);
                }
                catch (e) {
                    lines.push(e.message);
                }
            }
            if (Array.isArray(args.uninstall) && args.uninstall.length) {
                try {
                    await cliService.uninstallExtensions(revive(args.uninstall), !!args.force, undefined);
                }
                catch (e) {
                    lines.push(e.message);
                }
            }
        }
        return lines.join('\n');
    }
    finally {
        childInstantiationService.dispose();
    }
});
class RemoteExtensionManagementCLI extends extensionManagementCLI_js_1.ExtensionManagementCLI {
    constructor(logger, extensionManagementService, extensionGalleryService, labelService, envService, _extensionManifestPropertiesService) {
        super(logger, extensionManagementService, extensionGalleryService);
        this._extensionManifestPropertiesService = _extensionManifestPropertiesService;
        const remoteAuthority = envService.remoteAuthority;
        this._location = remoteAuthority ? labelService.getHostLabel(network_js_1.Schemas.vscodeRemote, remoteAuthority) : undefined;
    }
    get location() {
        return this._location;
    }
    validateExtensionKind(manifest) {
        if (!this._extensionManifestPropertiesService.canExecuteOnWorkspace(manifest)
            // Web extensions installed on remote can be run in web worker extension host
            && !(platform_js_1.isWeb && this._extensionManifestPropertiesService.canExecuteOnWeb(manifest))) {
            this.logger.info((0, nls_js_1.localize)('cannot be installed', "Cannot install the '{0}' extension because it is declared to not run in this setup.", (0, extensionManagementUtil_js_1.getExtensionId)(manifest.publisher, manifest.name)));
            return false;
        }
        return true;
    }
}
