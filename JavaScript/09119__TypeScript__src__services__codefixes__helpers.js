"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMissingMemberNodes = createMissingMemberNodes;
exports.getNoopSymbolTrackerWithResolver = getNoopSymbolTrackerWithResolver;
exports.addNewNodeForMemberSymbol = addNewNodeForMemberSymbol;
exports.createSignatureDeclarationFromSignature = createSignatureDeclarationFromSignature;
exports.createSignatureDeclarationFromCallExpression = createSignatureDeclarationFromCallExpression;
exports.typeToAutoImportableTypeNode = typeToAutoImportableTypeNode;
exports.typeNodeToAutoImportableTypeNode = typeNodeToAutoImportableTypeNode;
exports.typeToMinimizedReferenceType = typeToMinimizedReferenceType;
exports.typePredicateToAutoImportableTypeNode = typePredicateToAutoImportableTypeNode;
exports.createStubbedBody = createStubbedBody;
exports.setJsonCompilerOptionValues = setJsonCompilerOptionValues;
exports.setJsonCompilerOptionValue = setJsonCompilerOptionValue;
exports.tryGetAutoImportableReferenceFromTypeNode = tryGetAutoImportableReferenceFromTypeNode;
exports.importSymbols = importSymbols;
exports.findAncestorMatchingSpan = findAncestorMatchingSpan;
const ts_js_1 = require("../_namespaces/ts.js");
/**
 * Finds members of the resolved type that are missing in the class pointed to by class decl
 * and generates source code for the missing members.
 * @param possiblyMissingSymbols The collection of symbols to filter and then get insertions for.
 * @param importAdder If provided, type annotations will use identifier type references instead of ImportTypeNodes, and the missing imports will be added to the importAdder.
 * @returns Empty string iff there are no member insertions.
 *
 * @internal
 */
function createMissingMemberNodes(classDeclaration, possiblyMissingSymbols, sourceFile, context, preferences, importAdder, addClassElement) {
    const classMembers = classDeclaration.symbol.members;
    for (const symbol of possiblyMissingSymbols) {
        if (!classMembers.has(symbol.escapedName)) {
            addNewNodeForMemberSymbol(symbol, classDeclaration, sourceFile, context, preferences, importAdder, addClassElement, /*body*/ undefined);
        }
    }
}
/** @internal */
function getNoopSymbolTrackerWithResolver(context) {
    return {
        trackSymbol: () => false,
        moduleResolverHost: (0, ts_js_1.getModuleSpecifierResolverHost)(context.program, context.host),
    };
}
/**
 * `addClassElement` will not be called if we can't figure out a representation for `symbol` in `enclosingDeclaration`.
 * @param body If defined, this will be the body of the member node passed to `addClassElement`. Otherwise, the body will default to a stub.
 *
 * @internal
 */
