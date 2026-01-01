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
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const mock_js_1 = require("../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extHostApiDeprecationService_js_1 = require("../../common/extHostApiDeprecationService.js");
const extHostWebview_js_1 = require("../../common/extHostWebview.js");
const extHostWebviewPanels_js_1 = require("../../common/extHostWebviewPanels.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const webview_js_1 = require("../../../contrib/webview/common/webview.js");
suite('ExtHostWebview', () => {
    let disposables;
    let rpcProtocol;
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        const shape = createNoopMainThreadWebviews();
        rpcProtocol = (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)(shape);
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    function createWebview(rpcProtocol, remoteAuthority) {
        const extHostWebviews = disposables.add(new extHostWebview_js_1.ExtHostWebviews(rpcProtocol, {
            authority: remoteAuthority,
            isRemote: !!remoteAuthority,
        }, undefined, new log_js_1.NullLogService(), extHostApiDeprecationService_js_1.NullApiDeprecationService));
        const extHostWebviewPanels = disposables.add(new extHostWebviewPanels_js_1.ExtHostWebviewPanels(rpcProtocol, extHostWebviews, undefined));
        return disposables.add(extHostWebviewPanels.createWebviewPanel({
            extensionLocation: uri_js_1.URI.from({
                scheme: remoteAuthority ? network_js_1.Schemas.vscodeRemote : network_js_1.Schemas.file,
                authority: remoteAuthority,
                path: '/ext/path',
            })
        }, 'type', 'title', 1, {}));
    }
    test('Cannot register multiple serializers for the same view type', async () => {
        const viewType = 'view.type';
        const extHostWebviews = disposables.add(new extHostWebview_js_1.ExtHostWebviews(rpcProtocol, { authority: undefined, isRemote: false }, undefined, new log_js_1.NullLogService(), extHostApiDeprecationService_js_1.NullApiDeprecationService));
        const extHostWebviewPanels = disposables.add(new extHostWebviewPanels_js_1.ExtHostWebviewPanels(rpcProtocol, extHostWebviews, undefined));
        let lastInvokedDeserializer = undefined;
        class NoopSerializer {
            async deserializeWebviewPanel(webview, _state) {
                lastInvokedDeserializer = this;
                disposables.add(webview);
            }
        }
        const extension = {};
        const serializerA = new NoopSerializer();
        const serializerB = new NoopSerializer();
        const serializerARegistration = extHostWebviewPanels.registerWebviewPanelSerializer(extension, viewType, serializerA);
        await extHostWebviewPanels.$deserializeWebviewPanel('x', viewType, {
            title: 'title',
            state: {},
            panelOptions: {},
            webviewOptions: {},
            active: true,
        }, 0);
        assert_1.default.strictEqual(lastInvokedDeserializer, serializerA);
        assert_1.default.throws(() => disposables.add(extHostWebviewPanels.registerWebviewPanelSerializer(extension, viewType, serializerB)), 'Should throw when registering two serializers for the same view');
        serializerARegistration.dispose();
        disposables.add(extHostWebviewPanels.registerWebviewPanelSerializer(extension, viewType, serializerB));
        await extHostWebviewPanels.$deserializeWebviewPanel('x', viewType, {
            title: 'title',
            state: {},
            panelOptions: {},
            webviewOptions: {},
            active: true,
        }, 0);
        assert_1.default.strictEqual(lastInvokedDeserializer, serializerB);
    });
    test('asWebviewUri for local file paths', () => {
        const webview = createWebview(rpcProtocol, /* remoteAuthority */ undefined);
        assert_1.default.strictEqual((webview.webview.asWebviewUri(uri_js_1.URI.parse('file:///Users/codey/file.html')).toString()), `https://file%2B.vscode-resource.${webview_js_1.webviewResourceBaseHost}/Users/codey/file.html`, 'Unix basic');
        assert_1.default.strictEqual((webview.webview.asWebviewUri(uri_js_1.URI.parse('file:///Users/codey/file.html#frag')).toString()), `https://file%2B.vscode-resource.${webview_js_1.webviewResourceBaseHost}/Users/codey/file.html#frag`, 'Unix should preserve fragment');
        assert_1.default.strictEqual((webview.webview.asWebviewUri(uri_js_1.URI.parse('file:///Users/codey/f%20ile.html')).toString()), `https://file%2B.vscode-resource.${webview_js_1.webviewResourceBaseHost}/Users/codey/f%20ile.html`, 'Unix with encoding');
        assert_1.default.strictEqual((webview.webview.asWebviewUri(uri_js_1.URI.parse('file://localhost/Users/codey/file.html')).toString()), `https://file%2Blocalhost.vscode-resource.${webview_js_1.webviewResourceBaseHost}/Users/codey/file.html`, 'Unix should preserve authority');
        assert_1.default.strictEqual((webview.webview.asWebviewUri(uri_js_1.URI.parse('file:///c:/codey/file.txt')).toString()), `https://file%2B.vscode-resource.${webview_js_1.webviewResourceBaseHost}/c%3A/codey/file.txt`, 'Windows C drive');
    });
    test('asWebviewUri for remote file paths', () => {
        const webview = createWebview(rpcProtocol, /* remoteAuthority */ 'remote');
        assert_1.default.strictEqual((webview.webview.asWebviewUri(uri_js_1.URI.parse('file:///Users/codey/file.html')).toString()), `https://vscode-remote%2Bremote.vscode-resource.${webview_js_1.webviewResourceBaseHost}/Users/codey/file.html`, 'Unix basic');
    });
    test('asWebviewUri for remote with / and + in name', () => {
        const webview = createWebview(rpcProtocol, /* remoteAuthority */ 'remote');
        const authority = 'ssh-remote+localhost=foo/bar';
        const sourceUri = uri_js_1.URI.from({
            scheme: 'vscode-remote',
            authority: authority,
            path: '/Users/cody/x.png'
        });
        const webviewUri = webview.webview.asWebviewUri(sourceUri);
        assert_1.default.strictEqual(webviewUri.toString(), `https://vscode-remote%2Bssh-002dremote-002blocalhost-003dfoo-002fbar.vscode-resource.vscode-cdn.net/Users/cody/x.png`, 'Check transform');
        assert_1.default.strictEqual((0, webview_js_1.decodeAuthority)(webviewUri.authority), `vscode-remote+${authority}.vscode-resource.vscode-cdn.net`, 'Check decoded authority');
    });
    test('asWebviewUri for remote with port in name', () => {
        const webview = createWebview(rpcProtocol, /* remoteAuthority */ 'remote');
        const authority = 'localhost:8080';
        const sourceUri = uri_js_1.URI.from({
            scheme: 'vscode-remote',
            authority: authority,
            path: '/Users/cody/x.png'
        });
        const webviewUri = webview.webview.asWebviewUri(sourceUri);
        assert_1.default.strictEqual(webviewUri.toString(), `https://vscode-remote%2Blocalhost-003a8080.vscode-resource.vscode-cdn.net/Users/cody/x.png`, 'Check transform');
        assert_1.default.strictEqual((0, webview_js_1.decodeAuthority)(webviewUri.authority), `vscode-remote+${authority}.vscode-resource.vscode-cdn.net`, 'Check decoded authority');
    });
});
function createNoopMainThreadWebviews() {
    return new class extends (0, mock_js_1.mock)() {
        $disposeWebview() { }
        $createWebviewPanel() { }
        $registerSerializer() { }
        $unregisterSerializer() { }
    };
}
