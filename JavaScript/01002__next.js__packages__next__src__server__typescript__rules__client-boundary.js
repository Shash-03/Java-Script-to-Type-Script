"use strict";
// This module provides intellisense for all components that has the `"use client"` directive.
Object.defineProperty(exports, "__esModule", { value: true });
const constant_1 = require("../constant");
const utils_1 = require("../utils");
const clientBoundary = {
    getSemanticDiagnosticsForExportVariableStatement(source, node) {
        const ts = (0, utils_1.getTs)();
        const diagnostics = [];
        if (ts.isVariableDeclarationList(node.declarationList)) {
            for (const declaration of node.declarationList.declarations) {
                const initializer = declaration.initializer;
                if (initializer && ts.isArrowFunction(initializer)) {
                    diagnostics.push(...clientBoundary.getSemanticDiagnosticsForFunctionExport(source, initializer));
                }
            }
        }
        return diagnostics;
    },
    getSemanticDiagnosticsForFunctionExport(source, node) {
        const ts = (0, utils_1.getTs)();
        const typeChecker = (0, utils_1.getTypeChecker)();
        if (!typeChecker)
            return [];
        const diagnostics = [];
        const isErrorFile = /[\\/]error\.tsx?$/.test(source.fileName);
        const isGlobalErrorFile = /[\\/]global-error\.tsx?$/.test(source.fileName);
        const props = node.parameters?.[0];
        if (props) {
            const propsType = typeChecker.getTypeAtLocation(props);
            const typeNode = propsType.symbol?.getDeclarations()?.[0];
            if (typeNode && ts.isTypeLiteralNode(typeNode)) {
                for (const member of typeNode.members) {
                    if (ts.isPropertySignature(member)) {
                        const propName = member.name.getText();
                        const propType = member.type;
                        if (propType) {
                            const propTypeInfo = typeChecker.getTypeAtLocation(propType);
                            const typeDeclarationNode = propTypeInfo.symbol?.getDeclarations()?.[0];
                            if (typeDeclarationNode) {
                                if (ts.isFunctionTypeNode(typeDeclarationNode) ||
                                    // someFunc(): void
                                    ts.isMethodSignature(typeDeclarationNode)) {
                                    // By convention, props named "action" can accept functions since we
                                    // assume these are Server Actions. Structurally, there's no
                                    // difference between a Server Action and a normal function until
                                    // TypeScript exposes directives in the type of a function. This
                                    // will miss accidentally passing normal functions but a false
                                    // negative is better than a false positive given how frequent the
                                    // false-positive would be.
                                    const maybeServerAction = propName === 'action' || /.+Action$/.test(propName);
                                    // There's a special case for the error file that the `reset` prop
                                    // is allowed to be a function:
                                    // https://github.com/vercel/next.js/issues/46573
                                    const isErrorReset = (isErrorFile || isGlobalErrorFile) && propName === 'reset';
                                    if (!maybeServerAction && !isErrorReset) {
                                        diagnostics.push({
                                            file: source,
                                            category: ts.DiagnosticCategory.Warning,
                                            code: constant_1.NEXT_TS_ERRORS.INVALID_CLIENT_ENTRY_PROP,
                                            messageText: `Props must be serializable for components in the "use client" entry file. ` +
                                                `"${propName}" is a function that's not a Server Action. ` +
                                                `Rename "${propName}" either to "action" or have its name end with "Action" e.g. "${propName}Action" to indicate it is a Server Action.`,
                                            start: propType.getStart(),
                                            length: propType.getWidth(),
                                        });
                                    }
                                }
                                else if (
                                // Show warning for not serializable props.
                                ts.isConstructorTypeNode(typeDeclarationNode) ||
                                    ts.isClassDeclaration(typeDeclarationNode)) {
                                    diagnostics.push({
                                        file: source,
                                        category: ts.DiagnosticCategory.Warning,
                                        code: constant_1.NEXT_TS_ERRORS.INVALID_CLIENT_ENTRY_PROP,
                                        messageText: `Props must be serializable for components in the "use client" entry file, "${propName}" is invalid.`,
                                        start: propType.getStart(),
                                        length: propType.getWidth(),
                                    });
                                }
                            }
                        }
                    }
                }
            }
        }
        return diagnostics;
    },
};
exports.default = clientBoundary;
