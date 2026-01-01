"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const get_platform_1 = require("@prisma/get-platform");
const Generate_1 = require("../../Generate");
const handlePromotions_1 = require("../../utils/handlePromotions");
const config_context_1 = require("../_utils/config-context");
const ctx = get_platform_1.jestContext.new().add((0, get_platform_1.jestConsoleContext)()).add((0, config_context_1.configContextContributor)()).assemble();
describe('prisma.config.ts', () => {
    it('should not require a datasource in the config by default', async () => {
        ctx.fixture('no-config');
        const result = Generate_1.Generate.new().parse([], await ctx.config());
        await expect(result).resolves.toBeDefined();
    });
    it('using `--sql` should require a datasource in the config', async () => {
        ctx.fixture('no-config');
        const result = Generate_1.Generate.new().parse(['--sql'], await ctx.config());
        await expect(result).rejects.toThrowErrorMatchingInlineSnapshot(`"The datasource.url property is required in your Prisma config file when using prisma generate --sql."`);
    });
});
describe('using cli', () => {
    // Replace any possible entry in `promotions`'s texts with a fixed string to make the snapshot stable
    function sanitiseStdout(stdout) {
        return Object.values(handlePromotions_1.promotions)
            .map((promotion) => (0, handlePromotions_1.renderPromotion)(promotion))
            .reduce((acc, curr) => {
            return acc.replace(curr, 'Tip: MOCKED RANDOM TIP');
        }, stdout)
            .trimEnd();
    }
    it('should work with a custom output dir', async () => {
        ctx.fixture('example-project');
        const data = await ctx.cli('generate');
        const stdout = sanitiseStdout(data.stdout);
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        expect(stdout).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: MOCKED RANDOM TIP"
    `);
        expect(data.stderr).toMatchInlineSnapshot(`
      "Loaded Prisma config from prisma.config.ts.

      Prisma schema loaded from prisma/schema.prisma."
    `);
    }, 60000); // timeout
    it('should work with prisma schema folder', async () => {
        ctx.fixture('multi-schema-files/valid-custom-output');
        const data = await ctx.cli('generate', '--schema=./prisma/schema');
        const stdout = sanitiseStdout(data.stdout);
        expect(stdout).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./prisma/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: MOCKED RANDOM TIP"
    `);
        expect(data.stderr).toMatchInlineSnapshot(`"Prisma schema loaded from prisma/schema."`);
    });
    it('should display the right yarn command for custom outputs', async () => {
        ctx.fixture('custom-output-yarn');
        const data = await ctx.cli('generate');
        const stdout = sanitiseStdout(data.stdout);
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        expect(stdout).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: MOCKED RANDOM TIP"
    `);
        expect(data.stderr).toMatchInlineSnapshot(`
      "Loaded Prisma config from prisma.config.ts.

      Prisma schema loaded from prisma/schema.prisma."
    `);
    });
    it('should display the right npm command for custom outputs', async () => {
        ctx.fixture('custom-output-npm');
        const data = await ctx.cli('generate');
        const stdout = sanitiseStdout(data.stdout);
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        expect(stdout).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: MOCKED RANDOM TIP"
    `);
        expect(data.stderr).toMatchInlineSnapshot(`
      "Loaded Prisma config from prisma.config.ts.

      Prisma schema loaded from prisma/schema.prisma."
    `);
    });
    it('should display the right pnpm command for custom outputs', async () => {
        ctx.fixture('custom-output-pnpm');
        const data = await ctx.cli('generate');
        const stdout = sanitiseStdout(data.stdout);
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        expect(stdout).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: MOCKED RANDOM TIP"
    `);
        expect(data.stderr).toMatchInlineSnapshot(`
      "Loaded Prisma config from prisma.config.ts.

      Prisma schema loaded from prisma/schema.prisma."
    `);
    });
    it('displays basic instructions in default outputs', async () => {
        ctx.fixture('default-output');
        const data = await ctx.cli('generate');
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        // use regex to extract the output location below with a dummy location
        const outputLocation = data.stdout.match(/to (.*) in/)?.[1];
        let stdout = sanitiseStdout(data.stdout);
        stdout = stdout.replace(outputLocation, '<output>');
        expect(stdout).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to <output> in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: MOCKED RANDOM TIP"
    `);
        expect(data.stderr).toMatchInlineSnapshot(`
      "Loaded Prisma config from prisma.config.ts.

      Prisma schema loaded from prisma/schema.prisma."
    `);
    });
});
describe('prisma-client-js should work with no models', () => {
    const generateWithNoModels = async (ctx) => {
        const data = await ctx.cli('generate');
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        return data;
    };
    test('with sqlite', async () => {
        ctx.fixture('no-models-prisma-client-js/sqlite');
        await generateWithNoModels(ctx);
    });
    test('with mysql', async () => {
        ctx.fixture('no-models-prisma-client-js/mysql');
        await generateWithNoModels(ctx);
    });
    test('with postgresql', async () => {
        ctx.fixture('no-models-prisma-client-js/postgresql');
        await generateWithNoModels(ctx);
    });
    test('with sqlserver', async () => {
        ctx.fixture('no-models-prisma-client-js/sqlserver');
        await generateWithNoModels(ctx);
    });
    test('with mongo', async () => {
        ctx.fixture('no-models-prisma-client-js/mongo');
        await generateWithNoModels(ctx);
    });
});
describe('prisma-client should work with no models', () => {
    const generateWithNoModels = async (ctx) => {
        const data = await ctx.cli('generate');
        if (typeof data.signal === 'number' && data.signal !== 0) {
            throw new Error(data.stderr + data.stdout);
        }
        return data;
    };
    test('with sqlite', async () => {
        ctx.fixture('no-models-prisma-client/sqlite');
        await generateWithNoModels(ctx);
    });
    test('with mysql', async () => {
        ctx.fixture('no-models-prisma-client/mysql');
        await generateWithNoModels(ctx);
    });
    test('with postgresql', async () => {
        ctx.fixture('no-models-prisma-client/postgresql');
        await generateWithNoModels(ctx);
    });
    test('with sqlserver', async () => {
        ctx.fixture('no-models-prisma-client/sqlserver');
        await generateWithNoModels(ctx);
    });
});
it('should hide hints with --no-hints', async () => {
    ctx.fixture('example-project');
    const data = await ctx.cli('generate', '--no-hints');
    if (typeof data.signal === 'number' && data.signal !== 0) {
        throw new Error(data.stderr + data.stdout);
    }
    expect(data.stdout).toMatchInlineSnapshot(`
    "
    ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms
    "
  `);
    expect(data.stderr).toMatchInlineSnapshot(`
    "Loaded Prisma config from prisma.config.ts.

    Prisma schema loaded from prisma/schema.prisma."
  `);
});
it('should call the survey handler when hints are not disabled', async () => {
    ctx.fixture('example-project');
    const handler = jest.fn();
    const generate = new Generate_1.Generate(handler);
    await generate.parse([], await ctx.config());
    expect(handler).toHaveBeenCalledTimes(1);
});
it('should not call the survey handler when hints are disabled', async () => {
    ctx.fixture('example-project');
    const handler = jest.fn();
    const generate = new Generate_1.Generate(handler);
    await generate.parse(['--no-hints'], await ctx.config());
    expect(handler).not.toHaveBeenCalled();
});
it('should error with exit code 1 with incorrect schema', async () => {
    ctx.fixture('broken-example-project');
    await expect(ctx.cli('generate').catch((e) => e.exitCode)).resolves.toEqual(1);
});
it('should work with a custom generator', async () => {
    ctx.fixture('custom-generator');
    const data = await ctx.cli('generate');
    if (typeof data.signal === 'number' && data.signal !== 0) {
        throw new Error(data.stderr + data.stdout);
    }
    expect(data.stdout).toContain(`I am a minimal generator`);
}, 75000); // timeout
describe('prisma-client-ts validation', () => {
    it('should throw errors for an unknown compilerBuild', async () => {
        ctx.fixture('invalid-compiler-build');
        const output = Generate_1.Generate.new().parse([], await ctx.config());
        await expect(output).rejects.toThrowErrorMatchingInlineSnapshot(`
      "
      Invalid compiler build: "invalid", expected one of: "fast", "small"

      "
    `);
    });
});
describe('prisma-client-js validation', () => {
    it('should throw errors for an unknown compilerBuild', async () => {
        ctx.fixture('invalid-compiler-build-client-js');
        const output = Generate_1.Generate.new().parse([], await ctx.config());
        await expect(output).rejects.toThrowErrorMatchingInlineSnapshot(`
      "
      Invalid compiler build: "invalid", expected one of: "fast", "small"

      "
    `);
    });
});
describe('--schema from project directory', () => {
    beforeEach(() => {
        jest.spyOn(Math, 'random').mockReturnValue(0.1);
    });
    afterEach(() => {
        jest.spyOn(Math, 'random').mockRestore();
    });
    it('--schema relative path: should work', async () => {
        expect.assertions(1);
        ctx.fixture('generate-from-project-dir');
        const result = await Generate_1.Generate.new().parse(['--schema=./schema.prisma'], await ctx.config());
        expect(result).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./@prisma/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate
      "
    `);
    });
    it('--schema relative path: should fail - invalid path', async () => {
        ctx.fixture('generate-from-project-dir');
        const result = Generate_1.Generate.new().parse(['--schema=./doesnotexists.prisma'], await ctx.config());
        await expect(result).rejects.toThrowErrorMatchingInlineSnapshot(`"Could not load \`--schema\` from provided path \`doesnotexists.prisma\`: file or directory not found"`);
    });
    it('--schema absolute path: should work', async () => {
        ctx.fixture('generate-from-project-dir');
        const absoluteSchemaPath = node_path_1.default.resolve('./schema.prisma');
        const output = await Generate_1.Generate.new().parse([`--schema=${absoluteSchemaPath}`], await ctx.config());
        expect(output).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./@prisma/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate
      "
    `);
    });
    it('--schema absolute path: should fail - invalid path', async () => {
        ctx.fixture('generate-from-project-dir');
        const absoluteSchemaPath = node_path_1.default.resolve('./doesnotexists.prisma');
        const result = Generate_1.Generate.new().parse([`--schema=${absoluteSchemaPath}`], await ctx.config());
        await expect(result).rejects.toThrowErrorMatchingInlineSnapshot(`"Could not load \`--schema\` from provided path \`doesnotexists.prisma\`: file or directory not found"`);
    });
    it('should throw errors if schema does not exist at default path', async () => {
        ctx.fixture('empty');
        const output = Generate_1.Generate.new().parse([], await ctx.config());
        await expect(output).rejects.toThrowErrorMatchingInlineSnapshot(`
      "Could not find Prisma Schema that is required for this command.
      You can either provide it with \`--schema\` argument,
      set it in your Prisma Config file (e.g., \`prisma.config.ts\`),
      set it as \`prisma.schema\` in your package.json,
      or put it into the default location (\`./prisma/schema.prisma\`, or \`./schema.prisma\`.
      Checked following paths:

      schema.prisma: file not found
      prisma/schema.prisma: file not found

      See also https://pris.ly/d/prisma-schema-location"
    `);
    });
});
describe('--schema from parent directory', () => {
    beforeEach(() => {
        jest.spyOn(Math, 'random').mockReturnValue(0.1);
    });
    afterEach(() => {
        jest.spyOn(Math, 'random').mockRestore();
    });
    it('--schema relative path: should work', async () => {
        expect.assertions(1);
        ctx.fixture('generate-from-parent-dir');
        const result = await Generate_1.Generate.new().parse(['--schema=./subdirectory/schema.prisma'], await ctx.config());
        expect(result).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./subdirectory/@prisma/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate
      "
    `);
    });
    it('--schema relative path: should fail - invalid path', async () => {
        ctx.fixture('generate-from-parent-dir');
        const result = Generate_1.Generate.new().parse(['--schema=./subdirectory/doesnotexists.prisma'], await ctx.config());
        await expect(result).rejects.toThrowErrorMatchingInlineSnapshot(`"Could not load \`--schema\` from provided path \`subdirectory/doesnotexists.prisma\`: file or directory not found"`);
    });
    it('--schema absolute path: should work', async () => {
        expect.assertions(1);
        ctx.fixture('generate-from-parent-dir');
        const absoluteSchemaPath = node_path_1.default.resolve('./subdirectory/schema.prisma');
        const result = await Generate_1.Generate.new().parse([`--schema=${absoluteSchemaPath}`], await ctx.config());
        expect(result).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./subdirectory/@prisma/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate
      "
    `);
    });
    it('--schema absolute path: should fail - invalid path', async () => {
        ctx.fixture('generate-from-parent-dir');
        const absoluteSchemaPath = node_path_1.default.resolve('./subdirectory/doesnotexists.prisma');
        const result = Generate_1.Generate.new().parse([`--schema=${absoluteSchemaPath}`], await ctx.config());
        await expect(result).rejects.toThrowErrorMatchingInlineSnapshot(`"Could not load \`--schema\` from provided path \`subdirectory/doesnotexists.prisma\`: file or directory not found"`);
    });
    it('should load schema located next to a nested config', async () => {
        ctx.fixture('prisma-config-nested');
        const result = await Generate_1.Generate.new().parse(['--config=./config/prisma.config.ts'], await ctx.config(), node_path_1.default.join(process.cwd(), 'config'));
        expect(result).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate
      "
    `);
    });
    it('--generator: should work - valid generator names', async () => {
        ctx.fixture('example-project');
        const result = await Generate_1.Generate.new().parse(['--schema=./prisma/multiple-generator.prisma', '--generator=client', '--generator=client_3'], await ctx.config());
        expect(result).toMatchInlineSnapshot(`
      "
      ✔ Generated Prisma Client (v0.0.0) to ./generated/client in XXXms

      ✔ Generated Prisma Client (v0.0.0) to ./generated/client_3 in XXXms

      Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

      Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate
      "
    `);
    });
    it('--generator: should fail - single invalid generator name', async () => {
        ctx.fixture('example-project');
        await expect(Generate_1.Generate.new().parse(['--schema=./prisma/multiple-generator.prisma', '--generator=client', '--generator=invalid_client'], await ctx.config())).rejects.toMatchInlineSnapshot(`"The generator invalid_client specified via --generator does not exist in your Prisma schema"`);
    });
    it('--generator: should fail - multiple invalid generator names', async () => {
        ctx.fixture('example-project');
        await expect(Generate_1.Generate.new().parse([
            '--schema=./prisma/multiple-generator.prisma',
            '--generator=client',
            '--generator=invalid_client',
            '--generator=invalid_client_2',
        ], await ctx.config())).rejects.toMatchInlineSnapshot(`"The generators invalid_client, invalid_client_2 specified via --generator do not exist in your Prisma schema"`);
    });
});
describe('with --sql', () => {
    it('should throw error on invalid sql', async () => {
        ctx.fixture('typed-sql-invalid');
        await expect(Generate_1.Generate.new().parse(['--sql'], await ctx.config())).rejects.toMatchInlineSnapshot(`
      "Errors while reading sql files:

      In prisma/sql/invalidQuery.sql:
      Error: Error describing the query.
      error returned from database: (code: 1) near "Not": syntax error


      "
    `);
    });
    it('throws error on mssql', async () => {
        ctx.fixture('typed-sql-invalid-mssql');
        await expect(Generate_1.Generate.new().parse(['--sql'], await ctx.config())).rejects.toMatchInlineSnapshot(`"Typed SQL is supported only for postgresql, cockroachdb, mysql, sqlite providers"`);
    });
    it('throws error on mongo', async () => {
        ctx.fixture('typed-sql-invalid-mongo');
        await expect(Generate_1.Generate.new().parse(['--sql'], await ctx.config())).rejects.toMatchInlineSnapshot(`"Typed SQL is supported only for postgresql, cockroachdb, mysql, sqlite providers"`);
    });
});
