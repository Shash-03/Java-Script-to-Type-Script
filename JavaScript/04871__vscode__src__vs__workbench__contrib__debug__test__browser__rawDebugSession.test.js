"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const rawDebugSession_js_1 = require("../../browser/rawDebugSession.js");
const mockDebug_js_1 = require("../common/mockDebug.js");
suite('RawDebugSession', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function createTestObjects() {
        const debugAdapter = new mockDebug_js_1.MockDebugAdapter();
        const dbgr = (0, mock_js_1.mockObject)()({
            type: 'mock-debug'
        });
        const session = new rawDebugSession_js_1.RawDebugSession(debugAdapter, 
        // eslint-disable-next-line local/code-no-any-casts
        dbgr, 'sessionId', 'name', new ((0, mock_js_1.mock)()), new ((0, mock_js_1.mock)()), new ((0, mock_js_1.mock)()), new ((0, mock_js_1.mock)()));
        disposables.add(session);
        disposables.add(debugAdapter);
        return { debugAdapter, dbgr };
    }
    test('handles startDebugging request success', async () => {
        const { debugAdapter, dbgr } = createTestObjects();
        dbgr.startDebugging.returns(Promise.resolve(true));
        debugAdapter.sendRequestBody('startDebugging', {
            request: 'launch',
            configuration: {
                type: 'some-other-type'
            }
        });
        const response = await debugAdapter.waitForResponseFromClient('startDebugging');
        assert_1.default.strictEqual(response.command, 'startDebugging');
        assert_1.default.strictEqual(response.success, true);
    });
    test('handles startDebugging request failure', async () => {
        const { debugAdapter, dbgr } = createTestObjects();
        dbgr.startDebugging.returns(Promise.resolve(false));
        debugAdapter.sendRequestBody('startDebugging', {
            request: 'launch',
            configuration: {
                type: 'some-other-type'
            }
        });
        const response = await debugAdapter.waitForResponseFromClient('startDebugging');
        assert_1.default.strictEqual(response.command, 'startDebugging');
        assert_1.default.strictEqual(response.success, false);
    });
});
