"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpGalleryManifestService = void 0;
const cancellation_js_1 = require("../../../base/common/cancellation.js");
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const request_js_1 = require("../../request/common/request.js");
const mcpGalleryManifest_js_1 = require("./mcpGalleryManifest.js");
const SUPPORTED_VERSIONS = [
    'v0.1',
    'v0',
];
class McpGalleryManifestService extends lifecycle_js_1.Disposable {
    get mcpGalleryManifestStatus() {
        return !!this.productService.mcpGallery?.serviceUrl ? mcpGalleryManifest_js_1.McpGalleryManifestStatus.Available : mcpGalleryManifest_js_1.McpGalleryManifestStatus.Unavailable;
    }
    constructor(productService, requestService, logService) {
        super();
        this.productService = productService;
        this.requestService = requestService;
        this.logService = logService;
        this.onDidChangeMcpGalleryManifest = event_js_1.Event.None;
        this.onDidChangeMcpGalleryManifestStatus = event_js_1.Event.None;
        this.versionByUrl = new Map();
    }
    async getMcpGalleryManifest() {
        if (!this.productService.mcpGallery) {
            return null;
        }
        return this.createMcpGalleryManifest(this.productService.mcpGallery.serviceUrl, SUPPORTED_VERSIONS[0]);
    }
    async createMcpGalleryManifest(url, version) {
        url = url.endsWith('/') ? url.slice(0, -1) : url;
        if (!version) {
            let versionPromise = this.versionByUrl.get(url);
            if (!versionPromise) {
                this.versionByUrl.set(url, versionPromise = this.getVersion(url));
            }
            version = await versionPromise;
        }
        const isProductGalleryUrl = this.productService.mcpGallery?.serviceUrl === url;
        const serversUrl = `${url}/${version}/servers`;
        const resources = [
            {
                id: serversUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.McpServersQueryService
            },
            {
                id: `${serversUrl}/{name}/versions/{version}`,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.McpServerVersionUri
            },
            {
                id: `${serversUrl}/{name}/versions/latest`,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.McpServerLatestVersionUri
            }
        ];
        if (isProductGalleryUrl) {
            resources.push({
                id: `${serversUrl}/by-name/{name}`,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.McpServerNamedResourceUri
            });
            resources.push({
                id: this.productService.mcpGallery.itemWebUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.McpServerWebUri
            });
            resources.push({
                id: this.productService.mcpGallery.publisherUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.PublisherUriTemplate
            });
            resources.push({
                id: this.productService.mcpGallery.supportUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.ContactSupportUri
            });
            resources.push({
                id: this.productService.mcpGallery.supportUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.ContactSupportUri
            });
            resources.push({
                id: this.productService.mcpGallery.privacyPolicyUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.PrivacyPolicyUri
            });
            resources.push({
                id: this.productService.mcpGallery.termsOfServiceUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.TermsOfServiceUri
            });
            resources.push({
                id: this.productService.mcpGallery.reportUrl,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.ReportUri
            });
        }
        if (version === 'v0') {
            resources.push({
                id: `${serversUrl}/{id}`,
                type: mcpGalleryManifest_js_1.McpGalleryResourceType.McpServerIdUri
            });
        }
        return {
            version,
            url,
            resources
        };
    }
    async getVersion(url) {
        for (const version of SUPPORTED_VERSIONS) {
            if (await this.checkVersion(url, version)) {
                return version;
            }
        }
        return SUPPORTED_VERSIONS[0];
    }
    async checkVersion(url, version) {
        try {
            const context = await this.requestService.request({
                type: 'GET',
                url: `${url}/${version}/servers?limit=1`,
            }, cancellation_js_1.CancellationToken.None);
            if ((0, request_js_1.isSuccess)(context)) {
                return true;
            }
            this.logService.info(`The service at ${url} does not support version ${version}. Service returned status ${context.res.statusCode}.`);
        }
        catch (error) {
            this.logService.error(error);
        }
        return false;
    }
}
exports.McpGalleryManifestService = McpGalleryManifestService;
