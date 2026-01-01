"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generatorHandler = generatorHandler;
const node_readline_1 = __importDefault(require("node:readline"));
function generatorHandler(handler) {
    const stdinInterface = node_readline_1.default.createInterface({
        input: process.stdin,
        crlfDelay: Infinity,
    });
    stdinInterface.on('line', async (line) => {
        const json = JSON.parse(line);
        if (json.method === 'generate' && json.params) {
            try {
                const result = await handler.onGenerate(json.params);
                respond({
                    jsonrpc: '2.0',
                    result: result,
                    id: json.id,
                });
            }
            catch (_e) {
                const e = _e;
                respond({
                    jsonrpc: '2.0',
                    error: {
                        code: -32000,
                        message: e.message,
                        data: {
                            stack: e.stack,
                        },
                    },
                    id: json.id,
                });
            }
        }
        if (json.method === 'getManifest') {
            if (handler.onManifest) {
                try {
                    const manifest = await handler.onManifest(json.params);
                    respond({
                        jsonrpc: '2.0',
                        result: {
                            manifest,
                        },
                        id: json.id,
                    });
                }
                catch (_e) {
                    const e = _e;
                    respond({
                        jsonrpc: '2.0',
                        error: {
                            code: -32000,
                            message: e.message,
                            data: {
                                stack: e.stack,
                            },
                        },
                        id: json.id,
                    });
                }
            }
            else {
                respond({
                    jsonrpc: '2.0',
                    result: {
                        manifest: null,
                    },
                    id: json.id,
                });
            }
        }
    });
    process.stdin.resume();
}
function respond(response) {
    process.stderr.write(JSON.stringify(response) + '\n');
}
