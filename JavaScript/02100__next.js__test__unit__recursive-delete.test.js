"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const fs_extra_1 = __importDefault(require("fs-extra"));
const recursive_delete_1 = require("next/dist/lib/recursive-delete");
const recursive_readdir_1 = require("next/dist/lib/recursive-readdir");
const recursive_copy_1 = require("next/dist/lib/recursive-copy");
const path_1 = require("path");
const resolveDataDir = (0, path_1.join)(__dirname, 'isolated', '_resolvedata');
const testResolveDataDir = (0, path_1.join)(__dirname, 'isolated', 'test_resolvedata');
const testpreservefileDir = (0, path_1.join)(__dirname, 'isolated', 'preservefiles');
describe('recursiveDeleteSyncWithAsyncRetries', () => {
    if (process.platform === 'win32') {
        it('should skip on windows to avoid symlink issues', () => { });
        return;
    }
    it('should work', async () => {
        expect.assertions(1);
        try {
            await (0, recursive_copy_1.recursiveCopy)(resolveDataDir, testResolveDataDir);
            await fs_extra_1.default.symlink('./aa', (0, path_1.join)(testResolveDataDir, 'symlink'));
            await (0, recursive_delete_1.recursiveDeleteSyncWithAsyncRetries)(testResolveDataDir);
            const result = await (0, recursive_readdir_1.recursiveReadDir)(testResolveDataDir);
            expect(result.length).toBe(0);
        }
        finally {
            await (0, recursive_delete_1.recursiveDeleteSyncWithAsyncRetries)(testResolveDataDir);
        }
    });
    it('should exclude', async () => {
        expect.assertions(2);
        try {
            await (0, recursive_copy_1.recursiveCopy)(resolveDataDir, testpreservefileDir, {
                overwrite: true,
            });
            // preserve cache dir
            await (0, recursive_delete_1.recursiveDeleteSyncWithAsyncRetries)(testpreservefileDir, /^cache/);
            const result = await (0, recursive_readdir_1.recursiveReadDir)(testpreservefileDir);
            expect(result.length).toBe(1);
        }
        finally {
            // Ensure test cleanup
            await (0, recursive_delete_1.recursiveDeleteSyncWithAsyncRetries)(testpreservefileDir);
            const cleanupResult = await (0, recursive_readdir_1.recursiveReadDir)(testpreservefileDir);
            expect(cleanupResult.length).toBe(0);
        }
    });
});
describe('calcBackoffMs', () => {
    it('returns expected values', () => {
        let backoffValuesMs = Array.from({ length: 6 }, (_, attempt) => (0, recursive_delete_1.calcBackoffMs)(attempt));
        expect(backoffValuesMs).toEqual([8, 16, 32, 64, 64, 64]);
    });
});
