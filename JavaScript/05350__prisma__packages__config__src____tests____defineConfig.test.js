"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const defaultConfig_1 = require("../defaultConfig");
const defaultTestConfig_1 = require("../defaultTestConfig");
const defineConfig_1 = require("../defineConfig");
(0, vitest_1.describe)('defineConfig', () => {
    const baselineConfig = {};
    (0, vitest_1.test)('defaultConfig', () => {
        const config = (0, defaultConfig_1.defaultConfig)();
        (0, vitest_1.expect)(config).toMatchInlineSnapshot(`
      {
        "loadedFromFile": null,
      }
    `);
        (0, vitest_1.expect)(typeof config.__brand).toEqual('symbol');
    });
    (0, vitest_1.test)('defaultTestConfig', () => {
        const config = (0, defaultTestConfig_1.defaultTestConfig)();
        (0, vitest_1.expect)(config).toMatchInlineSnapshot(`
      {
        "loadedFromFile": null,
      }
    `);
        (0, vitest_1.expect)(typeof config.__brand).toEqual('symbol');
    });
    (0, vitest_1.describe)('experimental', () => {
        (0, vitest_1.test)('if `experimental` is not provided, it should be undefined', () => {
            const config = (0, defineConfig_1.defineConfig)(baselineConfig);
            (0, vitest_1.expect)(config.experimental).toBeUndefined();
            (0, vitest_1.expect)(typeof config.__brand).toEqual('symbol');
        });
        (0, vitest_1.test)('if `experimental` features are provided, they should be configured', () => {
            const config = (0, defineConfig_1.defineConfig)({
                experimental: {
                    externalTables: true,
                },
            });
            (0, vitest_1.expect)(config.experimental).toEqual({
                externalTables: true,
            });
            (0, vitest_1.expect)(typeof config.__brand).toEqual('symbol');
        });
    });
    (0, vitest_1.describe)('datasource', () => {
        (0, vitest_1.test)('when `datasource` configuration is provided, it should set the datasource URLs', () => {
            const config = (0, defineConfig_1.defineConfig)({
                datasource: {
                    url: 'postgresql://DATABASE_URL',
                    shadowDatabaseUrl: 'postgresql://SHADOW_DATABASE_URL',
                },
            });
            (0, vitest_1.expect)(config.datasource).toMatchObject({
                url: 'postgresql://DATABASE_URL',
                shadowDatabaseUrl: 'postgresql://SHADOW_DATABASE_URL',
            });
        });
    });
    (0, vitest_1.describe)('migrations', () => {
        (0, vitest_1.test)('if `seed` is provided, it should be included in the migrations config', () => {
            const config = (0, defineConfig_1.defineConfig)({
                migrations: {
                    seed: 'tsx seed.ts',
                },
            });
            (0, vitest_1.expect)(config.migrations?.seed).toStrictEqual('tsx seed.ts');
        });
    });
    (0, vitest_1.describe)('experimental validation', () => {
        (0, vitest_1.test)('should throw error when tables.external is used without experimental.externalTables', () => {
            (0, vitest_1.expect)(() => (0, defineConfig_1.defineConfig)({
                tables: {
                    external: ['users'],
                },
            })).toThrow('The `tables.external` configuration requires `experimental.externalTables` to be set to `true`.');
        });
        (0, vitest_1.test)('should throw error when migrations.initShadowDb is used without experimental.externalTables', () => {
            (0, vitest_1.expect)(() => (0, defineConfig_1.defineConfig)({
                migrations: {
                    initShadowDb: 'CREATE TABLE users();',
                },
            })).toThrow('The `migrations.initShadowDb` configuration requires `experimental.externalTables` to be set to `true`.');
        });
        vitest_1.test.each([{ whatever: true }, false])('should throw an error when extensions are used without the experimental flag (%o)', (extensions) => {
            const newLocal = {
                experimental: {},
                extensions,
            };
            (0, vitest_1.expect)(() => (0, defineConfig_1.defineConfig)(newLocal)).toThrow('The `extensions` configuration requires `experimental.extensions` to be set to `true`.');
        });
    });
});
