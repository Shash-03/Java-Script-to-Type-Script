"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const errorCodes = [
    ts_js_1.Diagnostics._0_is_a_type_and_must_be_imported_using_a_type_only_import_when_verbatimModuleSyntax_is_enabled.code,
    ts_js_1.Diagnostics._0_resolves_to_a_type_only_declaration_and_must_be_imported_using_a_type_only_import_when_verbatimModuleSyntax_is_enabled.code,
];
const fixId = "convertToTypeOnlyImport";
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions: function getCodeActionsToConvertToTypeOnlyImport(context) {
        const declaration = getDeclaration(context.sourceFile, context.span.start);
        if (declaration) {
            const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(t, context.sourceFile, declaration));
            const importDeclarationChanges = declaration.kind === ts_js_1.SyntaxKind.ImportSpecifier && (0, ts_js_1.isImportDeclaration)(declaration.parent.parent.parent) && canConvertImportDeclarationForSpecifier(declaration, context.sourceFile, context.program)
                ? ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(t, context.sourceFile, declaration.parent.parent.parent))
                : undefined;
            const mainAction = (0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, declaration.kind === ts_js_1.SyntaxKind.ImportSpecifier
                ? [ts_js_1.Diagnostics.Use_type_0, declaration.propertyName?.text ?? declaration.name.text]
                : ts_js_1.Diagnostics.Use_import_type, fixId, ts_js_1.Diagnostics.Fix_all_with_type_only_imports);
            if ((0, ts_js_1.some)(importDeclarationChanges)) {
                return [
                    (0, ts_codefix_js_1.createCodeFixActionWithoutFixAll)(fixId, importDeclarationChanges, ts_js_1.Diagnostics.Use_import_type),
                    mainAction,
                ];
            }
            return [mainAction];
        }
        return undefined;
    },
    fixIds: [fixId],
    getAllCodeActions: function getAllCodeActionsToConvertToTypeOnlyImport(context) {
        const fixedImportDeclarations = new Set();
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
            const errorDeclaration = getDeclaration(diag.file, diag.start);
            if (errorDeclaration?.kind === ts_js_1.SyntaxKind.ImportDeclaration && !fixedImportDeclarations.has(errorDeclaration)) {
                doChange(changes, diag.file, errorDeclaration);
                fixedImportDeclarations.add(errorDeclaration);
            }
            else if (errorDeclaration?.kind === ts_js_1.SyntaxKind.ImportSpecifier
                && (0, ts_js_1.isImportDeclaration)(errorDeclaration.parent.parent.parent)
                && !fixedImportDeclarations.has(errorDeclaration.parent.parent.parent)
                && canConvertImportDeclarationForSpecifier(errorDeclaration, diag.file, context.program)) {
                doChange(changes, diag.file, errorDeclaration.parent.parent.parent);
                fixedImportDeclarations.add(errorDeclaration.parent.parent.parent);
            }
            else if (errorDeclaration?.kind === ts_js_1.SyntaxKind.ImportSpecifier) {
                doChange(changes, diag.file, errorDeclaration);
            }
        });
    },
});
function getDeclaration(sourceFile, pos) {
    const { parent } = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    return (0, ts_js_1.isImportSpecifier)(parent) || (0, ts_js_1.isImportDeclaration)(parent) && parent.importClause ? parent : undefined;
}
function canConvertImportDeclarationForSpecifier(specifier, sourceFile, program) {
    if (specifier.parent.parent.name) {
        // An import declaration with a default import and named bindings can't be type-only
        return false;
    }
    const nonTypeOnlySpecifiers = specifier.parent.elements.filter(e => !e.isTypeOnly);
    if (nonTypeOnlySpecifiers.length === 1) {
        // If the error specifier is on the only non-type-only specifier, we can convert the whole import
        return true;
    }
    // Otherwise, we need to check the usage of the other specifiers
    const checker = program.getTypeChecker();
    for (const specifier of nonTypeOnlySpecifiers) {
        const isUsedAsValue = ts_js_1.FindAllReferences.Core.eachSymbolReferenceInFile(specifier.name, checker, sourceFile, usage => {
            const symbol = checker.getSymbolAtLocation(usage);
            return !!symbol && checker.symbolIsValue(symbol) || !(0, ts_js_1.isValidTypeOnlyAliasUseSite)(usage);
        });
        if (isUsedAsValue) {
            return false;
        }
    }
    // No other specifiers are used as values, so we can convert the whole import
    return true;
}
function doChange(changes, sourceFile, declaration) {
    if ((0, ts_js_1.isImportSpecifier)(declaration)) {
        changes.replaceNode(sourceFile, declaration, ts_js_1.factory.updateImportSpecifier(declaration, /*isTypeOnly*/ true, declaration.propertyName, declaration.name));
    }
    else {
        const importClause = declaration.importClause;
        if (importClause.name && importClause.namedBindings) {
            changes.replaceNodeWithNodes(sourceFile, declaration, [
                ts_js_1.factory.createImportDeclaration((0, ts_js_1.getSynthesizedDeepClones)(declaration.modifiers, /*includeTrivia*/ true), ts_js_1.factory.createImportClause(ts_js_1.SyntaxKind.TypeKeyword, (0, ts_js_1.getSynthesizedDeepClone)(importClause.name, /*includeTrivia*/ true), /*namedBindings*/ undefined), (0, ts_js_1.getSynthesizedDeepClone)(declaration.moduleSpecifier, /*includeTrivia*/ true), (0, ts_js_1.getSynthesizedDeepClone)(declaration.attributes, /*includeTrivia*/ true)),
                ts_js_1.factory.createImportDeclaration((0, ts_js_1.getSynthesizedDeepClones)(declaration.modifiers, /*includeTrivia*/ true), ts_js_1.factory.createImportClause(ts_js_1.SyntaxKind.TypeKeyword, /*name*/ undefined, (0, ts_js_1.getSynthesizedDeepClone)(importClause.namedBindings, /*includeTrivia*/ true)), (0, ts_js_1.getSynthesizedDeepClone)(declaration.moduleSpecifier, /*includeTrivia*/ true), (0, ts_js_1.getSynthesizedDeepClone)(declaration.attributes, /*includeTrivia*/ true)),
            ]);
        }
        else {
            const newNamedBindings = importClause.namedBindings?.kind === ts_js_1.SyntaxKind.NamedImports
                ? ts_js_1.factory.updateNamedImports(importClause.namedBindings, (0, ts_js_1.sameMap)(importClause.namedBindings.elements, e => ts_js_1.factory.updateImportSpecifier(e, /*isTypeOnly*/ false, e.propertyName, e.name)))
                : importClause.namedBindings;
            const importDeclaration = ts_js_1.factory.updateImportDeclaration(declaration, declaration.modifiers, ts_js_1.factory.updateImportClause(importClause, ts_js_1.SyntaxKind.TypeKeyword, importClause.name, newNamedBindings), declaration.moduleSpecifier, declaration.attributes);
            changes.replaceNode(sourceFile, declaration, importDeclaration);
        }
    }
}
