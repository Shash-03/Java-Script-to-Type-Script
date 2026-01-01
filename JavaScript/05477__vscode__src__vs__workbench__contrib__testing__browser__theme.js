"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.testStatesToRetiredIconColors = exports.testingRetiredColorIconSkipped = exports.testingRetiredColorIconUnset = exports.testingRetiredColorIconQueued = exports.testingRetiredColorIconPassed = exports.testingRetiredColorIconFailed = exports.testingRetiredColorIconErrored = exports.testStatesToIconColors = exports.testingCoverCountBadgeForeground = exports.testingCoverCountBadgeBackground = exports.testingUncoveredGutterBackground = exports.testingUncoveredBorder = exports.testingUncoveredBackground = exports.testingUncoveredBranchBackground = exports.testingCoveredGutterBackground = exports.testingCoveredBorder = exports.testingCoveredBackground = exports.testingPeekMessageHeaderBackground = exports.testingPeekHeaderBackground = exports.testingMessagePeekBorder = exports.testingPeekBorder = exports.testingColorIconSkipped = exports.testingColorIconUnset = exports.testingColorIconQueued = exports.testingColorRunAction = exports.testingColorIconPassed = exports.testingColorIconErrored = exports.testingColorIconFailed = void 0;
const nls_js_1 = require("../../../../nls.js");
const colorRegistry_js_1 = require("../../../../platform/theme/common/colorRegistry.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const testTypes_js_1 = require("../common/testTypes.js");
exports.testingColorIconFailed = (0, colorRegistry_js_1.registerColor)('testing.iconFailed', {
    dark: '#f14c4c',
    light: '#f14c4c',
    hcDark: '#f14c4c',
    hcLight: '#B5200D'
}, (0, nls_js_1.localize)('testing.iconFailed', "Color for the 'failed' icon in the test explorer."));
exports.testingColorIconErrored = (0, colorRegistry_js_1.registerColor)('testing.iconErrored', {
    dark: '#f14c4c',
    light: '#f14c4c',
    hcDark: '#f14c4c',
    hcLight: '#B5200D'
}, (0, nls_js_1.localize)('testing.iconErrored', "Color for the 'Errored' icon in the test explorer."));
exports.testingColorIconPassed = (0, colorRegistry_js_1.registerColor)('testing.iconPassed', {
    dark: '#73c991',
    light: '#73c991',
    hcDark: '#73c991',
    hcLight: '#007100'
}, (0, nls_js_1.localize)('testing.iconPassed', "Color for the 'passed' icon in the test explorer."));
exports.testingColorRunAction = (0, colorRegistry_js_1.registerColor)('testing.runAction', exports.testingColorIconPassed, (0, nls_js_1.localize)('testing.runAction', "Color for 'run' icons in the editor."));
exports.testingColorIconQueued = (0, colorRegistry_js_1.registerColor)('testing.iconQueued', '#cca700', (0, nls_js_1.localize)('testing.iconQueued', "Color for the 'Queued' icon in the test explorer."));
exports.testingColorIconUnset = (0, colorRegistry_js_1.registerColor)('testing.iconUnset', '#848484', (0, nls_js_1.localize)('testing.iconUnset', "Color for the 'Unset' icon in the test explorer."));
exports.testingColorIconSkipped = (0, colorRegistry_js_1.registerColor)('testing.iconSkipped', '#848484', (0, nls_js_1.localize)('testing.iconSkipped', "Color for the 'Skipped' icon in the test explorer."));
exports.testingPeekBorder = (0, colorRegistry_js_1.registerColor)('testing.peekBorder', {
    dark: colorRegistry_js_1.editorErrorForeground,
    light: colorRegistry_js_1.editorErrorForeground,
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('testing.peekBorder', 'Color of the peek view borders and arrow.'));
exports.testingMessagePeekBorder = (0, colorRegistry_js_1.registerColor)('testing.messagePeekBorder', {
    dark: colorRegistry_js_1.editorInfoForeground,
    light: colorRegistry_js_1.editorInfoForeground,
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('testing.messagePeekBorder', 'Color of the peek view borders and arrow when peeking a logged message.'));
exports.testingPeekHeaderBackground = (0, colorRegistry_js_1.registerColor)('testing.peekHeaderBackground', {
    dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.editorErrorForeground, 0.1),
    light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.editorErrorForeground, 0.1),
    hcDark: null,
    hcLight: null
}, (0, nls_js_1.localize)('testing.peekBorder', 'Color of the peek view borders and arrow.'));
exports.testingPeekMessageHeaderBackground = (0, colorRegistry_js_1.registerColor)('testing.messagePeekHeaderBackground', {
    dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.editorInfoForeground, 0.1),
    light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.editorInfoForeground, 0.1),
    hcDark: null,
    hcLight: null
}, (0, nls_js_1.localize)('testing.messagePeekHeaderBackground', 'Color of the peek view borders and arrow when peeking a logged message.'));
exports.testingCoveredBackground = (0, colorRegistry_js_1.registerColor)('testing.coveredBackground', {
    dark: colorRegistry_js_1.diffInserted,
    light: colorRegistry_js_1.diffInserted,
    hcDark: null,
    hcLight: null
}, (0, nls_js_1.localize)('testing.coveredBackground', 'Background color of text that was covered.'));
exports.testingCoveredBorder = (0, colorRegistry_js_1.registerColor)('testing.coveredBorder', {
    dark: (0, colorRegistry_js_1.transparent)(exports.testingCoveredBackground, 0.75),
    light: (0, colorRegistry_js_1.transparent)(exports.testingCoveredBackground, 0.75),
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('testing.coveredBorder', 'Border color of text that was covered.'));
exports.testingCoveredGutterBackground = (0, colorRegistry_js_1.registerColor)('testing.coveredGutterBackground', {
    dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.diffInserted, 0.6),
    light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.diffInserted, 0.6),
    hcDark: colorRegistry_js_1.chartsGreen,
    hcLight: colorRegistry_js_1.chartsGreen
}, (0, nls_js_1.localize)('testing.coveredGutterBackground', 'Gutter color of regions where code was covered.'));
exports.testingUncoveredBranchBackground = (0, colorRegistry_js_1.registerColor)('testing.uncoveredBranchBackground', {
    dark: (0, colorRegistry_js_1.opaque)((0, colorRegistry_js_1.transparent)(colorRegistry_js_1.diffRemoved, 2), colorRegistry_js_1.editorBackground),
    light: (0, colorRegistry_js_1.opaque)((0, colorRegistry_js_1.transparent)(colorRegistry_js_1.diffRemoved, 2), colorRegistry_js_1.editorBackground),
    hcDark: null,
    hcLight: null
}, (0, nls_js_1.localize)('testing.uncoveredBranchBackground', 'Background of the widget shown for an uncovered branch.'));
exports.testingUncoveredBackground = (0, colorRegistry_js_1.registerColor)('testing.uncoveredBackground', {
    dark: colorRegistry_js_1.diffRemoved,
    light: colorRegistry_js_1.diffRemoved,
    hcDark: null,
    hcLight: null
}, (0, nls_js_1.localize)('testing.uncoveredBackground', 'Background color of text that was not covered.'));
exports.testingUncoveredBorder = (0, colorRegistry_js_1.registerColor)('testing.uncoveredBorder', {
    dark: (0, colorRegistry_js_1.transparent)(exports.testingUncoveredBackground, 0.75),
    light: (0, colorRegistry_js_1.transparent)(exports.testingUncoveredBackground, 0.75),
    hcDark: colorRegistry_js_1.contrastBorder,
    hcLight: colorRegistry_js_1.contrastBorder
}, (0, nls_js_1.localize)('testing.uncoveredBorder', 'Border color of text that was not covered.'));
exports.testingUncoveredGutterBackground = (0, colorRegistry_js_1.registerColor)('testing.uncoveredGutterBackground', {
    dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.diffRemoved, 1.5),
    light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.diffRemoved, 1.5),
    hcDark: colorRegistry_js_1.chartsRed,
    hcLight: colorRegistry_js_1.chartsRed
}, (0, nls_js_1.localize)('testing.uncoveredGutterBackground', 'Gutter color of regions where code not covered.'));
exports.testingCoverCountBadgeBackground = (0, colorRegistry_js_1.registerColor)('testing.coverCountBadgeBackground', colorRegistry_js_1.badgeBackground, (0, nls_js_1.localize)('testing.coverCountBadgeBackground', 'Background for the badge indicating execution count'));
exports.testingCoverCountBadgeForeground = (0, colorRegistry_js_1.registerColor)('testing.coverCountBadgeForeground', colorRegistry_js_1.badgeForeground, (0, nls_js_1.localize)('testing.coverCountBadgeForeground', 'Foreground for the badge indicating execution count'));
const messageBadgeBackground = (0, colorRegistry_js_1.registerColor)('testing.message.error.badgeBackground', colorRegistry_js_1.activityErrorBadgeBackground, (0, nls_js_1.localize)('testing.message.error.badgeBackground', 'Background color of test error messages shown inline in the editor.'));
(0, colorRegistry_js_1.registerColor)('testing.message.error.badgeBorder', messageBadgeBackground, (0, nls_js_1.localize)('testing.message.error.badgeBorder', 'Border color of test error messages shown inline in the editor.'));
(0, colorRegistry_js_1.registerColor)('testing.message.error.badgeForeground', colorRegistry_js_1.activityErrorBadgeForeground, (0, nls_js_1.localize)('testing.message.error.badgeForeground', 'Text color of test error messages shown inline in the editor.'));
(0, colorRegistry_js_1.registerColor)('testing.message.error.lineBackground', null, (0, nls_js_1.localize)('testing.message.error.marginBackground', 'Margin color beside error messages shown inline in the editor.'));
(0, colorRegistry_js_1.registerColor)('testing.message.info.decorationForeground', (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.editorForeground, 0.5), (0, nls_js_1.localize)('testing.message.info.decorationForeground', 'Text color of test info messages shown inline in the editor.'));
(0, colorRegistry_js_1.registerColor)('testing.message.info.lineBackground', null, (0, nls_js_1.localize)('testing.message.info.marginBackground', 'Margin color beside info messages shown inline in the editor.'));
exports.testStatesToIconColors = {
    [testTypes_js_1.TestResultState.Errored]: exports.testingColorIconErrored,
    [testTypes_js_1.TestResultState.Failed]: exports.testingColorIconFailed,
    [testTypes_js_1.TestResultState.Passed]: exports.testingColorIconPassed,
    [testTypes_js_1.TestResultState.Queued]: exports.testingColorIconQueued,
    [testTypes_js_1.TestResultState.Unset]: exports.testingColorIconUnset,
    [testTypes_js_1.TestResultState.Skipped]: exports.testingColorIconSkipped,
};
exports.testingRetiredColorIconErrored = (0, colorRegistry_js_1.registerColor)('testing.iconErrored.retired', (0, colorRegistry_js_1.transparent)(exports.testingColorIconErrored, 0.7), (0, nls_js_1.localize)('testing.iconErrored.retired', "Retired color for the 'Errored' icon in the test explorer."));
exports.testingRetiredColorIconFailed = (0, colorRegistry_js_1.registerColor)('testing.iconFailed.retired', (0, colorRegistry_js_1.transparent)(exports.testingColorIconFailed, 0.7), (0, nls_js_1.localize)('testing.iconFailed.retired', "Retired color for the 'failed' icon in the test explorer."));
exports.testingRetiredColorIconPassed = (0, colorRegistry_js_1.registerColor)('testing.iconPassed.retired', (0, colorRegistry_js_1.transparent)(exports.testingColorIconPassed, 0.7), (0, nls_js_1.localize)('testing.iconPassed.retired', "Retired color for the 'passed' icon in the test explorer."));
exports.testingRetiredColorIconQueued = (0, colorRegistry_js_1.registerColor)('testing.iconQueued.retired', (0, colorRegistry_js_1.transparent)(exports.testingColorIconQueued, 0.7), (0, nls_js_1.localize)('testing.iconQueued.retired', "Retired color for the 'Queued' icon in the test explorer."));
exports.testingRetiredColorIconUnset = (0, colorRegistry_js_1.registerColor)('testing.iconUnset.retired', (0, colorRegistry_js_1.transparent)(exports.testingColorIconUnset, 0.7), (0, nls_js_1.localize)('testing.iconUnset.retired', "Retired color for the 'Unset' icon in the test explorer."));
exports.testingRetiredColorIconSkipped = (0, colorRegistry_js_1.registerColor)('testing.iconSkipped.retired', (0, colorRegistry_js_1.transparent)(exports.testingColorIconSkipped, 0.7), (0, nls_js_1.localize)('testing.iconSkipped.retired', "Retired color for the 'Skipped' icon in the test explorer."));
exports.testStatesToRetiredIconColors = {
    [testTypes_js_1.TestResultState.Errored]: exports.testingRetiredColorIconErrored,
    [testTypes_js_1.TestResultState.Failed]: exports.testingRetiredColorIconFailed,
    [testTypes_js_1.TestResultState.Passed]: exports.testingRetiredColorIconPassed,
    [testTypes_js_1.TestResultState.Queued]: exports.testingRetiredColorIconQueued,
    [testTypes_js_1.TestResultState.Unset]: exports.testingRetiredColorIconUnset,
    [testTypes_js_1.TestResultState.Skipped]: exports.testingRetiredColorIconSkipped,
};
(0, themeService_js_1.registerThemingParticipant)((theme, collector) => {
    const editorBg = theme.getColor(colorRegistry_js_1.editorBackground);
    collector.addRule(`
	.coverage-deco-inline.coverage-deco-hit.coverage-deco-hovered {
		background: ${theme.getColor(exports.testingCoveredBackground)?.transparent(1.3)};
		outline-color: ${theme.getColor(exports.testingCoveredBorder)?.transparent(2)};
	}
	.coverage-deco-inline.coverage-deco-miss.coverage-deco-hovered {
		background: ${theme.getColor(exports.testingUncoveredBackground)?.transparent(1.3)};
		outline-color: ${theme.getColor(exports.testingUncoveredBorder)?.transparent(2)};
	}
		`);
    if (editorBg) {
        const missBadgeBackground = theme.getColor(exports.testingUncoveredBackground)?.transparent(2).makeOpaque(editorBg);
        const errorBadgeBackground = theme.getColor(messageBadgeBackground)?.makeOpaque(editorBg);
        collector.addRule(`
			.coverage-deco-branch-miss-indicator::before {
				border-color: ${missBadgeBackground?.transparent(1.3)};
				background-color: ${missBadgeBackground};
			}
			.monaco-workbench .test-error-content-widget .inner{
				background: ${errorBadgeBackground};
			}
			.monaco-workbench .test-error-content-widget .inner .arrow svg {
				fill: ${errorBadgeBackground};
			}
		`);
    }
});
