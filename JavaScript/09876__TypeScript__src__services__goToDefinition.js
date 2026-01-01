"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefinitionAtPosition = getDefinitionAtPosition;
exports.getReferenceAtPosition = getReferenceAtPosition;
exports.getTypeDefinitionAtPosition = getTypeDefinitionAtPosition;
exports.getDefinitionAndBoundSpan = getDefinitionAndBoundSpan;
exports.createDefinitionInfo = createDefinitionInfo;
const ts_FindAllReferences_js_1 = require("./_namespaces/ts.FindAllReferences.js");
const ts_js_1 = require("./_namespaces/ts.js");
/** @internal */
function getDefinitionAtPosition(program, sourceFile, position, searchOtherFilesOnly, stopAtAlias) {
    const resolvedRef = getReferenceAtPosition(sourceFile, position, program);
    const fileReferenceDefinition = resolvedRef && [getDefinitionInfoForFileReference(resolvedRef.reference.fileName, resolvedRef.fileName, resolvedRef.unverified)] || ts_js_1.emptyArray;
    if (resolvedRef?.file) {
        // If `file` is missing, do a symbol-based lookup as well
        return fileReferenceDefinition;
    }
    const node = (0, ts_js_1.getTouchingPropertyName)(sourceFile, position);
    if (node === sourceFile) {
        return undefined;
    }
    const { parent } = node;
    const typeChecker = program.getTypeChecker();
    if (node.kind === ts_js_1.SyntaxKind.OverrideKeyword || ((0, ts_js_1.isIdentifier)(node) && (0, ts_js_1.isJSDocOverrideTag)(parent) && parent.tagName === node)) {
        const def = getDefinitionFromOverriddenMember(typeChecker, node);
        if (def !== undefined || node.kind !== ts_js_1.SyntaxKind.OverrideKeyword) {
            return def || ts_js_1.emptyArray;
        }
    }
    // Labels
    if ((0, ts_js_1.isJumpStatementTarget)(node)) {
        const label = (0, ts_js_1.getTargetLabel)(node.parent, node.text);
        return label ? [createDefinitionInfoFromName(typeChecker, label, ts_js_1.ScriptElementKind.label, node.text, /*containerName*/ undefined)] : undefined; // TODO: GH#18217
    }
    // for switch statments
    switch (node.kind) {
        case ts_js_1.SyntaxKind.DefaultKeyword:
            if (!(0, ts_js_1.isDefaultClause)(node.parent)) {
                break;
            }
        // falls through
        case ts_js_1.SyntaxKind.CaseKeyword:
            const switchStatement = (0, ts_js_1.findAncestor)(node.parent, ts_js_1.isSwitchStatement);
            if (switchStatement) {
                return [createDefinitionInfoFromSwitch(switchStatement, sourceFile)];
            }
            break;
    }
    // for keywords related to function or method definitions
    let findFunctionDecl;
    switch (node.kind) {
        case ts_js_1.SyntaxKind.ReturnKeyword:
        case ts_js_1.SyntaxKind.AwaitKeyword:
        case ts_js_1.SyntaxKind.YieldKeyword:
            findFunctionDecl = ts_js_1.isFunctionLikeDeclaration;
            const functionDeclaration = (0, ts_js_1.findAncestor)(node, findFunctionDecl);
            return functionDeclaration ? [createDefinitionFromSignatureDeclaration(typeChecker, functionDeclaration)] : undefined;
    }
    if ((0, ts_js_1.isStaticModifier)(node) && (0, ts_js_1.isClassStaticBlockDeclaration)(node.parent)) {
        const classDecl = node.parent.parent;
        const { symbol, failedAliasResolution } = getSymbol(classDecl, typeChecker, stopAtAlias);
        const staticBlocks = (0, ts_js_1.filter)(classDecl.members, ts_js_1.isClassStaticBlockDeclaration);
        const containerName = symbol ? typeChecker.symbolToString(symbol, classDecl) : "";
        const sourceFile = node.getSourceFile();
        return (0, ts_js_1.map)(staticBlocks, staticBlock => {
            let { pos } = (0, ts_js_1.moveRangePastModifiers)(staticBlock);
            pos = (0, ts_js_1.skipTrivia)(sourceFile.text, pos);
            return createDefinitionInfoFromName(typeChecker, staticBlock, ts_js_1.ScriptElementKind.constructorImplementationElement, "static {}", containerName, /*unverified*/ false, failedAliasResolution, { start: pos, length: "static".length });
        });
    }
    let { symbol, failedAliasResolution } = getSymbol(node, typeChecker, stopAtAlias);
    let fallbackNode = node;
    if (searchOtherFilesOnly && failedAliasResolution) {
        // We couldn't resolve the specific import, try on the module specifier.
        const importDeclaration = (0, ts_js_1.forEach)([node, ...symbol?.declarations || ts_js_1.emptyArray], n => (0, ts_js_1.findAncestor)(n, ts_js_1.isAnyImportOrBareOrAccessedRequire));
        const moduleSpecifier = importDeclaration && (0, ts_js_1.tryGetModuleSpecifierFromDeclaration)(importDeclaration);
        if (moduleSpecifier) {
            ({ symbol, failedAliasResolution } = getSymbol(moduleSpecifier, typeChecker, stopAtAlias));
            fallbackNode = moduleSpecifier;
        }
    }
    if (!symbol && (0, ts_js_1.isModuleSpecifierLike)(fallbackNode)) {
        // We couldn't resolve the module specifier as an external module, but it could
        // be that module resolution succeeded but the target was not a module.
        const ref = program.getResolvedModuleFromModuleSpecifier(fallbackNode, sourceFile)?.resolvedModule;
        if (ref) {
            return [{
                    name: fallbackNode.text,
                    fileName: ref.resolvedFileName,
                    containerName: undefined,
                    containerKind: undefined,
                    kind: ts_js_1.ScriptElementKind.scriptElement,
                    textSpan: (0, ts_js_1.createTextSpan)(0, 0),
                    failedAliasResolution,
                    isAmbient: (0, ts_js_1.isDeclarationFileName)(ref.resolvedFileName),
                    unverified: fallbackNode !== node,
                }];
        }
    }
    if ((0, ts_js_1.isModifier)(node) && ((0, ts_js_1.isClassElement)(parent) || (0, ts_js_1.isNamedDeclaration)(parent))) {
        symbol = parent.symbol;
    }
    // Could not find a symbol e.g. node is string or number keyword,
    // or the symbol was an internal symbol and does not have a declaration e.g. undefined symbol
    if (!symbol) {
        return (0, ts_js_1.concatenate)(fileReferenceDefinition, getDefinitionInfoForIndexSignatures(node, typeChecker));
    }
    if (searchOtherFilesOnly && (0, ts_js_1.every)(symbol.declarations, d => d.getSourceFile().fileName === sourceFile.fileName))
        return undefined;
    const calledDeclaration = tryGetSignatureDeclaration(typeChecker, node);
    // Don't go to the component constructor definition for a JSX element, just go to the component definition.
    if (calledDeclaration && !((0, ts_js_1.isJsxOpeningLikeElement)(node.parent) && isJsxConstructorLike(calledDeclaration))) {
        const sigInfo = createDefinitionFromSignatureDeclaration(typeChecker, calledDeclaration, failedAliasResolution);
        // For a function, if this is the original function definition, return just sigInfo.
        // If this is the original constructor definition, parent is the class.
        // Here, we filter declarations to not duplicate returned definitions.
        let declarationFilter = d => d !== calledDeclaration;
        if (typeChecker.getRootSymbols(symbol).some(s => symbolMatchesSignature(s, calledDeclaration))) {
            if (!(0, ts_js_1.isConstructorDeclaration)(calledDeclaration))
                return [sigInfo];
            // If we found a constructor declaration, we also look for class declarations as definitions
            declarationFilter = (d) => d !== calledDeclaration && ((0, ts_js_1.isClassDeclaration)(d) || (0, ts_js_1.isClassExpression)(d));
        }
        const defs = getDefinitionFromSymbol(typeChecker, symbol, node, failedAliasResolution, declarationFilter) || ts_js_1.emptyArray;
        // For a 'super()' call, put the signature first, else put the variable first.
        return node.kind === ts_js_1.SyntaxKind.SuperKeyword ? [sigInfo, ...defs] : [...defs, sigInfo];
    }
    // Because name in short-hand property assignment has two different meanings: property name and property value,
    // using go-to-definition at such position should go to the variable declaration of the property value rather than
    // go to the declaration of the property name (in this case stay at the same position). However, if go-to-definition
    // is performed at the location of property access, we would like to go to definition of the property in the short-hand
    // assignment. This case and others are handled by the following code.
    if (node.parent.kind === ts_js_1.SyntaxKind.ShorthandPropertyAssignment) {
        const shorthandSymbol = typeChecker.getShorthandAssignmentValueSymbol(symbol.valueDeclaration);
        const definitions = shorthandSymbol?.declarations ? shorthandSymbol.declarations.map(decl => createDefinitionInfo(decl, typeChecker, shorthandSymbol, node, /*unverified*/ false, failedAliasResolution)) : ts_js_1.emptyArray;
        return (0, ts_js_1.concatenate)(definitions, getDefinitionFromObjectLiteralElement(typeChecker, node));
    }
    // If the node is the name of a BindingElement within an ObjectBindingPattern instead of just returning the
    // declaration the symbol (which is itself), we should try to get to the original type of the ObjectBindingPattern
    // and return the property declaration for the referenced property.
    // For example:
    //      import('./foo').then(({ b/*goto*/ar }) => undefined); => should get use to the declaration in file "./foo"
    //
    //      function bar<T>(onfulfilled: (value: T) => void) { //....}
    //      interface Test {
    //          pr/*destination*/op1: number
    //      }
    //      bar<Test>(({pr/*goto*/op1})=>{});
    if ((0, ts_js_1.isPropertyName)(node) && (0, ts_js_1.isBindingElement)(parent) && (0, ts_js_1.isObjectBindingPattern)(parent.parent) &&
        (node === (parent.propertyName || parent.name))) {
        const name = (0, ts_js_1.getNameFromPropertyName)(node);
        const type = typeChecker.getTypeAtLocation(parent.parent);
        return name === undefined ? ts_js_1.emptyArray : (0, ts_js_1.flatMap)(type.isUnion() ? type.types : [type], t => {
            const prop = t.getProperty(name);
            return prop && getDefinitionFromSymbol(typeChecker, prop, node);
        });
    }
    const objectLiteralElementDefinition = getDefinitionFromObjectLiteralElement(typeChecker, node);
    return (0, ts_js_1.concatenate)(fileReferenceDefinition, objectLiteralElementDefinition.length ? objectLiteralElementDefinition : getDefinitionFromSymbol(typeChecker, symbol, node, failedAliasResolution));
}
/**
 * True if we should not add definitions for both the signature symbol and the definition symbol.
 * True for `const |f = |() => 0`, false for `function |f() {} const |g = f;`.
 * Also true for any assignment RHS.
 */
