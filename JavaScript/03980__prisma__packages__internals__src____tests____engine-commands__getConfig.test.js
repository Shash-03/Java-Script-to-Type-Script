"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const jestSnapshotSerializer_1 = require("@prisma/get-platform/src/test-utils/jestSnapshotSerializer");
const __1 = require("../..");
describe('getConfig', () => {
    test('should raise a Rust panic when given arguments of the wrong type', async () => {
        expect.assertions(1);
        try {
            // @ts-expect-error
            await (0, __1.getConfig)({ datamodel: true });
        }
        catch (e) {
            const error = e;
            expect((0, __1.isRustPanic)(error)).toBe(true);
        }
    });
    test('empty config', async () => {
        const config = await (0, __1.getConfig)({
            datamodel: `
      datasource db {
        provider = "sqlite"
      }

      model A {
        id Int @id
        name String
      }`,
        });
        expect(config.datasources).toHaveLength(1);
        expect(config.datasources[0].provider).toEqual('sqlite');
        expect(config.generators).toHaveLength(0);
        expect(config.warnings).toHaveLength(0);
        expect((0, jestSnapshotSerializer_1.serialize)(JSON.stringify(config, null, 2))).toMatchSnapshot();
    });
    test('with generator and datasource', async () => {
        const config = await (0, __1.getConfig)({
            datamodel: `
    datasource db {
      provider = "sqlite"
    }

    generator gen {
      provider = "fancy-provider"
      binaryTargets = ["native"]
    }

    model A {
      id Int @id
      name String
    }`,
        });
        expect(config.datasources).toHaveLength(1);
        expect(config.generators).toHaveLength(1);
        expect(config.warnings).toHaveLength(0);
        expect((0, jestSnapshotSerializer_1.serialize)(JSON.stringify(config, null, 2))).toMatchSnapshot();
    });
    test('datasource with env var', async () => {
        process.env.TEST_POSTGRES_URI_FOR_DATASOURCE = 'postgres://user:password@something:5432/db';
        const config = await (0, __1.getConfig)({
            datamodel: `
      datasource db {
        provider = "postgresql"
      }
      `,
        });
        expect((0, jestSnapshotSerializer_1.serialize)(JSON.stringify(config, null, 2))).toMatchSnapshot();
    });
    test('with engineType="library"', async () => {
        const libraryConfig = await (0, __1.getConfig)({
            datamodel: `
      datasource db {
        provider = "sqlite"
      }

      generator gen {
        provider = "fancy-provider"
        engineType = "library"
      }

      model A {
        id Int @id
        name String
      }`,
        });
        expect((0, jestSnapshotSerializer_1.serialize)(JSON.stringify(libraryConfig, null, 2))).toMatchInlineSnapshot(`
      ""{
        "generators": [
          {
            "name": "gen",
            "provider": {
              "fromEnvVar": null,
              "value": "fancy-provider"
            },
            "output": null,
            "config": {
              "engineType": "library"
            },
            "binaryTargets": [
              {
                "fromEnvVar": null,
                "value": "TEST_PLATFORM",
                "native": true
              }
            ],
            "previewFeatures": [],
            "sourceFilePath": "schema.prisma"
          }
        ],
        "datasources": [
          {
            "name": "db",
            "provider": "sqlite",
            "activeProvider": "sqlite",
            "schemas": [],
            "sourceFilePath": "schema.prisma"
          }
        ],
        "warnings": []
      }""
    `);
    });
});
