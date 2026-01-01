"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const faker_1 = require("@faker-js/faker");
const copycat_1 = require("@snaplet/copycat");
const expect_type_1 = require("expect-type");
const providers_1 = require("../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
const email = faker_1.faker.internet.email();
_matrix_1.default.setupTestSuite((_suiteConfig, _suiteMeta) => {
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
    test('extended client in tx can rollback via normal call', async () => {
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
        const result = xprisma.$transaction([
            xprisma.user.create({
                data: {
                    id: copycat_1.copycat.uuid(1).replaceAll('-', '').slice(-24),
                    email: 'jane@smith.com',
                    firstName: 'Jane',
                    lastName: 'Smith',
                },
            }),
            xprisma.user.create({
                data: {
                    id: copycat_1.copycat.uuid(2).replaceAll('-', '').slice(-24),
                    email: 'jane@smith.com',
                    firstName: 'Jane',
                    lastName: 'Smith',
                },
            }),
        ]);
        await expect(result).rejects.toMatchPrismaErrorSnapshot();
        const users = await prisma.user.findMany({ where: { email: 'jane@smith.com' } });
        expect(users).toHaveLength(0);
    });
    test('extended client in tx works via normal call', async () => {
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
        await xprisma.$transaction([
            xprisma.user.create({
                data: {
                    email: 'jane@smith.com',
                    firstName: 'Jane',
                    lastName: 'Smith',
                },
            }),
        ]);
        const users = await prisma.user.findMany({ where: { email: 'jane@smith.com' } });
        expect(users).toHaveLength(1);
    });
    test('extended client in tx can rollback via custom call', async () => {
        const xprisma = prisma
            .$extends({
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
        })
            .$extends({
            model: {
                $allModels: {
                    createAlt(args) {
                        return this.create(args);
                    },
                },
            },
        });
        const result = xprisma.$transaction([
            xprisma.user.createAlt({
                data: {
                    id: copycat_1.copycat.uuid(1).replaceAll('-', '').slice(-24),
                    email: 'jane@smith.com',
                    firstName: 'Jane',
                    lastName: 'Smith',
                },
            }),
            xprisma.user.createAlt({
                data: {
                    id: copycat_1.copycat.uuid(2).replaceAll('-', '').slice(-24),
                    email: 'jane@smith.com',
                    firstName: 'Jane',
                    lastName: 'Smith',
                },
            }),
        ]);
        await expect(result).rejects.toMatchPrismaErrorSnapshot();
        const users = await prisma.user.findMany({ where: { email: 'jane@smith.com' } });
        expect(users).toHaveLength(0);
    });
    test('extended client in tx works via custom call', async () => {
        const xprisma = prisma
            .$extends({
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
        })
            .$extends({
            model: {
                $allModels: {
                    createAlt(args) {
                        return this.create(args);
                    },
                },
            },
        });
        await xprisma.$transaction([
            xprisma.user.create({
                data: {
                    email: 'jane@smith.com',
                    firstName: 'Jane',
                    lastName: 'Smith',
                },
            }),
        ]);
        const users = await prisma.user.findMany({ where: { email: 'jane@smith.com' } });
        expect(users).toHaveLength(1);
    });
    test('isolation level is properly reflected in extended client', () => {
        ;
        async () => {
            const xprisma = prisma.$extends({});
            // @ts-test-if: provider !== Providers.MONGODB
            const data = await xprisma.$transaction([xprisma.user.findFirst({ select: { id: true } })], {
                isolationLevel: 'Serializable',
            });
            (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
        };
    });
    test('type inference allows for destructuring the array', () => {
        ;
        async () => {
            const xprisma = prisma.$extends({});
            const [data, count] = await xprisma.$transaction([
                xprisma.user.findFirst({ select: { id: true } }),
                xprisma.user.count(),
            ]);
            (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
            (0, expect_type_1.expectTypeOf)(count).toEqualTypeOf();
        };
    });
}, {
    skipDriverAdapter: {
        from: [providers_1.AdapterProviders.JS_D1, providers_1.AdapterProviders.JS_LIBSQL],
        reason: 'js_d1: batch transaction needs to be implemented. Unskip once https://github.com/prisma/team-orm/issues/997 is done; ' +
            'js_libsql: SIGABRT due to panic in libsql (not yet implemented: array)', // TODO: ORM-867
    },
});
