"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronPtyHostStarter = void 0;
const environmentService_js_1 = require("../../environment/node/environmentService.js");
const telemetryUtils_js_1 = require("../../telemetry/common/telemetryUtils.js");
const terminal_js_1 = require("../common/terminal.js");
const utilityProcess_js_1 = require("../../utilityProcess/electron-main/utilityProcess.js");
const ipc_mp_js_1 = require("../../../base/parts/ipc/electron-main/ipc.mp.js");
const ipcMain_js_1 = require("../../../base/parts/ipc/electron-main/ipcMain.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const event_js_1 = require("../../../base/common/event.js");
const objects_js_1 = require("../../../base/common/objects.js");
const types_js_1 = require("../../../base/common/types.js");
const network_js_1 = require("../../../base/common/network.js");
class ElectronPtyHostStarter extends lifecycle_js_1.Disposable {
    constructor(_reconnectConstants, _configurationService, _environmentMainService, _lifecycleMainService, _logService) {
        super();
        this._reconnectConstants = _reconnectConstants;
        this._configurationService = _configurationService;
        this._environmentMainService = _environmentMainService;
        this._lifecycleMainService = _lifecycleMainService;
        this._logService = _logService;
        this.utilityProcess = undefined;
        this._onRequestConnection = new event_js_1.Emitter();
        this.onRequestConnection = this._onRequestConnection.event;
        this._onWillShutdown = new event_js_1.Emitter();
        this.onWillShutdown = this._onWillShutdown.event;
        this._register(this._lifecycleMainService.onWillShutdown(() => this._onWillShutdown.fire()));
        // Listen for new windows to establish connection directly to pty host
        ipcMain_js_1.validatedIpcMain.on('vscode:createPtyHostMessageChannel', (e, nonce) => this._onWindowConnection(e, nonce));
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            ipcMain_js_1.validatedIpcMain.removeHandler('vscode:createPtyHostMessageChannel');
        }));
    }
    start() {
        this.utilityProcess = new utilityProcess_js_1.UtilityProcess(this._logService, telemetryUtils_js_1.NullTelemetryService, this._lifecycleMainService);
        const inspectParams = (0, environmentService_js_1.parsePtyHostDebugPort)(this._environmentMainService.args, this._environmentMainService.isBuilt);
        const execArgv = inspectParams.port ? [
            '--nolazy',
            `--inspect${inspectParams.break ? '-brk' : ''}=${inspectParams.port}`
        ] : undefined;
        this.utilityProcess.start({
            type: 'ptyHost',
            name: 'pty-host',
            entryPoint: 'vs/platform/terminal/node/ptyHostMain',
            execArgv,
            args: ['--logsPath', this._environmentMainService.logsHome.with({ scheme: network_js_1.Schemas.file }).fsPath],
            env: this._createPtyHostConfiguration()
        });
        const port = this.utilityProcess.connect();
        const client = new ipc_mp_js_1.Client(port, 'ptyHost');
        const store = new lifecycle_js_1.DisposableStore();
        store.add(client);
        store.add((0, lifecycle_js_1.toDisposable)(() => {
            this.utilityProcess?.kill();
            this.utilityProcess?.dispose();
            this.utilityProcess = undefined;
        }));
        return {
            client,
            store,
            onDidProcessExit: this.utilityProcess.onExit
        };
    }
    _createPtyHostConfiguration() {
        this._environmentMainService.unsetSnapExportedVariables();
        const config = {
            ...(0, objects_js_1.deepClone)(process.env),
            VSCODE_ESM_ENTRYPOINT: 'vs/platform/terminal/node/ptyHostMain',
            VSCODE_PIPE_LOGGING: 'true',
            VSCODE_VERBOSE_LOGGING: 'true', // transmit console logs from server to client,
            VSCODE_RECONNECT_GRACE_TIME: String(this._reconnectConstants.graceTime),
            VSCODE_RECONNECT_SHORT_GRACE_TIME: String(this._reconnectConstants.shortGraceTime),
            VSCODE_RECONNECT_SCROLLBACK: String(this._reconnectConstants.scrollback),
        };
        const simulatedLatency = this._configurationService.getValue(terminal_js_1.TerminalSettingId.DeveloperPtyHostLatency);
        if (simulatedLatency && (0, types_js_1.isNumber)(simulatedLatency)) {
            config.VSCODE_LATENCY = String(simulatedLatency);
        }
        const startupDelay = this._configurationService.getValue(terminal_js_1.TerminalSettingId.DeveloperPtyHostStartupDelay);
        if (startupDelay && (0, types_js_1.isNumber)(startupDelay)) {
            config.VSCODE_STARTUP_DELAY = String(startupDelay);
        }
        this._environmentMainService.restoreSnapExportedVariables();
        return config;
    }
    _onWindowConnection(e, nonce) {
        this._onRequestConnection.fire();
        const port = this.utilityProcess.connect();
        // Check back if the requesting window meanwhile closed
        // Since shared process is delayed on startup there is
        // a chance that the window close before the shared process
        // was ready for a connection.
        if (e.sender.isDestroyed()) {
            port.close();
            return;
        }
        e.sender.postMessage('vscode:createPtyHostMessageChannelResult', nonce, [port]);
    }
}
exports.ElectronPtyHostStarter = ElectronPtyHostStarter;
