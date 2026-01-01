"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable @typescript-eslint/no-redundant-type-constituents */
const expect_type_1 = require("expect-type");
const providers_1 = require("../_utils/providers");
const waitFor_1 = require("../_utils/tests/waitFor");
const _common_1 = require("../relation-load-strategy/_common");
const _matrix_1 = __importDefault(require("./_matrix"));
let prisma;
_matrix_1.default.setupTestSuite(({ provider, driverAdapter, clientEngineExecutor }, _suiteMeta, _clientMeta, cliMeta) => {
    const isSqlServer = provider === providers_1.Providers.SQLSERVER;
    beforeEach(() => {
        prisma = newPrismaClient({
            log: [{ emit: 'event', level: 'query' }],
        });
    });
    afterEach(async () => {
        await prisma.$disconnect();
    });
    test('extend specific model', () => {
        const extMethod = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                user: {
                    extMethod,
                },
            },
        });
        xprisma.user.extMethod();
        expect(extMethod).toHaveBeenCalledTimes(1);
        expect(xprisma.post.extMethod).toBeUndefined();
    });
    test('chain $on with $extends', () => {
        const fnEmitter = jest.fn();
        const extMethod = jest.fn();
        const xprisma = newPrismaClient({
            log: [{ emit: 'event', level: 'query' }],
        })
            // @ts-expect-error - client not typed for log opts for cross generator compatibility - can be improved once we drop the prisma-client-js generator
            .$on('query', fnEmitter)
            .$extends({
            model: {
                user: {
                    extMethod,
                },
            },
        });
        xprisma.user.extMethod();
        expect(extMethod).toHaveBeenCalledTimes(1);
    });
    test('extend all models', () => {
        const extMethod = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    extMethod,
                },
            },
        });
        xprisma.user.extMethod();
        xprisma.post.extMethod();
        expect(extMethod).toHaveBeenCalledTimes(2);
    });
    test('pass arguments to ext method', () => {
        const extMethod = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                user: {
                    extMethod,
                },
            },
        });
        xprisma.user.extMethod('hello', 'world');
        expect(extMethod).toHaveBeenCalledWith('hello', 'world');
    });
    test('return value to ext method', () => {
        const extMethod = jest.fn().mockReturnValue('hi!');
        const xprisma = prisma.$extends({
            model: {
                user: {
                    extMethod,
                },
            },
        });
        expect(xprisma.user.extMethod()).toBe('hi!');
    });
    test('specific model extension has precedence over $allModels', () => {
        const genericMethod = jest.fn();
        const specificMethod = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    extMethod: genericMethod,
                },
                user: {
                    extMethod: specificMethod,
                },
            },
        });
        xprisma.user.extMethod();
        expect(specificMethod).toHaveBeenCalled();
        expect(genericMethod).not.toHaveBeenCalled();
    });
    test('last extension takes precedence over earlier ones', () => {
        const firstMethod = jest.fn();
        const secondMethod = jest.fn();
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    extMethod: firstMethod,
                },
            },
        })
            .$extends({
            model: {
                user: {
                    extMethod: secondMethod,
                },
            },
        });
        xprisma.user.extMethod();
        expect(secondMethod).toHaveBeenCalled();
        expect(firstMethod).not.toHaveBeenCalled();
    });
    test('allows to override built-in methods', () => {
        const extMethod = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                user: {
                    findFirst() {
                        extMethod();
                        return undefined;
                    },
                },
            },
        });
        const findFirstData = xprisma.user.findFirst();
        // @ts-expect-error
        void xprisma.user.findFirst({});
        expect(findFirstData).toBeUndefined();
        (0, expect_type_1.expectTypeOf)(findFirstData).toEqualTypeOf();
        expect(extMethod).toHaveBeenCalled();
    });
    test('non-conflicting extensions can co-exist', () => {
        const firstMethod = jest.fn();
        const secondMethod = jest.fn();
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    firstMethod,
                },
            },
        })
            .$extends({
            model: {
                user: {
                    secondMethod,
                },
            },
        });
        xprisma.user.firstMethod();
        xprisma.user.secondMethod();
        expect(firstMethod).toHaveBeenCalled();
        expect(secondMethod).toHaveBeenCalled();
    });
    test('extension methods can call each other', () => {
        const helper = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                user: {
                    helper,
                    extMethod() {
                        this.helper();
                    },
                },
            },
        });
        xprisma.user.extMethod();
        expect(helper).toHaveBeenCalled();
    });
    test('extension methods can call model methods', async () => {
        const xprisma = prisma.$extends({
            model: {
                user: {
                    myFind() {
                        const ctx = Prisma.getExtensionContext(this);
                        return ctx.findMany({});
                    },
                },
            },
        });
        const users = await xprisma.user.myFind();
        expect(users).toEqual([]);
    });
    test('extension methods can call methods of other extensions', () => {
        const firstMethod = jest.fn();
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    firstMethod,
                },
            },
        })
            .$extends({
            model: {
                user: {
                    secondMethod() {
                        const ctx = Prisma.getExtensionContext(this);
                        ctx.firstMethod();
                    },
                },
            },
        });
        xprisma.user.secondMethod();
        expect(firstMethod).toHaveBeenCalled();
    });
    test('empty extension does nothing', async () => {
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    myFind() {
                        const ctx = Prisma.getExtensionContext(this);
                        return ctx.findMany({});
                    },
                },
            },
        })
            .$extends({})
            .$extends({
            model: {
                user: {},
            },
        });
        const users = await xprisma.user.myFind();
        expect(users).toEqual([]);
    });
    test('only accepts methods', () => {
        prisma.$extends({
            // TODO -@-ts-expect-error
            model: {
                badInput: 1,
            },
        });
    });
    test('error in extension methods', () => {
        const xprisma = prisma.$extends({
            name: 'Faulty model',
            model: {
                user: {
                    fail() {
                        throw new Error('Fail!');
                    },
                },
            },
        });
        expect(() => xprisma.user.fail()).toThrowErrorMatchingInlineSnapshot(`"Fail!"`);
    });
    test('error in async methods', async () => {
        const xprisma = prisma.$extends({
            name: 'Faulty model',
            model: {
                user: {
                    fail() {
                        return Promise.reject(new Error('Fail!'));
                    },
                },
            },
        });
        await expect(xprisma.user.fail()).rejects.toThrowErrorMatchingInlineSnapshot(`"Fail!"`);
    });
    test('error in async PrismaPromise methods', async () => {
        const xprisma = prisma.$extends((client) => {
            return client.$extends({
                name: 'Faulty model',
                model: {
                    user: {
                        fail() {
                            const ctx = Prisma.getExtensionContext(this);
                            return ctx.findUnique({
                                // @ts-expect-error
                                badInput: true,
                            });
                        },
                    },
                },
            });
        });
        if (cliMeta.previewFeatures.includes('relationJoins') && _common_1.providersSupportingRelationJoins.includes(provider)) {
            await expect(xprisma.user.fail()).rejects.toThrowErrorMatchingInlineSnapshot(`
          "
          Invalid \`prisma.user.findUnique()\` invocation:

          {
            badInput: true,
            ~~~~~~~~
          ? where?: UserWhereUniqueInput,
          ? relationLoadStrategy?: RelationLoadStrategy
          }

          Unknown argument \`badInput\`. Available options are marked with ?."
        `);
        }
        else {
            await expect(xprisma.user.fail()).rejects.toThrowErrorMatchingInlineSnapshot(`
          "
          Invalid \`prisma.user.findUnique()\` invocation:

          {
            badInput: true,
            ~~~~~~~~
          ? where?: UserWhereUniqueInput
          }

          Unknown argument \`badInput\`. Available options are marked with ?."
        `);
        }
    });
    testIf(provider !== providers_1.Providers.MONGODB && process.platform !== 'win32')('batching of PrismaPromise returning custom model methods', async () => {
        const fnEmitter = jest.fn();
        // @ts-expect-error - client not typed for log opts for cross generator compatibility - can be improved once we drop the prisma-client-js generator
        prisma.$on('query', fnEmitter);
        const xprisma = prisma.$extends({
            model: {
                user: {
                    fn() {
                        const ctx = Prisma.getExtensionContext(this);
                        return Object.assign(ctx.findFirst(), { prop: 'value' });
                    },
                },
            },
        });
        const data = await xprisma.$transaction([xprisma.user.fn(), xprisma.user.fn()]);
        expect(data).toMatchInlineSnapshot(`
        [
          null,
          null,
        ]
      `);
        await (0, waitFor_1.waitFor)(() => {
            const expectation = [
                [{ query: expect.stringContaining('SELECT') }],
                [{ query: expect.stringContaining('SELECT') }],
                [{ query: expect.stringContaining('COMMIT') }],
            ];
            if (driverAdapter === undefined && clientEngineExecutor !== 'remote') {
                // Driver adapters do not issue BEGIN through the query engine.
                expectation.unshift([{ query: expect.stringContaining('BEGIN') }]);
                if (isSqlServer) {
                    expectation.unshift([{ query: expect.stringContaining('SET TRANSACTION') }]);
                }
            }
            expect(fnEmitter).toHaveBeenCalledTimes(expectation.length);
            expect(fnEmitter.mock.calls).toMatchObject(expectation);
        });
    });
    testIf(provider !== providers_1.Providers.MONGODB && process.platform !== 'win32')('batching of PrismaPromise returning custom model methods and query', async () => {
        const fnEmitter = jest.fn();
        // @ts-expect-error - client not typed for log opts for cross generator compatibility - can be improved once we drop the prisma-client-js generator
        prisma.$on('query', fnEmitter);
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    fn() {
                        const ctx = Prisma.getExtensionContext(this);
                        return Object.assign(ctx.findFirst(), { prop: 'value' });
                    },
                },
            },
        })
            .$extends({
            query: {
                $allModels: {
                    async $allOperations({ query, args }) {
                        // test if await has any side effects
                        const data = await query(args);
                        return data;
                    },
                },
            },
        });
        const data = await xprisma.$transaction([xprisma.user.fn(), xprisma.user.fn()]);
        expect(data).toMatchInlineSnapshot(`
                [
                  null,
                  null,
                ]
              `);
        await (0, waitFor_1.waitFor)(() => {
            const expectation = [
                [{ query: expect.stringContaining('SELECT') }],
                [{ query: expect.stringContaining('SELECT') }],
                [{ query: expect.stringContaining('COMMIT') }],
            ];
            if (driverAdapter === undefined && clientEngineExecutor !== 'remote') {
                // Driver adapters do not issue BEGIN through the query engine.
                expectation.unshift([{ query: expect.stringContaining('BEGIN') }]);
                if (isSqlServer) {
                    expectation.unshift([{ query: expect.stringContaining('SET TRANSACTION') }]);
                }
            }
            expect(fnEmitter).toHaveBeenCalledTimes(expectation.length);
            expect(fnEmitter.mock.calls).toMatchObject(expectation);
        });
    });
    test('error in extension methods without name', () => {
        const xprisma = prisma.$extends({
            model: {
                user: {
                    fail() {
                        throw new Error('Fail!');
                    },
                },
            },
        });
        expect(() => xprisma.user.fail()).toThrowErrorMatchingInlineSnapshot(`"Fail!"`);
    });
    test('custom method re-using input types to augment them via intersection', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    findFirstOrCreate(args) {
                        return args;
                    },
                },
            },
        });
        const args = xprisma.user.findFirstOrCreate({
            cache: true,
            where: {
                id: '1',
            },
        });
        (0, expect_type_1.expectTypeOf)(args).toHaveProperty('cache').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(args).toHaveProperty('where').toEqualTypeOf();
    });
    test('custom method re-using input types to augment them via mapped type', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    findFirstOrCreate(args) {
                        return args;
                    },
                },
            },
        });
        const args = xprisma.user.findFirstOrCreate({
            include: null,
            where: {
                id: '1',
            },
        });
        (0, expect_type_1.expectTypeOf)(args).toHaveProperty('include').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(args).toHaveProperty('where').toEqualTypeOf();
    });
    test('custom method re-using output to augment it via intersection', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    findFirstOrCreate(_args) {
                        return {};
                    },
                },
            },
        });
        const data = xprisma.user.findFirstOrCreate({
            where: {
                id: '1',
            },
        });
        (0, expect_type_1.expectTypeOf)(data).toHaveProperty('extra').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(data).toHaveProperty('id').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(data).toHaveProperty('email').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(data).toHaveProperty('firstName').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(data).toHaveProperty('lastName').toEqualTypeOf();
    });
    test('custom method re-using payload output types', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    findFirstOrCreate() {
                        return {};
                    },
                },
            },
        });
        const data = xprisma.user.findFirstOrCreate();
        (0, expect_type_1.expectTypeOf)().toHaveProperty('scalars').toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toHaveProperty('objects').toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toHaveProperty('id').toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toHaveProperty('posts').toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toHaveProperty('scalars').toMatchTypeOf();
        (0, expect_type_1.expectTypeOf)().toHaveProperty('objects').toMatchTypeOf();
    });
    test('custom method that uses exact for narrowing inputs', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    findFirstOrCreate(_args) {
                        return {};
                    },
                },
            },
        });
        const data = xprisma.user.findFirstOrCreate({
            allergies: ['nuts'],
            foodChoice: ['starters', 'main'],
            guestName: 'John',
            vegan: false,
        });
        (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
        void xprisma.user.findFirstOrCreate({
            // @ts-expect-error
            allergies: 'invalid',
            // @ts-expect-error
            foodChoice: ['starters', 'invalid'],
            // @ts-expect-error
            guestName: null,
            // @ts-expect-error
            vegan: 'invalid',
        });
    });
    test('custom method that uses exact for narrowing generic inputs', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    findFirstOrCreate(_args) {
                        return {};
                    },
                },
            },
        });
        const data = xprisma.user.findFirstOrCreate({
            where: {
                email: 'test',
                // @ts-expect-error
                posts: {
                    none: {
                        id: '1',
                    },
                },
            },
            include: {},
        });
        (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
    });
    test('getExtension context on specific model and non-generic this', () => {
        const xprisma = prisma.$extends({
            model: {
                user: {
                    myCustomCallB() { },
                    myCustomCallA() {
                        const ctx = Prisma.getExtensionContext(this);
                        expect(ctx.name).toEqual('User');
                        expect(ctx.$name).toEqual('User');
                        return ctx;
                    },
                },
            },
        });
        const ctx = xprisma.user.myCustomCallA();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('myCustomCallB').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('update').toMatchTypeOf();
    });
    test('getExtension context on generic model and non-generic this', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    myCustomCallB() { },
                    myCustomCallA() {
                        const ctx = Prisma.getExtensionContext(this);
                        expect(ctx.name).toEqual('User');
                        expect(ctx.$name).toEqual('User');
                        return ctx;
                    },
                },
            },
        });
        const ctx = xprisma.user.myCustomCallA();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('$name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('myCustomCallB').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).not.toHaveProperty('update');
    });
    test('getExtension context on specific model and generic this', () => {
        const xprisma = prisma.$extends({
            model: {
                user: {
                    myCustomCallB() { },
                    myCustomCallA() {
                        const ctx = Prisma.getExtensionContext(this);
                        expect(ctx.name).toEqual('User');
                        expect(ctx.$name).toEqual('User');
                        return ctx;
                    },
                },
            },
        });
        const ctx = xprisma.user.myCustomCallA();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('$name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('myCustomCallB').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('update').toMatchTypeOf();
    });
    test('getExtension context on generic model and generic this', () => {
        const xprisma = prisma.$extends({
            model: {
                $allModels: {
                    myCustomCallB() { },
                    myCustomCallA() {
                        const ctx = Prisma.getExtensionContext(this);
                        expect(ctx.name).toEqual('User');
                        expect(ctx.$name).toEqual('User');
                        return ctx;
                    },
                },
            },
        });
        const ctx = xprisma.user.myCustomCallA();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('$name').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('myCustomCallB').toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)(ctx).toHaveProperty('update').toMatchTypeOf();
    });
    test('one specific user extension along a generic $allModels model extension', () => {
        const myCustomCallA = jest.fn();
        const myCustomCallB = jest.fn();
        const xprisma = prisma.$extends({
            model: {
                user: {
                    myCustomCallB(input) {
                        myCustomCallB(input);
                        return input;
                    },
                },
                $allModels: {
                    myCustomCallA(input) {
                        myCustomCallA(input);
                        return input;
                    },
                },
            },
        });
        const results = [
            xprisma.user.myCustomCallA(42),
            xprisma.user.myCustomCallA(42),
            xprisma.user.myCustomCallB('Hello'),
        ];
        // @ts-expect-error
        expect(() => xprisma.post.myCustomCallB('Hello')).toThrow();
        expect(results).toEqual([42, 42, 'Hello']);
        (0, expect_type_1.expectTypeOf)(results).toEqualTypeOf();
        expect(myCustomCallA).toHaveBeenCalledTimes(2);
        expect(myCustomCallA).toHaveBeenCalledWith(42);
        expect(myCustomCallB).toHaveBeenCalledTimes(1);
        expect(myCustomCallB).toHaveBeenCalledWith('Hello');
    });
    test('does not allow to pass invalid properties', async () => {
        const xprisma = prisma.$extends({});
        await expect(xprisma.user.findFirst({
            // @ts-expect-error
            invalid: true,
        })).rejects.toThrow();
    });
    test('input type should be able to be passed to method accepting same input types', () => {
        const xprisma = prisma.$extends({});
        const args = {
            where: {
                id: '1',
            },
            create: {
                email: 'test',
                firstName: 'test',
                lastName: 'test',
            },
            update: {},
        };
        void prisma.user.upsert(args);
        void xprisma.user.upsert(args);
    });
    test('an extension can also reference a previous one via parent on a specific model', async () => {
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    async findFirst(a) {
                        return Promise.resolve(a);
                    },
                },
            },
        })
            .$extends({
            model: {
                user: {
                    async findFirst() {
                        const ctx = Prisma.getExtensionContext(this);
                        const data = await ctx.$parent.user.findFirst('SomeString');
                        expect(data).toEqual('SomeString');
                        (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
                    },
                },
            },
        });
        await xprisma.user.findFirst();
        expect.assertions(1);
    });
    test('an extension can also reference a previous one via parent on $allModels', async () => {
        const xprisma = prisma
            .$extends({
            model: {
                user: {
                    async findFirst(a) {
                        return Promise.resolve(a);
                    },
                },
            },
        })
            .$extends({
            model: {
                $allModels: {
                    async findFirst() {
                        const ctx = Prisma.getExtensionContext(this);
                        const data = await ctx.$parent['user'].findFirst('SomeString');
                        expect(data).toEqual('SomeString');
                        (0, expect_type_1.expectTypeOf)(data).toEqualTypeOf();
                    },
                },
            },
        });
        await xprisma.user.findFirst();
        expect.assertions(1);
    });
}, {
    skipDefaultClientInstance: true,
});
