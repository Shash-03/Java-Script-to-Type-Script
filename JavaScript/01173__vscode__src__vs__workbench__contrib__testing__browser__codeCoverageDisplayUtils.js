"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.labels = exports.calculateDisplayedStat = exports.displayPercent = exports.getCoverageColor = exports.percent = void 0;
exports.getLabelForItem = getLabelForItem;
const assert_js_1 = require("../../../../base/common/assert.js");
const numbers_js_1 = require("../../../../base/common/numbers.js");
const nls_js_1 = require("../../../../nls.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const colorUtils_js_1 = require("../../../../platform/theme/common/colorUtils.js");
const configuration_js_1 = require("../common/configuration.js");
const testCoverage_js_1 = require("../common/testCoverage.js");
const percent = (cc) => (0, numbers_js_1.clamp)(cc.total === 0 ? 1 : cc.covered / cc.total, 0, 1);
exports.percent = percent;
const colorThresholds = [
    { color: `var(${(0, colorUtils_js_1.asCssVariableName)(colorRegistry_js_1.chartsRed)})`, key: 'red' },
    { color: `var(${(0, colorUtils_js_1.asCssVariableName)(colorRegistry_js_1.chartsYellow)})`, key: 'yellow' },
    { color: `var(${(0, colorUtils_js_1.asCssVariableName)(colorRegistry_js_1.chartsGreen)})`, key: 'green' },
];
const getCoverageColor = (pct, thresholds) => {
    let best = colorThresholds[0].color; //  red
    let distance = pct;
    for (const { key, color } of colorThresholds) {
        const t = thresholds[key] / 100;
        if (t && pct >= t && pct - t < distance) {
            best = color;
            distance = pct - t;
        }
    }
    return best;
};
exports.getCoverageColor = getCoverageColor;
const epsilon = 10e-8;
const displayPercent = (value, precision = 2) => {
    const display = (value * 100).toFixed(precision);
    // avoid showing 100% coverage if it just rounds up:
    if (value < 1 - epsilon && display === '100') {
        return `${100 - (10 ** -precision)}%`;
    }
    return `${display}%`;
};
exports.displayPercent = displayPercent;
const calculateDisplayedStat = (coverage, method) => {
    switch (method) {
        case configuration_js_1.TestingDisplayedCoveragePercent.Statement:
            return (0, exports.percent)(coverage.statement);
        case configuration_js_1.TestingDisplayedCoveragePercent.Minimum: {
            let value = (0, exports.percent)(coverage.statement);
            if (coverage.branch) {
                value = Math.min(value, (0, exports.percent)(coverage.branch));
            }
            if (coverage.declaration) {
                value = Math.min(value, (0, exports.percent)(coverage.declaration));
            }
            return value;
        }
        case configuration_js_1.TestingDisplayedCoveragePercent.TotalCoverage:
            return (0, testCoverage_js_1.getTotalCoveragePercent)(coverage.statement, coverage.branch, coverage.declaration);
        default:
            (0, assert_js_1.assertNever)(method);
    }
};
exports.calculateDisplayedStat = calculateDisplayedStat;
function getLabelForItem(result, testId, commonPrefixLen) {
    const parts = [];
    for (const id of testId.idsFromRoot()) {
        const item = result.getTestById(id.toString());
        if (!item) {
            break;
        }
        parts.push(item.label);
    }
    return parts.slice(commonPrefixLen).join(' \u203a ');
}
var labels;
(function (labels) {
    labels.showingFilterFor = (label) => (0, nls_js_1.localize)('testing.coverageForTest', "Showing \"{0}\"", label);
    labels.clickToChangeFiltering = (0, nls_js_1.localize)('changePerTestFilter', 'Click to view coverage for a single test');
    labels.percentCoverage = (percent, precision) => (0, nls_js_1.localize)('testing.percentCoverage', '{0} Coverage', (0, exports.displayPercent)(percent, precision));
    labels.allTests = (0, nls_js_1.localize)('testing.allTests', 'All tests');
    labels.pickShowCoverage = (0, nls_js_1.localize)('testing.pickTest', 'Pick a test to show coverage for');
})(labels || (exports.labels = labels = {}));
