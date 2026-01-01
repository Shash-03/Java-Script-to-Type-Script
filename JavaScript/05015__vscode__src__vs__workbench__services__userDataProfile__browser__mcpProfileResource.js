"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpResourceTreeItem = exports.McpProfileResource = exports.McpResourceInitializer = void 0;
const buffer_js_1 = require("../../../../base/common/buffer.js");
const nls_js_1 = require("../../../../nls.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const userDataProfile_js_1 = require("../../../../platform/userDataProfile/common/userDataProfile.js");
const editorCommands_js_1 = require("../../../browser/parts/editor/editorCommands.js");
const views_js_1 = require("../../../common/views.js");
class McpResourceInitializer {
    constructor(userDataProfileService, fileService, logService) {
        this.userDataProfileService = userDataProfileService;
        this.fileService = fileService;
        this.logService = logService;
    }
    async initialize(content) {
        const mcpContent = JSON.parse(content);
        if (!mcpContent.mcp) {
            this.logService.info(`Initializing Profile: No MCP servers to apply...`);
            return;
        }
        await this.fileService.writeFile(this.userDataProfileService.currentProfile.mcpResource, buffer_js_1.VSBuffer.fromString(mcpContent.mcp));
    }
}
exports.McpResourceInitializer = McpResourceInitializer;
class McpProfileResource {
    constructor(fileService, logService) {
        this.fileService = fileService;
        this.logService = logService;
    }
    async getContent(profile) {
        const mcpContent = await this.getMcpResourceContent(profile);
        return JSON.stringify(mcpContent);
    }
    async getMcpResourceContent(profile) {
        const mcpContent = await this.getMcpContent(profile);
        return { mcp: mcpContent };
    }
    async apply(content, profile) {
        const mcpContent = JSON.parse(content);
        if (!mcpContent.mcp) {
            this.logService.info(`Importing Profile (${profile.name}): No MCP servers to apply...`);
            return;
        }
        await this.fileService.writeFile(profile.mcpResource, buffer_js_1.VSBuffer.fromString(mcpContent.mcp));
    }
    async getMcpContent(profile) {
        try {
            const content = await this.fileService.readFile(profile.mcpResource);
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
exports.McpProfileResource = McpProfileResource;
class McpResourceTreeItem {
    constructor(profile, uriIdentityService, instantiationService) {
        this.profile = profile;
        this.uriIdentityService = uriIdentityService;
        this.instantiationService = instantiationService;
        this.type = userDataProfile_js_1.ProfileResourceType.Mcp;
        this.handle = userDataProfile_js_1.ProfileResourceType.Mcp;
        this.label = { label: (0, nls_js_1.localize)('mcp', "MCP Servers") };
        this.collapsibleState = views_js_1.TreeItemCollapsibleState.Expanded;
    }
    async getChildren() {
        return [{
                handle: this.profile.mcpResource.toString(),
                resourceUri: this.profile.mcpResource,
                collapsibleState: views_js_1.TreeItemCollapsibleState.None,
                parent: this,
                accessibilityInformation: {
                    label: this.uriIdentityService.extUri.basename(this.profile.mcpResource)
                },
                command: {
                    id: editorCommands_js_1.API_OPEN_EDITOR_COMMAND_ID,
                    title: '',
                    arguments: [this.profile.mcpResource, undefined, undefined]
                }
            }];
    }
    async hasContent() {
        const mcpContent = await this.instantiationService.createInstance(McpProfileResource).getMcpResourceContent(this.profile);
        return mcpContent.mcp !== null;
    }
    async getContent() {
        return this.instantiationService.createInstance(McpProfileResource).getContent(this.profile);
    }
    isFromDefaultProfile() {
        return !this.profile.isDefault && !!this.profile.useDefaultFlags?.mcp;
    }
}
exports.McpResourceTreeItem = McpResourceTreeItem;
