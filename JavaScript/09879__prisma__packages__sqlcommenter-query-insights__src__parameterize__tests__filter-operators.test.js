"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - filter operators', () => {
    (0, vitest_1.describe)('equality operators', () => {
        (0, vitest_1.it)('parameterizes equals operator value', () => {
            const query = {
                arguments: {
                    where: {
                        email: { equals: 'user@example.com' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        email: { equals: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes not operator with value', () => {
            const query = {
                arguments: {
                    where: {
                        email: { not: 'admin@example.com' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        email: { not: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes not operator with nested object', () => {
            const query = {
                arguments: {
                    where: {
                        email: { not: { equals: 'admin@example.com' } },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        email: { not: { equals: parameterize_1.PARAM_PLACEHOLDER } },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('list operators', () => {
        (0, vitest_1.it)('parameterizes in operator array', () => {
            const query = {
                arguments: {
                    where: {
                        status: { in: ['ACTIVE', 'PENDING'] },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        status: { in: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER] },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes notIn operator array', () => {
            const query = {
                arguments: {
                    where: {
                        status: { notIn: ['DELETED', 'ARCHIVED'] },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        status: { notIn: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER] },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('comparison operators', () => {
        (0, vitest_1.it)('parameterizes lt operator', () => {
            const query = {
                arguments: {
                    where: {
                        age: { lt: 18 },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        age: { lt: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes lte operator', () => {
            const query = {
                arguments: {
                    where: {
                        age: { lte: 17 },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        age: { lte: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes gt operator', () => {
            const query = {
                arguments: {
                    where: {
                        age: { gt: 65 },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        age: { gt: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes gte operator', () => {
            const query = {
                arguments: {
                    where: {
                        age: { gte: 66 },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        age: { gte: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes multiple comparison operators together', () => {
            const query = {
                arguments: {
                    where: {
                        age: { lt: 18, lte: 17, gt: 65, gte: 66 },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        age: {
                            lt: parameterize_1.PARAM_PLACEHOLDER,
                            lte: parameterize_1.PARAM_PLACEHOLDER,
                            gt: parameterize_1.PARAM_PLACEHOLDER,
                            gte: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('string operators', () => {
        (0, vitest_1.it)('parameterizes contains operator', () => {
            const query = {
                arguments: {
                    where: {
                        name: { contains: 'John' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        name: { contains: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes startsWith operator', () => {
            const query = {
                arguments: {
                    where: {
                        name: { startsWith: 'J' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        name: { startsWith: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes endsWith operator', () => {
            const query = {
                arguments: {
                    where: {
                        name: { endsWith: 'n' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        name: { endsWith: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes all string operators together', () => {
            const query = {
                arguments: {
                    where: {
                        name: { contains: 'John', startsWith: 'J', endsWith: 'n' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        name: {
                            contains: parameterize_1.PARAM_PLACEHOLDER,
                            startsWith: parameterize_1.PARAM_PLACEHOLDER,
                            endsWith: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes search operator (full-text search)', () => {
            const query = {
                arguments: {
                    where: {
                        content: { search: 'prisma database' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        content: { search: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves mode operator (structural enum)', () => {
            const query = {
                arguments: {
                    where: {
                        name: { contains: 'john', mode: 'insensitive' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        name: { contains: parameterize_1.PARAM_PLACEHOLDER, mode: 'insensitive' },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('array field operators', () => {
        (0, vitest_1.it)('parameterizes has operator', () => {
            const query = {
                arguments: {
                    where: {
                        tags: { has: 'typescript' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        tags: { has: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes hasEvery operator', () => {
            const query = {
                arguments: {
                    where: {
                        tags: { hasEvery: ['typescript', 'prisma'] },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        tags: { hasEvery: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER] },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes hasSome operator', () => {
            const query = {
                arguments: {
                    where: {
                        tags: { hasSome: ['typescript', 'javascript'] },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        tags: { hasSome: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER] },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes isEmpty operator', () => {
            const query = {
                arguments: {
                    where: {
                        tags: { isEmpty: true },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        tags: { isEmpty: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('JSON operators', () => {
        (0, vitest_1.it)('parameterizes path operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { path: ['nested', 'field'], equals: 'value' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: {
                            path: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER],
                            equals: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes string_contains operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { string_contains: 'search term' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: { string_contains: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes string_starts_with operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { string_starts_with: 'prefix' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: { string_starts_with: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes string_ends_with operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { string_ends_with: 'suffix' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: { string_ends_with: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes array_contains operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { array_contains: 'element' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: { array_contains: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes array_starts_with operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { array_starts_with: 'first' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: { array_starts_with: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes array_ends_with operator', () => {
            const query = {
                arguments: {
                    where: {
                        metadata: { array_ends_with: 'last' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        metadata: { array_ends_with: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
});
