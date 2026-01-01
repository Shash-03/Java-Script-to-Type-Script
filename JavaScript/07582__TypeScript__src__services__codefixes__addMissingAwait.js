"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "addMissingAwait";
const propertyAccessCode = ts_js_1.Diagnostics.Property_0_does_not_exist_on_type_1.code;
const callableConstructableErrorCodes = [
    ts_js_1.Diagnostics.This_expression_is_not_callable.code,
    ts_js_1.Diagnostics.This_expression_is_not_constructable.code,
];
const errorCodes = [
    ts_js_1.Diagnostics.An_arithmetic_operand_must_be_of_type_any_number_bigint_or_an_enum_type.code,
    ts_js_1.Diagnostics.The_left_hand_side_of_an_arithmetic_operation_must_be_of_type_any_number_bigint_or_an_enum_type.code,
    ts_js_1.Diagnostics.The_right_hand_side_of_an_arithmetic_operation_must_be_of_type_any_number_bigint_or_an_enum_type.code,
    ts_js_1.Diagnostics.Operator_0_cannot_be_applied_to_type_1.code,
    ts_js_1.Diagnostics.Operator_0_cannot_be_applied_to_types_1_and_2.code,
    ts_js_1.Diagnostics.This_comparison_appears_to_be_unintentional_because_the_types_0_and_1_have_no_overlap.code,
    ts_js_1.Diagnostics.This_condition_will_always_return_true_since_this_0_is_always_defined.code,
    ts_js_1.Diagnostics.Type_0_is_not_an_array_type.code,
    ts_js_1.Diagnostics.Type_0_is_not_an_array_type_or_a_string_type.code,
    ts_js_1.Diagnostics.Type_0_can_only_be_iterated_through_when_using_the_downlevelIteration_flag_or_with_a_target_of_es2015_or_higher.code,
    ts_js_1.Diagnostics.Type_0_is_not_an_array_type_or_a_string_type_or_does_not_have_a_Symbol_iterator_method_that_returns_an_iterator.code,
    ts_js_1.Diagnostics.Type_0_is_not_an_array_type_or_does_not_have_a_Symbol_iterator_method_that_returns_an_iterator.code,
    ts_js_1.Diagnostics.Type_0_must_have_a_Symbol_iterator_method_that_returns_an_iterator.code,
    ts_js_1.Diagnostics.Type_0_must_have_a_Symbol_asyncIterator_method_that_returns_an_async_iterator.code,
    ts_js_1.Diagnostics.Argument_of_type_0_is_not_assignable_to_parameter_of_type_1.code,
    propertyAccessCode,
    ...callableConstructableErrorCodes,
];
(0, ts_codefix_js_1.registerCodeFix)({
    fixIds: [fixId],
    errorCodes,
    getCodeActions: function getCodeActionsToAddMissingAwait(context) {
        const { sourceFile, errorCode, span, cancellationToken, program } = context;
        const expression = getAwaitErrorSpanExpression(sourceFile, errorCode, span, cancellationToken, program);
        if (!expression) {
            return;
        }
        const checker = context.program.getTypeChecker();
        const trackChanges = cb => ts_js_1.textChanges.ChangeTracker.with(context, cb);
        return (0, ts_js_1.compact)([
            getDeclarationSiteFix(context, expression, errorCode, checker, trackChanges),
            getUseSiteFix(context, expression, errorCode, checker, trackChanges),
        ]);
    },
    getAllCodeActions: context => {
        const { sourceFile, program, cancellationToken } = context;
        const checker = context.program.getTypeChecker();
        const fixedDeclarations = new Set();
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (t, diagnostic) => {
            const expression = getAwaitErrorSpanExpression(sourceFile, diagnostic.code, diagnostic, cancellationToken, program);
            if (!expression) {
                return;
            }
            const trackChanges = cb => (cb(t), []);
            return getDeclarationSiteFix(context, expression, diagnostic.code, checker, trackChanges, fixedDeclarations)
                || getUseSiteFix(context, expression, diagnostic.code, checker, trackChanges, fixedDeclarations);
        });
    },
});
function getAwaitErrorSpanExpression(sourceFile, errorCode, span, cancellationToken, program) {
    const expression = (0, ts_js_1.getFixableErrorSpanExpression)(sourceFile, span);
    return expression
        && isMissingAwaitError(sourceFile, errorCode, span, cancellationToken, program)
        && isInsideAwaitableBody(expression) ? expression : undefined;
}
function getDeclarationSiteFix(context, expression, errorCode, checker, trackChanges, fixedDeclarations) {
    const { sourceFile, program, cancellationToken } = context;
    const awaitableInitializers = findAwaitableInitializers(expression, sourceFile, cancellationToken, program, checker);
    if (awaitableInitializers) {
        const initializerChanges = trackChanges(t => {
            (0, ts_js_1.forEach)(awaitableInitializers.initializers, ({ expression }) => makeChange(t, errorCode, sourceFile, checker, expression, fixedDeclarations));
            if (fixedDeclarations && awaitableInitializers.needsSecondPassForFixAll) {
                makeChange(t, errorCode, sourceFile, checker, expression, fixedDeclarations);
            }
        });
        // No fix-all because it will already be included once with the use site fix,
        // and for simplicity the fix-all doesn't let the user choose between use-site and declaration-site fixes.
        return (0, ts_codefix_js_1.createCodeFixActionWithoutFixAll)("addMissingAwaitToInitializer", initializerChanges, awaitableInitializers.initializers.length === 1
            ? [ts_js_1.Diagnostics.Add_await_to_initializer_for_0, awaitableInitializers.initializers[0].declarationSymbol.name]
            : ts_js_1.Diagnostics.Add_await_to_initializers);
    }
}
function getUseSiteFix(context, expression, errorCode, checker, trackChanges, fixedDeclarations) {
    const changes = trackChanges(t => makeChange(t, errorCode, context.sourceFile, checker, expression, fixedDeclarations));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Add_await, fixId, ts_js_1.Diagnostics.Fix_all_expressions_possibly_missing_await);
}
function isMissingAwaitError(sourceFile, errorCode, span, cancellationToken, program) {
    const checker = program.getTypeChecker();
    const diagnostics = checker.getDiagnostics(sourceFile, cancellationToken);
    return (0, ts_js_1.some)(diagnostics, ({ start, length, relatedInformation, code }) => (0, ts_js_1.isNumber)(start) && (0, ts_js_1.isNumber)(length) && (0, ts_js_1.textSpansEqual)({ start, length }, span) &&
        code === errorCode &&
        !!relatedInformation &&
        (0, ts_js_1.some)(relatedInformation, related => related.code === ts_js_1.Diagnostics.Did_you_forget_to_use_await.code));
}
function findAwaitableInitializers(expression, sourceFile, cancellationToken, program, checker) {
    const identifiers = getIdentifiersFromErrorSpanExpression(expression, checker);
    if (!identifiers) {
        return;
    }
    let isCompleteFix = identifiers.isCompleteFix;
    let initializers;
    for (const identifier of identifiers.identifiers) {
        const symbol = checker.getSymbolAtLocation(identifier);
        if (!symbol) {
            continue;
        }
        const declaration = (0, ts_js_1.tryCast)(symbol.valueDeclaration, ts_js_1.isVariableDeclaration);
        const variableName = declaration && (0, ts_js_1.tryCast)(declaration.name, ts_js_1.isIdentifier);
        const variableStatement = (0, ts_js_1.getAncestor)(declaration, ts_js_1.SyntaxKind.VariableStatement);
        if (!declaration || !variableStatement ||
            declaration.type ||
            !declaration.initializer ||
            variableStatement.getSourceFile() !== sourceFile ||
            (0, ts_js_1.hasSyntacticModifier)(variableStatement, ts_js_1.ModifierFlags.Export) ||
            !variableName ||
            !isInsideAwaitableBody(declaration.initializer)) {
            isCompleteFix = false;
            continue;
        }
        const diagnostics = program.getSemanticDiagnostics(sourceFile, cancellationToken);
        const isUsedElsewhere = ts_js_1.FindAllReferences.Core.eachSymbolReferenceInFile(variableName, checker, sourceFile, reference => {
            return identifier !== reference && !symbolReferenceIsAlsoMissingAwait(reference, diagnostics, sourceFile, checker);
        });
        if (isUsedElsewhere) {
            isCompleteFix = false;
            continue;
        }
        (initializers || (initializers = [])).push({
            expression: declaration.initializer,
            declarationSymbol: symbol,
        });
    }
    return initializers && {
        initializers,
        needsSecondPassForFixAll: !isCompleteFix,
    };
}
function getIdentifiersFromErrorSpanExpression(expression, checker) {
    if ((0, ts_js_1.isPropertyAccessExpression)(expression.parent) && (0, ts_js_1.isIdentifier)(expression.parent.expression)) {
        return { identifiers: [expression.parent.expression], isCompleteFix: true };
    }
    if ((0, ts_js_1.isIdentifier)(expression)) {
        return { identifiers: [expression], isCompleteFix: true };
    }
    if ((0, ts_js_1.isBinaryExpression)(expression)) {
        let sides;
        let isCompleteFix = true;
        for (const side of [expression.left, expression.right]) {
            const type = checker.getTypeAtLocation(side);
            if (checker.getPromisedTypeOfPromise(type)) {
                if (!(0, ts_js_1.isIdentifier)(side)) {
                    isCompleteFix = false;
                    continue;
                }
                (sides || (sides = [])).push(side);
            }
        }
        return sides && { identifiers: sides, isCompleteFix };
    }
}
function symbolReferenceIsAlsoMissingAwait(reference, diagnostics, sourceFile, checker) {
    const errorNode = (0, ts_js_1.isPropertyAccessExpression)(reference.parent) ? reference.parent.name :
        (0, ts_js_1.isBinaryExpression)(reference.parent) ? reference.parent :
            reference;
    const diagnostic = (0, ts_js_1.find)(diagnostics, diagnostic => diagnostic.start === errorNode.getStart(sourceFile) &&
        (diagnostic.start + diagnostic.length) === errorNode.getEnd());
    return diagnostic && (0, ts_js_1.contains)(errorCodes, diagnostic.code) ||
        // A Promise is usually not correct in a binary expression (it's not valid
        // in an arithmetic expression and an equality comparison seems unusual),
        // but if the other side of the binary expression has an error, the side
        // is typed `any` which will squash the error that would identify this
        // Promise as an invalid operand. So if the whole binary expression is
        // typed `any` as a result, there is a strong likelihood that this Promise
        // is accidentally missing `await`.
        checker.getTypeAtLocation(errorNode).flags & ts_js_1.TypeFlags.Any;
}
function isInsideAwaitableBody(node) {
    return node.flags & ts_js_1.NodeFlags.AwaitContext || !!(0, ts_js_1.findAncestor)(node, ancestor => ancestor.parent && (0, ts_js_1.isArrowFunction)(ancestor.parent) && ancestor.parent.body === ancestor ||
        (0, ts_js_1.isBlock)(ancestor) && (ancestor.parent.kind === ts_js_1.SyntaxKind.FunctionDeclaration ||
            ancestor.parent.kind === ts_js_1.SyntaxKind.FunctionExpression ||
            ancestor.parent.kind === ts_js_1.SyntaxKind.ArrowFunction ||
            ancestor.parent.kind === ts_js_1.SyntaxKind.MethodDeclaration));
}
function makeChange(changeTracker, errorCode, sourceFile, checker, insertionSite, fixedDeclarations) {
    if ((0, ts_js_1.isForOfStatement)(insertionSite.parent) && !insertionSite.parent.awaitModifier) {
        const exprType = checker.getTypeAtLocation(insertionSite);
        const asyncIter = checker.getAnyAsyncIterableType();
        if (asyncIter && checker.isTypeAssignableTo(exprType, asyncIter)) {
            const forOf = insertionSite.parent;
            changeTracker.replaceNode(sourceFile, forOf, ts_js_1.factory.updateForOfStatement(forOf, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.AwaitKeyword), forOf.initializer, forOf.expression, forOf.statement));
            return;
        }
    }
    if ((0, ts_js_1.isBinaryExpression)(insertionSite)) {
        for (const side of [insertionSite.left, insertionSite.right]) {
            if (fixedDeclarations && (0, ts_js_1.isIdentifier)(side)) {
                const symbol = checker.getSymbolAtLocation(side);
                if (symbol && fixedDeclarations.has((0, ts_js_1.getSymbolId)(symbol))) {
                    continue;
                }
            }
            const type = checker.getTypeAtLocation(side);
            const newNode = checker.getPromisedTypeOfPromise(type) ? ts_js_1.factory.createAwaitExpression(side) : side;
            changeTracker.replaceNode(sourceFile, side, newNode);
        }
    }
    else if (errorCode === propertyAccessCode && (0, ts_js_1.isPropertyAccessExpression)(insertionSite.parent)) {
        if (fixedDeclarations && (0, ts_js_1.isIdentifier)(insertionSite.parent.expression)) {
            const symbol = checker.getSymbolAtLocation(insertionSite.parent.expression);
            if (symbol && fixedDeclarations.has((0, ts_js_1.getSymbolId)(symbol))) {
                return;
            }
        }
        changeTracker.replaceNode(sourceFile, insertionSite.parent.expression, ts_js_1.factory.createParenthesizedExpression(ts_js_1.factory.createAwaitExpression(insertionSite.parent.expression)));
        insertLeadingSemicolonIfNeeded(changeTracker, insertionSite.parent.expression, sourceFile);
    }
    else if ((0, ts_js_1.contains)(callableConstructableErrorCodes, errorCode) && (0, ts_js_1.isCallOrNewExpression)(insertionSite.parent)) {
        if (fixedDeclarations && (0, ts_js_1.isIdentifier)(insertionSite)) {
            const symbol = checker.getSymbolAtLocation(insertionSite);
            if (symbol && fixedDeclarations.has((0, ts_js_1.getSymbolId)(symbol))) {
                return;
            }
        }
        changeTracker.replaceNode(sourceFile, insertionSite, ts_js_1.factory.createParenthesizedExpression(ts_js_1.factory.createAwaitExpression(insertionSite)));
        insertLeadingSemicolonIfNeeded(changeTracker, insertionSite, sourceFile);
    }
    else {
        if (fixedDeclarations && (0, ts_js_1.isVariableDeclaration)(insertionSite.parent) && (0, ts_js_1.isIdentifier)(insertionSite.parent.name)) {
            const symbol = checker.getSymbolAtLocation(insertionSite.parent.name);
            if (symbol && !(0, ts_js_1.tryAddToSet)(fixedDeclarations, (0, ts_js_1.getSymbolId)(symbol))) {
                return;
            }
        }
        changeTracker.replaceNode(sourceFile, insertionSite, ts_js_1.factory.createAwaitExpression(insertionSite));
    }
}
function insertLeadingSemicolonIfNeeded(changeTracker, beforeNode, sourceFile) {
    const precedingToken = (0, ts_js_1.findPrecedingToken)(beforeNode.pos, sourceFile);
    if (precedingToken && (0, ts_js_1.positionIsASICandidate)(precedingToken.end, precedingToken.parent, sourceFile)) {
        changeTracker.insertText(sourceFile, beforeNode.getStart(sourceFile), ";");
    }
}
