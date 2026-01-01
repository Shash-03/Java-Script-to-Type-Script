"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_js_1 = require("../_namespaces/ts.js");
const ts_refactor_js_1 = require("../_namespaces/ts.refactor.js");
const refactorName = "Convert to optional chain expression";
const convertToOptionalChainExpressionMessage = (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Convert_to_optional_chain_expression);
const toOptionalChainAction = {
    name: refactorName,
    description: convertToOptionalChainExpressionMessage,
    kind: "refactor.rewrite.expression.optionalChain",
};
(0, ts_refactor_js_1.registerRefactor)(refactorName, {
    kinds: [toOptionalChainAction.kind],
    getEditsForAction: getRefactorEditsToConvertToOptionalChain,
    getAvailableActions: getRefactorActionsToConvertToOptionalChain,
});
function getRefactorActionsToConvertToOptionalChain(context) {
    const info = getInfo(context, context.triggerReason === "invoked");
    if (!info)
        return ts_js_1.emptyArray;
    if (!(0, ts_refactor_js_1.isRefactorErrorInfo)(info)) {
        return [{
                name: refactorName,
                description: convertToOptionalChainExpressionMessage,
                actions: [toOptionalChainAction],
            }];
    }
    if (context.preferences.provideRefactorNotApplicableReason) {
        return [{
                name: refactorName,
                description: convertToOptionalChainExpressionMessage,
                actions: [{ ...toOptionalChainAction, notApplicableReason: info.error }],
            }];
    }
    return ts_js_1.emptyArray;
}
function getRefactorEditsToConvertToOptionalChain(context, actionName) {
    const info = getInfo(context);
    ts_js_1.Debug.assert(info && !(0, ts_refactor_js_1.isRefactorErrorInfo)(info), "Expected applicable refactor info");
    const edits = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(context.file, context.program.getTypeChecker(), t, info, actionName));
    return { edits, renameFilename: undefined, renameLocation: undefined };
}
function isValidExpression(node) {
    return (0, ts_js_1.isBinaryExpression)(node) || (0, ts_js_1.isConditionalExpression)(node);
}
function isValidStatement(node) {
    return (0, ts_js_1.isExpressionStatement)(node) || (0, ts_js_1.isReturnStatement)(node) || (0, ts_js_1.isVariableStatement)(node);
}
function isValidExpressionOrStatement(node) {
    return isValidExpression(node) || isValidStatement(node);
}
function getInfo(context, considerEmptySpans = true) {
    const { file, program } = context;
    const span = (0, ts_js_1.getRefactorContextSpan)(context);
    const forEmptySpan = span.length === 0;
    if (forEmptySpan && !considerEmptySpans)
        return undefined;
    // selecting fo[|o && foo.ba|]r should be valid, so adjust span to fit start and end tokens
    const startToken = (0, ts_js_1.getTokenAtPosition)(file, span.start);
    const endToken = (0, ts_js_1.findTokenOnLeftOfPosition)(file, span.start + span.length);
    const adjustedSpan = (0, ts_js_1.createTextSpanFromBounds)(startToken.pos, endToken && endToken.end >= startToken.pos ? endToken.getEnd() : startToken.getEnd());
    const parent = forEmptySpan ? getValidParentNodeOfEmptySpan(startToken) : getValidParentNodeContainingSpan(startToken, adjustedSpan);
    const expression = parent && isValidExpressionOrStatement(parent) ? getExpression(parent) : undefined;
    if (!expression)
        return { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_find_convertible_access_expression) };
    const checker = program.getTypeChecker();
    return (0, ts_js_1.isConditionalExpression)(expression) ? getConditionalInfo(expression, checker) : getBinaryInfo(expression);
}
function getConditionalInfo(expression, checker) {
    const condition = expression.condition;
    const finalExpression = getFinalExpressionInChain(expression.whenTrue);
    if (!finalExpression || checker.isNullableType(checker.getTypeAtLocation(finalExpression))) {
        return { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_find_convertible_access_expression) };
    }
    if (((0, ts_js_1.isPropertyAccessExpression)(condition) || (0, ts_js_1.isIdentifier)(condition))
        && getMatchingStart(condition, finalExpression.expression)) {
        return { finalExpression, occurrences: [condition], expression };
    }
    else if ((0, ts_js_1.isBinaryExpression)(condition)) {
        const occurrences = getOccurrencesInExpression(finalExpression.expression, condition);
        return occurrences ? { finalExpression, occurrences, expression } :
            { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_find_matching_access_expressions) };
    }
}
function getBinaryInfo(expression) {
    if (expression.operatorToken.kind !== ts_js_1.SyntaxKind.AmpersandAmpersandToken) {
        return { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Can_only_convert_logical_AND_access_chains) };
    }
    const finalExpression = getFinalExpressionInChain(expression.right);
    if (!finalExpression)
        return { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_find_convertible_access_expression) };
    const occurrences = getOccurrencesInExpression(finalExpression.expression, expression.left);
    return occurrences ? { finalExpression, occurrences, expression } :
        { error: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Could_not_find_matching_access_expressions) };
}
/**
 * Gets a list of property accesses that appear in matchTo and occur in sequence in expression.
 */
