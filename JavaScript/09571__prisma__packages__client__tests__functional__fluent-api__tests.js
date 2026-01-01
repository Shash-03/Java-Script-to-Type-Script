"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable @typescript-eslint/no-redundant-type-constituents */
const faker_1 = require("@faker-js/faker");
const expect_type_1 = require("expect-type");
const _matrix_1 = __importDefault(require("./_matrix"));
const email = faker_1.faker.internet.email();
const title = faker_1.faker.lorem.sentence();
_matrix_1.default.setupTestSuite((_suiteConfig, _suiteMeta, clientMeta, cliMeta) => {
    const usingRelationJoins = cliMeta.previewFeatures.includes('relationJoins');
    // TODO: broken when using relation joins with driver adapters
    // because of https://github.com/prisma/team-orm/issues/683
    const shouldSkip = clientMeta.driverAdapter && usingRelationJoins;
    describeIf(!shouldSkip)('regular client', () => {
        beforeEach(async () => {
            await prisma.user.deleteMany();
            await prisma.user.create({
                data: {
                    email,
                    posts: {
                        create: {
                            title,
                            published: true,
                        },
                    },
                },
            });
        });
        test('lower-cased relations', async () => {
            const data0 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .property();
            expect(data0).toBe(null);
            (0, expect_type_1.expectTypeOf)(data0).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data0?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data0?.houseId).toEqualTypeOf();
            const data1 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house();
            expect(data1).toBe(null);
            (0, expect_type_1.expectTypeOf)(data1).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data1?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data1?.likeId).toEqualTypeOf();
            const data2 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like();
            expect(data2).toBe(null);
            (0, expect_type_1.expectTypeOf)(data2).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data2?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data2?.userId).toEqualTypeOf();
            const data3 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like()
                .post();
            expect(data3).toBe(null);
            (0, expect_type_1.expectTypeOf)(data3).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data3?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data3?.authorId).toEqualTypeOf();
            const data4 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like()
                .post()
                .author();
            expect(data4).toBe(null);
            (0, expect_type_1.expectTypeOf)(data4).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data4?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data4?.email).toEqualTypeOf();
            const data5 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like()
                .post()
                .author()
                .property();
            expect(data5).toBe(null);
            (0, expect_type_1.expectTypeOf)(data5).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data5?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data5?.houseId).toEqualTypeOf();
        });
        test('upper-cased relations', async () => {
            const data0 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .Banking();
            expect(data0).toBe(null);
            (0, expect_type_1.expectTypeOf)(data0).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data0?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data0?.iban).toEqualTypeOf();
            const data1 = await prisma.user
                .findUnique({
                where: {
                    email,
                },
            })
                .Banking()
                .user();
            expect(data1).toBe(null);
            (0, expect_type_1.expectTypeOf)(data1).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data1?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data1?.email).toEqualTypeOf();
        });
        test('findFirst', async () => {
            const posts = await prisma.user
                .findFirst({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('findFirstOrThrow', async () => {
            const posts = await prisma.user
                .findFirstOrThrow({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('findFirstOrThrow where nested entity is not found', async () => {
            const property = await prisma.user
                .findFirstOrThrow({
                where: {
                    email,
                },
            })
                .property();
            (0, expect_type_1.expectTypeOf)(property).toEqualTypeOf();
            expect(property).toBeNull();
        });
        test('findUniqueOrThrow', async () => {
            const posts = await prisma.user
                .findUniqueOrThrow({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('findUniqueOrThrow where nested entity is not found', async () => {
            const property = await prisma.user
                .findUniqueOrThrow({
                where: {
                    email,
                },
            })
                .property();
            (0, expect_type_1.expectTypeOf)(property).toEqualTypeOf();
            expect(property).toBeNull();
        });
        test('create', async () => {
            const posts = await prisma.user
                .create({
                data: {
                    email: faker_1.faker.internet.email(),
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([]);
        });
        test('update', async () => {
            const posts = await prisma.user
                .update({
                where: {
                    email,
                },
                data: {},
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('upsert', async () => {
            const posts = await prisma.user
                .upsert({
                where: {
                    email,
                },
                create: {
                    email,
                },
                update: {},
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('delete', async () => {
            const posts = await prisma.user
                .delete({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('chaining and selecting', async () => {
            const posts = await prisma.user
                .findFirst({
                where: {
                    email,
                },
            })
                .posts({
                select: {
                    title: true,
                },
            });
            (0, expect_type_1.expectTypeOf)(posts).toBeNullable();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('chaining and selecting twice', async () => {
            const house = await prisma.user
                .findFirst({
                where: {
                    email,
                },
            })
                .property({
                select: {
                    houseId: true,
                },
            })
                .house({
                select: {
                    likeId: true,
                },
            });
            (0, expect_type_1.expectTypeOf)(house).toBeNullable();
            (0, expect_type_1.expectTypeOf)(house).toEqualTypeOf();
            expect(house).toBeNull();
        });
    });
    describeIf(!shouldSkip)('extended client', () => {
        beforeEach(async () => {
            await prisma.$extends({}).user.deleteMany();
            await prisma.$extends({}).user.create({
                data: {
                    email,
                    posts: {
                        create: {
                            title,
                            published: true,
                        },
                    },
                },
            });
        });
        test('lower-cased relations', async () => {
            const data0 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .property();
            expect(data0).toBe(null);
            (0, expect_type_1.expectTypeOf)(data0).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data0?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data0?.houseId).toEqualTypeOf();
            const data1 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house();
            expect(data1).toBe(null);
            (0, expect_type_1.expectTypeOf)(data1).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data1?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data1?.likeId).toEqualTypeOf();
            const data2 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like();
            expect(data2).toBe(null);
            (0, expect_type_1.expectTypeOf)(data2).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data2?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data2?.userId).toEqualTypeOf();
            const data3 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like()
                .post();
            expect(data3).toBe(null);
            (0, expect_type_1.expectTypeOf)(data3).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data3?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data3?.authorId).toEqualTypeOf();
            const data4 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like()
                .post()
                .author();
            expect(data4).toBe(null);
            (0, expect_type_1.expectTypeOf)(data4).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data4?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data4?.email).toEqualTypeOf();
            const data5 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .property()
                .house()
                .like()
                .post()
                .author()
                .property();
            expect(data5).toBe(null);
            (0, expect_type_1.expectTypeOf)(data5).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data5?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data5?.houseId).toEqualTypeOf();
        });
        test('upper-cased relations', async () => {
            const data0 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .Banking();
            expect(data0).toBe(null);
            (0, expect_type_1.expectTypeOf)(data0).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data0?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data0?.iban).toEqualTypeOf();
            const data1 = await prisma
                .$extends({})
                .user.findUnique({
                where: {
                    email,
                },
            })
                .Banking()
                .user();
            expect(data1).toBe(null);
            (0, expect_type_1.expectTypeOf)(data1).toBeNullable();
            (0, expect_type_1.expectTypeOf)(data1?.id).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(data1?.email).toEqualTypeOf();
        });
        test('findFirst', async () => {
            const posts = await prisma
                .$extends({})
                .user.findFirst({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('findFirstOrThrow', async () => {
            const posts = await prisma
                .$extends({})
                .user.findFirstOrThrow({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('findFirstOrThrow where nested entity is not found', async () => {
            const property = await prisma
                .$extends({})
                .user.findFirstOrThrow({
                where: {
                    email,
                },
            })
                .property();
            (0, expect_type_1.expectTypeOf)(property).toBeNullable();
            (0, expect_type_1.expectTypeOf)(property).toEqualTypeOf();
            expect(property).toBeNull();
        });
        test('findUniqueOrThrow', async () => {
            const posts = await prisma
                .$extends({})
                .user.findUniqueOrThrow({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('findUniqueOrThrow where nested entity is not found', async () => {
            const property = await prisma
                .$extends({})
                .user.findUniqueOrThrow({
                where: {
                    email,
                },
            })
                .property();
            (0, expect_type_1.expectTypeOf)(property).toBeNullable();
            (0, expect_type_1.expectTypeOf)(property).toEqualTypeOf();
            expect(property).toBeNull();
        });
        test('create', async () => {
            const posts = await prisma
                .$extends({})
                .user.create({
                data: {
                    email: faker_1.faker.internet.email(),
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([]);
        });
        test('update', async () => {
            const posts = await prisma
                .$extends({})
                .user.update({
                where: {
                    email,
                },
                data: {},
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('upsert', async () => {
            const posts = await prisma
                .$extends({})
                .user.upsert({
                where: {
                    email,
                },
                create: {
                    email,
                },
                update: {},
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('delete', async () => {
            const posts = await prisma
                .$extends({})
                .user.delete({
                where: {
                    email,
                },
            })
                .posts();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('chaining and selecting', async () => {
            const posts = await prisma
                .$extends({})
                .user.findFirst({
                where: {
                    email,
                },
            })
                .posts({
                select: {
                    title: true,
                },
            });
            (0, expect_type_1.expectTypeOf)(posts).toBeNullable();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toEqual([expect.objectContaining({ title })]);
        });
        test('chaining and selecting twice', async () => {
            const posts = await prisma
                .$extends({})
                .user.findFirst({
                where: {
                    email,
                },
            })
                .property({
                select: {
                    houseId: true,
                },
            })
                .house({
                select: {
                    likeId: true,
                },
            });
            (0, expect_type_1.expectTypeOf)(posts).toBeNullable();
            (0, expect_type_1.expectTypeOf)(posts).toEqualTypeOf();
            expect(posts).toBeNull();
        });
        test('findUniqueOrThrow with required to-one relation', () => {
            const result = prisma.property
                .findUniqueOrThrow({
                where: {
                    id: '123',
                },
            })
                .house();
            (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
        });
        test('findFirstOrThrow with required to-one relation', () => {
            const result = prisma.property
                .findUniqueOrThrow({
                where: {
                    id: '123',
                },
            })
                .house();
            (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
        });
        test('findUniqueOrThrow with required to-one relation circling back to optional relation', () => {
            const result = prisma.property
                .findUniqueOrThrow({
                where: {
                    id: '123',
                },
            })
                .house()
                .like()
                .user()
                .property();
            (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
        });
        test('findFirstOrThrow with required to-one relation circling back to optional relation', () => {
            const result = prisma.property
                .findUniqueOrThrow({
                where: {
                    id: '123',
                },
            })
                .house()
                .like()
                .user()
                .property();
            (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
        });
    });
    test('findUniqueOrThrow with required to-one relation', () => {
        const result = prisma
            .$extends({})
            .property.findUniqueOrThrow({
            where: {
                id: '123',
            },
        })
            .house();
        (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
    });
    test('findFirstOrThrow with required to-one relation', () => {
        const result = prisma
            .$extends({})
            .property.findUniqueOrThrow({
            where: {
                id: '123',
            },
        })
            .house();
        (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
    });
    test('findUniqueOrThrow with required to-one relation circling back to optional relation', () => {
        const result = prisma
            .$extends({})
            .property.findUniqueOrThrow({
            where: {
                id: '123',
            },
        })
            .house()
            .like()
            .user()
            .property();
        (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
    });
    test('findFirstOrThrow with required to-one relation circling back to optional relation', () => {
        const result = prisma
            .$extends({})
            .property.findUniqueOrThrow({
            where: {
                id: '123',
            },
        })
            .house()
            .like()
            .user()
            .property();
        (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
    });
});
