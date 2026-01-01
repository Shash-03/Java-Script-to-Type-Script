"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "classSuperMustPrecedeThisAccess";
const errorCodes = [ts_js_1.Diagnostics.super_must_be_called_before_accessing_this_in_the_constructor_of_a_derived_class.code];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions(context) {
        const { sourceFile, span } = context;
        const nodes = getNodes(sourceFile, span.start);
        if (!nodes)
            return undefined;
        const { constructor, superCall } = nodes;
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(t, sourceFile, constructor, superCall));
        return [(0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Make_super_call_the_first_statement_in_the_constructor, fixId, ts_js_1.Diagnostics.Make_all_super_calls_the_first_statement_in_their_constructor)];
    },
    fixIds: [fixId],
    getAllCodeActions(context) {
        const { sourceFile } = context;
        const seenClasses = new Set(); // Ensure we only do this once per class.
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
            const nodes = getNodes(diag.file, diag.start);
            if (!nodes)
                return;
            const { constructor, superCall } = nodes;
            if ((0, ts_js_1.addToSeen)(seenClasses, (0, ts_js_1.getNodeId)(constructor.parent))) {
                doChange(changes, sourceFile, constructor, superCall);
            }
        });
    },
});
function doChange(changes, sourceFile, constructor, superCall) {
    changes.insertNodeAtConstructorStart(sourceFile, constructor, superCall);
    changes.delete(sourceFile, superCall);
}
function getNodes(sourceFile, pos) {
    const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    if (token.kind !== ts_js_1.SyntaxKind.ThisKeyword)
        return undefined;
    const constructor = (0, ts_js_1.getContainingFunction)(token);
    const superCall = findSuperCall(constructor.body);
    // figure out if the `this` access is actually inside the supercall
    // i.e. super(this.a), since in that case we won't suggest a fix
    return superCall && !superCall.expression.arguments.some(arg => (0, ts_js_1.isPropertyAccessExpression)(arg) && arg.expression === token) ? { constructor, superCall } : undefined;
}
function findSuperCall(n) {
    return (0, ts_js_1.isExpressionStatement)(n) && (0, ts_js_1.isSuperCall)(n.expression)
        ? n
        : (0, ts_js_1.isFunctionLike)(n)
            ? undefined
            : (0, ts_js_1.forEachChild)(n, findSuperCall);
}
