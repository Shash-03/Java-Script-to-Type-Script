"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutputLinkProvider = void 0;
const async_js_1 = require("../../../../base/common/async.js");
const output_js_1 = require("../../../services/output/common/output.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const webWorkerDescriptor_js_1 = require("../../../../platform/webWorker/browser/webWorkerDescriptor.js");
const textModelSync_impl_js_1 = require("../../../../editor/common/services/textModelSync/textModelSync.impl.js");
const network_js_1 = require("../../../../base/common/network.js");
class OutputLinkProvider extends lifecycle_js_1.Disposable {
    constructor(contextService, modelService, languageFeaturesService, webWorkerService) {
        super();
        this.contextService = contextService;
        this.modelService = modelService;
        this.languageFeaturesService = languageFeaturesService;
        this.webWorkerService = webWorkerService;
        this.disposeWorkerScheduler = new async_js_1.RunOnceScheduler(() => this.disposeWorker(), OutputLinkProvider.DISPOSE_WORKER_TIME);
        this.registerListeners();
        this.updateLinkProviderWorker();
    }
    registerListeners() {
        this._register(this.contextService.onDidChangeWorkspaceFolders(() => this.updateLinkProviderWorker()));
    }
    updateLinkProviderWorker() {
        // Setup link provider depending on folders being opened or not
        const folders = this.contextService.getWorkspace().folders;
        if (folders.length > 0) {
            if (!this.linkProviderRegistration) {
                this.linkProviderRegistration = this.languageFeaturesService.linkProvider.register([{ language: output_js_1.OUTPUT_MODE_ID, scheme: '*' }, { language: output_js_1.LOG_MODE_ID, scheme: '*' }], {
                    provideLinks: async (model) => {
                        const links = await this.provideLinks(model.uri);
                        return links && { links };
                    }
                });
            }
        }
        else {
            (0, lifecycle_js_1.dispose)(this.linkProviderRegistration);
            this.linkProviderRegistration = undefined;
        }
        // Dispose worker to recreate with folders on next provideLinks request
        this.disposeWorker();
        this.disposeWorkerScheduler.cancel();
    }
    getOrCreateWorker() {
        this.disposeWorkerScheduler.schedule();
        if (!this.worker) {
            this.worker = new OutputLinkWorkerClient(this.contextService, this.modelService, this.webWorkerService);
        }
        return this.worker;
    }
    async provideLinks(modelUri) {
        return this.getOrCreateWorker().provideLinks(modelUri);
    }
    disposeWorker() {
        if (this.worker) {
            this.worker.dispose();
            this.worker = undefined;
        }
    }
}
exports.OutputLinkProvider = OutputLinkProvider;
OutputLinkProvider.DISPOSE_WORKER_TIME = 3 * 60 * 1000; // dispose worker after 3 minutes of inactivity
class OutputLinkWorkerClient extends lifecycle_js_1.Disposable {
    constructor(contextService, modelService, webWorkerService) {
        super();
        this.contextService = contextService;
        this._workerClient = this._register(webWorkerService.createWorkerClient(new webWorkerDescriptor_js_1.WebWorkerDescriptor({
            esmModuleLocation: network_js_1.FileAccess.asBrowserUri('vs/workbench/contrib/output/common/outputLinkComputerMain.js'),
            label: 'OutputLinkDetectionWorker'
        })));
        this._workerTextModelSyncClient = this._register(textModelSync_impl_js_1.WorkerTextModelSyncClient.create(this._workerClient, modelService));
        this._initializeBarrier = this._ensureWorkspaceFolders();
    }
    async _ensureWorkspaceFolders() {
        await this._workerClient.proxy.$setWorkspaceFolders(this.contextService.getWorkspace().folders.map(folder => folder.uri.toString()));
    }
    async provideLinks(modelUri) {
        await this._initializeBarrier;
        this._workerTextModelSyncClient.ensureSyncedResources([modelUri]);
        return this._workerClient.proxy.$computeLinks(modelUri.toString());
    }
}
