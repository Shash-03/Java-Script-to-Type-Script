"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "convertToAsyncFunction";
const errorCodes = [ts_js_1.Diagnostics.This_may_be_converted_to_an_async_function.code];
let codeActionSucceeded = true;
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions(context) {
        codeActionSucceeded = true;
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => convertToAsyncFunction(t, context.sourceFile, context.span.start, context.program.getTypeChecker()));
        return codeActionSucceeded ? [(0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Convert_to_async_function, fixId, ts_js_1.Diagnostics.Convert_all_to_async_functions)] : [];
    },
    fixIds: [fixId],
    getAllCodeActions: context => (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, err) => convertToAsyncFunction(changes, err.file, err.start, context.program.getTypeChecker())),
});
function convertToAsyncFunction(changes, sourceFile, position, checker) {
    // get the function declaration - returns a promise
    const tokenAtPosition = (0, ts_js_1.getTokenAtPosition)(sourceFile, position);
    let functionToConvert;
    // if the parent of a FunctionLikeDeclaration is a variable declaration, the convertToAsync diagnostic will be reported on the variable name
    if ((0, ts_js_1.isIdentifier)(tokenAtPosition) && (0, ts_js_1.isVariableDeclaration)(tokenAtPosition.parent) &&
        tokenAtPosition.parent.initializer && (0, ts_js_1.isFunctionLikeDeclaration)(tokenAtPosition.parent.initializer)) {
        functionToConvert = tokenAtPosition.parent.initializer;
    }
    else {
        functionToConvert = (0, ts_js_1.tryCast)((0, ts_js_1.getContainingFunction)((0, ts_js_1.getTokenAtPosition)(sourceFile, position)), ts_js_1.canBeConvertedToAsync);
    }
    if (!functionToConvert) {
        return;
    }
    const synthNamesMap = new Map();
    const isInJavascript = (0, ts_js_1.isInJSFile)(functionToConvert);
    const setOfExpressionsToReturn = getAllPromiseExpressionsToReturn(functionToConvert, checker);
    const functionToConvertRenamed = renameCollidingVarNames(functionToConvert, checker, synthNamesMap);
    if (!(0, ts_js_1.returnsPromise)(functionToConvertRenamed, checker)) {
        return;
    }
    const returnStatements = functionToConvertRenamed.body && (0, ts_js_1.isBlock)(functionToConvertRenamed.body) ? getReturnStatementsWithPromiseHandlers(functionToConvertRenamed.body, checker) : ts_js_1.emptyArray;
    const transformer = { checker, synthNamesMap, setOfExpressionsToReturn, isInJSFile: isInJavascript };
    if (!returnStatements.length) {
        return;
    }
    const pos = (0, ts_js_1.skipTrivia)(sourceFile.text, (0, ts_js_1.moveRangePastModifiers)(functionToConvert).pos);
    changes.insertModifierAt(sourceFile, pos, ts_js_1.SyntaxKind.AsyncKeyword, { suffix: " " });
    for (const returnStatement of returnStatements) {
        (0, ts_js_1.forEachChild)(returnStatement, function visit(node) {
            if ((0, ts_js_1.isCallExpression)(node)) {
                const newNodes = transformExpression(node, node, transformer, /*hasContinuation*/ false);
                if (hasFailed()) {
                    return true; // return something truthy to shortcut out of more work
                }
                changes.replaceNodeWithNodes(sourceFile, returnStatement, newNodes);
            }
            else if (!(0, ts_js_1.isFunctionLike)(node)) {
                (0, ts_js_1.forEachChild)(node, visit);
                if (hasFailed()) {
                    return true; // return something truthy to shortcut out of more work
                }
            }
        });
        if (hasFailed()) {
            return; // shortcut out of more work
        }
    }
}
function getReturnStatementsWithPromiseHandlers(body, checker) {
    const res = [];
    (0, ts_js_1.forEachReturnStatement)(body, ret => {
        if ((0, ts_js_1.isReturnStatementWithFixablePromiseHandler)(ret, checker))
            res.push(ret);
    });
    return res;
}
/*
    Finds all of the expressions of promise type that should not be saved in a variable during the refactor
*/
function getAllPromiseExpressionsToReturn(func, checker) {
    if (!func.body) {
        return new Set();
    }
    const setOfExpressionsToReturn = new Set();
    (0, ts_js_1.forEachChild)(func.body, function visit(node) {
        if (isPromiseReturningCallExpression(node, checker, "then")) {
            setOfExpressionsToReturn.add((0, ts_js_1.getNodeId)(node));
            (0, ts_js_1.forEach)(node.arguments, visit);
        }
        else if (isPromiseReturningCallExpression(node, checker, "catch") ||
            isPromiseReturningCallExpression(node, checker, "finally")) {
            setOfExpressionsToReturn.add((0, ts_js_1.getNodeId)(node));
            // if .catch() or .finally() is the last call in the chain, move leftward in the chain until we hit something else that should be returned
            (0, ts_js_1.forEachChild)(node, visit);
        }
        else if (isPromiseTypedExpression(node, checker)) {
            setOfExpressionsToReturn.add((0, ts_js_1.getNodeId)(node));
            // don't recurse here, since we won't refactor any children or arguments of the expression
        }
        else {
            (0, ts_js_1.forEachChild)(node, visit);
        }
    });
    return setOfExpressionsToReturn;
}
function isPromiseReturningCallExpression(node, checker, name) {
    if (!(0, ts_js_1.isCallExpression)(node))
        return false;
    const isExpressionOfName = (0, ts_js_1.hasPropertyAccessExpressionWithName)(node, name);
    const nodeType = isExpressionOfName && checker.getTypeAtLocation(node);
    return !!(nodeType && checker.getPromisedTypeOfPromise(nodeType));
}
// NOTE: this is a mostly copy of `isReferenceToType` from checker.ts. While this violates DRY, it keeps
// `isReferenceToType` in checker local to the checker to avoid the cost of a property lookup on `ts`.
function isReferenceToType(type, target) {
    return ((0, ts_js_1.getObjectFlags)(type) & ts_js_1.ObjectFlags.Reference) !== 0
        && type.target === target;
}
function getExplicitPromisedTypeOfPromiseReturningCallExpression(node, callback, checker) {
    if (node.expression.name.escapedText === "finally") {
        // for a `finally`, there's no type argument
        return undefined;
    }
    // If the call to `then` or `catch` comes from the global `Promise` or `PromiseLike` type, we can safely use the
    // type argument supplied for the callback. For other promise types we would need a more complex heuristic to determine
    // which type argument is safe to use as an annotation.
    const promiseType = checker.getTypeAtLocation(node.expression.expression);
    if (isReferenceToType(promiseType, checker.getPromiseType()) ||
        isReferenceToType(promiseType, checker.getPromiseLikeType())) {
        if (node.expression.name.escapedText === "then") {
            if (callback === (0, ts_js_1.elementAt)(node.arguments, 0)) {
                // for the `onfulfilled` callback, use the first type argument
                return (0, ts_js_1.elementAt)(node.typeArguments, 0);
            }
            else if (callback === (0, ts_js_1.elementAt)(node.arguments, 1)) {
                // for the `onrejected` callback, use the second type argument
                return (0, ts_js_1.elementAt)(node.typeArguments, 1);
            }
        }
        else {
            return (0, ts_js_1.elementAt)(node.typeArguments, 0);
        }
    }
}
function isPromiseTypedExpression(node, checker) {
    if (!(0, ts_js_1.isExpression)(node))
        return false;
    return !!checker.getPromisedTypeOfPromise(checker.getTypeAtLocation(node));
}
/*
    Renaming of identifiers may be necessary as the refactor changes scopes -
    This function collects all existing identifier names and names of identifiers that will be created in the refactor.
    It then checks for any collisions and renames them through getSynthesizedDeepClone
*/
function renameCollidingVarNames(nodeToRename, checker, synthNamesMap) {
    const identsToRenameMap = new Map(); // key is the symbol id
    const collidingSymbolMap = (0, ts_js_1.createMultiMap)();
    (0, ts_js_1.forEachChild)(nodeToRename, function visit(node) {
        if (!(0, ts_js_1.isIdentifier)(node)) {
            (0, ts_js_1.forEachChild)(node, visit);
            return;
        }
        const symbol = checker.getSymbolAtLocation(node);
        if (symbol) {
            const type = checker.getTypeAtLocation(node);
            // Note - the choice of the last call signature is arbitrary
            const lastCallSignature = getLastCallSignature(type, checker);
            const symbolIdString = (0, ts_js_1.getSymbolId)(symbol).toString();
            // If the identifier refers to a function, we want to add the new synthesized variable for the declaration. Example:
            //   fetch('...').then(response => { ... })
            // will eventually become
            //   const response = await fetch('...')
            // so we push an entry for 'response'.
            if (lastCallSignature && !(0, ts_js_1.isParameter)(node.parent) && !(0, ts_js_1.isFunctionLikeDeclaration)(node.parent) && !synthNamesMap.has(symbolIdString)) {
                const firstParameter = (0, ts_js_1.firstOrUndefined)(lastCallSignature.parameters);
                const ident = firstParameter?.valueDeclaration
                    && (0, ts_js_1.isParameter)(firstParameter.valueDeclaration)
                    && (0, ts_js_1.tryCast)(firstParameter.valueDeclaration.name, ts_js_1.isIdentifier)
                    || ts_js_1.factory.createUniqueName("result", ts_js_1.GeneratedIdentifierFlags.Optimistic);
                const synthName = getNewNameIfConflict(ident, collidingSymbolMap);
                synthNamesMap.set(symbolIdString, synthName);
                collidingSymbolMap.add(ident.text, symbol);
            }
            // We only care about identifiers that are parameters, variable declarations, or binding elements
            else if (node.parent && ((0, ts_js_1.isParameter)(node.parent) || (0, ts_js_1.isVariableDeclaration)(node.parent) || (0, ts_js_1.isBindingElement)(node.parent))) {
                const originalName = node.text;
                const collidingSymbols = collidingSymbolMap.get(originalName);
                // if the identifier name conflicts with a different identifier that we've already seen
                if (collidingSymbols && collidingSymbols.some(prevSymbol => prevSymbol !== symbol)) {
                    const newName = getNewNameIfConflict(node, collidingSymbolMap);
                    identsToRenameMap.set(symbolIdString, newName.identifier);
                    synthNamesMap.set(symbolIdString, newName);
                    collidingSymbolMap.add(originalName, symbol);
                }
                else {
                    const identifier = (0, ts_js_1.getSynthesizedDeepClone)(node);
                    synthNamesMap.set(symbolIdString, createSynthIdentifier(identifier));
                    collidingSymbolMap.add(originalName, symbol);
                }
            }
        }
    });
    return (0, ts_js_1.getSynthesizedDeepCloneWithReplacements)(nodeToRename, /*includeTrivia*/ true, original => {
        if ((0, ts_js_1.isBindingElement)(original) && (0, ts_js_1.isIdentifier)(original.name) && (0, ts_js_1.isObjectBindingPattern)(original.parent)) {
            const symbol = checker.getSymbolAtLocation(original.name);
            const renameInfo = symbol && identsToRenameMap.get(String((0, ts_js_1.getSymbolId)(symbol)));
            if (renameInfo && renameInfo.text !== (original.name || original.propertyName).getText()) {
                return ts_js_1.factory.createBindingElement(original.dotDotDotToken, original.propertyName || original.name, renameInfo, original.initializer);
            }
        }
        else if ((0, ts_js_1.isIdentifier)(original)) {
            const symbol = checker.getSymbolAtLocation(original);
            const renameInfo = symbol && identsToRenameMap.get(String((0, ts_js_1.getSymbolId)(symbol)));
            if (renameInfo) {
                return ts_js_1.factory.createIdentifier(renameInfo.text);
            }
        }
    });
}
function getNewNameIfConflict(name, originalNames) {
    const numVarsSameName = (originalNames.get(name.text) || ts_js_1.emptyArray).length;
    const identifier = numVarsSameName === 0 ? name : ts_js_1.factory.createIdentifier(name.text + "_" + numVarsSameName);
    return createSynthIdentifier(identifier);
}
function hasFailed() {
    return !codeActionSucceeded;
}
function silentFail() {
    codeActionSucceeded = false;
    return ts_js_1.emptyArray;
}
// dispatch function to recursively build the refactoring
// should be kept up to date with isFixablePromiseHandler in suggestionDiagnostics.ts
/**
 * @param hasContinuation Whether another `then`, `catch`, or `finally` continuation follows the continuation to which this expression belongs.
 * @param continuationArgName The argument name for the continuation that follows this call.
 */