function getOccurrencesInExpression(matchTo, expression) {
    const occurrences = [];
    while ((0, ts_js_1.isBinaryExpression)(expression) && expression.operatorToken.kind === ts_js_1.SyntaxKind.AmpersandAmpersandToken) {
        const match = getMatchingStart((0, ts_js_1.skipParentheses)(matchTo), (0, ts_js_1.skipParentheses)(expression.right));
        if (!match) {
            break;
        }
        occurrences.push(match);
        matchTo = match;
        expression = expression.left;
    }
    const finalMatch = getMatchingStart(matchTo, expression);
    if (finalMatch) {
        occurrences.push(finalMatch);
    }
    return occurrences.length > 0 ? occurrences : undefined;
}
/**
 * Returns subchain if chain begins with subchain syntactically.
 */
function getMatchingStart(chain, subchain) {
    if (!(0, ts_js_1.isIdentifier)(subchain) && !(0, ts_js_1.isPropertyAccessExpression)(subchain) && !(0, ts_js_1.isElementAccessExpression)(subchain)) {
        return undefined;
    }
    return chainStartsWith(chain, subchain) ? subchain : undefined;
}
/**
 * Returns true if chain begins with subchain syntactically.
 */
function chainStartsWith(chain, subchain) {
    // skip until we find a matching identifier.
    while ((0, ts_js_1.isCallExpression)(chain) || (0, ts_js_1.isPropertyAccessExpression)(chain) || (0, ts_js_1.isElementAccessExpression)(chain)) {
        if (getTextOfChainNode(chain) === getTextOfChainNode(subchain))
            break;
        chain = chain.expression;
    }
    // check that the chains match at each access. Call chains in subchain are not valid.
    while (((0, ts_js_1.isPropertyAccessExpression)(chain) && (0, ts_js_1.isPropertyAccessExpression)(subchain)) ||
        ((0, ts_js_1.isElementAccessExpression)(chain) && (0, ts_js_1.isElementAccessExpression)(subchain))) {
        if (getTextOfChainNode(chain) !== getTextOfChainNode(subchain))
            return false;
        chain = chain.expression;
        subchain = subchain.expression;
    }
    // check if we have reached a final identifier.
    return (0, ts_js_1.isIdentifier)(chain) && (0, ts_js_1.isIdentifier)(subchain) && chain.getText() === subchain.getText();
}
function getTextOfChainNode(node) {
    if ((0, ts_js_1.isIdentifier)(node) || (0, ts_js_1.isStringOrNumericLiteralLike)(node)) {
        return node.getText();
    }
    if ((0, ts_js_1.isPropertyAccessExpression)(node)) {
        return getTextOfChainNode(node.name);
    }
    if ((0, ts_js_1.isElementAccessExpression)(node)) {
        return getTextOfChainNode(node.argumentExpression);
    }
    return undefined;
}
/**
 * Find the least ancestor of the input node that is a valid type for extraction and contains the input span.
 */
function getValidParentNodeContainingSpan(node, span) {
    while (node.parent) {
        if (isValidExpressionOrStatement(node) && span.length !== 0 && node.end >= span.start + span.length) {
            return node;
        }
        node = node.parent;
    }
    return undefined;
}
/**
 * Finds an ancestor of the input node that is a valid type for extraction, skipping subexpressions.
 */
function getValidParentNodeOfEmptySpan(node) {
    while (node.parent) {
        if (isValidExpressionOrStatement(node) && !isValidExpressionOrStatement(node.parent)) {
            return node;
        }
        node = node.parent;
    }
    return undefined;
}
/**
 * Gets an expression of valid extraction type from a valid statement or expression.
 */
