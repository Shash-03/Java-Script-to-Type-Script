"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const nls_js_1 = require("../../../../nls.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const contributions_js_1 = require("../../../common/contributions.js");
const platform_js_2 = require("../../../../platform/registry/common/platform.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const lifecycle_js_1 = require("../../../services/lifecycle/common/lifecycle.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const process_js_1 = require("../../../../base/common/process.js");
const async_js_1 = require("../../../../base/common/async.js");
const lifecycle_js_2 = require("../../../../base/common/lifecycle.js");
class LanguageSurvey extends lifecycle_js_2.Disposable {
    constructor(data, storageService, notificationService, telemetryService, languageService, textFileService, openerService, productService) {
        super();
        const SESSION_COUNT_KEY = `${data.surveyId}.sessionCount`;
        const LAST_SESSION_DATE_KEY = `${data.surveyId}.lastSessionDate`;
        const SKIP_VERSION_KEY = `${data.surveyId}.skipVersion`;
        const IS_CANDIDATE_KEY = `${data.surveyId}.isCandidate`;
        const EDITED_LANGUAGE_COUNT_KEY = `${data.surveyId}.editedCount`;
        const EDITED_LANGUAGE_DATE_KEY = `${data.surveyId}.editedDate`;
        const skipVersion = storageService.get(SKIP_VERSION_KEY, storage_js_1.StorageScope.APPLICATION, '');
        if (skipVersion) {
            return;
        }
        const date = new Date().toDateString();
        if (storageService.getNumber(EDITED_LANGUAGE_COUNT_KEY, storage_js_1.StorageScope.APPLICATION, 0) < data.editCount) {
            // Process model-save event every 250ms to reduce load
            const onModelsSavedWorker = this._register(new async_js_1.RunOnceWorker(models => {
                models.forEach(m => {
                    if (m.getLanguageId() === data.languageId && date !== storageService.get(EDITED_LANGUAGE_DATE_KEY, storage_js_1.StorageScope.APPLICATION)) {
                        const editedCount = storageService.getNumber(EDITED_LANGUAGE_COUNT_KEY, storage_js_1.StorageScope.APPLICATION, 0) + 1;
                        storageService.store(EDITED_LANGUAGE_COUNT_KEY, editedCount, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                        storageService.store(EDITED_LANGUAGE_DATE_KEY, date, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                    }
                });
            }, 250));
            this._register(textFileService.files.onDidSave(e => onModelsSavedWorker.work(e.model)));
        }
        const lastSessionDate = storageService.get(LAST_SESSION_DATE_KEY, storage_js_1.StorageScope.APPLICATION, new Date(0).toDateString());
        if (date === lastSessionDate) {
            return;
        }
        const sessionCount = storageService.getNumber(SESSION_COUNT_KEY, storage_js_1.StorageScope.APPLICATION, 0) + 1;
        storageService.store(LAST_SESSION_DATE_KEY, date, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        storageService.store(SESSION_COUNT_KEY, sessionCount, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        if (sessionCount < 9) {
            return;
        }
        if (storageService.getNumber(EDITED_LANGUAGE_COUNT_KEY, storage_js_1.StorageScope.APPLICATION, 0) < data.editCount) {
            return;
        }
        const isCandidate = storageService.getBoolean(IS_CANDIDATE_KEY, storage_js_1.StorageScope.APPLICATION, false)
            || Math.random() < data.userProbability;
        storageService.store(IS_CANDIDATE_KEY, isCandidate, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        if (!isCandidate) {
            storageService.store(SKIP_VERSION_KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
            return;
        }
        notificationService.prompt(notification_js_1.Severity.Info, (0, nls_js_1.localize)('helpUs', "Help us improve our support for {0}", languageService.getLanguageName(data.languageId) ?? data.languageId), [{
                label: (0, nls_js_1.localize)('takeShortSurvey', "Take Short Survey"),
                run: () => {
                    telemetryService.publicLog(`${data.surveyId}.survey/takeShortSurvey`);
                    openerService.open(uri_js_1.URI.parse(`${data.surveyUrl}?o=${encodeURIComponent(process_js_1.platform)}&v=${encodeURIComponent(productService.version)}&m=${encodeURIComponent(telemetryService.machineId)}`));
                    storageService.store(IS_CANDIDATE_KEY, false, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                    storageService.store(SKIP_VERSION_KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
            }, {
                label: (0, nls_js_1.localize)('remindLater', "Remind Me Later"),
                run: () => {
                    telemetryService.publicLog(`${data.surveyId}.survey/remindMeLater`);
                    storageService.store(SESSION_COUNT_KEY, sessionCount - 3, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
            }, {
                label: (0, nls_js_1.localize)('neverAgain', "Don't Show Again"),
                isSecondary: true,
                run: () => {
                    telemetryService.publicLog(`${data.surveyId}.survey/dontShowAgain`);
                    storageService.store(IS_CANDIDATE_KEY, false, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                    storageService.store(SKIP_VERSION_KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
            }], { priority: notification_js_1.NotificationPriority.OPTIONAL });
    }
}
class LanguageSurveysContribution {
    constructor(storageService, notificationService, telemetryService, textFileService, openerService, productService, languageService, extensionService) {
        this.storageService = storageService;
        this.notificationService = notificationService;
        this.telemetryService = telemetryService;
        this.textFileService = textFileService;
        this.openerService = openerService;
        this.productService = productService;
        this.languageService = languageService;
        this.extensionService = extensionService;
        this.handleSurveys();
    }
    async handleSurveys() {
        if (!this.productService.surveys) {
            return;
        }
        // Make sure to wait for installed extensions
        // being registered to show notifications
        // properly (https://github.com/microsoft/vscode/issues/121216)
        await this.extensionService.whenInstalledExtensionsRegistered();
        // Handle surveys
        this.productService.surveys
            .filter(surveyData => surveyData.surveyId && surveyData.editCount && surveyData.languageId && surveyData.surveyUrl && surveyData.userProbability)
            .map(surveyData => new LanguageSurvey(surveyData, this.storageService, this.notificationService, this.telemetryService, this.languageService, this.textFileService, this.openerService, this.productService));
    }
}
if (platform_js_1.language === 'en') {
    const workbenchRegistry = platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench);
    workbenchRegistry.registerWorkbenchContribution(LanguageSurveysContribution, lifecycle_js_1.LifecyclePhase.Restored);
}
