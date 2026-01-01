"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "inferFromUsage";
const errorCodes = [
    // Variable declarations
    ts_js_1.Diagnostics.Variable_0_implicitly_has_type_1_in_some_locations_where_its_type_cannot_be_determined.code,
    // Variable uses
    ts_js_1.Diagnostics.Variable_0_implicitly_has_an_1_type.code,
    // Parameter declarations
    ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type.code,
    ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type.code,
    // Get Accessor declarations
    ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_because_its_get_accessor_lacks_a_return_type_annotation.code,
    ts_js_1.Diagnostics._0_which_lacks_return_type_annotation_implicitly_has_an_1_return_type.code,
    // Set Accessor declarations
    ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_because_its_set_accessor_lacks_a_parameter_type_annotation.code,
    // Property declarations
    ts_js_1.Diagnostics.Member_0_implicitly_has_an_1_type.code,
    //// Suggestions
    // Variable declarations
    ts_js_1.Diagnostics.Variable_0_implicitly_has_type_1_in_some_locations_but_a_better_type_may_be_inferred_from_usage.code,
    // Variable uses
    ts_js_1.Diagnostics.Variable_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code,
    // Parameter declarations
    ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code,
    ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type_but_a_better_type_may_be_inferred_from_usage.code,
    // Get Accessor declarations
    ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_but_a_better_type_for_its_get_accessor_may_be_inferred_from_usage.code,
    ts_js_1.Diagnostics._0_implicitly_has_an_1_return_type_but_a_better_type_may_be_inferred_from_usage.code,
    // Set Accessor declarations
    ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_but_a_better_type_for_its_set_accessor_may_be_inferred_from_usage.code,
    // Property declarations
    ts_js_1.Diagnostics.Member_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code,
    // Function expressions and declarations
    ts_js_1.Diagnostics.this_implicitly_has_type_any_because_it_does_not_have_a_type_annotation.code,
];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions(context) {
        const { sourceFile, program, span: { start }, errorCode, cancellationToken, host, preferences } = context;
        const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, start);
        let declaration;
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, changes => {
            declaration = doChange(changes, sourceFile, token, errorCode, program, cancellationToken, /*markSeen*/ ts_js_1.returnTrue, host, preferences);
        });
        const name = declaration && (0, ts_js_1.getNameOfDeclaration)(declaration);
        return !name || changes.length === 0 ? undefined
            : [(0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, [getDiagnostic(errorCode, token), (0, ts_js_1.getTextOfNode)(name)], fixId, ts_js_1.Diagnostics.Infer_all_types_from_usage)];
    },
    fixIds: [fixId],
    getAllCodeActions(context) {
        const { sourceFile, program, cancellationToken, host, preferences } = context;
        const markSeen = (0, ts_js_1.nodeSeenTracker)();
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, err) => {
            doChange(changes, sourceFile, (0, ts_js_1.getTokenAtPosition)(err.file, err.start), err.code, program, cancellationToken, markSeen, host, preferences);
        });
    },
});
function getDiagnostic(errorCode, token) {
    switch (errorCode) {
        case ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type.code:
        case ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code:
            return (0, ts_js_1.isSetAccessorDeclaration)((0, ts_js_1.getContainingFunction)(token)) ? ts_js_1.Diagnostics.Infer_type_of_0_from_usage : ts_js_1.Diagnostics.Infer_parameter_types_from_usage; // TODO: GH#18217
        case ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type.code:
        case ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Infer_parameter_types_from_usage;
        case ts_js_1.Diagnostics.this_implicitly_has_type_any_because_it_does_not_have_a_type_annotation.code:
            return ts_js_1.Diagnostics.Infer_this_type_of_0_from_usage;
        default:
            return ts_js_1.Diagnostics.Infer_type_of_0_from_usage;
    }
}
/** Map suggestion code to error code */
function mapSuggestionDiagnostic(errorCode) {
    switch (errorCode) {
        case ts_js_1.Diagnostics.Variable_0_implicitly_has_type_1_in_some_locations_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Variable_0_implicitly_has_type_1_in_some_locations_where_its_type_cannot_be_determined.code;
        case ts_js_1.Diagnostics.Variable_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Variable_0_implicitly_has_an_1_type.code;
        case ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type.code;
        case ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type.code;
        case ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_but_a_better_type_for_its_get_accessor_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_because_its_get_accessor_lacks_a_return_type_annotation.code;
        case ts_js_1.Diagnostics._0_implicitly_has_an_1_return_type_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics._0_which_lacks_return_type_annotation_implicitly_has_an_1_return_type.code;
        case ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_but_a_better_type_for_its_set_accessor_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_because_its_set_accessor_lacks_a_parameter_type_annotation.code;
        case ts_js_1.Diagnostics.Member_0_implicitly_has_an_1_type_but_a_better_type_may_be_inferred_from_usage.code:
            return ts_js_1.Diagnostics.Member_0_implicitly_has_an_1_type.code;
    }
    return errorCode;
}
function doChange(changes, sourceFile, token, errorCode, program, cancellationToken, markSeen, host, preferences) {
    if (!(0, ts_js_1.isParameterPropertyModifier)(token.kind) && token.kind !== ts_js_1.SyntaxKind.Identifier && token.kind !== ts_js_1.SyntaxKind.DotDotDotToken && token.kind !== ts_js_1.SyntaxKind.ThisKeyword) {
        return undefined;
    }
    const { parent } = token;
    const importAdder = (0, ts_codefix_js_1.createImportAdder)(sourceFile, program, preferences, host);
    errorCode = mapSuggestionDiagnostic(errorCode);
    switch (errorCode) {
        // Variable and Property declarations
        case ts_js_1.Diagnostics.Member_0_implicitly_has_an_1_type.code:
        case ts_js_1.Diagnostics.Variable_0_implicitly_has_type_1_in_some_locations_where_its_type_cannot_be_determined.code:
            if (((0, ts_js_1.isVariableDeclaration)(parent) && markSeen(parent)) || (0, ts_js_1.isPropertyDeclaration)(parent) || (0, ts_js_1.isPropertySignature)(parent)) { // handle bad location
                annotateVariableDeclaration(changes, importAdder, sourceFile, parent, program, host, cancellationToken);
                importAdder.writeFixes(changes);
                return parent;
            }
            if ((0, ts_js_1.isPropertyAccessExpression)(parent)) {
                const type = inferTypeForVariableFromUsage(parent.name, program, cancellationToken);
                const typeNode = (0, ts_js_1.getTypeNodeIfAccessible)(type, parent, program, host);
                if (typeNode) {
                    // Note that the codefix will never fire with an existing `@type` tag, so there is no need to merge tags
                    const typeTag = ts_js_1.factory.createJSDocTypeTag(/*tagName*/ undefined, ts_js_1.factory.createJSDocTypeExpression(typeNode), /*comment*/ undefined);
                    changes.addJSDocTags(sourceFile, (0, ts_js_1.cast)(parent.parent.parent, ts_js_1.isExpressionStatement), [typeTag]);
                }
                importAdder.writeFixes(changes);
                return parent;
            }
            return undefined;
        case ts_js_1.Diagnostics.Variable_0_implicitly_has_an_1_type.code: {
            const symbol = program.getTypeChecker().getSymbolAtLocation(token);
            if (symbol && symbol.valueDeclaration && (0, ts_js_1.isVariableDeclaration)(symbol.valueDeclaration) && markSeen(symbol.valueDeclaration)) {
                annotateVariableDeclaration(changes, importAdder, (0, ts_js_1.getSourceFileOfNode)(symbol.valueDeclaration), symbol.valueDeclaration, program, host, cancellationToken);
                importAdder.writeFixes(changes);
                return symbol.valueDeclaration;
            }
            return undefined;
        }
    }
    const containingFunction = (0, ts_js_1.getContainingFunction)(token);
    if (containingFunction === undefined) {
        return undefined;
    }
    let declaration;
    switch (errorCode) {
        // Parameter declarations
        case ts_js_1.Diagnostics.Parameter_0_implicitly_has_an_1_type.code:
            if ((0, ts_js_1.isSetAccessorDeclaration)(containingFunction)) {
                annotateSetAccessor(changes, importAdder, sourceFile, containingFunction, program, host, cancellationToken);
                declaration = containingFunction;
                break;
            }
        // falls through
        case ts_js_1.Diagnostics.Rest_parameter_0_implicitly_has_an_any_type.code:
            if (markSeen(containingFunction)) {
                const param = (0, ts_js_1.cast)(parent, ts_js_1.isParameter);
                annotateParameters(changes, importAdder, sourceFile, param, containingFunction, program, host, cancellationToken);
                declaration = param;
            }
            break;
        // Get Accessor declarations
        case ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_because_its_get_accessor_lacks_a_return_type_annotation.code:
        case ts_js_1.Diagnostics._0_which_lacks_return_type_annotation_implicitly_has_an_1_return_type.code:
            if ((0, ts_js_1.isGetAccessorDeclaration)(containingFunction) && (0, ts_js_1.isIdentifier)(containingFunction.name)) {
                annotate(changes, importAdder, sourceFile, containingFunction, inferTypeForVariableFromUsage(containingFunction.name, program, cancellationToken), program, host);
                declaration = containingFunction;
            }
            break;
        // Set Accessor declarations
        case ts_js_1.Diagnostics.Property_0_implicitly_has_type_any_because_its_set_accessor_lacks_a_parameter_type_annotation.code:
            if ((0, ts_js_1.isSetAccessorDeclaration)(containingFunction)) {
                annotateSetAccessor(changes, importAdder, sourceFile, containingFunction, program, host, cancellationToken);
                declaration = containingFunction;
            }
            break;
        // Function 'this'
        case ts_js_1.Diagnostics.this_implicitly_has_type_any_because_it_does_not_have_a_type_annotation.code:
            if (ts_js_1.textChanges.isThisTypeAnnotatable(containingFunction) && markSeen(containingFunction)) {
                annotateThis(changes, sourceFile, containingFunction, program, host, cancellationToken);
                declaration = containingFunction;
            }
            break;
        default:
            return ts_js_1.Debug.fail(String(errorCode));
    }
    importAdder.writeFixes(changes);
    return declaration;
}
function annotateVariableDeclaration(changes, importAdder, sourceFile, declaration, program, host, cancellationToken) {
    if ((0, ts_js_1.isIdentifier)(declaration.name)) {
        annotate(changes, importAdder, sourceFile, declaration, inferTypeForVariableFromUsage(declaration.name, program, cancellationToken), program, host);
    }
}
function annotateParameters(changes, importAdder, sourceFile, parameterDeclaration, containingFunction, program, host, cancellationToken) {
    if (!(0, ts_js_1.isIdentifier)(parameterDeclaration.name)) {
        return;
    }
    const parameterInferences = inferTypeForParametersFromUsage(containingFunction, sourceFile, program, cancellationToken);
    ts_js_1.Debug.assert(containingFunction.parameters.length === parameterInferences.length, "Parameter count and inference count should match");
    if ((0, ts_js_1.isInJSFile)(containingFunction)) {
        annotateJSDocParameters(changes, sourceFile, parameterInferences, program, host);
    }
    else {
        const needParens = (0, ts_js_1.isArrowFunction)(containingFunction) && !(0, ts_js_1.findChildOfKind)(containingFunction, ts_js_1.SyntaxKind.OpenParenToken, sourceFile);
        if (needParens)
            changes.insertNodeBefore(sourceFile, (0, ts_js_1.first)(containingFunction.parameters), ts_js_1.factory.createToken(ts_js_1.SyntaxKind.OpenParenToken));
        for (const { declaration, type } of parameterInferences) {
            if (declaration && !declaration.type && !declaration.initializer) {
                annotate(changes, importAdder, sourceFile, declaration, type, program, host);
            }
        }
        if (needParens)
            changes.insertNodeAfter(sourceFile, (0, ts_js_1.last)(containingFunction.parameters), ts_js_1.factory.createToken(ts_js_1.SyntaxKind.CloseParenToken));
    }
}
function annotateThis(changes, sourceFile, containingFunction, program, host, cancellationToken) {
    const references = getFunctionReferences(containingFunction, sourceFile, program, cancellationToken);
    if (!references || !references.length) {
        return;
    }
    const thisInference = inferTypeFromReferences(program, references, cancellationToken).thisParameter();
    const typeNode = (0, ts_js_1.getTypeNodeIfAccessible)(thisInference, containingFunction, program, host);
    if (!typeNode) {
        return;
    }
    if ((0, ts_js_1.isInJSFile)(containingFunction)) {
        annotateJSDocThis(changes, sourceFile, containingFunction, typeNode);
    }
    else {
        changes.tryInsertThisTypeAnnotation(sourceFile, containingFunction, typeNode);
    }
}
function annotateJSDocThis(changes, sourceFile, containingFunction, typeNode) {
    changes.addJSDocTags(sourceFile, containingFunction, [
        ts_js_1.factory.createJSDocThisTag(/*tagName*/ undefined, ts_js_1.factory.createJSDocTypeExpression(typeNode)),
    ]);
}
function annotateSetAccessor(changes, importAdder, sourceFile, setAccessorDeclaration, program, host, cancellationToken) {
    const param = (0, ts_js_1.firstOrUndefined)(setAccessorDeclaration.parameters);
    if (param && (0, ts_js_1.isIdentifier)(setAccessorDeclaration.name) && (0, ts_js_1.isIdentifier)(param.name)) {
        let type = inferTypeForVariableFromUsage(setAccessorDeclaration.name, program, cancellationToken);
        if (type === program.getTypeChecker().getAnyType()) {
            type = inferTypeForVariableFromUsage(param.name, program, cancellationToken);
        }
        if ((0, ts_js_1.isInJSFile)(setAccessorDeclaration)) {
            annotateJSDocParameters(changes, sourceFile, [{ declaration: param, type }], program, host);
        }
        else {
            annotate(changes, importAdder, sourceFile, param, type, program, host);
        }
    }
}
function annotate(changes, importAdder, sourceFile, declaration, type, program, host) {
    const typeNode = (0, ts_js_1.getTypeNodeIfAccessible)(type, declaration, program, host);
    if (typeNode) {
        if ((0, ts_js_1.isInJSFile)(sourceFile) && declaration.kind !== ts_js_1.SyntaxKind.PropertySignature) {
            const parent = (0, ts_js_1.isVariableDeclaration)(declaration) ? (0, ts_js_1.tryCast)(declaration.parent.parent, ts_js_1.isVariableStatement) : declaration;
            if (!parent) {
                return;
            }
            const typeExpression = ts_js_1.factory.createJSDocTypeExpression(typeNode);
            const typeTag = (0, ts_js_1.isGetAccessorDeclaration)(declaration) ? ts_js_1.factory.createJSDocReturnTag(/*tagName*/ undefined, typeExpression, /*comment*/ undefined) : ts_js_1.factory.createJSDocTypeTag(/*tagName*/ undefined, typeExpression, /*comment*/ undefined);
            changes.addJSDocTags(sourceFile, parent, [typeTag]);
        }
        else if (!tryReplaceImportTypeNodeWithAutoImport(typeNode, declaration, sourceFile, changes, importAdder, (0, ts_js_1.getEmitScriptTarget)(program.getCompilerOptions()))) {
            changes.tryInsertTypeAnnotation(sourceFile, declaration, typeNode);
        }
    }
}
function tryReplaceImportTypeNodeWithAutoImport(typeNode, declaration, sourceFile, changes, importAdder, scriptTarget) {
    const importableReference = (0, ts_codefix_js_1.tryGetAutoImportableReferenceFromTypeNode)(typeNode, scriptTarget);
    if (importableReference && changes.tryInsertTypeAnnotation(sourceFile, declaration, importableReference.typeNode)) {
        (0, ts_js_1.forEach)(importableReference.symbols, s => importAdder.addImportFromExportedSymbol(s, /*isValidTypeOnlyUseSite*/ true));
        return true;
    }
    return false;
}
function annotateJSDocParameters(changes, sourceFile, parameterInferences, program, host) {
    const signature = parameterInferences.length && parameterInferences[0].declaration.parent;
    if (!signature) {
        return;
    }
    const inferences = (0, ts_js_1.mapDefined)(parameterInferences, inference => {
        const param = inference.declaration;
        // only infer parameters that have (1) no type and (2) an accessible inferred type
        if (param.initializer || (0, ts_js_1.getJSDocType)(param) || !(0, ts_js_1.isIdentifier)(param.name)) {
            return;
        }
        const typeNode = inference.type && (0, ts_js_1.getTypeNodeIfAccessible)(inference.type, param, program, host);
        if (typeNode) {
            const name = ts_js_1.factory.cloneNode(param.name);
            (0, ts_js_1.setEmitFlags)(name, ts_js_1.EmitFlags.NoComments | ts_js_1.EmitFlags.NoNestedComments);
            return { name: ts_js_1.factory.cloneNode(param.name), param, isOptional: !!inference.isOptional, typeNode };
        }
    });
    if (!inferences.length) {
        return;
    }
    if ((0, ts_js_1.isArrowFunction)(signature) || (0, ts_js_1.isFunctionExpression)(signature)) {
        const needParens = (0, ts_js_1.isArrowFunction)(signature) && !(0, ts_js_1.findChildOfKind)(signature, ts_js_1.SyntaxKind.OpenParenToken, sourceFile);
        if (needParens) {
            changes.insertNodeBefore(sourceFile, (0, ts_js_1.first)(signature.parameters), ts_js_1.factory.createToken(ts_js_1.SyntaxKind.OpenParenToken));
        }
        (0, ts_js_1.forEach)(inferences, ({ typeNode, param }) => {
            const typeTag = ts_js_1.factory.createJSDocTypeTag(/*tagName*/ undefined, ts_js_1.factory.createJSDocTypeExpression(typeNode));
            const jsDoc = ts_js_1.factory.createJSDocComment(/*comment*/ undefined, [typeTag]);
            changes.insertNodeAt(sourceFile, param.getStart(sourceFile), jsDoc, { suffix: " " });
        });
        if (needParens) {
            changes.insertNodeAfter(sourceFile, (0, ts_js_1.last)(signature.parameters), ts_js_1.factory.createToken(ts_js_1.SyntaxKind.CloseParenToken));
        }
    }
    else {
        const paramTags = (0, ts_js_1.map)(inferences, ({ name, typeNode, isOptional }) => ts_js_1.factory.createJSDocParameterTag(/*tagName*/ undefined, name, /*isBracketed*/ !!isOptional, ts_js_1.factory.createJSDocTypeExpression(typeNode), /*isNameFirst*/ false, /*comment*/ undefined));
        changes.addJSDocTags(sourceFile, signature, paramTags);
    }
}
function getReferences(token, program, cancellationToken) {
    // Position shouldn't matter since token is not a SourceFile.
    return (0, ts_js_1.mapDefined)(ts_js_1.FindAllReferences.getReferenceEntriesForNode(-1, token, program, program.getSourceFiles(), cancellationToken), entry => entry.kind !== ts_js_1.FindAllReferences.EntryKind.Span ? (0, ts_js_1.tryCast)(entry.node, ts_js_1.isIdentifier) : undefined);
}
function inferTypeForVariableFromUsage(token, program, cancellationToken) {
    const references = getReferences(token, program, cancellationToken);
    return inferTypeFromReferences(program, references, cancellationToken).single();
}
function inferTypeForParametersFromUsage(func, sourceFile, program, cancellationToken) {
    const references = getFunctionReferences(func, sourceFile, program, cancellationToken);
    return references && inferTypeFromReferences(program, references, cancellationToken).parameters(func) ||
        func.parameters.map(p => ({
            declaration: p,
            type: (0, ts_js_1.isIdentifier)(p.name) ? inferTypeForVariableFromUsage(p.name, program, cancellationToken) : program.getTypeChecker().getAnyType(),
        }));
}
function getFunctionReferences(containingFunction, sourceFile, program, cancellationToken) {
    let searchToken;
    switch (containingFunction.kind) {
        case ts_js_1.SyntaxKind.Constructor:
            searchToken = (0, ts_js_1.findChildOfKind)(containingFunction, ts_js_1.SyntaxKind.ConstructorKeyword, sourceFile);
            break;
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.FunctionExpression:
            const parent = containingFunction.parent;
            searchToken = ((0, ts_js_1.isVariableDeclaration)(parent) || (0, ts_js_1.isPropertyDeclaration)(parent)) && (0, ts_js_1.isIdentifier)(parent.name) ?
                parent.name :
                containingFunction.name;
            break;
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.MethodDeclaration:
        case ts_js_1.SyntaxKind.MethodSignature:
            searchToken = containingFunction.name;
            break;
    }
    if (!searchToken) {
        return undefined;
    }
    return getReferences(searchToken, program, cancellationToken);
}
function inferTypeFromReferences(program, references, cancellationToken) {
    const checker = program.getTypeChecker();
    const builtinConstructors = {
        string: () => checker.getStringType(),
        number: () => checker.getNumberType(),
        Array: t => checker.createArrayType(t),
        Promise: t => checker.createPromiseType(t),
    };
    const builtins = [
        checker.getStringType(),
        checker.getNumberType(),
        checker.createArrayType(checker.getAnyType()),
        checker.createPromiseType(checker.getAnyType()),
    ];
    return {
        single,
        parameters,
        thisParameter,
    };
    function createEmptyUsage() {
        return {
            isNumber: undefined,
            isString: undefined,
            isNumberOrString: undefined,
            candidateTypes: undefined,
            properties: undefined,
            calls: undefined,
            constructs: undefined,
            numberIndex: undefined,
            stringIndex: undefined,
            candidateThisTypes: undefined,
            inferredTypes: undefined,
        };
    }
    function combineUsages(usages) {
        const combinedProperties = new Map();
        for (const u of usages) {
            if (u.properties) {
                u.properties.forEach((p, name) => {
                    if (!combinedProperties.has(name)) {
                        combinedProperties.set(name, []);
                    }
                    combinedProperties.get(name).push(p);
                });
            }
        }
        const properties = new Map();
        combinedProperties.forEach((ps, name) => {
            properties.set(name, combineUsages(ps));
        });
        return {
            isNumber: usages.some(u => u.isNumber),
            isString: usages.some(u => u.isString),
            isNumberOrString: usages.some(u => u.isNumberOrString),
            candidateTypes: (0, ts_js_1.flatMap)(usages, u => u.candidateTypes),
            properties,
            calls: (0, ts_js_1.flatMap)(usages, u => u.calls),
            constructs: (0, ts_js_1.flatMap)(usages, u => u.constructs),
            numberIndex: (0, ts_js_1.forEach)(usages, u => u.numberIndex),
            stringIndex: (0, ts_js_1.forEach)(usages, u => u.stringIndex),
            candidateThisTypes: (0, ts_js_1.flatMap)(usages, u => u.candidateThisTypes),
            inferredTypes: undefined, // clear type cache
        };
    }
    function single() {
        return combineTypes(inferTypesFromReferencesSingle(references));
    }
    function parameters(declaration) {
        if (references.length === 0 || !declaration.parameters) {
            return undefined;
        }
        const usage = createEmptyUsage();
        for (const reference of references) {
            cancellationToken.throwIfCancellationRequested();
            calculateUsageOfNode(reference, usage);
        }
        const calls = [...usage.constructs || [], ...usage.calls || []];
        return declaration.parameters.map((parameter, parameterIndex) => {
            const types = [];
            const isRest = (0, ts_js_1.isRestParameter)(parameter);
            let isOptional = false;
            for (const call of calls) {
                if (call.argumentTypes.length <= parameterIndex) {
                    isOptional = (0, ts_js_1.isInJSFile)(declaration);
                    types.push(checker.getUndefinedType());
                }
                else if (isRest) {
                    for (let i = parameterIndex; i < call.argumentTypes.length; i++) {
                        types.push(checker.getBaseTypeOfLiteralType(call.argumentTypes[i]));
                    }
                }
                else {
                    types.push(checker.getBaseTypeOfLiteralType(call.argumentTypes[parameterIndex]));
                }
            }
            if ((0, ts_js_1.isIdentifier)(parameter.name)) {
                const inferred = inferTypesFromReferencesSingle(getReferences(parameter.name, program, cancellationToken));
                types.push(...(isRest ? (0, ts_js_1.mapDefined)(inferred, checker.getElementTypeOfArrayType) : inferred));
            }
            const type = combineTypes(types);
            return {
                type: isRest ? checker.createArrayType(type) : type,
                isOptional: isOptional && !isRest,
                declaration: parameter,
            };
        });
    }
    function thisParameter() {
        const usage = createEmptyUsage();
        for (const reference of references) {
            cancellationToken.throwIfCancellationRequested();
            calculateUsageOfNode(reference, usage);
        }
        return combineTypes(usage.candidateThisTypes || ts_js_1.emptyArray);
    }
    function inferTypesFromReferencesSingle(references) {
        const usage = createEmptyUsage();
        for (const reference of references) {
            cancellationToken.throwIfCancellationRequested();
            calculateUsageOfNode(reference, usage);
        }
        return inferTypes(usage);
    }
    function calculateUsageOfNode(node, usage) {
        while ((0, ts_js_1.isRightSideOfQualifiedNameOrPropertyAccess)(node)) {
            node = node.parent;
        }
        switch (node.parent.kind) {
            case ts_js_1.SyntaxKind.ExpressionStatement:
                inferTypeFromExpressionStatement(node, usage);
                break;
            case ts_js_1.SyntaxKind.PostfixUnaryExpression:
                usage.isNumber = true;
                break;
            case ts_js_1.SyntaxKind.PrefixUnaryExpression:
                inferTypeFromPrefixUnaryExpression(node.parent, usage);
                break;
            case ts_js_1.SyntaxKind.BinaryExpression:
                inferTypeFromBinaryExpression(node, node.parent, usage);
                break;
            case ts_js_1.SyntaxKind.CaseClause:
            case ts_js_1.SyntaxKind.DefaultClause:
                inferTypeFromSwitchStatementLabel(node.parent, usage);
                break;
            case ts_js_1.SyntaxKind.CallExpression:
            case ts_js_1.SyntaxKind.NewExpression:
                if (node.parent.expression === node) {
                    inferTypeFromCallExpression(node.parent, usage);
                }
                else {
                    inferTypeFromContextualType(node, usage);
                }
                break;
            case ts_js_1.SyntaxKind.PropertyAccessExpression:
                inferTypeFromPropertyAccessExpression(node.parent, usage);
                break;
            case ts_js_1.SyntaxKind.ElementAccessExpression:
                inferTypeFromPropertyElementExpression(node.parent, node, usage);
                break;
            case ts_js_1.SyntaxKind.PropertyAssignment:
            case ts_js_1.SyntaxKind.ShorthandPropertyAssignment:
                inferTypeFromPropertyAssignment(node.parent, usage);
                break;
            case ts_js_1.SyntaxKind.PropertyDeclaration:
                inferTypeFromPropertyDeclaration(node.parent, usage);
                break;
            case ts_js_1.SyntaxKind.VariableDeclaration: {
                const { name, initializer } = node.parent;
                if (node === name) {
                    if (initializer) { // This can happen for `let x = null;` which still has an implicit-any error.
                        addCandidateType(usage, checker.getTypeAtLocation(initializer));
                    }
                    break;
                }
            }
            // falls through
            default:
                return inferTypeFromContextualType(node, usage);
        }
    }
    function inferTypeFromContextualType(node, usage) {
        if ((0, ts_js_1.isExpressionNode)(node)) {
            addCandidateType(usage, checker.getContextualType(node));
        }
    }
    function inferTypeFromExpressionStatement(node, usage) {
        addCandidateType(usage, (0, ts_js_1.isCallExpression)(node) ? checker.getVoidType() : checker.getAnyType());
    }
    function inferTypeFromPrefixUnaryExpression(node, usage) {
        switch (node.operator) {
            case ts_js_1.SyntaxKind.PlusPlusToken:
            case ts_js_1.SyntaxKind.MinusMinusToken:
            case ts_js_1.SyntaxKind.MinusToken:
            case ts_js_1.SyntaxKind.TildeToken:
                usage.isNumber = true;
                break;
            case ts_js_1.SyntaxKind.PlusToken:
                usage.isNumberOrString = true;
                break;
            // case SyntaxKind.ExclamationToken:
            // no inferences here;
        }
    }
    function inferTypeFromBinaryExpression(node, parent, usage) {
        switch (parent.operatorToken.kind) {
            // ExponentiationOperator
            case ts_js_1.SyntaxKind.AsteriskAsteriskToken:
            // MultiplicativeOperator
            // falls through
            case ts_js_1.SyntaxKind.AsteriskToken:
            case ts_js_1.SyntaxKind.SlashToken:
            case ts_js_1.SyntaxKind.PercentToken:
            // ShiftOperator
            // falls through
            case ts_js_1.SyntaxKind.LessThanLessThanToken:
            case ts_js_1.SyntaxKind.GreaterThanGreaterThanToken:
            case ts_js_1.SyntaxKind.GreaterThanGreaterThanGreaterThanToken:
            // BitwiseOperator
            // falls through
            case ts_js_1.SyntaxKind.AmpersandToken:
            case ts_js_1.SyntaxKind.BarToken:
            case ts_js_1.SyntaxKind.CaretToken:
            // CompoundAssignmentOperator
            // falls through
            case ts_js_1.SyntaxKind.MinusEqualsToken:
            case ts_js_1.SyntaxKind.AsteriskAsteriskEqualsToken:
            case ts_js_1.SyntaxKind.AsteriskEqualsToken:
            case ts_js_1.SyntaxKind.SlashEqualsToken:
            case ts_js_1.SyntaxKind.PercentEqualsToken:
            case ts_js_1.SyntaxKind.AmpersandEqualsToken:
            case ts_js_1.SyntaxKind.BarEqualsToken:
            case ts_js_1.SyntaxKind.CaretEqualsToken:
            case ts_js_1.SyntaxKind.LessThanLessThanEqualsToken:
            case ts_js_1.SyntaxKind.GreaterThanGreaterThanGreaterThanEqualsToken:
            case ts_js_1.SyntaxKind.GreaterThanGreaterThanEqualsToken:
            // AdditiveOperator
            // falls through
            case ts_js_1.SyntaxKind.MinusToken:
            // RelationalOperator
            // falls through
            case ts_js_1.SyntaxKind.LessThanToken:
            case ts_js_1.SyntaxKind.LessThanEqualsToken:
            case ts_js_1.SyntaxKind.GreaterThanToken:
            case ts_js_1.SyntaxKind.GreaterThanEqualsToken:
                const operandType = checker.getTypeAtLocation(parent.left === node ? parent.right : parent.left);
                if (operandType.flags & ts_js_1.TypeFlags.EnumLike) {
                    addCandidateType(usage, operandType);
                }
                else {
                    usage.isNumber = true;
                }
                break;
            case ts_js_1.SyntaxKind.PlusEqualsToken:
            case ts_js_1.SyntaxKind.PlusToken:
                const otherOperandType = checker.getTypeAtLocation(parent.left === node ? parent.right : parent.left);
                if (otherOperandType.flags & ts_js_1.TypeFlags.EnumLike) {
                    addCandidateType(usage, otherOperandType);
                }
                else if (otherOperandType.flags & ts_js_1.TypeFlags.NumberLike) {
                    usage.isNumber = true;
                }
                else if (otherOperandType.flags & ts_js_1.TypeFlags.StringLike) {
                    usage.isString = true;
                }
                else if (otherOperandType.flags & ts_js_1.TypeFlags.Any) {
                    // do nothing, maybe we'll learn something elsewhere
                }
                else {
                    usage.isNumberOrString = true;
                }
                break;
            //  AssignmentOperators
            case ts_js_1.SyntaxKind.EqualsToken:
            case ts_js_1.SyntaxKind.EqualsEqualsToken:
            case ts_js_1.SyntaxKind.EqualsEqualsEqualsToken:
            case ts_js_1.SyntaxKind.ExclamationEqualsEqualsToken:
            case ts_js_1.SyntaxKind.ExclamationEqualsToken:
            case ts_js_1.SyntaxKind.AmpersandAmpersandEqualsToken:
            case ts_js_1.SyntaxKind.QuestionQuestionEqualsToken:
            case ts_js_1.SyntaxKind.BarBarEqualsToken:
                addCandidateType(usage, checker.getTypeAtLocation(parent.left === node ? parent.right : parent.left));
                break;
            case ts_js_1.SyntaxKind.InKeyword:
                if (node === parent.left) {
                    usage.isString = true;
                }
                break;
            // LogicalOperator Or NullishCoalescing
            case ts_js_1.SyntaxKind.BarBarToken:
            case ts_js_1.SyntaxKind.QuestionQuestionToken:
                if (node === parent.left &&
                    (node.parent.parent.kind === ts_js_1.SyntaxKind.VariableDeclaration || (0, ts_js_1.isAssignmentExpression)(node.parent.parent, /*excludeCompoundAssignment*/ true))) {
                    // var x = x || {};
                    // TODO: use getFalsyflagsOfType
                    addCandidateType(usage, checker.getTypeAtLocation(parent.right));
                }
                break;
            case ts_js_1.SyntaxKind.AmpersandAmpersandToken:
            case ts_js_1.SyntaxKind.CommaToken:
            case ts_js_1.SyntaxKind.InstanceOfKeyword:
                // nothing to infer here
                break;
        }
    }
    function inferTypeFromSwitchStatementLabel(parent, usage) {
        addCandidateType(usage, checker.getTypeAtLocation(parent.parent.parent.expression));
    }
    function inferTypeFromCallExpression(parent, usage) {
        const call = {
            argumentTypes: [],
            return_: createEmptyUsage(),
        };
        if (parent.arguments) {
            for (const argument of parent.arguments) {
                call.argumentTypes.push(checker.getTypeAtLocation(argument));
            }
        }
        calculateUsageOfNode(parent, call.return_);
        if (parent.kind === ts_js_1.SyntaxKind.CallExpression) {
            (usage.calls || (usage.calls = [])).push(call);
        }
        else {
            (usage.constructs || (usage.constructs = [])).push(call);
        }
    }
    function inferTypeFromPropertyAccessExpression(parent, usage) {
        const name = (0, ts_js_1.escapeLeadingUnderscores)(parent.name.text);
        if (!usage.properties) {
            usage.properties = new Map();
        }
        const propertyUsage = usage.properties.get(name) || createEmptyUsage();
        calculateUsageOfNode(parent, propertyUsage);
        usage.properties.set(name, propertyUsage);
    }
    function inferTypeFromPropertyElementExpression(parent, node, usage) {
        if (node === parent.argumentExpression) {
            usage.isNumberOrString = true;
            return;
        }
        else {
            const indexType = checker.getTypeAtLocation(parent.argumentExpression);
            const indexUsage = createEmptyUsage();
            calculateUsageOfNode(parent, indexUsage);
            if (indexType.flags & ts_js_1.TypeFlags.NumberLike) {
                usage.numberIndex = indexUsage;
            }
            else {
                usage.stringIndex = indexUsage;
            }
        }
    }
    function inferTypeFromPropertyAssignment(assignment, usage) {
        const nodeWithRealType = (0, ts_js_1.isVariableDeclaration)(assignment.parent.parent) ?
            assignment.parent.parent :
            assignment.parent;
        addCandidateThisType(usage, checker.getTypeAtLocation(nodeWithRealType));
    }
    function inferTypeFromPropertyDeclaration(declaration, usage) {
        addCandidateThisType(usage, checker.getTypeAtLocation(declaration.parent));
    }
    function removeLowPriorityInferences(inferences, priorities) {
        const toRemove = [];
        for (const i of inferences) {
            for (const { high, low } of priorities) {
                if (high(i)) {
                    ts_js_1.Debug.assert(!low(i), "Priority can't have both low and high");
                    toRemove.push(low);
                }
            }
        }
        return inferences.filter(i => toRemove.every(f => !f(i)));
    }
    function combineFromUsage(usage) {
        return combineTypes(inferTypes(usage));
    }
    function combineTypes(inferences) {
        if (!inferences.length)
            return checker.getAnyType();
        // 1. string or number individually override string | number
        // 2. non-any, non-void overrides any or void
        // 3. non-nullable, non-any, non-void, non-anonymous overrides anonymous types
        const stringNumber = checker.getUnionType([checker.getStringType(), checker.getNumberType()]);
        const priorities = [
            {
                high: t => t === checker.getStringType() || t === checker.getNumberType(),
                low: t => t === stringNumber,
            },
            {
                high: t => !(t.flags & (ts_js_1.TypeFlags.Any | ts_js_1.TypeFlags.Void)),
                low: t => !!(t.flags & (ts_js_1.TypeFlags.Any | ts_js_1.TypeFlags.Void)),
            },
            {
                high: t => !(t.flags & (ts_js_1.TypeFlags.Nullable | ts_js_1.TypeFlags.Any | ts_js_1.TypeFlags.Void)) && !((0, ts_js_1.getObjectFlags)(t) & ts_js_1.ObjectFlags.Anonymous),
                low: t => !!((0, ts_js_1.getObjectFlags)(t) & ts_js_1.ObjectFlags.Anonymous),
            },
        ];
        let good = removeLowPriorityInferences(inferences, priorities);
        const anons = good.filter(i => (0, ts_js_1.getObjectFlags)(i) & ts_js_1.ObjectFlags.Anonymous);
        if (anons.length) {
            good = good.filter(i => !((0, ts_js_1.getObjectFlags)(i) & ts_js_1.ObjectFlags.Anonymous));
            good.push(combineAnonymousTypes(anons));
        }
        return checker.getWidenedType(checker.getUnionType(good.map(checker.getBaseTypeOfLiteralType), ts_js_1.UnionReduction.Subtype));
    }
    function combineAnonymousTypes(anons) {
        if (anons.length === 1) {
            return anons[0];
        }
        const calls = [];
        const constructs = [];
        const stringIndices = [];
        const numberIndices = [];
        let stringIndexReadonly = false;
        let numberIndexReadonly = false;
        const props = (0, ts_js_1.createMultiMap)();
        for (const anon of anons) {
            for (const p of checker.getPropertiesOfType(anon)) {
                props.add(p.escapedName, p.valueDeclaration ? checker.getTypeOfSymbolAtLocation(p, p.valueDeclaration) : checker.getAnyType());
            }
            calls.push(...checker.getSignaturesOfType(anon, ts_js_1.SignatureKind.Call));
            constructs.push(...checker.getSignaturesOfType(anon, ts_js_1.SignatureKind.Construct));
            const stringIndexInfo = checker.getIndexInfoOfType(anon, ts_js_1.IndexKind.String);
            if (stringIndexInfo) {
                stringIndices.push(stringIndexInfo.type);
                stringIndexReadonly = stringIndexReadonly || stringIndexInfo.isReadonly;
            }
            const numberIndexInfo = checker.getIndexInfoOfType(anon, ts_js_1.IndexKind.Number);
            if (numberIndexInfo) {
                numberIndices.push(numberIndexInfo.type);
                numberIndexReadonly = numberIndexReadonly || numberIndexInfo.isReadonly;
            }
        }
        const members = (0, ts_js_1.mapEntries)(props, (name, types) => {
            const isOptional = types.length < anons.length ? ts_js_1.SymbolFlags.Optional : 0;
            const s = checker.createSymbol(ts_js_1.SymbolFlags.Property | isOptional, name);
            s.links.type = checker.getUnionType(types);
            return [name, s];
        });
        const indexInfos = [];
        if (stringIndices.length)
            indexInfos.push(checker.createIndexInfo(checker.getStringType(), checker.getUnionType(stringIndices), stringIndexReadonly));
        if (numberIndices.length)
            indexInfos.push(checker.createIndexInfo(checker.getNumberType(), checker.getUnionType(numberIndices), numberIndexReadonly));
        return checker.createAnonymousType(anons[0].symbol, members, calls, constructs, indexInfos);
    }
    function inferTypes(usage) {
        const types = [];
        if (usage.isNumber) {
            types.push(checker.getNumberType());
        }
        if (usage.isString) {
            types.push(checker.getStringType());
        }
        if (usage.isNumberOrString) {
            types.push(checker.getUnionType([checker.getStringType(), checker.getNumberType()]));
        }
        if (usage.numberIndex) {
            types.push(checker.createArrayType(combineFromUsage(usage.numberIndex)));
        }
        if (usage.properties?.size || usage.constructs?.length || usage.stringIndex) {
            types.push(inferStructuralType(usage));
        }
        const candidateTypes = (usage.candidateTypes || []).map(t => checker.getBaseTypeOfLiteralType(t));
        const callsType = usage.calls?.length ? inferStructuralType(usage) : undefined;
        if (callsType && candidateTypes) { // TODO: should this be `some(candidateTypes)`?
            types.push(checker.getUnionType([callsType, ...candidateTypes], ts_js_1.UnionReduction.Subtype));
        }
        else {
            if (callsType) {
                types.push(callsType);
            }
            if ((0, ts_js_1.length)(candidateTypes)) {
                types.push(...candidateTypes);
            }
        }
        types.push(...inferNamedTypesFromProperties(usage));
        return types;
    }
    function inferStructuralType(usage) {
        const members = new Map();
        if (usage.properties) {
            usage.properties.forEach((u, name) => {
                const symbol = checker.createSymbol(ts_js_1.SymbolFlags.Property, name);
                symbol.links.type = combineFromUsage(u);
                members.set(name, symbol);
            });
        }
        const callSignatures = usage.calls ? [getSignatureFromCalls(usage.calls)] : [];
        const constructSignatures = usage.constructs ? [getSignatureFromCalls(usage.constructs)] : [];
        const indexInfos = usage.stringIndex ? [checker.createIndexInfo(checker.getStringType(), combineFromUsage(usage.stringIndex), /*isReadonly*/ false)] : [];
        return checker.createAnonymousType(/*symbol*/ undefined, members, callSignatures, constructSignatures, indexInfos);
    }
    function inferNamedTypesFromProperties(usage) {
        if (!usage.properties || !usage.properties.size)
            return [];
        const types = builtins.filter(t => allPropertiesAreAssignableToUsage(t, usage));
        if (0 < types.length && types.length < 3) {
            return types.map(t => inferInstantiationFromUsage(t, usage));
        }
        return [];
    }
    function allPropertiesAreAssignableToUsage(type, usage) {
        if (!usage.properties)
            return false;
        return !(0, ts_js_1.forEachEntry)(usage.properties, (propUsage, name) => {
            const source = checker.getTypeOfPropertyOfType(type, name);
            if (!source) {
                return true;
            }
            if (propUsage.calls) {
                const sigs = checker.getSignaturesOfType(source, ts_js_1.SignatureKind.Call);
                return !sigs.length || !checker.isTypeAssignableTo(source, getFunctionFromCalls(propUsage.calls));
            }
            else {
                return !checker.isTypeAssignableTo(source, combineFromUsage(propUsage));
            }
        });
    }
    /**
     * inference is limited to
     * 1. generic types with a single parameter
     * 2. inference to/from calls with a single signature
     */
    function inferInstantiationFromUsage(type, usage) {
        if (!((0, ts_js_1.getObjectFlags)(type) & ts_js_1.ObjectFlags.Reference) || !usage.properties) {
            return type;
        }
        const generic = type.target;
        const singleTypeParameter = (0, ts_js_1.singleOrUndefined)(generic.typeParameters);
        if (!singleTypeParameter)
            return type;
        const types = [];
        usage.properties.forEach((propUsage, name) => {
            const genericPropertyType = checker.getTypeOfPropertyOfType(generic, name);
            ts_js_1.Debug.assert(!!genericPropertyType, "generic should have all the properties of its reference.");
            types.push(...inferTypeParameters(genericPropertyType, combineFromUsage(propUsage), singleTypeParameter));
        });
        return builtinConstructors[type.symbol.escapedName](combineTypes(types));
    }
    function inferTypeParameters(genericType, usageType, typeParameter) {
        if (genericType === typeParameter) {
            return [usageType];
        }
        else if (genericType.flags & ts_js_1.TypeFlags.UnionOrIntersection) {
            return (0, ts_js_1.flatMap)(genericType.types, t => inferTypeParameters(t, usageType, typeParameter));
        }
        else if ((0, ts_js_1.getObjectFlags)(genericType) & ts_js_1.ObjectFlags.Reference && (0, ts_js_1.getObjectFlags)(usageType) & ts_js_1.ObjectFlags.Reference) {
            // this is wrong because we need a reference to the targetType to, so we can check that it's also a reference
            const genericArgs = checker.getTypeArguments(genericType);
            const usageArgs = checker.getTypeArguments(usageType);
            const types = [];
            if (genericArgs && usageArgs) {
                for (let i = 0; i < genericArgs.length; i++) {
                    if (usageArgs[i]) {
                        types.push(...inferTypeParameters(genericArgs[i], usageArgs[i], typeParameter));
                    }
                }
            }
            return types;
        }
        const genericSigs = checker.getSignaturesOfType(genericType, ts_js_1.SignatureKind.Call);
        const usageSigs = checker.getSignaturesOfType(usageType, ts_js_1.SignatureKind.Call);
        if (genericSigs.length === 1 && usageSigs.length === 1) {
            return inferFromSignatures(genericSigs[0], usageSigs[0], typeParameter);
        }
        return [];
    }
    function inferFromSignatures(genericSig, usageSig, typeParameter) {
        const types = [];
        for (let i = 0; i < genericSig.parameters.length; i++) {
            const genericParam = genericSig.parameters[i];
            const usageParam = usageSig.parameters[i];
            const isRest = genericSig.declaration && (0, ts_js_1.isRestParameter)(genericSig.declaration.parameters[i]);
            if (!usageParam) {
                break;
            }
            let genericParamType = genericParam.valueDeclaration ? checker.getTypeOfSymbolAtLocation(genericParam, genericParam.valueDeclaration) : checker.getAnyType();
            const elementType = isRest && checker.getElementTypeOfArrayType(genericParamType);
            if (elementType) {
                genericParamType = elementType;
            }
            const targetType = (0, ts_js_1.tryCast)(usageParam, ts_js_1.isTransientSymbol)?.links.type
                || (usageParam.valueDeclaration ? checker.getTypeOfSymbolAtLocation(usageParam, usageParam.valueDeclaration) : checker.getAnyType());
            types.push(...inferTypeParameters(genericParamType, targetType, typeParameter));
        }
        const genericReturn = checker.getReturnTypeOfSignature(genericSig);
        const usageReturn = checker.getReturnTypeOfSignature(usageSig);
        types.push(...inferTypeParameters(genericReturn, usageReturn, typeParameter));
        return types;
    }
    function getFunctionFromCalls(calls) {
        return checker.createAnonymousType(/*symbol*/ undefined, (0, ts_js_1.createSymbolTable)(), [getSignatureFromCalls(calls)], ts_js_1.emptyArray, ts_js_1.emptyArray);
    }
    function getSignatureFromCalls(calls) {
        const parameters = [];
        const length = Math.max(...calls.map(c => c.argumentTypes.length));
        for (let i = 0; i < length; i++) {
            const symbol = checker.createSymbol(ts_js_1.SymbolFlags.FunctionScopedVariable, (0, ts_js_1.escapeLeadingUnderscores)(`arg${i}`));
            symbol.links.type = combineTypes(calls.map(call => call.argumentTypes[i] || checker.getUndefinedType()));
            if (calls.some(call => call.argumentTypes[i] === undefined)) {
                symbol.flags |= ts_js_1.SymbolFlags.Optional;
            }
            parameters.push(symbol);
        }
        const returnType = combineFromUsage(combineUsages(calls.map(call => call.return_)));
        return checker.createSignature(/*declaration*/ undefined, /*typeParameters*/ undefined, /*thisParameter*/ undefined, parameters, returnType, /*typePredicate*/ undefined, length, ts_js_1.SignatureFlags.None);
    }
    function addCandidateType(usage, type) {
        if (type && !(type.flags & ts_js_1.TypeFlags.Any) && !(type.flags & ts_js_1.TypeFlags.Never)) {
            (usage.candidateTypes || (usage.candidateTypes = [])).push(type);
        }
    }
    function addCandidateThisType(usage, type) {
        if (type && !(type.flags & ts_js_1.TypeFlags.Any) && !(type.flags & ts_js_1.TypeFlags.Never)) {
            (usage.candidateThisTypes || (usage.candidateThisTypes = [])).push(type);
        }
    }
}
