"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNewStatementsAndRemoveFromOldFile = getNewStatementsAndRemoveFromOldFile;
exports.addNewFileToTsconfig = addNewFileToTsconfig;
exports.addExportsInOldFile = addExportsInOldFile;
exports.addImportsForMovedSymbols = addImportsForMovedSymbols;
exports.createNewFileName = createNewFileName;
exports.getStatementsToMove = getStatementsToMove;
exports.containsJsx = containsJsx;
exports.getUsageInfo = getUsageInfo;
exports.isInImport = isInImport;
exports.getExistingLocals = getExistingLocals;
const ts_js_1 = require("../_namespaces/ts.js");
const ts_refactor_js_1 = require("../_namespaces/ts.refactor.js");
const refactorNameForMoveToFile = "Move to file";
const description = (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Move_to_file);
const moveToFileAction = {
    name: "Move to file",
    description,
    kind: "refactor.move.file",
};
(0, ts_refactor_js_1.registerRefactor)(refactorNameForMoveToFile, {
    kinds: [moveToFileAction.kind],
    getAvailableActions: function getRefactorActionsToMoveToFile(context, interactiveRefactorArguments) {
        const file = context.file;
        const statements = getStatementsToMove(context);
        if (!interactiveRefactorArguments) {
            return ts_js_1.emptyArray;
        }
        /** If the start/end nodes of the selection are inside a block like node do not show the `Move to file` code action
         *  This condition is used in order to show less often the `Move to file` code action */
        if (context.triggerReason === "implicit" && context.endPosition !== undefined) {
            const startNodeAncestor = (0, ts_js_1.findAncestor)((0, ts_js_1.getTokenAtPosition)(file, context.startPosition), ts_js_1.isBlockLike);
            const endNodeAncestor = (0, ts_js_1.findAncestor)((0, ts_js_1.getTokenAtPosition)(file, context.endPosition), ts_js_1.isBlockLike);
            if (startNodeAncestor && !(0, ts_js_1.isSourceFile)(startNodeAncestor) && endNodeAncestor && !(0, ts_js_1.isSourceFile)(endNodeAncestor)) {
                return ts_js_1.emptyArray;
            }
        }
        if (context.preferences.allowTextChangesInNewFiles && statements) {
            const affectedTextRange = {
                start: { line: (0, ts_js_1.getLineAndCharacterOfPosition)(file, statements.all[0].getStart(file)).line, offset: (0, ts_js_1.getLineAndCharacterOfPosition)(file, statements.all[0].getStart(file)).character },
                end: { line: (0, ts_js_1.getLineAndCharacterOfPosition)(file, (0, ts_js_1.last)(statements.all).end).line, offset: (0, ts_js_1.getLineAndCharacterOfPosition)(file, (0, ts_js_1.last)(statements.all).end).character },
            };
            return [{ name: refactorNameForMoveToFile, description, actions: [{ ...moveToFileAction, range: affectedTextRange }] }];
        }
        if (context.preferences.provideRefactorNotApplicableReason) {
            return [{ name: refactorNameForMoveToFile, description, actions: [{ ...moveToFileAction, notApplicableReason: (0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Selection_is_not_a_valid_statement_or_statements) }] }];
        }
        return ts_js_1.emptyArray;
    },
    getEditsForAction: function getRefactorEditsToMoveToFile(context, actionName, interactiveRefactorArguments) {
        ts_js_1.Debug.assert(actionName === refactorNameForMoveToFile, "Wrong refactor invoked");
        const statements = ts_js_1.Debug.checkDefined(getStatementsToMove(context));
        const { host, program } = context;
        ts_js_1.Debug.assert(interactiveRefactorArguments, "No interactive refactor arguments available");
        const targetFile = interactiveRefactorArguments.targetFile;
        if ((0, ts_js_1.hasJSFileExtension)(targetFile) || (0, ts_js_1.hasTSFileExtension)(targetFile)) {
            if (host.fileExists(targetFile) && program.getSourceFile(targetFile) === undefined) {
                return error((0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Cannot_move_statements_to_the_selected_file));
            }
            const edits = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(context, context.file, interactiveRefactorArguments.targetFile, context.program, statements, t, context.host, context.preferences));
            return { edits, renameFilename: undefined, renameLocation: undefined };
        }
        return error((0, ts_js_1.getLocaleSpecificMessage)(ts_js_1.Diagnostics.Cannot_move_to_file_selected_file_is_invalid));
    },
});
function error(notApplicableReason) {
    return { edits: [], renameFilename: undefined, renameLocation: undefined, notApplicableReason };
}
function doChange(context, oldFile, targetFile, program, toMove, changes, host, preferences) {
    const checker = program.getTypeChecker();
    const isForNewFile = !host.fileExists(targetFile);
    const targetSourceFile = isForNewFile
        ? (0, ts_js_1.createFutureSourceFile)(targetFile, oldFile.externalModuleIndicator ? ts_js_1.ModuleKind.ESNext : oldFile.commonJsModuleIndicator ? ts_js_1.ModuleKind.CommonJS : undefined, program, host)
        : ts_js_1.Debug.checkDefined(program.getSourceFile(targetFile));
    const importAdderForOldFile = ts_js_1.codefix.createImportAdder(oldFile, context.program, context.preferences, context.host);
    const importAdderForNewFile = ts_js_1.codefix.createImportAdder(targetSourceFile, context.program, context.preferences, context.host);
    getNewStatementsAndRemoveFromOldFile(oldFile, targetSourceFile, getUsageInfo(oldFile, toMove.all, checker, isForNewFile ? undefined : getExistingLocals(targetSourceFile, toMove.all, checker)), changes, toMove, program, host, preferences, importAdderForNewFile, importAdderForOldFile);
    if (isForNewFile) {
        addNewFileToTsconfig(program, changes, oldFile.fileName, targetFile, (0, ts_js_1.hostGetCanonicalFileName)(host));
    }
}
/** @internal */
function getNewStatementsAndRemoveFromOldFile(oldFile, targetFile, usage, changes, toMove, program, host, preferences, importAdderForNewFile, importAdderForOldFile) {
    const checker = program.getTypeChecker();
    const prologueDirectives = (0, ts_js_1.takeWhile)(oldFile.statements, ts_js_1.isPrologueDirective);
    const useEsModuleSyntax = !(0, ts_js_1.fileShouldUseJavaScriptRequire)(targetFile.fileName, program, host, !!oldFile.commonJsModuleIndicator);
    const quotePreference = (0, ts_js_1.getQuotePreference)(oldFile, preferences);
    addImportsForMovedSymbols(usage.oldFileImportsFromTargetFile, targetFile.fileName, importAdderForOldFile, program);
    deleteUnusedOldImports(oldFile, toMove.all, usage.unusedImportsFromOldFile, importAdderForOldFile);
    importAdderForOldFile.writeFixes(changes, quotePreference);
    deleteMovedStatements(oldFile, toMove.ranges, changes);
    updateImportsInOtherFiles(changes, program, host, oldFile, usage.movedSymbols, targetFile.fileName, quotePreference);
    addExportsInOldFile(oldFile, usage.targetFileImportsFromOldFile, changes, useEsModuleSyntax);
    (0, ts_refactor_js_1.addTargetFileImports)(oldFile, usage.oldImportsNeededByTargetFile, usage.targetFileImportsFromOldFile, checker, program, importAdderForNewFile);
    if (!(0, ts_js_1.isFullSourceFile)(targetFile) && prologueDirectives.length) {
        // Ensure prologue directives come before imports
        changes.insertStatementsInNewFile(targetFile.fileName, prologueDirectives, oldFile);
    }
    importAdderForNewFile.writeFixes(changes, quotePreference);
    const body = addExports(oldFile, toMove.all, (0, ts_js_1.arrayFrom)(usage.oldFileImportsFromTargetFile.keys()), useEsModuleSyntax);
    if ((0, ts_js_1.isFullSourceFile)(targetFile) && targetFile.statements.length > 0) {
        moveStatementsToTargetFile(changes, program, body, targetFile, toMove);
    }
    else if ((0, ts_js_1.isFullSourceFile)(targetFile)) {
        changes.insertNodesAtEndOfFile(targetFile, body, /*blankLineBetween*/ false);
    }
    else {
        changes.insertStatementsInNewFile(targetFile.fileName, importAdderForNewFile.hasFixes() ? [ts_js_1.SyntaxKind.NewLineTrivia, ...body] : body, oldFile);
    }
}
/** @internal */
function addNewFileToTsconfig(program, changes, oldFileName, newFileNameWithExtension, getCanonicalFileName) {
    const cfg = program.getCompilerOptions().configFile;
    if (!cfg)
        return;
    const newFileAbsolutePath = (0, ts_js_1.normalizePath)((0, ts_js_1.combinePaths)(oldFileName, "..", newFileNameWithExtension));
    const newFilePath = (0, ts_js_1.getRelativePathFromFile)(cfg.fileName, newFileAbsolutePath, getCanonicalFileName);
    const cfgObject = cfg.statements[0] && (0, ts_js_1.tryCast)(cfg.statements[0].expression, ts_js_1.isObjectLiteralExpression);
    const filesProp = cfgObject && (0, ts_js_1.find)(cfgObject.properties, (prop) => (0, ts_js_1.isPropertyAssignment)(prop) && (0, ts_js_1.isStringLiteral)(prop.name) && prop.name.text === "files");
    if (filesProp && (0, ts_js_1.isArrayLiteralExpression)(filesProp.initializer)) {
        changes.insertNodeInListAfter(cfg, (0, ts_js_1.last)(filesProp.initializer.elements), ts_js_1.factory.createStringLiteral(newFilePath), filesProp.initializer.elements);
    }
}
function deleteMovedStatements(sourceFile, moved, changes) {
    for (const { first, afterLast } of moved) {
        changes.deleteNodeRangeExcludingEnd(sourceFile, first, afterLast);
    }
}
function deleteUnusedOldImports(oldFile, toMove, toDelete, importAdder) {
    for (const statement of oldFile.statements) {
        if ((0, ts_js_1.contains)(toMove, statement))
            continue;
        forEachImportInStatement(statement, i => {
            forEachAliasDeclarationInImportOrRequire(i, decl => {
                if (toDelete.has(decl.symbol)) {
                    importAdder.removeExistingImport(decl);
                }
            });
        });
    }
}
/** @internal */
function addExportsInOldFile(oldFile, targetFileImportsFromOldFile, changes, useEsModuleSyntax) {
    const markSeenTop = (0, ts_js_1.nodeSeenTracker)(); // Needed because multiple declarations may appear in `const x = 0, y = 1;`.
    targetFileImportsFromOldFile.forEach((_, symbol) => {
        if (!symbol.declarations) {
            return;
        }
        for (const decl of symbol.declarations) {
            if (!isTopLevelDeclaration(decl))
                continue;
            const name = nameOfTopLevelDeclaration(decl);
            if (!name)
                continue;
            const top = getTopLevelDeclarationStatement(decl);
            if (markSeenTop(top)) {
                addExportToChanges(oldFile, top, name, changes, useEsModuleSyntax);
            }
        }
    });
}
function updateImportsInOtherFiles(changes, program, host, oldFile, movedSymbols, targetFileName, quotePreference) {
    const checker = program.getTypeChecker();
    for (const sourceFile of program.getSourceFiles()) {
        if (sourceFile === oldFile)
            continue;
        for (const statement of sourceFile.statements) {
            forEachImportInStatement(statement, importNode => {
                if (checker.getSymbolAtLocation(moduleSpecifierFromImport(importNode)) !== oldFile.symbol)
                    return;
                const shouldMove = (name) => {
                    const symbol = (0, ts_js_1.isBindingElement)(name.parent)
                        ? (0, ts_js_1.getPropertySymbolFromBindingElement)(checker, name.parent)
                        : (0, ts_js_1.skipAlias)(checker.getSymbolAtLocation(name), checker);
                    return !!symbol && movedSymbols.has(symbol);
                };
                deleteUnusedImports(sourceFile, importNode, changes, shouldMove); // These will be changed to imports from the new file
                const pathToTargetFileWithExtension = (0, ts_js_1.resolvePath)((0, ts_js_1.getDirectoryPath)((0, ts_js_1.getNormalizedAbsolutePath)(oldFile.fileName, program.getCurrentDirectory())), targetFileName);
                // no self-imports
                if ((0, ts_js_1.getStringComparer)(!program.useCaseSensitiveFileNames())(pathToTargetFileWithExtension, sourceFile.fileName) === ts_js_1.Comparison.EqualTo)
                    return;
                const newModuleSpecifier = ts_js_1.moduleSpecifiers.getModuleSpecifier(program.getCompilerOptions(), sourceFile, sourceFile.fileName, pathToTargetFileWithExtension, (0, ts_js_1.createModuleSpecifierResolutionHost)(program, host));
                const newImportDeclaration = filterImport(importNode, (0, ts_js_1.makeStringLiteral)(newModuleSpecifier, quotePreference), shouldMove);
                if (newImportDeclaration)
                    changes.insertNodeAfter(sourceFile, statement, newImportDeclaration);
                const ns = getNamespaceLikeImport(importNode);
                if (ns)
                    updateNamespaceLikeImport(changes, sourceFile, checker, movedSymbols, newModuleSpecifier, ns, importNode, quotePreference);
            });
        }
    }
}
function getNamespaceLikeImport(node) {
    switch (node.kind) {
        case ts_js_1.SyntaxKind.ImportDeclaration:
            return node.importClause && node.importClause.namedBindings && node.importClause.namedBindings.kind === ts_js_1.SyntaxKind.NamespaceImport ?
                node.importClause.namedBindings.name : undefined;
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return node.name;
        case ts_js_1.SyntaxKind.VariableDeclaration:
            return (0, ts_js_1.tryCast)(node.name, ts_js_1.isIdentifier);
        default:
            return ts_js_1.Debug.assertNever(node, `Unexpected node kind ${node.kind}`);
    }
}
function updateNamespaceLikeImport(changes, sourceFile, checker, movedSymbols, newModuleSpecifier, oldImportId, oldImportNode, quotePreference) {
    const preferredNewNamespaceName = (0, ts_js_1.moduleSpecifierToValidIdentifier)(newModuleSpecifier, ts_js_1.ScriptTarget.ESNext);
    let needUniqueName = false;
    const toChange = [];
    ts_js_1.FindAllReferences.Core.eachSymbolReferenceInFile(oldImportId, checker, sourceFile, ref => {
        if (!(0, ts_js_1.isPropertyAccessExpression)(ref.parent))
            return;
        needUniqueName = needUniqueName || !!checker.resolveName(preferredNewNamespaceName, ref, ts_js_1.SymbolFlags.All, /*excludeGlobals*/ true);
        if (movedSymbols.has(checker.getSymbolAtLocation(ref.parent.name))) {
            toChange.push(ref);
        }
    });
    if (toChange.length) {
        const newNamespaceName = needUniqueName ? (0, ts_js_1.getUniqueName)(preferredNewNamespaceName, sourceFile) : preferredNewNamespaceName;
        for (const ref of toChange) {
            changes.replaceNode(sourceFile, ref, ts_js_1.factory.createIdentifier(newNamespaceName));
        }
        changes.insertNodeAfter(sourceFile, oldImportNode, updateNamespaceLikeImportNode(oldImportNode, preferredNewNamespaceName, newModuleSpecifier, quotePreference));
    }
}
function updateNamespaceLikeImportNode(node, newNamespaceName, newModuleSpecifier, quotePreference) {
    const newNamespaceId = ts_js_1.factory.createIdentifier(newNamespaceName);
    const newModuleString = (0, ts_js_1.makeStringLiteral)(newModuleSpecifier, quotePreference);
    switch (node.kind) {
        case ts_js_1.SyntaxKind.ImportDeclaration:
            return ts_js_1.factory.createImportDeclaration(
            /*modifiers*/ undefined, ts_js_1.factory.createImportClause(/*phaseModifier*/ undefined, /*name*/ undefined, ts_js_1.factory.createNamespaceImport(newNamespaceId)), newModuleString, 
            /*attributes*/ undefined);
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return ts_js_1.factory.createImportEqualsDeclaration(/*modifiers*/ undefined, /*isTypeOnly*/ false, newNamespaceId, ts_js_1.factory.createExternalModuleReference(newModuleString));
        case ts_js_1.SyntaxKind.VariableDeclaration:
            return ts_js_1.factory.createVariableDeclaration(newNamespaceId, /*exclamationToken*/ undefined, /*type*/ undefined, createRequireCall(newModuleString));
        default:
            return ts_js_1.Debug.assertNever(node, `Unexpected node kind ${node.kind}`);
    }
}
function createRequireCall(moduleSpecifier) {
    return ts_js_1.factory.createCallExpression(ts_js_1.factory.createIdentifier("require"), /*typeArguments*/ undefined, [moduleSpecifier]);
}
function moduleSpecifierFromImport(i) {
    return (i.kind === ts_js_1.SyntaxKind.ImportDeclaration ? i.moduleSpecifier
        : i.kind === ts_js_1.SyntaxKind.ImportEqualsDeclaration ? i.moduleReference.expression
            : i.initializer.arguments[0]);
}
function forEachImportInStatement(statement, cb) {
    if ((0, ts_js_1.isImportDeclaration)(statement)) {
        if ((0, ts_js_1.isStringLiteral)(statement.moduleSpecifier))
            cb(statement);
    }
    else if ((0, ts_js_1.isImportEqualsDeclaration)(statement)) {
        if ((0, ts_js_1.isExternalModuleReference)(statement.moduleReference) && (0, ts_js_1.isStringLiteralLike)(statement.moduleReference.expression)) {
            cb(statement);
        }
    }
    else if ((0, ts_js_1.isVariableStatement)(statement)) {
        for (const decl of statement.declarationList.declarations) {
            if (decl.initializer && (0, ts_js_1.isRequireCall)(decl.initializer, /*requireStringLiteralLikeArgument*/ true)) {
                cb(decl);
            }
        }
    }
}
function forEachAliasDeclarationInImportOrRequire(importOrRequire, cb) {
    if (importOrRequire.kind === ts_js_1.SyntaxKind.ImportDeclaration) {
        if (importOrRequire.importClause?.name) {
            cb(importOrRequire.importClause);
        }
        if (importOrRequire.importClause?.namedBindings?.kind === ts_js_1.SyntaxKind.NamespaceImport) {
            cb(importOrRequire.importClause.namedBindings);
        }
        if (importOrRequire.importClause?.namedBindings?.kind === ts_js_1.SyntaxKind.NamedImports) {
            for (const element of importOrRequire.importClause.namedBindings.elements) {
                cb(element);
            }
        }
    }
    else if (importOrRequire.kind === ts_js_1.SyntaxKind.ImportEqualsDeclaration) {
        cb(importOrRequire);
    }
    else if (importOrRequire.kind === ts_js_1.SyntaxKind.VariableDeclaration) {
        if (importOrRequire.name.kind === ts_js_1.SyntaxKind.Identifier) {
            cb(importOrRequire);
        }
        else if (importOrRequire.name.kind === ts_js_1.SyntaxKind.ObjectBindingPattern) {
            for (const element of importOrRequire.name.elements) {
                if ((0, ts_js_1.isIdentifier)(element.name)) {
                    cb(element);
                }
            }
        }
    }
}
/** @internal */
function addImportsForMovedSymbols(symbols, targetFileName, importAdder, program) {
    for (const [symbol, isValidTypeOnlyUseSite] of symbols) {
        const symbolName = (0, ts_js_1.getNameForExportedSymbol)(symbol, (0, ts_js_1.getEmitScriptTarget)(program.getCompilerOptions()));
        const exportKind = symbol.name === "default" && symbol.parent ? ts_js_1.ExportKind.Default : ts_js_1.ExportKind.Named;
        importAdder.addImportForNonExistentExport(symbolName, targetFileName, exportKind, symbol.flags, isValidTypeOnlyUseSite);
    }
}
function makeVariableStatement(name, type, initializer, flags = ts_js_1.NodeFlags.Const) {
    return ts_js_1.factory.createVariableStatement(/*modifiers*/ undefined, ts_js_1.factory.createVariableDeclarationList([ts_js_1.factory.createVariableDeclaration(name, /*exclamationToken*/ undefined, type, initializer)], flags));
}
function addExports(sourceFile, toMove, needExport, useEs6Exports) {
    return (0, ts_js_1.flatMap)(toMove, statement => {
        if (isTopLevelDeclarationStatement(statement) &&
            !isExported(sourceFile, statement, useEs6Exports) &&
            forEachTopLevelDeclaration(statement, d => needExport.includes(ts_js_1.Debug.checkDefined((0, ts_js_1.tryCast)(d, ts_js_1.canHaveSymbol)?.symbol)))) {
            const exports = addExport((0, ts_js_1.getSynthesizedDeepClone)(statement), useEs6Exports);
            if (exports)
                return exports;
        }
        return (0, ts_js_1.getSynthesizedDeepClone)(statement);
    });
}
function isExported(sourceFile, decl, useEs6Exports, name) {
    if (useEs6Exports) {
        return !(0, ts_js_1.isExpressionStatement)(decl) && (0, ts_js_1.hasSyntacticModifier)(decl, ts_js_1.ModifierFlags.Export) || !!(name && sourceFile.symbol && sourceFile.symbol.exports?.has(name.escapedText));
    }
    return !!sourceFile.symbol && !!sourceFile.symbol.exports &&
        getNamesToExportInCommonJS(decl).some(name => sourceFile.symbol.exports.has((0, ts_js_1.escapeLeadingUnderscores)(name)));
}
function deleteUnusedImports(sourceFile, importDecl, changes, isUnused) {
    if (importDecl.kind === ts_js_1.SyntaxKind.ImportDeclaration && importDecl.importClause) {
        const { name, namedBindings } = importDecl.importClause;
        if ((!name || isUnused(name)) && (!namedBindings || namedBindings.kind === ts_js_1.SyntaxKind.NamedImports && namedBindings.elements.length !== 0 && namedBindings.elements.every(e => isUnused(e.name)))) {
            return changes.delete(sourceFile, importDecl);
        }
    }
    forEachAliasDeclarationInImportOrRequire(importDecl, i => {
        if (i.name && (0, ts_js_1.isIdentifier)(i.name) && isUnused(i.name)) {
            changes.delete(sourceFile, i);
        }
    });
}
function isTopLevelDeclarationStatement(node) {
    ts_js_1.Debug.assert((0, ts_js_1.isSourceFile)(node.parent), "Node parent should be a SourceFile");
    return isNonVariableTopLevelDeclaration(node) || (0, ts_js_1.isVariableStatement)(node);
}
function addExport(decl, useEs6Exports) {
    return useEs6Exports ? [addEs6Export(decl)] : addCommonjsExport(decl);
}
function addEs6Export(d) {
    const modifiers = (0, ts_js_1.canHaveModifiers)(d) ? (0, ts_js_1.concatenate)([ts_js_1.factory.createModifier(ts_js_1.SyntaxKind.ExportKeyword)], (0, ts_js_1.getModifiers)(d)) : undefined;
    switch (d.kind) {
        case ts_js_1.SyntaxKind.FunctionDeclaration:
            return ts_js_1.factory.updateFunctionDeclaration(d, modifiers, d.asteriskToken, d.name, d.typeParameters, d.parameters, d.type, d.body);
        case ts_js_1.SyntaxKind.ClassDeclaration:
            const decorators = (0, ts_js_1.canHaveDecorators)(d) ? (0, ts_js_1.getDecorators)(d) : undefined;
            return ts_js_1.factory.updateClassDeclaration(d, (0, ts_js_1.concatenate)(decorators, modifiers), d.name, d.typeParameters, d.heritageClauses, d.members);
        case ts_js_1.SyntaxKind.VariableStatement:
            return ts_js_1.factory.updateVariableStatement(d, modifiers, d.declarationList);
        case ts_js_1.SyntaxKind.ModuleDeclaration:
            return ts_js_1.factory.updateModuleDeclaration(d, modifiers, d.name, d.body);
        case ts_js_1.SyntaxKind.EnumDeclaration:
            return ts_js_1.factory.updateEnumDeclaration(d, modifiers, d.name, d.members);
        case ts_js_1.SyntaxKind.TypeAliasDeclaration:
            return ts_js_1.factory.updateTypeAliasDeclaration(d, modifiers, d.name, d.typeParameters, d.type);
        case ts_js_1.SyntaxKind.InterfaceDeclaration:
            return ts_js_1.factory.updateInterfaceDeclaration(d, modifiers, d.name, d.typeParameters, d.heritageClauses, d.members);
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return ts_js_1.factory.updateImportEqualsDeclaration(d, modifiers, d.isTypeOnly, d.name, d.moduleReference);
        case ts_js_1.SyntaxKind.ExpressionStatement:
            // Shouldn't try to add 'export' keyword to `exports.x = ...`
            return ts_js_1.Debug.fail();
        default:
            return ts_js_1.Debug.assertNever(d, `Unexpected declaration kind ${d.kind}`);
    }
}
function addCommonjsExport(decl) {
    return [decl, ...getNamesToExportInCommonJS(decl).map(createExportAssignment)];
}
/** Creates `exports.x = x;` */
function createExportAssignment(name) {
    return ts_js_1.factory.createExpressionStatement(ts_js_1.factory.createBinaryExpression(ts_js_1.factory.createPropertyAccessExpression(ts_js_1.factory.createIdentifier("exports"), ts_js_1.factory.createIdentifier(name)), ts_js_1.SyntaxKind.EqualsToken, ts_js_1.factory.createIdentifier(name)));
}
function getNamesToExportInCommonJS(decl) {
    switch (decl.kind) {
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.ClassDeclaration:
            return [decl.name.text]; // TODO: GH#18217
        case ts_js_1.SyntaxKind.VariableStatement:
            return (0, ts_js_1.mapDefined)(decl.declarationList.declarations, d => (0, ts_js_1.isIdentifier)(d.name) ? d.name.text : undefined);
        case ts_js_1.SyntaxKind.ModuleDeclaration:
        case ts_js_1.SyntaxKind.EnumDeclaration:
        case ts_js_1.SyntaxKind.TypeAliasDeclaration:
        case ts_js_1.SyntaxKind.InterfaceDeclaration:
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return ts_js_1.emptyArray;
        case ts_js_1.SyntaxKind.ExpressionStatement:
            // Shouldn't try to add 'export' keyword to `exports.x = ...`
            return ts_js_1.Debug.fail("Can't export an ExpressionStatement");
        default:
            return ts_js_1.Debug.assertNever(decl, `Unexpected decl kind ${decl.kind}`);
    }
}
function filterImport(i, moduleSpecifier, keep) {
    switch (i.kind) {
        case ts_js_1.SyntaxKind.ImportDeclaration: {
            const clause = i.importClause;
            if (!clause)
                return undefined;
            const defaultImport = clause.name && keep(clause.name) ? clause.name : undefined;
            const namedBindings = clause.namedBindings && filterNamedBindings(clause.namedBindings, keep);
            return defaultImport || namedBindings
                ? ts_js_1.factory.createImportDeclaration(/*modifiers*/ undefined, ts_js_1.factory.createImportClause(clause.phaseModifier, defaultImport, namedBindings), (0, ts_js_1.getSynthesizedDeepClone)(moduleSpecifier), /*attributes*/ undefined)
                : undefined;
        }
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return keep(i.name) ? i : undefined;
        case ts_js_1.SyntaxKind.VariableDeclaration: {
            const name = filterBindingName(i.name, keep);
            return name ? makeVariableStatement(name, i.type, createRequireCall(moduleSpecifier), i.parent.flags) : undefined;
        }
        default:
            return ts_js_1.Debug.assertNever(i, `Unexpected import kind ${i.kind}`);
    }
}
function filterNamedBindings(namedBindings, keep) {
    if (namedBindings.kind === ts_js_1.SyntaxKind.NamespaceImport) {
        return keep(namedBindings.name) ? namedBindings : undefined;
    }
    else {
        const newElements = namedBindings.elements.filter(e => keep(e.name));
        return newElements.length ? ts_js_1.factory.createNamedImports(newElements) : undefined;
    }
}
function filterBindingName(name, keep) {
    switch (name.kind) {
        case ts_js_1.SyntaxKind.Identifier:
            return keep(name) ? name : undefined;
        case ts_js_1.SyntaxKind.ArrayBindingPattern:
            return name;
        case ts_js_1.SyntaxKind.ObjectBindingPattern: {
            // We can't handle nested destructurings or property names well here, so just copy them all.
            const newElements = name.elements.filter(prop => prop.propertyName || !(0, ts_js_1.isIdentifier)(prop.name) || keep(prop.name));
            return newElements.length ? ts_js_1.factory.createObjectBindingPattern(newElements) : undefined;
        }
    }
}
function nameOfTopLevelDeclaration(d) {
    return (0, ts_js_1.isExpressionStatement)(d) ? (0, ts_js_1.tryCast)(d.expression.left.name, ts_js_1.isIdentifier) : (0, ts_js_1.tryCast)(d.name, ts_js_1.isIdentifier);
}
function getTopLevelDeclarationStatement(d) {
    switch (d.kind) {
        case ts_js_1.SyntaxKind.VariableDeclaration:
            return d.parent.parent;
        case ts_js_1.SyntaxKind.BindingElement:
            return getTopLevelDeclarationStatement((0, ts_js_1.cast)(d.parent.parent, (p) => (0, ts_js_1.isVariableDeclaration)(p) || (0, ts_js_1.isBindingElement)(p)));
        default:
            return d;
    }
}
function addExportToChanges(sourceFile, decl, name, changes, useEs6Exports) {
    if (isExported(sourceFile, decl, useEs6Exports, name))
        return;
    if (useEs6Exports) {
        if (!(0, ts_js_1.isExpressionStatement)(decl))
            changes.insertExportModifier(sourceFile, decl);
    }
    else {
        const names = getNamesToExportInCommonJS(decl);
        if (names.length !== 0)
            changes.insertNodesAfter(sourceFile, decl, names.map(createExportAssignment));
    }
}
/** @internal */
function createNewFileName(oldFile, program, host, toMove) {
    const checker = program.getTypeChecker();
    if (toMove) {
        const usage = getUsageInfo(oldFile, toMove.all, checker);
        const currentDirectory = (0, ts_js_1.getDirectoryPath)(oldFile.fileName);
        const extension = (0, ts_js_1.extensionFromPath)(oldFile.fileName);
        const newFileName = (0, ts_js_1.combinePaths)(
        // new file is always placed in the same directory as the old file
        currentDirectory, 
        // ensures the filename computed below isn't already taken
        makeUniqueFilename(
        // infers a name for the new file from the symbols being moved
        inferNewFileName(usage.oldFileImportsFromTargetFile, usage.movedSymbols), extension, currentDirectory, host))
            // new file has same extension as old file
            + extension;
        return newFileName;
    }
    return "";
}
function getRangeToMove(context) {
    const { file } = context;
    const range = (0, ts_js_1.createTextRangeFromSpan)((0, ts_js_1.getRefactorContextSpan)(context));
    const { statements } = file;
    let startNodeIndex = (0, ts_js_1.findIndex)(statements, s => s.end > range.pos);
    if (startNodeIndex === -1)
        return undefined;
    const startStatement = statements[startNodeIndex];
    const overloadRangeToMove = getOverloadRangeToMove(file, startStatement);
    if (overloadRangeToMove) {
        startNodeIndex = overloadRangeToMove.start;
    }
    let endNodeIndex = (0, ts_js_1.findIndex)(statements, s => s.end >= range.end, startNodeIndex);
    /**
     * [|const a = 2;
     * function foo() {
     * }
     * |]
     */
    if (endNodeIndex !== -1 && range.end <= statements[endNodeIndex].getStart()) {
        endNodeIndex--;
    }
    const endingOverloadRangeToMove = getOverloadRangeToMove(file, statements[endNodeIndex]);
    if (endingOverloadRangeToMove) {
        endNodeIndex = endingOverloadRangeToMove.end;
    }
    return {
        toMove: statements.slice(startNodeIndex, endNodeIndex === -1 ? statements.length : endNodeIndex + 1),
        afterLast: endNodeIndex === -1 ? undefined : statements[endNodeIndex + 1],
    };
}
/** @internal */
function getStatementsToMove(context) {
    const rangeToMove = getRangeToMove(context);
    if (rangeToMove === undefined)
        return undefined;
    const all = [];
    const ranges = [];
    const { toMove, afterLast } = rangeToMove;
    (0, ts_js_1.getRangesWhere)(toMove, isAllowedStatementToMove, (start, afterEndIndex) => {
        for (let i = start; i < afterEndIndex; i++)
            all.push(toMove[i]);
        ranges.push({ first: toMove[start], afterLast });
    });
    return all.length === 0 ? undefined : { all, ranges };
}
/** @internal */
function containsJsx(statements) {
    return (0, ts_js_1.find)(statements, statement => !!(statement.transformFlags & ts_js_1.TransformFlags.ContainsJsx));
}
function isAllowedStatementToMove(statement) {
    // Filters imports and prologue directives out of the range of statements to move.
    // Imports will be copied to the new file anyway, and may still be needed in the old file.
    // Prologue directives will be copied to the new file and should be left in the old file.
    return !isPureImport(statement) && !(0, ts_js_1.isPrologueDirective)(statement);
}
function isPureImport(node) {
    switch (node.kind) {
        case ts_js_1.SyntaxKind.ImportDeclaration:
            return true;
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return !(0, ts_js_1.hasSyntacticModifier)(node, ts_js_1.ModifierFlags.Export);
        case ts_js_1.SyntaxKind.VariableStatement:
            return node.declarationList.declarations.every(d => !!d.initializer && (0, ts_js_1.isRequireCall)(d.initializer, /*requireStringLiteralLikeArgument*/ true));
        default:
            return false;
    }
}
/** @internal */
function getUsageInfo(oldFile, toMove, checker, existingTargetLocals = new Set(), enclosingRange) {
    const movedSymbols = new Set();
    const oldImportsNeededByTargetFile = new Map();
    const targetFileImportsFromOldFile = new Map();
    const jsxNamespaceSymbol = getJsxNamespaceSymbol(containsJsx(toMove));
    if (jsxNamespaceSymbol) { // Might not exist (e.g. in non-compiling code)
        oldImportsNeededByTargetFile.set(jsxNamespaceSymbol, [false, (0, ts_js_1.tryCast)(jsxNamespaceSymbol.declarations?.[0], (d) => (0, ts_js_1.isImportSpecifier)(d) || (0, ts_js_1.isImportClause)(d) || (0, ts_js_1.isNamespaceImport)(d) || (0, ts_js_1.isImportEqualsDeclaration)(d) || (0, ts_js_1.isBindingElement)(d) || (0, ts_js_1.isVariableDeclaration)(d))]);
    }
    for (const statement of toMove) {
        forEachTopLevelDeclaration(statement, decl => {
            movedSymbols.add(ts_js_1.Debug.checkDefined((0, ts_js_1.isExpressionStatement)(decl) ? checker.getSymbolAtLocation(decl.expression.left) : decl.symbol, "Need a symbol here"));
        });
    }
    const unusedImportsFromOldFile = new Set();
    for (const statement of toMove) {
        forEachReference(statement, checker, enclosingRange, (symbol, isValidTypeOnlyUseSite) => {
            if (!(0, ts_js_1.some)(symbol.declarations)) {
                return;
            }
            if (existingTargetLocals.has((0, ts_js_1.skipAlias)(symbol, checker))) {
                unusedImportsFromOldFile.add(symbol);
                return;
            }
            const importedDeclaration = (0, ts_js_1.find)(symbol.declarations, isInImport);
            if (importedDeclaration) {
                const prevIsTypeOnly = oldImportsNeededByTargetFile.get(symbol);
                oldImportsNeededByTargetFile.set(symbol, [
                    prevIsTypeOnly === undefined ? isValidTypeOnlyUseSite : prevIsTypeOnly && isValidTypeOnlyUseSite,
                    (0, ts_js_1.tryCast)(importedDeclaration, (d) => (0, ts_js_1.isImportSpecifier)(d) || (0, ts_js_1.isImportClause)(d) || (0, ts_js_1.isNamespaceImport)(d) || (0, ts_js_1.isImportEqualsDeclaration)(d) || (0, ts_js_1.isBindingElement)(d) || (0, ts_js_1.isVariableDeclaration)(d)),
                ]);
            }
            else if (!movedSymbols.has(symbol) && (0, ts_js_1.every)(symbol.declarations, decl => isTopLevelDeclaration(decl) && sourceFileOfTopLevelDeclaration(decl) === oldFile)) {
                targetFileImportsFromOldFile.set(symbol, isValidTypeOnlyUseSite);
            }
        });
    }
    for (const unusedImport of oldImportsNeededByTargetFile.keys()) {
        unusedImportsFromOldFile.add(unusedImport);
    }
    const oldFileImportsFromTargetFile = new Map();
    for (const statement of oldFile.statements) {
        if ((0, ts_js_1.contains)(toMove, statement))
            continue;
        // jsxNamespaceSymbol will only be set iff it is in oldImportsNeededByTargetFile.
        if (jsxNamespaceSymbol && !!(statement.transformFlags & ts_js_1.TransformFlags.ContainsJsx)) {
            unusedImportsFromOldFile.delete(jsxNamespaceSymbol);
        }
        forEachReference(statement, checker, enclosingRange, (symbol, isValidTypeOnlyUseSite) => {
            if (movedSymbols.has(symbol))
                oldFileImportsFromTargetFile.set(symbol, isValidTypeOnlyUseSite);
            unusedImportsFromOldFile.delete(symbol);
        });
    }
    return { movedSymbols, targetFileImportsFromOldFile, oldFileImportsFromTargetFile, oldImportsNeededByTargetFile, unusedImportsFromOldFile };
    function getJsxNamespaceSymbol(containsJsx) {
        if (containsJsx === undefined) {
            return undefined;
        }
        const jsxNamespace = checker.getJsxNamespace(containsJsx);
        // Strictly speaking, this could resolve to a symbol other than the JSX namespace.
        // This will produce erroneous output (probably, an incorrectly copied import) but
        // is expected to be very rare and easily reversible.
        const jsxNamespaceSymbol = checker.resolveName(jsxNamespace, containsJsx, ts_js_1.SymbolFlags.Namespace, /*excludeGlobals*/ true);
        return !!jsxNamespaceSymbol && (0, ts_js_1.some)(jsxNamespaceSymbol.declarations, isInImport)
            ? jsxNamespaceSymbol
            : undefined;
    }
}
function makeUniqueFilename(proposedFilename, extension, inDirectory, host) {
    let newFilename = proposedFilename;
    for (let i = 1;; i++) {
        const name = (0, ts_js_1.combinePaths)(inDirectory, newFilename + extension);
        if (!host.fileExists(name))
            return newFilename;
        newFilename = `${proposedFilename}.${i}`;
    }
}
function inferNewFileName(importsFromNewFile, movedSymbols) {
    return (0, ts_js_1.forEachKey)(importsFromNewFile, ts_js_1.symbolNameNoDefault) || (0, ts_js_1.forEachKey)(movedSymbols, ts_js_1.symbolNameNoDefault) || "newFile";
}
function forEachReference(node, checker, enclosingRange, onReference) {
    node.forEachChild(function cb(node) {
        if ((0, ts_js_1.isIdentifier)(node) && !(0, ts_js_1.isDeclarationName)(node)) {
            if (enclosingRange && !(0, ts_js_1.rangeContainsRange)(enclosingRange, node)) {
                return;
            }
            const sym = checker.getSymbolAtLocation(node);
            if (sym)
                onReference(sym, (0, ts_js_1.isValidTypeOnlyAliasUseSite)(node));
        }
        else {
            node.forEachChild(cb);
        }
    });
}
function forEachTopLevelDeclaration(statement, cb) {
    switch (statement.kind) {
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.ClassDeclaration:
        case ts_js_1.SyntaxKind.ModuleDeclaration:
        case ts_js_1.SyntaxKind.EnumDeclaration:
        case ts_js_1.SyntaxKind.TypeAliasDeclaration:
        case ts_js_1.SyntaxKind.InterfaceDeclaration:
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return cb(statement);
        case ts_js_1.SyntaxKind.VariableStatement:
            return (0, ts_js_1.firstDefined)(statement.declarationList.declarations, decl => forEachTopLevelDeclarationInBindingName(decl.name, cb));
        case ts_js_1.SyntaxKind.ExpressionStatement: {
            const { expression } = statement;
            return (0, ts_js_1.isBinaryExpression)(expression) && (0, ts_js_1.getAssignmentDeclarationKind)(expression) === ts_js_1.AssignmentDeclarationKind.ExportsProperty
                ? cb(statement)
                : undefined;
        }
    }
}
/** @internal */
function isInImport(decl) {
    switch (decl.kind) {
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
        case ts_js_1.SyntaxKind.ImportSpecifier:
        case ts_js_1.SyntaxKind.ImportClause:
        case ts_js_1.SyntaxKind.NamespaceImport:
            return true;
        case ts_js_1.SyntaxKind.VariableDeclaration:
            return isVariableDeclarationInImport(decl);
        case ts_js_1.SyntaxKind.BindingElement:
            return (0, ts_js_1.isVariableDeclaration)(decl.parent.parent) && isVariableDeclarationInImport(decl.parent.parent);
        default:
            return false;
    }
}
function isVariableDeclarationInImport(decl) {
    return (0, ts_js_1.isSourceFile)(decl.parent.parent.parent) &&
        !!decl.initializer && (0, ts_js_1.isRequireCall)(decl.initializer, /*requireStringLiteralLikeArgument*/ true);
}
function isTopLevelDeclaration(node) {
    return isNonVariableTopLevelDeclaration(node) && (0, ts_js_1.isSourceFile)(node.parent) || (0, ts_js_1.isVariableDeclaration)(node) && (0, ts_js_1.isSourceFile)(node.parent.parent.parent);
}
function sourceFileOfTopLevelDeclaration(node) {
    return (0, ts_js_1.isVariableDeclaration)(node) ? node.parent.parent.parent : node.parent;
}
function forEachTopLevelDeclarationInBindingName(name, cb) {
    switch (name.kind) {
        case ts_js_1.SyntaxKind.Identifier:
            return cb((0, ts_js_1.cast)(name.parent, (x) => (0, ts_js_1.isVariableDeclaration)(x) || (0, ts_js_1.isBindingElement)(x)));
        case ts_js_1.SyntaxKind.ArrayBindingPattern:
        case ts_js_1.SyntaxKind.ObjectBindingPattern:
            return (0, ts_js_1.firstDefined)(name.elements, em => (0, ts_js_1.isOmittedExpression)(em) ? undefined : forEachTopLevelDeclarationInBindingName(em.name, cb));
        default:
            return ts_js_1.Debug.assertNever(name, `Unexpected name kind ${name.kind}`);
    }
}
function isNonVariableTopLevelDeclaration(node) {
    switch (node.kind) {
        case ts_js_1.SyntaxKind.FunctionDeclaration:
        case ts_js_1.SyntaxKind.ClassDeclaration:
        case ts_js_1.SyntaxKind.ModuleDeclaration:
        case ts_js_1.SyntaxKind.EnumDeclaration:
        case ts_js_1.SyntaxKind.TypeAliasDeclaration:
        case ts_js_1.SyntaxKind.InterfaceDeclaration:
        case ts_js_1.SyntaxKind.ImportEqualsDeclaration:
            return true;
        default:
            return false;
    }
}
function moveStatementsToTargetFile(changes, program, statements, targetFile, toMove) {
    const removedExports = new Set();
    const targetExports = targetFile.symbol?.exports;
    if (targetExports) {
        const checker = program.getTypeChecker();
        const targetToSourceExports = new Map();
        for (const node of toMove.all) {
            if (isTopLevelDeclarationStatement(node) && (0, ts_js_1.hasSyntacticModifier)(node, ts_js_1.ModifierFlags.Export)) {
                forEachTopLevelDeclaration(node, declaration => {
                    const targetDeclarations = (0, ts_js_1.canHaveSymbol)(declaration) ? targetExports.get(declaration.symbol.escapedName)?.declarations : undefined;
                    const exportDeclaration = (0, ts_js_1.firstDefined)(targetDeclarations, d => (0, ts_js_1.isExportDeclaration)(d) ? d :
                        (0, ts_js_1.isExportSpecifier)(d) ? (0, ts_js_1.tryCast)(d.parent.parent, ts_js_1.isExportDeclaration) : undefined);
                    if (exportDeclaration && exportDeclaration.moduleSpecifier) {
                        targetToSourceExports.set(exportDeclaration, (targetToSourceExports.get(exportDeclaration) || new Set()).add(declaration));
                    }
                });
            }
        }
        for (const [exportDeclaration, topLevelDeclarations] of (0, ts_js_1.arrayFrom)(targetToSourceExports)) {
            if (exportDeclaration.exportClause && (0, ts_js_1.isNamedExports)(exportDeclaration.exportClause) && (0, ts_js_1.length)(exportDeclaration.exportClause.elements)) {
                const elements = exportDeclaration.exportClause.elements;
                const updatedElements = (0, ts_js_1.filter)(elements, elem => (0, ts_js_1.find)((0, ts_js_1.skipAlias)(elem.symbol, checker).declarations, d => isTopLevelDeclaration(d) && topLevelDeclarations.has(d)) === undefined);
                if ((0, ts_js_1.length)(updatedElements) === 0) {
                    changes.deleteNode(targetFile, exportDeclaration);
                    removedExports.add(exportDeclaration);
                    continue;
                }
                if ((0, ts_js_1.length)(updatedElements) < (0, ts_js_1.length)(elements)) {
                    changes.replaceNode(targetFile, exportDeclaration, ts_js_1.factory.updateExportDeclaration(exportDeclaration, exportDeclaration.modifiers, exportDeclaration.isTypeOnly, ts_js_1.factory.updateNamedExports(exportDeclaration.exportClause, ts_js_1.factory.createNodeArray(updatedElements, elements.hasTrailingComma)), exportDeclaration.moduleSpecifier, exportDeclaration.attributes));
                }
            }
        }
    }
    const lastReExport = (0, ts_js_1.findLast)(targetFile.statements, n => (0, ts_js_1.isExportDeclaration)(n) && !!n.moduleSpecifier && !removedExports.has(n));
    if (lastReExport) {
        changes.insertNodesBefore(targetFile, lastReExport, statements, /*blankLineBetween*/ true);
    }
    else {
        changes.insertNodesAfter(targetFile, targetFile.statements[targetFile.statements.length - 1], statements);
    }
}
function getOverloadRangeToMove(sourceFile, statement) {
    if ((0, ts_js_1.isFunctionLikeDeclaration)(statement)) {
        const declarations = statement.symbol.declarations;
        if (declarations === undefined || (0, ts_js_1.length)(declarations) <= 1 || !(0, ts_js_1.contains)(declarations, statement)) {
            return undefined;
        }
        const firstDecl = declarations[0];
        const lastDecl = declarations[(0, ts_js_1.length)(declarations) - 1];
        const statementsToMove = (0, ts_js_1.mapDefined)(declarations, d => (0, ts_js_1.getSourceFileOfNode)(d) === sourceFile && (0, ts_js_1.isStatement)(d) ? d : undefined);
        const end = (0, ts_js_1.findIndex)(sourceFile.statements, s => s.end >= lastDecl.end);
        const start = (0, ts_js_1.findIndex)(sourceFile.statements, s => s.end >= firstDecl.end);
        return { toMove: statementsToMove, start, end };
    }
    return undefined;
}
/** @internal */
function getExistingLocals(sourceFile, statements, checker) {
    const existingLocals = new Set();
    for (const moduleSpecifier of sourceFile.imports) {
        const declaration = (0, ts_js_1.importFromModuleSpecifier)(moduleSpecifier);
        if ((0, ts_js_1.isImportDeclaration)(declaration) && declaration.importClause &&
            declaration.importClause.namedBindings && (0, ts_js_1.isNamedImports)(declaration.importClause.namedBindings)) {
            for (const e of declaration.importClause.namedBindings.elements) {
                const symbol = checker.getSymbolAtLocation(e.propertyName || e.name);
                if (symbol) {
                    existingLocals.add((0, ts_js_1.skipAlias)(symbol, checker));
                }
            }
        }
        if ((0, ts_js_1.isVariableDeclarationInitializedToRequire)(declaration.parent) && (0, ts_js_1.isObjectBindingPattern)(declaration.parent.name)) {
            for (const e of declaration.parent.name.elements) {
                const symbol = checker.getSymbolAtLocation(e.propertyName || e.name);
                if (symbol) {
                    existingLocals.add((0, ts_js_1.skipAlias)(symbol, checker));
                }
            }
        }
    }
    for (const statement of statements) {
        forEachReference(statement, checker, /*enclosingRange*/ undefined, s => {
            const symbol = (0, ts_js_1.skipAlias)(s, checker);
            if (symbol.valueDeclaration && (0, ts_js_1.getSourceFileOfNode)(symbol.valueDeclaration).path === sourceFile.path) {
                existingLocals.add(symbol);
            }
        });
    }
    return existingLocals;
}
