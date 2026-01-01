"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("./path");
describe('path', () => {
    it('normalize', () => {
        expect((0, path_1.normalize)('////')).toBe('/');
        expect((0, path_1.normalize)('././././.')).toBe('');
        expect((0, path_1.normalize)('/./././.')).toBe('/');
        // Regular use cases.
        expect((0, path_1.normalize)('a')).toBe('a');
        expect((0, path_1.normalize)('a/b/c')).toBe('a/b/c');
        expect((0, path_1.normalize)('/a/b/c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('./a/b/c')).toBe('a/b/c');
        expect((0, path_1.normalize)('/./a/b/c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('/./a/b/c/')).toBe('/a/b/c');
        expect((0, path_1.normalize)('/./a/b/./c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('./a/b/./c')).toBe('a/b/c');
        expect((0, path_1.normalize)('/./a/b/d/../c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('/./a/b/./d/../c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('././a/b/./d/../c')).toBe('a/b/c');
        expect((0, path_1.normalize)('a/')).toBe('a');
        expect((0, path_1.normalize)('a/./..')).toBe('');
        // Reducing to nothing use cases.
        expect((0, path_1.normalize)('')).toBe('');
        expect((0, path_1.normalize)('.')).toBe('');
        expect((0, path_1.normalize)('/.')).toBe('/');
        expect((0, path_1.normalize)('/./.')).toBe('/');
        expect((0, path_1.normalize)('/././.')).toBe('/');
        expect((0, path_1.normalize)('/c/..')).toBe('/');
        // Out of directory.
        expect((0, path_1.normalize)('..')).toBe('..');
        expect((0, path_1.normalize)('../..')).toBe('../..');
        expect((0, path_1.normalize)('../../a')).toBe('../../a');
        expect((0, path_1.normalize)('b/../../a')).toBe('../a');
        expect((0, path_1.normalize)('./..')).toBe('..');
        expect((0, path_1.normalize)('../a/b/c')).toBe('../a/b/c');
        expect((0, path_1.normalize)('./a/../../a/b/c')).toBe('../a/b/c');
        // Invalid use cases.
        expect(() => (0, path_1.normalize)('/./././../././/')).toThrow(new path_1.InvalidPathException('/./././../././/'));
        expect(() => (0, path_1.normalize)('/./././../././/../')).toThrow(new path_1.InvalidPathException('/./././../././/../'));
        expect(() => (0, path_1.normalize)('/./././../././a/.')).toThrow(new path_1.InvalidPathException('/./././../././a/.'));
        expect(() => (0, path_1.normalize)('/c/../../')).toThrow(new path_1.InvalidPathException('/c/../../'));
        // Windows use cases.
        expect((0, path_1.normalize)('a\\b\\c')).toBe('a/b/c');
        expect((0, path_1.normalize)('\\a\\b\\c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('.\\a\\b\\c')).toBe('a/b/c');
        expect((0, path_1.normalize)('C:\\a\\b\\c')).toBe('/C/a/b/c');
        expect((0, path_1.normalize)('c:\\a\\b\\c')).toBe('/C/a/b/c');
        expect((0, path_1.normalize)('A:\\a\\b\\c')).toBe('/A/a/b/c');
        expect(() => (0, path_1.normalize)('A:\\..\\..')).toThrow(new path_1.InvalidPathException('A:\\..\\..'));
        expect((0, path_1.normalize)('\\.\\a\\b\\c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('\\.\\a\\b\\.\\c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('\\.\\a\\b\\d\\..\\c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('\\.\\a\\b\\.\\d\\..\\c')).toBe('/a/b/c');
        expect((0, path_1.normalize)('a\\')).toBe('a');
    });
    describe('split', () => {
        const tests = [
            ['a', ['a']],
            ['/a/b', ['', 'a', 'b']],
            ['a/b', ['a', 'b']],
            ['a/b/', ['a', 'b']],
            ['', []],
            ['/', ['']],
        ];
        for (const [input, result] of tests) {
            const normalizedInput = (0, path_1.normalize)(input);
            it(`(${JSON.stringify(normalizedInput)}) == "${result}"`, () => {
                expect((0, path_1.split)(normalizedInput)).toEqual(result);
            });
        }
    });
    describe('join', () => {
        const tests = [
            [['a'], 'a'],
            [['/a', '/b'], '/a/b'],
            [['/a', '/b', '/c'], '/a/b/c'],
            [['/a', 'b', 'c'], '/a/b/c'],
            [['a', 'b', 'c'], 'a/b/c'],
        ];
        for (const [input, result] of tests) {
            const args = input.map((x) => (0, path_1.normalize)(x));
            it(`(${JSON.stringify(args)}) == "${result}"`, () => {
                expect((0, path_1.join)(...args)).toBe(result);
            });
        }
    });
    describe('relative', () => {
        const tests = [
            ['/a/b/c', '/a/b/c', ''],
            ['/a/b', '/a/b/c', 'c'],
            ['/a/b', '/a/b/c/d', 'c/d'],
            ['/a/b/c', '/a/b', '..'],
            ['/a/b/c', '/a/b/d', '../d'],
            ['/a/b/c/d/e', '/a/f/g', '../../../../f/g'],
            ['/src/app/sub1/test1', '/src/app/sub2/test2', '../../sub2/test2'],
            ['/', '/a/b/c', 'a/b/c'],
            ['/a/b/c', '/d', '../../../d'],
            ['E:\\abc', 'e:\\abc\\def', 'def'],
        ];
        for (const [from, to, result] of tests) {
            it(`("${from}", "${to}") == "${result}"`, () => {
                const f = (0, path_1.normalize)(from);
                const t = (0, path_1.normalize)(to);
                expect((0, path_1.relative)(f, t)).toBe(result);
                expect((0, path_1.join)(f, (0, path_1.relative)(f, t))).toBe(t);
            });
        }
    });
    it('dirname', () => {
        expect((0, path_1.dirname)((0, path_1.normalize)('a'))).toBe('');
        expect((0, path_1.dirname)((0, path_1.normalize)('/a'))).toBe('/');
        expect((0, path_1.dirname)((0, path_1.normalize)('/a/b/c'))).toBe('/a/b');
        expect((0, path_1.dirname)((0, path_1.normalize)('./c'))).toBe('');
        expect((0, path_1.dirname)((0, path_1.normalize)('./a/b/c'))).toBe('a/b');
    });
    it('basename', () => {
        expect((0, path_1.basename)((0, path_1.normalize)('a'))).toBe('a');
        expect((0, path_1.basename)((0, path_1.normalize)('/a/b/c'))).toBe('c');
        expect((0, path_1.basename)((0, path_1.normalize)('./c'))).toBe('c');
        expect((0, path_1.basename)((0, path_1.normalize)('.'))).toBe('');
        expect((0, path_1.basename)((0, path_1.normalize)('./a/b/c'))).toBe('c');
    });
    it('asWindowsPath', () => {
        expect((0, path_1.asWindowsPath)((0, path_1.normalize)('c:/'))).toBe('C:\\');
        expect((0, path_1.asWindowsPath)((0, path_1.normalize)('c:/b/'))).toBe('C:\\b');
        expect((0, path_1.asWindowsPath)((0, path_1.normalize)('c:/b/c'))).toBe('C:\\b\\c');
    });
});
