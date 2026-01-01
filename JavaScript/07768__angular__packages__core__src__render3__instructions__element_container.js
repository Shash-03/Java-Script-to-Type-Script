"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ɵɵelementContainerStart = ɵɵelementContainerStart;
exports.ɵɵelementContainerEnd = ɵɵelementContainerEnd;
exports.ɵɵelementContainer = ɵɵelementContainer;
exports.ɵɵdomElementContainerStart = ɵɵdomElementContainerStart;
exports.ɵɵdomElementContainerEnd = ɵɵdomElementContainerEnd;
exports.ɵɵdomElementContainer = ɵɵdomElementContainer;
exports.enableLocateOrCreateElementContainerNodeImpl = enableLocateOrCreateElementContainerNodeImpl;
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
const error_handling_1 = require("../../hydration/error_handling");
const node_lookup_utils_1 = require("../../hydration/node_lookup_utils");
const utils_1 = require("../../hydration/utils");
const assert_1 = require("../../util/assert");
const assert_2 = require("../assert");
const dom_node_manipulation_1 = require("../dom_node_manipulation");
const node_1 = require("../interfaces/node");
const type_checks_1 = require("../interfaces/type_checks");
const view_1 = require("../interfaces/view");
const node_assert_1 = require("../node_assert");
const query_execution_1 = require("../queries/query_execution");
const state_1 = require("../state");
const elements_1 = require("../view/elements");
const shared_1 = require("./shared");
/**
 * Creates a logical container for other nodes (<ng-container>) backed by a comment node in the DOM.
 * The instruction must later be followed by `elementContainerEnd()` call.
 *
 * @param index Index of the element in the LView array
 * @param attrsIndex Index of the container attributes in the `consts` array.
 * @param localRefsIndex Index of the container's local references in the `consts` array.
 * @returns This function returns itself so that it may be chained.
 *
 * Even if this instruction accepts a set of attributes no actual attribute values are propagated to
 * the DOM (as a comment node can't have attributes). Attributes are here only for directive
 * matching purposes and setting initial inputs of directives.
 *
 * @codeGenApi
 */
function ɵɵelementContainerStart(index, attrsIndex, localRefsIndex) {
    const lView = (0, state_1.getLView)();
    ngDevMode && (0, assert_2.assertTNodeCreationIndex)(lView, index);
    const tView = lView[view_1.TVIEW];
    const adjustedIndex = index + view_1.HEADER_OFFSET;
    const tNode = tView.firstCreatePass
        ? (0, elements_1.directiveHostFirstCreatePass)(adjustedIndex, lView, node_1.TNodeType.ElementContainer, 'ng-container', shared_1.findDirectiveDefMatches, (0, state_1.getBindingsEnabled)(), attrsIndex, localRefsIndex)
        : tView.data[adjustedIndex];
    (0, shared_1.elementLikeStartShared)(tNode, lView, index, 'ng-container', _locateOrCreateElementContainerNode);
    if ((0, type_checks_1.isDirectiveHost)(tNode)) {
        const tView = lView[view_1.TVIEW];
        (0, shared_1.createDirectivesInstances)(tView, lView, tNode);
        (0, query_execution_1.executeContentQueries)(tView, tNode, lView);
    }
    if (localRefsIndex != null) {
        (0, shared_1.saveResolvedLocalsInData)(lView, tNode);
    }
    return ɵɵelementContainerStart;
}
/**
 * Mark the end of the <ng-container>.
 * @returns This function returns itself so that it may be chained.
 *
 * @codeGenApi
 */
function ɵɵelementContainerEnd() {
    const tView = (0, state_1.getTView)();
    const initialTNode = (0, state_1.getCurrentTNode)();
    ngDevMode && (0, assert_1.assertDefined)(initialTNode, 'No parent node to close.');
    const currentTNode = (0, shared_1.elementLikeEndShared)(initialTNode);
    if (tView.firstCreatePass) {
        (0, elements_1.directiveHostEndFirstCreatePass)(tView, currentTNode);
    }
    ngDevMode && (0, node_assert_1.assertTNodeType)(currentTNode, node_1.TNodeType.ElementContainer);
    return ɵɵelementContainerEnd;
}
/**
 * Creates an empty logical container using {@link elementContainerStart}
 * and {@link elementContainerEnd}
 *
 * @param index Index of the element in the LView array
 * @param attrsIndex Index of the container attributes in the `consts` array.
 * @param localRefsIndex Index of the container's local references in the `consts` array.
 * @returns This function returns itself so that it may be chained.
 *
 * @codeGenApi
 */
