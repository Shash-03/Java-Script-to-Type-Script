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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http = __importStar(require("http"));
const assert_1 = __importDefault(require("assert"));
const cancellation_js_1 = require("../../../../common/cancellation.js");
const utils_js_1 = require("../../../../test/common/utils.js");
const requestImpl_js_1 = require("../../common/requestImpl.js");
const buffer_js_1 = require("../../../../common/buffer.js");
const timeTravelScheduler_js_1 = require("../../../../test/common/timeTravelScheduler.js");
suite('Request', () => {
    let port;
    let server;
    setup(async () => {
        port = await new Promise((resolvePort, rejectPort) => {
            server = http.createServer((req, res) => {
                if (req.url === '/noreply') {
                    return; // never respond
                }
                res.setHeader('Content-Type', 'application/json');
                if (req.headers['echo-header']) {
                    res.setHeader('echo-header', req.headers['echo-header']);
                }
                const data = [];
                req.on('data', chunk => data.push(chunk));
                req.on('end', () => {
                    res.end(JSON.stringify({
                        method: req.method,
                        url: req.url,
                        data: Buffer.concat(data).toString()
                    }));
                });
            }).listen(0, '127.0.0.1', () => {
                const address = server.address();
                resolvePort(address.port);
            }).on('error', err => {
                rejectPort(err);
            });
        });
    });
    teardown(async () => {
        await new Promise((resolve, reject) => {
            server.close(err => err ? reject(err) : resolve());
        });
    });
    test('GET', async () => {
        const context = await (0, requestImpl_js_1.request)({
            url: `http://127.0.0.1:${port}`,
            headers: {
                'echo-header': 'echo-value'
            }
        }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(context.res.statusCode, 200);
        assert_1.default.strictEqual(context.res.headers['content-type'], 'application/json');
        assert_1.default.strictEqual(context.res.headers['echo-header'], 'echo-value');
        const buffer = await (0, buffer_js_1.streamToBuffer)(context.stream);
        const body = JSON.parse(buffer.toString());
        assert_1.default.strictEqual(body.method, 'GET');
        assert_1.default.strictEqual(body.url, '/');
    });
    test('POST', async () => {
        const context = await (0, requestImpl_js_1.request)({
            type: 'POST',
            url: `http://127.0.0.1:${port}/postpath`,
            data: 'Some data',
        }, cancellation_js_1.CancellationToken.None);
        assert_1.default.strictEqual(context.res.statusCode, 200);
        assert_1.default.strictEqual(context.res.headers['content-type'], 'application/json');
        const buffer = await (0, buffer_js_1.streamToBuffer)(context.stream);
        const body = JSON.parse(buffer.toString());
        assert_1.default.strictEqual(body.method, 'POST');
        assert_1.default.strictEqual(body.url, '/postpath');
        assert_1.default.strictEqual(body.data, 'Some data');
    });
    test('timeout', async () => {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            try {
                await (0, requestImpl_js_1.request)({
                    type: 'GET',
                    url: `http://127.0.0.1:${port}/noreply`,
                    timeout: 123,
                }, cancellation_js_1.CancellationToken.None);
                assert_1.default.fail('Should fail with timeout');
            }
            catch (err) {
                assert_1.default.strictEqual(err.message, 'Fetch timeout: 123ms');
            }
        });
    });
    test('cancel', async () => {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            try {
                const source = new cancellation_js_1.CancellationTokenSource();
                const res = (0, requestImpl_js_1.request)({
                    type: 'GET',
                    url: `http://127.0.0.1:${port}/noreply`,
                }, source.token);
                await new Promise(resolve => setTimeout(resolve, 100));
                source.cancel();
                await res;
                assert_1.default.fail('Should fail with cancellation');
            }
            catch (err) {
                assert_1.default.strictEqual(err.message, 'Canceled');
            }
        });
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