function transformExpression(returnContextNode, node, transformer, hasContinuation, continuationArgName) {
    if (isPromiseReturningCallExpression(node, transformer.checker, "then")) {
        return transformThen(node, (0, ts_js_1.elementAt)(node.arguments, 0), (0, ts_js_1.elementAt)(node.arguments, 1), transformer, hasContinuation, continuationArgName);
    }
    if (isPromiseReturningCallExpression(node, transformer.checker, "catch")) {
        return transformCatch(node, (0, ts_js_1.elementAt)(node.arguments, 0), transformer, hasContinuation, continuationArgName);
    }
    if (isPromiseReturningCallExpression(node, transformer.checker, "finally")) {
        return transformFinally(node, (0, ts_js_1.elementAt)(node.arguments, 0), transformer, hasContinuation, continuationArgName);
    }
    if ((0, ts_js_1.isPropertyAccessExpression)(node)) {
        return transformExpression(returnContextNode, node.expression, transformer, hasContinuation, continuationArgName);
    }
    const nodeType = transformer.checker.getTypeAtLocation(node);
    if (nodeType && transformer.checker.getPromisedTypeOfPromise(nodeType)) {
        ts_js_1.Debug.assertNode((0, ts_js_1.getOriginalNode)(node).parent, ts_js_1.isPropertyAccessExpression);
        return transformPromiseExpressionOfPropertyAccess(returnContextNode, node, transformer, hasContinuation, continuationArgName);
    }
    return silentFail();
}
function isNullOrUndefined({ checker }, node) {
    if (node.kind === ts_js_1.SyntaxKind.NullKeyword)
        return true;
    if ((0, ts_js_1.isIdentifier)(node) && !(0, ts_js_1.isGeneratedIdentifier)(node) && (0, ts_js_1.idText)(node) === "undefined") {
        const symbol = checker.getSymbolAtLocation(node);
        return !symbol || checker.isUndefinedSymbol(symbol);
    }
    return false;
}
function createUniqueSynthName(prevArgName) {
    const renamedPrevArg = ts_js_1.factory.createUniqueName(prevArgName.identifier.text, ts_js_1.GeneratedIdentifierFlags.Optimistic);
    return createSynthIdentifier(renamedPrevArg);
}
function getPossibleNameForVarDecl(node, transformer, continuationArgName) {
    let possibleNameForVarDecl;
    // If there is another call in the chain after the .catch() or .finally() we are transforming, we will need to save the result of both paths
    // (try block and catch/finally block). To do this, we will need to synthesize a variable that we were not aware of while we were adding
    // identifiers to the synthNamesMap. We will use the continuationArgName and then update the synthNamesMap with a new variable name for
    // the next transformation step
    if (continuationArgName && !shouldReturn(node, transformer)) {
        if (isSynthIdentifier(continuationArgName)) {
            possibleNameForVarDecl = continuationArgName;
            transformer.synthNamesMap.forEach((val, key) => {
                if (val.identifier.text === continuationArgName.identifier.text) {
                    const newSynthName = createUniqueSynthName(continuationArgName);
                    transformer.synthNamesMap.set(key, newSynthName);
                }
            });
        }
        else {
            possibleNameForVarDecl = createSynthIdentifier(ts_js_1.factory.createUniqueName("result", ts_js_1.GeneratedIdentifierFlags.Optimistic), continuationArgName.types);
        }
        // We are about to write a 'let' variable declaration, but `transformExpression` for both
        // the try block and catch/finally block will assign to this name. Setting this flag indicates
        // that future assignments should be written as `name = value` instead of `const name = value`.
        declareSynthIdentifier(possibleNameForVarDecl);
    }
    return possibleNameForVarDecl;
}
function finishCatchOrFinallyTransform(node, transformer, tryStatement, possibleNameForVarDecl, continuationArgName) {
    const statements = [];
    // In order to avoid an implicit any, we will synthesize a type for the declaration using the unions of the types of both paths (try block and catch block)
    let varDeclIdentifier;
    if (possibleNameForVarDecl && !shouldReturn(node, transformer)) {
        varDeclIdentifier = (0, ts_js_1.getSynthesizedDeepClone)(declareSynthIdentifier(possibleNameForVarDecl));
        const typeArray = possibleNameForVarDecl.types;
        const unionType = transformer.checker.getUnionType(typeArray, ts_js_1.UnionReduction.Subtype);
        const unionTypeNode = transformer.isInJSFile ? undefined : transformer.checker.typeToTypeNode(unionType, /*enclosingDeclaration*/ undefined, /*flags*/ undefined);
        const varDecl = [ts_js_1.factory.createVariableDeclaration(varDeclIdentifier, /*exclamationToken*/ undefined, unionTypeNode)];
        const varDeclList = ts_js_1.factory.createVariableStatement(/*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList(varDecl, ts_js_1.NodeFlags.Let));
        statements.push(varDeclList);
    }
    statements.push(tryStatement);
    if (continuationArgName && varDeclIdentifier && isSynthBindingPattern(continuationArgName)) {
        statements.push(ts_js_1.factory.createVariableStatement(
        /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([
            ts_js_1.factory.createVariableDeclaration((0, ts_js_1.getSynthesizedDeepClone)(declareSynthBindingPattern(continuationArgName)), 
            /*exclamationToken*/ undefined, 
            /*type*/ undefined, varDeclIdentifier),
        ], ts_js_1.NodeFlags.Const)));
    }
    return statements;
}
/**
 * @param hasContinuation Whether another `then`, `catch`, or `finally` continuation follows this continuation.
 * @param continuationArgName The argument name for the continuation that follows this call.
 */
