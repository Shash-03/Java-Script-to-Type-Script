"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const faker_1 = require("@faker-js/faker");
const _matrix_1 = require("./_matrix");
const _testData_1 = require("./_testData");
const id = faker_1.faker.database.mongodbObjectId();
(0, _matrix_1.setupTestSuite)(() => {
    beforeAll(async () => {
        await prisma.comment.create({ data: (0, _testData_1.commentDataA)(id) });
    });
    test('simple', async () => {
        const comment = await prisma.comment.findFirst({
            where: { id },
        });
        expect(comment).toMatchInlineSnapshot({ id: expect.any(String) }, `
      {
        "content": {
          "text": "Hello World",
          "upvotes": [
            {
              "userId": "10",
              "vote": true,
            },
          ],
        },
        "country": null,
        "id": Any<String>,
      }
    `);
    });
    test('select', async () => {
        const comment = await prisma.comment.findFirst({
            where: { id },
            select: {
                content: {
                    select: {
                        text: true,
                    },
                },
            },
        });
        expect(comment).toMatchInlineSnapshot(`
      {
        "content": {
          "text": "Hello World",
        },
      }
    `);
    });
    test('orderBy', async () => {
        const comment = await prisma.comment.findFirst({
            where: { id },
            orderBy: {
                content: {
                    upvotes: {
                        _count: 'desc',
                    },
                },
            },
        });
        expect(comment).toMatchInlineSnapshot({ id: expect.any(String) }, `
      {
        "content": {
          "text": "Hello World",
          "upvotes": [
            {
              "userId": "10",
              "vote": true,
            },
          ],
        },
        "country": null,
        "id": Any<String>,
      }
    `);
    });
    test('filter isSet', async () => {
        const comment = await prisma.comment.findFirst({
            where: { id, country: { isSet: true } },
        });
        expect(comment).toBeNull();
    });
});
