"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const ts_refactor_js_1 = require("../_namespaces/ts.refactor.js");
const fixId = "fixMissingTypeAnnotationOnExports";
const addAnnotationFix = "add-annotation";
const addInlineTypeAssertion = "add-type-assertion";
const extractExpression = "extract-expression";
const errorCodes = [
    ts_js_1.Diagnostics.Function_must_have_an_explicit_return_type_annotation_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Method_must_have_an_explicit_return_type_annotation_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.At_least_one_accessor_must_have_an_explicit_type_annotation_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Variable_must_have_an_explicit_type_annotation_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Parameter_must_have_an_explicit_type_annotation_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Property_must_have_an_explicit_type_annotation_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Expression_type_can_t_be_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Binding_elements_can_t_be_exported_directly_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Computed_property_names_on_class_or_object_literals_cannot_be_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Computed_properties_must_be_number_or_string_literals_variables_or_dotted_expressions_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Enum_member_initializers_must_be_computable_without_references_to_external_symbols_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Extends_clause_can_t_contain_an_expression_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Objects_that_contain_shorthand_properties_can_t_be_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Objects_that_contain_spread_assignments_can_t_be_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Arrays_with_spread_elements_can_t_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Default_exports_can_t_be_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Only_const_arrays_can_be_inferred_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Assigning_properties_to_functions_without_declaring_them_is_not_supported_with_isolatedDeclarations_Add_an_explicit_declaration_for_the_properties_assigned_to_this_function.code,
    ts_js_1.Diagnostics.Declaration_emit_for_this_parameter_requires_implicitly_adding_undefined_to_its_type_This_is_not_supported_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Type_containing_private_name_0_can_t_be_used_with_isolatedDeclarations.code,
    ts_js_1.Diagnostics.Add_satisfies_and_a_type_assertion_to_this_expression_satisfies_T_as_T_to_make_the_type_explicit.code,
];
const canHaveTypeAnnotation = new Set([
    ts_js_1.SyntaxKind.GetAccessor,
    ts_js_1.SyntaxKind.MethodDeclaration,
    ts_js_1.SyntaxKind.PropertyDeclaration,
    ts_js_1.SyntaxKind.FunctionDeclaration,
    ts_js_1.SyntaxKind.FunctionExpression,
    ts_js_1.SyntaxKind.ArrowFunction,
    ts_js_1.SyntaxKind.VariableDeclaration,
    ts_js_1.SyntaxKind.Parameter,
    ts_js_1.SyntaxKind.ExportAssignment,
    ts_js_1.SyntaxKind.ClassDeclaration,
    ts_js_1.SyntaxKind.ObjectBindingPattern,
    ts_js_1.SyntaxKind.ArrayBindingPattern,
]);
const declarationEmitNodeBuilderFlags = ts_js_1.NodeBuilderFlags.MultilineObjectLiterals
    | ts_js_1.NodeBuilderFlags.WriteClassExpressionAsTypeLiteral
    | ts_js_1.NodeBuilderFlags.UseTypeOfFunction
    | ts_js_1.NodeBuilderFlags.UseStructuralFallback
    | ts_js_1.NodeBuilderFlags.AllowEmptyTuple
    | ts_js_1.NodeBuilderFlags.GenerateNamesForShadowedTypeParams
    | ts_js_1.NodeBuilderFlags.NoTruncation;
