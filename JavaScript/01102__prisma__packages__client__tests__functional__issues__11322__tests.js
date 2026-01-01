"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const _matrix_1 = __importDefault(require("./_matrix"));
_matrix_1.default.setupTestSuite(() => {
    beforeAll(async () => {
        await prisma.component.createMany({
            data: [
                {
                    id: 1,
                    title: 'Blog',
                },
                {
                    id: 2,
                    title: 'Blog 2',
                },
            ],
        });
        await prisma.componentCategory.createMany({
            data: [
                {
                    id: 1,
                    name: 'Blog',
                },
            ],
        });
        await prisma.component.update({
            where: { id: 1 },
            data: {
                categories: { set: { id: 1 } },
            },
        });
        await prisma.component.update({
            where: { id: 2 },
            data: {
                categories: { set: { id: 1 } },
            },
        });
    });
    test('example', async () => {
        const components = await prisma.component.findMany({ include: { categories: true } });
        expect(components[0].categories[0].id).toBe(BigInt('1'));
        expect(components[1].categories[0].id).toBe(BigInt('1'));
    });
}, {
    optOut: {
        from: ['sqlite', 'postgresql', 'mongodb', 'cockroachdb', 'sqlserver'],
        reason: 'mysql specific problem',
    },
});