function symbolMatchesSignature(s, calledDeclaration) {
    return s === calledDeclaration.symbol
        || s === calledDeclaration.symbol.parent
        || (0, ts_js_1.isAssignmentExpression)(calledDeclaration.parent)
        || (!(0, ts_js_1.isCallLikeExpression)(calledDeclaration.parent) && s === (0, ts_js_1.tryCast)(calledDeclaration.parent, ts_js_1.canHaveSymbol)?.symbol);
}
// If the current location we want to find its definition is in an object literal, try to get the contextual type for the
// object literal, lookup the property symbol in the contextual type, and use this for goto-definition.
// For example
//      interface Props{
//          /*first*/prop1: number
//          prop2: boolean
//      }
//      function Foo(arg: Props) {}
//      Foo( { pr/*1*/op1: 10, prop2: true })
function getDefinitionFromObjectLiteralElement(typeChecker, node) {
    const element = (0, ts_js_1.getContainingObjectLiteralElement)(node);
    if (element) {
        const contextualType = element && typeChecker.getContextualType(element.parent);
        if (contextualType) {
            let properties = (0, ts_js_1.getPropertySymbolsFromContextualType)(element, typeChecker, contextualType, /*unionSymbolOk*/ false);
            if ((0, ts_js_1.some)(properties, p => !!(p.valueDeclaration && (0, ts_js_1.isObjectLiteralExpression)(p.valueDeclaration.parent) && (0, ts_js_1.isObjectLiteralElementLike)(p.valueDeclaration) && p.valueDeclaration.name === node))) {
                const withoutNodeInferencesType = typeChecker.getContextualType(element.parent, ts_js_1.ContextFlags.IgnoreNodeInferences);
                if (withoutNodeInferencesType) {
                    const withoutNodeInferencesProperties = (0, ts_js_1.getPropertySymbolsFromContextualType)(element, typeChecker, withoutNodeInferencesType, /*unionSymbolOk*/ false);
                    if (withoutNodeInferencesProperties.length) {
                        properties = withoutNodeInferencesProperties;
                    }
                }
            }
            return (0, ts_js_1.flatMap)(properties, propertySymbol => getDefinitionFromSymbol(typeChecker, propertySymbol, node));
        }
    }
    return ts_js_1.emptyArray;
}
function getDefinitionFromOverriddenMember(typeChecker, node) {
    const classElement = (0, ts_js_1.findAncestor)(node, ts_js_1.isClassElement);
    if (!(classElement && classElement.name))
        return;
    const baseDeclaration = (0, ts_js_1.findAncestor)(classElement, ts_js_1.isClassLike);
    if (!baseDeclaration)
        return;
    const baseTypeNode = (0, ts_js_1.getEffectiveBaseTypeNode)(baseDeclaration);
    if (!baseTypeNode)
        return;
    const expression = (0, ts_js_1.skipParentheses)(baseTypeNode.expression);
    const base = (0, ts_js_1.isClassExpression)(expression) ? expression.symbol : typeChecker.getSymbolAtLocation(expression);
    if (!base)
        return;
    const baseType = (0, ts_js_1.hasStaticModifier)(classElement) ? typeChecker.getTypeOfSymbol(base) : typeChecker.getDeclaredTypeOfSymbol(base);
    let baseProp;
    if ((0, ts_js_1.isComputedPropertyName)(classElement.name)) {
        const prop = typeChecker.getSymbolAtLocation(classElement.name);
        if (!prop) {
            return;
        }
        if ((0, ts_js_1.isKnownSymbol)(prop)) {
            baseProp = (0, ts_js_1.find)(typeChecker.getPropertiesOfType(baseType), s => s.escapedName === prop.escapedName);
        }
        else {
            baseProp = typeChecker.getPropertyOfType(baseType, (0, ts_js_1.unescapeLeadingUnderscores)(prop.escapedName));
        }
    }
    else {
        baseProp = typeChecker.getPropertyOfType(baseType, (0, ts_js_1.unescapeLeadingUnderscores)((0, ts_js_1.getTextOfPropertyName)(classElement.name)));
    }
    if (!baseProp)
        return;
    return getDefinitionFromSymbol(typeChecker, baseProp, node);
}
/** @internal */
function getReferenceAtPosition(sourceFile, position, program) {
    const referencePath = findReferenceInPosition(sourceFile.referencedFiles, position);
    if (referencePath) {
        const file = program.getSourceFileFromReference(sourceFile, referencePath);
        return file && { reference: referencePath, fileName: file.fileName, file, unverified: false };
    }
    const typeReferenceDirective = findReferenceInPosition(sourceFile.typeReferenceDirectives, position);
    if (typeReferenceDirective) {
        const reference = program.getResolvedTypeReferenceDirectiveFromTypeReferenceDirective(typeReferenceDirective, sourceFile)?.resolvedTypeReferenceDirective;
        const file = reference && program.getSourceFile(reference.resolvedFileName); // TODO:GH#18217
        return file && { reference: typeReferenceDirective, fileName: file.fileName, file, unverified: false };
    }
    const libReferenceDirective = findReferenceInPosition(sourceFile.libReferenceDirectives, position);
    if (libReferenceDirective) {
        const file = program.getLibFileFromReference(libReferenceDirective);
        return file && { reference: libReferenceDirective, fileName: file.fileName, file, unverified: false };
    }
    if (sourceFile.imports.length || sourceFile.moduleAugmentations.length) {
        const node = (0, ts_js_1.getTouchingToken)(sourceFile, position);
        let resolution;
        if ((0, ts_js_1.isModuleSpecifierLike)(node) && (0, ts_js_1.isExternalModuleNameRelative)(node.text) && (resolution = program.getResolvedModuleFromModuleSpecifier(node, sourceFile))) {
            const verifiedFileName = resolution.resolvedModule?.resolvedFileName;
            const fileName = verifiedFileName || (0, ts_js_1.resolvePath)((0, ts_js_1.getDirectoryPath)(sourceFile.fileName), node.text);
            return {
                file: program.getSourceFile(fileName),
                fileName,
                reference: {
                    pos: node.getStart(),
                    end: node.getEnd(),
                    fileName: node.text,
                },
                unverified: !verifiedFileName,
            };
        }
    }
    return undefined;
}
const typesWithUnwrappedTypeArguments = new Set([
    "Array",
    "ArrayLike",
    "ReadonlyArray",
    "Promise",
    "PromiseLike",
    "Iterable",
    "IterableIterator",
    "AsyncIterable",
    "Set",
    "WeakSet",
    "ReadonlySet",
    "Map",
    "WeakMap",
    "ReadonlyMap",
    "Partial",
    "Required",
    "Readonly",
    "Pick",
    "Omit",
]);
function shouldUnwrapFirstTypeArgumentTypeDefinitionFromTypeReference(typeChecker, type) {
    const referenceName = type.symbol.name;
    if (!typesWithUnwrappedTypeArguments.has(referenceName)) {
        return false;
    }
    const globalType = typeChecker.resolveName(referenceName, /*location*/ undefined, ts_js_1.SymbolFlags.Type, /*excludeGlobals*/ false);
    return !!globalType && globalType === type.target.symbol;
}
function shouldUnwrapFirstTypeArgumentTypeDefinitionFromAlias(typeChecker, type) {
    if (!type.aliasSymbol) {
        return false;
    }
    const referenceName = type.aliasSymbol.name;
    if (!typesWithUnwrappedTypeArguments.has(referenceName)) {
        return false;
    }
    const globalType = typeChecker.resolveName(referenceName, /*location*/ undefined, ts_js_1.SymbolFlags.Type, /*excludeGlobals*/ false);
    return !!globalType && globalType === type.aliasSymbol;
}
function getFirstTypeArgumentDefinitions(typeChecker, type, node, failedAliasResolution) {
    if (!!((0, ts_js_1.getObjectFlags)(type) & ts_js_1.ObjectFlags.Reference) && shouldUnwrapFirstTypeArgumentTypeDefinitionFromTypeReference(typeChecker, type)) {
        return definitionFromType(typeChecker.getTypeArguments(type)[0], typeChecker, node, failedAliasResolution);
    }
    if (shouldUnwrapFirstTypeArgumentTypeDefinitionFromAlias(typeChecker, type) && type.aliasTypeArguments) {
        return definitionFromType(type.aliasTypeArguments[0], typeChecker, node, failedAliasResolution);
    }
    if (((0, ts_js_1.getObjectFlags)(type) & ts_js_1.ObjectFlags.Mapped) &&
        type.target &&
        shouldUnwrapFirstTypeArgumentTypeDefinitionFromAlias(typeChecker, type.target)) {
        const declaration = type.aliasSymbol?.declarations?.[0];
        if (declaration && (0, ts_js_1.isTypeAliasDeclaration)(declaration) && (0, ts_js_1.isTypeReferenceNode)(declaration.type) && declaration.type.typeArguments) {
            return definitionFromType(typeChecker.getTypeAtLocation(declaration.type.typeArguments[0]), typeChecker, node, failedAliasResolution);
        }
    }
    return [];
}
/// Goto type
/** @internal */
function getTypeDefinitionAtPosition(typeChecker, sourceFile, position) {
    const node = (0, ts_js_1.getTouchingPropertyName)(sourceFile, position);
    if (node === sourceFile) {
        return undefined;
    }
    if ((0, ts_js_1.isImportMeta)(node.parent) && node.parent.name === node) {
        return definitionFromType(typeChecker.getTypeAtLocation(node.parent), typeChecker, node.parent, /*failedAliasResolution*/ false);
    }
    let { symbol, failedAliasResolution } = getSymbol(node, typeChecker, /*stopAtAlias*/ false);
    if ((0, ts_js_1.isModifier)(node) && ((0, ts_js_1.isClassElement)(node.parent) || (0, ts_js_1.isNamedDeclaration)(node.parent))) {
        symbol = node.parent.symbol;
        failedAliasResolution = false;
    }
    if (!symbol)
        return undefined;
    const typeAtLocation = typeChecker.getTypeOfSymbolAtLocation(symbol, node);
    const returnType = tryGetReturnTypeOfFunction(symbol, typeAtLocation, typeChecker);
    const fromReturnType = returnType && definitionFromType(returnType, typeChecker, node, failedAliasResolution);
    // If a function returns 'void' or some other type with no definition, just return the function definition.
    const [resolvedType, typeDefinitions] = fromReturnType && fromReturnType.length !== 0 ?
        [returnType, fromReturnType] :
        [typeAtLocation, definitionFromType(typeAtLocation, typeChecker, node, failedAliasResolution)];
    return typeDefinitions.length ? [...getFirstTypeArgumentDefinitions(typeChecker, resolvedType, node, failedAliasResolution), ...typeDefinitions]
        : !(symbol.flags & ts_js_1.SymbolFlags.Value) && symbol.flags & ts_js_1.SymbolFlags.Type ? getDefinitionFromSymbol(typeChecker, (0, ts_js_1.skipAlias)(symbol, typeChecker), node, failedAliasResolution)
            : undefined;
}
function definitionFromType(type, checker, node, failedAliasResolution) {
    return (0, ts_js_1.flatMap)(type.isUnion() && !(type.flags & ts_js_1.TypeFlags.Enum) ? type.types : [type], t => t.symbol && getDefinitionFromSymbol(checker, t.symbol, node, failedAliasResolution));
}
function tryGetReturnTypeOfFunction(symbol, type, checker) {
    // If the type is just a function's inferred type,
    // go-to-type should go to the return type instead, since go-to-definition takes you to the function anyway.
    if (type.symbol === symbol ||
        // At `const f = () => {}`, the symbol is `f` and the type symbol is at `() => {}`
        symbol.valueDeclaration && type.symbol && (0, ts_js_1.isVariableDeclaration)(symbol.valueDeclaration) && symbol.valueDeclaration.initializer === type.symbol.valueDeclaration) {
        const sigs = type.getCallSignatures();
        if (sigs.length === 1)
            return checker.getReturnTypeOfSignature((0, ts_js_1.first)(sigs));
    }
    return undefined;
}
/** @internal */
function getDefinitionAndBoundSpan(program, sourceFile, position) {
    const definitions = getDefinitionAtPosition(program, sourceFile, position);
    if (!definitions || definitions.length === 0) {
        return undefined;
    }
    // Check if position is on triple slash reference.
    const comment = findReferenceInPosition(sourceFile.referencedFiles, position) ||
        findReferenceInPosition(sourceFile.typeReferenceDirectives, position) ||
        findReferenceInPosition(sourceFile.libReferenceDirectives, position);
    if (comment) {
        return { definitions, textSpan: (0, ts_js_1.createTextSpanFromRange)(comment) };
    }
    const node = (0, ts_js_1.getTouchingPropertyName)(sourceFile, position);
    const textSpan = (0, ts_js_1.createTextSpan)(node.getStart(), node.getWidth());
    return { definitions, textSpan };
}
// At 'x.foo', see if the type of 'x' has an index signature, and if so find its declarations.
function getDefinitionInfoForIndexSignatures(node, checker) {
    return (0, ts_js_1.mapDefined)(checker.getIndexInfosAtLocation(node), info => info.declaration && createDefinitionFromSignatureDeclaration(checker, info.declaration));
}
function getSymbol(node, checker, stopAtAlias) {
    const symbol = checker.getSymbolAtLocation(node);
    // If this is an alias, and the request came at the declaration location
    // get the aliased symbol instead. This allows for goto def on an import e.g.
    //   import {A, B} from "mod";
    // to jump to the implementation directly.
    let failedAliasResolution = false;
    if (symbol?.declarations && symbol.flags & ts_js_1.SymbolFlags.Alias && !stopAtAlias && shouldSkipAlias(node, symbol.declarations[0])) {
        const aliased = checker.getAliasedSymbol(symbol);
        if (aliased.declarations) {
            return { symbol: aliased };
        }
        else {
            failedAliasResolution = true;
        }
    }
    return { symbol, failedAliasResolution };
}
// Go to the original declaration for cases:
//
//   (1) when the aliased symbol was declared in the location(parent).
//   (2) when the aliased symbol is originating from an import.
//
function shouldSkipAlias(node, declaration) {
    // Note: Import aliases can be strings:
    //
    //   import { "an alias" as foo } from "./foo";
    //   export { foo as "an alias" };
    //
    if (node.kind !== ts_js_1.SyntaxKind.Identifier && (node.kind !== ts_js_1.SyntaxKind.StringLiteral || !(0, ts_js_1.isImportOrExportSpecifier)(node.parent))) {
        return false;
    }
    if (node.parent === declaration) {
        return true;
    }
    if (declaration.kind === ts_js_1.SyntaxKind.NamespaceImport) {
        return false;
    }
    return true;
}
/**
 * ```ts
 * function f() {}
 * f.foo = 0;
 * ```
 *
 * Here, `f` has two declarations: the function declaration, and the identifier in the next line.
 * The latter is a declaration for `f` because it gives `f` the `SymbolFlags.Namespace` meaning so
 * it can contain `foo`. However, that declaration is pretty uninteresting and not intuitively a
 * "definition" for `f`. Ideally, the question we'd like to answer is "what SymbolFlags does this
 * declaration contribute to the symbol for `f`?" If the answer is just `Namespace` and the
 * declaration looks like an assignment, that declaration is in no sense a definition for `f`.
 * But that information is totally lost during binding and/or symbol merging, so we need to do
 * our best to reconstruct it or use other heuristics. This function (and the logic around its
 * calling) covers our tests but feels like a hack, and it would be great if someone could come
 * up with a more precise definition of what counts as a definition.
 */