function transformFinally(node, onFinally, transformer, hasContinuation, continuationArgName) {
    if (!onFinally || isNullOrUndefined(transformer, onFinally)) {
        // Ignore this call as it has no effect on the result
        return transformExpression(/* returnContextNode */ node, node.expression.expression, transformer, hasContinuation, continuationArgName);
    }
    const possibleNameForVarDecl = getPossibleNameForVarDecl(node, transformer, continuationArgName);
    // Transform the left-hand-side of `.finally` into an array of inlined statements. We pass `true` for hasContinuation as `node` is the outer continuation.
    const inlinedLeftHandSide = transformExpression(/*returnContextNode*/ node, node.expression.expression, transformer, /*hasContinuation*/ true, possibleNameForVarDecl);
    if (hasFailed())
        return silentFail(); // shortcut out of more work
    // Transform the callback argument into an array of inlined statements. We pass whether we have an outer continuation here
    // as that indicates whether `return` is valid.
    const inlinedCallback = transformCallbackArgument(onFinally, hasContinuation, /*continuationArgName*/ undefined, /*inputArgName*/ undefined, node, transformer);
    if (hasFailed())
        return silentFail(); // shortcut out of more work
    const tryBlock = ts_js_1.factory.createBlock(inlinedLeftHandSide);
    const finallyBlock = ts_js_1.factory.createBlock(inlinedCallback);
    const tryStatement = ts_js_1.factory.createTryStatement(tryBlock, /*catchClause*/ undefined, finallyBlock);
    return finishCatchOrFinallyTransform(node, transformer, tryStatement, possibleNameForVarDecl, continuationArgName);
}
/**
 * @param hasContinuation Whether another `then`, `catch`, or `finally` continuation follows this continuation.
 * @param continuationArgName The argument name for the continuation that follows this call.
 */
