"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - data context (create/update)', () => {
    (0, vitest_1.describe)('basic data operations', () => {
        (0, vitest_1.it)('parameterizes all values in data object', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'new@example.com',
                        name: 'New User',
                        age: 25,
                        isActive: true,
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        name: parameterize_1.PARAM_PLACEHOLDER,
                        age: parameterize_1.PARAM_PLACEHOLDER,
                        isActive: parameterize_1.PARAM_PLACEHOLDER,
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('preserves null in data object', () => {
            const query = {
                arguments: {
                    data: {
                        deletedAt: null,
                        name: 'Test',
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        deletedAt: null,
                        name: parameterize_1.PARAM_PLACEHOLDER,
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('nested relation creates', () => {
        (0, vitest_1.it)('handles create in data', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        posts: {
                            create: {
                                title: 'My Post',
                                content: 'Content here',
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        posts: {
                            create: {
                                title: parameterize_1.PARAM_PLACEHOLDER,
                                content: parameterize_1.PARAM_PLACEHOLDER,
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles create with array of records', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        posts: {
                            create: [
                                { title: 'Post 1', content: 'Content 1' },
                                { title: 'Post 2', content: 'Content 2' },
                            ],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        posts: {
                            create: [
                                { title: parameterize_1.PARAM_PLACEHOLDER, content: parameterize_1.PARAM_PLACEHOLDER },
                                { title: parameterize_1.PARAM_PLACEHOLDER, content: parameterize_1.PARAM_PLACEHOLDER },
                            ],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles createMany in data', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        posts: {
                            createMany: {
                                data: [
                                    { title: 'Post 1', content: 'Content 1' },
                                    { title: 'Post 2', content: 'Content 2' },
                                ],
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        posts: {
                            createMany: {
                                data: [
                                    { title: parameterize_1.PARAM_PLACEHOLDER, content: parameterize_1.PARAM_PLACEHOLDER },
                                    { title: parameterize_1.PARAM_PLACEHOLDER, content: parameterize_1.PARAM_PLACEHOLDER },
                                ],
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('connect operations', () => {
        (0, vitest_1.it)('handles connect in data', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        profile: {
                            connect: {
                                id: 123,
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        profile: {
                            connect: {
                                id: parameterize_1.PARAM_PLACEHOLDER,
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles connect with array', () => {
            const query = {
                arguments: {
                    data: {
                        tags: {
                            connect: [{ id: 1 }, { id: 2 }, { id: 3 }],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        tags: {
                            connect: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles connectOrCreate in data', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        profile: {
                            connectOrCreate: {
                                where: { userId: 123 },
                                create: { bio: 'New bio' },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        profile: {
                            connectOrCreate: {
                                where: { userId: parameterize_1.PARAM_PLACEHOLDER },
                                create: { bio: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('disconnect operations', () => {
        (0, vitest_1.it)('handles disconnect with array', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            disconnect: [{ id: 1 }, { id: 2 }],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            disconnect: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles disconnect with boolean', () => {
            const query = {
                arguments: {
                    data: {
                        profile: {
                            disconnect: true,
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        profile: {
                            disconnect: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles disconnect with where clause', () => {
            const query = {
                arguments: {
                    data: {
                        tags: {
                            disconnect: { id: 123 },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        tags: {
                            disconnect: { id: parameterize_1.PARAM_PLACEHOLDER },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('set operations', () => {
        (0, vitest_1.it)('handles set with array of values', () => {
            const query = {
                arguments: {
                    data: {
                        tags: {
                            set: ['tag1', 'tag2'],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        tags: {
                            set: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles set with array of objects', () => {
            const query = {
                arguments: {
                    data: {
                        categories: {
                            set: [{ id: 1 }, { id: 2 }],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        categories: {
                            set: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('update operations', () => {
        (0, vitest_1.it)('handles update in nested data', () => {
            const query = {
                arguments: {
                    data: {
                        profile: {
                            update: {
                                bio: 'Updated bio',
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        profile: {
                            update: {
                                bio: parameterize_1.PARAM_PLACEHOLDER,
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles update with where clause', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            update: {
                                where: { id: 123 },
                                data: { title: 'Updated title' },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            update: {
                                where: { id: parameterize_1.PARAM_PLACEHOLDER },
                                data: { title: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles updateMany in nested data', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            updateMany: {
                                where: { published: false },
                                data: { draft: true },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            updateMany: {
                                where: { published: parameterize_1.PARAM_PLACEHOLDER },
                                data: { draft: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('upsert operations', () => {
        (0, vitest_1.it)('handles upsert in nested data', () => {
            const query = {
                arguments: {
                    data: {
                        profile: {
                            upsert: {
                                create: { bio: 'New bio' },
                                update: { bio: 'Updated bio' },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        profile: {
                            upsert: {
                                create: { bio: parameterize_1.PARAM_PLACEHOLDER },
                                update: { bio: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles upsert with where clause', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            upsert: {
                                where: { slug: 'my-post' },
                                create: { title: 'New Post', slug: 'my-post' },
                                update: { title: 'Updated Post' },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            upsert: {
                                where: { slug: parameterize_1.PARAM_PLACEHOLDER },
                                create: { title: parameterize_1.PARAM_PLACEHOLDER, slug: parameterize_1.PARAM_PLACEHOLDER },
                                update: { title: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('delete operations', () => {
        (0, vitest_1.it)('handles delete in nested data', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            delete: { id: 123 },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            delete: { id: parameterize_1.PARAM_PLACEHOLDER },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles delete with array', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            delete: [{ id: 1 }, { id: 2 }],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            delete: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles delete with boolean', () => {
            const query = {
                arguments: {
                    data: {
                        profile: {
                            delete: true,
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        profile: {
                            delete: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles deleteMany in nested data', () => {
            const query = {
                arguments: {
                    data: {
                        posts: {
                            deleteMany: {
                                where: { published: false },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        posts: {
                            deleteMany: {
                                where: { published: parameterize_1.PARAM_PLACEHOLDER },
                            },
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
    });
    (0, vitest_1.describe)('complex nested data operations', () => {
        (0, vitest_1.it)('handles multiple nested operations together', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        profile: {
                            create: { bio: 'New user' },
                        },
                        posts: {
                            create: [{ title: 'Post 1' }],
                            connect: [{ id: 100 }],
                        },
                        tags: {
                            set: [{ id: 1 }, { id: 2 }],
                        },
                    },
                },
                selection: { $scalars: true },
            };
            (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
                arguments: {
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        profile: {
                            create: { bio: parameterize_1.PARAM_PLACEHOLDER },
                        },
                        posts: {
                            create: [{ title: parameterize_1.PARAM_PLACEHOLDER }],
                            connect: [{ id: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                        tags: {
                            set: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                    },
                },
                selection: { $scalars: true },
            });
        });
        (0, vitest_1.it)('handles deeply nested relation creates', () => {
            const query = {
                arguments: {
                    data: {
                        email: 'user@example.com',
                        posts: {
                            create: {
                                title: 'My Post',
                                comments: {
                                    create: {
                                        content: 'First comment',
                                        author: {
                                            connect: { id: 456 },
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
                    data: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        posts: {
                            create: {
                                title: parameterize_1.PARAM_PLACEHOLDER,
                                comments: {
                                    create: {
                                        content: parameterize_1.PARAM_PLACEHOLDER,
                                        author: {
                                            connect: { id: parameterize_1.PARAM_PLACEHOLDER },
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
    });
});