function isExpandoDeclaration(node) {
    if (!(0, ts_js_1.isAssignmentDeclaration)(node))
        return false;
    const containingAssignment = (0, ts_js_1.findAncestor)(node, p => {
        if ((0, ts_js_1.isAssignmentExpression)(p))
            return true;
        if (!(0, ts_js_1.isAssignmentDeclaration)(p))
            return "quit";
        return false;
    });
    return !!containingAssignment && (0, ts_js_1.getAssignmentDeclarationKind)(containingAssignment) === ts_js_1.AssignmentDeclarationKind.Property;
}
function getDefinitionFromSymbol(typeChecker, symbol, node, failedAliasResolution, declarationFilter) {
    const filteredDeclarations = declarationFilter !== undefined ? (0, ts_js_1.filter)(symbol.declarations, declarationFilter) : symbol.declarations;
    // If we have a declaration filter, we are looking for specific declaration(s), so we should not return prematurely.
    const signatureDefinition = !declarationFilter && (getConstructSignatureDefinition() || getCallSignatureDefinition());
    if (signatureDefinition) {
        return signatureDefinition;
    }
    const withoutExpandos = (0, ts_js_1.filter)(filteredDeclarations, d => !isExpandoDeclaration(d));
    const results = (0, ts_js_1.some)(withoutExpandos) ? withoutExpandos : filteredDeclarations;
    return (0, ts_js_1.map)(results, declaration => createDefinitionInfo(declaration, typeChecker, symbol, node, /*unverified*/ false, failedAliasResolution));
    function getConstructSignatureDefinition() {
        // Applicable only if we are in a new expression, or we are on a constructor declaration
        // and in either case the symbol has a construct signature definition, i.e. class
        if (symbol.flags & ts_js_1.SymbolFlags.Class && !(symbol.flags & (ts_js_1.SymbolFlags.Function | ts_js_1.SymbolFlags.Variable)) && ((0, ts_js_1.isNewExpressionTarget)(node) || node.kind === ts_js_1.SyntaxKind.ConstructorKeyword)) {
            const cls = (0, ts_js_1.find)(filteredDeclarations, ts_js_1.isClassLike);
            return cls && getSignatureDefinition(cls.members, /*selectConstructors*/ true);
        }
    }
    function getCallSignatureDefinition() {
        return (0, ts_js_1.isCallOrNewExpressionTarget)(node) || (0, ts_js_1.isNameOfFunctionDeclaration)(node)
            ? getSignatureDefinition(filteredDeclarations, /*selectConstructors*/ false)
            : undefined;
    }
    function getSignatureDefinition(signatureDeclarations, selectConstructors) {
        if (!signatureDeclarations) {
            return undefined;
        }
        const declarations = signatureDeclarations.filter(selectConstructors ? ts_js_1.isConstructorDeclaration : ts_js_1.isFunctionLike);
        const declarationsWithBody = declarations.filter(d => !!d.body);
        // declarations defined on the global scope can be defined on multiple files. Get all of them.
        return declarations.length
            ? declarationsWithBody.length !== 0
                ? declarationsWithBody.map(x => createDefinitionInfo(x, typeChecker, symbol, node))
                : [createDefinitionInfo((0, ts_js_1.last)(declarations), typeChecker, symbol, node, /*unverified*/ false, failedAliasResolution)]
            : undefined;
    }
}
/**
 * Creates a DefinitionInfo from a Declaration, using the declaration's name if possible.
 *
 * @internal
 */