function transformCatch(node, onRejected, transformer, hasContinuation, continuationArgName) {
    if (!onRejected || isNullOrUndefined(transformer, onRejected)) {
        // Ignore this call as it has no effect on the result
        return transformExpression(/* returnContextNode */ node, node.expression.expression, transformer, hasContinuation, continuationArgName);
    }
    const inputArgName = getArgBindingName(onRejected, transformer);
    const possibleNameForVarDecl = getPossibleNameForVarDecl(node, transformer, continuationArgName);
    // Transform the left-hand-side of `.then`/`.catch` into an array of inlined statements. We pass `true` for hasContinuation as `node` is the outer continuation.
    const inlinedLeftHandSide = transformExpression(/*returnContextNode*/ node, node.expression.expression, transformer, /*hasContinuation*/ true, possibleNameForVarDecl);
    if (hasFailed())
        return silentFail(); // shortcut out of more work
    // Transform the callback argument into an array of inlined statements. We pass whether we have an outer continuation here
    // as that indicates whether `return` is valid.
    const inlinedCallback = transformCallbackArgument(onRejected, hasContinuation, possibleNameForVarDecl, inputArgName, node, transformer);
    if (hasFailed())
        return silentFail(); // shortcut out of more work
    const tryBlock = ts_js_1.factory.createBlock(inlinedLeftHandSide);
    const catchClause = ts_js_1.factory.createCatchClause(inputArgName && (0, ts_js_1.getSynthesizedDeepClone)(declareSynthBindingName(inputArgName)), ts_js_1.factory.createBlock(inlinedCallback));
    const tryStatement = ts_js_1.factory.createTryStatement(tryBlock, catchClause, /*finallyBlock*/ undefined);
    return finishCatchOrFinallyTransform(node, transformer, tryStatement, possibleNameForVarDecl, continuationArgName);
}
/**
 * @param hasContinuation Whether another `then`, `catch`, or `finally` continuation follows this continuation.
 * @param continuationArgName The argument name for the continuation that follows this call.
 */
