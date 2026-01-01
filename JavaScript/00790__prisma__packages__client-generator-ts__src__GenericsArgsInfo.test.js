"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const dmmf_1 = require("./dmmf");
const GenericsArgsInfo_1 = require("./GenericsArgsInfo");
function inputObjectType(name, fields, meta) {
    return {
        name,
        fields,
        meta,
        constraints: { minNumFields: null, maxNumFields: null },
    };
}
function inputObjectRef(name) {
    return {
        location: 'inputObjectTypes',
        namespace: 'prisma',
        isList: false,
        type: name,
    };
}
function field(name, inputTypes) {
    return {
        name,
        isRequired: false,
        isNullable: false,
        inputTypes,
    };
}
function scalarRef(type) {
    return {
        location: 'scalar',
        type,
        isList: false,
    };
}
function fieldRef(name) {
    return {
        location: 'fieldRefTypes',
        type: name,
        isList: false,
    };
}
function dmmf(inputObjectTypes) {
    return new dmmf_1.DMMFHelper({
        schema: {
            inputObjectTypes: {
                prisma: inputObjectTypes,
            },
            outputObjectTypes: {
                prisma: [
                    { name: 'Query', fields: [] },
                    { name: 'Mutation', fields: [] },
                ],
                model: [],
            },
            enumTypes: {
                prisma: [],
            },
            fieldRefTypes: {
                prisma: [],
            },
        },
        datamodel: {
            models: [],
            types: [],
            enums: [],
            indexes: [],
        },
        mappings: {
            modelOperations: [],
            otherOperations: {
                read: [],
                write: [],
            },
        },
    });
}
(0, vitest_1.describe)('typeNeedsGenericModelArg', () => {
    (0, vitest_1.test)('is false for object that does not contain field refs', () => {
        const object = inputObjectType('InputType', [
            field('someField', [scalarRef('Int')]),
            field('someOtherField', [scalarRef('Int')]),
        ]);
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([]));
        (0, vitest_1.expect)(argsInfo.typeNeedsGenericModelArg(object)).toBe(false);
    });
    (0, vitest_1.test)('is true for object that contains field refs', () => {
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([]));
        (0, vitest_1.expect)(argsInfo.typeNeedsGenericModelArg(inputObjectType('InputType', [
            field('someField', [scalarRef('Int')]),
            field('someOtherField', [fieldRef('IntRef')]),
        ]))).toBe(true);
    });
    (0, vitest_1.test)('is false if object containing nested field has source defined', () => {
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([]));
        (0, vitest_1.expect)(argsInfo.typeNeedsGenericModelArg(inputObjectType('InputType', [field('someField', [scalarRef('Int')]), field('someOtherField', [fieldRef('IntRef')])], { source: 'SomeModel' }))).toBe(false);
    });
    (0, vitest_1.test)('is true for object that contains deeply nested field ref', () => {
        const input1 = inputObjectType('Input1', [
            field('someField', [scalarRef('Int')]),
            field('someOtherField', [inputObjectRef('Input2')]),
        ]);
        const input2 = inputObjectType('Input2', [field('thirdField', [inputObjectRef('Input3')])]);
        const input3 = inputObjectType('Input3', [field('refField', [fieldRef('IntRef')])]);
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([input1, input2, input3]));
        (0, vitest_1.expect)(argsInfo.typeNeedsGenericModelArg(input1)).toBe(true);
    });
    (0, vitest_1.test)('types with recursion does not require generic if no other field does', () => {
        const type = inputObjectType('RecursiveType', [
            field('recursiveField', [inputObjectRef('RecursiveType')]),
            field('otherField', [scalarRef('Int')]),
        ]);
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([type]));
        (0, vitest_1.expect)(argsInfo.typeNeedsGenericModelArg(type)).toBe(false);
    });
    (0, vitest_1.test)('types with recursion require generic if any other field does', () => {
        const type = inputObjectType('RecursiveType', [
            field('recursiveField', [inputObjectRef('RecursiveType')]),
            field('otherField', [fieldRef('IntRef')]),
        ]);
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([type]));
        (0, vitest_1.expect)(argsInfo.typeNeedsGenericModelArg(type)).toBe(true);
    });
});
(0, vitest_1.describe)('typeRefNeedsGenericModelArg', () => {
    (0, vitest_1.test)('is true for field ref', () => {
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([]));
        (0, vitest_1.expect)(argsInfo.typeRefNeedsGenericModelArg(fieldRef('IntRef'))).toBe(true);
    });
    (0, vitest_1.test)('is true if referenced type has field refs', () => {
        const type = inputObjectType('Input', [
            field('someField', [scalarRef('Int')]),
            field('refField', [fieldRef('IntRef')]),
        ]);
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([type]));
        (0, vitest_1.expect)(argsInfo.typeRefNeedsGenericModelArg(inputObjectRef('Input'))).toBe(true);
    });
    (0, vitest_1.test)('is false if referenced type has no field refs', () => {
        const type = inputObjectType('Input', [field('someField', [scalarRef('Int')])]);
        const argsInfo = new GenericsArgsInfo_1.GenericArgsInfo(dmmf([type]));
        (0, vitest_1.expect)(argsInfo.typeRefNeedsGenericModelArg(inputObjectRef('Input'))).toBe(false);
    });
});
