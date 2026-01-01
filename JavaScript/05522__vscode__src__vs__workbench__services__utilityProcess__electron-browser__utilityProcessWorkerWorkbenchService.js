"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.UtilityProcessWorkerWorkbenchService = exports.IUtilityProcessWorkerWorkbenchService = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const ipc_mp_js_1 = require("../../../../base/parts/ipc/common/ipc.mp.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const ipc_js_1 = require("../../../../base/parts/ipc/common/ipc.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
const ipc_mp_js_2 = require("../../../../base/parts/ipc/electron-browser/ipc.mp.js");
const utilityProcessWorkerService_js_1 = require("../../../../platform/utilityProcess/common/utilityProcessWorkerService.js");
const async_js_1 = require("../../../../base/common/async.js");
exports.IUtilityProcessWorkerWorkbenchService = (0, instantiation_js_1.createDecorator)('utilityProcessWorkerWorkbenchService');
class UtilityProcessWorkerWorkbenchService extends lifecycle_js_1.Disposable {
    get utilityProcessWorkerService() {
        if (!this._utilityProcessWorkerService) {
            const channel = this.mainProcessService.getChannel(utilityProcessWorkerService_js_1.ipcUtilityProcessWorkerChannelName);
            this._utilityProcessWorkerService = ipc_js_1.ProxyChannel.toService(channel);
        }
        return this._utilityProcessWorkerService;
    }
    constructor(windowId, logService, mainProcessService) {
        super();
        this.windowId = windowId;
        this.logService = logService;
        this.mainProcessService = mainProcessService;
        this._utilityProcessWorkerService = undefined;
        this.restoredBarrier = new async_js_1.Barrier();
    }
    async createWorker(process) {
        this.logService.trace('Renderer->UtilityProcess#createWorker');
        // We want to avoid heavy utility process work to happen before
        // the window has restored. As such, make sure we await the
        // `Restored` phase before making a connection attempt, but also
        // add a timeout to be safe against possible deadlocks.
        await Promise.race([this.restoredBarrier.wait(), (0, async_js_1.timeout)(2000)]);
        // Get ready to acquire the message port from the utility process worker
        const nonce = (0, uuid_js_1.generateUuid)();
        const responseChannel = 'vscode:createUtilityProcessWorkerMessageChannelResult';
        const portPromise = (0, ipc_mp_js_2.acquirePort)(undefined /* we trigger the request via service call! */, responseChannel, nonce);
        // Actually talk with the utility process service
        // to create a new process from a worker
        const onDidTerminate = this.utilityProcessWorkerService.createWorker({
            process,
            reply: { windowId: this.windowId, channel: responseChannel, nonce }
        });
        // Dispose worker upon disposal via utility process service
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add((0, lifecycle_js_1.toDisposable)(() => {
            this.logService.trace('Renderer->UtilityProcess#disposeWorker', process);
            this.utilityProcessWorkerService.disposeWorker({
                process,
                reply: { windowId: this.windowId }
            });
        }));
        const port = await portPromise;
        const client = disposables.add(new ipc_mp_js_1.Client(port, `window:${this.windowId},module:${process.moduleId}`));
        this.logService.trace('Renderer->UtilityProcess#createWorkerChannel: connection established');
        onDidTerminate.then(({ reason }) => {
            if (reason?.code === 0) {
                this.logService.trace(`[UtilityProcessWorker]: terminated normally with code ${reason.code}, signal: ${reason.signal}`);
            }
            else {
                this.logService.error(`[UtilityProcessWorker]: terminated unexpectedly with code ${reason?.code}, signal: ${reason?.signal}`);
            }
        });
        return { client, onDidTerminate, dispose: () => disposables.dispose() };
    }
    notifyRestored() {
        if (!this.restoredBarrier.isOpen()) {
            this.restoredBarrier.open();
        }
    }
}
exports.UtilityProcessWorkerWorkbenchService = UtilityProcessWorkerWorkbenchService;