function addNewNodeForMemberSymbol(symbol, enclosingDeclaration, sourceFile, context, preferences, importAdder, addClassElement, body, preserveOptional = 3 /* PreserveOptionalFlags.All */, isAmbient = false) {
    const declarations = symbol.getDeclarations();
    const declaration = (0, ts_js_1.firstOrUndefined)(declarations);
    const checker = context.program.getTypeChecker();
    const scriptTarget = (0, ts_js_1.getEmitScriptTarget)(context.program.getCompilerOptions());
    /**
     * (#49811)
     * Note that there are cases in which the symbol declaration is not present. For example, in the code below both
     * `MappedIndirect.ax` and `MappedIndirect.ay` have no declaration node attached (due to their mapped-type
     * parent):
     *
     * ```ts
     * type Base = { ax: number; ay: string };
     * type BaseKeys = keyof Base;
     * type MappedIndirect = { [K in BaseKeys]: boolean };
     * ```
     *
     * In such cases, we assume the declaration to be a `PropertySignature`.
     */
    const kind = declaration?.kind ?? ts_js_1.SyntaxKind.PropertySignature;
    const declarationName = createDeclarationName(symbol, declaration);
    const effectiveModifierFlags = declaration ? (0, ts_js_1.getEffectiveModifierFlags)(declaration) : ts_js_1.ModifierFlags.None;
    let modifierFlags = effectiveModifierFlags & ts_js_1.ModifierFlags.Static;
    modifierFlags |= effectiveModifierFlags & ts_js_1.ModifierFlags.Public ? ts_js_1.ModifierFlags.Public :
        effectiveModifierFlags & ts_js_1.ModifierFlags.Protected ? ts_js_1.ModifierFlags.Protected :
            ts_js_1.ModifierFlags.None;
    if (declaration && (0, ts_js_1.isAutoAccessorPropertyDeclaration)(declaration)) {
        modifierFlags |= ts_js_1.ModifierFlags.Accessor;
    }
    const modifiers = createModifiers();
    const type = checker.getWidenedType(checker.getTypeOfSymbolAtLocation(symbol, enclosingDeclaration));
    const optional = !!(symbol.flags & ts_js_1.SymbolFlags.Optional);
    const ambient = !!(enclosingDeclaration.flags & ts_js_1.NodeFlags.Ambient) || isAmbient;
    const quotePreference = (0, ts_js_1.getQuotePreference)(sourceFile, preferences);
    const flags = ts_js_1.NodeBuilderFlags.NoTruncation
        | (quotePreference === ts_js_1.QuotePreference.Single ? ts_js_1.NodeBuilderFlags.UseSingleQuotesForStringLiteralType : ts_js_1.NodeBuilderFlags.None);
    switch (kind) {
        case ts_js_1.SyntaxKind.PropertySignature:
        case ts_js_1.SyntaxKind.PropertyDeclaration:
            let typeNode = checker.typeToTypeNode(type, enclosingDeclaration, flags, ts_js_1.InternalNodeBuilderFlags.AllowUnresolvedNames, getNoopSymbolTrackerWithResolver(context));
            if (importAdder) {
                const importableReference = tryGetAutoImportableReferenceFromTypeNode(typeNode, scriptTarget);
                if (importableReference) {
                    typeNode = importableReference.typeNode;
                    importSymbols(importAdder, importableReference.symbols);
                }
            }
            addClassElement(ts_js_1.factory.createPropertyDeclaration(modifiers, declaration ? createName(declarationName) : symbol.getName(), optional && (preserveOptional & 2 /* PreserveOptionalFlags.Property */) ? ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionToken) : undefined, typeNode, 
            /*initializer*/ undefined));
            break;
        case ts_js_1.SyntaxKind.GetAccessor:
        case ts_js_1.SyntaxKind.SetAccessor: {
            ts_js_1.Debug.assertIsDefined(declarations);
            let typeNode = checker.typeToTypeNode(type, enclosingDeclaration, flags, /*internalFlags*/ undefined, getNoopSymbolTrackerWithResolver(context));
            const allAccessors = (0, ts_js_1.getAllAccessorDeclarations)(declarations, declaration);
            const orderedAccessors = allAccessors.secondAccessor
                ? [allAccessors.firstAccessor, allAccessors.secondAccessor]
                : [allAccessors.firstAccessor];
            if (importAdder) {
                const importableReference = tryGetAutoImportableReferenceFromTypeNode(typeNode, scriptTarget);
                if (importableReference) {
                    typeNode = importableReference.typeNode;
                    importSymbols(importAdder, importableReference.symbols);
                }
            }
            for (const accessor of orderedAccessors) {
                if ((0, ts_js_1.isGetAccessorDeclaration)(accessor)) {
                    addClassElement(ts_js_1.factory.createGetAccessorDeclaration(modifiers, createName(declarationName), ts_js_1.emptyArray, createTypeNode(typeNode), createBody(body, quotePreference, ambient)));
                }
                else {
                    ts_js_1.Debug.assertNode(accessor, ts_js_1.isSetAccessorDeclaration, "The counterpart to a getter should be a setter");
                    const parameter = (0, ts_js_1.getSetAccessorValueParameter)(accessor);
                    const parameterName = parameter && (0, ts_js_1.isIdentifier)(parameter.name) ? (0, ts_js_1.idText)(parameter.name) : undefined;
                    addClassElement(ts_js_1.factory.createSetAccessorDeclaration(modifiers, createName(declarationName), createDummyParameters(1, [parameterName], [createTypeNode(typeNode)], 1, /*inJs*/ false), createBody(body, quotePreference, ambient)));
                }
            }
            break;
        }
        case ts_js_1.SyntaxKind.MethodSignature:
        case ts_js_1.SyntaxKind.MethodDeclaration:
            // The signature for the implementation appears as an entry in `signatures` iff
            // there is only one signature.
            // If there are overloads and an implementation signature, it appears as an
            // extra declaration that isn't a signature for `type`.
            // If there is more than one overload but no implementation signature
            // (eg: an abstract method or interface declaration), there is a 1-1
            // correspondence of declarations and signatures.
            ts_js_1.Debug.assertIsDefined(declarations);
            const signatures = type.isUnion() ? (0, ts_js_1.flatMap)(type.types, t => t.getCallSignatures()) : type.getCallSignatures();
            if (!(0, ts_js_1.some)(signatures)) {
                break;
            }
            if (declarations.length === 1) {
                ts_js_1.Debug.assert(signatures.length === 1, "One declaration implies one signature");
                const signature = signatures[0];
                outputMethod(quotePreference, signature, modifiers, createName(declarationName), createBody(body, quotePreference, ambient));
                break;
            }
            for (const signature of signatures) {
                if (signature.declaration && (signature.declaration.flags & ts_js_1.NodeFlags.Ambient)) {
                    continue;
                }
                // Ensure nodes are fresh so they can have different positions when going through formatting.
                outputMethod(quotePreference, signature, modifiers, createName(declarationName));
            }
            if (!ambient) {
                if (declarations.length > signatures.length) {
                    const signature = checker.getSignatureFromDeclaration(declarations[declarations.length - 1]);
                    outputMethod(quotePreference, signature, modifiers, createName(declarationName), createBody(body, quotePreference));
                }
                else {
                    ts_js_1.Debug.assert(declarations.length === signatures.length, "Declarations and signatures should match count");
                    addClassElement(createMethodImplementingSignatures(checker, context, enclosingDeclaration, signatures, createName(declarationName), optional && !!(preserveOptional & 1 /* PreserveOptionalFlags.Method */), modifiers, quotePreference, body));
                }
            }
            break;
    }
    function outputMethod(quotePreference, signature, modifiers, name, body) {
        const method = createSignatureDeclarationFromSignature(ts_js_1.SyntaxKind.MethodDeclaration, context, quotePreference, signature, body, name, modifiers, optional && !!(preserveOptional & 1 /* PreserveOptionalFlags.Method */), enclosingDeclaration, importAdder);
        if (method)
            addClassElement(method);
    }
    function createModifiers() {
        let modifiers;
        if (modifierFlags) {
            modifiers = (0, ts_js_1.combine)(modifiers, ts_js_1.factory.createModifiersFromModifierFlags(modifierFlags));
        }
        if (shouldAddOverrideKeyword()) {
            modifiers = (0, ts_js_1.append)(modifiers, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.OverrideKeyword));
        }
        return modifiers && ts_js_1.factory.createNodeArray(modifiers);
    }
    function shouldAddOverrideKeyword() {
        return !!(context.program.getCompilerOptions().noImplicitOverride && declaration && (0, ts_js_1.hasAbstractModifier)(declaration));
    }
    function createName(node) {
        if ((0, ts_js_1.isIdentifier)(node) && node.escapedText === "constructor") {
            return ts_js_1.factory.createComputedPropertyName(ts_js_1.factory.createStringLiteral((0, ts_js_1.idText)(node), quotePreference === ts_js_1.QuotePreference.Single));
        }
        return (0, ts_js_1.getSynthesizedDeepClone)(node, /*includeTrivia*/ false);
    }
    function createBody(block, quotePreference, ambient) {
        return ambient ? undefined :
            (0, ts_js_1.getSynthesizedDeepClone)(block, /*includeTrivia*/ false) || createStubbedMethodBody(quotePreference);
    }
    function createTypeNode(typeNode) {
        return (0, ts_js_1.getSynthesizedDeepClone)(typeNode, /*includeTrivia*/ false);
    }
    function createDeclarationName(symbol, declaration) {
        if ((0, ts_js_1.getCheckFlags)(symbol) & ts_js_1.CheckFlags.Mapped) {
            const nameType = symbol.links.nameType;
            if (nameType && (0, ts_js_1.isTypeUsableAsPropertyName)(nameType)) {
                return ts_js_1.factory.createIdentifier((0, ts_js_1.unescapeLeadingUnderscores)((0, ts_js_1.getPropertyNameFromType)(nameType)));
            }
        }
        return (0, ts_js_1.getSynthesizedDeepClone)((0, ts_js_1.getNameOfDeclaration)(declaration), /*includeTrivia*/ false);
    }
}
/** @internal */
function createSignatureDeclarationFromSignature(kind, context, quotePreference, signature, body, name, modifiers, optional, enclosingDeclaration, importAdder) {
    const program = context.program;
    const checker = program.getTypeChecker();
    const scriptTarget = (0, ts_js_1.getEmitScriptTarget)(program.getCompilerOptions());
    const isJs = (0, ts_js_1.isInJSFile)(enclosingDeclaration);
    const flags = ts_js_1.NodeBuilderFlags.NoTruncation
        | ts_js_1.NodeBuilderFlags.SuppressAnyReturnType
        | ts_js_1.NodeBuilderFlags.AllowEmptyTuple
        | (quotePreference === ts_js_1.QuotePreference.Single ? ts_js_1.NodeBuilderFlags.UseSingleQuotesForStringLiteralType : ts_js_1.NodeBuilderFlags.None);
    const signatureDeclaration = checker.signatureToSignatureDeclaration(signature, kind, enclosingDeclaration, flags, ts_js_1.InternalNodeBuilderFlags.AllowUnresolvedNames, getNoopSymbolTrackerWithResolver(context));
    if (!signatureDeclaration) {
        return undefined;
    }
    let typeParameters = isJs ? undefined : signatureDeclaration.typeParameters;
    let parameters = signatureDeclaration.parameters;
    let type = isJs ? undefined : (0, ts_js_1.getSynthesizedDeepClone)(signatureDeclaration.type);
    if (importAdder) {
        if (typeParameters) {
            const newTypeParameters = (0, ts_js_1.sameMap)(typeParameters, typeParameterDecl => {
                let constraint = typeParameterDecl.constraint;
                let defaultType = typeParameterDecl.default;
                if (constraint) {
                    const importableReference = tryGetAutoImportableReferenceFromTypeNode(constraint, scriptTarget);
                    if (importableReference) {
                        constraint = importableReference.typeNode;
                        importSymbols(importAdder, importableReference.symbols);
                    }
                }
                if (defaultType) {
                    const importableReference = tryGetAutoImportableReferenceFromTypeNode(defaultType, scriptTarget);
                    if (importableReference) {
                        defaultType = importableReference.typeNode;
                        importSymbols(importAdder, importableReference.symbols);
                    }
                }
                return ts_js_1.factory.updateTypeParameterDeclaration(typeParameterDecl, typeParameterDecl.modifiers, typeParameterDecl.name, constraint, defaultType);
            });
            if (typeParameters !== newTypeParameters) {
                typeParameters = (0, ts_js_1.setTextRange)(ts_js_1.factory.createNodeArray(newTypeParameters, typeParameters.hasTrailingComma), typeParameters);
            }
        }
        const newParameters = (0, ts_js_1.sameMap)(parameters, parameterDecl => {
            let type = isJs ? undefined : parameterDecl.type;
            if (type) {
                const importableReference = tryGetAutoImportableReferenceFromTypeNode(type, scriptTarget);
                if (importableReference) {
                    type = importableReference.typeNode;
                    importSymbols(importAdder, importableReference.symbols);
                }
            }
            return ts_js_1.factory.updateParameterDeclaration(parameterDecl, parameterDecl.modifiers, parameterDecl.dotDotDotToken, parameterDecl.name, isJs ? undefined : parameterDecl.questionToken, type, parameterDecl.initializer);
        });
        if (parameters !== newParameters) {
            parameters = (0, ts_js_1.setTextRange)(ts_js_1.factory.createNodeArray(newParameters, parameters.hasTrailingComma), parameters);
        }
        if (type) {
            const importableReference = tryGetAutoImportableReferenceFromTypeNode(type, scriptTarget);
            if (importableReference) {
                type = importableReference.typeNode;
                importSymbols(importAdder, importableReference.symbols);
            }
        }
    }
    const questionToken = optional ? ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionToken) : undefined;
    const asteriskToken = signatureDeclaration.asteriskToken;
    if ((0, ts_js_1.isFunctionExpression)(signatureDeclaration)) {
        return ts_js_1.factory.updateFunctionExpression(signatureDeclaration, modifiers, signatureDeclaration.asteriskToken, (0, ts_js_1.tryCast)(name, ts_js_1.isIdentifier), typeParameters, parameters, type, body ?? signatureDeclaration.body);
    }
    if ((0, ts_js_1.isArrowFunction)(signatureDeclaration)) {
        return ts_js_1.factory.updateArrowFunction(signatureDeclaration, modifiers, typeParameters, parameters, type, signatureDeclaration.equalsGreaterThanToken, body ?? signatureDeclaration.body);
    }
    if ((0, ts_js_1.isMethodDeclaration)(signatureDeclaration)) {
        return ts_js_1.factory.updateMethodDeclaration(signatureDeclaration, modifiers, asteriskToken, name ?? ts_js_1.factory.createIdentifier(""), questionToken, typeParameters, parameters, type, body);
    }
    if ((0, ts_js_1.isFunctionDeclaration)(signatureDeclaration)) {
        return ts_js_1.factory.updateFunctionDeclaration(signatureDeclaration, modifiers, signatureDeclaration.asteriskToken, (0, ts_js_1.tryCast)(name, ts_js_1.isIdentifier), typeParameters, parameters, type, body ?? signatureDeclaration.body);
    }
    return undefined;
}
/** @internal */
function createSignatureDeclarationFromCallExpression(kind, context, importAdder, call, name, modifierFlags, contextNode) {
    const quotePreference = (0, ts_js_1.getQuotePreference)(context.sourceFile, context.preferences);
    const scriptTarget = (0, ts_js_1.getEmitScriptTarget)(context.program.getCompilerOptions());
    const tracker = getNoopSymbolTrackerWithResolver(context);
    const checker = context.program.getTypeChecker();
    const isJs = (0, ts_js_1.isInJSFile)(contextNode);
    const { typeArguments, arguments: args, parent } = call;
    const contextualType = isJs ? undefined : checker.getContextualType(call);
    const names = (0, ts_js_1.map)(args, arg => (0, ts_js_1.isIdentifier)(arg) ? arg.text : (0, ts_js_1.isPropertyAccessExpression)(arg) && (0, ts_js_1.isIdentifier)(arg.name) ? arg.name.text : undefined);
    const instanceTypes = isJs ? [] : (0, ts_js_1.map)(args, arg => checker.getTypeAtLocation(arg));
    const { argumentTypeNodes, argumentTypeParameters } = getArgumentTypesAndTypeParameters(checker, importAdder, instanceTypes, contextNode, scriptTarget, ts_js_1.NodeBuilderFlags.NoTruncation, ts_js_1.InternalNodeBuilderFlags.AllowUnresolvedNames, tracker);
    const modifiers = modifierFlags
        ? ts_js_1.factory.createNodeArray(ts_js_1.factory.createModifiersFromModifierFlags(modifierFlags))
        : undefined;
    const asteriskToken = (0, ts_js_1.isYieldExpression)(parent)
        ? ts_js_1.factory.createToken(ts_js_1.SyntaxKind.AsteriskToken)
        : undefined;
    const typeParameters = isJs ? undefined : createTypeParametersForArguments(checker, argumentTypeParameters, typeArguments);
    const parameters = createDummyParameters(args.length, names, argumentTypeNodes, /*minArgumentCount*/ undefined, isJs);
    const type = isJs || contextualType === undefined
        ? undefined
        : checker.typeToTypeNode(contextualType, contextNode, /*flags*/ undefined, /*internalFlags*/ undefined, tracker);
    switch (kind) {
        case ts_js_1.SyntaxKind.MethodDeclaration:
            return ts_js_1.factory.createMethodDeclaration(modifiers, asteriskToken, name, 
            /*questionToken*/ undefined, typeParameters, parameters, type, createStubbedMethodBody(quotePreference));
        case ts_js_1.SyntaxKind.MethodSignature:
            return ts_js_1.factory.createMethodSignature(modifiers, name, 
            /*questionToken*/ undefined, typeParameters, parameters, type === undefined ? ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.UnknownKeyword) : type);
        case ts_js_1.SyntaxKind.FunctionDeclaration:
            ts_js_1.Debug.assert(typeof name === "string" || (0, ts_js_1.isIdentifier)(name), "Unexpected name");
            return ts_js_1.factory.createFunctionDeclaration(modifiers, asteriskToken, name, typeParameters, parameters, type, createStubbedBody(ts_js_1.Diagnostics.Function_not_implemented.message, quotePreference));
        default:
            ts_js_1.Debug.fail("Unexpected kind");
    }
}
function createTypeParametersForArguments(checker, argumentTypeParameters, typeArguments) {
    const usedNames = new Set(argumentTypeParameters.map(pair => pair[0]));
    const constraintsByName = new Map(argumentTypeParameters);
    if (typeArguments) {
        const typeArgumentsWithNewTypes = typeArguments.filter(typeArgument => !argumentTypeParameters.some(pair => checker.getTypeAtLocation(typeArgument) === pair[1]?.argumentType));
        const targetSize = usedNames.size + typeArgumentsWithNewTypes.length;
        for (let i = 0; usedNames.size < targetSize; i += 1) {
            usedNames.add(createTypeParameterName(i));
        }
    }
    return (0, ts_js_1.arrayFrom)(usedNames.values(), usedName => ts_js_1.factory.createTypeParameterDeclaration(/*modifiers*/ undefined, usedName, constraintsByName.get(usedName)?.constraint));
}
function createTypeParameterName(index) {
    return ts_js_1.CharacterCodes.T + index <= ts_js_1.CharacterCodes.Z
        ? String.fromCharCode(ts_js_1.CharacterCodes.T + index)
        : `T${index}`;
}
/** @internal */
function typeToAutoImportableTypeNode(checker, importAdder, type, contextNode, scriptTarget, flags, internalFlags, tracker) {
    const typeNode = checker.typeToTypeNode(type, contextNode, flags, internalFlags, tracker);
    if (!typeNode) {
        return undefined;
    }
    return typeNodeToAutoImportableTypeNode(typeNode, importAdder, scriptTarget);
}
/** @internal */
function typeNodeToAutoImportableTypeNode(typeNode, importAdder, scriptTarget) {
    const importableReference = tryGetAutoImportableReferenceFromTypeNode(typeNode, scriptTarget);
    if (importableReference) {
        importSymbols(importAdder, importableReference.symbols);
        typeNode = importableReference.typeNode;
    }
    // Ensure nodes are fresh so they can have different positions when going through formatting.
    return (0, ts_js_1.getSynthesizedDeepClone)(typeNode);
}
function endOfRequiredTypeParameters(checker, type) {
    ts_js_1.Debug.assert(type.typeArguments);
    const fullTypeArguments = type.typeArguments;
    const target = type.target;
    for (let cutoff = 0; cutoff < fullTypeArguments.length; cutoff++) {
        if (target.localTypeParameters?.[cutoff].constraint === undefined) {
            continue;
        }
        const typeArguments = fullTypeArguments.slice(0, cutoff);
        const filledIn = checker.fillMissingTypeArguments(typeArguments, target.typeParameters, cutoff, /*isJavaScriptImplicitAny*/ false);
        if (filledIn.every((fill, i) => fill === fullTypeArguments[i])) {
            return cutoff;
        }
    }
    // If we make it all the way here, all the type arguments are required.
    return fullTypeArguments.length;
}
/** @internal */
function typeToMinimizedReferenceType(checker, type, contextNode, flags, internalFlags, tracker) {
    let typeNode = checker.typeToTypeNode(type, contextNode, flags, internalFlags, tracker);
    if (!typeNode) {
        return undefined;
    }
    if ((0, ts_js_1.isTypeReferenceNode)(typeNode)) {
        const genericType = type;
        if (genericType.typeArguments && typeNode.typeArguments) {
            const cutoff = endOfRequiredTypeParameters(checker, genericType);
            if (cutoff < typeNode.typeArguments.length) {
                const newTypeArguments = ts_js_1.factory.createNodeArray(typeNode.typeArguments.slice(0, cutoff));
                typeNode = ts_js_1.factory.updateTypeReferenceNode(typeNode, typeNode.typeName, newTypeArguments);
            }
        }
    }
    return typeNode;
}
/** @internal */
function typePredicateToAutoImportableTypeNode(checker, importAdder, typePredicate, contextNode, scriptTarget, flags, internalFlags, tracker) {
    let typePredicateNode = checker.typePredicateToTypePredicateNode(typePredicate, contextNode, flags, internalFlags, tracker);
    if (typePredicateNode?.type && (0, ts_js_1.isImportTypeNode)(typePredicateNode.type)) {
        const importableReference = tryGetAutoImportableReferenceFromTypeNode(typePredicateNode.type, scriptTarget);
        if (importableReference) {
            importSymbols(importAdder, importableReference.symbols);
            typePredicateNode = ts_js_1.factory.updateTypePredicateNode(typePredicateNode, typePredicateNode.assertsModifier, typePredicateNode.parameterName, importableReference.typeNode);
        }
    }
    // Ensure nodes are fresh so they can have different positions when going through formatting.
    return (0, ts_js_1.getSynthesizedDeepClone)(typePredicateNode);
}
function typeContainsTypeParameter(type) {
    if (type.isUnionOrIntersection()) {
        return type.types.some(typeContainsTypeParameter);
    }
    return type.flags & ts_js_1.TypeFlags.TypeParameter;
}
function getArgumentTypesAndTypeParameters(checker, importAdder, instanceTypes, contextNode, scriptTarget, flags, internalFlags, tracker) {
    // Types to be used as the types of the parameters in the new function
    // E.g. from this source:
    //   added("", 0)
    // The value will look like:
    //   [{ typeName: { text: "string" } }, { typeName: { text: "number" }]
    // And in the output function will generate:
    //   function added(a: string, b: number) { ... }
    const argumentTypeNodes = [];
    // Names of type parameters provided as arguments to the call
    // E.g. from this source:
    //   added<T, U>(value);
    // The value will look like:
    //   [
    //     ["T", { argumentType: { typeName: { text: "T" } } } ],
    //     ["U", { argumentType: { typeName: { text: "U" } } } ],
    //   ]
    // And in the output function will generate:
    //   function added<T, U>() { ... }
    const argumentTypeParameters = new Map();
    for (let i = 0; i < instanceTypes.length; i += 1) {
        const instanceType = instanceTypes[i];
        // If the instance type contains a deep reference to an existing type parameter,
        // instead of copying the full union or intersection, create a new type parameter
        // E.g. from this source:
        //   function existing<T, U>(value: T | U & string) {
        //     added/*1*/(value);
        // We don't want to output this:
        //    function added<T>(value: T | U & string) { ... }
        // We instead want to output:
        //    function added<T>(value: T) { ... }
        if (instanceType.isUnionOrIntersection() && instanceType.types.some(typeContainsTypeParameter)) {
            const synthesizedTypeParameterName = createTypeParameterName(i);
            argumentTypeNodes.push(ts_js_1.factory.createTypeReferenceNode(synthesizedTypeParameterName));
            argumentTypeParameters.set(synthesizedTypeParameterName, undefined);
            continue;
        }
        // Widen the type so we don't emit nonsense annotations like "function fn(x: 3) {"
        const widenedInstanceType = checker.getBaseTypeOfLiteralType(instanceType);
        const argumentTypeNode = typeToAutoImportableTypeNode(checker, importAdder, widenedInstanceType, contextNode, scriptTarget, flags, internalFlags, tracker);
        if (!argumentTypeNode) {
            continue;
        }
        argumentTypeNodes.push(argumentTypeNode);
        const argumentTypeParameter = getFirstTypeParameterName(instanceType);
        // If the instance type is a type parameter with a constraint (other than an anonymous object),
        // remember that constraint for when we create the new type parameter
        // E.g. from this source:
        //   function existing<T extends string>(value: T) {
        //     added/*1*/(value);
        // We don't want to output this:
        //    function added<T>(value: T) { ... }
        // We instead want to output:
        //    function added<T extends string>(value: T) { ... }
        const instanceTypeConstraint = instanceType.isTypeParameter() && instanceType.constraint && !isAnonymousObjectConstraintType(instanceType.constraint)
            ? typeToAutoImportableTypeNode(checker, importAdder, instanceType.constraint, contextNode, scriptTarget, flags, internalFlags, tracker)
            : undefined;
        if (argumentTypeParameter) {
            argumentTypeParameters.set(argumentTypeParameter, { argumentType: instanceType, constraint: instanceTypeConstraint });
        }
    }
    return { argumentTypeNodes, argumentTypeParameters: (0, ts_js_1.arrayFrom)(argumentTypeParameters.entries()) };
}
function isAnonymousObjectConstraintType(type) {
    return (type.flags & ts_js_1.TypeFlags.Object) && type.objectFlags === ts_js_1.ObjectFlags.Anonymous;
}
function getFirstTypeParameterName(type) {
    if (type.flags & (ts_js_1.TypeFlags.Union | ts_js_1.TypeFlags.Intersection)) {
        for (const subType of type.types) {
            const subTypeName = getFirstTypeParameterName(subType);
            if (subTypeName) {
                return subTypeName;
            }
        }
    }
    return type.flags & ts_js_1.TypeFlags.TypeParameter
        ? type.getSymbol()?.getName()
        : undefined;
}
function createDummyParameters(argCount, names, types, minArgumentCount, inJs) {
    const parameters = [];
    const parameterNameCounts = new Map();
    for (let i = 0; i < argCount; i++) {
        const parameterName = names?.[i] || `arg${i}`;
        const parameterNameCount = parameterNameCounts.get(parameterName);
        parameterNameCounts.set(parameterName, (parameterNameCount || 0) + 1);
        const newParameter = ts_js_1.factory.createParameterDeclaration(
        /*modifiers*/ undefined, 
        /*dotDotDotToken*/ undefined, 
        /*name*/ parameterName + (parameterNameCount || ""), 
        /*questionToken*/ minArgumentCount !== undefined && i >= minArgumentCount ? ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionToken) : undefined, 
        /*type*/ inJs ? undefined : types?.[i] || ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.UnknownKeyword), 
        /*initializer*/ undefined);
        parameters.push(newParameter);
    }
    return parameters;
}
function createMethodImplementingSignatures(checker, context, enclosingDeclaration, signatures, name, optional, modifiers, quotePreference, body) {
    /** This is *a* signature with the maximal number of arguments,
     * such that if there is a "maximal" signature without rest arguments,
     * this is one of them.
     */
    let maxArgsSignature = signatures[0];
    let minArgumentCount = signatures[0].minArgumentCount;
    let someSigHasRestParameter = false;
    for (const sig of signatures) {
        minArgumentCount = Math.min(sig.minArgumentCount, minArgumentCount);
        if ((0, ts_js_1.signatureHasRestParameter)(sig)) {
            someSigHasRestParameter = true;
        }
        if (sig.parameters.length >= maxArgsSignature.parameters.length && (!(0, ts_js_1.signatureHasRestParameter)(sig) || (0, ts_js_1.signatureHasRestParameter)(maxArgsSignature))) {
            maxArgsSignature = sig;
        }
    }
    const maxNonRestArgs = maxArgsSignature.parameters.length - ((0, ts_js_1.signatureHasRestParameter)(maxArgsSignature) ? 1 : 0);
    const maxArgsParameterSymbolNames = maxArgsSignature.parameters.map(symbol => symbol.name);
    const parameters = createDummyParameters(maxNonRestArgs, maxArgsParameterSymbolNames, /*types*/ undefined, minArgumentCount, /*inJs*/ false);
    if (someSigHasRestParameter) {
        const restParameter = ts_js_1.factory.createParameterDeclaration(
        /*modifiers*/ undefined, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.DotDotDotToken), maxArgsParameterSymbolNames[maxNonRestArgs] || "rest", 
        /*questionToken*/ maxNonRestArgs >= minArgumentCount ? ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionToken) : undefined, ts_js_1.factory.createArrayTypeNode(ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.UnknownKeyword)), 
        /*initializer*/ undefined);
        parameters.push(restParameter);
    }
    return createStubbedMethod(modifiers, name, optional, 
    /*typeParameters*/ undefined, parameters, getReturnTypeFromSignatures(signatures, checker, context, enclosingDeclaration), quotePreference, body);
}
function getReturnTypeFromSignatures(signatures, checker, context, enclosingDeclaration) {
    if ((0, ts_js_1.length)(signatures)) {
        const type = checker.getUnionType((0, ts_js_1.map)(signatures, checker.getReturnTypeOfSignature));
        return checker.typeToTypeNode(type, enclosingDeclaration, ts_js_1.NodeBuilderFlags.NoTruncation, ts_js_1.InternalNodeBuilderFlags.AllowUnresolvedNames, getNoopSymbolTrackerWithResolver(context));
    }
}
function createStubbedMethod(modifiers, name, optional, typeParameters, parameters, returnType, quotePreference, body) {
    return ts_js_1.factory.createMethodDeclaration(modifiers, 
    /*asteriskToken*/ undefined, name, optional ? ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionToken) : undefined, typeParameters, parameters, returnType, body || createStubbedMethodBody(quotePreference));
}
function createStubbedMethodBody(quotePreference) {
    return createStubbedBody(ts_js_1.Diagnostics.Method_not_implemented.message, quotePreference);
}
/** @internal */
function createStubbedBody(text, quotePreference) {
    return ts_js_1.factory.createBlock([ts_js_1.factory.createThrowStatement(ts_js_1.factory.createNewExpression(ts_js_1.factory.createIdentifier("Error"), 
        /*typeArguments*/ undefined, 
        // TODO Handle auto quote preference.
        [ts_js_1.factory.createStringLiteral(text, /*isSingleQuote*/ quotePreference === ts_js_1.QuotePreference.Single)]))], 
    /*multiLine*/ true);
}
/** @internal */
function setJsonCompilerOptionValues(changeTracker, configFile, options) {
    const tsconfigObjectLiteral = (0, ts_js_1.getTsConfigObjectLiteralExpression)(configFile);
    if (!tsconfigObjectLiteral)
        return undefined;
    const compilerOptionsProperty = findJsonProperty(tsconfigObjectLiteral, "compilerOptions");
    if (compilerOptionsProperty === undefined) {
        changeTracker.insertNodeAtObjectStart(configFile, tsconfigObjectLiteral, createJsonPropertyAssignment("compilerOptions", ts_js_1.factory.createObjectLiteralExpression(options.map(([optionName, optionValue]) => createJsonPropertyAssignment(optionName, optionValue)), /*multiLine*/ true)));
        return;
    }
    const compilerOptions = compilerOptionsProperty.initializer;
    if (!(0, ts_js_1.isObjectLiteralExpression)(compilerOptions)) {
        return;
    }
    for (const [optionName, optionValue] of options) {
        const optionProperty = findJsonProperty(compilerOptions, optionName);
        if (optionProperty === undefined) {
            changeTracker.insertNodeAtObjectStart(configFile, compilerOptions, createJsonPropertyAssignment(optionName, optionValue));
        }
        else {
            changeTracker.replaceNode(configFile, optionProperty.initializer, optionValue);
        }
    }
}
/** @internal */
function setJsonCompilerOptionValue(changeTracker, configFile, optionName, optionValue) {
    setJsonCompilerOptionValues(changeTracker, configFile, [[optionName, optionValue]]);
}
function createJsonPropertyAssignment(name, initializer) {
    return ts_js_1.factory.createPropertyAssignment(ts_js_1.factory.createStringLiteral(name), initializer);
}
function findJsonProperty(obj, name) {
    return (0, ts_js_1.find)(obj.properties, (p) => (0, ts_js_1.isPropertyAssignment)(p) && !!p.name && (0, ts_js_1.isStringLiteral)(p.name) && p.name.text === name);
}
/**
 * Given a type node containing 'import("./a").SomeType<import("./b").OtherType<...>>',
 * returns an equivalent type reference node with any nested ImportTypeNodes also replaced
 * with type references, and a list of symbols that must be imported to use the type reference.
 *
 * @internal
 */
