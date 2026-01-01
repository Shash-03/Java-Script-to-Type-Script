"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_js_1 = require("../_namespaces/ts.js");
const ts_refactor_js_1 = require("../_namespaces/ts.refactor.js");
const refactorName = "Infer function return type";
const refactorDescription = (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Infer_function_return_type);
const inferReturnTypeAction = {
    name: refactorName,
    description: refactorDescription,
    kind: "refactor.rewrite.function.returnType",
};
(0, ts_refactor_js_1.registerRefactor)(refactorName, {
    kinds: [inferReturnTypeAction.kind],
    getEditsForAction: getRefactorEditsToInferReturnType,
    getAvailableActions: getRefactorActionsToInferReturnType,
});
function getRefactorEditsToInferReturnType(context) {
    const info = getInfo(context);
    if (info && !(0, ts_refactor_js_1.isRefactorErrorInfo)(info)) {
        const edits = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(context.file, t, info.declaration, info.returnTypeNode));
        return { renameFilename: undefined, renameLocation: undefined, edits };
    }
    return undefined;
}
function getRefactorActionsToInferReturnType(context) {
    const info = getInfo(context);
    if (!info)
        return ts_js_1.emptyArray;
    if (!(0, ts_refactor_js_1.isRefactorErrorInfo)(info)) {
        return [{
                name: refactorName,
                description: refactorDescription,
                actions: [inferReturnTypeAction],
            }];
    }
    if (context.preferences.provideRefactorNotApplicableReason) {
        return [{
                name: refactorName,
                description: refactorDescription,
                actions: [{ ...inferReturnTypeAction, notApplicableReason: info.error }],
            }];
    }
    return ts_js_1.emptyArray;
}
function doChange(sourceFile, changes, declaration, typeNode) {
    const closeParen = (0, ts_js_1.findChildOfKind)(declaration, ts_js_1.SyntaxKind.CloseParenToken, sourceFile);
    const needParens = (0, ts_js_1.isArrowFunction)(declaration) && closeParen === undefined;
    const endNode = needParens ? (0, ts_js_1.first)(declaration.parameters) : closeParen;
    if (endNode) {
        if (needParens) {
            changes.insertNodeBefore(sourceFile, endNode, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.OpenParenToken));
            changes.insertNodeAfter(sourceFile, endNode, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.CloseParenToken));
        }
        changes.insertNodeAt(sourceFile, endNode.end, typeNode, { prefix: ": " });
    }
}
function getInfo(context) {
    if ((0, ts_js_1.isInJSFile)(context.file) || !(0, ts_refactor_js_1.refactorKindBeginsWith)(inferReturnTypeAction.kind, context.kind))
        return;
    const token = (0, ts_js_1.getTouchingPropertyName)(context.file, context.startPosition);
    const declaration = (0, ts_js_1.findAncestor)(token, n => (0, ts_js_1.isBlock)(n) || n.parent && (0, ts_js_1.isArrowFunction)(n.parent) && (n.kind === ts_js_1.SyntaxKind.EqualsGreaterThanToken || n.parent.body === n) ? "quit" :
        isConvertibleDeclaration(n));
    if (!declaration || !declaration.body || declaration.type) {
        return { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Return_type_must_be_inferred_from_a_function) };
    }
    const typeChecker = context.program.getTypeChecker();
    let returnType;
    if (typeChecker.isImplementationOfOverload(declaration)) {
        const signatures = typeChecker.getTypeAtLocation(declaration).getCallSignatures();
        if (signatures.length > 1) {
            returnType = typeChecker.getUnionType((0, ts_js_1.mapDefined)(signatures, s => s.getReturnType()));
        }
    }
    if (!returnType) {
        const signature = typeChecker.getSignatureFromDeclaration(declaration);
        if (signature) {
            const typePredicate = typeChecker.getTypePredicateOfSignature(signature);
            if (typePredicate && typePredicate.type) {
                const typePredicateTypeNode = typeChecker.typePredicateToTypePredicateNode(typePredicate, declaration, ts_js_1.NodeBuilderFlags.NoTruncation, ts_js_1.InternalNodeBuilderFlags.AllowUnresolvedNames);
                if (typePredicateTypeNode) {
                    return { declaration, returnTypeNode: typePredicateTypeNode };
                }
            }
            else {
                returnType = typeChecker.getReturnTypeOfSignature(signature);
            }
        }
    }
    if (!returnType) {
        return { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_determine_function_return_type) };
    }
    const returnTypeNode = typeChecker.typeToTypeNode(returnType, declaration, ts_js_1.NodeBuilderFlags.NoTruncation, ts_js_1.InternalNodeBuilderFlags.AllowUnresolvedNames);
    if (returnTypeNode) {
        return { declaration, returnTypeNode };
    }
}
function isConvertibleDeclaration(node) {
    switch (node.kind) {
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.MethodDeclaration:
            return true;
        default:
            return false;
    }
}
