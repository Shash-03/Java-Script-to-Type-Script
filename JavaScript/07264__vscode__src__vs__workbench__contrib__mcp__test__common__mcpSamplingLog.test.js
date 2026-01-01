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
const assert = __importStar(require("assert"));
const sinon = __importStar(require("sinon"));
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const workbenchTestServices_js_1 = require("../../../../test/common/workbenchTestServices.js");
const mcpSamplingLog_js_1 = require("../../common/mcpSamplingLog.js");
const arrays_js_1 = require("../../../../../base/common/arrays.js");
suite('MCP - Sampling Log', () => {
    const ds = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const fakeServer = {
        definition: { id: 'testServer' },
        readDefinitions: () => ({
            get: () => ({ collection: { scope: storage_js_1.StorageScope.APPLICATION } }),
        }),
    };
    let log;
    let storage;
    let clock;
    setup(() => {
        storage = ds.add(new workbenchTestServices_js_1.TestStorageService());
        log = ds.add(new mcpSamplingLog_js_1.McpSamplingLog(storage));
        clock = sinon.useFakeTimers();
        clock.setSystemTime(new Date('2023-10-01T00:00:00Z').getTime());
    });
    teardown(() => {
        clock.restore();
    });
    test('logs a single request', async () => {
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'test request' } }], 'test response here', 'foobar9000');
        // storage.testEmitWillSaveState(WillSaveStateReason.NONE);
        await storage.flush();
        assert.deepStrictEqual(storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION), [
            [
                'testServer',
                {
                    head: 19631,
                    bins: [1, 0, 0, 0, 0, 0, 0],
                    lastReqs: [
                        {
                            request: [{ role: 'user', content: { type: 'text', text: 'test request' } }],
                            response: 'test response here',
                            at: 1696118400000,
                            model: 'foobar9000',
                        },
                    ],
                },
            ],
        ]);
    });
    test('logs multiple requests on the same day', async () => {
        // First request
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'first request' } }], 'first response', 'foobar9000');
        // Advance time by a few hours but stay on the same day
        clock.tick(5 * 60 * 60 * 1000); // 5 hours
        // Second request
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'second request' } }], 'second response', 'foobar9000');
        await storage.flush();
        const data = storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION)[0][1];
        // Verify the bin for the current day has 2 requests
        assert.strictEqual(data.bins[0], 2);
        // Verify both requests are in the lastReqs array, with the most recent first
        assert.strictEqual(data.lastReqs.length, 2);
        assert.strictEqual(data.lastReqs[0].request[0].content.text, 'second request');
        assert.strictEqual(data.lastReqs[1].request[0].content.text, 'first request');
    });
    test('shifts bins when adding requests on different days', async () => {
        // First request on day 1
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'day 1 request' } }], 'day 1 response', 'foobar9000');
        // Advance time to the next day
        clock.tick(24 * 60 * 60 * 1000);
        // Second request on day 2
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'day 2 request' } }], 'day 2 response', 'foobar9000');
        await storage.flush();
        const data = storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION)[0][1];
        // Verify the bins: day 2 should have 1 request, day 1 should have 1 request
        assert.strictEqual(data.bins[0], 1); // day 2
        assert.strictEqual(data.bins[1], 1); // day 1
        // Advance time by 5 more days
        clock.tick(5 * 24 * 60 * 60 * 1000);
        // Request on day 7
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'day 7 request' } }], 'day 7 response', 'foobar9000');
        await storage.flush();
        const updatedData = storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION)[0][1];
        // Verify the bins have shifted correctly
        assert.strictEqual(updatedData.bins[0], 1); // day 7
        assert.strictEqual(updatedData.bins[5], 1); // day 2
        assert.strictEqual(updatedData.bins[6], 1); // day 1
    });
    test('limits the number of stored requests', async () => {
        // Add more than the maximum number of requests (Constants.SamplingLastNMessage = 30)
        for (let i = 0; i < 35; i++) {
            log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: `request ${i}` } }], `response ${i}`, 'foobar9000');
        }
        await storage.flush();
        const data = storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION)[0][1];
        // Verify only the last 30 requests are kept
        assert.strictEqual(data.lastReqs.length, 30);
        assert.strictEqual(data.lastReqs[0].request[0].content.text, 'request 34');
        assert.strictEqual(data.lastReqs[29].request[0].content.text, 'request 5');
    });
    test('handles different content types', async () => {
        // Add a request with text content
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'text request' } }], 'text response', 'foobar9000');
        // Add a request with image content
        log.add(fakeServer, [{
                role: 'user',
                content: {
                    type: 'image',
                    data: 'base64data',
                    mimeType: 'image/png'
                }
            }], 'image response', 'foobar9000');
        // Add a request with mixed content
        log.add(fakeServer, [
            { role: 'user', content: { type: 'text', text: 'text and image' } },
            {
                role: 'assistant',
                content: {
                    type: 'image',
                    data: 'base64data',
                    mimeType: 'image/jpeg'
                }
            }
        ], 'mixed response', 'foobar9000');
        await storage.flush();
        const data = storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION)[0][1];
        // Verify all requests are stored correctly
        assert.strictEqual(data.lastReqs.length, 3);
        assert.strictEqual(data.lastReqs[0].request.length, 2); // Mixed content request has 2 messages
        assert.strictEqual((0, arrays_js_1.asArray)(data.lastReqs[1].request[0].content)[0].type, 'image');
        assert.strictEqual((0, arrays_js_1.asArray)(data.lastReqs[2].request[0].content)[0].type, 'text');
    });
    test('handles multiple servers', async () => {
        const fakeServer2 = {
            definition: { id: 'testServer2' },
            readDefinitions: () => ({
                get: () => ({ collection: { scope: storage_js_1.StorageScope.APPLICATION } }),
            }),
        };
        log.add(fakeServer, [{ role: 'user', content: { type: 'text', text: 'server1 request' } }], 'server1 response', 'foobar9000');
        log.add(fakeServer2, [{ role: 'user', content: { type: 'text', text: 'server2 request' } }], 'server2 response', 'foobar9000');
        await storage.flush();
        const storageData = storage.getObject('mcp.sampling.logs', storage_js_1.StorageScope.APPLICATION);
        // Verify both servers have their data stored
        assert.strictEqual(storageData.length, 2);
        assert.strictEqual(storageData[0][0], 'testServer');
        assert.strictEqual(storageData[1][0], 'testServer2');
    });
});
