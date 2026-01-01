"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_js_1 = require("../_namespaces/ts.js");
const ts_refactor_js_1 = require("../_namespaces/ts.refactor.js");
const refactorName = "Convert arrow function or function expression";
const refactorDescription = (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Convert_arrow_function_or_function_expression);
const toAnonymousFunctionAction = {
    name: "Convert to anonymous function",
    description: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Convert_to_anonymous_function),
    kind: "refactor.rewrite.function.anonymous",
};
const toNamedFunctionAction = {
    name: "Convert to named function",
    description: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Convert_to_named_function),
    kind: "refactor.rewrite.function.named",
};
const toArrowFunctionAction = {
    name: "Convert to arrow function",
    description: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Convert_to_arrow_function),
    kind: "refactor.rewrite.function.arrow",
};
(0, ts_refactor_js_1.registerRefactor)(refactorName, {
    kinds: [
        toAnonymousFunctionAction.kind,
        toNamedFunctionAction.kind,
        toArrowFunctionAction.kind,
    ],
    getEditsForAction: getRefactorEditsToConvertFunctionExpressions,
    getAvailableActions: getRefactorActionsToConvertFunctionExpressions,
});
function getRefactorActionsToConvertFunctionExpressions(context) {
    const { file, startPosition, program, kind } = context;
    const info = getFunctionInfo(file, startPosition, program);
    if (!info)
        return ts_js_1.emptyArray;
    const { selectedVariableDeclaration, func } = info;
    const possibleActions = [];
    const errors = [];
    if ((0, ts_refactor_js_1.refactorKindBeginsWith)(toNamedFunctionAction.kind, kind)) {
        const error = selectedVariableDeclaration || ((0, ts_js_1.isArrowFunction)(func) && (0, ts_js_1.isVariableDeclaration)(func.parent)) ?
            undefined : (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_convert_to_named_function);
        if (error) {
            errors.push({ ...toNamedFunctionAction, notApplicableReason: error });
        }
        else {
            possibleActions.push(toNamedFunctionAction);
        }
    }
    if ((0, ts_refactor_js_1.refactorKindBeginsWith)(toAnonymousFunctionAction.kind, kind)) {
        const error = !selectedVariableDeclaration && (0, ts_js_1.isArrowFunction)(func) ?
            undefined : (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_convert_to_anonymous_function);
        if (error) {
            errors.push({ ...toAnonymousFunctionAction, notApplicableReason: error });
        }
        else {
            possibleActions.push(toAnonymousFunctionAction);
        }
    }
    if ((0, ts_refactor_js_1.refactorKindBeginsWith)(toArrowFunctionAction.kind, kind)) {
        const error = (0, ts_js_1.isFunctionExpression)(func) ? undefined : (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_convert_to_arrow_function);
        if (error) {
            errors.push({ ...toArrowFunctionAction, notApplicableReason: error });
        }
        else {
            possibleActions.push(toArrowFunctionAction);
        }
    }
    return [{
            name: refactorName,
            description: refactorDescription,
            actions: possibleActions.length === 0 && context.preferences.provideRefactorNotApplicableReason ?
                errors : possibleActions,
        }];
}
function getRefactorEditsToConvertFunctionExpressions(context, actionName) {
    const { file, startPosition, program } = context;
    const info = getFunctionInfo(file, startPosition, program);
    if (!info)
        return undefined;
    const { func } = info;
    const edits = [];
    switch (actionName) {
        case toAnonymousFunctionAction.name:
            edits.push(...getEditInfoForConvertToAnonymousFunction(context, func));
            break;
        case toNamedFunctionAction.name:
            const variableInfo = getVariableInfo(func);
            if (!variableInfo)
                return undefined;
            edits.push(...getEditInfoForConvertToNamedFunction(context, func, variableInfo));
            break;
        case toArrowFunctionAction.name:
            if (!(0, ts_js_1.isFunctionExpression)(func))
                return undefined;
            edits.push(...getEditInfoForConvertToArrowFunction(context, func));
            break;
        default:
            return ts_js_1.Debug.fail("invalid action");
    }
    return { renameFilename: undefined, renameLocation: undefined, edits };
}
function containingThis(node) {
    let containsThis = false;
    node.forEachChild(function checkThis(child) {
        if ((0, ts_js_1.isThis)(child)) {
            containsThis = true;
            return;
        }
        if (!(0, ts_js_1.isClassLike)(child) && !(0, ts_js_1.isFunctionDeclaration)(child) && !(0, ts_js_1.isFunctionExpression)(child)) {
            (0, ts_js_1.forEachChild)(child, checkThis);
        }
    });
    return containsThis;
}
function getFunctionInfo(file, startPosition, program) {
    const token = (0, ts_js_1.getTokenAtPosition)(file, startPosition);
    const typeChecker = program.getTypeChecker();
    const func = tryGetFunctionFromVariableDeclaration(file, typeChecker, token.parent);
    if (func && !containingThis(func.body) && !typeChecker.containsArgumentsReference(func)) {
        return { selectedVariableDeclaration: true, func };
    }
    const maybeFunc = (0, ts_js_1.getContainingFunction)(token);
    if (maybeFunc &&
        ((0, ts_js_1.isFunctionExpression)(maybeFunc) || (0, ts_js_1.isArrowFunction)(maybeFunc)) &&
        !(0, ts_js_1.rangeContainsRange)(maybeFunc.body, token) &&
        !containingThis(maybeFunc.body) &&
        !typeChecker.containsArgumentsReference(maybeFunc)) {
        if ((0, ts_js_1.isFunctionExpression)(maybeFunc) && isFunctionReferencedInFile(file, typeChecker, maybeFunc))
            return undefined;
        return { selectedVariableDeclaration: false, func: maybeFunc };
    }
    return undefined;
}
function isSingleVariableDeclaration(parent) {
    return (0, ts_js_1.isVariableDeclaration)(parent) || ((0, ts_js_1.isVariableDeclarationList)(parent) && parent.declarations.length === 1);
}
function tryGetFunctionFromVariableDeclaration(sourceFile, typeChecker, parent) {
    if (!isSingleVariableDeclaration(parent)) {
        return undefined;
    }
    const variableDeclaration = (0, ts_js_1.isVariableDeclaration)(parent) ? parent : (0, ts_js_1.first)(parent.declarations);
    const initializer = variableDeclaration.initializer;
    if (initializer && ((0, ts_js_1.isArrowFunction)(initializer) || (0, ts_js_1.isFunctionExpression)(initializer) && !isFunctionReferencedInFile(sourceFile, typeChecker, initializer))) {
        return initializer;
    }
    return undefined;
}
function convertToBlock(body) {
    if ((0, ts_js_1.isExpression)(body)) {
        const returnStatement = ts_js_1.factory.createReturnStatement(body);
        const file = body.getSourceFile();
        (0, ts_js_1.setTextRange)(returnStatement, body);
        (0, ts_js_1.suppressLeadingAndTrailingTrivia)(returnStatement);
        (0, ts_js_1.copyTrailingAsLeadingComments)(body, returnStatement, file, /*commentKind*/ undefined, /*hasTrailingNewLine*/ true);
        return ts_js_1.factory.createBlock([returnStatement], /*multiLine*/ true);
    }
    else {
        return body;
    }
}
function getVariableInfo(func) {
    const variableDeclaration = func.parent;
    if (!(0, ts_js_1.isVariableDeclaration)(variableDeclaration) || !(0, ts_js_1.isVariableDeclarationInVariableStatement)(variableDeclaration))
        return undefined;
    const variableDeclarationList = variableDeclaration.parent;
    const statement = variableDeclarationList.parent;
    if (!(0, ts_js_1.isVariableDeclarationList)(variableDeclarationList) || !(0, ts_js_1.isVariableStatement)(statement) || !(0, ts_js_1.isIdentifier)(variableDeclaration.name))
        return undefined;
    return { variableDeclaration, variableDeclarationList, statement, name: variableDeclaration.name };
}
function getEditInfoForConvertToAnonymousFunction(context, func) {
    const { file } = context;
    const body = convertToBlock(func.body);
    const newNode = ts_js_1.factory.createFunctionExpression(func.modifiers, func.asteriskToken, /*name*/ undefined, func.typeParameters, func.parameters, func.type, body);
    return ts_js_1.textChanges.ChangeTracker.with(context, t => t.replaceNode(file, func, newNode));
}
function getEditInfoForConvertToNamedFunction(context, func, variableInfo) {
    const { file } = context;
    const body = convertToBlock(func.body);
    const { variableDeclaration, variableDeclarationList, statement, name } = variableInfo;
    (0, ts_js_1.suppressLeadingTrivia)(statement);
    const modifiersFlags = ((0, ts_js_1.getCombinedModifierFlags)(variableDeclaration) & ts_js_1.ModifierFlags.Export) | (0, ts_js_1.getEffectiveModifierFlags)(func);
    const modifiers = ts_js_1.factory.createModifiersFromModifierFlags(modifiersFlags);
    const newNode = ts_js_1.factory.createFunctionDeclaration((0, ts_js_1.length)(modifiers) ? modifiers : undefined, func.asteriskToken, name, func.typeParameters, func.parameters, func.type, body);
    if (variableDeclarationList.declarations.length === 1) {
        return ts_js_1.textChanges.ChangeTracker.with(context, t => t.replaceNode(file, statement, newNode));
    }
    else {
        return ts_js_1.textChanges.ChangeTracker.with(context, t => {
            t.delete(file, variableDeclaration);
            t.insertNodeAfter(file, statement, newNode);
        });
    }
}
function getEditInfoForConvertToArrowFunction(context, func) {
    const { file } = context;
    const statements = func.body.statements;
    const head = statements[0];
    let body;
    if (canBeConvertedToExpression(func.body, head)) {
        body = head.expression;
        (0, ts_js_1.suppressLeadingAndTrailingTrivia)(body);
        (0, ts_js_1.copyComments)(head, body);
    }
    else {
        body = func.body;
    }
    const newNode = ts_js_1.factory.createArrowFunction(func.modifiers, func.typeParameters, func.parameters, func.type, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.EqualsGreaterThanToken), body);
    return ts_js_1.textChanges.ChangeTracker.with(context, t => t.replaceNode(file, func, newNode));
}
function canBeConvertedToExpression(body, head) {
    return body.statements.length === 1 && ((0, ts_js_1.isReturnStatement)(head) && !!head.expression);
}
function isFunctionReferencedInFile(sourceFile, typeChecker, node) {
    return !!node.name && ts_js_1.FindAllReferences.Core.isSymbolReferencedInFile(node.name, typeChecker, sourceFile);
}
