"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const node_util_1 = require("node:util");
const getSchema_1 = require("../cli/getSchema");
const fixtures_1 = require("./__utils__/fixtures");
if (process.env.CI) {
    // 5s is often not enough for the "finds the schema path in the root
    // package.json of a yarn workspace from a child package" test on macOS CI.
    jest.setTimeout(60000);
}
process.env.npm_config_user_agent = 'yarn/1.22.4 npm/? node/v12.18.3 darwin x64';
const FIXTURE_CWD = node_path_1.default.resolve(fixtures_1.fixturesPath, 'getSchema');
function toUnixPath(path) {
    return path.replace(/\\/g, '/');
}
async function testSchemaPath({ fixtureName, schemaPathFromArgs, schemaPathFromConfig, }) {
    const cwd = node_path_1.default.resolve(FIXTURE_CWD, fixtureName);
    let asyncResult;
    try {
        const schemaPath = (0, getSchema_1.createSchemaPathInput)({ schemaPathFromArgs, schemaPathFromConfig, baseDir: cwd });
        asyncResult = (await (0, getSchema_1.getSchemaWithPath)({ schemaPath, cwd }))?.schemaPath ?? null;
    }
    catch (e) {
        asyncResult = e;
    }
    if (typeof asyncResult === 'string') {
        asyncResult = (0, node_util_1.stripVTControlCharacters)(toUnixPath(node_path_1.default.relative('.', asyncResult)));
    }
    if (asyncResult instanceof Error) {
        asyncResult.message = (0, node_util_1.stripVTControlCharacters)(toUnixPath(asyncResult.message.replace(__dirname, '.')));
    }
    return asyncResult;
}
it('throws error if schema is not found', async () => {
    const res = await testSchemaPath({ fixtureName: 'no-schema' });
    expect(res).toMatchInlineSnapshot(`
    [Error: Could not find Prisma Schema that is required for this command.
    You can either provide it with \`--schema\` argument,
    set it in your Prisma Config file (e.g., \`prisma.config.ts\`),
    set it as \`prisma.schema\` in your package.json,
    or put it into the default location (\`./prisma/schema.prisma\`, or \`./schema.prisma\`.
    Checked following paths:

    schema.prisma: file not found
    prisma/schema.prisma: file not found

    See also https://pris.ly/d/prisma-schema-location]
  `);
});
it('reads from --schema args first even if path is provided in Prisma config file (e.g., `prisma.config.ts`)', async () => {
    const res = await testSchemaPath({
        fixtureName: 'unconventional-path',
        schemaPathFromArgs: node_path_1.default.resolve(FIXTURE_CWD, 'unconventional-path', 'db', 'schema.prisma'),
        schemaPathFromConfig: node_path_1.default.resolve(FIXTURE_CWD, 'unconventional-path-folder', 'db', 'schema.prisma'),
    });
    expect(res).toMatchInlineSnapshot(`"src/__tests__/__fixtures__/getSchema/unconventional-path/db/schema.prisma"`);
});
it('reads from path provided by prisma.config.ts', async () => {
    const res = await testSchemaPath({
        fixtureName: 'unconventional-path',
        schemaPathFromConfig: node_path_1.default.resolve(FIXTURE_CWD, 'unconventional-path', 'db', 'schema.prisma'),
    });
    expect(res).toMatchInlineSnapshot(`"src/__tests__/__fixtures__/getSchema/unconventional-path/db/schema.prisma"`);
});
it('reads from directory provided by prisma.config.ts', async () => {
    const res = await testSchemaPath({
        fixtureName: 'unconventional-path-folder',
        schemaPathFromConfig: node_path_1.default.resolve(FIXTURE_CWD, 'unconventional-path-folder', 'db'),
    });
    expect(res).toMatchInlineSnapshot(`"src/__tests__/__fixtures__/getSchema/unconventional-path-folder/db"`);
});
it('throws error if prisma.config.ts with single file is used but schema file cannot be found', async () => {
    const res = await testSchemaPath({
        fixtureName: 'no-schema',
        schemaPathFromConfig: node_path_1.default.resolve(FIXTURE_CWD, 'no-schema', 'db', 'schema.prisma'),
    });
    expect(res).toMatchInlineSnapshot(`[Error: Could not load schema from \`./__fixtures__/getSchema/no-schema/db/schema.prisma\` provided by "prisma.config.ts"\`: file or directory not found]`);
});
it('throws error if prisma.config.ts with folder is used but schema files cannot be found', async () => {
    const res = await testSchemaPath({
        fixtureName: 'no-schema',
        schemaPathFromConfig: node_path_1.default.resolve(FIXTURE_CWD, 'no-schema', 'db'),
    });
    expect(res).toMatchInlineSnapshot(`[Error: Could not load schema from \`./__fixtures__/getSchema/no-schema/db\` provided by "prisma.config.ts"\`: file or directory not found]`);
});
it('finds the conventional prisma/schema path without configuration', async () => {
    const res = await testSchemaPath({ fixtureName: 'conventional-path' });
    expect(res).toMatchInlineSnapshot(`"src/__tests__/__fixtures__/getSchema/conventional-path/prisma/schema.prisma"`);
});
it('fails with no schema in workspaces', async () => {
    const res = await testSchemaPath({ fixtureName: 'no-schema-workspaces' });
    expect(res).toMatchInlineSnapshot(`
    [Error: Could not find Prisma Schema that is required for this command.
    You can either provide it with \`--schema\` argument,
    set it in your Prisma Config file (e.g., \`prisma.config.ts\`),
    set it as \`prisma.schema\` in your package.json,
    or put it into the default location (\`./prisma/schema.prisma\`, or \`./schema.prisma\`.
    Checked following paths:

    schema.prisma: file not found
    prisma/schema.prisma: file not found

    See also https://pris.ly/d/prisma-schema-location]
  `);
});
