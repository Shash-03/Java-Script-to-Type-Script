"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestingContextKeys = void 0;
const nls_js_1 = require("../../../../nls.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const constants_js_1 = require("./constants.js");
const testTypes_js_1 = require("./testTypes.js");
var TestingContextKeys;
(function (TestingContextKeys) {
    TestingContextKeys.providerCount = new contextkey_js_1.RawContextKey('testing.providerCount', 0);
    TestingContextKeys.canRefreshTests = new contextkey_js_1.RawContextKey('testing.canRefresh', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.canRefresh', 'Indicates whether any test controller has an attached refresh handler.') });
    TestingContextKeys.isRefreshingTests = new contextkey_js_1.RawContextKey('testing.isRefreshing', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.isRefreshing', 'Indicates whether any test controller is currently refreshing tests.') });
    TestingContextKeys.isContinuousModeOn = new contextkey_js_1.RawContextKey('testing.isContinuousModeOn', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.isContinuousModeOn', 'Indicates whether continuous test mode is on.') });
    TestingContextKeys.hasDebuggableTests = new contextkey_js_1.RawContextKey('testing.hasDebuggableTests', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasDebuggableTests', 'Indicates whether any test controller has registered a debug configuration') });
    TestingContextKeys.hasRunnableTests = new contextkey_js_1.RawContextKey('testing.hasRunnableTests', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasRunnableTests', 'Indicates whether any test controller has registered a run configuration') });
    TestingContextKeys.hasCoverableTests = new contextkey_js_1.RawContextKey('testing.hasCoverableTests', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasCoverableTests', 'Indicates whether any test controller has registered a coverage configuration') });
    TestingContextKeys.hasNonDefaultProfile = new contextkey_js_1.RawContextKey('testing.hasNonDefaultProfile', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasNonDefaultConfig', 'Indicates whether any test controller has registered a non-default configuration') });
    TestingContextKeys.hasConfigurableProfile = new contextkey_js_1.RawContextKey('testing.hasConfigurableProfile', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasConfigurableConfig', 'Indicates whether any test configuration can be configured') });
    TestingContextKeys.supportsContinuousRun = new contextkey_js_1.RawContextKey('testing.supportsContinuousRun', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.supportsContinuousRun', 'Indicates whether continous test running is supported') });
    TestingContextKeys.isParentRunningContinuously = new contextkey_js_1.RawContextKey('testing.isParentRunningContinuously', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.isParentRunningContinuously', 'Indicates whether the parent of a test is continuously running, set in the menu context of test items') });
    TestingContextKeys.activeEditorHasTests = new contextkey_js_1.RawContextKey('testing.activeEditorHasTests', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.activeEditorHasTests', 'Indicates whether any tests are present in the current editor') });
    TestingContextKeys.cursorInsideTestRange = new contextkey_js_1.RawContextKey('testing.cursorInsideTestRange', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.cursorInsideTestRange', 'Whether the cursor is currently inside a test range') });
    TestingContextKeys.isTestCoverageOpen = new contextkey_js_1.RawContextKey('testing.isTestCoverageOpen', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.isTestCoverageOpen', 'Indicates whether a test coverage report is open') });
    TestingContextKeys.hasCoverageInFile = new contextkey_js_1.RawContextKey('testing.hasCoverageInFile', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasCoverageInFile', 'Indicates coverage has been reported in the curent editor.') });
    TestingContextKeys.hasPerTestCoverage = new contextkey_js_1.RawContextKey('testing.hasPerTestCoverage', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasPerTestCoverage', 'Indicates whether per-test coverage is available') });
    TestingContextKeys.hasInlineCoverageDetails = new contextkey_js_1.RawContextKey('testing.hasInlineCoverageDetails', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.hasInlineCoverageDetails', 'Indicates whether detailed per-line coverage is available for inline display') });
    TestingContextKeys.isCoverageFilteredToTest = new contextkey_js_1.RawContextKey('testing.isCoverageFilteredToTest', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.isCoverageFilteredToTest', 'Indicates whether coverage has been filterd to a single test') });
    TestingContextKeys.coverageToolbarEnabled = new contextkey_js_1.RawContextKey('testing.coverageToolbarEnabled', true, { type: 'boolean', description: (0, nls_js_1.localize)('testing.coverageToolbarEnabled', 'Indicates whether the coverage toolbar is enabled') });
    TestingContextKeys.inlineCoverageEnabled = new contextkey_js_1.RawContextKey('testing.inlineCoverageEnabled', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.inlineCoverageEnabled', 'Indicates whether inline coverage is shown') });
    TestingContextKeys.canGoToRelatedCode = new contextkey_js_1.RawContextKey('testing.canGoToRelatedCode', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.canGoToRelatedCode', 'Whether a controller implements a capability to find code related to a test') });
    TestingContextKeys.canGoToRelatedTest = new contextkey_js_1.RawContextKey('testing.canGoToRelatedTest', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.canGoToRelatedTest', 'Whether a controller implements a capability to find tests related to code') });
    TestingContextKeys.peekHasStack = new contextkey_js_1.RawContextKey('testing.peekHasStack', false, { type: 'boolean', description: (0, nls_js_1.localize)('testing.peekHasStack', 'Whether the message shown in a peek view has a stack trace') });
    TestingContextKeys.capabilityToContextKey = {
        [testTypes_js_1.TestRunProfileBitset.Run]: TestingContextKeys.hasRunnableTests,
        [testTypes_js_1.TestRunProfileBitset.Coverage]: TestingContextKeys.hasCoverableTests,
        [testTypes_js_1.TestRunProfileBitset.Debug]: TestingContextKeys.hasDebuggableTests,
        [testTypes_js_1.TestRunProfileBitset.HasNonDefaultProfile]: TestingContextKeys.hasNonDefaultProfile,
        [testTypes_js_1.TestRunProfileBitset.HasConfigurable]: TestingContextKeys.hasConfigurableProfile,
        [testTypes_js_1.TestRunProfileBitset.SupportsContinuousRun]: TestingContextKeys.supportsContinuousRun,
    };
    TestingContextKeys.hasAnyResults = new contextkey_js_1.RawContextKey('testing.hasAnyResults', false);
    TestingContextKeys.viewMode = new contextkey_js_1.RawContextKey('testing.explorerViewMode', constants_js_1.TestExplorerViewMode.List);
    TestingContextKeys.viewSorting = new contextkey_js_1.RawContextKey('testing.explorerViewSorting', constants_js_1.TestExplorerViewSorting.ByLocation);
    TestingContextKeys.isRunning = new contextkey_js_1.RawContextKey('testing.isRunning', false);
    TestingContextKeys.isInPeek = new contextkey_js_1.RawContextKey('testing.isInPeek', false);
    TestingContextKeys.isPeekVisible = new contextkey_js_1.RawContextKey('testing.isPeekVisible', false);
    TestingContextKeys.peekItemType = new contextkey_js_1.RawContextKey('peekItemType', undefined, {
        type: 'string',
        description: (0, nls_js_1.localize)('testing.peekItemType', 'Type of the item in the output peek view. Either a "test", "message", "task", or "result".'),
    });
    TestingContextKeys.controllerId = new contextkey_js_1.RawContextKey('controllerId', undefined, {
        type: 'string',
        description: (0, nls_js_1.localize)('testing.controllerId', 'Controller ID of the current test item')
    });
    TestingContextKeys.testItemExtId = new contextkey_js_1.RawContextKey('testId', undefined, {
        type: 'string',
        description: (0, nls_js_1.localize)('testing.testId', 'ID of the current test item, set when creating or opening menus on test items')
    });
    TestingContextKeys.testItemHasUri = new contextkey_js_1.RawContextKey('testing.testItemHasUri', false, {
        type: 'boolean',
        description: (0, nls_js_1.localize)('testing.testItemHasUri', 'Boolean indicating whether the test item has a URI defined')
    });
    TestingContextKeys.testItemIsHidden = new contextkey_js_1.RawContextKey('testing.testItemIsHidden', false, {
        type: 'boolean',
        description: (0, nls_js_1.localize)('testing.testItemIsHidden', 'Boolean indicating whether the test item is hidden')
    });
    TestingContextKeys.testMessageContext = new contextkey_js_1.RawContextKey('testMessage', undefined, {
        type: 'string',
        description: (0, nls_js_1.localize)('testing.testMessage', 'Value set in `testMessage.contextValue`, available in editor/content and testing/message/context')
    });
    TestingContextKeys.testResultOutdated = new contextkey_js_1.RawContextKey('testResultOutdated', undefined, {
        type: 'boolean',
        description: (0, nls_js_1.localize)('testing.testResultOutdated', 'Value available in editor/content and testing/message/context when the result is outdated')
    });
    TestingContextKeys.testResultState = new contextkey_js_1.RawContextKey('testResultState', undefined, {
        type: 'string',
        description: (0, nls_js_1.localize)('testing.testResultState', 'Value available testing/item/result indicating the state of the item.')
    });
    TestingContextKeys.testProfileContextGroup = new contextkey_js_1.RawContextKey('testing.profile.context.group', undefined, {
        type: 'string',
        description: (0, nls_js_1.localize)('testing.profile.context.group', 'Type of menu where the configure testing profile submenu exists. Either "run", "debug", or "coverage"')
    });
})(TestingContextKeys || (exports.TestingContextKeys = TestingContextKeys = {}));
