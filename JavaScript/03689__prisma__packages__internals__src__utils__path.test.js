"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("./path");
const testIf = (condition) => (condition ? test : test.skip);
const describeIf = (condition) => (condition ? describe : describe.skip);
describe('pathToPosix', () => {
    test('forward slashes', () => {
        expect((0, path_1.pathToPosix)('a/b/c')).toBe('a/b/c');
    });
    testIf(process.platform === 'win32')('backslashes on windows', () => {
        expect((0, path_1.pathToPosix)('a\\b\\c')).toBe('a/b/c');
    });
    testIf(process.platform !== 'win32')('backslashes on posix', () => {
        expect((0, path_1.pathToPosix)('a\\b\\c')).toBe('a\\b\\c');
    });
});
describe('longestCommonPathPrefix', () => {
    describeIf(process.platform !== 'win32')('posix', () => {
        test('common ancestor directory', () => {
            expect((0, path_1.longestCommonPathPrefix)('/usr/lib/libprisma.so', '/usr/bin/prisma')).toBe('/usr');
        });
        test('common ancestor is root', () => {
            expect((0, path_1.longestCommonPathPrefix)('/usr/bin/prisma', '/home/prisma')).toBe('/');
        });
        test('common ancestor is the path itself', () => {
            expect((0, path_1.longestCommonPathPrefix)('/home/prisma', '/home/prisma')).toBe('/home/prisma');
        });
        test('substring is not treated as a path component', () => {
            expect((0, path_1.longestCommonPathPrefix)('/prisma', '/pri')).toBe('/');
        });
    });
    describeIf(process.platform === 'win32')('windows', () => {
        // eslint-disable-next-line jest/no-identical-title
        test('common ancestor directory', () => {
            expect((0, path_1.longestCommonPathPrefix)('C:\\Common\\A\\Prisma', 'C:\\Common\\B\\Prisma')).toBe('C:\\Common');
        });
        test('common ancestor is disk', () => {
            expect((0, path_1.longestCommonPathPrefix)('C:\\A\\Prisma', 'C:\\B\\Prisma')).toBe('C:\\');
        });
        // eslint-disable-next-line jest/no-identical-title
        test('substring is not treated as a path component', () => {
            expect((0, path_1.longestCommonPathPrefix)('C:\\Prisma', 'C:\\Pri')).toBe('C:\\');
        });
        test('namespaced path works', () => {
            expect((0, path_1.longestCommonPathPrefix)('C:\\Common\\A\\Prisma', '\\\\?\\C:\\Common\\B\\Prisma')).toBe('\\\\?\\C:\\Common');
        });
        test('different disks', () => {
            expect((0, path_1.longestCommonPathPrefix)('C:\\Prisma', 'D:\\Prisma')).toBeUndefined();
            expect((0, path_1.longestCommonPathPrefix)('\\\\?\\C:\\Prisma', '\\\\?\\D:\\Prisma')).toBeUndefined();
        });
        test('different namespaces', () => {
            expect((0, path_1.longestCommonPathPrefix)('\\\\?\\C:\\Prisma', '\\\\.\\COM1')).toBeUndefined();
        });
    });
});
