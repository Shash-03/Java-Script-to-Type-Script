"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const parameterize_1 = require("../parameterize");
(0, vitest_1.describe)('parameterizeQuery - complex nested queries', () => {
    (0, vitest_1.it)('handles deeply nested structure with all features', () => {
        const query = {
            arguments: {
                where: {
                    AND: [
                        { email: { contains: '@company.com' } },
                        {
                            OR: [{ role: 'ADMIN' }, { permissions: { some: { name: 'WRITE' } } }],
                        },
                    ],
                },
                take: 10,
                skip: 0,
            },
            selection: {
                $scalars: true,
                posts: {
                    arguments: {
                        where: { published: true },
                        orderBy: { createdAt: { sort: 'desc' } },
                    },
                    selection: { $scalars: true },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    AND: [
                        { email: { contains: parameterize_1.PARAM_PLACEHOLDER } },
                        {
                            OR: [{ role: parameterize_1.PARAM_PLACEHOLDER }, { permissions: { some: { name: parameterize_1.PARAM_PLACEHOLDER } } }],
                        },
                    ],
                },
                take: 10,
                skip: 0,
            },
            selection: {
                $scalars: true,
                posts: {
                    arguments: {
                        where: { published: parameterize_1.PARAM_PLACEHOLDER },
                        orderBy: { createdAt: { sort: 'desc' } },
                    },
                    selection: { $scalars: true },
                },
            },
        });
    });
    (0, vitest_1.it)('handles query with multiple nested selections and filters', () => {
        const query = {
            arguments: {
                where: {
                    id: 1,
                    isActive: true,
                },
            },
            selection: {
                $scalars: true,
                profile: {
                    selection: {
                        $scalars: true,
                        avatar: {
                            selection: { $scalars: true },
                        },
                    },
                },
                posts: {
                    arguments: {
                        where: {
                            OR: [{ published: true }, { authorId: 1 }],
                        },
                        take: 5,
                        orderBy: { createdAt: { sort: 'desc' } },
                    },
                    selection: {
                        $scalars: true,
                        comments: {
                            arguments: {
                                where: { approved: true },
                                take: 10,
                            },
                            selection: {
                                $scalars: true,
                                author: {
                                    selection: { $scalars: true },
                                },
                            },
                        },
                    },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    id: parameterize_1.PARAM_PLACEHOLDER,
                    isActive: parameterize_1.PARAM_PLACEHOLDER,
                },
            },
            selection: {
                $scalars: true,
                profile: {
                    selection: {
                        $scalars: true,
                        avatar: {
                            selection: { $scalars: true },
                        },
                    },
                },
                posts: {
                    arguments: {
                        where: {
                            OR: [{ published: parameterize_1.PARAM_PLACEHOLDER }, { authorId: parameterize_1.PARAM_PLACEHOLDER }],
                        },
                        take: 5,
                        orderBy: { createdAt: { sort: 'desc' } },
                    },
                    selection: {
                        $scalars: true,
                        comments: {
                            arguments: {
                                where: { approved: parameterize_1.PARAM_PLACEHOLDER },
                                take: 10,
                            },
                            selection: {
                                $scalars: true,
                                author: {
                                    selection: { $scalars: true },
                                },
                            },
                        },
                    },
                },
            },
        });
    });
    (0, vitest_1.it)('handles create with nested relations and where conditions', () => {
        const query = {
            arguments: {
                data: {
                    email: 'user@example.com',
                    name: 'Test User',
                    profile: {
                        create: {
                            bio: 'Hello world',
                            settings: {
                                create: {
                                    theme: 'dark',
                                    notifications: true,
                                },
                            },
                        },
                    },
                    posts: {
                        create: [
                            {
                                title: 'First Post',
                                content: 'Content here',
                                tags: {
                                    connect: [{ id: 1 }, { id: 2 }],
                                },
                            },
                        ],
                    },
                },
            },
            selection: {
                $scalars: true,
                profile: {
                    selection: { $scalars: true },
                },
                posts: {
                    selection: {
                        $scalars: true,
                        tags: {
                            selection: { $scalars: true },
                        },
                    },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                data: {
                    email: parameterize_1.PARAM_PLACEHOLDER,
                    name: parameterize_1.PARAM_PLACEHOLDER,
                    profile: {
                        create: {
                            bio: parameterize_1.PARAM_PLACEHOLDER,
                            settings: {
                                create: {
                                    theme: parameterize_1.PARAM_PLACEHOLDER,
                                    notifications: parameterize_1.PARAM_PLACEHOLDER,
                                },
                            },
                        },
                    },
                    posts: {
                        create: [
                            {
                                title: parameterize_1.PARAM_PLACEHOLDER,
                                content: parameterize_1.PARAM_PLACEHOLDER,
                                tags: {
                                    connect: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                                },
                            },
                        ],
                    },
                },
            },
            selection: {
                $scalars: true,
                profile: {
                    selection: { $scalars: true },
                },
                posts: {
                    selection: {
                        $scalars: true,
                        tags: {
                            selection: { $scalars: true },
                        },
                    },
                },
            },
        });
    });
    (0, vitest_1.it)('handles update with complex nested operations', () => {
        const query = {
            arguments: {
                where: { id: 1 },
                data: {
                    email: 'updated@example.com',
                    profile: {
                        update: {
                            bio: 'Updated bio',
                        },
                    },
                    posts: {
                        create: { title: 'New Post' },
                        update: {
                            where: { id: 100 },
                            data: { title: 'Updated Title' },
                        },
                        deleteMany: {
                            where: { published: false },
                        },
                    },
                    tags: {
                        set: [{ id: 1 }, { id: 2 }],
                        disconnect: [{ id: 3 }],
                    },
                },
            },
            selection: { $scalars: true },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: { id: parameterize_1.PARAM_PLACEHOLDER },
                data: {
                    email: parameterize_1.PARAM_PLACEHOLDER,
                    profile: {
                        update: {
                            bio: parameterize_1.PARAM_PLACEHOLDER,
                        },
                    },
                    posts: {
                        create: { title: parameterize_1.PARAM_PLACEHOLDER },
                        update: {
                            where: { id: parameterize_1.PARAM_PLACEHOLDER },
                            data: { title: parameterize_1.PARAM_PLACEHOLDER },
                        },
                        deleteMany: {
                            where: { published: parameterize_1.PARAM_PLACEHOLDER },
                        },
                    },
                    tags: {
                        set: [{ id: parameterize_1.PARAM_PLACEHOLDER }, { id: parameterize_1.PARAM_PLACEHOLDER }],
                        disconnect: [{ id: parameterize_1.PARAM_PLACEHOLDER }],
                    },
                },
            },
            selection: { $scalars: true },
        });
    });
    (0, vitest_1.it)('handles query with aggregations in selection', () => {
        const query = {
            arguments: {
                where: { status: 'ACTIVE' },
            },
            selection: {
                $scalars: true,
                _count: {
                    selection: {
                        posts: true,
                        comments: true,
                    },
                },
                posts: {
                    arguments: {
                        where: { published: true },
                    },
                    selection: {
                        $scalars: true,
                        _count: {
                            selection: {
                                comments: true,
                                likes: true,
                            },
                        },
                    },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: { status: parameterize_1.PARAM_PLACEHOLDER },
            },
            selection: {
                $scalars: true,
                _count: {
                    selection: {
                        posts: true,
                        comments: true,
                    },
                },
                posts: {
                    arguments: {
                        where: { published: parameterize_1.PARAM_PLACEHOLDER },
                    },
                    selection: {
                        $scalars: true,
                        _count: {
                            selection: {
                                comments: true,
                                likes: true,
                            },
                        },
                    },
                },
            },
        });
    });
    (0, vitest_1.it)('handles upsert with complex where and data', () => {
        const query = {
            arguments: {
                where: {
                    email_tenantId: {
                        email: 'user@example.com',
                        tenantId: 'tenant-123',
                    },
                },
                create: {
                    email: 'user@example.com',
                    tenantId: 'tenant-123',
                    name: 'New User',
                    profile: {
                        create: { bio: 'New profile' },
                    },
                },
                update: {
                    name: 'Updated User',
                    profile: {
                        upsert: {
                            create: { bio: 'Created profile' },
                            update: { bio: 'Updated profile' },
                        },
                    },
                },
            },
            selection: {
                $scalars: true,
                profile: {
                    selection: { $scalars: true },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    email_tenantId: {
                        email: parameterize_1.PARAM_PLACEHOLDER,
                        tenantId: parameterize_1.PARAM_PLACEHOLDER,
                    },
                },
                create: {
                    email: parameterize_1.PARAM_PLACEHOLDER,
                    tenantId: parameterize_1.PARAM_PLACEHOLDER,
                    name: parameterize_1.PARAM_PLACEHOLDER,
                    profile: {
                        create: { bio: parameterize_1.PARAM_PLACEHOLDER },
                    },
                },
                update: {
                    name: parameterize_1.PARAM_PLACEHOLDER,
                    profile: {
                        upsert: {
                            create: { bio: parameterize_1.PARAM_PLACEHOLDER },
                            update: { bio: parameterize_1.PARAM_PLACEHOLDER },
                        },
                    },
                },
            },
            selection: {
                $scalars: true,
                profile: {
                    selection: { $scalars: true },
                },
            },
        });
    });
    (0, vitest_1.it)('handles complex filter with multiple relation traversals', () => {
        const query = {
            arguments: {
                where: {
                    AND: [
                        {
                            author: {
                                profile: {
                                    is: {
                                        verified: true,
                                    },
                                },
                            },
                        },
                        {
                            categories: {
                                some: {
                                    parent: {
                                        name: 'Technology',
                                    },
                                },
                            },
                        },
                        {
                            NOT: {
                                tags: {
                                    none: {
                                        name: { in: ['spam', 'blocked'] },
                                    },
                                },
                            },
                        },
                    ],
                },
                orderBy: [{ createdAt: { sort: 'desc' } }, { title: { sort: 'asc' } }],
                take: 20,
                skip: 0,
            },
            selection: {
                $scalars: true,
                author: {
                    selection: {
                        $scalars: true,
                        profile: {
                            selection: { $scalars: true },
                        },
                    },
                },
                categories: {
                    selection: {
                        $scalars: true,
                        parent: {
                            selection: { $scalars: true },
                        },
                    },
                },
                tags: {
                    selection: { $scalars: true },
                },
            },
        };
        (0, vitest_1.expect)((0, parameterize_1.parameterizeQuery)(query)).toEqual({
            arguments: {
                where: {
                    AND: [
                        {
                            author: {
                                profile: {
                                    is: {
                                        verified: parameterize_1.PARAM_PLACEHOLDER,
                                    },
                                },
                            },
                        },
                        {
                            categories: {
                                some: {
                                    parent: {
                                        name: parameterize_1.PARAM_PLACEHOLDER,
                                    },
                                },
                            },
                        },
                        {
                            NOT: {
                                tags: {
                                    none: {
                                        name: { in: [parameterize_1.PARAM_PLACEHOLDER, parameterize_1.PARAM_PLACEHOLDER] },
                                    },
                                },
                            },
                        },
                    ],
                },
                orderBy: [{ createdAt: { sort: 'desc' } }, { title: { sort: 'asc' } }],
                take: 20,
                skip: 0,
            },
            selection: {
                $scalars: true,
                author: {
                    selection: {
                        $scalars: true,
                        profile: {
                            selection: { $scalars: true },
                        },
                    },
                },
                categories: {
                    selection: {
                        $scalars: true,
                        parent: {
                            selection: { $scalars: true },
                        },
                    },
                },
                tags: {
                    selection: { $scalars: true },
                },
            },
        });
    });
});
