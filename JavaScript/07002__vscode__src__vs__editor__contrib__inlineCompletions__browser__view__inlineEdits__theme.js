"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.INLINE_EDITS_BORDER_RADIUS = exports.inlineEditIndicatorBackground = exports.inlineEditIndicatorSuccessfulBackground = exports.inlineEditIndicatorSuccessfulBorder = exports.inlineEditIndicatorSuccessfulForeground = exports.inlineEditIndicatorSecondaryBackground = exports.inlineEditIndicatorSecondaryBorder = exports.inlineEditIndicatorSecondaryForeground = exports.inlineEditIndicatorPrimaryBackground = exports.inlineEditIndicatorPrimaryBorder = exports.inlineEditIndicatorPrimaryForeground = exports.modifiedChangedTextOverlayColor = exports.modifiedChangedLineBackgroundColor = exports.originalChangedTextOverlayColor = exports.originalChangedLineBackgroundColor = exports.modifiedBackgroundColor = exports.originalBackgroundColor = void 0;
exports.getModifiedBorderColor = getModifiedBorderColor;
exports.getOriginalBorderColor = getOriginalBorderColor;
exports.getEditorBlendedColor = getEditorBlendedColor;
exports.getEditorBackgroundColor = getEditorBackgroundColor;
exports.observeColor = observeColor;
const assert_js_1 = require("../../../../../../base/common/assert.js");
const errors_js_1 = require("../../../../../../base/common/errors.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const nls_js_1 = require("../../../../../../nls.js");
const colorRegistry_js_1 = require("../../../../../../platform/theme/common/colorRegistry.js");
const colorUtils_js_1 = require("../../../../../../platform/theme/common/colorUtils.js");
const provideInlineCompletions_js_1 = require("../../model/provideInlineCompletions.js");
const inlineEditsViewInterface_js_1 = require("./inlineEditsViewInterface.js");
exports.originalBackgroundColor = (0, colorUtils_js_1.registerColor)('inlineEdit.originalBackground', (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffRemoved, 0.2), (0, nls_js_1.localize)('inlineEdit.originalBackground', 'Background color for the original text in inline edits.'), true);
exports.modifiedBackgroundColor = (0, colorUtils_js_1.registerColor)('inlineEdit.modifiedBackground', (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffInserted, 0.3), (0, nls_js_1.localize)('inlineEdit.modifiedBackground', 'Background color for the modified text in inline edits.'), true);
exports.originalChangedLineBackgroundColor = (0, colorUtils_js_1.registerColor)('inlineEdit.originalChangedLineBackground', (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffRemoved, 0.8), (0, nls_js_1.localize)('inlineEdit.originalChangedLineBackground', 'Background color for the changed lines in the original text of inline edits.'), true);
exports.originalChangedTextOverlayColor = (0, colorUtils_js_1.registerColor)('inlineEdit.originalChangedTextBackground', (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffRemoved, 0.8), (0, nls_js_1.localize)('inlineEdit.originalChangedTextBackground', 'Overlay color for the changed text in the original text of inline edits.'), true);
exports.modifiedChangedLineBackgroundColor = (0, colorUtils_js_1.registerColor)('inlineEdit.modifiedChangedLineBackground', {
    light: (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffInsertedLine, 0.7),
    dark: (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffInsertedLine, 0.7),
    hcDark: colorRegistry_js_1.diffInsertedLine,
    hcLight: colorRegistry_js_1.diffInsertedLine
}, (0, nls_js_1.localize)('inlineEdit.modifiedChangedLineBackground', 'Background color for the changed lines in the modified text of inline edits.'), true);
exports.modifiedChangedTextOverlayColor = (0, colorUtils_js_1.registerColor)('inlineEdit.modifiedChangedTextBackground', (0, colorUtils_js_1.transparent)(colorRegistry_js_1.diffInserted, 0.7), (0, nls_js_1.localize)('inlineEdit.modifiedChangedTextBackground', 'Overlay color for the changed text in the modified text of inline edits.'), true);
// ------- GUTTER INDICATOR -------
exports.inlineEditIndicatorPrimaryForeground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.primaryForeground', colorRegistry_js_1.buttonForeground, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.primaryForeground', 'Foreground color for the primary inline edit gutter indicator.'));
exports.inlineEditIndicatorPrimaryBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.primaryBorder', colorRegistry_js_1.buttonBackground, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.primaryBorder', 'Border color for the primary inline edit gutter indicator.'));
exports.inlineEditIndicatorPrimaryBackground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.primaryBackground', {
    light: (0, colorUtils_js_1.transparent)(exports.inlineEditIndicatorPrimaryBorder, 0.5),
    dark: (0, colorUtils_js_1.transparent)(exports.inlineEditIndicatorPrimaryBorder, 0.4),
    hcDark: (0, colorUtils_js_1.transparent)(exports.inlineEditIndicatorPrimaryBorder, 0.4),
    hcLight: (0, colorUtils_js_1.transparent)(exports.inlineEditIndicatorPrimaryBorder, 0.5),
}, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.primaryBackground', 'Background color for the primary inline edit gutter indicator.'));
exports.inlineEditIndicatorSecondaryForeground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.secondaryForeground', colorRegistry_js_1.buttonSecondaryForeground, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.secondaryForeground', 'Foreground color for the secondary inline edit gutter indicator.'));
exports.inlineEditIndicatorSecondaryBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.secondaryBorder', colorRegistry_js_1.buttonSecondaryBackground, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.secondaryBorder', 'Border color for the secondary inline edit gutter indicator.'));
exports.inlineEditIndicatorSecondaryBackground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.secondaryBackground', exports.inlineEditIndicatorSecondaryBorder, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.secondaryBackground', 'Background color for the secondary inline edit gutter indicator.'));
exports.inlineEditIndicatorSuccessfulForeground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.successfulForeground', colorRegistry_js_1.buttonForeground, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.successfulForeground', 'Foreground color for the successful inline edit gutter indicator.'));
exports.inlineEditIndicatorSuccessfulBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.successfulBorder', colorRegistry_js_1.buttonBackground, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.successfulBorder', 'Border color for the successful inline edit gutter indicator.'));
exports.inlineEditIndicatorSuccessfulBackground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.successfulBackground', exports.inlineEditIndicatorSuccessfulBorder, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.successfulBackground', 'Background color for the successful inline edit gutter indicator.'));
exports.inlineEditIndicatorBackground = (0, colorUtils_js_1.registerColor)('inlineEdit.gutterIndicator.background', {
    hcDark: (0, colorUtils_js_1.transparent)('tab.inactiveBackground', 0.5),
    hcLight: (0, colorUtils_js_1.transparent)('tab.inactiveBackground', 0.5),
    dark: (0, colorUtils_js_1.transparent)('tab.inactiveBackground', 0.5),
    light: '#5f5f5f18',
}, (0, nls_js_1.localize)('inlineEdit.gutterIndicator.background', 'Background color for the inline edit gutter indicator.'));
// ------- BORDER COLORS -------
const originalBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.originalBorder', {
    light: colorRegistry_js_1.diffRemoved,
    dark: colorRegistry_js_1.diffRemoved,
    hcDark: colorRegistry_js_1.diffRemoved,
    hcLight: colorRegistry_js_1.diffRemoved
}, (0, nls_js_1.localize)('inlineEdit.originalBorder', 'Border color for the original text in inline edits.'));
const modifiedBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.modifiedBorder', {
    light: (0, colorUtils_js_1.darken)(colorRegistry_js_1.diffInserted, 0.6),
    dark: colorRegistry_js_1.diffInserted,
    hcDark: colorRegistry_js_1.diffInserted,
    hcLight: colorRegistry_js_1.diffInserted
}, (0, nls_js_1.localize)('inlineEdit.modifiedBorder', 'Border color for the modified text in inline edits.'));
const tabWillAcceptModifiedBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.tabWillAcceptModifiedBorder', {
    light: (0, colorUtils_js_1.darken)(modifiedBorder, 0),
    dark: (0, colorUtils_js_1.darken)(modifiedBorder, 0),
    hcDark: (0, colorUtils_js_1.darken)(modifiedBorder, 0),
    hcLight: (0, colorUtils_js_1.darken)(modifiedBorder, 0)
}, (0, nls_js_1.localize)('inlineEdit.tabWillAcceptModifiedBorder', 'Modified border color for the inline edits widget when tab will accept it.'));
const tabWillAcceptOriginalBorder = (0, colorUtils_js_1.registerColor)('inlineEdit.tabWillAcceptOriginalBorder', {
    light: (0, colorUtils_js_1.darken)(originalBorder, 0),
    dark: (0, colorUtils_js_1.darken)(originalBorder, 0),
    hcDark: (0, colorUtils_js_1.darken)(originalBorder, 0),
    hcLight: (0, colorUtils_js_1.darken)(originalBorder, 0)
}, (0, nls_js_1.localize)('inlineEdit.tabWillAcceptOriginalBorder', 'Original border color for the inline edits widget over the original text when tab will accept it.'));
function getModifiedBorderColor(tabAction) {
    return tabAction.map(a => a === inlineEditsViewInterface_js_1.InlineEditTabAction.Accept ? tabWillAcceptModifiedBorder : modifiedBorder);
}
function getOriginalBorderColor(tabAction) {
    return tabAction.map(a => a === inlineEditsViewInterface_js_1.InlineEditTabAction.Accept ? tabWillAcceptOriginalBorder : originalBorder);
}
function getEditorBlendedColor(colorIdentifier, themeService) {
    let color;
    if (typeof colorIdentifier === 'string') {
        color = observeColor(colorIdentifier, themeService);
    }
    else {
        color = colorIdentifier.map((identifier, reader) => observeColor(identifier, themeService).read(reader));
    }
    const backgroundColor = observeColor(colorRegistry_js_1.editorBackground, themeService);
    return color.map((c, reader) => /** @description makeOpaque */ c.makeOpaque(backgroundColor.read(reader)));
}
function getEditorBackgroundColor(editorType) {
    let color;
    switch (editorType) {
        case provideInlineCompletions_js_1.InlineCompletionEditorType.TextEditor:
            color = colorRegistry_js_1.editorBackground;
            break;
        case provideInlineCompletions_js_1.InlineCompletionEditorType.DiffEditor:
            color = colorRegistry_js_1.editorBackground;
            break;
        case provideInlineCompletions_js_1.InlineCompletionEditorType.Notebook:
            color = 'notebook.cellEditorBackground';
            break;
        default:
            (0, assert_js_1.assertNever)(editorType, 'Not supported editor type yet');
    }
    return (0, colorUtils_js_1.asCssVariable)(color);
}
function observeColor(colorIdentifier, themeService) {
    return (0, observable_js_1.observableFromEventOpts)({
        owner: { observeColor: colorIdentifier },
        equalsFn: (a, b) => a.equals(b),
        debugName: () => `observeColor(${colorIdentifier})`
    }, themeService.onDidColorThemeChange, () => {
        const color = themeService.getColorTheme().getColor(colorIdentifier);
        if (!color) {
            throw new errors_js_1.BugIndicatingError(`Missing color: ${colorIdentifier}`);
        }
        return color;
    });
}
// Styles
exports.INLINE_EDITS_BORDER_RADIUS = 3; // also used in CSS file
