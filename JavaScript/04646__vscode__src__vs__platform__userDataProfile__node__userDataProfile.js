"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServerUserDataProfilesService = exports.UserDataProfilesService = exports.UserDataProfilesReadonlyService = void 0;
const uri_js_1 = require("../../../base/common/uri.js");
const userDataProfile_js_1 = require("../common/userDataProfile.js");
const types_js_1 = require("../../../base/common/types.js");
const stateService_js_1 = require("../../state/node/stateService.js");
class UserDataProfilesReadonlyService extends userDataProfile_js_1.UserDataProfilesService {
    constructor(stateReadonlyService, uriIdentityService, nativeEnvironmentService, fileService, logService) {
        super(nativeEnvironmentService, fileService, uriIdentityService, logService);
        this.stateReadonlyService = stateReadonlyService;
        this.nativeEnvironmentService = nativeEnvironmentService;
    }
    getStoredProfiles() {
        const storedProfilesState = this.stateReadonlyService.getItem(UserDataProfilesReadonlyService.PROFILES_KEY, []);
        return storedProfilesState.map(p => ({ ...p, location: (0, types_js_1.isString)(p.location) ? this.uriIdentityService.extUri.joinPath(this.profilesHome, p.location) : uri_js_1.URI.revive(p.location) }));
    }
    getStoredProfileAssociations() {
        return this.stateReadonlyService.getItem(UserDataProfilesReadonlyService.PROFILE_ASSOCIATIONS_KEY, {});
    }
    getDefaultProfileExtensionsLocation() {
        return this.uriIdentityService.extUri.joinPath(uri_js_1.URI.file(this.nativeEnvironmentService.extensionsPath).with({ scheme: this.profilesHome.scheme }), 'extensions.json');
    }
}
exports.UserDataProfilesReadonlyService = UserDataProfilesReadonlyService;
class UserDataProfilesService extends UserDataProfilesReadonlyService {
    constructor(stateService, uriIdentityService, environmentService, fileService, logService) {
        super(stateService, uriIdentityService, environmentService, fileService, logService);
        this.stateService = stateService;
    }
    saveStoredProfiles(storedProfiles) {
        if (storedProfiles.length) {
            this.stateService.setItem(UserDataProfilesService.PROFILES_KEY, storedProfiles.map(profile => ({ ...profile, location: this.uriIdentityService.extUri.basename(profile.location) })));
        }
        else {
            this.stateService.removeItem(UserDataProfilesService.PROFILES_KEY);
        }
    }
    saveStoredProfileAssociations(storedProfileAssociations) {
        if (storedProfileAssociations.emptyWindows || storedProfileAssociations.workspaces) {
            this.stateService.setItem(UserDataProfilesService.PROFILE_ASSOCIATIONS_KEY, storedProfileAssociations);
        }
        else {
            this.stateService.removeItem(UserDataProfilesService.PROFILE_ASSOCIATIONS_KEY);
        }
    }
}
exports.UserDataProfilesService = UserDataProfilesService;
class ServerUserDataProfilesService extends UserDataProfilesService {
    constructor(uriIdentityService, environmentService, fileService, logService) {
        super(new stateService_js_1.StateService(stateService_js_1.SaveStrategy.IMMEDIATE, environmentService, logService, fileService), uriIdentityService, environmentService, fileService, logService);
    }
    async init() {
        await this.stateService.init();
        return super.init();
    }
}
exports.ServerUserDataProfilesService = ServerUserDataProfilesService;