const declarationEmitInternalNodeBuilderFlags = ts_js_1.InternalNodeBuilderFlags.WriteComputedProps;
var TypePrintMode;
(function (TypePrintMode) {
    // Prints its fully spelled out type
    TypePrintMode[TypePrintMode["Full"] = 0] = "Full";
    // Prints a relative type i.e. typeof X
    TypePrintMode[TypePrintMode["Relative"] = 1] = "Relative";
    // Prints a widened type in case the expression is known to
    // e.g. export const a = Math.random() ? "0" : "1"; the type will be `string` in d.ts files
    TypePrintMode[TypePrintMode["Widened"] = 2] = "Widened";
})(TypePrintMode || (TypePrintMode = {}));
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    fixIds: [fixId],
    getCodeActions(context) {
        const fixes = [];
        addCodeAction(addAnnotationFix, fixes, context, TypePrintMode.Full, f => f.addTypeAnnotation(context.span));
        addCodeAction(addAnnotationFix, fixes, context, TypePrintMode.Relative, f => f.addTypeAnnotation(context.span));
        addCodeAction(addAnnotationFix, fixes, context, TypePrintMode.Widened, f => f.addTypeAnnotation(context.span));
        addCodeAction(addInlineTypeAssertion, fixes, context, TypePrintMode.Full, f => f.addInlineAssertion(context.span));
        addCodeAction(addInlineTypeAssertion, fixes, context, TypePrintMode.Relative, f => f.addInlineAssertion(context.span));
        addCodeAction(addInlineTypeAssertion, fixes, context, TypePrintMode.Widened, f => f.addInlineAssertion(context.span));
        addCodeAction(extractExpression, fixes, context, TypePrintMode.Full, f => f.extractAsVariable(context.span));
        return fixes;
    },
    getAllCodeActions: context => {
        const changes = withContext(context, TypePrintMode.Full, f => {
            (0, ts_codefix_js_1.eachDiagnostic)(context, errorCodes, diag => {
                f.addTypeAnnotation(diag);
            });
        });
        return (0, ts_codefix_js_1.createCombinedCodeActions)(changes.textChanges);
    },
});
function addCodeAction(fixName, fixes, context, typePrintMode, cb) {
    const changes = withContext(context, typePrintMode, cb);
    if (changes.result && changes.textChanges.length) {
        fixes.push((0, ts_codefix_js_1.createCodeFixAction)(fixName, changes.textChanges, changes.result, fixId, ts_js_1.Diagnostics.Add_all_missing_type_annotations));
    }
}
function withContext(context, typePrintMode, cb) {
    const emptyInferenceResult = { typeNode: undefined, mutatedTarget: false };
    const changeTracker = ts_js_1.textChanges.ChangeTracker.fromContext(context);
    const sourceFile = context.sourceFile;
    const program = context.program;
    const typeChecker = program.getTypeChecker();
    const scriptTarget = (0, ts_js_1.getEmitScriptTarget)(program.getCompilerOptions());
    const importAdder = (0, ts_codefix_js_1.createImportAdder)(context.sourceFile, context.program, context.preferences, context.host);
    const fixedNodes = new Set();
    const expandoPropertiesAdded = new Set();
    const typePrinter = (0, ts_js_1.createPrinter)({
        preserveSourceNewlines: false,
    });
    const result = cb({ addTypeAnnotation, addInlineAssertion, extractAsVariable });
    importAdder.writeFixes(changeTracker);
    return {
        result,
        textChanges: changeTracker.getChanges(),
    };
    function addTypeAnnotation(span) {
        context.cancellationToken.throwIfCancellationRequested();
        const nodeWithDiag = (0, ts_js_1.getTokenAtPosition)(sourceFile, span.start);
        const expandoFunction = findExpandoFunction(nodeWithDiag);
        if (expandoFunction) {
            if ((0, ts_js_1.isFunctionDeclaration)(expandoFunction)) {
                return createNamespaceForExpandoProperties(expandoFunction);
            }
            return fixIsolatedDeclarationError(expandoFunction);
        }
        const nodeMissingType = findAncestorWithMissingType(nodeWithDiag);
        if (nodeMissingType) {
            return fixIsolatedDeclarationError(nodeMissingType);
        }
        return undefined;
    }
    function createNamespaceForExpandoProperties(expandoFunc) {
        if (expandoPropertiesAdded?.has(expandoFunc))
            return undefined;
        expandoPropertiesAdded?.add(expandoFunc);
        const type = typeChecker.getTypeAtLocation(expandoFunc);
        const elements = typeChecker.getPropertiesOfType(type);
        if (!expandoFunc.name || elements.length === 0)
            return undefined;
        const newProperties = [];
        for (const symbol of elements) {
            // non-valid names will not end up in declaration emit
            if (!(0, ts_js_1.isIdentifierText)(symbol.name, (0, ts_js_1.getEmitScriptTarget)(program.getCompilerOptions())))
                continue;
            // already has an existing declaration
            if (symbol.valueDeclaration && (0, ts_js_1.isVariableDeclaration)(symbol.valueDeclaration))
                continue;
            newProperties.push(ts_js_1.factory.createVariableStatement([ts_js_1.factory.createModifier(ts_js_1.SyntaxKind.ExportKeyword)], ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(symbol.name, 
                /*exclamationToken*/ undefined, typeToTypeNode(typeChecker.getTypeOfSymbol(symbol), expandoFunc), 
                /*initializer*/ undefined)])));
        }
        if (newProperties.length === 0)
            return undefined;
        const modifiers = [];
        if (expandoFunc.modifiers?.some(modifier => modifier.kind === ts_js_1.SyntaxKind.ExportKeyword)) {
            modifiers.push(ts_js_1.factory.createModifier(ts_js_1.SyntaxKind.ExportKeyword));
        }
        modifiers.push(ts_js_1.factory.createModifier(ts_js_1.SyntaxKind.DeclareKeyword));
        const namespace = ts_js_1.factory.createModuleDeclaration(modifiers, expandoFunc.name, ts_js_1.factory.createModuleBlock(newProperties), 
        /*flags*/ ts_js_1.NodeFlags.Namespace | ts_js_1.NodeFlags.ExportContext | ts_js_1.NodeFlags.Ambient | ts_js_1.NodeFlags.ContextFlags);
        changeTracker.insertNodeAfter(sourceFile, expandoFunc, namespace);
        return [ts_js_1.Diagnostics.Annotate_types_of_properties_expando_function_in_a_namespace];
    }
    function needsParenthesizedExpressionForAssertion(node) {
        return !(0, ts_js_1.isEntityNameExpression)(node) && !(0, ts_js_1.isCallExpression)(node) && !(0, ts_js_1.isObjectLiteralExpression)(node) && !(0, ts_js_1.isArrayLiteralExpression)(node);
    }
    function createAsExpression(node, type) {
        if (needsParenthesizedExpressionForAssertion(node)) {
            node = ts_js_1.factory.createParenthesizedExpression(node);
        }
        return ts_js_1.factory.createAsExpression(node, type);
    }
    function createSatisfiesAsExpression(node, type) {
        if (needsParenthesizedExpressionForAssertion(node)) {
            node = ts_js_1.factory.createParenthesizedExpression(node);
        }
        return ts_js_1.factory.createAsExpression(ts_js_1.factory.createSatisfiesExpression(node, (0, ts_js_1.getSynthesizedDeepClone)(type)), type);
    }
    function addInlineAssertion(span) {
        context.cancellationToken.throwIfCancellationRequested();
        const nodeWithDiag = (0, ts_js_1.getTokenAtPosition)(sourceFile, span.start);
        const expandoFunction = findExpandoFunction(nodeWithDiag);
        // No inline assertions for expando members
        if (expandoFunction)
            return;
        const targetNode = findBestFittingNode(nodeWithDiag, span);
        if (!targetNode || (0, ts_js_1.isValueSignatureDeclaration)(targetNode) || (0, ts_js_1.isValueSignatureDeclaration)(targetNode.parent))
            return;
        const isExpressionTarget = (0, ts_js_1.isExpression)(targetNode);
        const isShorthandPropertyAssignmentTarget = (0, ts_js_1.isShorthandPropertyAssignment)(targetNode);
        if (!isShorthandPropertyAssignmentTarget && (0, ts_js_1.isDeclaration)(targetNode)) {
            return undefined;
        }
        // No inline assertions on binding patterns
        if ((0, ts_js_1.findAncestor)(targetNode, ts_js_1.isBindingPattern)) {
            return undefined;
        }
        // No inline assertions on enum members
        if ((0, ts_js_1.findAncestor)(targetNode, ts_js_1.isEnumMember)) {
            return undefined;
        }
        // No support for typeof in extends clauses
        if (isExpressionTarget && ((0, ts_js_1.findAncestor)(targetNode, ts_js_1.isHeritageClause) || (0, ts_js_1.findAncestor)(targetNode, ts_js_1.isTypeNode))) {
            return undefined;
        }
        // Can't inline type spread elements. Whatever you do isolated declarations will not infer from them
        if ((0, ts_js_1.isSpreadElement)(targetNode)) {
            return undefined;
        }
        const variableDeclaration = (0, ts_js_1.findAncestor)(targetNode, ts_js_1.isVariableDeclaration);
        const type = variableDeclaration && typeChecker.getTypeAtLocation(variableDeclaration);
        // We can't use typeof un an unique symbol. Would result in either
        // const s = Symbol("") as unique symbol
        // const s = Symbol("") as typeof s
        // both of which are not correct
        if (type && type.flags & ts_js_1.TypeFlags.UniqueESSymbol) {
            return undefined;
        }
        if (!(isExpressionTarget || isShorthandPropertyAssignmentTarget))
            return undefined;
        const { typeNode, mutatedTarget } = inferType(targetNode, type);
        if (!typeNode || mutatedTarget)
            return undefined;
        if (isShorthandPropertyAssignmentTarget) {
            changeTracker.insertNodeAt(sourceFile, targetNode.end, createAsExpression((0, ts_js_1.getSynthesizedDeepClone)(targetNode.name), typeNode), {
                prefix: ": ",
            });
        }
        else if (isExpressionTarget) {
            changeTracker.replaceNode(sourceFile, targetNode, createSatisfiesAsExpression((0, ts_js_1.getSynthesizedDeepClone)(targetNode), typeNode));
        }
        else {
            ts_js_1.Debug.assertNever(targetNode);
        }
        return [ts_js_1.Diagnostics.Add_satisfies_and_an_inline_type_assertion_with_0, typeToStringForDiag(typeNode)];
    }
    function extractAsVariable(span) {
        context.cancellationToken.throwIfCancellationRequested();
        const nodeWithDiag = (0, ts_js_1.getTokenAtPosition)(sourceFile, span.start);
        const targetNode = findBestFittingNode(nodeWithDiag, span);
        if (!targetNode || (0, ts_js_1.isValueSignatureDeclaration)(targetNode) || (0, ts_js_1.isValueSignatureDeclaration)(targetNode.parent))
            return;
        const isExpressionTarget = (0, ts_js_1.isExpression)(targetNode);
        // Only extract expressions
        if (!isExpressionTarget)
            return;
        // Before any extracting array literals must be const
        if ((0, ts_js_1.isArrayLiteralExpression)(targetNode)) {
            changeTracker.replaceNode(sourceFile, targetNode, createAsExpression(targetNode, ts_js_1.factory.createTypeReferenceNode("const")));
            return [ts_js_1.Diagnostics.Mark_array_literal_as_const];
        }
        const parentPropertyAssignment = (0, ts_js_1.findAncestor)(targetNode, ts_js_1.isPropertyAssignment);
        if (parentPropertyAssignment) {
            // identifiers or entity names can already just be typeof-ed
            if (parentPropertyAssignment === targetNode.parent && (0, ts_js_1.isEntityNameExpression)(targetNode))
                return;
            const tempName = ts_js_1.factory.createUniqueName((0, ts_refactor_js_1.getIdentifierForNode)(targetNode, sourceFile, typeChecker, sourceFile), ts_js_1.GeneratedIdentifierFlags.Optimistic);
            let replacementTarget = targetNode;
            let initializationNode = targetNode;
            if ((0, ts_js_1.isSpreadElement)(replacementTarget)) {
                replacementTarget = (0, ts_js_1.walkUpParenthesizedExpressions)(replacementTarget.parent);
                if (isConstAssertion(replacementTarget.parent)) {
                    initializationNode = replacementTarget = replacementTarget.parent;
                }
                else {
                    initializationNode = createAsExpression(replacementTarget, ts_js_1.factory.createTypeReferenceNode("const"));
                }
            }
            if ((0, ts_js_1.isEntityNameExpression)(replacementTarget))
                return undefined;
            const variableDefinition = ts_js_1.factory.createVariableStatement(
            /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([
                ts_js_1.factory.createVariableDeclaration(tempName, 
                /*exclamationToken*/ undefined, 
                /*type*/ undefined, initializationNode),
            ], ts_js_1.NodeFlags.Const));
            const statement = (0, ts_js_1.findAncestor)(targetNode, ts_js_1.isStatement);
            changeTracker.insertNodeBefore(sourceFile, statement, variableDefinition);
            changeTracker.replaceNode(sourceFile, replacementTarget, ts_js_1.factory.createAsExpression(ts_js_1.factory.cloneNode(tempName), ts_js_1.factory.createTypeQueryNode(ts_js_1.factory.cloneNode(tempName))));
            return [ts_js_1.Diagnostics.Extract_to_variable_and_replace_with_0_as_typeof_0, typeToStringForDiag(tempName)];
        }
    }
    function findExpandoFunction(node) {
        const expandoDeclaration = (0, ts_js_1.findAncestor)(node, n => (0, ts_js_1.isStatement)(n) ? "quit" : (0, ts_js_1.isExpandoPropertyDeclaration)(n));
        if (expandoDeclaration && (0, ts_js_1.isExpandoPropertyDeclaration)(expandoDeclaration)) {
            let assignmentTarget = expandoDeclaration;
            // Some late bound expando members use thw whole expression as the declaration.
            if ((0, ts_js_1.isBinaryExpression)(assignmentTarget)) {
                assignmentTarget = assignmentTarget.left;
                if (!(0, ts_js_1.isExpandoPropertyDeclaration)(assignmentTarget))
                    return undefined;
            }
            const targetType = typeChecker.getTypeAtLocation(assignmentTarget.expression);
            if (!targetType)
                return;
            const properties = typeChecker.getPropertiesOfType(targetType);
            if ((0, ts_js_1.some)(properties, p => p.valueDeclaration === expandoDeclaration || p.valueDeclaration === expandoDeclaration.parent)) {
                const fn = targetType.symbol.valueDeclaration;
                if (fn) {
                    if ((0, ts_js_1.isFunctionExpressionOrArrowFunction)(fn) && (0, ts_js_1.isVariableDeclaration)(fn.parent)) {
                        return fn.parent;
                    }
                    if ((0, ts_js_1.isFunctionDeclaration)(fn)) {
                        return fn;
                    }
                }
            }
        }
        return undefined;
    }
    function fixIsolatedDeclarationError(node) {
        // Different --isolatedDeclarion errors might result in annotating type on the same node
        // avoid creating a duplicated fix in those cases
        if (fixedNodes?.has(node))
            return undefined;
        fixedNodes?.add(node);
        switch (node.kind) {
            case ts_js_1.SyntaxKind.Parameter:
            case ts_js_1.SyntaxKind.PropertyDeclaration:
            case ts_js_1.SyntaxKind.VariableDeclaration:
                return addTypeToVariableLike(node);
            case ts_js_1.SyntaxKind.ArrowFunction:
            case ts_js_1.SyntaxKind.FunctionExpression:
            case ts_js_1.SyntaxKind.FunctionDeclaration:
            case ts_js_1.SyntaxKind.MethodDeclaration:
            case ts_js_1.SyntaxKind.GetAccessor:
                return addTypeToSignatureDeclaration(node, sourceFile);
            case ts_js_1.SyntaxKind.ExportAssignment:
                return transformExportAssignment(node);
            case ts_js_1.SyntaxKind.ClassDeclaration:
                return transformExtendsClauseWithExpression(node);
            case ts_js_1.SyntaxKind.ObjectBindingPattern:
            case ts_js_1.SyntaxKind.ArrayBindingPattern:
                return transformDestructuringPatterns(node);
            default:
                throw new Error(`Cannot find a fix for the given node ${node.kind}`);
        }
    }
    function addTypeToSignatureDeclaration(func, sourceFile) {
        if (func.type) {
            return;
        }
        const { typeNode } = inferType(func);
        if (typeNode) {
            changeTracker.tryInsertTypeAnnotation(sourceFile, func, typeNode);
            return [ts_js_1.Diagnostics.Add_return_type_0, typeToStringForDiag(typeNode)];
        }
    }
    function transformExportAssignment(defaultExport) {
        if (defaultExport.isExportEquals) {
            return;
        }
        const { typeNode } = inferType(defaultExport.expression);
        if (!typeNode)
            return undefined;
        const defaultIdentifier = ts_js_1.factory.createUniqueName("_default");
        changeTracker.replaceNodeWithNodes(sourceFile, defaultExport, [
            ts_js_1.factory.createVariableStatement(
            /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(defaultIdentifier, 
                /*exclamationToken*/ undefined, typeNode, defaultExport.expression)], ts_js_1.NodeFlags.Const)),
            ts_js_1.factory.updateExportAssignment(defaultExport, defaultExport?.modifiers, defaultIdentifier),
        ]);
        return [
            ts_js_1.Diagnostics.Extract_default_export_to_variable,
        ];
    }
    /**
     * Factor out expressions used extends clauses in classs definitions as a
     * variable and annotate type on the new variable.
     */
    function transformExtendsClauseWithExpression(classDecl) {
        const extendsClause = classDecl.heritageClauses?.find(p => p.token === ts_js_1.SyntaxKind.ExtendsKeyword);
        const heritageExpression = extendsClause?.types[0];
        if (!heritageExpression) {
            return undefined;
        }
        const { typeNode: heritageTypeNode } = inferType(heritageExpression.expression);
        if (!heritageTypeNode) {
            return undefined;
        }
        const baseClassName = ts_js_1.factory.createUniqueName(classDecl.name ? classDecl.name.text + "Base" : "Anonymous", ts_js_1.GeneratedIdentifierFlags.Optimistic);
        // e.g. const Point3DBase: typeof Point2D = mixin(Point2D);
        const heritageVariable = ts_js_1.factory.createVariableStatement(
        /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(baseClassName, 
            /*exclamationToken*/ undefined, heritageTypeNode, heritageExpression.expression)], ts_js_1.NodeFlags.Const));
        // const touchingToken = getTouchingToken(heritageExpression);
        changeTracker.insertNodeBefore(sourceFile, classDecl, heritageVariable);
        const trailingComments = (0, ts_js_1.getTrailingCommentRanges)(sourceFile.text, heritageExpression.end);
        const realEnd = trailingComments?.[trailingComments.length - 1]?.end ?? heritageExpression.end;
        changeTracker.replaceRange(sourceFile, {
            pos: heritageExpression.getFullStart(),
            end: realEnd,
        }, baseClassName, {
            prefix: " ",
        });
        return [ts_js_1.Diagnostics.Extract_base_class_to_variable];
    }
    function transformDestructuringPatterns(bindingPattern) {
        const enclosingVariableDeclaration = bindingPattern.parent;
        const enclosingVarStmt = bindingPattern.parent.parent.parent;
        if (!enclosingVariableDeclaration.initializer)
            return undefined;
        let baseExpr;
        const newNodes = [];
        if (!(0, ts_js_1.isIdentifier)(enclosingVariableDeclaration.initializer)) {
            // For complex expressions we want to create a temporary variable
            const tempHolderForReturn = ts_js_1.factory.createUniqueName("dest", ts_js_1.GeneratedIdentifierFlags.Optimistic);
            baseExpr = { expression: { kind: 3 /* ExpressionType.Identifier */, identifier: tempHolderForReturn } };
            newNodes.push(ts_js_1.factory.createVariableStatement(
            /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(tempHolderForReturn, 
                /*exclamationToken*/ undefined, 
                /*type*/ undefined, enclosingVariableDeclaration.initializer)], ts_js_1.NodeFlags.Const)));
        }
        else {
            // If we are destructuring an identifier, just use that. No need for temp var.
            baseExpr = { expression: { kind: 3 /* ExpressionType.Identifier */, identifier: enclosingVariableDeclaration.initializer } };
        }
        const bindingElements = [];
        if ((0, ts_js_1.isArrayBindingPattern)(bindingPattern)) {
            addArrayBindingPatterns(bindingPattern, bindingElements, baseExpr);
        }
        else {
            addObjectBindingPatterns(bindingPattern, bindingElements, baseExpr);
        }
        const expressionToVar = new Map();
        for (const bindingElement of bindingElements) {
            if (bindingElement.element.propertyName && (0, ts_js_1.isComputedPropertyName)(bindingElement.element.propertyName)) {
                const computedExpression = bindingElement.element.propertyName.expression;
                const identifierForComputedProperty = ts_js_1.factory.getGeneratedNameForNode(computedExpression);
                const variableDecl = ts_js_1.factory.createVariableDeclaration(identifierForComputedProperty, 
                /*exclamationToken*/ undefined, 
                /*type*/ undefined, computedExpression);
                const variableList = ts_js_1.factory.createVariableDeclarationList([variableDecl], ts_js_1.NodeFlags.Const);
                const variableStatement = ts_js_1.factory.createVariableStatement(/*modifiers*/ undefined, variableList);
                newNodes.push(variableStatement);
                expressionToVar.set(computedExpression, identifierForComputedProperty);
            }
            // Name is the RHS of : in case colon exists, otherwise it's just the name of the destructuring
            const name = bindingElement.element.name;
            // isBindingPattern
            if ((0, ts_js_1.isArrayBindingPattern)(name)) {
                addArrayBindingPatterns(name, bindingElements, bindingElement);
            }
            else if ((0, ts_js_1.isObjectBindingPattern)(name)) {
                addObjectBindingPatterns(name, bindingElements, bindingElement);
            }
            else {
                const { typeNode } = inferType(name);
                let variableInitializer = createChainedExpression(bindingElement, expressionToVar);
                if (bindingElement.element.initializer) {
                    const propertyName = bindingElement.element?.propertyName;
                    const tempName = ts_js_1.factory.createUniqueName(propertyName && (0, ts_js_1.isIdentifier)(propertyName) ? propertyName.text : "temp", ts_js_1.GeneratedIdentifierFlags.Optimistic);
                    newNodes.push(ts_js_1.factory.createVariableStatement(
                    /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(tempName, 
                        /*exclamationToken*/ undefined, 
                        /*type*/ undefined, variableInitializer)], ts_js_1.NodeFlags.Const)));
                    variableInitializer = ts_js_1.factory.createConditionalExpression(ts_js_1.factory.createBinaryExpression(tempName, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.EqualsEqualsEqualsToken), ts_js_1.factory.createIdentifier("undefined")), ts_js_1.factory.createToken(ts_js_1.SyntaxKind.QuestionToken), bindingElement.element.initializer, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.ColonToken), variableInitializer);
                }
                const exportModifier = (0, ts_js_1.hasSyntacticModifier)(enclosingVarStmt, ts_js_1.ModifierFlags.Export) ?
                    [ts_js_1.factory.createToken(ts_js_1.SyntaxKind.ExportKeyword)] :
                    undefined;
                newNodes.push(ts_js_1.factory.createVariableStatement(exportModifier, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(name, 
                    /*exclamationToken*/ undefined, typeNode, variableInitializer)], ts_js_1.NodeFlags.Const)));
            }
        }
        if (enclosingVarStmt.declarationList.declarations.length > 1) {
            newNodes.push(ts_js_1.factory.updateVariableStatement(enclosingVarStmt, enclosingVarStmt.modifiers, ts_js_1.factory.updateVariableDeclarationList(enclosingVarStmt.declarationList, enclosingVarStmt.declarationList.declarations.filter(node => node !== bindingPattern.parent))));
        }
        changeTracker.replaceNodeWithNodes(sourceFile, enclosingVarStmt, newNodes);
        return [
            ts_js_1.Diagnostics.Extract_binding_expressions_to_variable,
        ];
    }
    function addArrayBindingPatterns(bindingPattern, bindingElements, parent) {
        for (let i = 0; i < bindingPattern.elements.length; ++i) {
            const element = bindingPattern.elements[i];
            if ((0, ts_js_1.isOmittedExpression)(element)) {
                continue;
            }
            bindingElements.push({
                element,
                parent,
                expression: { kind: 2 /* ExpressionType.ArrayAccess */, arrayIndex: i },
            });
        }
    }
    function addObjectBindingPatterns(bindingPattern, bindingElements, parent) {
        for (const bindingElement of bindingPattern.elements) {
            let name;
            if (bindingElement.propertyName) {
                if ((0, ts_js_1.isComputedPropertyName)(bindingElement.propertyName)) {
                    bindingElements.push({
                        element: bindingElement,
                        parent,
                        expression: { kind: 1 /* ExpressionType.Computed */, computed: bindingElement.propertyName.expression },
                    });
                    continue;
                }
                else {
                    name = bindingElement.propertyName.text;
                }
            }
            else {
                name = bindingElement.name.text;
            }
            bindingElements.push({
                element: bindingElement,
                parent,
                expression: { kind: 0 /* ExpressionType.Text */, text: name },
            });
        }
    }
    function createChainedExpression(expression, expressionToVar) {
        const reverseTraverse = [expression];
        while (expression.parent) {
            expression = expression.parent;
            reverseTraverse.push(expression);
        }
        let chainedExpression = reverseTraverse[reverseTraverse.length - 1].expression.identifier;
        for (let i = reverseTraverse.length - 2; i >= 0; --i) {
            const nextSubExpr = reverseTraverse[i].expression;
            if (nextSubExpr.kind === 0 /* ExpressionType.Text */) {
                chainedExpression = ts_js_1.factory.createPropertyAccessChain(chainedExpression, 
                /*questionDotToken*/ undefined, ts_js_1.factory.createIdentifier(nextSubExpr.text));
            }
            else if (nextSubExpr.kind === 1 /* ExpressionType.Computed */) {
                chainedExpression = ts_js_1.factory.createElementAccessExpression(chainedExpression, expressionToVar.get(nextSubExpr.computed));
            }
            else if (nextSubExpr.kind === 2 /* ExpressionType.ArrayAccess */) {
                chainedExpression = ts_js_1.factory.createElementAccessExpression(chainedExpression, nextSubExpr.arrayIndex);
            }
        }
        return chainedExpression;
    }
    function inferType(node, variableType) {
        if (typePrintMode === TypePrintMode.Relative) {
            return relativeType(node);
        }
        let type;
        if ((0, ts_js_1.isValueSignatureDeclaration)(node)) {
            const signature = typeChecker.getSignatureFromDeclaration(node);
            if (signature) {
                const typePredicate = typeChecker.getTypePredicateOfSignature(signature);
                if (typePredicate) {
                    if (!typePredicate.type) {
                        return emptyInferenceResult;
                    }
                    return {
                        typeNode: typePredicateToTypeNode(typePredicate, (0, ts_js_1.findAncestor)(node, ts_js_1.isDeclaration) ?? sourceFile, getFlags(typePredicate.type)),
                        mutatedTarget: false,
                    };
                }
                type = typeChecker.getReturnTypeOfSignature(signature);
            }
        }
        else {
            type = typeChecker.getTypeAtLocation(node);
        }
        if (!type) {
            return emptyInferenceResult;
        }
        if (typePrintMode === TypePrintMode.Widened) {
            if (variableType) {
                type = variableType;
            }
            // Widening of types can happen on union of type literals on
            // declaration emit so we query it.
            const widenedType = typeChecker.getWidenedLiteralType(type);
            if (typeChecker.isTypeAssignableTo(widenedType, type)) {
                return emptyInferenceResult;
            }
            type = widenedType;
        }
        const enclosingDeclaration = (0, ts_js_1.findAncestor)(node, ts_js_1.isDeclaration) ?? sourceFile;
        if ((0, ts_js_1.isParameter)(node) && typeChecker.requiresAddingImplicitUndefined(node, enclosingDeclaration)) {
            type = typeChecker.getUnionType([typeChecker.getUndefinedType(), type], ts_js_1.UnionReduction.None);
        }
        return {
            typeNode: typeToTypeNode(type, enclosingDeclaration, getFlags(type)),
            mutatedTarget: false,
        };
        function getFlags(type) {
            return ((0, ts_js_1.isVariableDeclaration)(node) ||
                ((0, ts_js_1.isPropertyDeclaration)(node) && (0, ts_js_1.hasSyntacticModifier)(node, ts_js_1.ModifierFlags.Static | ts_js_1.ModifierFlags.Readonly))) && type.flags & ts_js_1.TypeFlags.UniqueESSymbol ?
                ts_js_1.NodeBuilderFlags.AllowUniqueESSymbolType : ts_js_1.NodeBuilderFlags.None;
        }
    }
    function createTypeOfFromEntityNameExpression(node) {
        return ts_js_1.factory.createTypeQueryNode((0, ts_js_1.getSynthesizedDeepClone)(node));
    }
    function typeFromArraySpreadElements(node, name = "temp") {
        const isConstContext = !!(0, ts_js_1.findAncestor)(node, isConstAssertion);
        if (!isConstContext)
            return emptyInferenceResult;
        return typeFromSpreads(node, name, isConstContext, n => n.elements, ts_js_1.isSpreadElement, ts_js_1.factory.createSpreadElement, props => ts_js_1.factory.createArrayLiteralExpression(props, /*multiLine*/ true), types => ts_js_1.factory.createTupleTypeNode(types.map(ts_js_1.factory.createRestTypeNode)));
    }
    function typeFromObjectSpreadAssignment(node, name = "temp") {
        const isConstContext = !!(0, ts_js_1.findAncestor)(node, isConstAssertion);
        return typeFromSpreads(node, name, isConstContext, n => n.properties, ts_js_1.isSpreadAssignment, ts_js_1.factory.createSpreadAssignment, props => ts_js_1.factory.createObjectLiteralExpression(props, /*multiLine*/ true), ts_js_1.factory.createIntersectionTypeNode);
    }
    function typeFromSpreads(node, name, isConstContext, getChildren, isSpread, createSpread, makeNodeOfKind, finalType) {
        const intersectionTypes = [];
        const newSpreads = [];
        let currentVariableProperties;
        const statement = (0, ts_js_1.findAncestor)(node, ts_js_1.isStatement);
        for (const prop of getChildren(node)) {
            if (isSpread(prop)) {
                finalizesVariablePart();
                if ((0, ts_js_1.isEntityNameExpression)(prop.expression)) {
                    intersectionTypes.push(createTypeOfFromEntityNameExpression(prop.expression));
                    newSpreads.push(prop);
                }
                else {
                    makeVariable(prop.expression);
                }
            }
            else {
                (currentVariableProperties ?? (currentVariableProperties = [])).push(prop);
            }
        }
        if (newSpreads.length === 0) {
            return emptyInferenceResult;
        }
        finalizesVariablePart();
        changeTracker.replaceNode(sourceFile, node, makeNodeOfKind(newSpreads));
        return {
            typeNode: finalType(intersectionTypes),
            mutatedTarget: true,
        };
        function makeVariable(expression) {
            const tempName = ts_js_1.factory.createUniqueName(name + "_Part" + (newSpreads.length + 1), ts_js_1.GeneratedIdentifierFlags.Optimistic);
            const initializer = !isConstContext ? expression : ts_js_1.factory.createAsExpression(expression, ts_js_1.factory.createTypeReferenceNode("const"));
            const variableDefinition = ts_js_1.factory.createVariableStatement(
            /*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([
                ts_js_1.factory.createVariableDeclaration(tempName, 
                /*exclamationToken*/ undefined, 
                /*type*/ undefined, initializer),
            ], ts_js_1.NodeFlags.Const));
            changeTracker.insertNodeBefore(sourceFile, statement, variableDefinition);
            intersectionTypes.push(createTypeOfFromEntityNameExpression(tempName));
            newSpreads.push(createSpread(tempName));
        }
        function finalizesVariablePart() {
            if (currentVariableProperties) {
                makeVariable(makeNodeOfKind(currentVariableProperties));
                currentVariableProperties = undefined;
            }
        }
    }
    function isConstAssertion(location) {
        return (0, ts_js_1.isAssertionExpression)(location) && (0, ts_js_1.isConstTypeReference)(location.type);
    }
    function relativeType(node) {
        if ((0, ts_js_1.isParameter)(node)) {
            return emptyInferenceResult;
        }
        if ((0, ts_js_1.isShorthandPropertyAssignment)(node)) {
            return {
                typeNode: createTypeOfFromEntityNameExpression(node.name),
                mutatedTarget: false,
            };
        }
        if ((0, ts_js_1.isEntityNameExpression)(node)) {
            return {
                typeNode: createTypeOfFromEntityNameExpression(node),
                mutatedTarget: false,
            };
        }
        if (isConstAssertion(node)) {
            return relativeType(node.expression);
        }
        if ((0, ts_js_1.isArrayLiteralExpression)(node)) {
            const variableDecl = (0, ts_js_1.findAncestor)(node, ts_js_1.isVariableDeclaration);
            const partName = variableDecl && (0, ts_js_1.isIdentifier)(variableDecl.name) ? variableDecl.name.text : undefined;
            return typeFromArraySpreadElements(node, partName);
        }
        if ((0, ts_js_1.isObjectLiteralExpression)(node)) {
            const variableDecl = (0, ts_js_1.findAncestor)(node, ts_js_1.isVariableDeclaration);
            const partName = variableDecl && (0, ts_js_1.isIdentifier)(variableDecl.name) ? variableDecl.name.text : undefined;
            return typeFromObjectSpreadAssignment(node, partName);
        }
        if ((0, ts_js_1.isVariableDeclaration)(node) && node.initializer) {
            return relativeType(node.initializer);
        }
        if ((0, ts_js_1.isConditionalExpression)(node)) {
            const { typeNode: trueType, mutatedTarget: mTrue } = relativeType(node.whenTrue);
            if (!trueType)
                return emptyInferenceResult;
            const { typeNode: falseType, mutatedTarget: mFalse } = relativeType(node.whenFalse);
            if (!falseType)
                return emptyInferenceResult;
            return {
                typeNode: ts_js_1.factory.createUnionTypeNode([trueType, falseType]),
                mutatedTarget: mTrue || mFalse,
            };
        }
        return emptyInferenceResult;
    }
    function typeToTypeNode(type, enclosingDeclaration, flags = ts_js_1.NodeBuilderFlags.None) {
        let isTruncated = false;
        const minimizedTypeNode = (0, ts_codefix_js_1.typeToMinimizedReferenceType)(typeChecker, type, enclosingDeclaration, declarationEmitNodeBuilderFlags | flags, declarationEmitInternalNodeBuilderFlags, {
            moduleResolverHost: program,
            trackSymbol() {
                return true;
            },
            reportTruncationError() {
                isTruncated = true;
            },
        });
        if (!minimizedTypeNode) {
            return undefined;
        }
        const result = (0, ts_codefix_js_1.typeNodeToAutoImportableTypeNode)(minimizedTypeNode, importAdder, scriptTarget);
        return isTruncated ? ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.AnyKeyword) : result;
    }
    function typePredicateToTypeNode(typePredicate, enclosingDeclaration, flags = ts_js_1.NodeBuilderFlags.None) {
        let isTruncated = false;
        const result = (0, ts_codefix_js_1.typePredicateToAutoImportableTypeNode)(typeChecker, importAdder, typePredicate, enclosingDeclaration, scriptTarget, declarationEmitNodeBuilderFlags | flags, declarationEmitInternalNodeBuilderFlags, {
            moduleResolverHost: program,
            trackSymbol() {
                return true;
            },
            reportTruncationError() {
                isTruncated = true;
            },
        });
        return isTruncated ? ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.AnyKeyword) : result;
    }
    function addTypeToVariableLike(decl) {
        const { typeNode } = inferType(decl);
        if (typeNode) {
            if (decl.type) {
                changeTracker.replaceNode((0, ts_js_1.getSourceFileOfNode)(decl), decl.type, typeNode);
            }
            else {
                changeTracker.tryInsertTypeAnnotation((0, ts_js_1.getSourceFileOfNode)(decl), decl, typeNode);
            }
            return [ts_js_1.Diagnostics.Add_annotation_of_type_0, typeToStringForDiag(typeNode)];
        }
    }
    function typeToStringForDiag(node) {
        (0, ts_js_1.setEmitFlags)(node, ts_js_1.EmitFlags.SingleLine);
        const result = typePrinter.printNode(ts_js_1.EmitHint.Unspecified, node, sourceFile);
        if (result.length > ts_js_1.defaultMaximumTruncationLength) {
            return result.substring(0, ts_js_1.defaultMaximumTruncationLength - "...".length) + "...";
        }
        (0, ts_js_1.setEmitFlags)(node, ts_js_1.EmitFlags.None);
        return result;
    }
    // Some --isolatedDeclarations errors are not present on the node that directly needs type annotation, so look in the
    // ancestors to look for node that needs type annotation. This function can return undefined if the AST is ill-formed.
    function findAncestorWithMissingType(node) {
        return (0, ts_js_1.findAncestor)(node, n => {
            return canHaveTypeAnnotation.has(n.kind) &&
                ((!(0, ts_js_1.isObjectBindingPattern)(n) && !(0, ts_js_1.isArrayBindingPattern)(n)) || (0, ts_js_1.isVariableDeclaration)(n.parent));
        });
    }
    function findBestFittingNode(node, span) {
        while (node && node.end < span.start + span.length) {
            node = node.parent;
        }
        while (node.parent.pos === node.pos && node.parent.end === node.end) {
            node = node.parent;
        }
        if ((0, ts_js_1.isIdentifier)(node) && (0, ts_js_1.hasInitializer)(node.parent) && node.parent.initializer) {
            return node.parent.initializer;
        }
        return node;
    }
}
