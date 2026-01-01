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
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const sinon = __importStar(require("sinon"));
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const searchModel_js_1 = require("../../browser/searchTreeModel/searchModel.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const search_js_1 = require("../../../../services/search/common/search.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const modelService_js_1 = require("../../../../../editor/common/services/modelService.js");
const model_js_1 = require("../../../../../editor/common/services/model.js");
const replace_js_1 = require("../../browser/replace.js");
const themeService_js_1 = require("../../../../../platform/theme/common/themeService.js");
const testThemeService_js_1 = require("../../../../../platform/theme/test/common/testThemeService.js");
const uriIdentity_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentity.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const label_js_1 = require("../../../../../platform/label/common/label.js");
const mockLabelService_js_1 = require("../../../../services/label/test/common/mockLabelService.js");
const notebookEditorService_js_1 = require("../../../notebook/browser/services/notebookEditorService.js");
const editorGroupsService_js_1 = require("../../../../services/editor/common/editorGroupsService.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const notebookEditorServiceImpl_js_1 = require("../../../notebook/browser/services/notebookEditorServiceImpl.js");
const notebookCommon_js_1 = require("../../../notebook/common/notebookCommon.js");
const searchTestCommon_js_1 = require("./searchTestCommon.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const editorService_js_1 = require("../../../../services/editor/common/editorService.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const notebookSearchModel_js_1 = require("../../browser/notebookSearch/notebookSearchModel.js");
const searchTreeCommon_js_1 = require("../../browser/searchTreeModel/searchTreeCommon.js");
const folderMatch_js_1 = require("../../browser/searchTreeModel/folderMatch.js");
const searchResult_js_1 = require("../../browser/searchTreeModel/searchResult.js");
const match_js_1 = require("../../browser/searchTreeModel/match.js");
const lineOneRange = new search_js_1.OneLineRange(1, 0, 1);
suite('SearchResult', () => {
    let instantiationService;
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
        instantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        instantiationService.stub(model_js_1.IModelService, stubModelService(instantiationService));
        instantiationService.stub(notebookEditorService_js_1.INotebookEditorService, stubNotebookEditorService(instantiationService));
        const fileService = new fileService_js_1.FileService(new log_js_1.NullLogService());
        store.add(fileService);
        const uriIdentityService = new uriIdentityService_js_1.UriIdentityService(fileService);
        store.add(uriIdentityService);
        instantiationService.stub(uriIdentity_js_1.IUriIdentityService, uriIdentityService);
        instantiationService.stubPromise(replace_js_1.IReplaceService, {});
        instantiationService.stub(replace_js_1.IReplaceService, 'replace', () => Promise.resolve(null));
        instantiationService.stub(label_js_1.ILabelService, new mockLabelService_js_1.MockLabelService());
        instantiationService.stub(log_js_1.ILogService, new log_js_1.NullLogService());
    });
    teardown(() => {
        instantiationService.dispose();
    });
    test('Line Match', function () {
        const fileMatch = aFileMatch('folder/file.txt', null);
        const lineMatch = new match_js_1.MatchImpl(fileMatch, ['0 foo bar'], new search_js_1.OneLineRange(0, 2, 5), new search_js_1.OneLineRange(1, 0, 5), false);
        assert_1.default.strictEqual(lineMatch.text(), '0 foo bar');
        assert_1.default.strictEqual(lineMatch.range().startLineNumber, 2);
        assert_1.default.strictEqual(lineMatch.range().endLineNumber, 2);
        assert_1.default.strictEqual(lineMatch.range().startColumn, 1);
        assert_1.default.strictEqual(lineMatch.range().endColumn, 6);
        assert_1.default.strictEqual(lineMatch.id(), searchTreeCommon_js_1.MATCH_PREFIX + 'file:///folder/file.txt>[2,1 -> 2,6]foo');
        assert_1.default.strictEqual(lineMatch.fullMatchText(), 'foo');
        assert_1.default.strictEqual(lineMatch.fullMatchText(true), '0 foo bar');
    });
    test('Line Match - Remove', function () {
        const fileMatch = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo bar', new search_js_1.OneLineRange(1, 0, 3)));
        const lineMatch = fileMatch.matches()[0];
        fileMatch.remove(lineMatch);
        assert_1.default.strictEqual(fileMatch.matches().length, 0);
    });
    test('File Match', function () {
        let fileMatch = aFileMatch('folder/file.txt', aSearchResult());
        assert_1.default.strictEqual(fileMatch.matches().length, 0);
        assert_1.default.strictEqual(fileMatch.resource.toString(), 'file:///folder/file.txt');
        assert_1.default.strictEqual(fileMatch.name(), 'file.txt');
        fileMatch = aFileMatch('file.txt', aSearchResult());
        assert_1.default.strictEqual(fileMatch.matches().length, 0);
        assert_1.default.strictEqual(fileMatch.resource.toString(), 'file:///file.txt');
        assert_1.default.strictEqual(fileMatch.name(), 'file.txt');
    });
    test('File Match: Select an existing match', function () {
        const testObject = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo', new search_js_1.OneLineRange(1, 0, 3)), new search_js_1.TextSearchMatch('bar', new search_js_1.OneLineRange(1, 5, 3)));
        testObject.setSelectedMatch(testObject.matches()[0]);
        assert_1.default.strictEqual(testObject.matches()[0], testObject.getSelectedMatch());
    });
    test('File Match: Select non existing match', function () {
        const testObject = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo', new search_js_1.OneLineRange(1, 0, 3)), new search_js_1.TextSearchMatch('bar', new search_js_1.OneLineRange(1, 5, 3)));
        const target = testObject.matches()[0];
        testObject.remove(target);
        testObject.setSelectedMatch(target);
        assert_1.default.strictEqual(testObject.getSelectedMatch(), null);
    });
    test('File Match: isSelected return true for selected match', function () {
        const testObject = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo', new search_js_1.OneLineRange(1, 0, 3)), new search_js_1.TextSearchMatch('bar', new search_js_1.OneLineRange(1, 5, 3)));
        const target = testObject.matches()[0];
        testObject.setSelectedMatch(target);
        assert_1.default.ok(testObject.isMatchSelected(target));
    });
    test('File Match: isSelected return false for un-selected match', function () {
        const testObject = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo', new search_js_1.OneLineRange(1, 0, 3)), new search_js_1.TextSearchMatch('bar', new search_js_1.OneLineRange(1, 5, 3)));
        testObject.setSelectedMatch(testObject.matches()[0]);
        assert_1.default.ok(!testObject.isMatchSelected(testObject.matches()[1]));
    });
    test('File Match: unselect', function () {
        const testObject = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo', new search_js_1.OneLineRange(1, 0, 3)), new search_js_1.TextSearchMatch('bar', new search_js_1.OneLineRange(1, 5, 3)));
        testObject.setSelectedMatch(testObject.matches()[0]);
        testObject.setSelectedMatch(null);
        assert_1.default.strictEqual(null, testObject.getSelectedMatch());
    });
    test('File Match: unselect when not selected', function () {
        const testObject = aFileMatch('folder/file.txt', aSearchResult(), new search_js_1.TextSearchMatch('foo', new search_js_1.OneLineRange(1, 0, 3)), new search_js_1.TextSearchMatch('bar', new search_js_1.OneLineRange(1, 5, 3)));
        testObject.setSelectedMatch(null);
        assert_1.default.strictEqual(null, testObject.getSelectedMatch());
    });
    test('Match -> FileMatch -> SearchResult hierarchy exists', function () {
        const searchModel = instantiationService.createInstance(searchModel_js_1.SearchModelImpl);
        store.add(searchModel);
        const searchResult = instantiationService.createInstance(searchResult_js_1.SearchResultImpl, searchModel);
        store.add(searchResult);
        const fileMatch = aFileMatch('far/boo', searchResult);
        const lineMatch = new match_js_1.MatchImpl(fileMatch, ['foo bar'], new search_js_1.OneLineRange(0, 0, 3), new search_js_1.OneLineRange(1, 0, 3), false);
        (0, assert_1.default)(lineMatch.parent() === fileMatch);
        (0, assert_1.default)(fileMatch.parent() === searchResult.folderMatches()[0]);
    });
    test('Adding a raw match will add a file match with line matches', function () {
        const testObject = aSearchResult();
        const target = [aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 1, 4)), new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 4, 11)), new search_js_1.TextSearchMatch('preview 2', lineOneRange))];
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, target);
        assert_1.default.strictEqual(3, testObject.count());
        const actual = testObject.matches();
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.strictEqual(uri_js_1.URI.file(`${(0, searchTestCommon_js_1.getRootName)()}/1`).toString(), actual[0].resource.toString());
        const actuaMatches = actual[0].matches();
        assert_1.default.strictEqual(3, actuaMatches.length);
        assert_1.default.strictEqual('preview 1', actuaMatches[0].text());
        assert_1.default.ok(new range_js_1.Range(2, 2, 2, 5).equalsRange(actuaMatches[0].range()));
        assert_1.default.strictEqual('preview 1', actuaMatches[1].text());
        assert_1.default.ok(new range_js_1.Range(2, 5, 2, 12).equalsRange(actuaMatches[1].range()));
        assert_1.default.strictEqual('preview 2', actuaMatches[2].text());
        assert_1.default.ok(new range_js_1.Range(2, 1, 2, 2).equalsRange(actuaMatches[2].range()));
    });
    test('Adding multiple raw matches', function () {
        const testObject = aSearchResult();
        const target = [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 1, 4)), new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 4, 11))),
            aRawMatch('/2', new search_js_1.TextSearchMatch('preview 2', lineOneRange))
        ];
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, target);
        assert_1.default.strictEqual(3, testObject.count());
        const actual = testObject.matches();
        assert_1.default.strictEqual(2, actual.length);
        assert_1.default.strictEqual(uri_js_1.URI.file(`${(0, searchTestCommon_js_1.getRootName)()}/1`).toString(), actual[0].resource.toString());
        let actuaMatches = actual[0].matches();
        assert_1.default.strictEqual(2, actuaMatches.length);
        assert_1.default.strictEqual('preview 1', actuaMatches[0].text());
        assert_1.default.ok(new range_js_1.Range(2, 2, 2, 5).equalsRange(actuaMatches[0].range()));
        assert_1.default.strictEqual('preview 1', actuaMatches[1].text());
        assert_1.default.ok(new range_js_1.Range(2, 5, 2, 12).equalsRange(actuaMatches[1].range()));
        actuaMatches = actual[1].matches();
        assert_1.default.strictEqual(1, actuaMatches.length);
        assert_1.default.strictEqual('preview 2', actuaMatches[0].text());
        assert_1.default.ok(new range_js_1.Range(2, 1, 2, 2).equalsRange(actuaMatches[0].range()));
    });
    test('Test that notebook matches get added correctly', function () {
        const testObject = aSearchResult();
        const cell1 = { cellKind: notebookCommon_js_1.CellKind.Code };
        const cell2 = { cellKind: notebookCommon_js_1.CellKind.Code };
        sinon.stub(notebookSearchModel_js_1.CellMatch.prototype, 'addContext');
        const addFileMatch = sinon.spy(folderMatch_js_1.FolderMatchImpl.prototype, 'addFileMatch');
        const fileMatch1 = aRawFileMatchWithCells('/1', {
            cell: cell1,
            index: 0,
            contentResults: [
                new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 1, 4)),
            ],
            webviewResults: [
                new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 4, 11)),
                new search_js_1.TextSearchMatch('preview 2', lineOneRange)
            ]
        });
        const fileMatch2 = aRawFileMatchWithCells('/2', {
            cell: cell2,
            index: 0,
            contentResults: [
                new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 1, 4)),
            ],
            webviewResults: [
                new search_js_1.TextSearchMatch('preview 1', new search_js_1.OneLineRange(1, 4, 11)),
                new search_js_1.TextSearchMatch('preview 2', lineOneRange)
            ]
        });
        const target = [fileMatch1, fileMatch2];
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, target);
        assert_1.default.strictEqual(6, testObject.count());
        assert_1.default.deepStrictEqual(fileMatch1.cellResults[0].contentResults, addFileMatch.getCall(0).args[0][0].cellResults[0].contentResults);
        assert_1.default.deepStrictEqual(fileMatch1.cellResults[0].webviewResults, addFileMatch.getCall(0).args[0][0].cellResults[0].webviewResults);
        assert_1.default.deepStrictEqual(fileMatch2.cellResults[0].contentResults, addFileMatch.getCall(0).args[0][1].cellResults[0].contentResults);
        assert_1.default.deepStrictEqual(fileMatch2.cellResults[0].webviewResults, addFileMatch.getCall(0).args[0][1].cellResults[0].webviewResults);
    });
    test('Dispose disposes matches', function () {
        const target1 = sinon.spy();
        const target2 = sinon.spy();
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange)),
            aRawMatch('/2', new search_js_1.TextSearchMatch('preview 2', lineOneRange))
        ]);
        store.add(testObject.matches()[0].onDispose(target1));
        store.add(testObject.matches()[1].onDispose(target2));
        testObject.dispose();
        assert_1.default.ok(testObject.isEmpty());
        assert_1.default.ok(target1.calledOnce);
        assert_1.default.ok(target2.calledOnce);
    });
    test('remove triggers change event', function () {
        const target = sinon.spy();
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange))
        ]);
        const objectToRemove = testObject.matches()[0];
        store.add(testObject.onChange(target));
        testObject.remove(objectToRemove);
        assert_1.default.ok(target.calledOnce);
        assert_1.default.deepStrictEqual([{ elements: [objectToRemove], removed: true }], target.args[0]);
    });
    test('remove array triggers change event', function () {
        const target = sinon.spy();
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange)),
            aRawMatch('/2', new search_js_1.TextSearchMatch('preview 2', lineOneRange))
        ]);
        const arrayToRemove = testObject.matches();
        store.add(testObject.onChange(target));
        testObject.remove(arrayToRemove);
        assert_1.default.ok(target.calledOnce);
        assert_1.default.deepStrictEqual([{ elements: arrayToRemove, removed: true }], target.args[0]);
    });
    test('Removing all line matches and adding back will add file back to result', function () {
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange))
        ]);
        const target = testObject.matches()[0];
        const matchToRemove = target.matches()[0];
        target.remove(matchToRemove);
        assert_1.default.ok(testObject.isEmpty());
        target.add(matchToRemove, true);
        assert_1.default.strictEqual(1, testObject.fileCount());
        assert_1.default.strictEqual(target, testObject.matches()[0]);
    });
    test('replace should remove the file match', function () {
        const voidPromise = Promise.resolve(null);
        instantiationService.stub(replace_js_1.IReplaceService, 'replace', voidPromise);
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange))
        ]);
        testObject.replace(testObject.matches()[0]);
        return voidPromise.then(() => assert_1.default.ok(testObject.isEmpty()));
    });
    test('replace should trigger the change event', function () {
        const target = sinon.spy();
        const voidPromise = Promise.resolve(null);
        instantiationService.stub(replace_js_1.IReplaceService, 'replace', voidPromise);
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange))
        ]);
        store.add(testObject.onChange(target));
        const objectToRemove = testObject.matches()[0];
        testObject.replace(objectToRemove);
        return voidPromise.then(() => {
            assert_1.default.ok(target.calledOnce);
            assert_1.default.deepStrictEqual([{ elements: [objectToRemove], removed: true }], target.args[0]);
        });
    });
    test('replaceAll should remove all file matches', function () {
        const voidPromise = Promise.resolve(null);
        instantiationService.stubPromise(replace_js_1.IReplaceService, 'replace', voidPromise);
        const testObject = aSearchResult();
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/1', new search_js_1.TextSearchMatch('preview 1', lineOneRange)),
            aRawMatch('/2', new search_js_1.TextSearchMatch('preview 2', lineOneRange))
        ]);
        testObject.replaceAll(null);
        return voidPromise.then(() => assert_1.default.ok(testObject.isEmpty()));
    });
    test('batchRemove should trigger the onChange event correctly', function () {
        const target = sinon.spy();
        const testObject = getPopulatedSearchResult();
        const folderMatch = testObject.folderMatches()[0];
        const fileMatch = testObject.folderMatches()[1].allDownstreamFileMatches()[0];
        const match = testObject.folderMatches()[1].allDownstreamFileMatches()[1].matches()[0];
        const arrayToRemove = [folderMatch, fileMatch, match];
        const expectedArrayResult = folderMatch.allDownstreamFileMatches().concat([fileMatch, match.parent()]);
        store.add(testObject.onChange(target));
        testObject.batchRemove(arrayToRemove);
        assert_1.default.ok(target.calledOnce);
        assert_1.default.deepStrictEqual([{ elements: expectedArrayResult, removed: true, added: false }], target.args[0]);
    });
    test('batchReplace should trigger the onChange event correctly', async function () {
        const replaceSpy = sinon.spy();
        instantiationService.stub(replace_js_1.IReplaceService, 'replace', (arg) => {
            if (Array.isArray(arg)) {
                replaceSpy(arg[0]);
            }
            else {
                replaceSpy(arg);
            }
            return Promise.resolve();
        });
        const target = sinon.spy();
        const testObject = getPopulatedSearchResult();
        const folderMatch = testObject.folderMatches()[0];
        const fileMatch = testObject.folderMatches()[1].allDownstreamFileMatches()[0];
        const match = testObject.folderMatches()[1].allDownstreamFileMatches()[1].matches()[0];
        const firstExpectedMatch = folderMatch.allDownstreamFileMatches()[0];
        const arrayToRemove = [folderMatch, fileMatch, match];
        store.add(testObject.onChange(target));
        await testObject.batchReplace(arrayToRemove);
        assert_1.default.ok(target.calledOnce);
        sinon.assert.calledThrice(replaceSpy);
        sinon.assert.calledWith(replaceSpy.firstCall, firstExpectedMatch);
        sinon.assert.calledWith(replaceSpy.secondCall, fileMatch);
        sinon.assert.calledWith(replaceSpy.thirdCall, match);
    });
    test('Creating a model with nested folders should create the correct structure', function () {
        const testObject = getPopulatedSearchResultForTreeTesting();
        const root0 = testObject.folderMatches()[0];
        const root1 = testObject.folderMatches()[1];
        const root2 = testObject.folderMatches()[2];
        const root3 = testObject.folderMatches()[3];
        const root0DownstreamFiles = root0.allDownstreamFileMatches();
        assert_1.default.deepStrictEqual(root0DownstreamFiles, [...root0.fileMatchesIterator(), ...getFolderMatchAtIndex(root0, 0).fileMatchesIterator()]);
        assert_1.default.deepStrictEqual(getFolderMatchAtIndex(root0, 0).allDownstreamFileMatches(), Array.from(getFolderMatchAtIndex(root0, 0).fileMatchesIterator()));
        assert_1.default.deepStrictEqual(getFileMatchAtIndex(getFolderMatchAtIndex(root0, 0), 0).parent(), getFolderMatchAtIndex(root0, 0));
        assert_1.default.deepStrictEqual(getFolderMatchAtIndex(root0, 0).parent(), root0);
        assert_1.default.deepStrictEqual(getFolderMatchAtIndex(root0, 0).closestRoot, root0);
        root0DownstreamFiles.forEach((e) => {
            assert_1.default.deepStrictEqual(e.closestRoot, root0);
        });
        const root1DownstreamFiles = root1.allDownstreamFileMatches();
        assert_1.default.deepStrictEqual(root1.allDownstreamFileMatches(), [...root1.fileMatchesIterator(), ...getFolderMatchAtIndex(root1, 0).fileMatchesIterator()]); // excludes the matches from nested root
        assert_1.default.deepStrictEqual(getFileMatchAtIndex(getFolderMatchAtIndex(root1, 0), 0).parent(), getFolderMatchAtIndex(root1, 0));
        root1DownstreamFiles.forEach((e) => {
            assert_1.default.deepStrictEqual(e.closestRoot, root1);
        });
        const root2DownstreamFiles = root2.allDownstreamFileMatches();
        assert_1.default.deepStrictEqual(root2DownstreamFiles, Array.from(root2.fileMatchesIterator()));
        assert_1.default.deepStrictEqual(getFileMatchAtIndex(root2, 0).parent(), root2);
        assert_1.default.deepStrictEqual(getFileMatchAtIndex(root2, 0).closestRoot, root2);
        const root3DownstreamFiles = root3.allDownstreamFileMatches();
        const root3Level3Folder = getFolderMatchAtIndex(getFolderMatchAtIndex(root3, 0), 0);
        assert_1.default.deepStrictEqual(root3DownstreamFiles, [...root3.fileMatchesIterator(), ...getFolderMatchAtIndex(root3Level3Folder, 0).fileMatchesIterator(), ...getFolderMatchAtIndex(root3Level3Folder, 1).fileMatchesIterator()].flat());
        assert_1.default.deepStrictEqual(root3Level3Folder.allDownstreamFileMatches(), getFolderMatchAtIndex(root3, 0).allDownstreamFileMatches());
        assert_1.default.deepStrictEqual(getFileMatchAtIndex(getFolderMatchAtIndex(root3Level3Folder, 1), 0).parent(), getFolderMatchAtIndex(root3Level3Folder, 1));
        assert_1.default.deepStrictEqual(getFolderMatchAtIndex(root3Level3Folder, 1).parent(), root3Level3Folder);
        assert_1.default.deepStrictEqual(root3Level3Folder.parent(), getFolderMatchAtIndex(root3, 0));
        root3DownstreamFiles.forEach((e) => {
            assert_1.default.deepStrictEqual(e.closestRoot, root3);
        });
    });
    test('Removing an intermediate folder should call OnChange() on all downstream file matches', function () {
        const target = sinon.spy();
        const testObject = getPopulatedSearchResultForTreeTesting();
        const folderMatch = getFolderMatchAtIndex(getFolderMatchAtIndex(getFolderMatchAtIndex(testObject.folderMatches()[3], 0), 0), 0);
        const expectedArrayResult = folderMatch.allDownstreamFileMatches();
        store.add(testObject.onChange(target));
        testObject.remove(folderMatch);
        assert_1.default.ok(target.calledOnce);
        assert_1.default.deepStrictEqual([{ elements: expectedArrayResult, removed: true, added: false, clearingAll: false }], target.args[0]);
    });
    test('Replacing an intermediate folder should remove all downstream folders and file matches', async function () {
        const target = sinon.spy();
        const testObject = getPopulatedSearchResultForTreeTesting();
        const folderMatch = getFolderMatchAtIndex(testObject.folderMatches()[3], 0);
        const expectedArrayResult = folderMatch.allDownstreamFileMatches();
        store.add(testObject.onChange(target));
        await testObject.batchReplace([folderMatch]);
        assert_1.default.deepStrictEqual([{ elements: expectedArrayResult, removed: true, added: false }], target.args[0]);
    });
    function aFileMatch(path, searchResult, ...lineMatches) {
        if (!searchResult) {
            searchResult = aSearchResult();
        }
        const rawMatch = {
            resource: uri_js_1.URI.file('/' + path),
            results: lineMatches
        };
        const root = searchResult?.folderMatches()[0];
        const fileMatch = instantiationService.createInstance(notebookSearchModel_js_1.NotebookCompatibleFileMatch, {
            pattern: ''
        }, undefined, undefined, root, rawMatch, null, '');
        fileMatch.createMatches();
        store.add(fileMatch);
        return fileMatch;
    }
    function aSearchResult() {
        const searchModel = instantiationService.createInstance(searchModel_js_1.SearchModelImpl);
        store.add(searchModel);
        searchModel.searchResult.query = {
            type: search_js_1.QueryType.Text, folderQueries: [{ folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)() }], contentPattern: {
                pattern: ''
            }
        };
        return searchModel.searchResult;
    }
    function aRawMatch(resource, ...results) {
        return { resource: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)(resource), results };
    }
    function aRawFileMatchWithCells(resource, ...cellMatches) {
        return {
            resource: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)(resource),
            cellResults: cellMatches
        };
    }
    function stubModelService(instantiationService) {
        instantiationService.stub(themeService_js_1.IThemeService, new testThemeService_js_1.TestThemeService());
        const config = new testConfigurationService_js_1.TestConfigurationService();
        config.setUserConfiguration('search', { searchOnType: true });
        instantiationService.stub(configuration_js_1.IConfigurationService, config);
        const modelService = instantiationService.createInstance(modelService_js_1.ModelService);
        store.add(modelService);
        return modelService;
    }
    function stubNotebookEditorService(instantiationService) {
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, new workbenchTestServices_js_1.TestEditorGroupsService());
        instantiationService.stub(contextkey_js_1.IContextKeyService, new mockKeybindingService_js_1.MockContextKeyService());
        instantiationService.stub(editorService_js_1.IEditorService, store.add(new workbenchTestServices_js_1.TestEditorService()));
        const notebookEditorWidgetService = instantiationService.createInstance(notebookEditorServiceImpl_js_1.NotebookEditorWidgetService);
        store.add(notebookEditorWidgetService);
        return notebookEditorWidgetService;
    }
    function getPopulatedSearchResult() {
        const testObject = aSearchResult();
        testObject.query = {
            type: search_js_1.QueryType.Text,
            contentPattern: { pattern: 'foo' },
            folderQueries: [{
                    folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)('/voo')
                },
                { folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)('/with') },
            ]
        };
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/voo/foo.a', new search_js_1.TextSearchMatch('preview 1', lineOneRange), new search_js_1.TextSearchMatch('preview 2', lineOneRange)),
            aRawMatch('/with/path/bar.b', new search_js_1.TextSearchMatch('preview 3', lineOneRange)),
            aRawMatch('/with/path.c', new search_js_1.TextSearchMatch('preview 4', lineOneRange), new search_js_1.TextSearchMatch('preview 5', lineOneRange)),
        ]);
        return testObject;
    }
    function getPopulatedSearchResultForTreeTesting() {
        const testObject = aSearchResult();
        testObject.query = {
            type: search_js_1.QueryType.Text,
            contentPattern: { pattern: 'foo' },
            folderQueries: [{
                    folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)('/voo')
                },
                {
                    folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)('/with')
                },
                {
                    folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)('/with/test')
                },
                {
                    folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)('/eep')
                },
            ]
        };
        /***
         * file structure looks like:
         * *voo/
         * |- foo.a
         * |- beep
         *    |- foo.c
         * 	  |- boop.c
         * *with/
         * |- path
         *    |- bar.b
         * |- path.c
         * |- *test/
         *    |- woo.c
         * eep/
         *    |- bar
         *       |- goo
         *           |- foo
         *              |- here.txt
         * 			 |- ooo
         *              |- there.txt
         *    |- eyy.y
         */
        (0, searchTestCommon_js_1.addToSearchResult)(testObject, [
            aRawMatch('/voo/foo.a', new search_js_1.TextSearchMatch('preview 1', lineOneRange), new search_js_1.TextSearchMatch('preview 2', lineOneRange)),
            aRawMatch('/voo/beep/foo.c', new search_js_1.TextSearchMatch('preview 1', lineOneRange), new search_js_1.TextSearchMatch('preview 2', lineOneRange)),
            aRawMatch('/voo/beep/boop.c', new search_js_1.TextSearchMatch('preview 3', lineOneRange)),
            aRawMatch('/with/path.c', new search_js_1.TextSearchMatch('preview 4', lineOneRange), new search_js_1.TextSearchMatch('preview 5', lineOneRange)),
            aRawMatch('/with/path/bar.b', new search_js_1.TextSearchMatch('preview 3', lineOneRange)),
            aRawMatch('/with/test/woo.c', new search_js_1.TextSearchMatch('preview 3', lineOneRange)),
            aRawMatch('/eep/bar/goo/foo/here.txt', new search_js_1.TextSearchMatch('preview 6', lineOneRange), new search_js_1.TextSearchMatch('preview 7', lineOneRange)),
            aRawMatch('/eep/bar/goo/ooo/there.txt', new search_js_1.TextSearchMatch('preview 6', lineOneRange), new search_js_1.TextSearchMatch('preview 7', lineOneRange)),
            aRawMatch('/eep/eyy.y', new search_js_1.TextSearchMatch('preview 6', lineOneRange), new search_js_1.TextSearchMatch('preview 7', lineOneRange))
        ]);
        return testObject;
    }
    function getFolderMatchAtIndex(parent, index) {
        return Array.from(parent.folderMatchesIterator())[index];
    }
    function getFileMatchAtIndex(parent, index) {
        return Array.from(parent.fileMatchesIterator())[index];
    }
});
