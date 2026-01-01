"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - relation filters', () => {
    (0, vitest_1.describe)('some operator', () => {
        (0, vitest_1.it)('handles some relation filter', () => {
            const query = {
                arguments: {
                    where: {
                        posts: { some: { title: 'Test' } },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        posts: { some: { title: parameterize_1.PARAM_PLACEHOLDER } },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles some with complex nested conditions', () => {
            const query = {
                arguments: {
                    where: {
                        posts: {
                            some: {
                                AND: [{ title: { contains: 'Prisma' } }, { published: true }],
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        posts: {
                            some: {
                                AND: [{ title: { contains: parameterize_1.PARAM_PLACEHOLDER } }, { published: parameterize_1.PARAM_PLACEHOLDER }],
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('every operator', () => {
        (0, vitest_1.it)('handles every relation filter', () => {
            const query = {
                arguments: {
                    where: {
                        posts: { every: { published: true } },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        posts: { every: { published: parameterize_1.PARAM_PLACEHOLDER } },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles every with multiple conditions', () => {
            const query = {
                arguments: {
                    where: {
                        comments: {
                            every: {
                                approved: true,
                                spam: false,
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        comments: {
                            every: {
                                approved: parameterize_1.PARAM_PLACEHOLDER,
                                spam: parameterize_1.PARAM_PLACEHOLDER,
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('none operator', () => {
        (0, vitest_1.it)('handles none relation filter', () => {
            const query = {
                arguments: {
                    where: {
                        posts: { none: { deleted: true } },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        posts: { none: { deleted: parameterize_1.PARAM_PLACEHOLDER } },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles none with filter operators', () => {
            const query = {
                arguments: {
                    where: {
                        users: {
                            none: {
                                email: { endsWith: '@blocked.com' },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        users: {
                            none: {
                                email: { endsWith: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('nested relation filters', () => {
        (0, vitest_1.it)('handles deeply nested relation filters', () => {
            const query = {
                arguments: {
                    where: {
                        author: {
                            posts: {
                                some: {
                                    comments: {
                                        every: {
                                            approved: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        author: {
                            posts: {
                                some: {
                                    comments: {
                                        every: {
                                            approved: parameterize_1.PARAM_PLACEHOLDER,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles multiple relation filters at same level', () => {
            const query = {
                arguments: {
                    where: {
                        posts: { some: { published: true } },
                        comments: { none: { spam: true } },
                        followers: { every: { active: true } },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        posts: { some: { published: parameterize_1.PARAM_PLACEHOLDER } },
                        comments: { none: { spam: parameterize_1.PARAM_PLACEHOLDER } },
                        followers: { every: { active: parameterize_1.PARAM_PLACEHOLDER } },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles relation filters combined with field filters', () => {
            const query = {
                arguments: {
                    where: {
                        email: { contains: '@company.com' },
                        posts: {
                            some: {
                                title: { startsWith: 'Announcement' },
                                views: { gt: 100 },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        email: { contains: parameterize_1.PARAM_PLACEHOLDER },
                        posts: {
                            some: {
                                title: { startsWith: parameterize_1.PARAM_PLACEHOLDER },
                                views: { gt: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles relation filters inside logical operators', () => {
            const query = {
                arguments: {
                    where: {
                        OR: [{ posts: { some: { featured: true } } }, { role: 'ADMIN' }],
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    where: {
                        OR: [{ posts: { some: { featured: parameterize_1.PARAM_PLACEHOLDER } } }, { role: parameterize_1.PARAM_PLACEHOLDER }],
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
});