function transformThen(node, onFulfilled, onRejected, transformer, hasContinuation, continuationArgName) {
    if (!onFulfilled || isNullOrUndefined(transformer, onFulfilled)) {
        // If we don't have an `onfulfilled` callback, try treating this as a `.catch`.
        return transformCatch(node, onRejected, transformer, hasContinuation, continuationArgName);
    }
    // We don't currently support transforming a `.then` with both onfulfilled and onrejected handlers, per GH#38152.
    if (onRejected && !isNullOrUndefined(transformer, onRejected)) {
        return silentFail();
    }
    const inputArgName = getArgBindingName(onFulfilled, transformer);
    // Transform the left-hand-side of `.then` into an array of inlined statements. We pass `true` for hasContinuation as `node` is the outer continuation.
    const inlinedLeftHandSide = transformExpression(node.expression.expression, node.expression.expression, transformer, /*hasContinuation*/ true, inputArgName);
    if (hasFailed())
        return silentFail(); // shortcut out of more work
    // Transform the callback argument into an array of inlined statements. We pass whether we have an outer continuation here
    // as that indicates whether `return` is valid.
    const inlinedCallback = transformCallbackArgument(onFulfilled, hasContinuation, continuationArgName, inputArgName, node, transformer);
    if (hasFailed())
        return silentFail(); // shortcut out of more work
    return (0, ts_js_1.concatenate)(inlinedLeftHandSide, inlinedCallback);
}
/**
 * Transforms the 'x' part of `x.then(...)`, or the 'y()' part of `y().catch(...)`, where 'x' and 'y()' are Promises.
 */