function getExpression(node) {
    if (isValidExpression(node)) {
        return node;
    }
    if ((0, ts_js_1.isVariableStatement)(node)) {
        const variable = (0, ts_js_1.getSingleVariableOfVariableStatement)(node);
        const initializer = variable?.initializer;
        return initializer && isValidExpression(initializer) ? initializer : undefined;
    }
    return node.expression && isValidExpression(node.expression) ? node.expression : undefined;
}
/**
 * Gets a property access expression which may be nested inside of a binary expression. The final
 * expression in an && chain will occur as the right child of the parent binary expression, unless
 * it is followed by a different binary operator.
 * @param node the right child of a binary expression or a call expression.
 */
function getFinalExpressionInChain(node) {
    // foo && |foo.bar === 1|; - here the right child of the && binary expression is another binary expression.
    // the rightmost member of the && chain should be the leftmost child of that expression.
    node = (0, ts_js_1.skipParentheses)(node);
    if ((0, ts_js_1.isBinaryExpression)(node)) {
        return getFinalExpressionInChain(node.left);
    }
    // foo && |foo.bar()()| - nested calls are treated like further accesses.
    else if (((0, ts_js_1.isPropertyAccessExpression)(node) || (0, ts_js_1.isElementAccessExpression)(node) || (0, ts_js_1.isCallExpression)(node)) && !(0, ts_js_1.isOptionalChain)(node)) {
        return node;
    }
    return undefined;
}
/**
 * Creates an access chain from toConvert with '?.' accesses at expressions appearing in occurrences.
 */
function convertOccurrences(checker, toConvert, occurrences) {
    if ((0, ts_js_1.isPropertyAccessExpression)(toConvert) || (0, ts_js_1.isElementAccessExpression)(toConvert) || (0, ts_js_1.isCallExpression)(toConvert)) {
        const chain = convertOccurrences(checker, toConvert.expression, occurrences);
        const lastOccurrence = occurrences.length > 0 ? occurrences[occurrences.length - 1] : undefined;
        const isOccurrence = lastOccurrence?.getText() === toConvert.expression.getText();
        if (isOccurrence)
            occurrences.pop();
        if ((0, ts_js_1.isCallExpression)(toConvert)) {
            return isOccurrence ?
                ts_js_1.factory.createCallChain(chain, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionDotToken), toConvert.typeArguments, toConvert.arguments) :
                ts_js_1.factory.createCallChain(chain, toConvert.questionDotToken, toConvert.typeArguments, toConvert.arguments);
        }
        else if ((0, ts_js_1.isPropertyAccessExpression)(toConvert)) {
            return isOccurrence ?
                ts_js_1.factory.createPropertyAccessChain(chain, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionDotToken), toConvert.name) :
                ts_js_1.factory.createPropertyAccessChain(chain, toConvert.questionDotToken, toConvert.name);
        }
        else if ((0, ts_js_1.isElementAccessExpression)(toConvert)) {
            return isOccurrence ?
                ts_js_1.factory.createElementAccessChain(chain, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionDotToken), toConvert.argumentExpression) :
                ts_js_1.factory.createElementAccessChain(chain, toConvert.questionDotToken, toConvert.argumentExpression);
        }
    }
    return toConvert;
}
function doChange(sourceFile, checker, changes, info, _actionName) {
    const { finalExpression, occurrences, expression } = info;
    const firstOccurrence = occurrences[occurrences.length - 1];
    const convertedChain = convertOccurrences(checker, finalExpression, occurrences);
    if (convertedChain && ((0, ts_js_1.isPropertyAccessExpression)(convertedChain) || (0, ts_js_1.isElementAccessExpression)(convertedChain) || (0, ts_js_1.isCallExpression)(convertedChain))) {
        if ((0, ts_js_1.isBinaryExpression)(expression)) {
            changes.replaceNodeRange(sourceFile, firstOccurrence, finalExpression, convertedChain);
        }
        else if ((0, ts_js_1.isConditionalExpression)(expression)) {
            changes.replaceNode(sourceFile, expression, ts_js_1.factory.createBinaryExpression(convertedChain, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionQuestionToken), expression.whenFalse));
        }
    }
}
