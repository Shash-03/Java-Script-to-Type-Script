"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InlineEditsCollapsedView = void 0;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const dom_js_1 = require("../../../../../../../base/browser/dom.js");
const event_js_1 = require("../../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../../base/common/observable.js");
const colorUtils_js_1 = require("../../../../../../../platform/theme/common/colorUtils.js");
const observableCodeEditor_js_1 = require("../../../../../../browser/observableCodeEditor.js");
const point_js_1 = require("../../../../../../common/core/2d/point.js");
const singleTextEditHelpers_js_1 = require("../../../model/singleTextEditHelpers.js");
const theme_js_1 = require("../theme.js");
const utils_js_1 = require("../utils/utils.js");
class InlineEditsCollapsedView extends lifecycle_js_1.Disposable {
    constructor(_editor, _edit, _accessibilityService) {
        super();
        this._editor = _editor;
        this._edit = _edit;
        this._accessibilityService = _accessibilityService;
        this.onDidClick = event_js_1.Event.None;
        this._iconRef = dom_js_1.n.ref();
        this.isHovered = (0, observable_js_1.constObservable)(false);
        this._editorObs = (0, observableCodeEditor_js_1.observableCodeEditor)(this._editor);
        const firstEdit = this._edit.map(inlineEdit => inlineEdit?.edit?.replacements[0] ?? null);
        const startPosition = firstEdit.map(edit => edit ? (0, singleTextEditHelpers_js_1.singleTextRemoveCommonPrefix)(edit, this._editor.getModel()).range.getStartPosition() : null);
        const observedStartPoint = this._editorObs.observePosition(startPosition, this._store);
        const startPoint = (0, observable_js_1.derived)(reader => {
            const point = observedStartPoint.read(reader);
            if (!point) {
                return null;
            }
            const contentLeft = this._editorObs.layoutInfoContentLeft.read(reader);
            const scrollLeft = this._editorObs.scrollLeft.read(reader);
            return new point_js_1.Point(contentLeft + point.x - scrollLeft, point.y);
        });
        const overlayElement = dom_js_1.n.div({
            class: 'inline-edits-collapsed-view',
            style: {
                position: 'absolute',
                overflow: 'visible',
                top: '0px',
                left: '0px',
                display: 'block',
            },
        }, [
            [this.getCollapsedIndicator(startPoint)],
        ]).keepUpdated(this._store).element;
        this._register(this._editorObs.createOverlayWidget({
            domNode: overlayElement,
            position: (0, observable_js_1.constObservable)(null),
            allowEditorOverflow: false,
            minContentWidthInPx: (0, observable_js_1.constObservable)(0),
        }));
        this.isVisible = this._edit.map((inlineEdit, reader) => !!inlineEdit && startPoint.read(reader) !== null);
    }
    triggerAnimation() {
        if (this._accessibilityService.isMotionReduced()) {
            return new Animation(null, null).finished;
        }
        // PULSE ANIMATION:
        const animation = this._iconRef.element.animate([
            { offset: 0.00, transform: 'translateY(-3px)', },
            { offset: 0.20, transform: 'translateY(1px)', },
            { offset: 0.36, transform: 'translateY(-1px)', },
            { offset: 0.52, transform: 'translateY(1px)', },
            { offset: 0.68, transform: 'translateY(-1px)', },
            { offset: 0.84, transform: 'translateY(1px)', },
            { offset: 1.00, transform: 'translateY(0px)', },
        ], { duration: 2000 });
        return animation.finished;
    }
    getCollapsedIndicator(startPoint) {
        const contentLeft = this._editorObs.layoutInfoContentLeft;
        const startPointTranslated = startPoint.map((p, reader) => p ? p.deltaX(-contentLeft.read(reader)) : null);
        const iconPath = this.createIconPath(startPointTranslated);
        return dom_js_1.n.svg({
            class: 'collapsedView',
            ref: this._iconRef,
            style: {
                position: 'absolute',
                ...(0, utils_js_1.rectToProps)((r) => (0, utils_js_1.getEditorValidOverlayRect)(this._editorObs).read(r)),
                overflow: 'hidden',
                pointerEvents: 'none',
            }
        }, [
            dom_js_1.n.svgElem('path', {
                class: 'collapsedViewPath',
                d: iconPath,
                fill: (0, colorUtils_js_1.asCssVariable)(theme_js_1.inlineEditIndicatorPrimaryBorder),
            }),
        ]);
    }
    createIconPath(indicatorPoint) {
        const width = 6;
        const triangleHeight = 3;
        const baseHeight = 1;
        return indicatorPoint.map(point => {
            if (!point) {
                return new utils_js_1.PathBuilder().build();
            }
            const baseTopLeft = point.deltaX(-width / 2).deltaY(-baseHeight);
            const baseTopRight = baseTopLeft.deltaX(width);
            const baseBottomLeft = baseTopLeft.deltaY(baseHeight);
            const baseBottomRight = baseTopRight.deltaY(baseHeight);
            const triangleBottomCenter = baseBottomLeft.deltaX(width / 2).deltaY(triangleHeight);
            return new utils_js_1.PathBuilder()
                .moveTo(baseTopLeft)
                .lineTo(baseTopRight)
                .lineTo(baseBottomRight)
                .lineTo(triangleBottomCenter)
                .lineTo(baseBottomLeft)
                .lineTo(baseTopLeft)
                .build();
        });
    }
}
exports.InlineEditsCollapsedView = InlineEditsCollapsedView;
