"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixName = "unusedIdentifier";
const fixIdPrefix = "unusedIdentifier_prefix";
const fixIdDelete = "unusedIdentifier_delete";
const fixIdDeleteImports = "unusedIdentifier_deleteImports";
const fixIdInfer = "unusedIdentifier_infer";
const errorCodes = [
    ts_js_1.Diagnostics._0_is_declared_but_its_value_is_never_read.code,
    ts_js_1.Diagnostics._0_is_declared_but_never_used.code,
    ts_js_1.Diagnostics.Property_0_is_declared_but_its_value_is_never_read.code,
    ts_js_1.Diagnostics.All_imports_in_import_declaration_are_unused.code,
    ts_js_1.Diagnostics.All_destructured_elements_are_unused.code,
    ts_js_1.Diagnostics.All_variables_are_unused.code,
    ts_js_1.Diagnostics.All_type_parameters_are_unused.code,
];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions(context) {
        const { errorCode, sourceFile, program, cancellationToken } = context;
        const checker = program.getTypeChecker();
        const sourceFiles = program.getSourceFiles();
        const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, context.span.start);
        if ((0, ts_js_1.isJSDocTemplateTag)(token)) {
            return [createDeleteFix(ts_js_1.textChanges.ChangeTracker.with(context, t => t.delete(sourceFile, token)), ts_js_1.Diagnostics.Remove_template_tag)];
        }
        if (token.kind === ts_js_1.SyntaxKind.LessThanToken) {
            const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => deleteTypeParameters(t, sourceFile, token));
            return [createDeleteFix(changes, ts_js_1.Diagnostics.Remove_type_parameters)];
        }
        const importDecl = tryGetFullImport(token);
        if (importDecl) {
            const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => t.delete(sourceFile, importDecl));
            return [(0, ts_codefix_js_1.createCodeFixAction)(fixName, changes, [ts_js_1.Diagnostics.Remove_import_from_0, (0, ts_js_1.showModuleSpecifier)(importDecl)], fixIdDeleteImports, ts_js_1.Diagnostics.Delete_all_unused_imports)];
        }
        else if (isImport(token)) {
            const deletion = ts_js_1.textChanges.ChangeTracker.with(context, t => tryDeleteDeclaration(sourceFile, token, t, checker, sourceFiles, program, cancellationToken, /*isFixAll*/ false));
            if (deletion.length) {
                return [(0, ts_codefix_js_1.createCodeFixAction)(fixName, deletion, [ts_js_1.Diagnostics.Remove_unused_declaration_for_Colon_0, token.getText(sourceFile)], fixIdDeleteImports, ts_js_1.Diagnostics.Delete_all_unused_imports)];
            }
        }
        if ((0, ts_js_1.isObjectBindingPattern)(token.parent) || (0, ts_js_1.isArrayBindingPattern)(token.parent)) {
            if ((0, ts_js_1.isParameter)(token.parent.parent)) {
                const elements = token.parent.elements;
                const diagnostic = [
                    elements.length > 1 ? ts_js_1.Diagnostics.Remove_unused_declarations_for_Colon_0 : ts_js_1.Diagnostics.Remove_unused_declaration_for_Colon_0,
                    (0, ts_js_1.map)(elements, e => e.getText(sourceFile)).join(", "),
                ];
                return [
                    createDeleteFix(ts_js_1.textChanges.ChangeTracker.with(context, t => deleteDestructuringElements(t, sourceFile, token.parent)), diagnostic),
                ];
            }
            return [
                createDeleteFix(ts_js_1.textChanges.ChangeTracker.with(context, t => deleteDestructuring(context, t, sourceFile, token.parent)), ts_js_1.Diagnostics.Remove_unused_destructuring_declaration),
            ];
        }
        if (canDeleteEntireVariableStatement(sourceFile, token)) {
            return [
                createDeleteFix(ts_js_1.textChanges.ChangeTracker.with(context, t => deleteEntireVariableStatement(t, sourceFile, token.parent)), ts_js_1.Diagnostics.Remove_variable_statement),
            ];
        }
        if ((0, ts_js_1.isIdentifier)(token) && (0, ts_js_1.isFunctionDeclaration)(token.parent)) {
            return [createDeleteFix(ts_js_1.textChanges.ChangeTracker.with(context, t => deleteFunctionLikeDeclaration(t, sourceFile, token.parent)), [ts_js_1.Diagnostics.Remove_unused_declaration_for_Colon_0, token.getText(sourceFile)])];
        }
        const result = [];
        if (token.kind === ts_js_1.SyntaxKind.InferKeyword) {
            const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => changeInferToUnknown(t, sourceFile, token));
            const name = (0, ts_js_1.cast)(token.parent, ts_js_1.isInferTypeNode).typeParameter.name.text;
            result.push((0, ts_codefix_js_1.createCodeFixAction)(fixName, changes, [ts_js_1.Diagnostics.Replace_infer_0_with_unknown, name], fixIdInfer, ts_js_1.Diagnostics.Replace_all_unused_infer_with_unknown));
        }
        else {
            const deletion = ts_js_1.textChanges.ChangeTracker.with(context, t => tryDeleteDeclaration(sourceFile, token, t, checker, sourceFiles, program, cancellationToken, /*isFixAll*/ false));
            if (deletion.length) {
                const name = (0, ts_js_1.isComputedPropertyName)(token.parent) ? token.parent : token;
                result.push(createDeleteFix(deletion, [ts_js_1.Diagnostics.Remove_unused_declaration_for_Colon_0, name.getText(sourceFile)]));
            }
        }
        const prefix = ts_js_1.textChanges.ChangeTracker.with(context, t => tryPrefixDeclaration(t, errorCode, sourceFile, token));
        if (prefix.length) {
            result.push((0, ts_codefix_js_1.createCodeFixAction)(fixName, prefix, [ts_js_1.Diagnostics.Prefix_0_with_an_underscore, token.getText(sourceFile)], fixIdPrefix, ts_js_1.Diagnostics.Prefix_all_unused_declarations_with_where_possible));
        }
        return result;
    },
    fixIds: [fixIdPrefix, fixIdDelete, fixIdDeleteImports, fixIdInfer],
    getAllCodeActions: context => {
        const { sourceFile, program, cancellationToken } = context;
        const checker = program.getTypeChecker();
        const sourceFiles = program.getSourceFiles();
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
            const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, diag.start);
            switch (context.fixId) {
                case fixIdPrefix:
                    tryPrefixDeclaration(changes, diag.code, sourceFile, token);
                    break;
                case fixIdDeleteImports: {
                    const importDecl = tryGetFullImport(token);
                    if (importDecl) {
                        changes.delete(sourceFile, importDecl);
                    }
                    else if (isImport(token)) {
                        tryDeleteDeclaration(sourceFile, token, changes, checker, sourceFiles, program, cancellationToken, /*isFixAll*/ true);
                    }
                    break;
                }
                case fixIdDelete: {
                    if (token.kind === ts_js_1.SyntaxKind.InferKeyword || isImport(token)) {
                        break; // Can't delete
                    }
                    else if ((0, ts_js_1.isJSDocTemplateTag)(token)) {
                        changes.delete(sourceFile, token);
                    }
                    else if (token.kind === ts_js_1.SyntaxKind.LessThanToken) {
                        deleteTypeParameters(changes, sourceFile, token);
                    }
                    else if ((0, ts_js_1.isObjectBindingPattern)(token.parent)) {
                        if (token.parent.parent.initializer) {
                            break;
                        }
                        else if (!(0, ts_js_1.isParameter)(token.parent.parent) || isNotProvidedArguments(token.parent.parent, checker, sourceFiles)) {
                            changes.delete(sourceFile, token.parent.parent);
                        }
                    }
                    else if ((0, ts_js_1.isArrayBindingPattern)(token.parent.parent) && token.parent.parent.parent.initializer) {
                        break;
                    }
                    else if (canDeleteEntireVariableStatement(sourceFile, token)) {
                        deleteEntireVariableStatement(changes, sourceFile, token.parent);
                    }
                    else if ((0, ts_js_1.isIdentifier)(token) && (0, ts_js_1.isFunctionDeclaration)(token.parent)) {
                        deleteFunctionLikeDeclaration(changes, sourceFile, token.parent);
                    }
                    else {
                        tryDeleteDeclaration(sourceFile, token, changes, checker, sourceFiles, program, cancellationToken, /*isFixAll*/ true);
                    }
                    break;
                }
                case fixIdInfer:
                    if (token.kind === ts_js_1.SyntaxKind.InferKeyword) {
                        changeInferToUnknown(changes, sourceFile, token);
                    }
                    break;
                default:
                    ts_js_1.Debug.fail(JSON.stringify(context.fixId));
            }
        });
    },
});
function changeInferToUnknown(changes, sourceFile, token) {
    changes.replaceNode(sourceFile, token.parent, ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.UnknownKeyword));
}
function createDeleteFix(changes, diag) {
    return (0, ts_codefix_js_1.createCodeFixAction)(fixName, changes, diag, fixIdDelete, ts_js_1.Diagnostics.Delete_all_unused_declarations);
}
function deleteTypeParameters(changes, sourceFile, token) {
    changes.delete(sourceFile, ts_js_1.Debug.checkDefined((0, ts_js_1.cast)(token.parent, ts_js_1.isDeclarationWithTypeParameterChildren).typeParameters, "The type parameter to delete should exist"));
}
function isImport(token) {
    return token.kind === ts_js_1.SyntaxKind.ImportKeyword
        || token.kind === ts_js_1.SyntaxKind.Identifier && (token.parent.kind === ts_js_1.SyntaxKind.ImportSpecifier || token.parent.kind === ts_js_1.SyntaxKind.ImportClause);
}
/** Sometimes the diagnostic span is an entire ImportDeclaration, so we should remove the whole thing. */
function tryGetFullImport(token) {
    return token.kind === ts_js_1.SyntaxKind.ImportKeyword ? (0, ts_js_1.tryCast)(token.parent, ts_js_1.isImportDeclaration) : undefined;
}
function canDeleteEntireVariableStatement(sourceFile, token) {
    return (0, ts_js_1.isVariableDeclarationList)(token.parent) && (0, ts_js_1.first)(token.parent.getChildren(sourceFile)) === token;
}
function deleteEntireVariableStatement(changes, sourceFile, node) {
    changes.delete(sourceFile, node.parent.kind === ts_js_1.SyntaxKind.VariableStatement ? node.parent : node);
}
function deleteDestructuringElements(changes, sourceFile, node) {
    (0, ts_js_1.forEach)(node.elements, n => changes.delete(sourceFile, n));
}
function deleteDestructuring(context, changes, sourceFile, { parent }) {
    if ((0, ts_js_1.isVariableDeclaration)(parent) && parent.initializer && (0, ts_js_1.isCallLikeExpression)(parent.initializer)) {
        if ((0, ts_js_1.isVariableDeclarationList)(parent.parent) && (0, ts_js_1.length)(parent.parent.declarations) > 1) {
            const varStatement = parent.parent.parent;
            const pos = varStatement.getStart(sourceFile);
            const end = varStatement.end;
            changes.delete(sourceFile, parent);
            changes.insertNodeAt(sourceFile, end, parent.initializer, {
                prefix: (0, ts_js_1.getNewLineOrDefaultFromHost)(context.host, context.formatContext.options) + sourceFile.text.slice((0, ts_js_1.getPrecedingNonSpaceCharacterPosition)(sourceFile.text, pos - 1), pos),
                suffix: (0, ts_js_1.probablyUsesSemicolons)(sourceFile) ? ";" : "",
            });
        }
        else {
            changes.replaceNode(sourceFile, parent.parent, parent.initializer);
        }
    }
    else {
        changes.delete(sourceFile, parent);
    }
}
function tryPrefixDeclaration(changes, errorCode, sourceFile, token) {
    // Don't offer to prefix a property.
    if (errorCode === ts_js_1.Diagnostics.Property_0_is_declared_but_its_value_is_never_read.code)
        return;
    if (token.kind === ts_js_1.SyntaxKind.InferKeyword) {
        token = (0, ts_js_1.cast)(token.parent, ts_js_1.isInferTypeNode).typeParameter.name;
    }
    if ((0, ts_js_1.isIdentifier)(token) && canPrefix(token)) {
        changes.replaceNode(sourceFile, token, ts_js_1.factory.createIdentifier(`_${token.text}`));
        if ((0, ts_js_1.isParameter)(token.parent)) {
            (0, ts_js_1.getJSDocParameterTags)(token.parent).forEach(tag => {
                if ((0, ts_js_1.isIdentifier)(tag.name)) {
                    changes.replaceNode(sourceFile, tag.name, ts_js_1.factory.createIdentifier(`_${tag.name.text}`));
                }
            });
        }
    }
}
function canPrefix(token) {
    switch (token.parent.kind) {
        case ts_js_1.SyntaxKind.Parameter:
        case ts_js_1.SyntaxKind.TypeParameter:
            return true;
        case ts_js_1.SyntaxKind.VariableDeclaration: {
            const varDecl = token.parent;
            switch (varDecl.parent.parent.kind) {
                case ts_js_1.SyntaxKind.ForOfStatement:
                case ts_js_1.SyntaxKind.ForInStatement:
                    return true;
            }
        }
    }
    return false;
}
function tryDeleteDeclaration(sourceFile, token, changes, checker, sourceFiles, program, cancellationToken, isFixAll) {
    tryDeleteDeclarationWorker(token, changes, sourceFile, checker, sourceFiles, program, cancellationToken, isFixAll);
    if ((0, ts_js_1.isIdentifier)(token)) {
        ts_js_1.FindAllReferences.Core.eachSymbolReferenceInFile(token, checker, sourceFile, (ref) => {
            if ((0, ts_js_1.isPropertyAccessExpression)(ref.parent) && ref.parent.name === ref)
                ref = ref.parent;
            if (!isFixAll && mayDeleteExpression(ref)) {
                changes.delete(sourceFile, ref.parent.parent);
            }
        });
    }
}
function tryDeleteDeclarationWorker(token, changes, sourceFile, checker, sourceFiles, program, cancellationToken, isFixAll) {
    const { parent } = token;
    if ((0, ts_js_1.isParameter)(parent)) {
        tryDeleteParameter(changes, sourceFile, parent, checker, sourceFiles, program, cancellationToken, isFixAll);
    }
    else if (!(isFixAll && (0, ts_js_1.isIdentifier)(token) && ts_js_1.FindAllReferences.Core.isSymbolReferencedInFile(token, checker, sourceFile))) {
        const node = (0, ts_js_1.isImportClause)(parent) ? token : (0, ts_js_1.isComputedPropertyName)(parent) ? parent.parent : parent;
        ts_js_1.Debug.assert(node !== sourceFile, "should not delete whole source file");
        changes.delete(sourceFile, node);
    }
}
function tryDeleteParameter(changes, sourceFile, parameter, checker, sourceFiles, program, cancellationToken, isFixAll = false) {
    if (mayDeleteParameter(checker, sourceFile, parameter, sourceFiles, program, cancellationToken, isFixAll)) {
        if (parameter.modifiers && parameter.modifiers.length > 0 &&
            (!(0, ts_js_1.isIdentifier)(parameter.name) || ts_js_1.FindAllReferences.Core.isSymbolReferencedInFile(parameter.name, checker, sourceFile))) {
            for (const modifier of parameter.modifiers) {
                if ((0, ts_js_1.isModifier)(modifier)) {
                    changes.deleteModifier(sourceFile, modifier);
                }
            }
        }
        else if (!parameter.initializer && isNotProvidedArguments(parameter, checker, sourceFiles)) {
            changes.delete(sourceFile, parameter);
        }
    }
}
function isNotProvidedArguments(parameter, checker, sourceFiles) {
    const index = parameter.parent.parameters.indexOf(parameter);
    // Just in case the call didn't provide enough arguments.
    return !ts_js_1.FindAllReferences.Core.someSignatureUsage(parameter.parent, sourceFiles, checker, (_, call) => !call || call.arguments.length > index);
}
function mayDeleteParameter(checker, sourceFile, parameter, sourceFiles, program, cancellationToken, isFixAll) {
    const { parent } = parameter;
    switch (parent.kind) {
        case ts_js_1.SyntaxKind.MethodDeclaration:
        case ts_js_1.SyntaxKind.Constructor:
            const index = parent.parameters.indexOf(parameter);
            const referent = (0, ts_js_1.isMethodDeclaration)(parent) ? parent.name : parent;
            const entries = ts_js_1.FindAllReferences.Core.getReferencedSymbolsForNode(parent.pos, referent, program, sourceFiles, cancellationToken);
            if (entries) {
                for (const entry of entries) {
                    for (const reference of entry.references) {
                        if (reference.kind === ts_js_1.FindAllReferences.EntryKind.Node) {
                            // argument in super(...)
                            const isSuperCall = (0, ts_js_1.isSuperKeyword)(reference.node)
                                && (0, ts_js_1.isCallExpression)(reference.node.parent)
                                && reference.node.parent.arguments.length > index;
                            // argument in super.m(...)
                            const isSuperMethodCall = (0, ts_js_1.isPropertyAccessExpression)(reference.node.parent)
                                && (0, ts_js_1.isSuperKeyword)(reference.node.parent.expression)
                                && (0, ts_js_1.isCallExpression)(reference.node.parent.parent)
                                && reference.node.parent.parent.arguments.length > index;
                            // parameter in overridden or overriding method
                            const isOverriddenMethod = ((0, ts_js_1.isMethodDeclaration)(reference.node.parent) || (0, ts_js_1.isMethodSignature)(reference.node.parent))
                                && reference.node.parent !== parameter.parent
                                && reference.node.parent.parameters.length > index;
                            if (isSuperCall || isSuperMethodCall || isOverriddenMethod)
                                return false;
                        }
                    }
                }
            }
            return true;
        case ts_js_1.SyntaxKind.FunctionDeclaration: {
            if (parent.name && isCallbackLike(checker, sourceFile, parent.name)) {
                return isLastParameter(parent, parameter, isFixAll);
            }
            return true;
        }
        case ts_js_1.SyntaxKind.FunctionExpression:
        case ts_js_1.SyntaxKind.ArrowFunction:
            // Can't remove a non-last parameter in a callback. Can remove a parameter in code-fix-all if future parameters are also unused.
            return isLastParameter(parent, parameter, isFixAll);
        case ts_js_1.SyntaxKind.SetAccessor:
            // Setter must have a parameter
            return false;
        case ts_js_1.SyntaxKind.GetAccessor:
            // Getter cannot have parameters
            return true;
        default:
            return ts_js_1.Debug.failBadSyntaxKind(parent);
    }
}
function isCallbackLike(checker, sourceFile, name) {
    return !!ts_js_1.FindAllReferences.Core.eachSymbolReferenceInFile(name, checker, sourceFile, reference => (0, ts_js_1.isIdentifier)(reference) && (0, ts_js_1.isCallExpression)(reference.parent) && reference.parent.arguments.includes(reference));
}
function isLastParameter(func, parameter, isFixAll) {
    const parameters = func.parameters;
    const index = parameters.indexOf(parameter);
    ts_js_1.Debug.assert(index !== -1, "The parameter should already be in the list");
    return isFixAll ?
        parameters.slice(index + 1).every(p => (0, ts_js_1.isIdentifier)(p.name) && !p.symbol.isReferenced) :
        index === parameters.length - 1;
}
function mayDeleteExpression(node) {
    return (((0, ts_js_1.isBinaryExpression)(node.parent) && node.parent.left === node) ||
        (((0, ts_js_1.isPostfixUnaryExpression)(node.parent) || (0, ts_js_1.isPrefixUnaryExpression)(node.parent)) && node.parent.operand === node)) && (0, ts_js_1.isExpressionStatement)(node.parent.parent);
}
function deleteFunctionLikeDeclaration(changes, sourceFile, node) {
    const declarations = node.symbol.declarations;
    if (declarations) {
        for (const declaration of declarations) {
            changes.delete(sourceFile, declaration);
        }
    }
}
