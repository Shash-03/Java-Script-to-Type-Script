"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const protocol_1 = require("../../../../protocol");
const object_utils_1 = require("./object-utils");
const state_serializer_1 = require("./state-serializer");
const QUERY_1_1 = [];
const QUERY_1_2 = [
    {
        name: 'nested',
        children: [
            {
                name: 'arr',
                children: [
                    {
                        name: 2,
                        children: [
                            {
                                name: 0,
                                children: [
                                    {
                                        name: 'two',
                                        children: [],
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        name: 3,
                        children: [
                            {
                                name: 0,
                                children: [],
                            },
                        ],
                    },
                ],
            },
        ],
    },
];
const dir1 = {
    one: 1,
    pi: 3.14159,
    nested: {
        arr: [
            {
                obj: 1,
            },
            2,
            [
                {
                    two: 1,
                },
            ],
            new Set(['foo', 'bar']),
        ],
    },
};
const dir2 = {
    nested: {
        arr: [
            {
                obj: 1,
            },
            2,
            [
                {
                    two: 1,
                },
            ],
        ],
    },
};
describe('deeplySerializeSelectedProperties', () => {
    it('should work with empty queries', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)(dir1, QUERY_1_1);
        expect(result).toEqual({
            one: {
                type: protocol_1.PropType.Number,
                expandable: false,
                editable: true,
                preview: '1',
                value: 1,
                containerType: null,
            },
            pi: {
                type: protocol_1.PropType.Number,
                expandable: false,
                editable: true,
                preview: '3.14159',
                value: 3.14159,
                containerType: null,
            },
            nested: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: true,
                preview: '{...}',
                value: {
                    arr: {
                        type: protocol_1.PropType.Array,
                        expandable: true,
                        editable: false,
                        preview: 'Array(4)',
                        containerType: null,
                    },
                },
                containerType: null,
            },
        });
    });
    it('should collect not specified but existing props below level', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)(dir1, QUERY_1_2);
        expect(result).toEqual({
            one: {
                type: protocol_1.PropType.Number,
                expandable: false,
                editable: true,
                preview: '1',
                value: 1,
                containerType: null,
            },
            pi: {
                type: protocol_1.PropType.Number,
                expandable: false,
                editable: true,
                preview: '3.14159',
                value: 3.14159,
                containerType: null,
            },
            nested: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: true,
                preview: '{...}',
                value: {
                    arr: {
                        type: protocol_1.PropType.Array,
                        editable: false,
                        expandable: true,
                        preview: 'Array(4)',
                        value: [
                            {
                                type: protocol_1.PropType.Array,
                                editable: false,
                                expandable: true,
                                preview: 'Array(1)',
                                value: [
                                    {
                                        type: protocol_1.PropType.Object,
                                        editable: false,
                                        expandable: true,
                                        preview: '{...}',
                                        value: {
                                            two: {
                                                type: protocol_1.PropType.Number,
                                                expandable: false,
                                                editable: true,
                                                preview: '1',
                                                value: 1,
                                                containerType: null,
                                            },
                                        },
                                        containerType: null,
                                    },
                                ],
                                containerType: null,
                            },
                            {
                                type: protocol_1.PropType.Set,
                                editable: false,
                                expandable: false,
                                preview: 'Set(2)',
                                containerType: null,
                            },
                        ],
                        containerType: null,
                    },
                },
                containerType: null,
            },
        });
    });
    it('should handle deletions even of the query asks for such props', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)(dir2, [
            {
                name: 'one',
                children: [],
            },
            {
                name: 'nested',
                children: [],
            },
        ]);
        expect(result).toEqual({
            nested: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: true,
                preview: '{...}',
                value: {
                    arr: {
                        type: protocol_1.PropType.Array,
                        editable: false,
                        expandable: true,
                        preview: 'Array(3)',
                        containerType: null,
                    },
                },
                containerType: null,
            },
        });
    });
    it('should work with getters with specified query', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)({
            get foo() {
                return {
                    baz: {
                        qux: 3,
                    },
                };
            },
        }, [
            {
                name: 'foo',
                children: [
                    {
                        name: 'baz',
                        children: [],
                    },
                ],
            },
        ]);
        expect(result).toEqual({
            foo: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: false,
                preview: '(...)',
                value: {
                    baz: {
                        type: protocol_1.PropType.Object,
                        editable: false,
                        expandable: true,
                        preview: '{...}',
                        containerType: null,
                    },
                },
                containerType: null,
            },
        });
    });
    it('should work with getters without specified query', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)({
            get foo() {
                return {
                    baz: {
                        qux: {
                            cos: 3,
                        },
                    },
                };
            },
        }, []);
        expect(result).toEqual({
            foo: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: false,
                preview: '(...)',
                value: {
                    baz: {
                        type: protocol_1.PropType.Object,
                        editable: false,
                        expandable: true,
                        preview: '{...}',
                        containerType: null,
                    },
                },
                containerType: null,
            },
        });
    });
    it('both getters and setters should be readonly', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)({
            get foo() {
                return 42;
            },
            get bar() {
                return 42;
            },
            set bar(val) { },
        }, []);
        // Neither getter and setter is editable
        expect(result).toEqual({
            foo: {
                type: protocol_1.PropType.Number,
                expandable: false,
                editable: false,
                preview: '(...)',
                value: 42,
                containerType: null,
            },
            bar: {
                type: protocol_1.PropType.Number,
                expandable: false,
                editable: false,
                preview: '(...)',
                value: 42,
                containerType: null,
            },
        });
    });
    it('should return the precise path requested', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)({
            state: {
                nested: {
                    props: {
                        foo: 1,
                        bar: 2,
                    },
                    [Symbol(3)]() {
                        return 1.618;
                    },
                    get foo() {
                        return 42;
                    },
                },
            },
        }, [
            {
                name: 'state',
                children: [
                    {
                        name: 'nested',
                        children: [
                            {
                                name: 'props',
                                children: [
                                    {
                                        name: 'foo',
                                        children: [],
                                    },
                                    {
                                        name: 'bar',
                                        children: [],
                                    },
                                ],
                            },
                            {
                                name: 'foo',
                                children: [],
                            },
                        ],
                    },
                ],
            },
        ]);
        expect(result).toEqual({
            state: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: true,
                preview: '{...}',
                value: {
                    nested: {
                        type: protocol_1.PropType.Object,
                        editable: false,
                        expandable: true,
                        preview: '{...}',
                        value: {
                            props: {
                                type: protocol_1.PropType.Object,
                                editable: false,
                                expandable: true,
                                preview: '{...}',
                                value: {
                                    foo: {
                                        type: protocol_1.PropType.Number,
                                        expandable: false,
                                        editable: true,
                                        preview: '1',
                                        value: 1,
                                        containerType: null,
                                    },
                                    bar: {
                                        type: protocol_1.PropType.Number,
                                        expandable: false,
                                        editable: true,
                                        preview: '2',
                                        value: 2,
                                        containerType: null,
                                    },
                                },
                                containerType: null,
                            },
                            foo: {
                                type: protocol_1.PropType.Number,
                                expandable: false,
                                editable: false,
                                preview: '(...)',
                                value: 42,
                                containerType: null,
                            },
                        },
                        containerType: null,
                    },
                },
                containerType: null,
            },
        });
    });
    it('both setter and getter would get a (...) as preview', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)({
            set foo(_) { },
            get bar() {
                return { foo: 1 };
            },
        }, []);
        expect(result).toEqual({
            foo: {
                type: protocol_1.PropType.Undefined,
                editable: false,
                expandable: false,
                preview: '(...)',
                containerType: null,
            },
            bar: {
                type: protocol_1.PropType.Object,
                editable: false,
                expandable: false,
                preview: '(...)',
                containerType: null,
                value: {
                    foo: {
                        type: protocol_1.PropType.Number,
                        expandable: false,
                        editable: true,
                        preview: '1',
                        value: 1,
                        containerType: null,
                    },
                },
            },
        });
    });
    it('should preview the undefined values correctly', () => {
        const result = (0, state_serializer_1.deeplySerializeSelectedProperties)({ obj: undefined }, []);
        expect(result).toEqual({
            obj: {
                type: protocol_1.PropType.Undefined,
                editable: true,
                expandable: false,
                preview: 'undefined',
                containerType: null,
            },
        });
    });
    it('getDescriptor should get the descriptors for both getters and setters correctly from the prototype', () => {
        const instance = {
            __proto__: {
                get foo() {
                    return 42;
                },
                set bar(newNum) { },
                get baz() {
                    return 42;
                },
                set baz(newNum) { },
            },
        };
        const descriptorFoo = (0, object_utils_1.getDescriptor)(instance, 'foo');
        expect(descriptorFoo).not.toBeNull();
        expect(descriptorFoo.get).not.toBeNull();
        expect(descriptorFoo.set).toBeUndefined();
        expect(descriptorFoo.value).toBeUndefined();
        expect(descriptorFoo.enumerable).toBe(true);
        expect(descriptorFoo.configurable).toBe(true);
        const descriptorBar = (0, object_utils_1.getDescriptor)(instance, 'bar');
        expect(descriptorBar).not.toBeNull();
        expect(descriptorBar.get).toBeUndefined();
        expect(descriptorBar.set).not.toBeNull();
        expect(descriptorBar.value).toBeUndefined();
        expect(descriptorBar.enumerable).toBe(true);
        expect(descriptorBar.configurable).toBe(true);
        const descriptorBaz = (0, object_utils_1.getDescriptor)(instance, 'baz');
        expect(descriptorBaz).not.toBeNull();
        expect(descriptorBaz.get).not.toBeNull();
        expect(descriptorBaz.set).not.toBeNull();
        expect(descriptorBaz.value).toBeUndefined();
        expect(descriptorBaz.enumerable).toBe(true);
        expect(descriptorBaz.configurable).toBe(true);
    });
    it('getKeys should all keys including getters and setters', () => {
        const instance = {
            baz: 2,
            __proto__: {
                get foo() {
                    return 42;
                },
                set foo(newNum) { },
                set bar(newNum) { },
            },
        };
        expect((0, object_utils_1.getKeys)(instance)).toEqual(['baz', 'foo', 'bar']);
    });
    it('getKeys should not throw on empty object without prototype', () => {
        // creates an object without a prototype
        const instance = Object.create(null);
        expect((0, object_utils_1.getKeys)(instance)).toEqual([]);
    });
    it('getKeys would ignore getters and setters for "__proto__"', () => {
        const instance = {
            baz: 2,
            __proto__: {
                set __proto__(newObj) { },
                get __proto__() {
                    return {};
                },
            },
        };
        expect((0, object_utils_1.getKeys)(instance)).toEqual(['baz']);
    });
});