function transformPromiseExpressionOfPropertyAccess(returnContextNode, node, transformer, hasContinuation, continuationArgName) {
    if (shouldReturn(returnContextNode, transformer)) {
        let returnValue = (0, ts_js_1.getSynthesizedDeepClone)(node);
        if (hasContinuation) {
            returnValue = ts_js_1.factory.createAwaitExpression(returnValue);
        }
        return [ts_js_1.factory.createReturnStatement(returnValue)];
    }
    return createVariableOrAssignmentOrExpressionStatement(continuationArgName, ts_js_1.factory.createAwaitExpression(node), /*typeAnnotation*/ undefined);
}
function createVariableOrAssignmentOrExpressionStatement(variableName, rightHandSide, typeAnnotation) {
    if (!variableName || isEmptyBindingName(variableName)) {
        // if there's no argName to assign to, there still might be side effects
        return [ts_js_1.factory.createExpressionStatement(rightHandSide)];
    }
    if (isSynthIdentifier(variableName) && variableName.hasBeenDeclared) {
        // if the variable has already been declared, we don't need "let" or "const"
        return [ts_js_1.factory.createExpressionStatement(ts_js_1.factory.createAssignment((0, ts_js_1.getSynthesizedDeepClone)(referenceSynthIdentifier(variableName)), rightHandSide))];
    }
    return [
        ts_js_1.factory.createVariableStatement(
        /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([
            ts_js_1.factory.createVariableDeclaration((0, ts_js_1.getSynthesizedDeepClone)(declareSynthBindingName(variableName)), 
            /*exclamationToken*/ undefined, typeAnnotation, rightHandSide),
        ], ts_js_1.NodeFlags.Const)),
    ];
}
function maybeAnnotateAndReturn(expressionToReturn, typeAnnotation) {
    if (typeAnnotation && expressionToReturn) {
        const name = ts_js_1.factory.createUniqueName("result", ts_js_1.GeneratedIdentifierFlags.Optimistic);
        return [
            ...createVariableOrAssignmentOrExpressionStatement(createSynthIdentifier(name), expressionToReturn, typeAnnotation),
            ts_js_1.factory.createReturnStatement(name),
        ];
    }
    return [ts_js_1.factory.createReturnStatement(expressionToReturn)];
}
// should be kept up to date with isFixablePromiseArgument in suggestionDiagnostics.ts
/**
 * @param hasContinuation Whether another `then`, `catch`, or `finally` continuation follows the continuation to which this callback belongs.
 * @param continuationArgName The argument name for the continuation that follows this call.
 * @param inputArgName The argument name provided to this call
 */
