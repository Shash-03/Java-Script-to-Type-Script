"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../../_utils/providers");
const waitFor_1 = require("../../_utils/tests/waitFor");
const _matrix_1 = __importDefault(require("./_matrix"));
// https://github.com/prisma/prisma/issues/6578
_matrix_1.default.setupTestSuite(({ provider }) => {
    let _prisma;
    beforeAll(() => {
        _prisma = newPrismaClient({
            log: [
                {
                    emit: 'event',
                    level: 'query',
                },
            ],
        });
    });
    afterAll(async () => {
        await _prisma.$disconnect();
    });
    // TODO Planetscale InvalidArgument desc = Incorrect time value: '2023-09-30T03:07:55.276+00:00
    test('should assert Dates, DateTimes, Times and UUIDs are wrapped in quotes and are deserializable', async () => {
        const date = new Date();
        let paramsString = '';
        // @ts-expect-error - client not typed for log opts for cross generator compatibility - can be improved once we drop the prisma-client-js generator
        _prisma.$on('query', (e) => {
            const event = e;
            if (event.query.includes('INSERT')) {
                paramsString = event.params;
            }
        });
        if (provider === providers_1.Providers.SQLITE) {
            await _prisma.user.create({
                // @ts-test-if: provider === Providers.SQLITE
                data: {
                    dateTime: date,
                },
            });
        }
        else {
            await _prisma.user.create({
                data: {
                    dateTime: date,
                    // @ts-test-if: provider !== Providers.SQLITE
                    date: date,
                    time: date,
                },
            });
        }
        await (0, waitFor_1.waitFor)(() => {
            if (paramsString === '') {
                throw new Error('params not received from query logs');
            }
        });
        // This test is asserting that JSON.parse does not throw because quotes are used
        const params = JSON.parse(paramsString);
        if (provider === providers_1.Providers.SQLITE) {
            expect(params).toHaveLength(3);
        }
        else {
            expect(params).toHaveLength(5);
        }
        params.forEach((param) => {
            const isString = typeof param === 'string';
            expect(isString).toEqual(true);
        });
    });
}, {
    optOut: {
        from: [providers_1.Providers.MONGODB],
        reason: 'Params not applicable to mongodb',
    },
});