function ɵɵelementContainer(index, attrsIndex, localRefsIndex) {
    ɵɵelementContainerStart(index, attrsIndex, localRefsIndex);
    ɵɵelementContainerEnd();
    return ɵɵelementContainer;
}
/**
 * Creates a DOM-only logical container for other nodes (<ng-container>) backed by a comment node
 * in the DOM. The host node will *not* match any directives.
 *
 * @param index Index of the element in the LView array
 * @param attrsIndex Index of the container attributes in the `consts` array.
 * @param localRefsIndex Index of the container's local references in the `consts` array.
 * @returns This function returns itself so that it may be chained.
 *
 * @codeGenApi
 */
function ɵɵdomElementContainerStart(index, attrsIndex, localRefsIndex) {
    const lView = (0, state_1.getLView)();
    ngDevMode && (0, assert_2.assertTNodeCreationIndex)(lView, index);
    const tView = lView[view_1.TVIEW];
    const adjustedIndex = index + view_1.HEADER_OFFSET;
    const tNode = tView.firstCreatePass
        ? (0, elements_1.domOnlyFirstCreatePass)(adjustedIndex, tView, node_1.TNodeType.ElementContainer, 'ng-container', attrsIndex, localRefsIndex)
        : tView.data[adjustedIndex];
    (0, shared_1.elementLikeStartShared)(tNode, lView, index, 'ng-container', _locateOrCreateElementContainerNode);
    if (localRefsIndex != null) {
        (0, shared_1.saveResolvedLocalsInData)(lView, tNode);
    }
    return ɵɵdomElementContainerStart;
}
/**
 * Mark the end of a directiveless <ng-container>.
 * @returns This function returns itself so that it may be chained.
 *
 * @codeGenApi
 */
function ɵɵdomElementContainerEnd() {
    const initialTNode = (0, state_1.getCurrentTNode)();
    ngDevMode && (0, assert_1.assertDefined)(initialTNode, 'No parent node to close.');
    const currentTNode = (0, shared_1.elementLikeEndShared)(initialTNode);
    ngDevMode && (0, node_assert_1.assertTNodeType)(currentTNode, node_1.TNodeType.ElementContainer);
    return ɵɵelementContainerEnd;
}
/**
 * Creates an empty logical container using {@link domElementContainerStart}
 * and {@link domElementContainerEnd}
 *
 * @param index Index of the element in the LView array
 * @param attrsIndex Index of the container attributes in the `consts` array.
 * @param localRefsIndex Index of the container's local references in the `consts` array.
 * @returns This function returns itself so that it may be chained.
 *
 * @codeGenApi
 */
function ɵɵdomElementContainer(index, attrsIndex, localRefsIndex) {
    ɵɵdomElementContainerStart(index, attrsIndex, localRefsIndex);
    ɵɵdomElementContainerEnd();
    return ɵɵdomElementContainer;
}
let _locateOrCreateElementContainerNode = (tView, lView, tNode, commentText, index) => {
    (0, state_1.lastNodeWasCreated)(true);
    return (0, dom_node_manipulation_1.createCommentNode)(lView[view_1.RENDERER], ngDevMode ? commentText : '');
};
/**
 * Enables hydration code path (to lookup existing elements in DOM)
 * in addition to the regular creation mode of comment nodes that
 * represent <ng-container>'s anchor.
 */
function locateOrCreateElementContainerNode(tView, lView, tNode, commentText, index) {
    let comment;
    const isNodeCreationMode = !(0, utils_1.canHydrateNode)(lView, tNode);
    (0, state_1.lastNodeWasCreated)(isNodeCreationMode);
    // Regular creation mode.
    if (isNodeCreationMode) {
        return (0, dom_node_manipulation_1.createCommentNode)(lView[view_1.RENDERER], ngDevMode ? commentText : '');
    }
    // Hydration mode, looking up existing elements in DOM.
    const hydrationInfo = lView[view_1.HYDRATION];
    const currentRNode = (0, node_lookup_utils_1.locateNextRNode)(hydrationInfo, tView, lView, tNode);
    ngDevMode && (0, error_handling_1.validateNodeExists)(currentRNode, lView, tNode);
    const ngContainerSize = (0, utils_1.getNgContainerSize)(hydrationInfo, index);
    ngDevMode &&
        (0, assert_1.assertNumber)(ngContainerSize, 'Unexpected state: hydrating an <ng-container>, ' + 'but no hydration info is available.');
    (0, utils_1.setSegmentHead)(hydrationInfo, index, currentRNode);
    comment = (0, node_lookup_utils_1.siblingAfter)(ngContainerSize, currentRNode);
    if (ngDevMode) {
        (0, error_handling_1.validateMatchingNode)(comment, Node.COMMENT_NODE, null, lView, tNode);
        (0, utils_1.markRNodeAsClaimedByHydration)(comment);
    }
    return comment;
}
function enableLocateOrCreateElementContainerNodeImpl() {
    _locateOrCreateElementContainerNode = locateOrCreateElementContainerNode;
}
