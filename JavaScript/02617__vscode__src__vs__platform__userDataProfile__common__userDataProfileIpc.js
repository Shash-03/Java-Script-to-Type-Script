"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserDataProfilesService = exports.RemoteUserDataProfilesServiceChannel = void 0;
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const userDataProfile_js_1 = require("./userDataProfile.js");
const uriIpc_js_1 = require("../../../base/common/uriIpc.js");
class RemoteUserDataProfilesServiceChannel {
    constructor(service, getUriTransformer) {
        this.service = service;
        this.getUriTransformer = getUriTransformer;
    }
    listen(context, event) {
        const uriTransformer = this.getUriTransformer(context);
        switch (event) {
            case 'onDidChangeProfiles': return event_js_1.Event.map(this.service.onDidChangeProfiles, e => {
                return {
                    all: e.all.map(p => (0, uriIpc_js_1.transformOutgoingURIs)({ ...p }, uriTransformer)),
                    added: e.added.map(p => (0, uriIpc_js_1.transformOutgoingURIs)({ ...p }, uriTransformer)),
                    removed: e.removed.map(p => (0, uriIpc_js_1.transformOutgoingURIs)({ ...p }, uriTransformer)),
                    updated: e.updated.map(p => (0, uriIpc_js_1.transformOutgoingURIs)({ ...p }, uriTransformer))
                };
            });
        }
        throw new Error(`Invalid listen ${event}`);
    }
    async call(context, command, args) {
        const uriTransformer = this.getUriTransformer(context);
        switch (command) {
            case 'createProfile': {
                const profile = await this.service.createProfile(args[0], args[1], args[2]);
                return (0, uriIpc_js_1.transformOutgoingURIs)({ ...profile }, uriTransformer);
            }
            case 'updateProfile': {
                let profile = (0, userDataProfile_js_1.reviveProfile)((0, uriIpc_js_1.transformIncomingURIs)(args[0], uriTransformer), this.service.profilesHome.scheme);
                profile = await this.service.updateProfile(profile, args[1]);
                return (0, uriIpc_js_1.transformOutgoingURIs)({ ...profile }, uriTransformer);
            }
            case 'removeProfile': {
                const profile = (0, userDataProfile_js_1.reviveProfile)((0, uriIpc_js_1.transformIncomingURIs)(args[0], uriTransformer), this.service.profilesHome.scheme);
                return this.service.removeProfile(profile);
            }
        }
        throw new Error(`Invalid call ${command}`);
    }
}
exports.RemoteUserDataProfilesServiceChannel = RemoteUserDataProfilesServiceChannel;
class UserDataProfilesService extends lifecycle_js_1.Disposable {
    get defaultProfile() { return this.profiles[0]; }
    get profiles() { return this._profiles; }
    constructor(profiles, profilesHome, channel) {
        super();
        this.profilesHome = profilesHome;
        this.channel = channel;
        this._profiles = [];
        this._onDidChangeProfiles = this._register(new event_js_1.Emitter());
        this.onDidChangeProfiles = this._onDidChangeProfiles.event;
        this._profiles = profiles.map(profile => (0, userDataProfile_js_1.reviveProfile)(profile, this.profilesHome.scheme));
        this._register(this.channel.listen('onDidChangeProfiles')(e => {
            const added = e.added.map(profile => (0, userDataProfile_js_1.reviveProfile)(profile, this.profilesHome.scheme));
            const removed = e.removed.map(profile => (0, userDataProfile_js_1.reviveProfile)(profile, this.profilesHome.scheme));
            const updated = e.updated.map(profile => (0, userDataProfile_js_1.reviveProfile)(profile, this.profilesHome.scheme));
            this._profiles = e.all.map(profile => (0, userDataProfile_js_1.reviveProfile)(profile, this.profilesHome.scheme));
            this._onDidChangeProfiles.fire({ added, removed, updated, all: this.profiles });
        }));
        this.onDidResetWorkspaces = this.channel.listen('onDidResetWorkspaces');
    }
    async createNamedProfile(name, options, workspaceIdentifier) {
        const result = await this.channel.call('createNamedProfile', [name, options, workspaceIdentifier]);
        return (0, userDataProfile_js_1.reviveProfile)(result, this.profilesHome.scheme);
    }
    async createProfile(id, name, options, workspaceIdentifier) {
        const result = await this.channel.call('createProfile', [id, name, options, workspaceIdentifier]);
        return (0, userDataProfile_js_1.reviveProfile)(result, this.profilesHome.scheme);
    }
    async createTransientProfile(workspaceIdentifier) {
        const result = await this.channel.call('createTransientProfile', [workspaceIdentifier]);
        return (0, userDataProfile_js_1.reviveProfile)(result, this.profilesHome.scheme);
    }
    async setProfileForWorkspace(workspaceIdentifier, profile) {
        await this.channel.call('setProfileForWorkspace', [workspaceIdentifier, profile]);
    }
    removeProfile(profile) {
        return this.channel.call('removeProfile', [profile]);
    }
    async updateProfile(profile, updateOptions) {
        const result = await this.channel.call('updateProfile', [profile, updateOptions]);
        return (0, userDataProfile_js_1.reviveProfile)(result, this.profilesHome.scheme);
    }
    resetWorkspaces() {
        return this.channel.call('resetWorkspaces');
    }
    cleanUp() {
        return this.channel.call('cleanUp');
    }
    cleanUpTransientProfiles() {
        return this.channel.call('cleanUpTransientProfiles');
    }
}
exports.UserDataProfilesService = UserDataProfilesService;
