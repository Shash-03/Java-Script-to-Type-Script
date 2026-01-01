"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const errorCodes = [ts_js_1.Diagnostics.Re_exporting_a_type_when_0_is_enabled_requires_using_export_type.code];
const fixId = "convertToTypeOnlyExport";
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions: function getCodeActionsToConvertToTypeOnlyExport(context) {
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => fixSingleExportDeclaration(t, getExportSpecifierForDiagnosticSpan(context.span, context.sourceFile), context));
        if (changes.length) {
            return [(0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, ts_js_1.Diagnostics.Convert_to_type_only_export, fixId, ts_js_1.Diagnostics.Convert_all_re_exported_types_to_type_only_exports)];
        }
    },
    fixIds: [fixId],
    getAllCodeActions: function getAllCodeActionsToConvertToTypeOnlyExport(context) {
        const fixedExportDeclarations = new Set();
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
            const exportSpecifier = getExportSpecifierForDiagnosticSpan(diag, context.sourceFile);
            if (exportSpecifier && (0, ts_js_1.addToSeen)(fixedExportDeclarations, (0, ts_js_1.getNodeId)(exportSpecifier.parent.parent))) {
                fixSingleExportDeclaration(changes, exportSpecifier, context);
            }
        });
    },
});
function getExportSpecifierForDiagnosticSpan(span, sourceFile) {
    return (0, ts_js_1.tryCast)((0, ts_js_1.getTokenAtPosition)(sourceFile, span.start).parent, ts_js_1.isExportSpecifier);
}
function fixSingleExportDeclaration(changes, exportSpecifier, context) {
    if (!exportSpecifier) {
        return;
    }
    const exportClause = exportSpecifier.parent;
    const exportDeclaration = exportClause.parent;
    const typeExportSpecifiers = getTypeExportSpecifiers(exportSpecifier, context);
    if (typeExportSpecifiers.length === exportClause.elements.length) {
        changes.insertModifierBefore(context.sourceFile, ts_js_1.SyntaxKind.TypeKeyword, exportClause);
    }
    else {
        const valueExportDeclaration = ts_js_1.factory.updateExportDeclaration(exportDeclaration, exportDeclaration.modifiers, 
        /*isTypeOnly*/ false, ts_js_1.factory.updateNamedExports(exportClause, (0, ts_js_1.filter)(exportClause.elements, e => !(0, ts_js_1.contains)(typeExportSpecifiers, e))), exportDeclaration.moduleSpecifier, 
        /*attributes*/ undefined);
        const typeExportDeclaration = ts_js_1.factory.createExportDeclaration(
        /*modifiers*/ undefined, 
        /*isTypeOnly*/ true, ts_js_1.factory.createNamedExports(typeExportSpecifiers), exportDeclaration.moduleSpecifier, 
        /*attributes*/ undefined);
        changes.replaceNode(context.sourceFile, exportDeclaration, valueExportDeclaration, {
            leadingTriviaOption: ts_js_1.textChanges.LeadingTriviaOption.IncludeAll,
            trailingTriviaOption: ts_js_1.textChanges.TrailingTriviaOption.Exclude,
        });
        changes.insertNodeAfter(context.sourceFile, exportDeclaration, typeExportDeclaration);
    }
}
function getTypeExportSpecifiers(originExportSpecifier, context) {
    const exportClause = originExportSpecifier.parent;
    if (exportClause.elements.length === 1) {
        return exportClause.elements;
    }
    const diagnostics = (0, ts_js_1.getDiagnosticsWithinSpan)((0, ts_js_1.createTextSpanFromNode)(exportClause), context.program.getSemanticDiagnostics(context.sourceFile, context.cancellationToken));
    return (0, ts_js_1.filter)(exportClause.elements, element => {
        return element === originExportSpecifier || (0, ts_js_1.findDiagnosticForNode)(element, diagnostics)?.code === errorCodes[0];
    });
}
