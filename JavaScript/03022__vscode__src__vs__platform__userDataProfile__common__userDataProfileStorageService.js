"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.RemoteUserDataProfileStorageService = exports.AbstractUserDataProfileStorageService = exports.IUserDataProfileStorageService = void 0;
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const storage_js_1 = require("../../../base/parts/storage/common/storage.js");
const instantiation_js_1 = require("../../instantiation/common/instantiation.js");
const storage_js_2 = require("../../storage/common/storage.js");
const event_js_1 = require("../../../base/common/event.js");
const storageIpc_js_1 = require("../../storage/common/storageIpc.js");
const userDataProfile_js_1 = require("./userDataProfile.js");
exports.IUserDataProfileStorageService = (0, instantiation_js_1.createDecorator)('IUserDataProfileStorageService');
class AbstractUserDataProfileStorageService extends lifecycle_js_1.Disposable {
    constructor(persistStorages, storageService) {
        super();
        this.storageService = storageService;
        if (persistStorages) {
            this.storageServicesMap = this._register(new lifecycle_js_1.DisposableMap());
        }
    }
    async readStorageData(profile) {
        return this.withProfileScopedStorageService(profile, async (storageService) => this.getItems(storageService));
    }
    async updateStorageData(profile, data, target) {
        return this.withProfileScopedStorageService(profile, async (storageService) => this.writeItems(storageService, data, target));
    }
    async withProfileScopedStorageService(profile, fn) {
        if (this.storageService.hasScope(profile)) {
            return fn(this.storageService);
        }
        let storageService = this.storageServicesMap?.get(profile.id);
        if (!storageService) {
            storageService = new StorageService(this.createStorageDatabase(profile));
            this.storageServicesMap?.set(profile.id, storageService);
            try {
                await storageService.initialize();
            }
            catch (error) {
                if (this.storageServicesMap?.has(profile.id)) {
                    this.storageServicesMap.deleteAndDispose(profile.id);
                }
                else {
                    storageService.dispose();
                }
                throw error;
            }
        }
        try {
            const result = await fn(storageService);
            await storageService.flush();
            return result;
        }
        finally {
            if (!this.storageServicesMap?.has(profile.id)) {
                storageService.dispose();
            }
        }
    }
    getItems(storageService) {
        const result = new Map();
        const populate = (target) => {
            for (const key of storageService.keys(storage_js_2.StorageScope.PROFILE, target)) {
                result.set(key, { value: storageService.get(key, storage_js_2.StorageScope.PROFILE), target });
            }
        };
        populate(storage_js_2.StorageTarget.USER);
        populate(storage_js_2.StorageTarget.MACHINE);
        return result;
    }
    writeItems(storageService, items, target) {
        storageService.storeAll(Array.from(items.entries()).map(([key, value]) => ({ key, value, scope: storage_js_2.StorageScope.PROFILE, target })), true);
    }
}
exports.AbstractUserDataProfileStorageService = AbstractUserDataProfileStorageService;
class RemoteUserDataProfileStorageService extends AbstractUserDataProfileStorageService {
    constructor(persistStorages, remoteService, userDataProfilesService, storageService, logService) {
        super(persistStorages, storageService);
        this.remoteService = remoteService;
        const channel = remoteService.getChannel('profileStorageListener');
        const disposable = this._register(new lifecycle_js_1.MutableDisposable());
        this._onDidChange = this._register(new event_js_1.Emitter({
            // Start listening to profile storage changes only when someone is listening
            onWillAddFirstListener: () => {
                disposable.value = channel.listen('onDidChange')(e => {
                    logService.trace('profile storage changes', e);
                    this._onDidChange.fire({
                        targetChanges: e.targetChanges.map(profile => (0, userDataProfile_js_1.reviveProfile)(profile, userDataProfilesService.profilesHome.scheme)),
                        valueChanges: e.valueChanges.map(e => ({ ...e, profile: (0, userDataProfile_js_1.reviveProfile)(e.profile, userDataProfilesService.profilesHome.scheme) }))
                    });
                });
            },
            // Stop listening to profile storage changes when no one is listening
            onDidRemoveLastListener: () => disposable.value = undefined
        }));
        this.onDidChange = this._onDidChange.event;
    }
    async createStorageDatabase(profile) {
        const storageChannel = this.remoteService.getChannel('storage');
        return (0, storage_js_2.isProfileUsingDefaultStorage)(profile) ? new storageIpc_js_1.ApplicationStorageDatabaseClient(storageChannel) : new storageIpc_js_1.ProfileStorageDatabaseClient(storageChannel, profile);
    }
}
exports.RemoteUserDataProfileStorageService = RemoteUserDataProfileStorageService;
class StorageService extends storage_js_2.AbstractStorageService {
    constructor(profileStorageDatabase) {
        super({ flushInterval: 100 });
        this.profileStorageDatabase = profileStorageDatabase;
    }
    async doInitialize() {
        const profileStorageDatabase = await this.profileStorageDatabase;
        const profileStorage = new storage_js_1.Storage(profileStorageDatabase);
        this._register(profileStorage.onDidChangeStorage(e => {
            this.emitDidChangeValue(storage_js_2.StorageScope.PROFILE, e);
        }));
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            profileStorage.close();
            profileStorage.dispose();
            if ((0, lifecycle_js_1.isDisposable)(profileStorageDatabase)) {
                profileStorageDatabase.dispose();
            }
        }));
        this.profileStorage = profileStorage;
        return this.profileStorage.init();
    }
    getStorage(scope) {
        return scope === storage_js_2.StorageScope.PROFILE ? this.profileStorage : undefined;
    }
    getLogDetails() { return undefined; }
    async switchToProfile() { }
    async switchToWorkspace() { }
    hasScope() { return false; }
}
