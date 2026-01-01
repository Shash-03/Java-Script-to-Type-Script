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
const platform_js_1 = require("../../../../../base/common/platform.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const model_js_1 = require("../../../../../editor/common/services/model.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const keybinding_js_1 = require("../../../../../platform/keybinding/common/keybinding.js");
const usLayoutResolvedKeybinding_js_1 = require("../../../../../platform/keybinding/common/usLayoutResolvedKeybinding.js");
const search_js_1 = require("../../../../services/search/common/search.js");
const searchActionsRemoveReplace_js_1 = require("../../browser/searchActionsRemoveReplace.js");
const searchModel_js_1 = require("../../browser/searchTreeModel/searchModel.js");
const mockSearchTree_js_1 = require("./mockSearchTree.js");
const label_js_1 = require("../../../../../platform/label/common/label.js");
const notebookEditorService_js_1 = require("../../../notebook/browser/services/notebookEditorService.js");
const searchTestCommon_js_1 = require("./searchTestCommon.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const folderMatch_js_1 = require("../../browser/searchTreeModel/folderMatch.js");
const notebookSearchModel_js_1 = require("../../browser/notebookSearch/notebookSearchModel.js");
const match_js_1 = require("../../browser/searchTreeModel/match.js");
suite('Search Actions', () => {
    let instantiationService;
    let counter;
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
        instantiationService.stub(model_js_1.IModelService, (0, searchTestCommon_js_1.stubModelService)(instantiationService, (e) => store.add(e)));
        instantiationService.stub(notebookEditorService_js_1.INotebookEditorService, (0, searchTestCommon_js_1.stubNotebookEditorService)(instantiationService, (e) => store.add(e)));
        instantiationService.stub(keybinding_js_1.IKeybindingService, {});
        instantiationService.stub(label_js_1.ILabelService, { getUriBasenameLabel: (uri) => '' });
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'resolveKeybinding', (keybinding) => usLayoutResolvedKeybinding_js_1.USLayoutResolvedKeybinding.resolveKeybinding(keybinding, platform_js_1.OS));
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'lookupKeybinding', (id) => null);
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'lookupKeybinding', (id) => null);
        counter = 0;
    });
    teardown(() => {
        instantiationService.dispose();
    });
    test('get next element to focus after removing a match when it has next sibling file', async function () {
        const fileMatch1 = aFileMatch();
        const fileMatch2 = aFileMatch();
        const data = [fileMatch1, aMatch(fileMatch1), aMatch(fileMatch1), fileMatch2, aMatch(fileMatch2), aMatch(fileMatch2)];
        const tree = aTree(data);
        const target = data[2];
        const actual = await (0, searchActionsRemoveReplace_js_1.getElementToFocusAfterRemoved)(tree, target, [target]);
        assert_1.default.strictEqual(data[4], actual);
    });
    test('get next element to focus after removing a match when it is the only match', async function () {
        const fileMatch1 = aFileMatch();
        const data = [fileMatch1, aMatch(fileMatch1)];
        const tree = aTree(data);
        const target = data[1];
        const actual = await (0, searchActionsRemoveReplace_js_1.getElementToFocusAfterRemoved)(tree, target, [target]);
        assert_1.default.strictEqual(undefined, actual);
    });
    test('get next element to focus after removing a file match when it has next sibling', async function () {
        const fileMatch1 = aFileMatch();
        const fileMatch2 = aFileMatch();
        const fileMatch3 = aFileMatch();
        const data = [fileMatch1, aMatch(fileMatch1), fileMatch2, aMatch(fileMatch2), fileMatch3, aMatch(fileMatch3)];
        const tree = aTree(data);
        const target = data[2];
        const actual = await (0, searchActionsRemoveReplace_js_1.getElementToFocusAfterRemoved)(tree, target, []);
        assert_1.default.strictEqual(data[4], actual);
    });
    test('Find last FileMatch in Tree', async function () {
        const fileMatch1 = aFileMatch();
        const fileMatch2 = aFileMatch();
        const fileMatch3 = aFileMatch();
        const data = [fileMatch1, aMatch(fileMatch1), fileMatch2, aMatch(fileMatch2), fileMatch3, aMatch(fileMatch3)];
        const tree = aTree(data);
        const actual = await (0, searchActionsRemoveReplace_js_1.getLastNodeFromSameType)(tree, fileMatch1);
        assert_1.default.strictEqual(fileMatch3, actual);
    });
    test('Find last Match in Tree', async function () {
        const fileMatch1 = aFileMatch();
        const fileMatch2 = aFileMatch();
        const fileMatch3 = aFileMatch();
        const data = [fileMatch1, aMatch(fileMatch1), fileMatch2, aMatch(fileMatch2), fileMatch3, aMatch(fileMatch3)];
        const tree = aTree(data);
        const actual = await (0, searchActionsRemoveReplace_js_1.getLastNodeFromSameType)(tree, aMatch(fileMatch1));
        assert_1.default.strictEqual(data[5], actual);
    });
    test('get next element to focus after removing a file match when it is only match', async function () {
        const fileMatch1 = aFileMatch();
        const data = [fileMatch1, aMatch(fileMatch1)];
        const tree = aTree(data);
        const target = data[0];
        // const testObject: ReplaceAction = instantiationService.createInstance(ReplaceAction, tree, target, null);
        const actual = await (0, searchActionsRemoveReplace_js_1.getElementToFocusAfterRemoved)(tree, target, []);
        assert_1.default.strictEqual(undefined, actual);
    });
    function aFileMatch() {
        const uri = uri_js_1.URI.file('somepath' + ++counter);
        const rawMatch = {
            resource: uri,
            results: []
        };
        const searchModel = instantiationService.createInstance(searchModel_js_1.SearchModelImpl);
        store.add(searchModel);
        const folderMatch = instantiationService.createInstance(folderMatch_js_1.FolderMatchImpl, uri_js_1.URI.file('somepath'), '', 0, {
            type: search_js_1.QueryType.Text, folderQueries: [{ folder: (0, searchTestCommon_js_1.createFileUriFromPathFromRoot)() }], contentPattern: {
                pattern: ''
            }
        }, searchModel.searchResult.plainTextSearchResult, searchModel.searchResult, null);
        store.add(folderMatch);
        const fileMatch = instantiationService.createInstance(notebookSearchModel_js_1.NotebookCompatibleFileMatch, {
            pattern: ''
        }, undefined, undefined, folderMatch, rawMatch, null, '');
        fileMatch.createMatches();
        store.add(fileMatch);
        return fileMatch;
    }
    function aMatch(fileMatch) {
        const line = ++counter;
        const match = new match_js_1.MatchImpl(fileMatch, ['some match'], {
            startLineNumber: 0,
            startColumn: 0,
            endLineNumber: 0,
            endColumn: 2
        }, {
            startLineNumber: line,
            startColumn: 0,
            endLineNumber: line,
            endColumn: 2
        }, false);
        fileMatch.add(match);
        return match;
    }
    function aTree(elements) {
        return new mockSearchTree_js_1.MockObjectTree(elements);
    }
});
