"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserDataInitializationService = exports.IUserDataInitializationService = void 0;
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const contributions_js_1 = require("../../../common/contributions.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const lifecycle_js_1 = require("../../lifecycle/common/lifecycle.js");
const platform_js_2 = require("../../../../base/common/platform.js");
const performance_js_1 = require("../../../../base/common/performance.js");
exports.IUserDataInitializationService = (0, instantiation_js_1.createDecorator)('IUserDataInitializationService');
class UserDataInitializationService {
    constructor(initializers = []) {
        this.initializers = initializers;
    }
    async whenInitializationFinished() {
        if (await this.requiresInitialization()) {
            await Promise.all(this.initializers.map(initializer => initializer.whenInitializationFinished()));
        }
    }
    async requiresInitialization() {
        return (await Promise.all(this.initializers.map(initializer => initializer.requiresInitialization()))).some(result => result);
    }
    async initializeRequiredResources() {
        if (await this.requiresInitialization()) {
            await Promise.all(this.initializers.map(initializer => initializer.initializeRequiredResources()));
        }
    }
    async initializeOtherResources(instantiationService) {
        if (await this.requiresInitialization()) {
            await Promise.all(this.initializers.map(initializer => initializer.initializeOtherResources(instantiationService)));
        }
    }
    async initializeInstalledExtensions(instantiationService) {
        if (await this.requiresInitialization()) {
            await Promise.all(this.initializers.map(initializer => initializer.initializeInstalledExtensions(instantiationService)));
        }
    }
}
exports.UserDataInitializationService = UserDataInitializationService;
class InitializeOtherResourcesContribution {
    constructor(userDataInitializeService, instantiationService, extensionService) {
        extensionService.whenInstalledExtensionsRegistered().then(() => this.initializeOtherResource(userDataInitializeService, instantiationService));
    }
    async initializeOtherResource(userDataInitializeService, instantiationService) {
        if (await userDataInitializeService.requiresInitialization()) {
            (0, performance_js_1.mark)('code/willInitOtherUserData');
            await userDataInitializeService.initializeOtherResources(instantiationService);
            (0, performance_js_1.mark)('code/didInitOtherUserData');
        }
    }
}
if (platform_js_2.isWeb) {
    const workbenchRegistry = platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench);
    workbenchRegistry.registerWorkbenchContribution(InitializeOtherResourcesContribution, lifecycle_js_1.LifecyclePhase.Restored);
}
