"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeSecretStorageService = void 0;
const functional_js_1 = require("../../../../base/common/functional.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const nls_js_1 = require("../../../../nls.js");
const encryptionService_js_1 = require("../../../../platform/encryption/common/encryptionService.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const secrets_js_1 = require("../../../../platform/secrets/common/secrets.js");
class NativeSecretStorageService extends secrets_js_1.BaseSecretStorageService {
    constructor(_notificationService, _dialogService, _openerService, _jsonEditingService, _environmentService, storageService, encryptionService, logService) {
        super(!!_environmentService.useInMemorySecretStorage, storageService, encryptionService, logService);
        this._notificationService = _notificationService;
        this._dialogService = _dialogService;
        this._openerService = _openerService;
        this._jsonEditingService = _jsonEditingService;
        this._environmentService = _environmentService;
        this.notifyOfNoEncryptionOnce = (0, functional_js_1.createSingleCallFunction)(() => this.notifyOfNoEncryption());
    }
    set(key, value) {
        this._sequencer.queue(key, async () => {
            await this.resolvedStorageService;
            if (this.type !== 'persisted' && !this._environmentService.useInMemorySecretStorage) {
                this._logService.trace('[NativeSecretStorageService] Notifying user that secrets are not being stored on disk.');
                await this.notifyOfNoEncryptionOnce();
            }
        });
        return super.set(key, value);
    }
    async notifyOfNoEncryption() {
        const buttons = [];
        const troubleshootingButton = {
            label: (0, nls_js_1.localize)('troubleshootingButton', "Open troubleshooting guide"),
            run: () => this._openerService.open('https://go.microsoft.com/fwlink/?linkid=2239490'),
            // doesn't close dialogs
            keepOpen: true
        };
        buttons.push(troubleshootingButton);
        let errorMessage = (0, nls_js_1.localize)('encryptionNotAvailableJustTroubleshootingGuide', "An OS keyring couldn't be identified for storing the encryption related data in your current desktop environment.");
        if (!platform_js_1.isLinux) {
            this._notificationService.prompt(severity_js_1.default.Error, errorMessage, buttons);
            return;
        }
        const provider = await this._encryptionService.getKeyStorageProvider();
        if (provider === encryptionService_js_1.KnownStorageProvider.basicText) {
            const detail = (0, nls_js_1.localize)('usePlainTextExtraSentence', "Open the troubleshooting guide to address this or you can use weaker encryption that doesn't use the OS keyring.");
            const usePlainTextButton = {
                label: (0, nls_js_1.localize)('usePlainText', "Use weaker encryption"),
                run: async () => {
                    await this._encryptionService.setUsePlainTextEncryption();
                    await this._jsonEditingService.write(this._environmentService.argvResource, [{ path: ['password-store'], value: encryptionService_js_1.PasswordStoreCLIOption.basic }], true);
                    this.reinitialize();
                }
            };
            buttons.unshift(usePlainTextButton);
            await this._dialogService.prompt({
                type: 'error',
                buttons,
                message: errorMessage,
                detail
            });
            return;
        }
        if ((0, encryptionService_js_1.isGnome)(provider)) {
            errorMessage = (0, nls_js_1.localize)('isGnome', "You're running in a GNOME environment but the OS keyring is not available for encryption. Ensure you have gnome-keyring or another libsecret compatible implementation installed and running.");
        }
        else if ((0, encryptionService_js_1.isKwallet)(provider)) {
            errorMessage = (0, nls_js_1.localize)('isKwallet', "You're running in a KDE environment but the OS keyring is not available for encryption. Ensure you have kwallet running.");
        }
        this._notificationService.prompt(severity_js_1.default.Error, errorMessage, buttons);
    }
}
exports.NativeSecretStorageService = NativeSecretStorageService;
(0, extensions_js_1.registerSingleton)(secrets_js_1.ISecretStorageService, NativeSecretStorageService, extensions_js_1.InstantiationType.Delayed);
