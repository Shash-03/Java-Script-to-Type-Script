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
const uri_js_1 = require("../../../../../base/common/uri.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const breadcrumbsModel_js_1 = require("../../../../browser/parts/editor/breadcrumbsModel.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const workbenchTestServices_js_1 = require("../../../common/workbenchTestServices.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('Breadcrumb Model', function () {
    let model;
    const workspaceService = new workbenchTestServices_js_1.TestContextService(new testWorkspace_js_1.Workspace('ffff', [new workspace_js_1.WorkspaceFolder({ uri: uri_js_1.URI.parse('foo:/bar/baz/ws'), name: 'ws', index: 0 })]));
    const configService = new class extends testConfigurationService_js_1.TestConfigurationService {
        getValue(...args) {
            if (args[0] === 'breadcrumbs.filePath') {
                return 'on';
            }
            if (args[0] === 'breadcrumbs.symbolPath') {
                return 'on';
            }
            return super.getValue(...args);
        }
        updateValue() {
            return Promise.resolve();
        }
    };
    teardown(function () {
        model.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('only uri, inside workspace', function () {
        model = new breadcrumbsModel_js_1.BreadcrumbsModel(uri_js_1.URI.parse('foo:/bar/baz/ws/some/path/file.ts'), undefined, configService, workspaceService, new class extends (0, mock_js_1.mock)() {
        });
        const elements = model.getElements();
        assert_1.default.strictEqual(elements.length, 3);
        const [one, two, three] = elements;
        assert_1.default.strictEqual(one.kind, files_js_1.FileKind.FOLDER);
        assert_1.default.strictEqual(two.kind, files_js_1.FileKind.FOLDER);
        assert_1.default.strictEqual(three.kind, files_js_1.FileKind.FILE);
        assert_1.default.strictEqual(one.uri.toString(), 'foo:/bar/baz/ws/some');
        assert_1.default.strictEqual(two.uri.toString(), 'foo:/bar/baz/ws/some/path');
        assert_1.default.strictEqual(three.uri.toString(), 'foo:/bar/baz/ws/some/path/file.ts');
    });
    test('display uri matters for FileElement', function () {
        model = new breadcrumbsModel_js_1.BreadcrumbsModel(uri_js_1.URI.parse('foo:/bar/baz/ws/some/PATH/file.ts'), undefined, configService, workspaceService, new class extends (0, mock_js_1.mock)() {
        });
        const elements = model.getElements();
        assert_1.default.strictEqual(elements.length, 3);
        const [one, two, three] = elements;
        assert_1.default.strictEqual(one.kind, files_js_1.FileKind.FOLDER);
        assert_1.default.strictEqual(two.kind, files_js_1.FileKind.FOLDER);
        assert_1.default.strictEqual(three.kind, files_js_1.FileKind.FILE);
        assert_1.default.strictEqual(one.uri.toString(), 'foo:/bar/baz/ws/some');
        assert_1.default.strictEqual(two.uri.toString(), 'foo:/bar/baz/ws/some/PATH');
        assert_1.default.strictEqual(three.uri.toString(), 'foo:/bar/baz/ws/some/PATH/file.ts');
    });
    test('only uri, outside workspace', function () {
        model = new breadcrumbsModel_js_1.BreadcrumbsModel(uri_js_1.URI.parse('foo:/outside/file.ts'), undefined, configService, workspaceService, new class extends (0, mock_js_1.mock)() {
        });
        const elements = model.getElements();
        assert_1.default.strictEqual(elements.length, 2);
        const [one, two] = elements;
        assert_1.default.strictEqual(one.kind, files_js_1.FileKind.FOLDER);
        assert_1.default.strictEqual(two.kind, files_js_1.FileKind.FILE);
        assert_1.default.strictEqual(one.uri.toString(), 'foo:/outside');
        assert_1.default.strictEqual(two.uri.toString(), 'foo:/outside/file.ts');
    });
});
