"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - orderBy', () => {
    (0, vitest_1.describe)('simple orderBy', () => {
        (0, vitest_1.it)('preserves sort direction strings', () => {
            const query = {
                arguments: {
                    orderBy: {
                        createdAt: { sort: 'desc', nulls: 'last' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: {
                        createdAt: { sort: 'desc', nulls: 'last' },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves simple sort direction string (shorthand format)', () => {
            const query = {
                arguments: {
                    orderBy: {
                        name: 'asc',
                    },
                },
                selection: { $scalars: true },
            };
            // Shorthand orderBy format should preserve sort direction
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: {
                        name: 'asc',
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves desc sort direction in shorthand format', () => {
            const query = {
                arguments: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves sort with nulls handling', () => {
            const query = {
                arguments: {
                    orderBy: {
                        updatedAt: { sort: 'asc', nulls: 'first' },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: {
                        updatedAt: { sort: 'asc', nulls: 'first' },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('orderBy as array', () => {
        (0, vitest_1.it)('handles orderBy with multiple fields', () => {
            const query = {
                arguments: {
                    orderBy: [{ lastName: { sort: 'asc' } }, { firstName: { sort: 'asc' } }],
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: [{ lastName: { sort: 'asc' } }, { firstName: { sort: 'asc' } }],
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles mixed orderBy array formats', () => {
            const query = {
                arguments: {
                    orderBy: [{ createdAt: { sort: 'desc' } }, { name: 'asc' }],
                },
                selection: { $scalars: true },
            };
            // Both long format and shorthand format should be preserved
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: [{ createdAt: { sort: 'desc' } }, { name: 'asc' }],
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('nested relation orderBy', () => {
        (0, vitest_1.it)('handles orderBy on nested relation', () => {
            const query = {
                arguments: {
                    orderBy: {
                        author: {
                            name: { sort: 'asc' },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: {
                        author: {
                            name: { sort: 'asc' },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles orderBy in nested selection', () => {
            const query = {
                selection: {
                    $scalars: true,
                    posts: {
                        arguments: {
                            orderBy: { createdAt: { sort: 'desc' } },
                        },
                        selection: { $scalars: true },
                    },
                },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                selection: {
                    $scalars: true,
                    posts: {
                        arguments: {
                            orderBy: { createdAt: { sort: 'desc' } },
                        },
                        selection: { $scalars: true },
                    },
                },
            });
        });
    });
    (0, vitest_1.describe)('orderBy with aggregates', () => {
        (0, vitest_1.it)('handles orderBy with _count', () => {
            const query = {
                arguments: {
                    orderBy: {
                        posts: {
                            _count: { sort: 'desc' },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    orderBy: {
                        posts: {
                            _count: { sort: 'desc' },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
});
(0, vitest_1.describe)('parameterizeQuery - pagination', () => {
    (0, vitest_1.describe)('take', () => {
        (0, vitest_1.it)('preserves take value', () => {
            const query = {
                arguments: {
                    take: 10,
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    take: 10,
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves negative take value (for reverse pagination)', () => {
            const query = {
                arguments: {
                    take: -10,
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    take: -10,
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('skip', () => {
        (0, vitest_1.it)('preserves skip value', () => {
            const query = {
                arguments: {
                    skip: 20,
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    skip: 20,
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves skip value of zero', () => {
            const query = {
                arguments: {
                    skip: 0,
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    skip: 0,
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('cursor', () => {
        (0, vitest_1.it)('parameterizes cursor values', () => {
            const query = {
                arguments: {
                    cursor: {
                        id: 123,
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    cursor: {
                        id: parameterize_1.PARAM_PLACEHOLDER,
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('parameterizes cursor with compound key', () => {
            const query = {
                arguments: {
                    cursor: {
                        tenantId_id: {
                            tenantId: 'tenant-123',
                            id: 456,
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    cursor: {
                        tenantId_id: {
                            tenantId: parameterize_1.PARAM_PLACEHOLDER,
                            id: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('combined pagination', () => {
        (0, vitest_1.it)('handles take, skip, and cursor together', () => {
            const query = {
                arguments: {
                    take: 10,
                    skip: 1,
                    cursor: {
                        id: 100,
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    take: 10,
                    skip: 1,
                    cursor: {
                        id: parameterize_1.PARAM_PLACEHOLDER,
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles pagination with orderBy', () => {
            const query = {
                arguments: {
                    take: 20,
                    skip: 0,
                    orderBy: { createdAt: { sort: 'desc' } },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    take: 20,
                    skip: 0,
                    orderBy: { createdAt: { sort: 'desc' } },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles pagination with where clause', () => {
            const query = {
                arguments: {
                    where: { status: 'ACTIVE' },
                    take: 10,
                    skip: 5,
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: { status: parameterize_1.PARAM_PLACEHOLDER },
                    take: 10,
                    skip: 5,
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('pagination in nested selections', () => {
        (0, vitest_1.it)('preserves pagination in nested relation', () => {
            const query = {
                selection: {
                    $scalars: true,
                    posts: {
                        arguments: {
                            take: 5,
                            skip: 0,
                        },
                        selection: { $scalars: true },
                    },
                },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                selection: {
                    $scalars: true,
                    posts: {
                        arguments: {
                            take: 5,
                            skip: 0,
                        },
                        selection: { $scalars: true },
                    },
                },
            });
        });
    });
});
(0, vitest_1.describe)('parameterizeQuery - distinct', () => {
    (0, vitest_1.it)('preserves distinct field names', () => {
        const query = {
            arguments: {
                distinct: ['email'],
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                distinct: ['email'],
            },
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('preserves distinct with multiple fields', () => {
        const query = {
            arguments: {
                distinct: ['email', 'name'],
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                distinct: ['email', 'name'],
            },
            selection: { $scalars: true },
        });
    });
});
