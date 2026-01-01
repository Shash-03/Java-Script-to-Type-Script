"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const nls = __importStar(require("../../../../nls.js"));
const platform_js_1 = require("../../../../base/common/platform.js");
const contributions_js_1 = require("../../../common/contributions.js");
const platform_js_2 = require("../../../../platform/registry/common/platform.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const lifecycle_js_1 = require("../../../services/lifecycle/common/lifecycle.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const process_js_1 = require("../../../../base/common/process.js");
const PROBABILITY = 0.15;
const SESSION_COUNT_KEY = 'nps/sessionCount';
const LAST_SESSION_DATE_KEY = 'nps/lastSessionDate';
const SKIP_VERSION_KEY = 'nps/skipVersion';
const IS_CANDIDATE_KEY = 'nps/isCandidate';
class NPSContribution {
    constructor(storageService, notificationService, telemetryService, openerService, productService, configurationService) {
        if (!productService.npsSurveyUrl || !configurationService.getValue('telemetry.feedback.enabled')) {
            return;
        }
        const skipVersion = storageService.get(SKIP_VERSION_KEY, storage_js_1.StorageScope.APPLICATION, '');
        if (skipVersion) {
            return;
        }
        const date = new Date().toDateString();
        const lastSessionDate = storageService.get(LAST_SESSION_DATE_KEY, storage_js_1.StorageScope.APPLICATION, new Date(0).toDateString());
        if (date === lastSessionDate) {
            return;
        }
        const sessionCount = (storageService.getNumber(SESSION_COUNT_KEY, storage_js_1.StorageScope.APPLICATION, 0) || 0) + 1;
        storageService.store(LAST_SESSION_DATE_KEY, date, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        storageService.store(SESSION_COUNT_KEY, sessionCount, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        if (sessionCount < 9) {
            return;
        }
        const isCandidate = storageService.getBoolean(IS_CANDIDATE_KEY, storage_js_1.StorageScope.APPLICATION, false)
            || Math.random() < PROBABILITY;
        storageService.store(IS_CANDIDATE_KEY, isCandidate, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        if (!isCandidate) {
            storageService.store(SKIP_VERSION_KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
            return;
        }
        notificationService.prompt(notification_js_1.Severity.Info, nls.localize('surveyQuestion', "Do you mind taking a quick feedback survey?"), [{
                label: nls.localize('takeSurvey', "Take Survey"),
                run: () => {
                    openerService.open(uri_js_1.URI.parse(`${productService.npsSurveyUrl}?o=${encodeURIComponent(process_js_1.platform)}&v=${encodeURIComponent(productService.version)}&m=${encodeURIComponent(telemetryService.machineId)}`));
                    storageService.store(IS_CANDIDATE_KEY, false, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                    storageService.store(SKIP_VERSION_KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
            }, {
                label: nls.localize('remindLater', "Remind Me Later"),
                run: () => storageService.store(SESSION_COUNT_KEY, sessionCount - 3, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER)
            }, {
                label: nls.localize('neverAgain', "Don't Show Again"),
                run: () => {
                    storageService.store(IS_CANDIDATE_KEY, false, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                    storageService.store(SKIP_VERSION_KEY, productService.version, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
                }
            }], { priority: notification_js_1.NotificationPriority.URGENT });
    }
}
if (platform_js_1.language === 'en') {
    const workbenchRegistry = platform_js_2.Registry.as(contributions_js_1.Extensions.Workbench);
    workbenchRegistry.registerWorkbenchContribution(NPSContribution, lifecycle_js_1.LifecyclePhase.Restored);
}
