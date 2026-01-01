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
exports.TerminalProcess = void 0;
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
const async_js_1 = require("../../../base/common/async.js");
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const path = __importStar(require("../../../base/common/path.js"));
const platform_js_1 = require("../../../base/common/platform.js");
const processes_js_1 = require("../../../base/node/processes.js");
const uri_js_1 = require("../../../base/common/uri.js");
const nls_js_1 = require("../../../nls.js");
const log_js_1 = require("../../log/common/log.js");
const terminal_js_1 = require("../common/terminal.js");
const childProcessMonitor_js_1 = require("./childProcessMonitor.js");
const terminalEnvironment_js_1 = require("./terminalEnvironment.js");
const windowsShellHelper_js_1 = require("./windowsShellHelper.js");
const node_pty_1 = require("node-pty");
const types_js_1 = require("../../../base/common/types.js");
const posixShellTypeMap = new Map([
    ['bash', terminal_js_1.PosixShellType.Bash],
    ['csh', terminal_js_1.PosixShellType.Csh],
    ['fish', terminal_js_1.PosixShellType.Fish],
    ['ksh', terminal_js_1.PosixShellType.Ksh],
    ['sh', terminal_js_1.PosixShellType.Sh],
    ['zsh', terminal_js_1.PosixShellType.Zsh]
]);
const generalShellTypeMap = new Map([
    ['pwsh', terminal_js_1.GeneralShellType.PowerShell],
    ['powershell', terminal_js_1.GeneralShellType.PowerShell],
    ['python', terminal_js_1.GeneralShellType.Python],
    ['julia', terminal_js_1.GeneralShellType.Julia],
    ['nu', terminal_js_1.GeneralShellType.NuShell],
    ['node', terminal_js_1.GeneralShellType.Node],
]);
class TerminalProcess extends lifecycle_js_1.Disposable {
    get exitMessage() { return this._exitMessage; }
    get currentTitle() { return this._windowsShellHelper?.shellTitle || this._currentTitle; }
    get shellType() { return platform_js_1.isWindows ? this._windowsShellHelper?.shellType : posixShellTypeMap.get(this._currentTitle) || generalShellTypeMap.get(this._currentTitle); }
    get hasChildProcesses() { return this._childProcessMonitor?.hasChildProcesses || false; }
    constructor(shellLaunchConfig, cwd, cols, rows, env, 
    /**
     * environment used for `findExecutable`
     */
    _executableEnv, _options, _logService, _productService) {
        super();
        this.shellLaunchConfig = shellLaunchConfig;
        this._executableEnv = _executableEnv;
        this._options = _options;
        this._logService = _logService;
        this._productService = _productService;
        this.id = 0;
        this.shouldPersist = false;
        this._properties = {
            cwd: '',
            initialCwd: '',
            fixedDimensions: { cols: undefined, rows: undefined },
            title: '',
            shellType: undefined,
            hasChildProcesses: true,
            resolvedShellLaunchConfig: {},
            overrideDimensions: undefined,
            failedShellIntegrationActivation: false,
            usedShellIntegrationInjection: undefined,
            shellIntegrationInjectionFailureReason: undefined,
        };
        this._currentTitle = '';
        this._isPtyPaused = false;
        this._unacknowledgedCharCount = 0;
        this._onProcessData = this._register(new event_js_1.Emitter());
        this.onProcessData = this._onProcessData.event;
        this._onProcessReady = this._register(new event_js_1.Emitter());
        this.onProcessReady = this._onProcessReady.event;
        this._onDidChangeProperty = this._register(new event_js_1.Emitter());
        this.onDidChangeProperty = this._onDidChangeProperty.event;
        this._onProcessExit = this._register(new event_js_1.Emitter());
        this.onProcessExit = this._onProcessExit.event;
        let name;
        if (platform_js_1.isWindows) {
            name = path.basename(this.shellLaunchConfig.executable || '');
        }
        else {
            // Using 'xterm-256color' here helps ensure that the majority of Linux distributions will use a
            // color prompt as defined in the default ~/.bashrc file.
            name = 'xterm-256color';
        }
        this._initialCwd = cwd;
        this._properties[terminal_js_1.ProcessPropertyType.InitialCwd] = this._initialCwd;
        this._properties[terminal_js_1.ProcessPropertyType.Cwd] = this._initialCwd;
        const useConpty = this._options.windowsEnableConpty && process.platform === 'win32' && (0, terminalEnvironment_js_1.getWindowsBuildNumber)() >= 18309;
        const useConptyDll = useConpty && this._options.windowsUseConptyDll;
        this._ptyOptions = {
            name,
            cwd,
            // TODO: When node-pty is updated this cast can be removed
            env: env,
            cols,
            rows,
            useConpty,
            useConptyDll,
            // This option will force conpty to not redraw the whole viewport on launch
            conptyInheritCursor: useConpty && !!shellLaunchConfig.initialText
        };
        // Delay resizes to avoid conpty not respecting very early resize calls
        if (platform_js_1.isWindows) {
            if (useConpty && cols === 0 && rows === 0 && this.shellLaunchConfig.executable?.endsWith('Git\\bin\\bash.exe')) {
                this._delayedResizer = new DelayedResizer();
                this._register(this._delayedResizer.onTrigger(dimensions => {
                    this._delayedResizer?.dispose();
                    this._delayedResizer = undefined;
                    if (dimensions.cols && dimensions.rows) {
                        this.resize(dimensions.cols, dimensions.rows);
                    }
                }));
            }
            // WindowsShellHelper is used to fetch the process title and shell type
            this.onProcessReady(e => {
                this._windowsShellHelper = this._register(new windowsShellHelper_js_1.WindowsShellHelper(e.pid));
                this._register(this._windowsShellHelper.onShellTypeChanged(e => this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.ShellType, value: e })));
                this._register(this._windowsShellHelper.onShellNameChanged(e => this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.Title, value: e })));
            });
        }
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            if (this._titleInterval) {
                clearInterval(this._titleInterval);
                this._titleInterval = undefined;
            }
        }));
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            this._ptyProcess = undefined;
            this._processStartupComplete = undefined;
        }));
    }
    async start() {
        var _a, _b;
        const results = await Promise.all([this._validateCwd(), this._validateExecutable()]);
        const firstError = results.find(r => r !== undefined);
        if (firstError) {
            return firstError;
        }
        const injection = await (0, terminalEnvironment_js_1.getShellIntegrationInjection)(this.shellLaunchConfig, this._options, this._ptyOptions.env, this._logService, this._productService);
        if (injection.type === 'injection') {
            this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.UsedShellIntegrationInjection, value: true });
            if (injection.envMixin) {
                for (const [key, value] of Object.entries(injection.envMixin)) {
                    (_a = this._ptyOptions).env || (_a.env = {});
                    this._ptyOptions.env[key] = value;
                }
            }
            if (injection.filesToCopy) {
                for (const f of injection.filesToCopy) {
                    try {
                        await fs.promises.mkdir(path.dirname(f.dest), { recursive: true });
                        await fs.promises.copyFile(f.source, f.dest);
                    }
                    catch {
                        // Swallow error, this should only happen when multiple users are on the same
                        // machine. Since the shell integration scripts rarely change, plus the other user
                        // should be using the same version of the server in this case, assume the script is
                        // fine if copy fails and swallow the error.
                    }
                }
            }
        }
        else {
            this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.FailedShellIntegrationActivation, value: true });
            this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.ShellIntegrationInjectionFailureReason, value: injection.reason });
            // Even if shell integration injection failed, still set the nonce if one was provided
            // This allows extensions to use shell integration with custom shells
            if (this._options.shellIntegration.nonce) {
                (_b = this._ptyOptions).env || (_b.env = {});
                this._ptyOptions.env['VSCODE_NONCE'] = this._options.shellIntegration.nonce;
            }
        }
        try {
            const injectionConfig = injection.type === 'injection' ? injection : undefined;
            await this.setupPtyProcess(this.shellLaunchConfig, this._ptyOptions, injectionConfig);
            if (injectionConfig?.newArgs) {
                return { injectedArgs: injectionConfig.newArgs };
            }
            return undefined;
        }
        catch (err) {
            this._logService.trace('node-pty.node-pty.IPty#spawn native exception', err);
            return { message: `A native exception occurred during launch (${err.message})` };
        }
    }
    async _validateCwd() {
        try {
            const result = await fs.promises.stat(this._initialCwd);
            if (!result.isDirectory()) {
                return { message: (0, nls_js_1.localize)('launchFail.cwdNotDirectory', "Starting directory (cwd) \"{0}\" is not a directory", this._initialCwd.toString()) };
            }
        }
        catch (err) {
            if (err?.code === 'ENOENT') {
                return { message: (0, nls_js_1.localize)('launchFail.cwdDoesNotExist', "Starting directory (cwd) \"{0}\" does not exist", this._initialCwd.toString()) };
            }
        }
        this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.InitialCwd, value: this._initialCwd });
        return undefined;
    }
    async _validateExecutable() {
        const slc = this.shellLaunchConfig;
        if (!slc.executable) {
            throw new Error('IShellLaunchConfig.executable not set');
        }
        const cwd = slc.cwd instanceof uri_js_1.URI ? slc.cwd.path : slc.cwd;
        const envPaths = (slc.env && slc.env.PATH) ? slc.env.PATH.split(path.delimiter) : undefined;
        const executable = await (0, processes_js_1.findExecutable)(slc.executable, cwd, envPaths, this._executableEnv);
        if (!executable) {
            return { message: (0, nls_js_1.localize)('launchFail.executableDoesNotExist', "Path to shell executable \"{0}\" does not exist", slc.executable) };
        }
        try {
            const result = await fs.promises.stat(executable);
            if (!result.isFile() && !result.isSymbolicLink()) {
                return { message: (0, nls_js_1.localize)('launchFail.executableIsNotFileOrSymlink', "Path to shell executable \"{0}\" is not a file or a symlink", slc.executable) };
            }
            // Set the executable explicitly here so that node-pty doesn't need to search the
            // $PATH too.
            slc.executable = executable;
        }
        catch (err) {
            if (err?.code === 'EACCES') {
                // Swallow
            }
            else {
                throw err;
            }
        }
        return undefined;
    }
    async setupPtyProcess(shellLaunchConfig, options, shellIntegrationInjection) {
        const args = shellIntegrationInjection?.newArgs || shellLaunchConfig.args || [];
        await this._throttleKillSpawn();
        this._logService.trace('node-pty.IPty#spawn', shellLaunchConfig.executable, args, options);
        const ptyProcess = (0, node_pty_1.spawn)(shellLaunchConfig.executable, args, options);
        this._ptyProcess = ptyProcess;
        this._childProcessMonitor = this._register(new childProcessMonitor_js_1.ChildProcessMonitor(ptyProcess.pid, this._logService));
        this._register(this._childProcessMonitor.onDidChangeHasChildProcesses(value => this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.HasChildProcesses, value })));
        this._processStartupComplete = new Promise(c => {
            this._register(this.onProcessReady(() => c()));
        });
        this._register(ptyProcess.onData(data => {
            // Handle flow control
            this._unacknowledgedCharCount += data.length;
            if (!this._isPtyPaused && this._unacknowledgedCharCount > terminal_js_1.FlowControlConstants.HighWatermarkChars) {
                this._logService.trace(`Flow control: Pause (${this._unacknowledgedCharCount} > ${terminal_js_1.FlowControlConstants.HighWatermarkChars})`);
                this._isPtyPaused = true;
                ptyProcess.pause();
            }
            // Refire the data event
            this._logService.trace('node-pty.IPty#onData', data);
            this._onProcessData.fire(data);
            if (this._closeTimeout) {
                this._queueProcessExit();
            }
            this._windowsShellHelper?.checkShell();
            this._childProcessMonitor?.handleOutput();
        }));
        this._register(ptyProcess.onExit(e => {
            this._exitCode = e.exitCode;
            this._queueProcessExit();
        }));
        this._sendProcessId(ptyProcess.pid);
        this._setupTitlePolling(ptyProcess);
    }
    _setupTitlePolling(ptyProcess) {
        // Send initial timeout async to give event listeners a chance to init
        setTimeout(() => this._sendProcessTitle(ptyProcess));
        // Setup polling for non-Windows, for Windows `process` doesn't change
        if (!platform_js_1.isWindows) {
            this._titleInterval = setInterval(() => {
                if (this._currentTitle !== ptyProcess.process) {
                    this._sendProcessTitle(ptyProcess);
                }
            }, 200);
        }
    }
    // Allow any trailing data events to be sent before the exit event is sent.
    // See https://github.com/Tyriar/node-pty/issues/72
    _queueProcessExit() {
        if (this._logService.getLevel() === log_js_1.LogLevel.Trace) {
            this._logService.trace('TerminalProcess#_queueProcessExit', new Error().stack?.replace(/^Error/, ''));
        }
        if (this._closeTimeout) {
            clearTimeout(this._closeTimeout);
        }
        this._closeTimeout = setTimeout(() => {
            this._closeTimeout = undefined;
            this._kill();
        }, 250 /* ShutdownConstants.DataFlushTimeout */);
    }
    async _kill() {
        // Wait to kill to process until the start up code has run. This prevents us from firing a process exit before a
        // process start.
        await this._processStartupComplete;
        if (this._store.isDisposed) {
            return;
        }
        // Attempt to kill the pty, it may have already been killed at this
        // point but we want to make sure
        try {
            if (this._ptyProcess) {
                await this._throttleKillSpawn();
                this._logService.trace('node-pty.IPty#kill');
                this._ptyProcess.kill();
            }
        }
        catch (ex) {
            // Swallow, the pty has already been killed
        }
        this._onProcessExit.fire(this._exitCode || 0);
        this.dispose();
    }
    async _throttleKillSpawn() {
        // Only throttle on Windows/conpty
        if (!platform_js_1.isWindows || !hasConptyOption(this._ptyOptions) || !this._ptyOptions.useConpty) {
            return;
        }
        // Don't throttle when using conpty.dll as it seems to have been fixed in later versions
        if (this._ptyOptions.useConptyDll) {
            return;
        }
        // Use a loop to ensure multiple calls in a single interval space out
        while (Date.now() - TerminalProcess._lastKillOrStart < 250 /* Constants.KillSpawnThrottleInterval */) {
            this._logService.trace('Throttling kill/spawn call');
            await (0, async_js_1.timeout)(250 /* Constants.KillSpawnThrottleInterval */ - (Date.now() - TerminalProcess._lastKillOrStart) + 50 /* Constants.KillSpawnSpacingDuration */);
        }
        TerminalProcess._lastKillOrStart = Date.now();
    }
    _sendProcessId(pid) {
        this._onProcessReady.fire({
            pid,
            cwd: this._initialCwd,
            windowsPty: this.getWindowsPty()
        });
    }
    _sendProcessTitle(ptyProcess) {
        if (this._store.isDisposed) {
            return;
        }
        // HACK: The node-pty API can return undefined somehow https://github.com/microsoft/vscode/issues/222323
        this._currentTitle = (ptyProcess.process ?? '');
        this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.Title, value: this._currentTitle });
        // If fig is installed it may change the title of the process
        let sanitizedTitle = this.currentTitle.replace(/ \(figterm\)$/g, '');
        // Ensure any prefixed path is removed so that the executable name since we use this to
        // detect the shell type
        if (!platform_js_1.isWindows) {
            sanitizedTitle = path.basename(sanitizedTitle);
        }
        if (sanitizedTitle.toLowerCase().startsWith('python')) {
            this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.ShellType, value: terminal_js_1.GeneralShellType.Python });
        }
        else if (sanitizedTitle.toLowerCase().startsWith('julia')) {
            this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.ShellType, value: terminal_js_1.GeneralShellType.Julia });
        }
        else {
            const shellTypeValue = posixShellTypeMap.get(sanitizedTitle) || generalShellTypeMap.get(sanitizedTitle);
            this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.ShellType, value: shellTypeValue });
        }
    }
    shutdown(immediate) {
        if (this._logService.getLevel() === log_js_1.LogLevel.Trace) {
            this._logService.trace('TerminalProcess#shutdown', new Error().stack?.replace(/^Error/, ''));
        }
        // don't force immediate disposal of the terminal processes on Windows as an additional
        // mitigation for https://github.com/microsoft/vscode/issues/71966 which causes the pty host
        // to become unresponsive, disconnecting all terminals across all windows.
        if (immediate && !platform_js_1.isWindows) {
            this._kill();
        }
        else {
            if (!this._closeTimeout && !this._store.isDisposed) {
                this._queueProcessExit();
                // Allow a maximum amount of time for the process to exit, otherwise force kill it
                setTimeout(() => {
                    if (this._closeTimeout && !this._store.isDisposed) {
                        this._closeTimeout = undefined;
                        this._kill();
                    }
                }, 5000 /* ShutdownConstants.MaximumShutdownTime */);
            }
        }
    }
    input(data, isBinary = false) {
        this._logService.trace('node-pty.IPty#write', data, isBinary);
        if (isBinary) {
            this._ptyProcess.write(Buffer.from(data, 'binary'));
        }
        else {
            this._ptyProcess.write(data);
        }
        this._childProcessMonitor?.handleInput();
    }
    sendSignal(signal) {
        if (this._store.isDisposed || !this._ptyProcess) {
            return;
        }
        this._ptyProcess.kill(signal);
    }
    async processBinary(data) {
        this.input(data, true);
    }
    async refreshProperty(type) {
        switch (type) {
            case terminal_js_1.ProcessPropertyType.Cwd: {
                const newCwd = await this.getCwd();
                if (newCwd !== this._properties.cwd) {
                    this._properties.cwd = newCwd;
                    this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.Cwd, value: this._properties.cwd });
                }
                return newCwd;
            }
            case terminal_js_1.ProcessPropertyType.InitialCwd: {
                const initialCwd = await this.getInitialCwd();
                if (initialCwd !== this._properties.initialCwd) {
                    this._properties.initialCwd = initialCwd;
                    this._onDidChangeProperty.fire({ type: terminal_js_1.ProcessPropertyType.InitialCwd, value: this._properties.initialCwd });
                }
                return initialCwd;
            }
            case terminal_js_1.ProcessPropertyType.Title:
                return this.currentTitle;
            default:
                return this.shellType;
        }
    }
    async updateProperty(type, value) {
        if (type === terminal_js_1.ProcessPropertyType.FixedDimensions) {
            this._properties.fixedDimensions = value;
        }
    }
    resize(cols, rows) {
        if (this._store.isDisposed) {
            return;
        }
        if (!(0, types_js_1.isNumber)(cols) || !(0, types_js_1.isNumber)(rows)) {
            return;
        }
        // Ensure that cols and rows are always >= 1, this prevents a native
        // exception in winpty.
        if (this._ptyProcess) {
            cols = Math.max(cols, 1);
            rows = Math.max(rows, 1);
            // Delay resize if needed
            if (this._delayedResizer) {
                this._delayedResizer.cols = cols;
                this._delayedResizer.rows = rows;
                return;
            }
            this._logService.trace('node-pty.IPty#resize', cols, rows);
            try {
                this._ptyProcess.resize(cols, rows);
            }
            catch (e) {
                // Swallow error if the pty has already exited
                this._logService.trace('node-pty.IPty#resize exception ' + e.message);
                if (this._exitCode !== undefined &&
                    e.message !== 'ioctl(2) failed, EBADF' &&
                    e.message !== 'Cannot resize a pty that has already exited') {
                    throw e;
                }
            }
        }
    }
    clearBuffer() {
        this._ptyProcess?.clear();
    }
    acknowledgeDataEvent(charCount) {
        // Prevent lower than 0 to heal from errors
        this._unacknowledgedCharCount = Math.max(this._unacknowledgedCharCount - charCount, 0);
        this._logService.trace(`Flow control: Ack ${charCount} chars (unacknowledged: ${this._unacknowledgedCharCount})`);
        if (this._isPtyPaused && this._unacknowledgedCharCount < terminal_js_1.FlowControlConstants.LowWatermarkChars) {
            this._logService.trace(`Flow control: Resume (${this._unacknowledgedCharCount} < ${terminal_js_1.FlowControlConstants.LowWatermarkChars})`);
            this._ptyProcess?.resume();
            this._isPtyPaused = false;
        }
    }
    clearUnacknowledgedChars() {
        this._unacknowledgedCharCount = 0;
        this._logService.trace(`Flow control: Cleared all unacknowledged chars, forcing resume`);
        if (this._isPtyPaused) {
            this._ptyProcess?.resume();
            this._isPtyPaused = false;
        }
    }
    async setUnicodeVersion(version) {
        // No-op
    }
    getInitialCwd() {
        return Promise.resolve(this._initialCwd);
    }
    async getCwd() {
        if (platform_js_1.isMacintosh) {
            // From Big Sur (darwin v20) there is a spawn blocking thread issue on Electron,
            // this is fixed in VS Code's internal Electron.
            // https://github.com/Microsoft/vscode/issues/105446
            return new Promise(resolve => {
                if (!this._ptyProcess) {
                    resolve(this._initialCwd);
                    return;
                }
                this._logService.trace('node-pty.IPty#pid');
                (0, child_process_1.exec)('lsof -OPln -p ' + this._ptyProcess.pid + ' | grep cwd', { env: { ...process.env, LANG: 'en_US.UTF-8' } }, (error, stdout, stderr) => {
                    if (!error && stdout !== '') {
                        resolve(stdout.substring(stdout.indexOf('/'), stdout.length - 1));
                    }
                    else {
                        this._logService.error('lsof did not run successfully, it may not be on the $PATH?', error, stdout, stderr);
                        resolve(this._initialCwd);
                    }
                });
            });
        }
        if (platform_js_1.isLinux) {
            if (!this._ptyProcess) {
                return this._initialCwd;
            }
            this._logService.trace('node-pty.IPty#pid');
            try {
                return await fs.promises.readlink(`/proc/${this._ptyProcess.pid}/cwd`);
            }
            catch (error) {
                return this._initialCwd;
            }
        }
        return this._initialCwd;
    }
    getWindowsPty() {
        return platform_js_1.isWindows ? {
            backend: hasConptyOption(this._ptyOptions) && this._ptyOptions.useConpty ? 'conpty' : 'winpty',
            buildNumber: (0, terminalEnvironment_js_1.getWindowsBuildNumber)()
        } : undefined;
    }
}
exports.TerminalProcess = TerminalProcess;
TerminalProcess._lastKillOrStart = 0;
/**
 * Tracks the latest resize event to be trigger at a later point.
 */
class DelayedResizer extends lifecycle_js_1.Disposable {
    get onTrigger() { return this._onTrigger.event; }
    constructor() {
        super();
        this._onTrigger = this._register(new event_js_1.Emitter());
        this._timeout = setTimeout(() => {
            this._onTrigger.fire({ rows: this.rows, cols: this.cols });
        }, 1000);
        this._register((0, lifecycle_js_1.toDisposable)(() => clearTimeout(this._timeout)));
    }
}
function hasConptyOption(obj) {
    return 'useConpty' in obj;
}
