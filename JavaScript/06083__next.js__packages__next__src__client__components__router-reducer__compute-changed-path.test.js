"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const compute_changed_path_1 = require("./compute-changed-path");
describe('computeChangedPath', () => {
    it('should return the correct path', () => {
        expect((0, compute_changed_path_1.computeChangedPath)([
            '',
            {
                children: [
                    '(marketing)',
                    {
                        children: ['__PAGE__', {}],
                        modal: [
                            '(...)stats',
                            {
                                children: [
                                    ['key', 'github', 'd'],
                                    {
                                        children: ['__PAGE__', {}],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            undefined,
            undefined,
            true,
        ], [
            '',
            {
                children: [
                    '(marketing)',
                    {
                        children: ['__PAGE__', {}],
                        modal: [
                            '(...)stats',
                            {
                                children: [
                                    ['key', 'github', 'd'],
                                    {
                                        children: ['__PAGE__', {}],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
            undefined,
            undefined,
            true,
        ])).toBe('/');
    });
});