function createDefinitionInfo(declaration, checker, symbol, node, unverified, failedAliasResolution) {
    const symbolName = checker.symbolToString(symbol); // Do not get scoped name, just the name of the symbol
    const symbolKind = ts_js_1.SymbolDisplay.getSymbolKind(checker, symbol, node);
    const containerName = symbol.parent ? checker.symbolToString(symbol.parent, node) : "";
    return createDefinitionInfoFromName(checker, declaration, symbolKind, symbolName, containerName, unverified, failedAliasResolution);
}
/** Creates a DefinitionInfo directly from the name of a declaration. */
function createDefinitionInfoFromName(checker, declaration, symbolKind, symbolName, containerName, unverified, failedAliasResolution, textSpan) {
    const sourceFile = declaration.getSourceFile();
    if (!textSpan) {
        const name = (0, ts_js_1.getNameOfDeclaration)(declaration) || declaration;
        textSpan = (0, ts_js_1.createTextSpanFromNode)(name, sourceFile);
    }
    return {
        fileName: sourceFile.fileName,
        textSpan,
        kind: symbolKind,
        name: symbolName,
        containerKind: undefined, // TODO: GH#18217
        containerName,
        ...ts_js_1.FindAllReferences.toContextSpan(textSpan, sourceFile, ts_js_1.FindAllReferences.getContextNode(declaration)),
        isLocal: !isDefinitionVisible(checker, declaration),
        isAmbient: !!(declaration.flags & ts_js_1.NodeFlags.Ambient),
        unverified,
        failedAliasResolution,
    };
}
function createDefinitionInfoFromSwitch(statement, sourceFile) {
    const keyword = ts_js_1.FindAllReferences.getContextNode(statement);
    const textSpan = (0, ts_js_1.createTextSpanFromNode)((0, ts_FindAllReferences_js_1.isContextWithStartAndEndNode)(keyword) ? keyword.start : keyword, sourceFile);
    return {
        fileName: sourceFile.fileName,
        textSpan,
        kind: ts_js_1.ScriptElementKind.keyword,
        name: "switch",
        containerKind: undefined,
        containerName: "",
        ...ts_js_1.FindAllReferences.toContextSpan(textSpan, sourceFile, keyword),
        isLocal: true,
        isAmbient: false,
        unverified: false,
        failedAliasResolution: undefined,
    };
}
function isDefinitionVisible(checker, declaration) {
    if (checker.isDeclarationVisible(declaration))
        return true;
    if (!declaration.parent)
        return false;
    // Variable initializers are visible if variable is visible
    if ((0, ts_js_1.hasInitializer)(declaration.parent) && declaration.parent.initializer === declaration)
        return isDefinitionVisible(checker, declaration.parent);
    // Handle some exceptions here like arrow function, members of class and object literal expression which are technically not visible but we want the definition to be determined by its parent
    switch (declaration.kind) {
        case ts_js_1.SyntaxKind.PropertyDeclaration:
        case ts_js_1.SyntaxKind.GetAccessor:
        case ts_js_1.SyntaxKind.SetAccessor:
        case ts_js_1.SyntaxKind.MethodDeclaration:
            // Private/protected properties/methods are not visible
            if ((0, ts_js_1.hasEffectiveModifier)(declaration, ts_js_1.ModifierFlags.Private))
                return false;
        // Public properties/methods are visible if its parents are visible, so:
        // falls through
        case ts_js_1.SyntaxKind.Constructor:
        case ts_js_1.SyntaxKind.PropertyAssignment:
        case ts_js_1.SyntaxKind.ShorthandPropertyAssignment:
        case ts_js_1.SyntaxKind.ObjectLiteralExpression:
        case ts_js_1.SyntaxKind.ClassExpression:
        case ts_js_1.SyntaxKind.ArrowFunction:
        case ts_js_1.SyntaxKind.FunctionExpression:
            return isDefinitionVisible(checker, declaration.parent);
        default:
            return false;
    }
}
function createDefinitionFromSignatureDeclaration(typeChecker, decl, failedAliasResolution) {
    return createDefinitionInfo(decl, typeChecker, decl.symbol, decl, /*unverified*/ false, failedAliasResolution);
}
function findReferenceInPosition(refs, pos) {
    return (0, ts_js_1.find)(refs, ref => (0, ts_js_1.textRangeContainsPositionInclusive)(ref, pos));
}
function getDefinitionInfoForFileReference(name, targetFileName, unverified) {
    return {
        fileName: targetFileName,
        textSpan: (0, ts_js_1.createTextSpanFromBounds)(0, 0),
        kind: ts_js_1.ScriptElementKind.scriptElement,
        name,
        containerName: undefined,
        containerKind: undefined, // TODO: GH#18217
        unverified,
    };
}
/** Returns a CallLikeExpression where `node` is the target being invoked. */
function getAncestorCallLikeExpression(node) {
    const target = (0, ts_js_1.findAncestor)(node, n => !(0, ts_js_1.isRightSideOfPropertyAccess)(n));
    const callLike = target?.parent;
    return callLike && (0, ts_js_1.isCallLikeExpression)(callLike) && (0, ts_js_1.getInvokedExpression)(callLike) === target ? callLike : undefined;
}
function tryGetSignatureDeclaration(typeChecker, node) {
    const callLike = getAncestorCallLikeExpression(node);
    const signature = callLike && typeChecker.getResolvedSignature(callLike);
    // Don't go to a function type, go to the value having that type.
    return (0, ts_js_1.tryCast)(signature && signature.declaration, (d) => (0, ts_js_1.isFunctionLike)(d) && !(0, ts_js_1.isFunctionTypeNode)(d));
}
function isJsxConstructorLike(node) {
    switch (node.kind) {
        case ts_js_1.SyntaxKind.Constructor:
        case ts_js_1.SyntaxKind.ConstructorType:
        case ts_js_1.SyntaxKind.CallSignature:
        case ts_js_1.SyntaxKind.ConstructSignature:
            return true;
        default:
            return false;
    }
}
