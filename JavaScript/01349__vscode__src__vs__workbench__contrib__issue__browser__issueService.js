"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserIssueService = void 0;
exports.getIssueReporterStyles = getIssueReporterStyles;
const browser_js_1 = require("../../../../base/browser/browser.js");
const window_js_1 = require("../../../../base/browser/window.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const extensions_js_2 = require("../../../../platform/instantiation/common/extensions.js");
const issueReporterUtil_js_1 = require("../common/issueReporterUtil.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const theme_js_1 = require("../../../common/theme.js");
const issue_js_1 = require("../common/issue.js");
class BrowserIssueService {
    constructor(extensionService, productService, issueFormService, themeService, experimentService, workspaceTrustManagementService, integrityService, extensionManagementService, extensionEnablementService, authenticationService, configurationService, openerService) {
        this.extensionService = extensionService;
        this.productService = productService;
        this.issueFormService = issueFormService;
        this.themeService = themeService;
        this.experimentService = experimentService;
        this.workspaceTrustManagementService = workspaceTrustManagementService;
        this.integrityService = integrityService;
        this.extensionManagementService = extensionManagementService;
        this.extensionEnablementService = extensionEnablementService;
        this.authenticationService = authenticationService;
        this.configurationService = configurationService;
        this.openerService = openerService;
    }
    async openReporter(options) {
        // If web reporter setting is false open the old GitHub issue reporter
        if (!this.configurationService.getValue('issueReporter.experimental.webReporter')) {
            const extensionId = options.extensionId;
            // If we don't have a extensionId, treat this as a Core issue
            if (!extensionId) {
                if (this.productService.reportIssueUrl) {
                    const uri = this.getIssueUriFromStaticContent(this.productService.reportIssueUrl);
                    await this.openerService.open(uri, { openExternal: true });
                    return;
                }
                throw new Error(`No issue reporting URL configured for ${this.productService.nameLong}.`);
            }
            const selectedExtension = this.extensionService.extensions.filter(ext => ext.identifier.value === options.extensionId)[0];
            const extensionGitHubUrl = this.getExtensionGitHubUrl(selectedExtension);
            if (!extensionGitHubUrl) {
                throw new Error(`Unable to find issue reporting url for ${extensionId}`);
            }
            const uri = this.getIssueUriFromStaticContent(`${extensionGitHubUrl}/issues/new`, selectedExtension);
            await this.openerService.open(uri, { openExternal: true });
        }
        if (this.productService.reportIssueUrl) {
            const theme = this.themeService.getColorTheme();
            const experiments = await this.experimentService.getCurrentExperiments();
            let githubAccessToken = '';
            try {
                const githubSessions = await this.authenticationService.getSessions('github');
                const potentialSessions = githubSessions.filter(session => session.scopes.includes('repo'));
                githubAccessToken = potentialSessions[0]?.accessToken;
            }
            catch (e) {
                // Ignore
            }
            // air on the side of caution and have false be the default
            let isUnsupported = false;
            try {
                isUnsupported = !(await this.integrityService.isPure()).isPure;
            }
            catch (e) {
                // Ignore
            }
            const extensionData = [];
            try {
                const extensions = await this.extensionManagementService.getInstalled();
                const enabledExtensions = extensions.filter(extension => this.extensionEnablementService.isEnabled(extension) || (options.extensionId && extension.identifier.id === options.extensionId));
                extensionData.push(...enabledExtensions.map((extension) => {
                    const { manifest } = extension;
                    const manifestKeys = manifest.contributes ? Object.keys(manifest.contributes) : [];
                    const isTheme = !manifest.main && !manifest.browser && manifestKeys.length === 1 && manifestKeys[0] === 'themes';
                    const isBuiltin = extension.type === extensions_js_1.ExtensionType.System;
                    return {
                        name: manifest.name,
                        publisher: manifest.publisher,
                        version: manifest.version,
                        repositoryUrl: manifest.repository && manifest.repository.url,
                        bugsUrl: manifest.bugs && manifest.bugs.url,
                        displayName: manifest.displayName,
                        id: extension.identifier.id,
                        data: options.data,
                        uri: options.uri,
                        isTheme,
                        isBuiltin,
                        extensionData: 'Extensions data loading',
                    };
                }));
            }
            catch (e) {
                extensionData.push({
                    name: 'Workbench Issue Service',
                    publisher: 'Unknown',
                    version: 'Unknown',
                    repositoryUrl: undefined,
                    bugsUrl: undefined,
                    extensionData: `Extensions not loaded: ${e}`,
                    displayName: `Extensions not loaded: ${e}`,
                    id: 'workbench.issue',
                    isTheme: false,
                    isBuiltin: true
                });
            }
            const issueReporterData = Object.assign({
                styles: getIssueReporterStyles(theme),
                zoomLevel: (0, browser_js_1.getZoomLevel)(window_js_1.mainWindow),
                enabledExtensions: extensionData,
                experiments: experiments?.join('\n'),
                restrictedMode: !this.workspaceTrustManagementService.isWorkspaceTrusted(),
                isUnsupported,
                githubAccessToken
            }, options);
            return this.issueFormService.openReporter(issueReporterData);
        }
        throw new Error(`No issue reporting URL configured for ${this.productService.nameLong}.`);
    }
    getExtensionGitHubUrl(extension) {
        if (extension.isBuiltin && this.productService.reportIssueUrl) {
            return (0, issueReporterUtil_js_1.normalizeGitHubUrl)(this.productService.reportIssueUrl);
        }
        let repositoryUrl = '';
        const bugsUrl = extension?.bugs?.url;
        const extensionUrl = extension?.repository?.url;
        // If given, try to match the extension's bug url
        if (bugsUrl && bugsUrl.match(/^https?:\/\/github\.com\/(.*)/)) {
            repositoryUrl = (0, issueReporterUtil_js_1.normalizeGitHubUrl)(bugsUrl);
        }
        else if (extensionUrl && extensionUrl.match(/^https?:\/\/github\.com\/(.*)/)) {
            repositoryUrl = (0, issueReporterUtil_js_1.normalizeGitHubUrl)(extensionUrl);
        }
        return repositoryUrl;
    }
    getIssueUriFromStaticContent(baseUri, extension) {
        const issueDescription = `ADD ISSUE DESCRIPTION HERE

Version: ${this.productService.version}
Commit: ${this.productService.commit ?? 'unknown'}
User Agent: ${platform_js_1.userAgent ?? 'unknown'}
Embedder: ${this.productService.embedderIdentifier ?? 'unknown'}
${extension?.version ? `\nExtension version: ${extension.version}` : ''}
<!-- generated by web issue reporter -->`;
        return `${baseUri}?body=${encodeURIComponent(issueDescription)}&labels=web`;
    }
}
exports.BrowserIssueService = BrowserIssueService;
function getIssueReporterStyles(theme) {
    return {
        backgroundColor: getColor(theme, theme_js_1.SIDE_BAR_BACKGROUND),
        color: getColor(theme, colorRegistry_js_1.foreground),
        textLinkColor: getColor(theme, colorRegistry_js_1.textLinkForeground),
        textLinkActiveForeground: getColor(theme, colorRegistry_js_1.textLinkActiveForeground),
        inputBackground: getColor(theme, colorRegistry_js_1.inputBackground),
        inputForeground: getColor(theme, colorRegistry_js_1.inputForeground),
        inputBorder: getColor(theme, colorRegistry_js_1.inputBorder),
        inputActiveBorder: getColor(theme, colorRegistry_js_1.inputActiveOptionBorder),
        inputErrorBorder: getColor(theme, colorRegistry_js_1.inputValidationErrorBorder),
        inputErrorBackground: getColor(theme, colorRegistry_js_1.inputValidationErrorBackground),
        inputErrorForeground: getColor(theme, colorRegistry_js_1.inputValidationErrorForeground),
        buttonBackground: getColor(theme, colorRegistry_js_1.buttonBackground),
        buttonForeground: getColor(theme, colorRegistry_js_1.buttonForeground),
        buttonHoverBackground: getColor(theme, colorRegistry_js_1.buttonHoverBackground),
        sliderActiveColor: getColor(theme, colorRegistry_js_1.scrollbarSliderActiveBackground),
        sliderBackgroundColor: getColor(theme, colorRegistry_js_1.scrollbarSliderBackground),
        sliderHoverColor: getColor(theme, colorRegistry_js_1.scrollbarSliderHoverBackground),
    };
}
function getColor(theme, key) {
    const color = theme.getColor(key);
    return color ? color.toString() : undefined;
}
(0, extensions_js_2.registerSingleton)(issue_js_1.IWorkbenchIssueService, BrowserIssueService, extensions_js_2.InstantiationType.Delayed);
