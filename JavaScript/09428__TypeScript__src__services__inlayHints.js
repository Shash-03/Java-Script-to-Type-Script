"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.provideInlayHints = provideInlayHints;
const ts_js_1 = require("./_namespaces/ts.js");
const leadingParameterNameCommentRegexFactory = (name) => {
    return new RegExp(`^\\s?/\\*\\*?\\s?${name}\\s?\\*\\/\\s?$`);
};
function shouldShowParameterNameHints(preferences) {
    return preferences.includeInlayParameterNameHints === "literals" || preferences.includeInlayParameterNameHints === "all";
}
function shouldShowLiteralParameterNameHintsOnly(preferences) {
    return preferences.includeInlayParameterNameHints === "literals";
}
function shouldUseInteractiveInlayHints(preferences) {
    return preferences.interactiveInlayHints === true;
}
/** @internal */
function provideInlayHints(context) {
    const { file, program, span, cancellationToken, preferences } = context;
    const sourceFileText = file.text;
    const compilerOptions = program.getCompilerOptions();
    const quotePreference = (0, ts_js_1.getQuotePreference)(file, preferences);
    const checker = program.getTypeChecker();
    const result = [];
    visitor(file);
    return result;
    function visitor(node) {
        if (!node || node.getFullWidth() === 0) {
            return;
        }
        switch (node.kind) {
            case ts_js_1.SyntaxKind.ModuleDeclaration:
            case ts_js_1.SyntaxKind.ClassDeclaration:
            case ts_js_1.SyntaxKind.InterfaceDeclaration:
            case ts_js_1.SyntaxKind.FunctionDeclaration:
            case ts_js_1.SyntaxKind.ClassExpression:
            case ts_js_1.SyntaxKind.FunctionExpression:
            case ts_js_1.SyntaxKind.MethodDeclaration:
            case ts_js_1.SyntaxKind.ArrowFunction:
                cancellationToken.throwIfCancellationRequested();
        }
        if (!(0, ts_js_1.textSpanIntersectsWith)(span, node.pos, node.getFullWidth())) {
            return;
        }
        if ((0, ts_js_1.isTypeNode)(node) && !(0, ts_js_1.isExpressionWithTypeArguments)(node)) {
            return;
        }
        if (preferences.includeInlayVariableTypeHints && (0, ts_js_1.isVariableDeclaration)(node)) {
            visitVariableLikeDeclaration(node);
        }
        else if (preferences.includeInlayPropertyDeclarationTypeHints && (0, ts_js_1.isPropertyDeclaration)(node)) {
            visitVariableLikeDeclaration(node);
        }
        else if (preferences.includeInlayEnumMemberValueHints && (0, ts_js_1.isEnumMember)(node)) {
            visitEnumMember(node);
        }
        else if (shouldShowParameterNameHints(preferences) && ((0, ts_js_1.isCallExpression)(node) || (0, ts_js_1.isNewExpression)(node))) {
            visitCallOrNewExpression(node);
        }
        else {
            if (preferences.includeInlayFunctionParameterTypeHints && (0, ts_js_1.isFunctionLikeDeclaration)(node) && (0, ts_js_1.hasContextSensitiveParameters)(node)) {
                visitFunctionLikeForParameterType(node);
            }
            if (preferences.includeInlayFunctionLikeReturnTypeHints && isSignatureSupportingReturnAnnotation(node)) {
                visitFunctionDeclarationLikeForReturnType(node);
            }
        }
        return (0, ts_js_1.forEachChild)(node, visitor);
    }
    function isSignatureSupportingReturnAnnotation(node) {
        return (0, ts_js_1.isArrowFunction)(node) || (0, ts_js_1.isFunctionExpression)(node) || (0, ts_js_1.isFunctionDeclaration)(node) || (0, ts_js_1.isMethodDeclaration)(node) || (0, ts_js_1.isGetAccessorDeclaration)(node);
    }
    function addParameterHints(text, parameter, position, isFirstVariadicArgument) {
        let hintText = `${isFirstVariadicArgument ? "..." : ""}${text}`;
        let displayParts;
        if (shouldUseInteractiveInlayHints(preferences)) {
            displayParts = [getNodeDisplayPart(hintText, parameter), { text: ":" }];
            hintText = "";
        }
        else {
            hintText += ":";
        }
        result.push({
            text: hintText,
            position,
            kind: ts_js_1.InlayHintKind.Parameter,
            whitespaceAfter: true,
            displayParts,
        });
    }
    function addTypeHints(hintText, position) {
        result.push({
            text: typeof hintText === "string" ? `: ${hintText}` : "",
            displayParts: typeof hintText === "string" ? undefined : [{ text: ": " }, ...hintText],
            position,
            kind: ts_js_1.InlayHintKind.Type,
            whitespaceBefore: true,
        });
    }
    function addEnumMemberValueHints(text, position) {
        result.push({
            text: `= ${text}`,
            position,
            kind: ts_js_1.InlayHintKind.Enum,
            whitespaceBefore: true,
        });
    }
    function visitEnumMember(member) {
        if (member.initializer) {
            return;
        }
        const enumValue = checker.getConstantValue(member);
        if (enumValue !== undefined) {
            addEnumMemberValueHints(enumValue.toString(), member.end);
        }
    }
    function isModuleReferenceType(type) {
        return type.symbol && (type.symbol.flags & ts_js_1.SymbolFlags.Module);
    }
    function visitVariableLikeDeclaration(decl) {
        if (decl.initializer === undefined && !((0, ts_js_1.isPropertyDeclaration)(decl) && !(checker.getTypeAtLocation(decl).flags & ts_js_1.TypeFlags.Any)) ||
            (0, ts_js_1.isBindingPattern)(decl.name) || ((0, ts_js_1.isVariableDeclaration)(decl) && !isHintableDeclaration(decl))) {
            return;
        }
        const effectiveTypeAnnotation = (0, ts_js_1.getEffectiveTypeAnnotationNode)(decl);
        if (effectiveTypeAnnotation) {
            return;
        }
        const declarationType = checker.getTypeAtLocation(decl);
        if (isModuleReferenceType(declarationType)) {
            return;
        }
        const hintParts = typeToInlayHintParts(declarationType);
        if (hintParts) {
            const hintText = typeof hintParts === "string" ? hintParts : hintParts.map(part => part.text).join("");
            const isVariableNameMatchesType = preferences.includeInlayVariableTypeHintsWhenTypeMatchesName === false && (0, ts_js_1.equateStringsCaseInsensitive)(decl.name.getText(), hintText);
            if (isVariableNameMatchesType) {
                return;
            }
            addTypeHints(hintParts, decl.name.end);
        }
    }
    function visitCallOrNewExpression(expr) {
        const args = expr.arguments;
        if (!args || !args.length) {
            return;
        }
        const signature = checker.getResolvedSignature(expr);
        if (signature === undefined)
            return;
        let signatureParamPos = 0;
        for (const originalArg of args) {
            const arg = (0, ts_js_1.skipParentheses)(originalArg);
            if (shouldShowLiteralParameterNameHintsOnly(preferences) && !isHintableLiteral(arg)) {
                signatureParamPos++;
                continue;
            }
            let spreadArgs = 0;
            if ((0, ts_js_1.isSpreadElement)(arg)) {
                const spreadType = checker.getTypeAtLocation(arg.expression);
                if (checker.isTupleType(spreadType)) {
                    const { elementFlags, fixedLength } = spreadType.target;
                    if (fixedLength === 0) {
                        continue;
                    }
                    const firstOptionalIndex = (0, ts_js_1.findIndex)(elementFlags, f => !(f & ts_js_1.ElementFlags.Required));
                    const requiredArgs = firstOptionalIndex < 0 ? fixedLength : firstOptionalIndex;
                    if (requiredArgs > 0) {
                        spreadArgs = firstOptionalIndex < 0 ? fixedLength : firstOptionalIndex;
                    }
                }
            }
            const identifierInfo = checker.getParameterIdentifierInfoAtPosition(signature, signatureParamPos);
            signatureParamPos = signatureParamPos + (spreadArgs || 1);
            if (identifierInfo) {
                const { parameter, parameterName, isRestParameter: isFirstVariadicArgument } = identifierInfo;
                const isParameterNameNotSameAsArgument = preferences.includeInlayParameterNameHintsWhenArgumentMatchesName || !identifierOrAccessExpressionPostfixMatchesParameterName(arg, parameterName);
                if (!isParameterNameNotSameAsArgument && !isFirstVariadicArgument) {
                    continue;
                }
                const name = (0, ts_js_1.unescapeLeadingUnderscores)(parameterName);
                if (leadingCommentsContainsParameterName(arg, name)) {
                    continue;
                }
                addParameterHints(name, parameter, originalArg.getStart(), isFirstVariadicArgument);
            }
        }
    }
    function identifierOrAccessExpressionPostfixMatchesParameterName(expr, parameterName) {
        if ((0, ts_js_1.isIdentifier)(expr)) {
            return expr.text === parameterName;
        }
        if ((0, ts_js_1.isPropertyAccessExpression)(expr)) {
            return expr.name.text === parameterName;
        }
        return false;
    }
    function leadingCommentsContainsParameterName(node, name) {
        if (!(0, ts_js_1.isIdentifierText)(name, (0, ts_js_1.getEmitScriptTarget)(compilerOptions), (0, ts_js_1.getLanguageVariant)(file.scriptKind))) {
            return false;
        }
        const ranges = (0, ts_js_1.getLeadingCommentRanges)(sourceFileText, node.pos);
        if (!ranges?.length) {
            return false;
        }
        const regex = leadingParameterNameCommentRegexFactory(name);
        return (0, ts_js_1.some)(ranges, range => regex.test(sourceFileText.substring(range.pos, range.end)));
    }
    function isHintableLiteral(node) {
        switch (node.kind) {
            case ts_js_1.SyntaxKind.PrefixUnaryExpression: {
                const operand = node.operand;
                return (0, ts_js_1.isLiteralExpression)(operand) || (0, ts_js_1.isIdentifier)(operand) && (0, ts_js_1.isInfinityOrNaNString)(operand.escapedText);
            }
            case ts_js_1.SyntaxKind.TrueKeyword:
            case ts_js_1.SyntaxKind.FalseKeyword:
            case ts_js_1.SyntaxKind.NullKeyword:
            case ts_js_1.SyntaxKind.NoSubstitutionTemplateLiteral:
            case ts_js_1.SyntaxKind.TemplateExpression:
                return true;
            case ts_js_1.SyntaxKind.Identifier: {
                const name = node.escapedText;
                return isUndefined(name) || (0, ts_js_1.isInfinityOrNaNString)(name);
            }
        }
        return (0, ts_js_1.isLiteralExpression)(node);
    }
    function visitFunctionDeclarationLikeForReturnType(decl) {
        if ((0, ts_js_1.isArrowFunction)(decl)) {
            if (!(0, ts_js_1.findChildOfKind)(decl, ts_js_1.SyntaxKind.OpenParenToken, file)) {
                return;
            }
        }
        const effectiveTypeAnnotation = (0, ts_js_1.getEffectiveReturnTypeNode)(decl);
        if (effectiveTypeAnnotation || !decl.body) {
            return;
        }
        const signature = checker.getSignatureFromDeclaration(decl);
        if (!signature) {
            return;
        }
        const typePredicate = checker.getTypePredicateOfSignature(signature);
        if (typePredicate?.type) {
            const hintParts = typePredicateToInlayHintParts(typePredicate);
            if (hintParts) {
                addTypeHints(hintParts, getTypeAnnotationPosition(decl));
                return;
            }
        }
        const returnType = checker.getReturnTypeOfSignature(signature);
        if (isModuleReferenceType(returnType)) {
            return;
        }
        const hintParts = typeToInlayHintParts(returnType);
        if (hintParts) {
            addTypeHints(hintParts, getTypeAnnotationPosition(decl));
        }
    }
    function getTypeAnnotationPosition(decl) {
        const closeParenToken = (0, ts_js_1.findChildOfKind)(decl, ts_js_1.SyntaxKind.CloseParenToken, file);
        if (closeParenToken) {
            return closeParenToken.end;
        }
        return decl.parameters.end;
    }
    function visitFunctionLikeForParameterType(node) {
        const signature = checker.getSignatureFromDeclaration(node);
        if (!signature) {
            return;
        }
        let pos = 0;
        for (const param of node.parameters) {
            if (isHintableDeclaration(param)) {
                addParameterTypeHint(param, (0, ts_js_1.parameterIsThisKeyword)(param) ? signature.thisParameter : signature.parameters[pos]);
            }
            if ((0, ts_js_1.parameterIsThisKeyword)(param)) {
                continue;
            }
            pos++;
        }
    }
    function addParameterTypeHint(node, symbol) {
        const effectiveTypeAnnotation = (0, ts_js_1.getEffectiveTypeAnnotationNode)(node);
        if (effectiveTypeAnnotation || symbol === undefined)
            return;
        const typeHints = getParameterDeclarationTypeHints(symbol);
        if (typeHints === undefined)
            return;
        addTypeHints(typeHints, node.questionToken ? node.questionToken.end : node.name.end);
    }
    function getParameterDeclarationTypeHints(symbol) {
        const valueDeclaration = symbol.valueDeclaration;
        if (!valueDeclaration || !(0, ts_js_1.isParameter)(valueDeclaration)) {
            return undefined;
        }
        const signatureParamType = checker.getTypeOfSymbolAtLocation(symbol, valueDeclaration);
        if (isModuleReferenceType(signatureParamType)) {
            return undefined;
        }
        return typeToInlayHintParts(signatureParamType);
    }
    function printTypeInSingleLine(type) {
        const flags = ts_js_1.NodeBuilderFlags.IgnoreErrors | ts_js_1.NodeBuilderFlags.AllowUniqueESSymbolType | ts_js_1.NodeBuilderFlags.UseAliasDefinedOutsideCurrentScope;
        const printer = (0, ts_js_1.createPrinterWithRemoveComments)();
        return (0, ts_js_1.usingSingleLineStringWriter)(writer => {
            const typeNode = checker.typeToTypeNode(type, /*enclosingDeclaration*/ undefined, flags);
            ts_js_1.Debug.assertIsDefined(typeNode, "should always get typenode");
            printer.writeNode(ts_js_1.EmitHint.Unspecified, typeNode, /*sourceFile*/ file, writer);
        });
    }
    function printTypePredicateInSingleLine(typePredicate) {
        const flags = ts_js_1.NodeBuilderFlags.IgnoreErrors | ts_js_1.NodeBuilderFlags.AllowUniqueESSymbolType | ts_js_1.NodeBuilderFlags.UseAliasDefinedOutsideCurrentScope;
        const printer = (0, ts_js_1.createPrinterWithRemoveComments)();
        return (0, ts_js_1.usingSingleLineStringWriter)(writer => {
            const typePredicateNode = checker.typePredicateToTypePredicateNode(typePredicate, /*enclosingDeclaration*/ undefined, flags);
            ts_js_1.Debug.assertIsDefined(typePredicateNode, "should always get typePredicateNode");
            printer.writeNode(ts_js_1.EmitHint.Unspecified, typePredicateNode, /*sourceFile*/ file, writer);
        });
    }
    function typeToInlayHintParts(type) {
        if (!shouldUseInteractiveInlayHints(preferences)) {
            return printTypeInSingleLine(type);
        }
        const flags = ts_js_1.NodeBuilderFlags.IgnoreErrors | ts_js_1.NodeBuilderFlags.AllowUniqueESSymbolType | ts_js_1.NodeBuilderFlags.UseAliasDefinedOutsideCurrentScope;
        const typeNode = checker.typeToTypeNode(type, /*enclosingDeclaration*/ undefined, flags);
        ts_js_1.Debug.assertIsDefined(typeNode, "should always get typeNode");
        return getInlayHintDisplayParts(typeNode);
    }
    function typePredicateToInlayHintParts(typePredicate) {
        if (!shouldUseInteractiveInlayHints(preferences)) {
            return printTypePredicateInSingleLine(typePredicate);
        }
        const flags = ts_js_1.NodeBuilderFlags.IgnoreErrors | ts_js_1.NodeBuilderFlags.AllowUniqueESSymbolType | ts_js_1.NodeBuilderFlags.UseAliasDefinedOutsideCurrentScope;
        const typeNode = checker.typePredicateToTypePredicateNode(typePredicate, /*enclosingDeclaration*/ undefined, flags);
        ts_js_1.Debug.assertIsDefined(typeNode, "should always get typenode");
        return getInlayHintDisplayParts(typeNode);
    }
    function getInlayHintDisplayParts(node) {
        const parts = [];
        visitForDisplayParts(node);
        return parts;
        function visitForDisplayParts(node) {
            if (!node) {
                return;
            }
            const tokenString = (0, ts_js_1.tokenToString)(node.kind);
            if (tokenString) {
                parts.push({ text: tokenString });
                return;
            }
            if ((0, ts_js_1.isLiteralExpression)(node)) {
                parts.push({ text: getLiteralText(node) });
                return;
            }
            switch (node.kind) {
                case ts_js_1.SyntaxKind.Identifier:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isIdentifier);
                    const identifierText = (0, ts_js_1.idText)(node);
                    const name = node.symbol && node.symbol.declarations && node.symbol.declarations.length && (0, ts_js_1.getNameOfDeclaration)(node.symbol.declarations[0]);
                    if (name) {
                        parts.push(getNodeDisplayPart(identifierText, name));
                    }
                    else {
                        parts.push({ text: identifierText });
                    }
                    break;
                case ts_js_1.SyntaxKind.QualifiedName:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isQualifiedName);
                    visitForDisplayParts(node.left);
                    parts.push({ text: "." });
                    visitForDisplayParts(node.right);
                    break;
                case ts_js_1.SyntaxKind.TypePredicate:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTypePredicateNode);
                    if (node.assertsModifier) {
                        parts.push({ text: "asserts " });
                    }
                    visitForDisplayParts(node.parameterName);
                    if (node.type) {
                        parts.push({ text: " is " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.TypeReference:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTypeReferenceNode);
                    visitForDisplayParts(node.typeName);
                    if (node.typeArguments) {
                        parts.push({ text: "<" });
                        visitDisplayPartList(node.typeArguments, ", ");
                        parts.push({ text: ">" });
                    }
                    break;
                case ts_js_1.SyntaxKind.TypeParameter:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTypeParameterDeclaration);
                    if (node.modifiers) {
                        visitDisplayPartList(node.modifiers, " ");
                        parts.push({ text: " " });
                    }
                    visitForDisplayParts(node.name);
                    if (node.constraint) {
                        parts.push({ text: " extends " });
                        visitForDisplayParts(node.constraint);
                    }
                    if (node.default) {
                        parts.push({ text: " = " });
                        visitForDisplayParts(node.default);
                    }
                    break;
                case ts_js_1.SyntaxKind.Parameter:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isParameter);
                    if (node.modifiers) {
                        visitDisplayPartList(node.modifiers, " ");
                        parts.push({ text: " " });
                    }
                    if (node.dotDotDotToken) {
                        parts.push({ text: "..." });
                    }
                    visitForDisplayParts(node.name);
                    if (node.questionToken) {
                        parts.push({ text: "?" });
                    }
                    if (node.type) {
                        parts.push({ text: ": " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.ConstructorType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isConstructorTypeNode);
                    parts.push({ text: "new " });
                    visitParametersAndTypeParameters(node);
                    parts.push({ text: " => " });
                    visitForDisplayParts(node.type);
                    break;
                case ts_js_1.SyntaxKind.TypeQuery:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTypeQueryNode);
                    parts.push({ text: "typeof " });
                    visitForDisplayParts(node.exprName);
                    if (node.typeArguments) {
                        parts.push({ text: "<" });
                        visitDisplayPartList(node.typeArguments, ", ");
                        parts.push({ text: ">" });
                    }
                    break;
                case ts_js_1.SyntaxKind.TypeLiteral:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTypeLiteralNode);
                    parts.push({ text: "{" });
                    if (node.members.length) {
                        parts.push({ text: " " });
                        visitDisplayPartList(node.members, "; ");
                        parts.push({ text: " " });
                    }
                    parts.push({ text: "}" });
                    break;
                case ts_js_1.SyntaxKind.ArrayType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isArrayTypeNode);
                    visitForDisplayParts(node.elementType);
                    parts.push({ text: "[]" });
                    break;
                case ts_js_1.SyntaxKind.TupleType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTupleTypeNode);
                    parts.push({ text: "[" });
                    visitDisplayPartList(node.elements, ", ");
                    parts.push({ text: "]" });
                    break;
                case ts_js_1.SyntaxKind.NamedTupleMember:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isNamedTupleMember);
                    if (node.dotDotDotToken) {
                        parts.push({ text: "..." });
                    }
                    visitForDisplayParts(node.name);
                    if (node.questionToken) {
                        parts.push({ text: "?" });
                    }
                    parts.push({ text: ": " });
                    visitForDisplayParts(node.type);
                    break;
                case ts_js_1.SyntaxKind.OptionalType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isOptionalTypeNode);
                    visitForDisplayParts(node.type);
                    parts.push({ text: "?" });
                    break;
                case ts_js_1.SyntaxKind.RestType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isRestTypeNode);
                    parts.push({ text: "..." });
                    visitForDisplayParts(node.type);
                    break;
                case ts_js_1.SyntaxKind.UnionType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isUnionTypeNode);
                    visitDisplayPartList(node.types, " | ");
                    break;
                case ts_js_1.SyntaxKind.IntersectionType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isIntersectionTypeNode);
                    visitDisplayPartList(node.types, " & ");
                    break;
                case ts_js_1.SyntaxKind.ConditionalType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isConditionalTypeNode);
                    visitForDisplayParts(node.checkType);
                    parts.push({ text: " extends " });
                    visitForDisplayParts(node.extendsType);
                    parts.push({ text: " ? " });
                    visitForDisplayParts(node.trueType);
                    parts.push({ text: " : " });
                    visitForDisplayParts(node.falseType);
                    break;
                case ts_js_1.SyntaxKind.InferType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isInferTypeNode);
                    parts.push({ text: "infer " });
                    visitForDisplayParts(node.typeParameter);
                    break;
                case ts_js_1.SyntaxKind.ParenthesizedType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isParenthesizedTypeNode);
                    parts.push({ text: "(" });
                    visitForDisplayParts(node.type);
                    parts.push({ text: ")" });
                    break;
                case ts_js_1.SyntaxKind.TypeOperator:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTypeOperatorNode);
                    parts.push({ text: `${(0, ts_js_1.tokenToString)(node.operator)} ` });
                    visitForDisplayParts(node.type);
                    break;
                case ts_js_1.SyntaxKind.IndexedAccessType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isIndexedAccessTypeNode);
                    visitForDisplayParts(node.objectType);
                    parts.push({ text: "[" });
                    visitForDisplayParts(node.indexType);
                    parts.push({ text: "]" });
                    break;
                case ts_js_1.SyntaxKind.MappedType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isMappedTypeNode);
                    parts.push({ text: "{ " });
                    if (node.readonlyToken) {
                        if (node.readonlyToken.kind === ts_js_1.SyntaxKind.PlusToken) {
                            parts.push({ text: "+" });
                        }
                        else if (node.readonlyToken.kind === ts_js_1.SyntaxKind.MinusToken) {
                            parts.push({ text: "-" });
                        }
                        parts.push({ text: "readonly " });
                    }
                    parts.push({ text: "[" });
                    visitForDisplayParts(node.typeParameter);
                    if (node.nameType) {
                        parts.push({ text: " as " });
                        visitForDisplayParts(node.nameType);
                    }
                    parts.push({ text: "]" });
                    if (node.questionToken) {
                        if (node.questionToken.kind === ts_js_1.SyntaxKind.PlusToken) {
                            parts.push({ text: "+" });
                        }
                        else if (node.questionToken.kind === ts_js_1.SyntaxKind.MinusToken) {
                            parts.push({ text: "-" });
                        }
                        parts.push({ text: "?" });
                    }
                    parts.push({ text: ": " });
                    if (node.type) {
                        visitForDisplayParts(node.type);
                    }
                    parts.push({ text: "; }" });
                    break;
                case ts_js_1.SyntaxKind.LiteralType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isLiteralTypeNode);
                    visitForDisplayParts(node.literal);
                    break;
                case ts_js_1.SyntaxKind.FunctionType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isFunctionTypeNode);
                    visitParametersAndTypeParameters(node);
                    parts.push({ text: " => " });
                    visitForDisplayParts(node.type);
                    break;
                case ts_js_1.SyntaxKind.ImportType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isImportTypeNode);
                    if (node.isTypeOf) {
                        parts.push({ text: "typeof " });
                    }
                    parts.push({ text: "import(" });
                    visitForDisplayParts(node.argument);
                    if (node.assertions) {
                        parts.push({ text: ", { assert: " });
                        visitDisplayPartList(node.assertions.assertClause.elements, ", ");
                        parts.push({ text: " }" });
                    }
                    parts.push({ text: ")" });
                    if (node.qualifier) {
                        parts.push({ text: "." });
                        visitForDisplayParts(node.qualifier);
                    }
                    if (node.typeArguments) {
                        parts.push({ text: "<" });
                        visitDisplayPartList(node.typeArguments, ", ");
                        parts.push({ text: ">" });
                    }
                    break;
                case ts_js_1.SyntaxKind.PropertySignature:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isPropertySignature);
                    if (node.modifiers?.length) {
                        visitDisplayPartList(node.modifiers, " ");
                        parts.push({ text: " " });
                    }
                    visitForDisplayParts(node.name);
                    if (node.questionToken) {
                        parts.push({ text: "?" });
                    }
                    if (node.type) {
                        parts.push({ text: ": " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.IndexSignature:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isIndexSignatureDeclaration);
                    parts.push({ text: "[" });
                    visitDisplayPartList(node.parameters, ", ");
                    parts.push({ text: "]" });
                    if (node.type) {
                        parts.push({ text: ": " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.MethodSignature:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isMethodSignature);
                    if (node.modifiers?.length) {
                        visitDisplayPartList(node.modifiers, " ");
                        parts.push({ text: " " });
                    }
                    visitForDisplayParts(node.name);
                    if (node.questionToken) {
                        parts.push({ text: "?" });
                    }
                    visitParametersAndTypeParameters(node);
                    if (node.type) {
                        parts.push({ text: ": " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.CallSignature:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isCallSignatureDeclaration);
                    visitParametersAndTypeParameters(node);
                    if (node.type) {
                        parts.push({ text: ": " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.ConstructSignature:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isConstructSignatureDeclaration);
                    parts.push({ text: "new " });
                    visitParametersAndTypeParameters(node);
                    if (node.type) {
                        parts.push({ text: ": " });
                        visitForDisplayParts(node.type);
                    }
                    break;
                case ts_js_1.SyntaxKind.ArrayBindingPattern:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isArrayBindingPattern);
                    parts.push({ text: "[" });
                    visitDisplayPartList(node.elements, ", ");
                    parts.push({ text: "]" });
                    break;
                case ts_js_1.SyntaxKind.ObjectBindingPattern:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isObjectBindingPattern);
                    parts.push({ text: "{" });
                    if (node.elements.length) {
                        parts.push({ text: " " });
                        visitDisplayPartList(node.elements, ", ");
                        parts.push({ text: " " });
                    }
                    parts.push({ text: "}" });
                    break;
                case ts_js_1.SyntaxKind.BindingElement:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isBindingElement);
                    visitForDisplayParts(node.name);
                    break;
                case ts_js_1.SyntaxKind.PrefixUnaryExpression:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isPrefixUnaryExpression);
                    parts.push({ text: (0, ts_js_1.tokenToString)(node.operator) });
                    visitForDisplayParts(node.operand);
                    break;
                case ts_js_1.SyntaxKind.TemplateLiteralType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTemplateLiteralTypeNode);
                    visitForDisplayParts(node.head);
                    node.templateSpans.forEach(visitForDisplayParts);
                    break;
                case ts_js_1.SyntaxKind.TemplateHead:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTemplateHead);
                    parts.push({ text: getLiteralText(node) });
                    break;
                case ts_js_1.SyntaxKind.TemplateLiteralTypeSpan:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTemplateLiteralTypeSpan);
                    visitForDisplayParts(node.type);
                    visitForDisplayParts(node.literal);
                    break;
                case ts_js_1.SyntaxKind.TemplateMiddle:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTemplateMiddle);
                    parts.push({ text: getLiteralText(node) });
                    break;
                case ts_js_1.SyntaxKind.TemplateTail:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isTemplateTail);
                    parts.push({ text: getLiteralText(node) });
                    break;
                case ts_js_1.SyntaxKind.ThisType:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isThisTypeNode);
                    parts.push({ text: "this" });
                    break;
                case ts_js_1.SyntaxKind.ComputedPropertyName:
                    ts_js_1.Debug.assertNode(node, ts_js_1.isComputedPropertyName);
                    parts.push({ text: "[" });
                    visitForDisplayParts(node.expression);
                    parts.push({ text: "]" });
                    break;
                default:
                    ts_js_1.Debug.failBadSyntaxKind(node);
            }
        }
        /**
         * Visits the type parameters and parameters, returning something like:
         *   <T1, T2>(p1: t1, p2: t2)
         * which can be used for signature declaration nodes.
         * @param signatureDeclaration Node to visit.
         */
        function visitParametersAndTypeParameters(signatureDeclaration) {
            if (signatureDeclaration.typeParameters) {
                parts.push({ text: "<" });
                visitDisplayPartList(signatureDeclaration.typeParameters, ", ");
                parts.push({ text: ">" });
            }
            parts.push({ text: "(" });
            visitDisplayPartList(signatureDeclaration.parameters, ", ");
            parts.push({ text: ")" });
        }
        function visitDisplayPartList(nodes, separator) {
            nodes.forEach((node, index) => {
                if (index > 0) {
                    parts.push({ text: separator });
                }
                visitForDisplayParts(node);
            });
        }
        function getLiteralText(node) {
            switch (node.kind) {
                case ts_js_1.SyntaxKind.StringLiteral:
                    return quotePreference === ts_js_1.QuotePreference.Single ? `'${(0, ts_js_1.escapeString)(node.text, ts_js_1.CharacterCodes.singleQuote)}'` : `"${(0, ts_js_1.escapeString)(node.text, ts_js_1.CharacterCodes.doubleQuote)}"`;
                case ts_js_1.SyntaxKind.TemplateHead:
                case ts_js_1.SyntaxKind.TemplateMiddle:
                case ts_js_1.SyntaxKind.TemplateTail: {
                    const rawText = node.rawText ?? (0, ts_js_1.escapeTemplateSubstitution)((0, ts_js_1.escapeString)(node.text, ts_js_1.CharacterCodes.backtick));
                    switch (node.kind) {
                        case ts_js_1.SyntaxKind.TemplateHead:
                            return "`" + rawText + "${";
                        case ts_js_1.SyntaxKind.TemplateMiddle:
                            return "}" + rawText + "${";
                        case ts_js_1.SyntaxKind.TemplateTail:
                            return "}" + rawText + "`";
                    }
                }
            }
            return node.text;
        }
    }
    function isUndefined(name) {
        return name === "undefined";
    }
    function isHintableDeclaration(node) {
        if (((0, ts_js_1.isPartOfParameterDeclaration)(node) || (0, ts_js_1.isVariableDeclaration)(node) && (0, ts_js_1.isVarConst)(node)) && node.initializer) {
            const initializer = (0, ts_js_1.skipParentheses)(node.initializer);
            return !(isHintableLiteral(initializer) || (0, ts_js_1.isNewExpression)(initializer) || (0, ts_js_1.isObjectLiteralExpression)(initializer) || (0, ts_js_1.isAssertionExpression)(initializer));
        }
        return true;
    }
    function getNodeDisplayPart(text, node) {
        const sourceFile = node.getSourceFile();
        return {
            text,
            span: (0, ts_js_1.createTextSpanFromNode)(node, sourceFile),
            file: sourceFile.fileName,
        };
    }
}