function tryGetAutoImportableReferenceFromTypeNode(importTypeNode, scriptTarget) {
    let symbols;
    const typeNode = (0, ts_js_1.visitNode)(importTypeNode, visit, ts_js_1.isTypeNode);
    if (symbols && typeNode) {
        return { typeNode, symbols };
    }
    function visit(node) {
        if ((0, ts_js_1.isLiteralImportTypeNode)(node) && node.qualifier) {
            // Symbol for the left-most thing after the dot
            const firstIdentifier = (0, ts_js_1.getFirstIdentifier)(node.qualifier);
            if (!firstIdentifier.symbol) {
                // if symbol is missing then this doesn't come from a synthesized import type node
                // it has to be an import type node authored by the user and thus it has to be valid
                // it can't refer to reserved internal symbol names and such
                return (0, ts_js_1.visitEachChild)(node, visit, /*context*/ undefined);
            }
            const name = (0, ts_js_1.getNameForExportedSymbol)(firstIdentifier.symbol, scriptTarget);
            const qualifier = name !== firstIdentifier.text
                ? replaceFirstIdentifierOfEntityName(node.qualifier, ts_js_1.factory.createIdentifier(name))
                : node.qualifier;
            symbols = (0, ts_js_1.append)(symbols, firstIdentifier.symbol);
            const typeArguments = (0, ts_js_1.visitNodes)(node.typeArguments, visit, ts_js_1.isTypeNode);
            return ts_js_1.factory.createTypeReferenceNode(qualifier, typeArguments);
        }
        return (0, ts_js_1.visitEachChild)(node, visit, /*context*/ undefined);
    }
}
function replaceFirstIdentifierOfEntityName(name, newIdentifier) {
    if (name.kind === ts_js_1.SyntaxKind.Identifier) {
        return newIdentifier;
    }
    return ts_js_1.factory.createQualifiedName(replaceFirstIdentifierOfEntityName(name.left, newIdentifier), name.right);
}
/** @internal */
function importSymbols(importAdder, symbols) {
    symbols.forEach(s => importAdder.addImportFromExportedSymbol(s, /*isValidTypeOnlyUseSite*/ true));
}
/** @internal */
function findAncestorMatchingSpan(sourceFile, span) {
    const end = (0, ts_js_1.textSpanEnd)(span);
    let token = (0, ts_js_1.getTokenAtPosition)(sourceFile, span.start);
    while (token.end < end) {
        token = token.parent;
    }
    return token;
}
