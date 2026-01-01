"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixName = "strictClassInitialization";
const fixIdAddDefiniteAssignmentAssertions = "addMissingPropertyDefiniteAssignmentAssertions";
const fixIdAddUndefinedType = "addMissingPropertyUndefinedType";
const fixIdAddInitializer = "addMissingPropertyInitializer";
const errorCodes = [ts_js_1.Diagnostics.Property_0_has_no_initializer_and_is_not_definitely_assigned_in_the_constructor.code];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions: function getCodeActionsForStrictClassInitializationErrors(context) {
        const info = getInfo(context.sourceFile, context.span.start);
        if (!info)
            return;
        const result = [];
        (0, ts_js_1.append)(result, getActionForAddMissingUndefinedType(context, info));
        (0, ts_js_1.append)(result, getActionForAddMissingDefiniteAssignmentAssertion(context, info));
        (0, ts_js_1.append)(result, getActionForAddMissingInitializer(context, info));
        return result;
    },
    fixIds: [fixIdAddDefiniteAssignmentAssertions, fixIdAddUndefinedType, fixIdAddInitializer],
    getAllCodeActions: context => {
        return (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
            const info = getInfo(diag.file, diag.start);
            if (!info)
                return;
            switch (context.fixId) {
                case fixIdAddDefiniteAssignmentAssertions:
                    addDefiniteAssignmentAssertion(changes, diag.file, info.prop);
                    break;
                case fixIdAddUndefinedType:
                    addUndefinedType(changes, diag.file, info);
                    break;
                case fixIdAddInitializer:
                    const checker = context.program.getTypeChecker();
                    const initializer = getInitializer(checker, info.prop);
                    if (!initializer)
                        return;
                    addInitializer(changes, diag.file, info.prop, initializer);
                    break;
                default:
                    ts_js_1.Debug.fail(JSON.stringify(context.fixId));
            }
        });
    },
});
function getInfo(sourceFile, pos) {
    const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    if ((0, ts_js_1.isIdentifier)(token) && (0, ts_js_1.isPropertyDeclaration)(token.parent)) {
        const type = (0, ts_js_1.getEffectiveTypeAnnotationNode)(token.parent);
        if (type) {
            return { type, prop: token.parent, isJs: (0, ts_js_1.isInJSFile)(token.parent) };
        }
    }
    return undefined;
}
function getActionForAddMissingDefiniteAssignmentAssertion(context, info) {
    if (info.isJs)
        return undefined;
    const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => addDefiniteAssignmentAssertion(t, context.sourceFile, info.prop));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixName, changes, [ts_js_1.Diagnostics.Add_definite_assignment_assertion_to_property_0, info.prop.getText()], fixIdAddDefiniteAssignmentAssertions, ts_js_1.Diagnostics.Add_definite_assignment_assertions_to_all_uninitialized_properties);
}
function addDefiniteAssignmentAssertion(changeTracker, propertyDeclarationSourceFile, propertyDeclaration) {
    (0, ts_js_1.suppressLeadingAndTrailingTrivia)(propertyDeclaration);
    const property = ts_js_1.factory.updatePropertyDeclaration(propertyDeclaration, propertyDeclaration.modifiers, propertyDeclaration.name, ts_js_1.factory.createToken(ts_js_1.SyntaxKind.ExclamationToken), propertyDeclaration.type, propertyDeclaration.initializer);
    changeTracker.replaceNode(propertyDeclarationSourceFile, propertyDeclaration, property);
}
function getActionForAddMissingUndefinedType(context, info) {
    const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => addUndefinedType(t, context.sourceFile, info));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixName, changes, [ts_js_1.Diagnostics.Add_undefined_type_to_property_0, info.prop.name.getText()], fixIdAddUndefinedType, ts_js_1.Diagnostics.Add_undefined_type_to_all_uninitialized_properties);
}
function addUndefinedType(changeTracker, sourceFile, info) {
    const undefinedTypeNode = ts_js_1.factory.createKeywordTypeNode(ts_js_1.SyntaxKind.UndefinedKeyword);
    const types = (0, ts_js_1.isUnionTypeNode)(info.type) ? info.type.types.concat(undefinedTypeNode) : [info.type, undefinedTypeNode];
    const unionTypeNode = ts_js_1.factory.createUnionTypeNode(types);
    if (info.isJs) {
        changeTracker.addJSDocTags(sourceFile, info.prop, [ts_js_1.factory.createJSDocTypeTag(/*tagName*/ undefined, ts_js_1.factory.createJSDocTypeExpression(unionTypeNode))]);
    }
    else {
        changeTracker.replaceNode(sourceFile, info.type, unionTypeNode);
    }
}
function getActionForAddMissingInitializer(context, info) {
    if (info.isJs)
        return undefined;
    const checker = context.program.getTypeChecker();
    const initializer = getInitializer(checker, info.prop);
    if (!initializer)
        return undefined;
    const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => addInitializer(t, context.sourceFile, info.prop, initializer));
    return (0, ts_codefix_js_1.createCodeFixAction)(fixName, changes, [ts_js_1.Diagnostics.Add_initializer_to_property_0, info.prop.name.getText()], fixIdAddInitializer, ts_js_1.Diagnostics.Add_initializers_to_all_uninitialized_properties);
}
function addInitializer(changeTracker, propertyDeclarationSourceFile, propertyDeclaration, initializer) {
    (0, ts_js_1.suppressLeadingAndTrailingTrivia)(propertyDeclaration);
    const property = ts_js_1.factory.updatePropertyDeclaration(propertyDeclaration, propertyDeclaration.modifiers, propertyDeclaration.name, propertyDeclaration.questionToken, propertyDeclaration.type, initializer);
    changeTracker.replaceNode(propertyDeclarationSourceFile, propertyDeclaration, property);
}
function getInitializer(checker, propertyDeclaration) {
    return getDefaultValueFromType(checker, checker.getTypeFromTypeNode(propertyDeclaration.type)); // TODO: GH#18217
}
function getDefaultValueFromType(checker, type) {
    if (type.flags & ts_js_1.TypeFlags.BooleanLiteral) {
        return (type === checker.getFalseType() || type === checker.getFalseType(/*fresh*/ true)) ? ts_js_1.factory.createFalse() : ts_js_1.factory.createTrue();
    }
    else if (type.isStringLiteral()) {
        return ts_js_1.factory.createStringLiteral(type.value);
    }
    else if (type.isNumberLiteral()) {
        return ts_js_1.factory.createNumericLiteral(type.value);
    }
    else if (type.flags & ts_js_1.TypeFlags.BigIntLiteral) {
        return ts_js_1.factory.createBigIntLiteral(type.value);
    }
    else if (type.isUnion()) {
        return (0, ts_js_1.firstDefined)(type.types, t => getDefaultValueFromType(checker, t));
    }
    else if (type.isClass()) {
        const classDeclaration = (0, ts_js_1.getClassLikeDeclarationOfSymbol)(type.symbol);
        if (!classDeclaration || (0, ts_js_1.hasSyntacticModifier)(classDeclaration, ts_js_1.ModifierFlags.Abstract))
            return undefined;
        const constructorDeclaration = (0, ts_js_1.getFirstConstructorWithBody)(classDeclaration);
        if (constructorDeclaration && constructorDeclaration.parameters.length)
            return undefined;
        return ts_js_1.factory.createNewExpression(ts_js_1.factory.createIdentifier(type.symbol.name), /*typeArguments*/ undefined, /*argumentsArray*/ undefined);
    }
    else if (checker.isArrayLikeType(type)) {
        return ts_js_1.factory.createArrayLiteralExpression();
    }
    return undefined;
}
