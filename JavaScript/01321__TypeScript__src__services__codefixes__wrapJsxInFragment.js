"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixID = "wrapJsxInFragment";
const errorCodes = [ts_js_1.Diagnostics.JSX_expressions_must_have_one_parent_element.code];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions: function getCodeActionsToWrapJsxInFragment(context) {
        const { sourceFile, span } = context;
        const node = findNodeToFix(sourceFile, span.start);
        if (!node)
            return undefined;
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(t, sourceFile, node));
        return [(0, ts_codefix_js_1.createCodeFixAction)(fixID, changes, ts_js_1.Diagnostics.Wrap_in_JSX_fragment, fixID, ts_js_1.Diagnostics.Wrap_all_unparented_JSX_in_JSX_fragment)];
    },
    fixIds: [fixID],
    getAllCodeActions: context => (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
        const node = findNodeToFix(context.sourceFile, diag.start);
        if (!node)
            return undefined;
        doChange(changes, context.sourceFile, node);
    }),
});
function findNodeToFix(sourceFile, pos) {
    // The error always at 1st token that is "<" in "<a /><a />"
    const lessThanToken = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    const firstJsxElementOrOpenElement = lessThanToken.parent;
    let binaryExpr = firstJsxElementOrOpenElement.parent;
    if (!(0, ts_js_1.isBinaryExpression)(binaryExpr)) {
        // In case the start element is a JsxSelfClosingElement, it the end.
        // For JsxOpenElement, find one more parent
        binaryExpr = binaryExpr.parent;
        if (!(0, ts_js_1.isBinaryExpression)(binaryExpr))
            return undefined;
    }
    if (!(0, ts_js_1.nodeIsMissing)(binaryExpr.operatorToken))
        return undefined;
    return binaryExpr;
}
function doChange(changeTracker, sf, node) {
    const jsx = flattenInvalidBinaryExpr(node);
    if (jsx)
        changeTracker.replaceNode(sf, node, ts_js_1.factory.createJsxFragment(ts_js_1.factory.createJsxOpeningFragment(), jsx, ts_js_1.factory.createJsxJsxClosingFragment()));
}
// The invalid syntax is constructed as
// InvalidJsxTree :: One of
//     JsxElement CommaToken InvalidJsxTree
//     JsxElement CommaToken JsxElement
function flattenInvalidBinaryExpr(node) {
    const children = [];
    let current = node;
    while (true) {
        if ((0, ts_js_1.isBinaryExpression)(current) && (0, ts_js_1.nodeIsMissing)(current.operatorToken) && current.operatorToken.kind === ts_js_1.SyntaxKind.CommaToken) {
            children.push(current.left);
            if ((0, ts_js_1.isJsxChild)(current.right)) {
                children.push(current.right);
                // Indicates the tree has go to the bottom
                return children;
            }
            else if ((0, ts_js_1.isBinaryExpression)(current.right)) {
                current = current.right;
                continue;
            }
            // Unreachable case
            else
                return undefined;
        }
        // Unreachable case
        else
            return undefined;
    }
}
