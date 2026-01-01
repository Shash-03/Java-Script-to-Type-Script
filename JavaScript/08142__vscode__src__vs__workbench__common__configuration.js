"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicWindowConfiguration = exports.CONFIG_NEW_WINDOW_PROFILE = exports.DynamicWorkbenchSecurityConfiguration = exports.ConfigurationMigrationWorkbenchContribution = exports.Extensions = exports.windowConfigurationNodeBase = exports.problemsConfigurationNodeBase = exports.securityConfigurationNodeBase = exports.workbenchConfigurationNodeBase = exports.applicationConfigurationNodeBase = void 0;
const nls_js_1 = require("../../nls.js");
const configurationRegistry_js_1 = require("../../platform/configuration/common/configurationRegistry.js");
const platform_js_1 = require("../../platform/registry/common/platform.js");
const workspace_js_1 = require("../../platform/workspace/common/workspace.js");
const configuration_js_1 = require("../../platform/configuration/common/configuration.js");
const lifecycle_js_1 = require("../../base/common/lifecycle.js");
const event_js_1 = require("../../base/common/event.js");
const platform_js_2 = require("../../base/common/platform.js");
const objects_js_1 = require("../../base/common/objects.js");
const async_js_1 = require("../../base/common/async.js");
exports.applicationConfigurationNodeBase = Object.freeze({
    'id': 'application',
    'order': 100,
    'title': (0, nls_js_1.localize)('applicationConfigurationTitle', "Application"),
    'type': 'object'
});
exports.workbenchConfigurationNodeBase = Object.freeze({
    'id': 'workbench',
    'order': 7,
    'title': (0, nls_js_1.localize)('workbenchConfigurationTitle', "Workbench"),
    'type': 'object',
});
exports.securityConfigurationNodeBase = Object.freeze({
    'id': 'security',
    'scope': configurationRegistry_js_1.ConfigurationScope.APPLICATION,
    'title': (0, nls_js_1.localize)('securityConfigurationTitle', "Security"),
    'type': 'object',
    'order': 7
});
exports.problemsConfigurationNodeBase = Object.freeze({
    'id': 'problems',
    'title': (0, nls_js_1.localize)('problemsConfigurationTitle', "Problems"),
    'type': 'object',
    'order': 101
});
exports.windowConfigurationNodeBase = Object.freeze({
    'id': 'window',
    'order': 8,
    'title': (0, nls_js_1.localize)('windowConfigurationTitle', "Window"),
    'type': 'object',
});
exports.Extensions = {
    ConfigurationMigration: 'base.contributions.configuration.migration'
};
class ConfigurationMigrationRegistry {
    constructor() {
        this.migrations = [];
        this._onDidRegisterConfigurationMigrations = new event_js_1.Emitter();
        this.onDidRegisterConfigurationMigration = this._onDidRegisterConfigurationMigrations.event;
    }
    registerConfigurationMigrations(configurationMigrations) {
        this.migrations.push(...configurationMigrations);
    }
}
const configurationMigrationRegistry = new ConfigurationMigrationRegistry();
platform_js_1.Registry.add(exports.Extensions.ConfigurationMigration, configurationMigrationRegistry);
class ConfigurationMigrationWorkbenchContribution extends lifecycle_js_1.Disposable {
    constructor(configurationService, workspaceService) {
        super();
        this.configurationService = configurationService;
        this.workspaceService = workspaceService;
        this._register(this.workspaceService.onDidChangeWorkspaceFolders(async (e) => {
            for (const folder of e.added) {
                await this.migrateConfigurationsForFolder(folder, configurationMigrationRegistry.migrations);
            }
        }));
        this.migrateConfigurations(configurationMigrationRegistry.migrations);
        this._register(configurationMigrationRegistry.onDidRegisterConfigurationMigration(migration => this.migrateConfigurations(migration)));
    }
    async migrateConfigurations(migrations) {
        await this.migrateConfigurationsForFolder(undefined, migrations);
        for (const folder of this.workspaceService.getWorkspace().folders) {
            await this.migrateConfigurationsForFolder(folder, migrations);
        }
    }
    async migrateConfigurationsForFolder(folder, migrations) {
        await Promise.all([migrations.map(migration => this.migrateConfigurationsForFolderAndOverride(migration, folder?.uri))]);
    }
    async migrateConfigurationsForFolderAndOverride(migration, resource) {
        const inspectData = this.configurationService.inspect(migration.key, { resource });
        const targetPairs = this.workspaceService.getWorkbenchState() === workspace_js_1.WorkbenchState.WORKSPACE ? [
            ['user', configuration_js_1.ConfigurationTarget.USER],
            ['userLocal', configuration_js_1.ConfigurationTarget.USER_LOCAL],
            ['userRemote', configuration_js_1.ConfigurationTarget.USER_REMOTE],
            ['workspace', configuration_js_1.ConfigurationTarget.WORKSPACE],
            ['workspaceFolder', configuration_js_1.ConfigurationTarget.WORKSPACE_FOLDER],
        ] : [
            ['user', configuration_js_1.ConfigurationTarget.USER],
            ['userLocal', configuration_js_1.ConfigurationTarget.USER_LOCAL],
            ['userRemote', configuration_js_1.ConfigurationTarget.USER_REMOTE],
            ['workspace', configuration_js_1.ConfigurationTarget.WORKSPACE],
        ];
        for (const [dataKey, target] of targetPairs) {
            const inspectValue = inspectData[dataKey];
            if (!inspectValue) {
                continue;
            }
            const migrationValues = [];
            if (inspectValue.value !== undefined) {
                const keyValuePairs = await this.runMigration(migration, dataKey, inspectValue.value, resource, undefined);
                for (const keyValuePair of keyValuePairs ?? []) {
                    migrationValues.push([keyValuePair, []]);
                }
            }
            for (const { identifiers, value } of inspectValue.overrides ?? []) {
                if (value !== undefined) {
                    const keyValuePairs = await this.runMigration(migration, dataKey, value, resource, identifiers);
                    for (const keyValuePair of keyValuePairs ?? []) {
                        migrationValues.push([keyValuePair, identifiers]);
                    }
                }
            }
            if (migrationValues.length) {
                // apply migrations
                await Promise.allSettled(migrationValues.map(async ([[key, value], overrideIdentifiers]) => this.configurationService.updateValue(key, value.value, { resource, overrideIdentifiers }, target)));
            }
        }
    }
    async runMigration(migration, dataKey, value, resource, overrideIdentifiers) {
        const valueAccessor = (key) => {
            const inspectData = this.configurationService.inspect(key, { resource });
            const inspectValue = inspectData[dataKey];
            if (!inspectValue) {
                return undefined;
            }
            if (!overrideIdentifiers) {
                return inspectValue.value;
            }
            return inspectValue.overrides?.find(({ identifiers }) => (0, objects_js_1.equals)(identifiers, overrideIdentifiers))?.value;
        };
        const result = await migration.migrateFn(value, valueAccessor);
        return Array.isArray(result) ? result : [[migration.key, result]];
    }
}
exports.ConfigurationMigrationWorkbenchContribution = ConfigurationMigrationWorkbenchContribution;
ConfigurationMigrationWorkbenchContribution.ID = 'workbench.contrib.configurationMigration';
class DynamicWorkbenchSecurityConfiguration extends lifecycle_js_1.Disposable {
    constructor(remoteAgentService) {
        super();
        this.remoteAgentService = remoteAgentService;
        this._ready = new async_js_1.DeferredPromise();
        this.ready = this._ready.p;
        this.create();
    }
    async create() {
        try {
            await this.doCreate();
        }
        finally {
            this._ready.complete();
        }
    }
    async doCreate() {
        if (!platform_js_2.isWindows) {
            const remoteEnvironment = await this.remoteAgentService.getEnvironment();
            if (remoteEnvironment?.os !== platform_js_2.OperatingSystem.Windows) {
                return;
            }
        }
        // Windows: UNC allow list security configuration
        const registry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        registry.registerConfiguration({
            ...exports.securityConfigurationNodeBase,
            'properties': {
                'security.allowedUNCHosts': {
                    'type': 'array',
                    'items': {
                        'type': 'string',
                        'pattern': '^[^\\\\]+$',
                        'patternErrorMessage': (0, nls_js_1.localize)('security.allowedUNCHosts.patternErrorMessage', 'UNC host names must not contain backslashes.')
                    },
                    'default': [],
                    'markdownDescription': (0, nls_js_1.localize)('security.allowedUNCHosts', 'A set of UNC host names (without leading or trailing backslash, for example `192.168.0.1` or `my-server`) to allow without user confirmation. If a UNC host is being accessed that is not allowed via this setting or has not been acknowledged via user confirmation, an error will occur and the operation stopped. A restart is required when changing this setting. Find out more about this setting at https://aka.ms/vscode-windows-unc.'),
                    'scope': configurationRegistry_js_1.ConfigurationScope.APPLICATION_MACHINE
                },
                'security.restrictUNCAccess': {
                    'type': 'boolean',
                    'default': true,
                    'markdownDescription': (0, nls_js_1.localize)('security.restrictUNCAccess', 'If enabled, only allows access to UNC host names that are allowed by the `#security.allowedUNCHosts#` setting or after user confirmation. Find out more about this setting at https://aka.ms/vscode-windows-unc.'),
                    'scope': configurationRegistry_js_1.ConfigurationScope.APPLICATION_MACHINE
                }
            }
        });
    }
}
exports.DynamicWorkbenchSecurityConfiguration = DynamicWorkbenchSecurityConfiguration;
DynamicWorkbenchSecurityConfiguration.ID = 'workbench.contrib.dynamicWorkbenchSecurityConfiguration';
exports.CONFIG_NEW_WINDOW_PROFILE = 'window.newWindowProfile';
class DynamicWindowConfiguration extends lifecycle_js_1.Disposable {
    constructor(userDataProfilesService, configurationService) {
        super();
        this.userDataProfilesService = userDataProfilesService;
        this.configurationService = configurationService;
        this.registerNewWindowProfileConfiguration();
        this._register(this.userDataProfilesService.onDidChangeProfiles((e) => this.registerNewWindowProfileConfiguration()));
        this.setNewWindowProfile();
        this.checkAndResetNewWindowProfileConfig();
        this._register(configurationService.onDidChangeConfiguration(e => {
            if (e.source !== configuration_js_1.ConfigurationTarget.DEFAULT && e.affectsConfiguration(exports.CONFIG_NEW_WINDOW_PROFILE)) {
                this.setNewWindowProfile();
            }
        }));
        this._register(this.userDataProfilesService.onDidChangeProfiles(() => this.checkAndResetNewWindowProfileConfig()));
    }
    registerNewWindowProfileConfiguration() {
        const registry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        const configurationNode = {
            ...exports.windowConfigurationNodeBase,
            'properties': {
                [exports.CONFIG_NEW_WINDOW_PROFILE]: {
                    'type': ['string', 'null'],
                    'default': null,
                    'enum': [...this.userDataProfilesService.profiles.map(profile => profile.name), null],
                    'enumItemLabels': [...this.userDataProfilesService.profiles.map(() => ''), (0, nls_js_1.localize)('active window', "Active Window")],
                    'description': (0, nls_js_1.localize)('newWindowProfile', "Specifies the profile to use when opening a new window. If a profile name is provided, the new window will use that profile. If no profile name is provided, the new window will use the profile of the active window or the Default profile if no active window exists."),
                    'scope': configurationRegistry_js_1.ConfigurationScope.APPLICATION,
                }
            }
        };
        if (this.configurationNode) {
            registry.updateConfigurations({ add: [configurationNode], remove: [this.configurationNode] });
        }
        else {
            registry.registerConfiguration(configurationNode);
        }
        this.configurationNode = configurationNode;
    }
    setNewWindowProfile() {
        const newWindowProfileName = this.configurationService.getValue(exports.CONFIG_NEW_WINDOW_PROFILE);
        this.newWindowProfile = newWindowProfileName ? this.userDataProfilesService.profiles.find(profile => profile.name === newWindowProfileName) : undefined;
    }
    checkAndResetNewWindowProfileConfig() {
        const newWindowProfileName = this.configurationService.getValue(exports.CONFIG_NEW_WINDOW_PROFILE);
        if (!newWindowProfileName) {
            return;
        }
        const profile = this.newWindowProfile ? this.userDataProfilesService.profiles.find(profile => profile.id === this.newWindowProfile.id) : undefined;
        if (newWindowProfileName === profile?.name) {
            return;
        }
        this.configurationService.updateValue(exports.CONFIG_NEW_WINDOW_PROFILE, profile?.name);
    }
}
exports.DynamicWindowConfiguration = DynamicWindowConfiguration;
DynamicWindowConfiguration.ID = 'workbench.contrib.dynamicWindowConfiguration';
