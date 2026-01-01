"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTestProgressText = exports.collectTestStateCounts = void 0;
const nls_js_1 = require("../../../../nls.js");
const testTypes_js_1 = require("./testTypes.js");
const collectTestStateCounts = (isRunning, results) => {
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    let running = 0;
    let queued = 0;
    for (const result of results) {
        const count = result.counts;
        failed += count[testTypes_js_1.TestResultState.Errored] + count[testTypes_js_1.TestResultState.Failed];
        passed += count[testTypes_js_1.TestResultState.Passed];
        skipped += count[testTypes_js_1.TestResultState.Skipped];
        running += count[testTypes_js_1.TestResultState.Running];
        queued += count[testTypes_js_1.TestResultState.Queued];
    }
    return {
        isRunning,
        passed,
        failed,
        runSoFar: passed + failed,
        totalWillBeRun: passed + failed + queued + running,
        skipped,
    };
};
exports.collectTestStateCounts = collectTestStateCounts;
const getTestProgressText = ({ isRunning, passed, runSoFar, totalWillBeRun, skipped, failed }) => {
    let percent = passed / runSoFar * 100;
    if (failed > 0) {
        // fix: prevent from rounding to 100 if there's any failed test
        percent = Math.min(percent, 99.9);
    }
    else if (runSoFar === 0) {
        percent = 0;
    }
    if (isRunning) {
        if (runSoFar === 0) {
            return (0, nls_js_1.localize)('testProgress.runningInitial', 'Running tests...');
        }
        else if (skipped === 0) {
            return (0, nls_js_1.localize)('testProgress.running', 'Running tests, {0}/{1} passed ({2}%)', passed, totalWillBeRun, percent.toPrecision(3));
        }
        else {
            return (0, nls_js_1.localize)('testProgressWithSkip.running', 'Running tests, {0}/{1} tests passed ({2}%, {3} skipped)', passed, totalWillBeRun, percent.toPrecision(3), skipped);
        }
    }
    else {
        if (skipped === 0) {
            return (0, nls_js_1.localize)('testProgress.completed', '{0}/{1} tests passed ({2}%)', passed, runSoFar, percent.toPrecision(3));
        }
        else {
            return (0, nls_js_1.localize)('testProgressWithSkip.completed', '{0}/{1} tests passed ({2}%, {3} skipped)', passed, runSoFar, percent.toPrecision(3), skipped);
        }
    }
};
exports.getTestProgressText = getTestProgressText;
