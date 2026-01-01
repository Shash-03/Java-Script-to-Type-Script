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
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const mcpTypes_js_1 = require("../../common/mcpTypes.js");
const assert = __importStar(require("assert"));
const uri_js_1 = require("../../../../../base/common/uri.js");
suite('MCP Types', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('McpResourceURI - round trips', () => {
        const roundTrip = (uri) => {
            const from = mcpTypes_js_1.McpResourceURI.fromServer({ label: '', id: 'my-id' }, uri);
            const to = mcpTypes_js_1.McpResourceURI.toServer(from);
            assert.strictEqual(to.definitionId, 'my-id');
            assert.strictEqual(to.resourceURL.toString(), uri, `expected to round trip ${uri}`);
        };
        roundTrip('file:///path/to/file.txt');
        roundTrip('custom-scheme://my-path/to/resource.txt');
        roundTrip('custom-scheme://my-path');
        roundTrip('custom-scheme://my-path/');
        roundTrip('custom-scheme://my-path/?with=query&params=here');
        roundTrip('custom-scheme:///my-path');
        roundTrip('custom-scheme:///my-path/foo/?with=query&params=here');
    });
    suite('McpServerDefinition.equals', () => {
        const createBasicDefinition = (overrides) => ({
            id: 'test-server',
            label: 'Test Server',
            cacheNonce: 'v1.0.0',
            launch: {
                type: mcpTypes_js_1.McpServerTransportType.Stdio,
                cwd: undefined,
                command: 'test-command',
                args: [],
                env: {},
                envFile: undefined
            },
            ...overrides
        });
        test('returns true for identical definitions', () => {
            const def1 = createBasicDefinition();
            const def2 = createBasicDefinition();
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), true);
        });
        test('returns false when cacheNonce differs', () => {
            const def1 = createBasicDefinition({ cacheNonce: 'v1.0.0' });
            const def2 = createBasicDefinition({ cacheNonce: 'v2.0.0' });
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), false);
        });
        test('returns false when id differs', () => {
            const def1 = createBasicDefinition({ id: 'server-1' });
            const def2 = createBasicDefinition({ id: 'server-2' });
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), false);
        });
        test('returns false when label differs', () => {
            const def1 = createBasicDefinition({ label: 'Server A' });
            const def2 = createBasicDefinition({ label: 'Server B' });
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), false);
        });
        test('returns false when roots differ', () => {
            const def1 = createBasicDefinition({ roots: [uri_js_1.URI.file('/path1')] });
            const def2 = createBasicDefinition({ roots: [uri_js_1.URI.file('/path2')] });
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), false);
        });
        test('returns true when roots are both undefined', () => {
            const def1 = createBasicDefinition({ roots: undefined });
            const def2 = createBasicDefinition({ roots: undefined });
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), true);
        });
        test('returns false when launch differs', () => {
            const def1 = createBasicDefinition({
                launch: {
                    type: mcpTypes_js_1.McpServerTransportType.Stdio,
                    cwd: undefined,
                    command: 'command1',
                    args: [],
                    env: {},
                    envFile: undefined
                }
            });
            const def2 = createBasicDefinition({
                launch: {
                    type: mcpTypes_js_1.McpServerTransportType.Stdio,
                    cwd: undefined,
                    command: 'command2',
                    args: [],
                    env: {},
                    envFile: undefined
                }
            });
            assert.strictEqual(mcpTypes_js_1.McpServerDefinition.equals(def1, def2), false);
        });
    });
});
