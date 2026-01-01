"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IssueReporter = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const dom_js_1 = require("../../../../base/browser/dom.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const network_js_1 = require("../../../../base/common/network.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const nls_js_1 = require("../../../../nls.js");
const diagnostics_js_1 = require("../../../../platform/diagnostics/common/diagnostics.js");
const update_js_1 = require("../../../../platform/update/common/update.js");
const window_js_1 = require("../../../../platform/window/electron-browser/window.js");
const baseIssueReporterService_js_1 = require("../browser/baseIssueReporterService.js");
const issue_js_1 = require("../common/issue.js");
// GitHub has let us know that we could up our limit here to 8k. We chose 7500 to play it safe.
// ref https://github.com/microsoft/vscode/issues/159191
const MAX_URL_LENGTH = 7500;
// Github API and issues on web has a limit of 65536. We chose 65500 to play it safe.
// ref https://github.com/github/issues/issues/12858
const MAX_GITHUB_API_LENGTH = 65500;
class IssueReporter extends baseIssueReporterService_js_1.BaseIssueReporterService {
    constructor(disableExtensions, data, os, product, window, nativeHostService, issueFormService, processService, themeService, fileService, fileDialogService, updateService, contextKeyService, contextMenuService, authenticationService, openerService) {
        super(disableExtensions, data, os, product, window, false, issueFormService, themeService, fileService, fileDialogService, contextMenuService, authenticationService, openerService);
        this.nativeHostService = nativeHostService;
        this.updateService = updateService;
        this.processService = processService;
        this.processService.getSystemInfo().then(info => {
            this.issueReporterModel.update({ systemInfo: info });
            this.receivedSystemInfo = true;
            this.updateSystemInfo(this.issueReporterModel.getData());
            this.updateButtonStates();
        });
        if (this.data.issueType === issue_js_1.IssueType.PerformanceIssue) {
            this.processService.getPerformanceInfo().then(info => {
                this.updatePerformanceInfo(info);
            });
        }
        this.checkForUpdates();
        this.setEventHandlers();
        (0, window_js_1.applyZoom)(this.data.zoomLevel, this.window);
        this.updateExperimentsInfo(this.data.experiments);
        this.updateRestrictedMode(this.data.restrictedMode);
        this.updateUnsupportedMode(this.data.isUnsupported);
    }
    async checkForUpdates() {
        const updateState = this.updateService.state;
        if (updateState.type === update_js_1.StateType.Ready || updateState.type === update_js_1.StateType.Downloaded) {
            this.needsUpdate = true;
            // eslint-disable-next-line no-restricted-syntax
            const includeAcknowledgement = this.getElementById('version-acknowledgements');
            // eslint-disable-next-line no-restricted-syntax
            const updateBanner = this.getElementById('update-banner');
            if (updateBanner && includeAcknowledgement) {
                includeAcknowledgement.classList.remove('hidden');
                updateBanner.classList.remove('hidden');
                updateBanner.textContent = (0, nls_js_1.localize)('updateAvailable', "A new version of {0} is available.", this.product.nameLong);
            }
        }
    }
    setEventHandlers() {
        super.setEventHandlers();
        this.addEventListener('issue-type', 'change', (event) => {
            const issueType = parseInt(event.target.value);
            this.issueReporterModel.update({ issueType: issueType });
            if (issueType === issue_js_1.IssueType.PerformanceIssue && !this.receivedPerformanceInfo) {
                this.processService.getPerformanceInfo().then(info => {
                    this.updatePerformanceInfo(info);
                });
            }
            // Resets placeholder
            // eslint-disable-next-line no-restricted-syntax
            const descriptionTextArea = this.getElementById('issue-title');
            if (descriptionTextArea) {
                descriptionTextArea.placeholder = (0, nls_js_1.localize)('undefinedPlaceholder', "Please enter a title");
            }
            this.updateButtonStates();
            this.setSourceOptions();
            this.render();
        });
    }
    async submitToGitHub(issueTitle, issueBody, gitHubDetails) {
        if (issueBody.length > MAX_GITHUB_API_LENGTH) {
            const extensionData = this.issueReporterModel.getData().extensionData;
            if (extensionData) {
                issueBody = issueBody.replace(extensionData, '');
                const date = new Date();
                const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD
                const formattedTime = date.toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS
                const fileName = `extensionData_${formattedDate}_${formattedTime}.md`;
                try {
                    const downloadPath = await this.fileDialogService.showSaveDialog({
                        title: (0, nls_js_1.localize)('saveExtensionData', "Save Extension Data"),
                        availableFileSystems: [network_js_1.Schemas.file],
                        defaultUri: (0, resources_js_1.joinPath)(await this.fileDialogService.defaultFilePath(network_js_1.Schemas.file), fileName),
                    });
                    if (downloadPath) {
                        await this.fileService.writeFile(downloadPath, buffer_js_1.VSBuffer.fromString(extensionData));
                    }
                }
                catch (e) {
                    console.error('Writing extension data to file failed');
                    return false;
                }
            }
            else {
                console.error('Issue body too large to submit to GitHub');
                return false;
            }
        }
        const url = `https://api.github.com/repos/${gitHubDetails.owner}/${gitHubDetails.repositoryName}/issues`;
        const init = {
            method: 'POST',
            body: JSON.stringify({
                title: issueTitle,
                body: issueBody
            }),
            headers: new Headers({
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.data.githubAccessToken}`
            })
        };
        const response = await fetch(url, init);
        if (!response.ok) {
            console.error('Invalid GitHub URL provided.');
            return false;
        }
        const result = await response.json();
        await this.openerService.open(result.html_url, { openExternal: true });
        this.close();
        return true;
    }
    async createIssue(shouldCreate, privateUri) {
        const selectedExtension = this.issueReporterModel.getData().selectedExtension;
        // Short circuit if the extension provides a custom issue handler
        if (this.nonGitHubIssueUrl) {
            const url = this.getExtensionBugsUrl();
            if (url) {
                this.hasBeenSubmitted = true;
                await this.openerService.open(url, { openExternal: true });
                return true;
            }
        }
        if (!this.validateInputs()) {
            // If inputs are invalid, set focus to the first one and add listeners on them
            // to detect further changes
            // eslint-disable-next-line no-restricted-syntax
            const invalidInput = this.window.document.getElementsByClassName('invalid-input');
            if (invalidInput.length) {
                invalidInput[0].focus();
            }
            this.addEventListener('issue-title', 'input', _ => {
                this.validateInput('issue-title');
            });
            this.addEventListener('description', 'input', _ => {
                this.validateInput('description');
            });
            this.addEventListener('issue-source', 'change', _ => {
                this.validateInput('issue-source');
            });
            if (this.issueReporterModel.fileOnExtension()) {
                this.addEventListener('extension-selector', 'change', _ => {
                    this.validateInput('extension-selector');
                    this.validateInput('description');
                });
            }
            return false;
        }
        this.hasBeenSubmitted = true;
        // eslint-disable-next-line no-restricted-syntax
        const issueTitle = this.getElementById('issue-title').value;
        const issueBody = this.issueReporterModel.serialize();
        let issueUrl = privateUri ? this.getPrivateIssueUrl() : this.getIssueUrl();
        if (!issueUrl && selectedExtension?.uri) {
            const uri = uri_js_1.URI.revive(selectedExtension.uri);
            issueUrl = uri.toString();
        }
        else if (!issueUrl) {
            console.error(`No ${privateUri ? 'private ' : ''}issue url found`);
            return false;
        }
        const gitHubDetails = this.parseGitHubUrl(issueUrl);
        // eslint-disable-next-line no-restricted-syntax
        const baseUrl = this.getIssueUrlWithTitle(this.getElementById('issue-title').value, issueUrl);
        let url = baseUrl + `&body=${encodeURIComponent(issueBody)}`;
        url = this.addTemplateToUrl(url, gitHubDetails?.owner, gitHubDetails?.repositoryName);
        if (this.data.githubAccessToken && gitHubDetails && shouldCreate) {
            if (await this.submitToGitHub(issueTitle, issueBody, gitHubDetails)) {
                return true;
            }
        }
        try {
            if (url.length > MAX_URL_LENGTH || issueBody.length > MAX_GITHUB_API_LENGTH) {
                url = await this.writeToClipboard(baseUrl, issueBody);
                url = this.addTemplateToUrl(url, gitHubDetails?.owner, gitHubDetails?.repositoryName);
            }
        }
        catch (_) {
            console.error('Writing to clipboard failed');
            return false;
        }
        await this.openerService.open(url, { openExternal: true });
        return true;
    }
    async writeToClipboard(baseUrl, issueBody) {
        const shouldWrite = await this.issueFormService.showClipboardDialog();
        if (!shouldWrite) {
            throw new errors_js_1.CancellationError();
        }
        await this.nativeHostService.writeClipboardText(issueBody);
        return baseUrl + `&body=${encodeURIComponent((0, nls_js_1.localize)('pasteData', "We have written the needed data into your clipboard because it was too large to send. Please paste."))}`;
    }
    updateSystemInfo(state) {
        // eslint-disable-next-line no-restricted-syntax
        const target = this.window.document.querySelector('.block-system .block-info');
        if (target) {
            const systemInfo = state.systemInfo;
            const renderedDataTable = (0, dom_js_1.$)('table', undefined, (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'CPUs'), (0, dom_js_1.$)('td', undefined, systemInfo.cpus || '')), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'GPU Status'), (0, dom_js_1.$)('td', undefined, Object.keys(systemInfo.gpuStatus).map(key => `${key}: ${systemInfo.gpuStatus[key]}`).join('\n'))), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Load (avg)'), (0, dom_js_1.$)('td', undefined, systemInfo.load || '')), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Memory (System)'), (0, dom_js_1.$)('td', undefined, systemInfo.memory)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Process Argv'), (0, dom_js_1.$)('td', undefined, systemInfo.processArgs)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Screen Reader'), (0, dom_js_1.$)('td', undefined, systemInfo.screenReader)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'VM'), (0, dom_js_1.$)('td', undefined, systemInfo.vmHint)));
            (0, dom_js_1.reset)(target, renderedDataTable);
            systemInfo.remoteData.forEach(remote => {
                target.appendChild((0, dom_js_1.$)('hr'));
                if ((0, diagnostics_js_1.isRemoteDiagnosticError)(remote)) {
                    const remoteDataTable = (0, dom_js_1.$)('table', undefined, (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Remote'), (0, dom_js_1.$)('td', undefined, remote.hostName)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, ''), (0, dom_js_1.$)('td', undefined, remote.errorMessage)));
                    target.appendChild(remoteDataTable);
                }
                else {
                    const remoteDataTable = (0, dom_js_1.$)('table', undefined, (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Remote'), (0, dom_js_1.$)('td', undefined, remote.latency ? `${remote.hostName} (latency: ${remote.latency.current.toFixed(2)}ms last, ${remote.latency.average.toFixed(2)}ms average)` : remote.hostName)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'OS'), (0, dom_js_1.$)('td', undefined, remote.machineInfo.os)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'CPUs'), (0, dom_js_1.$)('td', undefined, remote.machineInfo.cpus || '')), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'Memory (System)'), (0, dom_js_1.$)('td', undefined, remote.machineInfo.memory)), (0, dom_js_1.$)('tr', undefined, (0, dom_js_1.$)('td', undefined, 'VM'), (0, dom_js_1.$)('td', undefined, remote.machineInfo.vmHint)));
                    target.appendChild(remoteDataTable);
                }
            });
        }
    }
    updateRestrictedMode(restrictedMode) {
        this.issueReporterModel.update({ restrictedMode });
    }
    updateUnsupportedMode(isUnsupported) {
        this.issueReporterModel.update({ isUnsupported });
    }
    updateExperimentsInfo(experimentInfo) {
        this.issueReporterModel.update({ experimentInfo });
        // eslint-disable-next-line no-restricted-syntax
        const target = this.window.document.querySelector('.block-experiments .block-info');
        if (target) {
            target.textContent = experimentInfo ? experimentInfo : (0, nls_js_1.localize)('noCurrentExperiments', "No current experiments.");
        }
    }
}
exports.IssueReporter = IssueReporter;
