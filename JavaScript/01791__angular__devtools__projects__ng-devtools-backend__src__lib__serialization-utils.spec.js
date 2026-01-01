"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const serialization_utils_1 = require("./serialization-utils");
describe('sanitizeObject', () => {
    it('should not change valid object', () => {
        const foo = {
            bar: 'bar',
            baz: 42,
            qux: true,
            quux: null,
            corge: undefined,
            grault: [1, 2, 3],
            garply: { a: 'a', b: 'b' },
        };
        expect((0, serialization_utils_1.sanitizeObject)(foo)).toEqual({
            bar: 'bar',
            baz: 42,
            qux: true,
            quux: null,
            corge: '[Non-serializable data]',
            grault: [1, 2, 3],
            garply: { a: 'a', b: 'b' },
        });
    });
    it('should remove function', () => {
        const foo = {
            bar: 'bar',
            baz: () => 'baz',
        };
        expect((0, serialization_utils_1.sanitizeObject)(foo)).toEqual({
            bar: 'bar',
            baz: '[Non-serializable data]',
        });
    });
    it('should remove nested function', () => {
        const foo = {
            bar: 'bar',
            baz: {
                qux: () => 'qux',
            },
        };
        expect((0, serialization_utils_1.sanitizeObject)(foo)).toEqual({
            bar: 'bar',
            baz: {
                qux: '[Non-serializable data]',
            },
        });
    });
    it('should strip cyclic references', () => {
        const bar = { foo: null };
        const foo = {
            bar: bar,
        };
        bar.foo = foo;
        expect((0, serialization_utils_1.sanitizeObject)(foo)).toEqual({
            bar: {
                foo: '[Circular]',
            },
        });
    });
});
