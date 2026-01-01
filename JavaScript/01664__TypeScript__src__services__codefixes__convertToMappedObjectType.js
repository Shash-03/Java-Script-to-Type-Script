"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ts_codefix_js_1 = require("../_namespaces/ts.codefix.js");
const ts_js_1 = require("../_namespaces/ts.js");
const fixId = "fixConvertToMappedObjectType";
const errorCodes = [ts_js_1.Diagnostics.An_index_signature_parameter_type_cannot_be_a_literal_type_or_generic_type_Consider_using_a_mapped_object_type_instead.code];
(0, ts_codefix_js_1.registerCodeFix)({
    errorCodes,
    getCodeActions: function getCodeActionsToConvertToMappedTypeObject(context) {
        const { sourceFile, span } = context;
        const info = getInfo(sourceFile, span.start);
        if (!info)
            return undefined;
        const changes = ts_js_1.textChanges.ChangeTracker.with(context, t => doChange(t, sourceFile, info));
        const name = (0, ts_js_1.idText)(info.container.name);
        return [(0, ts_codefix_js_1.createCodeFixAction)(fixId, changes, [ts_js_1.Diagnostics.Convert_0_to_mapped_object_type, name], fixId, [ts_js_1.Diagnostics.Convert_0_to_mapped_object_type, name])];
    },
    fixIds: [fixId],
    getAllCodeActions: context => (0, ts_codefix_js_1.codeFixAll)(context, errorCodes, (changes, diag) => {
        const info = getInfo(diag.file, diag.start);
        if (info)
            doChange(changes, diag.file, info);
    }),
});
function getInfo(sourceFile, pos) {
    const token = (0, ts_js_1.getTokenAtPosition)(sourceFile, pos);
    const indexSignature = (0, ts_js_1.tryCast)(token.parent.parent, ts_js_1.isIndexSignatureDeclaration);
    if (!indexSignature)
        return undefined;
    const container = (0, ts_js_1.isInterfaceDeclaration)(indexSignature.parent) ? indexSignature.parent : (0, ts_js_1.tryCast)(indexSignature.parent.parent, ts_js_1.isTypeAliasDeclaration);
    if (!container)
        return undefined;
    return { indexSignature, container };
}
function createTypeAliasFromInterface(declaration, type) {
    return ts_js_1.factory.createTypeAliasDeclaration(declaration.modifiers, declaration.name, declaration.typeParameters, type);
}
function doChange(changes, sourceFile, { indexSignature, container }) {
    const members = (0, ts_js_1.isInterfaceDeclaration)(container) ? container.members : container.type.members;
    const otherMembers = members.filter(member => !(0, ts_js_1.isIndexSignatureDeclaration)(member));
    const parameter = (0, ts_js_1.first)(indexSignature.parameters);
    const mappedTypeParameter = ts_js_1.factory.createTypeParameterDeclaration(/*modifiers*/ undefined, (0, ts_js_1.cast)(parameter.name, ts_js_1.isIdentifier), parameter.type);
    const mappedIntersectionType = ts_js_1.factory.createMappedTypeNode((0, ts_js_1.hasEffectiveReadonlyModifier)(indexSignature) ? ts_js_1.factory.createModifier(ts_js_1.SyntaxKind.ReadonlyKeyword) : undefined, mappedTypeParameter, 
    /*nameType*/ undefined, indexSignature.questionToken, indexSignature.type, 
    /*members*/ undefined);
    const intersectionType = ts_js_1.factory.createIntersectionTypeNode([
        ...(0, ts_js_1.getAllSuperTypeNodes)(container),
        mappedIntersectionType,
        ...(otherMembers.length ? [ts_js_1.factory.createTypeLiteralNode(otherMembers)] : ts_js_1.emptyArray),
    ]);
    changes.replaceNode(sourceFile, container, createTypeAliasFromInterface(container, intersectionType));
}
