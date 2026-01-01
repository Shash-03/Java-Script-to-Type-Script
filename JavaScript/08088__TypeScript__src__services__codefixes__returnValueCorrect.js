"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "returnValueCorrect";
const fixIdAddReturnStatement = "fixAddReturnStatement";
const fixRemoveBracesFromArrowFunctionBody = "fixRemoveBracesFromArrowFunctionBody";
const fixIdWrapTheBlockWithParen = "fixWrapTheBlockWithParen";
const errorCodes = [
    ts_js_1.Diagnostics.A_function_whose_declared_type_is_neither_undefined_void_nor_any_must_return_a_value.code,
    ts_js_1.Diagnostics.Type_0_is_not_assignable_to_type_1.code,
    ts_js_1.Diagnostics.Argument_of_type_0_is_not_assignable_to_parameter_of_type_1.code,
];
var ProblemKind;
(function (ProblemKind) {
    ProblemKind[ProblemKind["MissingReturnStatement"] = 0] = "MissingReturnStatement";
    ProblemKind[ProblemKind["MissingParentheses"] = 1] = "MissingParentheses";
})(ProblemKind || (ProblemKind = {}));
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    fixIds: [fixIdAddReturnStatement, fixRemoveBracesFromArrowFunctionBody, fixIdWrapTheBlockWithParen],
    getCodeActions: function getCodeActionsToCorrectReturnValue(context) {
        const { program, sourceFile, span: { start }, errorCode } = context;
        const info = getInfo(program.getTypeChecker(), sourceFile, start, errorCode);
        if (!info)
            return undefined;
        if (info.kind === ProblemKind.MissingReturnStatement) {
            return (0, ts_js_1.append)([getActionForfixAddReturnStatement(context, info.expression, info.statement)], (0, ts_js_1.isArrowFunction)(info.declaration) ? getActionForFixRemoveBracesFromArrowFunctionBody(context, info.declaration, info.expression, info.commentSource) : undefined);
        }
        else {
            return [getActionForfixWrapTheBlockWithParen(context, info.declaration, info.expression)];
        }
    },
    getAllCodeActions: context => (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
        const info = getInfo(context.program.getTypeChecker(), diag.file, diag.start, diag.code);
        if (!info)
            return undefined;
        switch (context.fixId) {
            case fixIdAddReturnStatement:
                addReturnStatement(changes, diag.file, info.expression, info.statement);
                break;
            case fixRemoveBracesFromArrowFunctionBody:
                if (!(0, ts_js_1.isArrowFunction)(info.declaration))
                    return undefined;
                removeBlockBodyBrace(changes, diag.file, info.declaration, info.expression, info.commentSource, /*withParen*/ false);
                break;
            case fixIdWrapTheBlockWithParen:
                if (!(0, ts_js_1.isArrowFunction)(info.declaration))
                    return undefined;
                wrapBlockWithParen(changes, diag.file, info.declaration, info.expression);
                break;
            default:
                ts_js_1.Debug.fail(JSON.stringify(context.fixId));
        }
    }),
});
function createObjectTypeFromLabeledExpression(checker, label, expression) {
    const member = checker.createSymbol(ts_js_1.SymbolFlags.Property, label.escapedText);
    member.links.type = checker.getTypeAtLocation(expression);
    const members = (0, ts_js_1.createSymbolTable)([member]);
    return checker.createAnonymousType(/*symbol*/ undefined, members, [], [], []);
}
function getFixInfo(checker, declaration, expectType, isFunctionType) {
    if (!declaration.body || !(0, ts_js_1.isBlock)(declaration.body) || (0, ts_js_1.length)(declaration.body.statements) !== 1)
        return undefined;
    const firstStatement = (0, ts_js_1.first)(declaration.body.statements);
    if ((0, ts_js_1.isExpressionStatement)(firstStatement) && checkFixedAssignableTo(checker, declaration, checker.getTypeAtLocation(firstStatement.expression), expectType, isFunctionType)) {
        return {
            declaration,
            kind: ProblemKind.MissingReturnStatement,
            expression: firstStatement.expression,
            statement: firstStatement,
            commentSource: firstStatement.expression,
        };
    }
    else if ((0, ts_js_1.isLabeledStatement)(firstStatement) && (0, ts_js_1.isExpressionStatement)(firstStatement.statement)) {
        const node = ts_js_1.factory.createObjectLiteralExpression([ts_js_1.factory.createPropertyAssignment(firstStatement.label, firstStatement.statement.expression)]);
        const nodeType = createObjectTypeFromLabeledExpression(checker, firstStatement.label, firstStatement.statement.expression);
        if (checkFixedAssignableTo(checker, declaration, nodeType, expectType, isFunctionType)) {
            return (0, ts_js_1.isArrowFunction)(declaration) ? {
                declaration,
                kind: ProblemKind.MissingParentheses,
                expression: node,
                statement: firstStatement,
                commentSource: firstStatement.statement.expression,
            } : {
                declaration,
                kind: ProblemKind.MissingReturnStatement,
                expression: node,
                statement: firstStatement,
                commentSource: firstStatement.statement.expression,
            };
        }
    }
    else if ((0, ts_js_1.isBlock)(firstStatement) && (0, ts_js_1.length)(firstStatement.statements) === 1) {
        const firstBlockStatement = (0, ts_js_1.first)(firstStatement.statements);
        if ((0, ts_js_1.isLabeledStatement)(firstBlockStatement) && (0, ts_js_1.isExpressionStatement)(firstBlockStatement.statement)) {
            const node = ts_js_1.factory.createObjectLiteralExpression([ts_js_1.factory.createPropertyAssignment(firstBlockStatement.label, firstBlockStatement.statement.expression)]);
            const nodeType = createObjectTypeFromLabeledExpression(checker, firstBlockStatement.label, firstBlockStatement.statement.expression);
            if (checkFixedAssignableTo(checker, declaration, nodeType, expectType, isFunctionType)) {
                return {
                    declaration,
                    kind: ProblemKind.MissingReturnStatement,
                    expression: node,
                    statement: firstStatement,
                    commentSource: firstBlockStatement,
                };
            }
        }
    }
    return undefined;
}
function checkFixedAssignableTo(checker, declaration, exprType, type, isFunctionType) {
    if (isFunctionType) {
        const sig = checker.getSignatureFromDeclaration(declaration);
        if (sig) {
            if ((0, ts_js_1.hasSyntacticModifier)(declaration, ts_js_1.ModifierFlags.Async)) {
                exprType = checker.createPromiseType(exprType);
            }
            const newSig = checker.createSignature(declaration, sig.typeParameters, sig.thisParameter, sig.parameters, exprType, 
            /*typePredicate*/ undefined, sig.minArgumentCount, sig.flags);
            exprType = checker.createAnonymousType(
            /*symbol*/ undefined, (0, ts_js_1.createSymbolTable)(), [newSig], [], []);
        }
        else {
            exprType = checker.getAnyType();
        }
    }
    return checker.isTypeAssignableTo(exprType, type);
}
function getInfo(checker, sourceFile, position, errorCode) {
    const node = (0, ts_js_1.getTokenAtPosition)(sourceFile, position);
    if (!node.parent)
        return undefined;
    const declaration = (0, ts_js_1.findAncestor)(node.parent, ts_js_1.isFunctionLikeDeclaration);
    switch (errorCode) {
        case ts_js_1.Diagnostics.A_function_whose_declared_type_is_neither_undefined_void_nor_any_must_return_a_value.code:
            if (!declaration || !declaration.body || !declaration.type || !(0, ts_js_1.rangeContainsRange)(declaration.type, node))
                return undefined;
            return getFixInfo(checker, declaration, checker.getTypeFromTypeNode(declaration.type), /*isFunctionType*/ false);
        case ts_js_1.Diagnostics.Argument_of_type_0_is_not_assignable_to_parameter_of_type_1.code:
            if (!declaration || !(0, ts_js_1.isCallExpression)(declaration.parent) || !declaration.body)
                return undefined;
            const pos = declaration.parent.arguments.indexOf(declaration);
            if (pos === -1)
                return undefined;
            const type = checker.getContextualTypeForArgumentAtIndex(declaration.parent, pos);
            if (!type)
                return undefined;
            return getFixInfo(checker, declaration, type, /*isFunctionType*/ true);
        case ts_js_1.Diagnostics.Type_0_is_not_assignable_to_type_1.code:
            if (!(0, ts_js_1.isDeclarationName)(node) || !(0, ts_js_1.isVariableLike)(node.parent) && !(0, ts_js_1.isJsxAttribute)(node.parent))
                return undefined;
            const initializer = getVariableLikeInitializer(node.parent);
            if (!initializer || !(0, ts_js_1.isFunctionLikeDeclaration)(initializer) || !initializer.body)
                return undefined;
            return getFixInfo(checker, initializer, checker.getTypeAtLocation(node.parent), /*isFunctionType*/ true);
    }
    return undefined;
}
function getVariableLikeInitializer(declaration) {
    switch (declaration.kind) {
        case ts_js_1.SyntaxKind.VariableDeclaration:
        case ts_js_1.SyntaxKind.Parameter:
        case ts_js_1.SyntaxKind.BindingElement:
        case ts_js_1.SyntaxKind.PropertyDeclaration:
        case ts_js_1.SyntaxKind.PropertyAssignment:
            return declaration.initializer;
        case ts_js_1.SyntaxKind.JsxAttribute:
            return declaration.initializer && ((0, ts_js_1.isJsxExpression)(declaration.initializer) ? declaration.initializer.expression : undefined);
        case ts_js_1.SyntaxKind.ShorthandPropertyAssignment:
        case ts_js_1.SyntaxKind.PropertySignature:
        case ts_js_1.SyntaxKind.EnumMember:
        case ts_js_1.SyntaxKind.JSDocPropertyTag:
        case ts_js_1.SyntaxKind.JSDocParameterTag:
            return undefined;
    }
}
function addReturnStatement(changes, sourceFile, expression, statement) {
    (0, ts_js_1.suppressLeadingAndTrailingTrivia)(expression);
    const probablyNeedSemi = (0, ts_js_1.probablyUsesSemicolons)(sourceFile);
    changes.replaceNode(sourceFile, statement, ts_js_1.factory.createReturnStatement(expression), {
        leadingTriviaOption: ts_js_1.textChanges.LeadingTriviaOption.Exclude,
        trailingTriviaOption: ts_js_1.textChanges.TrailingTriviaOption.Exclude,
        suffix: probablyNeedSemi ? ";" : undefined,
    });
}
function removeBlockBodyBrace(changes, sourceFile, declaration, expression, commentSource, withParen) {
    const newBody = (withParen || (0, ts_js_1.needsParentheses)(expression)) ? ts_js_1.factory.createParenthesizedExpression(expression) : expression;
    (0, ts_js_1.suppressLeadingAndTrailingTrivia)(commentSource);
    (0, ts_js_1.copyComments)(commentSource, newBody);
    changes.replaceNode(sourceFile, declaration.body, newBody);
}
function wrapBlockWithParen(changes, sourceFile, declaration, expression) {
    changes.replaceNode(sourceFile, declaration.body, ts_js_1.factory.createParenthesizedExpression(expression));
}
function getActionForfixAddReturnStatement(context, expression, statement) {
    const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => addReturnStatement(t, context.sourceFile, expression, statement));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Add_a_return_statement, fixIdAddReturnStatement, ts_js_1.Diagnostics.Add_all_missing_return_statement);
}
function getActionForFixRemoveBracesFromArrowFunctionBody(context, declaration, expression, commentSource) {
    const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => removeBlockBodyBrace(t, context.sourceFile, declaration, expression, commentSource, /*withParen*/ false));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Remove_braces_from_arrow_function_body, fixRemoveBracesFromArrowFunctionBody, ts_js_1.Diagnostics.Remove_braces_from_all_arrow_function_bodies_with_relevant_issues);
}
function getActionForfixWrapTheBlockWithParen(context, declaration, expression) {
    const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => wrapBlockWithParen(t, context.sourceFile, declaration, expression));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Wrap_the_following_body_with_parentheses_which_should_be_an_object_literal, fixIdWrapTheBlockWithParen, ts_js_1.Diagnostics.Wrap_all_object_literal_with_parentheses);
}