function transformCallbackArgument(func, hasContinuation, continuationArgName, inputArgName, parent, transformer) {
    switch (func.kind) {
        case ts_js_1.SyntaxKind.NullKeyword:
            // do not produce a transformed statement for a null argument
            break;
        case ts_js_1.SyntaxKind.PropertyAccessExpression:
        case ts_js_1.SyntaxKind.Identifier: // identifier includes undefined
            if (!inputArgName) {
                // undefined was argument passed to promise handler
                break;
            }
            const synthCall = ts_js_1.factory.createCallExpression((0, ts_js_1.getSynthesizedDeepClone)(func), /*typeArguments*/ undefined, isSynthIdentifier(inputArgName) ? [referenceSynthIdentifier(inputArgName)] : []);
            if (shouldReturn(parent, transformer)) {
                return maybeAnnotateAndReturn(synthCall, getExplicitPromisedTypeOfPromiseReturningCallExpression(parent, func, transformer.checker));
            }
            const type = transformer.checker.getTypeAtLocation(func);
            const callSignatures = transformer.checker.getSignaturesOfType(type, ts_js_1.SignatureKind.Call);
            if (!callSignatures.length) {
                // if identifier in handler has no call signatures, it's invalid
                return silentFail();
            }
            const returnType = callSignatures[0].getReturnType();
            const varDeclOrAssignment = createVariableOrAssignmentOrExpressionStatement(continuationArgName, ts_js_1.factory.createAwaitExpression(synthCall), getExplicitPromisedTypeOfPromiseReturningCallExpression(parent, func, transformer.checker));
            if (continuationArgName) {
                continuationArgName.types.push(transformer.checker.getAwaitedType(returnType) || returnType);
            }
            return varDeclOrAssignment;
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ArrowFunction: {
            const funcBody = func.body;
            const returnType = getLastCallSignature(transformer.checker.getTypeAtLocation(func), transformer.checker)?.getReturnType();
            // Arrow functions with block bodies { } will enter this control flow
            if ((0, ts_js_1.isBlock)(funcBody)) {
                let refactoredStmts = [];
                let seenReturnStatement = false;
                for (const statement of funcBody.statements) {
                    if ((0, ts_js_1.isReturnStatement)(statement)) {
                        seenReturnStatement = true;
                        if ((0, ts_js_1.isReturnStatementWithFixablePromiseHandler)(statement, transformer.checker)) {
                            refactoredStmts = refactoredStmts.concat(transformReturnStatementWithFixablePromiseHandler(transformer, statement, hasContinuation, continuationArgName));
                        }
                        else {
                            const possiblyAwaitedRightHandSide = returnType && statement.expression ? getPossiblyAwaitedRightHandSide(transformer.checker, returnType, statement.expression) : statement.expression;
                            refactoredStmts.push(...maybeAnnotateAndReturn(possiblyAwaitedRightHandSide, getExplicitPromisedTypeOfPromiseReturningCallExpression(parent, func, transformer.checker)));
                        }
                    }
                    else if (hasContinuation && (0, ts_js_1.forEachReturnStatement)(statement, ts_js_1.returnTrue)) {
                        // If there is a nested `return` in a callback that has a trailing continuation, we don't transform it as the resulting complexity is too great. For example:
                        //
                        // source                               | result
                        // -------------------------------------| ---------------------------------------
                        // function f(): Promise<number> {      | async function f9(): Promise<number> {
                        //     return foo().then(() => {        |     await foo();
                        //         if (Math.random()) {         |     if (Math.random()) {
                        //             return 1;                |         return 1; // incorrect early return
                        //         }                            |     }
                        //         return 2;                    |     return 2; // incorrect early return
                        //     }).then(a => {                   |     const a = undefined;
                        //         return a + 1;                |     return a + 1;
                        //     });                              | }
                        // }                                    |
                        //
                        // However, branching returns in the outermost continuation are acceptable as no other continuation follows it:
                        //
                        // source                               | result
                        // --------------------------------------|---------------------------------------
                        // function f() {                       | async function f() {
                        //     return foo().then(res => {       |     const res = await foo();
                        //       if (res.ok) {                  |     if (res.ok) {
                        //         return 1;                    |         return 1;
                        //       }                              |     }
                        //       else {                         |     else {
                        //         if (res.buffer.length > 5) { |         if (res.buffer.length > 5) {
                        //           return 2;                  |             return 2;
                        //         }                            |         }
                        //         else {                       |         else {
                        //             return 3;                |             return 3;
                        //         }                            |         }
                        //       }                              |     }
                        //     });                              | }
                        // }                                    |
                        //
                        // We may improve this in the future, but for now the heuristics are too complex
                        return silentFail();
                    }
                    else {
                        refactoredStmts.push(statement);
                    }
                }
                return shouldReturn(parent, transformer)
                    ? refactoredStmts.map(s => (0, ts_js_1.getSynthesizedDeepClone)(s))
                    : removeReturns(refactoredStmts, continuationArgName, transformer, seenReturnStatement);
            }
            else {
                const inlinedStatements = (0, ts_js_1.isFixablePromiseHandler)(funcBody, transformer.checker) ?
                    transformReturnStatementWithFixablePromiseHandler(transformer, ts_js_1.factory.createReturnStatement(funcBody), hasContinuation, continuationArgName) :
                    ts_js_1.emptyArray;
                if (inlinedStatements.length > 0) {
                    return inlinedStatements;
                }
                if (returnType) {
                    const possiblyAwaitedRightHandSide = getPossiblyAwaitedRightHandSide(transformer.checker, returnType, funcBody);
                    if (!shouldReturn(parent, transformer)) {
                        const transformedStatement = createVariableOrAssignmentOrExpressionStatement(continuationArgName, possiblyAwaitedRightHandSide, /*typeAnnotation*/ undefined);
                        if (continuationArgName) {
                            continuationArgName.types.push(transformer.checker.getAwaitedType(returnType) || returnType);
                        }
                        return transformedStatement;
                    }
                    else {
                        return maybeAnnotateAndReturn(possiblyAwaitedRightHandSide, getExplicitPromisedTypeOfPromiseReturningCallExpression(parent, func, transformer.checker));
                    }
                }
                else {
                    return silentFail();
                }
            }
        }
        default:
            // If no cases apply, we've found a transformation body we don't know how to handle, so the refactoring should no-op to avoid deleting code.
            return silentFail();
    }
    return ts_js_1.emptyArray;
}
function getPossiblyAwaitedRightHandSide(checker, type, expr) {
    const rightHandSide = (0, ts_js_1.getSynthesizedDeepClone)(expr);
    return !!checker.getPromisedTypeOfPromise(type) ? ts_js_1.factory.createAwaitExpression(rightHandSide) : rightHandSide;
}
function getLastCallSignature(type, checker) {
    const callSignatures = checker.getSignaturesOfType(type, ts_js_1.SignatureKind.Call);
    return (0, ts_js_1.lastOrUndefined)(callSignatures);
}
function removeReturns(stmts, prevArgName, transformer, seenReturnStatement) {
    const ret = [];
    for (const stmt of stmts) {
        if ((0, ts_js_1.isReturnStatement)(stmt)) {
            if (stmt.expression) {
                const possiblyAwaitedExpression = isPromiseTypedExpression(stmt.expression, transformer.checker) ? ts_js_1.factory.createAwaitExpression(stmt.expression) : stmt.expression;
                if (prevArgName === undefined) {
                    ret.push(ts_js_1.factory.createExpressionStatement(possiblyAwaitedExpression));
                }
                else if (isSynthIdentifier(prevArgName) && prevArgName.hasBeenDeclared) {
                    ret.push(ts_js_1.factory.createExpressionStatement(ts_js_1.factory.createAssignment(referenceSynthIdentifier(prevArgName), possiblyAwaitedExpression)));
                }
                else {
                    ret.push(ts_js_1.factory.createVariableStatement(/*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(declareSynthBindingName(prevArgName), /*exclamationToken*/ undefined, /*type*/ undefined, possiblyAwaitedExpression)], ts_js_1.NodeFlags.Const)));
                }
            }
        }
        else {
            ret.push((0, ts_js_1.getSynthesizedDeepClone)(stmt));
        }
    }
    // if block has no return statement, need to define prevArgName as undefined to prevent undeclared variables
    if (!seenReturnStatement && prevArgName !== undefined) {
        ret.push(ts_js_1.factory.createVariableStatement(/*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(declareSynthBindingName(prevArgName), /*exclamationToken*/ undefined, /*type*/ undefined, ts_js_1.factory.createIdentifier("undefined"))], ts_js_1.NodeFlags.Const)));
    }
    return ret;
}
/**
 * @param hasContinuation Whether another `then`, `catch`, or `finally` continuation follows the continuation to which this statement belongs.
 * @param continuationArgName The argument name for the continuation that follows this call.
 */
