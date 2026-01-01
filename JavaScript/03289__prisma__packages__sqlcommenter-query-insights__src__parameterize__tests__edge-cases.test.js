"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - edge cases', () => {
    (0, vitest_1.it)('handles empty objects', () => {
        const query = {
            arguments: {
                where: {},
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {},
            },
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('handles empty arrays', () => {
        const query = {
            arguments: {
                where: {
                    id: { in: [] },
                },
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    id: { in: [] },
                },
            },
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('handles deeply nested empty structures', () => {
        const query = {
            arguments: {
                where: {
                    AND: [{ OR: [] }, {}],
                },
            },
            selection: {},
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    AND: [{ OR: [] }, {}],
                },
            },
            selection: {},
        });
    });
    (0, vitest_1.it)('handles query with no arguments', () => {
        const query = {
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('handles query with empty arguments', () => {
        const query = {
            arguments: {},
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {},
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('handles null at top level', () => {
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(null)).toEqual(null);
    });
    (0, vitest_1.it)('handles undefined at top level', () => {
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(undefined)).toEqual(undefined);
    });
    (0, vitest_1.it)('handles primitive at top level', () => {
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)('string')).toEqual(parameterize_1.PARAM_PLACEHOLDER);
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(123)).toEqual(parameterize_1.PARAM_PLACEHOLDER);
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(true)).toEqual(parameterize_1.PARAM_PLACEHOLDER);
    });
    (0, vitest_1.it)('handles array at top level', () => {
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(['a', 'b', 'c'])).toEqual([parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER]);
    });
    (0, vitest_1.it)('handles mixed array with objects and primitives', () => {
        const query = {
            arguments: {
                where: {
                    OR: [{ status: 'ACTIVE' }, 'literal', 123],
                },
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    OR: [{ status: parameterize_1.PARAM_PLACEHOLDER }, parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER],
                },
            },
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('handles very deeply nested structures', () => {
        const query = {
            arguments: {
                where: {
                    AND: [
                        {
                            OR: [
                                {
                                    NOT: {
                                        AND: [{ field: 'value' }],
                                    },
                                },
                            ],
                        },
                    ],
                },
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    AND: [
                        {
                            OR: [
                                {
                                    NOT: {
                                        AND: [{ field: parameterize_1.PARAM_PLACEHOLDER }],
                                    },
                                },
                            ],
                        },
                    ],
                },
            },
            selection: { $scalars: true },
        });
    });
});
