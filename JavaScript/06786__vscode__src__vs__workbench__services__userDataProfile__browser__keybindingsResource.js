"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeybindingsResourceTreeItem = exports.KeybindingsResource = exports.KeybindingsResourceInitializer = void 0;
const buffer_js_1 = require("../../../../base/common/buffer.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const views_js_1 = require("../../../common/views.js");
const userDataProfile_js_1 = require("../../../../platform/userDataProfile/common/userDataProfile.js");
const editorCommands_js_1 = require("../../../browser/parts/editor/editorCommands.js");
const nls_js_1 = require("../../../../nls.js");
class KeybindingsResourceInitializer {
    constructor(userDataProfileService, fileService, logService) {
        this.userDataProfileService = userDataProfileService;
        this.fileService = fileService;
        this.logService = logService;
    }
    async initialize(content) {
        const keybindingsContent = JSON.parse(content);
        if (keybindingsContent.keybindings === null) {
            this.logService.info(`Initializing Profile: No keybindings to apply...`);
            return;
        }
        await this.fileService.writeFile(this.userDataProfileService.currentProfile.keybindingsResource, buffer_js_1.VSBuffer.fromString(keybindingsContent.keybindings));
    }
}
exports.KeybindingsResourceInitializer = KeybindingsResourceInitializer;
class KeybindingsResource {
    constructor(fileService, logService) {
        this.fileService = fileService;
        this.logService = logService;
    }
    async getContent(profile) {
        const keybindingsContent = await this.getKeybindingsResourceContent(profile);
        return JSON.stringify(keybindingsContent);
    }
    async getKeybindingsResourceContent(profile) {
        const keybindings = await this.getKeybindingsContent(profile);
        return { keybindings, platform: platform_js_1.platform };
    }
    async apply(content, profile) {
        const keybindingsContent = JSON.parse(content);
        if (keybindingsContent.keybindings === null) {
            this.logService.info(`Importing Profile (${profile.name}): No keybindings to apply...`);
            return;
        }
        await this.fileService.writeFile(profile.keybindingsResource, buffer_js_1.VSBuffer.fromString(keybindingsContent.keybindings));
    }
    async getKeybindingsContent(profile) {
        try {
            const content = await this.fileService.readFile(profile.keybindingsResource);
            return content.value.toString();
        }
        catch (error) {
            // File not found
            if (error instanceof files_js_1.FileOperationError && error.fileOperationResult === files_js_1.FileOperationResult.FILE_NOT_FOUND) {
                return null;
            }
            else {
                throw error;
            }
        }
    }
}
exports.KeybindingsResource = KeybindingsResource;
class KeybindingsResourceTreeItem {
    constructor(profile, uriIdentityService, instantiationService) {
        this.profile = profile;
        this.uriIdentityService = uriIdentityService;
        this.instantiationService = instantiationService;
        this.type = userDataProfile_js_1.ProfileResourceType.Keybindings;
        this.handle = userDataProfile_js_1.ProfileResourceType.Keybindings;
        this.label = { label: (0, nls_js_1.localize)('keybindings', "Keyboard Shortcuts") };
        this.collapsibleState = views_js_1.TreeItemCollapsibleState.Expanded;
    }
    isFromDefaultProfile() {
        return !this.profile.isDefault && !!this.profile.useDefaultFlags?.keybindings;
    }
    async getChildren() {
        return [{
                handle: this.profile.keybindingsResource.toString(),
                resourceUri: this.profile.keybindingsResource,
                collapsibleState: views_js_1.TreeItemCollapsibleState.None,
                parent: this,
                accessibilityInformation: {
                    label: this.uriIdentityService.extUri.basename(this.profile.settingsResource)
                },
                command: {
                    id: editorCommands_js_1.API_OPEN_EDITOR_COMMAND_ID,
                    title: '',
                    arguments: [this.profile.keybindingsResource, undefined, undefined]
                }
            }];
    }
    async hasContent() {
        const keybindingsContent = await this.instantiationService.createInstance(KeybindingsResource).getKeybindingsResourceContent(this.profile);
        return keybindingsContent.keybindings !== null;
    }
    async getContent() {
        return this.instantiationService.createInstance(KeybindingsResource).getContent(this.profile);
    }
}
exports.KeybindingsResourceTreeItem = KeybindingsResourceTreeItem;
