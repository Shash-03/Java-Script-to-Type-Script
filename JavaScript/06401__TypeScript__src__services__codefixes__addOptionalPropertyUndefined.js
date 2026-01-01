"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const addOptionalPropertyUndefined = "addOptionalPropertyUndefined";
const errorCodes = [
    ts_js_1.Diagnostics.Type_0_is_not_assignable_to_type_1_with_exactOptionalPropertyTypes_Colon_true_Consider_adding_undefined_to_the_type_of_the_target.code,
    ts_js_1.Diagnostics.Type_0_is_not_assignable_to_type_1_with_exactOptionalPropertyTypes_Colon_true_Consider_adding_undefined_to_the_types_of_the_target_s_properties.code,
    ts_js_1.Diagnostics.Argument_of_type_0_is_not_assignable_to_parameter_of_type_1_with_exactOptionalPropertyTypes_Colon_true_Consider_adding_undefined_to_the_types_of_the_target_s_properties.code,
];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions(context) {
        const typeChecker = context.program.getTypeChecker();
        const toAdd = getPropertiesToAdd(context.sourceFile, context.span, typeChecker);
        if (!toAdd.length) {
            return undefined;
        }
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => addUndefinedToOptionalProperty(t, toAdd));
        return [(0, ts_codefix_js_1.createCodeFixActionWithoutFixAll)(addOptionalPropertyUndefined, changes, ts_js_1.Diagnostics.Add_undefined_to_optional_property_type)];
    },
    fixIds: [addOptionalPropertyUndefined],
});
function getPropertiesToAdd(file, span, checker) {
    const sourceTarget = getSourceTarget((0, ts_js_1.getFixableErrorSpanExpression)(file, span), checker);
    if (!sourceTarget) {
        return ts_js_1.emptyArray;
    }
    const { source: sourceNode, target: targetNode } = sourceTarget;
    const target = shouldUseParentTypeOfProperty(sourceNode, targetNode, checker)
        ? checker.getTypeAtLocation(targetNode.expression)
        : checker.getTypeAtLocation(targetNode);
    if (target.symbol?.declarations?.some(d => (0, ts_js_1.getSourceFileOfNode)(d).fileName.match(/\.d\.ts$/))) {
        return ts_js_1.emptyArray;
    }
    return checker.getExactOptionalProperties(target);
}
function shouldUseParentTypeOfProperty(sourceNode, targetNode, checker) {
    return (0, ts_js_1.isPropertyAccessExpression)(targetNode)
        && !!checker.getExactOptionalProperties(checker.getTypeAtLocation(targetNode.expression)).length
        && checker.getTypeAtLocation(sourceNode) === checker.getUndefinedType();
}
/**
 * Find the source and target of the incorrect assignment.
 * The call is recursive for property assignments.
 */
function getSourceTarget(errorNode, checker) {
    if (!errorNode) {
        return undefined;
    }
    else if ((0, ts_js_1.isBinaryExpression)(errorNode.parent) && errorNode.parent.operatorToken.kind === ts_js_1.SyntaxKind.EqualsToken) {
        return { source: errorNode.parent.right, target: errorNode.parent.left };
    }
    else if ((0, ts_js_1.isVariableDeclaration)(errorNode.parent) && errorNode.parent.initializer) {
        return { source: errorNode.parent.initializer, target: errorNode.parent.name };
    }
    else if ((0, ts_js_1.isCallExpression)(errorNode.parent)) {
        const n = checker.getSymbolAtLocation(errorNode.parent.expression);
        if (!n?.valueDeclaration || !(0, ts_js_1.isFunctionLikeKind)(n.valueDeclaration.kind))
            return undefined;
        if (!(0, ts_js_1.isExpression)(errorNode))
            return undefined;
        const i = errorNode.parent.arguments.indexOf(errorNode);
        if (i === -1)
            return undefined;
        const name = n.valueDeclaration.parameters[i].name;
        if ((0, ts_js_1.isIdentifier)(name))
            return { source: errorNode, target: name };
    }
    else if ((0, ts_js_1.isPropertyAssignment)(errorNode.parent) && (0, ts_js_1.isIdentifier)(errorNode.parent.name) ||
        (0, ts_js_1.isShorthandPropertyAssignment)(errorNode.parent)) {
        const parentTarget = getSourceTarget(errorNode.parent.parent, checker);
        if (!parentTarget)
            return undefined;
        const prop = checker.getPropertyOfType(checker.getTypeAtLocation(parentTarget.target), errorNode.parent.name.text);
        const declaration = prop?.declarations?.[0];
        if (!declaration)
            return undefined;
        return {
            source: (0, ts_js_1.isPropertyAssignment)(errorNode.parent) ? errorNode.parent.initializer : errorNode.parent.name,
            target: declaration,
        };
    }
    return undefined;
}
function addUndefinedToOptionalProperty(changes, toAdd) {
    for (const add of toAdd) {
        const d = add.valueDeclaration;
        if (d && ((0, ts_js_1.isPropertySignature)(d) || (0, ts_js_1.isPropertyDeclaration)(d)) && d.type) {
            const t = ts_js_1.factory.createUnionTypeNode([
                ...d.type.kind === ts_js_1.SyntaxKind.UnionType ? d.type.types : [d.type],
                ts_js_1.factory.createTypeReferenceNode("undefined"),
            ]);
            changes.replaceNode(d.getSourceFile(), d.type, t);
        }
    }
}
