"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchingProjectionSlotIndex = matchingProjectionSlotIndex;
exports.ɵɵprojectionDef = ɵɵprojectionDef;
exports.ɵɵprojection = ɵɵprojection;
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
const views_1 = require("../../hydration/views");
const utils_1 = require("../../i18n/utils");
const array_utils_1 = require("../../util/array_utils");
const assert_1 = require("../assert");
const node_1 = require("../interfaces/node");
const view_1 = require("../interfaces/view");
const node_manipulation_1 = require("../node_manipulation");
const node_selector_matcher_1 = require("../node_selector_matcher");
const state_1 = require("../state");
const tnode_manipulation_1 = require("../tnode_manipulation");
const container_1 = require("../view/container");
const view_manipulation_1 = require("../view_manipulation");
const template_1 = require("./template");
/**
 * Checks a given node against matching projection slots and returns the
 * determined slot index. Returns "null" if no slot matched the given node.
 *
 * This function takes into account the parsed ngProjectAs selector from the
 * node's attributes. If present, it will check whether the ngProjectAs selector
 * matches any of the projection slot selectors.
 */
function matchingProjectionSlotIndex(tNode, projectionSlots) {
    let wildcardNgContentIndex = null;
    const ngProjectAsAttrVal = (0, node_selector_matcher_1.getProjectAsAttrValue)(tNode);
    for (let i = 0; i < projectionSlots.length; i++) {
        const slotValue = projectionSlots[i];
        // The last wildcard projection slot should match all nodes which aren't matching
        // any selector. This is necessary to be backwards compatible with view engine.
        if (slotValue === '*') {
            wildcardNgContentIndex = i;
            continue;
        }
        // If we ran into an `ngProjectAs` attribute, we should match its parsed selector
        // to the list of selectors, otherwise we fall back to matching against the node.
        if (ngProjectAsAttrVal === null
            ? (0, node_selector_matcher_1.isNodeMatchingSelectorList)(tNode, slotValue, /* isProjectionMode */ true)
            : (0, node_selector_matcher_1.isSelectorInSelectorList)(ngProjectAsAttrVal, slotValue)) {
            return i; // first matching selector "captures" a given node
        }
    }
    return wildcardNgContentIndex;
}
/**
 * Instruction to distribute projectable nodes among <ng-content> occurrences in a given template.
 * It takes all the selectors from the entire component's template and decides where
 * each projected node belongs (it re-distributes nodes among "buckets" where each "bucket" is
 * backed by a selector).
 *
 * This function requires CSS selectors to be provided in 2 forms: parsed (by a compiler) and text,
 * un-parsed form.
 *
 * The parsed form is needed for efficient matching of a node against a given CSS selector.
 * The un-parsed, textual form is needed for support of the ngProjectAs attribute.
 *
 * Having a CSS selector in 2 different formats is not ideal, but alternatives have even more
 * drawbacks:
 * - having only a textual form would require runtime parsing of CSS selectors;
 * - we can't have only a parsed as we can't re-construct textual form from it (as entered by a
 * template author).
 *
 * @param projectionSlots? A collection of projection slots. A projection slot can be based
 *        on a parsed CSS selectors or set to the wildcard selector ("*") in order to match
 *        all nodes which do not match any selector. If not specified, a single wildcard
 *        selector projection slot will be defined.
 *
 * @codeGenApi
 */
