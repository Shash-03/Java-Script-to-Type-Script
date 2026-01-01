"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeneratorProcess = exports.GeneratorError = void 0;
const node_child_process_1 = require("node:child_process");
const node_readline_1 = __importDefault(require("node:readline"));
const debug_1 = require("@prisma/debug");
const cross_spawn_1 = require("cross-spawn");
const colors_1 = require("kleur/colors");
const JsonRpc = __importStar(require("./json-rpc"));
const debug = (0, debug_1.Debug)('prisma:GeneratorProcess');
let globalMessageId = 1;
class GeneratorError extends Error {
    constructor(message, code, data) {
        super(message);
        this.code = code;
        this.data = data;
        this.name = 'GeneratorError';
        if (data?.stack) {
            this.stack = data.stack;
        }
    }
}
exports.GeneratorError = GeneratorError;
class GeneratorProcess {
    constructor(pathOrCommand, { isNode = false } = {}) {
        this.pathOrCommand = pathOrCommand;
        this.handlers = {};
        this.errorLogs = '';
        this.exited = false;
        this.getManifest = this.rpcMethod('getManifest', (result) => result.manifest ?? null);
        this.generate = this.rpcMethod('generate');
        this.isNode = isNode;
    }
    async init() {
        if (!this.initPromise) {
            this.initPromise = this.initSingleton();
        }
        return this.initPromise;
    }
    initSingleton() {
        return new Promise((resolve, reject) => {
            if (this.isNode) {
                this.child = (0, node_child_process_1.fork)(this.pathOrCommand, [], {
                    stdio: ['pipe', 'inherit', 'pipe', 'ipc'],
                    env: {
                        ...process.env,
                        PRISMA_GENERATOR_INVOCATION: 'true',
                    },
                    // TODO: this assumes the host has at least 8 GB of RAM which may not be the case.
                    execArgv: ['--max-old-space-size=8096'],
                });
            }
            else {
                this.child = (0, cross_spawn_1.spawn)(this.pathOrCommand, {
                    stdio: ['pipe', 'inherit', 'pipe'],
                    env: {
                        ...process.env,
                        PRISMA_GENERATOR_INVOCATION: 'true',
                    },
                    shell: true,
                });
            }
            this.child.on('exit', (code, signal) => {
                debug(`child exited with code ${code} on signal ${signal}`);
                this.exited = true;
                if (code) {
                    const error = new GeneratorError(`Generator ${JSON.stringify(this.pathOrCommand)} failed:\n\n${this.errorLogs}`);
                    this.pendingError = error;
                    this.rejectAllHandlers(error);
                }
            });
            // Set the error handler for stdin to prevent unhandled error events.
            // We handle write errors explicitly in `sendMessage` method.
            this.child.stdin.on('error', () => { });
            this.child.on('error', (error) => {
                debug(error);
                this.pendingError = error;
                // Handle startup errors: reject the `init` promise.
                if (error.code === 'EACCES') {
                    reject(new Error(`The executable at ${this.pathOrCommand} lacks the right permissions. Please use ${(0, colors_1.bold)(`chmod +x ${this.pathOrCommand}`)}`));
                }
                else {
                    reject(error);
                }
                // Reject any pending requests if the error event happened after spawning.
                this.rejectAllHandlers(error);
            });
            const stderrInterface = node_readline_1.default.createInterface({
                input: this.child.stderr,
                crlfDelay: Infinity,
            });
            stderrInterface.on('line', (line) => {
                let data;
                try {
                    data = JSON.parse(line);
                }
                catch (e) {
                    this.errorLogs += line + '\n';
                    debug(line);
                }
                if (data) {
                    this.handleResponse(data);
                }
            });
            this.child.on('spawn', resolve);
        });
    }
    rejectAllHandlers(error) {
        for (const id of Object.keys(this.handlers)) {
            this.handlers[id].reject(error);
            delete this.handlers[id];
        }
    }
    handleResponse(data) {
        if (data.jsonrpc && data.id) {
            if (typeof data.id !== 'number') {
                throw new Error(`message.id has to be a number. Found value ${data.id}`);
            }
            if (this.handlers[data.id]) {
                if (JsonRpc.isErrorResponse(data)) {
                    const error = new GeneratorError(data.error.message, data.error.code, data.error.data);
                    this.handlers[data.id].reject(error);
                }
                else {
                    this.handlers[data.id].resolve(data.result);
                }
                delete this.handlers[data.id];
            }
        }
    }
    sendMessage(message, callback) {
        if (!this.child) {
            callback(new GeneratorError('Generator process has not started yet'));
            return;
        }
        if (!this.child.stdin.writable) {
            callback(new GeneratorError('Cannot send data to the generator process, process already exited'));
            return;
        }
        this.child.stdin.write(JSON.stringify(message) + '\n', (error) => {
            if (!error) {
                return callback();
            }
            if (error.code === 'EPIPE') {
                // Child process already terminated but we didn't know about it yet on Node.js side, so the `exit` event hasn't
                // been emitted yet, and the `child.stdin.writable` check also passed. We skip this error and let the `exit`
                // event handler reject active requests (including this one).
                return callback();
            }
            callback(error);
        });
    }
    getMessageId() {
        return globalMessageId++;
    }
    stop() {
        if (this.child && !this.child?.killed) {
            // Before `5.10.0` we were not passing explicitly a signal (so using the default `SIGTERM` signal)
            // the "should work with a custom generator" test was failing very often on macOS (in CI) with a timeout for example
            //
            // See https://www.gnu.org/software/libc/manual/html_node/Termination-Signals.html
            // The SIGTERM signal is a generic signal used to cause program termination. Unlike SIGKILL, this signal can be blocked, handled, and ignored. It is the normal way to politely ask a program to terminate.
            // The SIGKILL signal is used to cause immediate program termination. It cannot be handled or ignored, and is therefore always fatal. It is also not possible to block this signal.
            // We send SIGTERM first, and if the process is still alive after 2 seconds, we send SIGKILL
            this.child.kill('SIGTERM');
            const timeoutMs = 2000;
            const intervalMs = 200;
            let interval;
            let timeout;
            // eslint-disable-next-line @typescript-eslint/no-floating-promises
            Promise.race([
                new Promise((resolve) => {
                    timeout = setTimeout(resolve, timeoutMs);
                }),
                new Promise((resolve) => {
                    interval = setInterval(() => {
                        if (this.exited) {
                            return resolve('exited');
                        }
                    }, intervalMs);
                }),
            ])
                .then((result) => {
                if (result !== 'exited') {
                    this.child?.kill('SIGKILL');
                }
            })
                .finally(() => {
                clearInterval(interval);
                clearTimeout(timeout);
            });
        }
    }
    rpcMethod(method, mapResult = (x) => x) {
        return (params) => new Promise((resolve, reject) => {
            if (this.pendingError) {
                reject(this.pendingError);
                return;
            }
            const messageId = this.getMessageId();
            this.handlers[messageId] = {
                resolve: (result) => resolve(mapResult(result)),
                reject,
            };
            this.sendMessage({
                jsonrpc: '2.0',
                method,
                params,
                id: messageId,
            }, (error) => {
                if (error)
                    reject(error);
            });
        });
    }
}
exports.GeneratorProcess = GeneratorProcess;