function transformReturnStatementWithFixablePromiseHandler(transformer, innerRetStmt, hasContinuation, continuationArgName) {
    let innerCbBody = [];
    (0, ts_js_1.forEachChild)(innerRetStmt, function visit(node) {
        if ((0, ts_js_1.isCallExpression)(node)) {
            const temp = transformExpression(node, node, transformer, hasContinuation, continuationArgName);
            innerCbBody = innerCbBody.concat(temp);
            if (innerCbBody.length > 0) {
                return;
            }
        }
        else if (!(0, ts_js_1.isFunctionLike)(node)) {
            (0, ts_js_1.forEachChild)(node, visit);
        }
    });
    return innerCbBody;
}
function getArgBindingName(funcNode, transformer) {
    const types = [];
    let name;
    if ((0, ts_js_1.isFunctionLikeDeclaration)(funcNode)) {
        if (funcNode.parameters.length > 0) {
            const param = funcNode.parameters[0].name;
            name = getMappedBindingNameOrDefault(param);
        }
    }
    else if ((0, ts_js_1.isIdentifier)(funcNode)) {
        name = getMapEntryOrDefault(funcNode);
    }
    else if ((0, ts_js_1.isPropertyAccessExpression)(funcNode) && (0, ts_js_1.isIdentifier)(funcNode.name)) {
        name = getMapEntryOrDefault(funcNode.name);
    }
    // return undefined argName when arg is null or undefined
    // eslint-disable-next-line local/no-in-operator
    if (!name || "identifier" in name && name.identifier.text === "undefined") {
        return undefined;
    }
    return name;
    function getMappedBindingNameOrDefault(bindingName) {
        if ((0, ts_js_1.isIdentifier)(bindingName))
            return getMapEntryOrDefault(bindingName);
        const elements = (0, ts_js_1.flatMap)(bindingName.elements, element => {
            if ((0, ts_js_1.isOmittedExpression)(element))
                return [];
            return [getMappedBindingNameOrDefault(element.name)];
        });
        return createSynthBindingPattern(bindingName, elements);
    }
    function getMapEntryOrDefault(identifier) {
        const originalNode = getOriginalNode(identifier);
        const symbol = getSymbol(originalNode);
        if (!symbol) {
            return createSynthIdentifier(identifier, types);
        }
        const mapEntry = transformer.synthNamesMap.get((0, ts_js_1.getSymbolId)(symbol).toString());
        return mapEntry || createSynthIdentifier(identifier, types);
    }
    function getSymbol(node) {
        return (0, ts_js_1.tryCast)(node, ts_js_1.canHaveSymbol)?.symbol ?? transformer.checker.getSymbolAtLocation(node);
    }
    function getOriginalNode(node) {
        return node.original ? node.original : node;
    }
}
function isEmptyBindingName(bindingName) {
    if (!bindingName) {
        return true;
    }
    if (isSynthIdentifier(bindingName)) {
        return !bindingName.identifier.text;
    }
    return (0, ts_js_1.every)(bindingName.elements, isEmptyBindingName);
}
function createSynthIdentifier(identifier, types = []) {
    return { kind: 0 /* SynthBindingNameKind.Identifier */, identifier, types, hasBeenDeclared: false, hasBeenReferenced: false };
}
function createSynthBindingPattern(bindingPattern, elements = ts_js_1.emptyArray, types = []) {
    return { kind: 1 /* SynthBindingNameKind.BindingPattern */, bindingPattern, elements, types };
}
function referenceSynthIdentifier(synthId) {
    synthId.hasBeenReferenced = true;
    return synthId.identifier;
}
function declareSynthBindingName(synthName) {
    return isSynthIdentifier(synthName) ? declareSynthIdentifier(synthName) : declareSynthBindingPattern(synthName);
}
function declareSynthBindingPattern(synthPattern) {
    for (const element of synthPattern.elements) {
        declareSynthBindingName(element);
    }
    return synthPattern.bindingPattern;
}
function declareSynthIdentifier(synthId) {
    synthId.hasBeenDeclared = true;
    return synthId.identifier;
}
function isSynthIdentifier(bindingName) {
    return bindingName.kind === 0 /* SynthBindingNameKind.Identifier */;
}
function isSynthBindingPattern(bindingName) {
    return bindingName.kind === 1 /* SynthBindingNameKind.BindingPattern */;
}
function shouldReturn(expression, transformer) {
    return !!expression.original && transformer.setOfExpressionsToReturn.has((0, ts_js_1.getNodeId)(expression.original));
}