function ɵɵprojectionDef(projectionSlots) {
    const componentNode = (0, state_1.getLView)()[view_1.DECLARATION_COMPONENT_VIEW][view_1.T_HOST];
    if (!componentNode.projection) {
        // If no explicit projection slots are defined, fall back to a single
        // projection slot with the wildcard selector.
        const numProjectionSlots = projectionSlots ? projectionSlots.length : 1;
        const projectionHeads = (componentNode.projection = (0, array_utils_1.newArray)(numProjectionSlots, null));
        const tails = projectionHeads.slice();
        let componentChild = componentNode.child;
        while (componentChild !== null) {
            // Do not project let declarations so they don't occupy a slot.
            if (componentChild.type !== node_1.TNodeType.LetDeclaration) {
                const slotIndex = projectionSlots
                    ? matchingProjectionSlotIndex(componentChild, projectionSlots)
                    : 0;
                if (slotIndex !== null) {
                    if (tails[slotIndex]) {
                        tails[slotIndex].projectionNext = componentChild;
                    }
                    else {
                        projectionHeads[slotIndex] = componentChild;
                    }
                    tails[slotIndex] = componentChild;
                }
            }
            componentChild = componentChild.next;
        }
    }
}
/**
 * Inserts previously re-distributed projected nodes. This instruction must be preceded by a call
 * to the projectionDef instruction.
 *
 * @param nodeIndex Index of the projection node.
 * @param selectorIndex Index of the slot selector.
 *  - 0 when the selector is `*` (or unspecified as this is the default value),
 *  - 1 based index of the selector from the {@link projectionDef}
 * @param attrs Static attributes set on the `ng-content` node.
 * @param fallbackTemplateFn Template function with fallback content.
 *   Will be rendered if the slot is empty at runtime.
 * @param fallbackDecls Number of declarations in the fallback template.
 * @param fallbackVars Number of variables in the fallback template.
 *
 * @codeGenApi
 */
function ɵɵprojection(nodeIndex, selectorIndex = 0, attrs, fallbackTemplateFn, fallbackDecls, fallbackVars) {
    const lView = (0, state_1.getLView)();
    const tView = (0, state_1.getTView)();
    const fallbackIndex = fallbackTemplateFn ? nodeIndex + 1 : null;
    // Fallback content needs to be declared no matter whether the slot is empty since different
    // instances of the component may or may not insert it. Also it needs to be declare *before*
    // the projection node in order to work correctly with hydration.
    if (fallbackIndex !== null) {
        (0, template_1.declareNoDirectiveHostTemplate)(lView, tView, fallbackIndex, fallbackTemplateFn, fallbackDecls, fallbackVars, null, attrs);
    }
    const tProjectionNode = (0, tnode_manipulation_1.getOrCreateTNode)(tView, view_1.HEADER_OFFSET + nodeIndex, node_1.TNodeType.Projection, null, attrs || null);
    // We can't use viewData[HOST_NODE] because projection nodes can be nested in embedded views.
    if (tProjectionNode.projection === null) {
        tProjectionNode.projection = selectorIndex;
    }
    // `<ng-content>` has no content. Even if there's fallback
    // content, the fallback is shown next to it.
    (0, state_1.setCurrentTNodeAsNotParent)();
    const hydrationInfo = lView[view_1.HYDRATION];
    const isNodeCreationMode = !hydrationInfo || (0, state_1.isInSkipHydrationBlock)();
    const componentHostNode = lView[view_1.DECLARATION_COMPONENT_VIEW][view_1.T_HOST];
    const isEmpty = componentHostNode.projection[tProjectionNode.projection] === null;
    if (isEmpty && fallbackIndex !== null) {
        insertFallbackContent(lView, tView, fallbackIndex);
    }
    else if (isNodeCreationMode && !(0, utils_1.isDetachedByI18n)(tProjectionNode)) {
        // re-distribution of projectable nodes is stored on a component's view level
        (0, node_manipulation_1.applyProjection)(tView, lView, tProjectionNode);
    }
}
/** Inserts the fallback content of a projection slot. Assumes there's no projected content. */
function insertFallbackContent(lView, tView, fallbackIndex) {
    const adjustedIndex = view_1.HEADER_OFFSET + fallbackIndex;
    const fallbackTNode = tView.data[adjustedIndex];
    const fallbackLContainer = lView[adjustedIndex];
    ngDevMode && (0, assert_1.assertTNode)(fallbackTNode);
    ngDevMode && (0, assert_1.assertLContainer)(fallbackLContainer);
    const dehydratedView = (0, views_1.findMatchingDehydratedView)(fallbackLContainer, fallbackTNode.tView.ssrId);
    const fallbackLView = (0, view_manipulation_1.createAndRenderEmbeddedLView)(lView, fallbackTNode, undefined, {
        dehydratedView,
    });
    (0, container_1.addLViewToLContainer)(fallbackLContainer, fallbackLView, 0, (0, view_manipulation_1.shouldAddViewToDom)(fallbackTNode, dehydratedView));
}
