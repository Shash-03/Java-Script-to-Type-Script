"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "fixImportNonExportedMember";
const errorCodes = [
    ts_js_1.Diagnostics.Module_0_declares_1_locally_but_it_is_not_exported.code,
];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    fixIds: [fixId],
    getCodeActions(context) {
        const { sourceFile, span, program } = context;
        const info = getInfo(sourceFile, span.start, program);
        if (info === undefined)
            return undefined;
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(t, program, info));
        return [(0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, [ts_js_1.Diagnostics.Export_0_from_module_1, info.exportName.node.text, info.moduleSpecifier], fixId, ts_js_1.Diagnostics.Export_all_referenced_locals)];
    },
    getAllCodeActions(context) {
        const { program } = context;
        return (0, ts_codefix_js_1.createCombinedCodeActions)(ts_js_1.textChanges.ChangeTracker.with(context, changes => {
            const exports = new Map();
            (0, ts_codefix_js_1.eachDiagnostic)(context, errorCodes, diag => {
                const info = getInfo(diag.file, diag.start, program);
                if (info === undefined)
                    return undefined;
                const { exportName, node, moduleSourceFile } = info;
                if (tryGetExportDeclaration(moduleSourceFile, exportName.isTypeOnly) === undefined && (0, ts_js_1.canHaveExportModifier)(node)) {
                    changes.insertExportModifier(moduleSourceFile, node);
                }
                else {
                    const moduleExports = exports.get(moduleSourceFile) || { typeOnlyExports: [], exports: [] };
                    if (exportName.isTypeOnly) {
                        moduleExports.typeOnlyExports.push(exportName);
                    }
                    else {
                        moduleExports.exports.push(exportName);
                    }
                    exports.set(moduleSourceFile, moduleExports);
                }
            });
            exports.forEach((moduleExports, moduleSourceFile) => {
                const exportDeclaration = tryGetExportDeclaration(moduleSourceFile, /*isTypeOnly*/ true);
                if (exportDeclaration && exportDeclaration.isTypeOnly) {
                    doChanges(changes, program, moduleSourceFile, moduleExports.typeOnlyExports, exportDeclaration);
                    doChanges(changes, program, moduleSourceFile, moduleExports.exports, tryGetExportDeclaration(moduleSourceFile, /*isTypeOnly*/ false));
                }
                else {
                    doChanges(changes, program, moduleSourceFile, [...moduleExports.exports, ...moduleExports.typeOnlyExports], exportDeclaration);
                }
            });
        }));
    },
});
function getInfo(sourceFile, pos, program) {
    const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    if ((0, ts_js_1.isIdentifier)(token)) {
        const importDeclaration = (0, ts_js_1.findAncestor)(token, ts_js_1.isImportDeclaration);
        if (importDeclaration === undefined)
            return undefined;
        const moduleSpecifier = (0, ts_js_1.isStringLiteral)(importDeclaration.moduleSpecifier) ? importDeclaration.moduleSpecifier : undefined;
        if (moduleSpecifier === undefined)
            return undefined;
        const resolvedModule = program.getResolvedModuleFromModuleSpecifier(moduleSpecifier, sourceFile)?.resolvedModule;
        if (resolvedModule === undefined)
            return undefined;
        const moduleSourceFile = program.getSourceFile(resolvedModule.resolvedFileName);
        if (moduleSourceFile === undefined || (0, ts_js_1.isSourceFileFromLibrary)(program, moduleSourceFile))
            return undefined;
        const moduleSymbol = moduleSourceFile.symbol;
        const locals = (0, ts_js_1.tryCast)(moduleSymbol.valueDeclaration, ts_js_1.canHaveLocals)?.locals;
        if (locals === undefined)
            return undefined;
        const localSymbol = locals.get(token.escapedText);
        if (localSymbol === undefined)
            return undefined;
        const node = getNodeOfSymbol(localSymbol);
        if (node === undefined)
            return undefined;
        const exportName = { node: token, isTypeOnly: (0, ts_js_1.isTypeDeclaration)(node) };
        return { exportName, node, moduleSourceFile, moduleSpecifier: moduleSpecifier.text };
    }
    return undefined;
}
function doChange(changes, program, { exportName, node, moduleSourceFile }) {
    const exportDeclaration = tryGetExportDeclaration(moduleSourceFile, exportName.isTypeOnly);
    if (exportDeclaration) {
        updateExport(changes, program, moduleSourceFile, exportDeclaration, [exportName]);
    }
    else if ((0, ts_js_1.canHaveExportModifier)(node)) {
        changes.insertExportModifier(moduleSourceFile, node);
    }
    else {
        createExport(changes, program, moduleSourceFile, [exportName]);
    }
}
function doChanges(changes, program, sourceFile, moduleExports, node) {
    if ((0, ts_js_1.length)(moduleExports)) {
        if (node) {
            updateExport(changes, program, sourceFile, node, moduleExports);
        }
        else {
            createExport(changes, program, sourceFile, moduleExports);
        }
    }
}
function tryGetExportDeclaration(sourceFile, isTypeOnly) {
    const predicate = (node) => (0, ts_js_1.isExportDeclaration)(node) && (isTypeOnly && node.isTypeOnly || !node.isTypeOnly);
    return (0, ts_js_1.findLast)(sourceFile.statements, predicate);
}
function updateExport(changes, program, sourceFile, node, names) {
    const namedExports = node.exportClause && (0, ts_js_1.isNamedExports)(node.exportClause) ? node.exportClause.elements : ts_js_1.factory.createNodeArray([]);
    const allowTypeModifier = !node.isTypeOnly && !!((0, ts_js_1.getIsolatedModules)(program.getCompilerOptions()) || (0, ts_js_1.find)(namedExports, e => e.isTypeOnly));
    changes.replaceNode(sourceFile, node, ts_js_1.factory.updateExportDeclaration(node, node.modifiers, node.isTypeOnly, ts_js_1.factory.createNamedExports(ts_js_1.factory.createNodeArray([...namedExports, ...createExportSpecifiers(names, allowTypeModifier)], /*hasTrailingComma*/ namedExports.hasTrailingComma)), node.moduleSpecifier, node.attributes));
}
function createExport(changes, program, sourceFile, names) {
    changes.insertNodeAtEndOfScope(sourceFile, sourceFile, ts_js_1.factory.createExportDeclaration(/*modifiers*/ undefined, /*isTypeOnly*/ false, ts_js_1.factory.createNamedExports(createExportSpecifiers(names, /*allowTypeModifier*/ (0, ts_js_1.getIsolatedModules)(program.getCompilerOptions()))), /*moduleSpecifier*/ undefined, /*attributes*/ undefined));
}
function createExportSpecifiers(names, allowTypeModifier) {
    return ts_js_1.factory.createNodeArray((0, ts_js_1.map)(names, n => ts_js_1.factory.createExportSpecifier(allowTypeModifier && n.isTypeOnly, /*propertyName*/ undefined, n.node)));
}
function getNodeOfSymbol(symbol) {
    if (symbol.valueDeclaration === undefined) {
        return (0, ts_js_1.firstOrUndefined)(symbol.declarations);
    }
    const declaration = symbol.valueDeclaration;
    const variableStatement = (0, ts_js_1.isVariableDeclaration)(declaration) ? (0, ts_js_1.tryCast)(declaration.parent.parent, ts_js_1.isVariableStatement) : undefined;
    return variableStatement && (0, ts_js_1.length)(variableStatement.declarationList.declarations) === 1 ? variableStatement : declaration;
}
