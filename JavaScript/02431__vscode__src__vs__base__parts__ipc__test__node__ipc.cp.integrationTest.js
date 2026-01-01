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
const event_js_1 = require("../../../../common/event.js");
const ipc_cp_js_1 = require("../../node/ipc.cp.js");
const testService_js_1 = require("./testService.js");
const network_js_1 = require("../../../../common/network.js");
function createClient() {
    return new ipc_cp_js_1.Client(network_js_1.FileAccess.asFileUri('bootstrap-fork').fsPath, {
        serverName: 'TestServer',
        env: { VSCODE_ESM_ENTRYPOINT: 'vs/base/parts/ipc/test/node/testApp', verbose: true }
    });
}
suite('IPC, Child Process', function () {
    this.slow(2000);
    this.timeout(10000);
    let client;
    let channel;
    let service;
    setup(() => {
        client = createClient();
        channel = client.getChannel('test');
        service = new testService_js_1.TestServiceClient(channel);
    });
    teardown(() => {
        client.dispose();
    });
    test('createChannel', async () => {
        const result = await service.pong('ping');
        assert_1.default.strictEqual(result.incoming, 'ping');
        assert_1.default.strictEqual(result.outgoing, 'pong');
    });
    test('events', async () => {
        const event = event_js_1.Event.toPromise(event_js_1.Event.once(service.onMarco));
        const promise = service.marco();
        const [promiseResult, eventResult] = await Promise.all([promise, event]);
        assert_1.default.strictEqual(promiseResult, 'polo');
        assert_1.default.strictEqual(eventResult.answer, 'polo');
    });
    test('event dispose', async () => {
        let count = 0;
        const disposable = service.onMarco(() => count++);
        const answer = await service.marco();
        assert_1.default.strictEqual(answer, 'polo');
        assert_1.default.strictEqual(count, 1);
        const answer_1 = await service.marco();
        assert_1.default.strictEqual(answer_1, 'polo');
        assert_1.default.strictEqual(count, 2);
        disposable.dispose();
        const answer_2 = await service.marco();
        assert_1.default.strictEqual(answer_2, 'polo');
        assert_1.default.strictEqual(count, 2);
    });
});
