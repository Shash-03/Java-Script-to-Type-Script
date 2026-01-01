"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const faker_1 = require("@faker-js/faker");
const expect_type_1 = require("expect-type");
const providers_1 = require("../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
const email = faker_1.faker.internet.email();
function prismaWithExtension() {
    return prisma.$extends({
        result: {
            user: {
                fullName: {
                    needs: { firstName: true, lastName: true },
                    compute(user) {
                        return `${user.firstName} ${user.lastName}`;
                    },
                },
            },
        },
    });
}
_matrix_1.default.setupTestSuite(() => {
    beforeEach(async () => {
        await prisma.post.deleteMany();
        await prisma.user.deleteMany();
        const { id: userId } = await prisma.user.create({
            data: {
                email,
                firstName: 'John',
                lastName: 'Smith',
            },
        });
        await prisma.post.create({
            data: {
                user: { connect: { id: userId } },
            },
        });
    });
    test('findFirst', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.findFirst({});
        expect(user?.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(user?.fullName).toEqualTypeOf();
    });
    test('findFirst using $allModels', async () => {
        const xprisma = prisma.$extends({
            result: {
                $allModels: {
                    computed: {
                        compute: () => 123,
                    },
                },
            },
        });
        const user = await xprisma.user.findFirst({});
        expect(user?.computed).toBe(123);
        (0, expect_type_1.expectTypeOf)(user?.computed).toEqualTypeOf();
    });
    test('findUnique', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.findUnique({ where: { email } });
        expect(user?.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(user?.fullName).toEqualTypeOf();
    });
    test('findMany', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.findMany({});
        expect(user[0].fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(user[0].fullName).toEqualTypeOf();
    });
    test('create', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.create({
            data: {
                firstName: 'Max',
                lastName: 'Mustermann',
                email: faker_1.faker.internet.email(),
            },
        });
        expect(user.fullName).toBe('Max Mustermann');
        (0, expect_type_1.expectTypeOf)(user.fullName).toEqualTypeOf();
    });
    test('update', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.update({
            where: { email },
            data: { firstName: 'Jane' },
        });
        expect(user.fullName).toBe('Jane Smith');
        (0, expect_type_1.expectTypeOf)(user.fullName).toEqualTypeOf();
    });
    test('upsert - update', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.upsert({
            where: { email },
            update: { firstName: 'Jane' },
            create: { email, firstName: 'Create', lastName: 'Shouldnothappen' },
        });
        expect(user.fullName).toBe('Jane Smith');
        (0, expect_type_1.expectTypeOf)(user.fullName).toEqualTypeOf();
    });
    test('upsert - create', async () => {
        const nonExistingEmail = faker_1.faker.internet.email();
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.upsert({
            where: { email: nonExistingEmail },
            update: { firstName: 'Update', lastName: 'Shouldnothappen' },
            create: { email: nonExistingEmail, firstName: 'Jane', lastName: 'Smith' },
        });
        expect(user.fullName).toBe('Jane Smith');
    });
    test('when using select', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.findFirst({
            select: {
                fullName: true,
            },
        });
        expect(user?.fullName).toBe('John Smith');
        expect(user).not.toHaveProperty('firstName');
        expect(user).not.toHaveProperty('lastName');
        (0, expect_type_1.expectTypeOf)(user?.fullName).toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(user).not.toHaveProperty('firstName');
        (0, expect_type_1.expectTypeOf)(user).not.toHaveProperty('lastName');
    });
    test('when using select and $allModels', async () => {
        const xprisma = prisma.$extends({
            result: {
                $allModels: {
                    computed: {
                        compute: () => 123,
                    },
                },
            },
        });
        const user = await xprisma.user.findFirst({
            select: {
                id: true, // TODO: since computed field has no dependencies,
                // we need to query at least one non-computed field in order for query to succeed
                computed: true,
            },
        });
        expect(user?.computed).toBe(123);
        (0, expect_type_1.expectTypeOf)(user?.computed).toEqualTypeOf();
    });
    test('relationships: with include', async () => {
        const xprisma = prismaWithExtension();
        const post = await xprisma.post.findFirst({ include: { user: true } });
        expect(post?.user.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(post?.user.fullName).toEqualTypeOf();
    });
    test('relationships: with select', async () => {
        const xprisma = prismaWithExtension();
        const post = await xprisma.post.findFirst({ select: { user: true } });
        expect(post?.user.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(post?.user.fullName).toEqualTypeOf();
    });
    test('relationships: with deep select', async () => {
        const xprisma = prismaWithExtension();
        const post = await xprisma.post.findFirst({ select: { user: { select: { fullName: true } } } });
        expect(post?.user.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(post?.user.fullName).toEqualTypeOf();
    });
    test('relationships: mixed include and select', async () => {
        const xprisma = prismaWithExtension();
        const post = await xprisma.post.findFirst({ include: { user: { select: { fullName: true } } } });
        expect(post?.user.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(post?.user.fullName).toEqualTypeOf();
    });
    test('dependencies between computed fields', async () => {
        const xprisma = prismaWithExtension().$extends({
            result: {
                user: {
                    loudName: {
                        needs: { fullName: true },
                        compute(user) {
                            (0, expect_type_1.expectTypeOf)(user.fullName).toEqualTypeOf();
                            return user.fullName.toUpperCase();
                        },
                    },
                },
            },
        });
        const user = await xprisma.user.findFirst();
        expect(user?.loudName).toBe('JOHN SMITH');
        (0, expect_type_1.expectTypeOf)(user?.loudName).toEqualTypeOf();
    });
    test('shadowing dependency', async () => {
        const xprisma = prisma.$extends({
            result: {
                user: {
                    firstName: {
                        needs: { firstName: true },
                        compute(user) {
                            return user.firstName.toUpperCase();
                        },
                    },
                },
            },
        });
        const user = await xprisma.user.findFirst();
        expect(user?.firstName).toBe('JOHN');
        (0, expect_type_1.expectTypeOf)(user?.firstName).toEqualTypeOf();
    });
    test('shadowing dependency multiple times', async () => {
        const xprisma = prisma
            .$extends({
            result: {
                user: {
                    firstName: {
                        needs: { firstName: true },
                        compute(user) {
                            return user.firstName.toUpperCase();
                        },
                    },
                },
            },
        })
            .$extends({
            result: {
                user: {
                    firstName: {
                        needs: { firstName: true },
                        compute(user) {
                            return `${user.firstName}!!!`;
                        },
                    },
                },
            },
        });
        const user = await xprisma.user.findFirst();
        expect(user?.firstName).toBe('JOHN!!!');
        (0, expect_type_1.expectTypeOf)(user?.firstName).toEqualTypeOf();
    });
    test('empty extension does nothing', async () => {
        const xprisma = prismaWithExtension()
            .$extends({
            result: {},
        })
            .$extends({
            result: {
                user: {},
            },
        });
        const user = await xprisma.user.findFirst({});
        expect(user?.fullName).toBe('John Smith');
        (0, expect_type_1.expectTypeOf)(user?.fullName).toEqualTypeOf();
    });
    test('with null result', async () => {
        const xprisma = prismaWithExtension();
        const user = await xprisma.user.findUnique({ where: { email: 'nothere@example.com' } });
        expect(user).toBeNull();
        (0, expect_type_1.expectTypeOf)(user).toBeNullable();
    });
    test('error in computed field', async () => {
        const xprisma = prisma.$extends({
            name: 'Faulty extension',
            result: {
                user: {
                    fullName: {
                        needs: { firstName: true, lastName: true },
                        compute() {
                            throw new Error('oops!');
                        },
                    },
                },
            },
        });
        const user = await xprisma.user.findFirstOrThrow({});
        expect(() => user.fullName).toThrowErrorMatchingInlineSnapshot(`"oops!"`);
        (0, expect_type_1.expectTypeOf)(() => user.fullName).toEqualTypeOf();
    });
    test('error in computed field with no name', async () => {
        const xprisma = prisma.$extends({
            result: {
                user: {
                    fullName: {
                        needs: { firstName: true, lastName: true },
                        compute() {
                            throw new Error('oops!');
                        },
                    },
                },
            },
        });
        const user = await xprisma.user.findFirstOrThrow({});
        expect(() => user.fullName).toThrowErrorMatchingInlineSnapshot(`"oops!"`);
        (0, expect_type_1.expectTypeOf)(() => user.fullName).toEqualTypeOf();
    });
    test('nested includes should include scalars and relations', async () => {
        const xprisma = prisma.$extends({
            result: {
                user: {
                    fullName: {
                        needs: { firstName: true, lastName: true },
                        compute(user) {
                            return `${user.firstName} ${user.lastName}`;
                        },
                    },
                },
            },
        });
        const user = await xprisma.user.findFirstOrThrow({
            include: {
                posts: {
                    where: {}, // testing with where as it caused issues
                    include: {
                        user: {
                            include: {
                                posts: true,
                            },
                        },
                    },
                },
            },
        });
        (0, expect_type_1.expectTypeOf)(user.id).toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(user.posts[0].id).toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(user.posts[0].user.id).toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(user.posts[0].user.posts[0].id).toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(user.posts[0].user.posts[0]).not.toHaveProperty('user');
    });
    test('when any type is passed as an input default selection type is returned', () => {
        ;
        async () => {
            const xprisma = prisma.$extends({});
            const data = await xprisma.user.findFirstOrThrow({});
            (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
        };
    });
    test('when args have both include and select and one of them is optional, result includes both', () => {
        ;
        async () => {
            const xprisma = prisma.$extends({});
            const userFindMany = {};
            // testing for extended client
            const usersXPrisma = await xprisma.user.findMany({
                ...userFindMany,
                include: {
                    posts: true,
                },
            });
            // regular client should be the same
            const usersPrisma = await prisma.user.findMany({
                ...userFindMany,
                include: {
                    posts: true,
                },
            });
            (0, expect_type_1.expectTypeOf)(usersXPrisma[0].email).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(usersXPrisma[0].posts).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(usersPrisma[0].email).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(usersPrisma[0].posts).toEqualTypeOf();
        };
    });
}, {
    skip(when, suiteConfig) {
        when(suiteConfig.previewFeatures?.includes('relationJoins') === true, 'https://github.com/prisma/prisma/issues/22971');
    },
    skipDriverAdapter: {
        from: [providers_1.AdapterProviders.JS_LIBSQL],
        reason: 'js_libsql: SIGABRT due to panic in libsql (not yet implemented: array)', // TODO: ORM-867
    },
});
