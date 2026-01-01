"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = require("fs");
const fs_extra_1 = require("fs-extra");
const path_1 = require("path");
const os_1 = require("os");
const execa_1 = __importDefault(require("execa"));
describe('merge-errors-json driver', () => {
    it('should correctly merge errors.json files with conflicting new entries', async () => {
        const base = {
            '1': 'Original message 1',
            '2': 'Original message 2',
        };
        const current = {
            ...base,
            '3': 'From a conflicting branch that was merged first 1',
            '4': 'From a conflicting branch that was merged first 2',
        };
        const rebased = await simulateRebase({
            base,
            current,
            incoming: {
                ...base,
                '3': 'From our branch 1',
                '4': 'From our branch 2',
            },
        });
        expect(rebased).toEqual({
            ...current,
            '5': 'From our branch 1',
            '6': 'From our branch 2',
        });
    });
    it('should handle empty base file', async () => {
        const base = {};
        const current = {
            '1': 'Message from a conflicting branch that was merged first',
        };
        const rebased = await simulateRebase({
            base,
            current,
            incoming: { '1': 'New message from our branch' },
        });
        expect(rebased).toEqual({
            ...current,
            '2': 'New message from our branch',
        });
    });
    it('should handle stacked PRs', async () => {
        const base = {
            '1': 'Original message 1',
            '2': 'Original message 2',
        };
        const current = {
            ...base,
            '3': 'Message from a conflicting branch that was merged first',
        };
        const ourBranch1 = {
            ...base,
            '3': 'New message from our-branch-1',
        };
        const ourBranch2 = {
            ...ourBranch1,
            '4': 'New message from our-branch-2', // will conflict after our-branch-1 is rebased and its error is renumbered to 4
        };
        const branch1Rebased = await simulateRebase({
            base: base,
            current: current,
            incoming: ourBranch1,
        });
        expect(branch1Rebased).toEqual({
            ...current,
            '4': 'New message from our-branch-1',
        });
        const branch2Rebased = await simulateRebase({
            base: ourBranch1,
            current: branch1Rebased,
            incoming: ourBranch2,
        });
        expect(branch2Rebased).toEqual({
            ...branch1Rebased,
            '5': 'New message from our-branch-2',
        });
    });
});
async function simulateRebase({ base, current, incoming, }) {
    const tempDir = (0, fs_1.mkdtempSync)((0, path_1.join)((0, os_1.tmpdir)(), 'merge-driver-test-'));
    const paths = {
        base: (0, path_1.join)(tempDir, 'base.json'),
        current: (0, path_1.join)(tempDir, 'current.json'),
        other: (0, path_1.join)(tempDir, 'other.json'),
    };
    (0, fs_extra_1.writeJSONSync)(paths.base, base, { spaces: 2 });
    // during a rebase, the branch we're rebasing onto will be "current", and our commit will be "other"
    (0, fs_extra_1.writeJSONSync)(paths.current, current, { spaces: 2 });
    (0, fs_extra_1.writeJSONSync)(paths.other, incoming, { spaces: 2 });
    await (0, execa_1.default)('node', [
        'scripts/merge-errors-json/merge.mjs',
        paths.current,
        paths.base,
        paths.other,
    ]);
    const result = (0, fs_extra_1.readJSONSync)(paths.current);
    (0, fs_1.rmSync)(tempDir, { recursive: true, force: true });
    return result;
}
