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
const assert_1 = __importDefault(require("assert"));
const event_js_1 = require("../../../../../base/common/event.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const explorerModel_js_1 = require("../../common/explorerModel.js");
const explorerView_js_1 = require("../../browser/views/explorerView.js");
const colorRegistry_js_1 = require("../../../../../platform/theme/common/colorRegistry.js");
const explorerViewer_js_1 = require("../../browser/views/explorerViewer.js");
const dom = __importStar(require("../../../../../base/browser/dom.js"));
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const explorerDecorationsProvider_js_1 = require("../../browser/views/explorerDecorationsProvider.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const workbenchTestServices_js_1 = require("../../../../test/common/workbenchTestServices.js");
suite('Files - ExplorerView', () => {
    const $ = dom.$;
    const ds = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const fileService = new workbenchTestServices_js_1.TestFileService();
    const configService = new testConfigurationService_js_1.TestConfigurationService();
    function createStat(path, name, isFolder, hasChildren, size, mtime, isSymLink = false, isUnknown = false) {
        return new explorerModel_js_1.ExplorerItem(utils_js_1.toResource.call(this, path), fileService, configService, workbenchTestServices_js_1.NullFilesConfigurationService, undefined, isFolder, isSymLink, false, false, name, mtime, isUnknown);
    }
    test('getContext', async function () {
        const d = new Date().getTime();
        const s1 = createStat.call(this, '/', '/', true, false, 8096, d);
        const s2 = createStat.call(this, '/path', 'path', true, false, 8096, d);
        const s3 = createStat.call(this, '/path/to', 'to', true, false, 8096, d);
        const s4 = createStat.call(this, '/path/to/stat', 'stat', false, false, 8096, d);
        const noNavigationController = { getCompressedNavigationController: (stat) => undefined };
        assert_1.default.deepStrictEqual((0, explorerView_js_1.getContext)([s1], [s2, s3, s4], true, noNavigationController), [s2, s3, s4]);
        assert_1.default.deepStrictEqual((0, explorerView_js_1.getContext)([s1], [s1, s3, s4], true, noNavigationController), [s1, s3, s4]);
        assert_1.default.deepStrictEqual((0, explorerView_js_1.getContext)([s1], [s3, s1, s4], false, noNavigationController), [s1]);
        assert_1.default.deepStrictEqual((0, explorerView_js_1.getContext)([], [s3, s1, s4], false, noNavigationController), []);
        assert_1.default.deepStrictEqual((0, explorerView_js_1.getContext)([], [s3, s1, s4], true, noNavigationController), [s3, s1, s4]);
    });
    test('decoration provider', async function () {
        const d = new Date().getTime();
        const s1 = createStat.call(this, '/path', 'path', true, false, 8096, d);
        s1.error = new Error('A test error');
        const s2 = createStat.call(this, '/path/to', 'to', true, false, 8096, d, true);
        const s3 = createStat.call(this, '/path/to/stat', 'stat', false, false, 8096, d);
        assert_1.default.strictEqual((0, explorerDecorationsProvider_js_1.provideDecorations)(s3), undefined);
        assert_1.default.deepStrictEqual((0, explorerDecorationsProvider_js_1.provideDecorations)(s2), {
            tooltip: 'Symbolic Link',
            letter: '\u2937'
        });
        assert_1.default.deepStrictEqual((0, explorerDecorationsProvider_js_1.provideDecorations)(s1), {
            tooltip: 'Unable to resolve workspace folder (A test error)',
            letter: '!',
            color: colorRegistry_js_1.listInvalidItemForeground
        });
        const unknown = createStat.call(this, '/path/to/stat', 'stat', false, false, 8096, d, false, true);
        assert_1.default.deepStrictEqual((0, explorerDecorationsProvider_js_1.provideDecorations)(unknown), {
            tooltip: 'Unknown File Type',
            letter: '?'
        });
    });
    test('compressed navigation controller', async function () {
        const container = $('.file');
        const label = $('.label');
        const labelName1 = $('.label-name');
        const labelName2 = $('.label-name');
        const labelName3 = $('.label-name');
        const d = new Date().getTime();
        const s1 = createStat.call(this, '/path', 'path', true, false, 8096, d);
        const s2 = createStat.call(this, '/path/to', 'to', true, false, 8096, d);
        const s3 = createStat.call(this, '/path/to/stat', 'stat', false, false, 8096, d);
        dom.append(container, label);
        dom.append(label, labelName1);
        dom.append(label, labelName2);
        dom.append(label, labelName3);
        const emitter = new event_js_1.Emitter();
        const navigationController = new explorerViewer_js_1.CompressedNavigationController('id', [s1, s2, s3], {
            container,
            templateDisposables: ds.add(new lifecycle_js_1.DisposableStore()),
            elementDisposables: ds.add(new lifecycle_js_1.DisposableStore()),
            contribs: [],
            // eslint-disable-next-line local/code-no-any-casts
            label: {
                container: label,
                onDidRender: emitter.event
            },
        }, 1, false);
        ds.add(navigationController);
        assert_1.default.strictEqual(navigationController.count, 3);
        assert_1.default.strictEqual(navigationController.index, 2);
        assert_1.default.strictEqual(navigationController.current, s3);
        navigationController.next();
        assert_1.default.strictEqual(navigationController.current, s3);
        navigationController.previous();
        assert_1.default.strictEqual(navigationController.current, s2);
        navigationController.previous();
        assert_1.default.strictEqual(navigationController.current, s1);
        navigationController.previous();
        assert_1.default.strictEqual(navigationController.current, s1);
        navigationController.last();
        assert_1.default.strictEqual(navigationController.current, s3);
        navigationController.first();
        assert_1.default.strictEqual(navigationController.current, s1);
        navigationController.setIndex(1);
        assert_1.default.strictEqual(navigationController.current, s2);
        navigationController.setIndex(44);
        assert_1.default.strictEqual(navigationController.current, s2);
    });
});
