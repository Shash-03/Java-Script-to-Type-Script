"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserUpdateService = void 0;
const event_js_1 = require("../../../../base/common/event.js");
const update_js_1 = require("../../../../platform/update/common/update.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
class BrowserUpdateService extends lifecycle_js_1.Disposable {
    get state() { return this._state; }
    set state(state) {
        this._state = state;
        this._onStateChange.fire(state);
    }
    constructor(environmentService, hostService) {
        super();
        this.environmentService = environmentService;
        this.hostService = hostService;
        this._onStateChange = this._register(new event_js_1.Emitter());
        this.onStateChange = this._onStateChange.event;
        this._state = update_js_1.State.Uninitialized;
        this.checkForUpdates(false);
    }
    async isLatestVersion() {
        const update = await this.doCheckForUpdates(false);
        if (update === undefined) {
            return undefined; // no update provider
        }
        return !!update;
    }
    async checkForUpdates(explicit) {
        await this.doCheckForUpdates(explicit);
    }
    async doCheckForUpdates(explicit) {
        if (this.environmentService.options && this.environmentService.options.updateProvider) {
            const updateProvider = this.environmentService.options.updateProvider;
            // State -> Checking for Updates
            this.state = update_js_1.State.CheckingForUpdates(explicit);
            const update = await updateProvider.checkForUpdate();
            if (update) {
                // State -> Downloaded
                this.state = update_js_1.State.Ready({ version: update.version, productVersion: update.version });
            }
            else {
                // State -> Idle
                this.state = update_js_1.State.Idle(update_js_1.UpdateType.Archive);
            }
            return update;
        }
        return undefined; // no update provider to ask
    }
    async downloadUpdate() {
        // no-op
    }
    async applyUpdate() {
        this.hostService.reload();
    }
    async quitAndInstall() {
        this.hostService.reload();
    }
    async _applySpecificUpdate(packagePath) {
        // noop
    }
}
exports.BrowserUpdateService = BrowserUpdateService;
(0, extensions_js_1.registerSingleton)(update_js_1.IUpdateService, BrowserUpdateService, extensions_js_1.InstantiationType.Eager);
