"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const get_platform_1 = require("@prisma/get-platform");
const jestSnapshotSerializer_1 = require("@prisma/get-platform/src/test-utils/jestSnapshotSerializer");
const internals_1 = require("@prisma/internals");
const migrate_1 = require("@prisma/migrate");
const Format_1 = require("../Format");
const Validate_1 = require("../Validate");
const config_context_1 = require("./_utils/config-context");
const ctx = get_platform_1.jestContext.new().add((0, config_context_1.configContextContributor)()).assemble();
function restoreEnvSnapshot(snapshot) {
    for (const key of Object.keys(process.env)) {
        if (!(key in snapshot)) {
            delete process.env[key];
        }
    }
    for (const [key, value] of Object.entries(snapshot)) {
        if (value === undefined) {
            delete process.env[key];
        }
        else {
            process.env[key] = value;
        }
    }
}
/**
 * Note: under the hood, these artificial-panic tests uses the Wasm'd `getConfig` and `getDMMF` definitions
 */
describe('artificial-panic introspection', () => {
    // backup env vars
    const OLD_ENV = { ...process.env };
    afterEach(() => {
        // reset env vars to backup state
        restoreEnvSnapshot(OLD_ENV);
    });
    it('schema-engine', async () => {
        ctx.fixture('artificial-panic');
        expect.assertions(4);
        process.env.FORCE_PANIC_SCHEMA_ENGINE = '1';
        const command = new migrate_1.DbPull();
        try {
            await command.parse(['--print'], await ctx.config());
        }
        catch (e) {
            expect(e).toMatchInlineSnapshot(`
        "Error in Schema engine.
        Reason: [/some/rust/path:0:0] This is the debugPanic artificial panic
        "
      `);
            expect((0, internals_1.isRustPanic)(e)).toBe(true);
            expect(e.rustStack).toBeTruthy();
            expect(e).toMatchObject({
                area: 'LIFT_CLI',
            });
        }
    });
});
describe('artificial-panic formatter', () => {
    const OLD_ENV = { ...process.env };
    afterEach(() => {
        restoreEnvSnapshot(OLD_ENV);
    });
    it('formatter', async () => {
        ctx.fixture('artificial-panic');
        expect.assertions(3);
        process.env.FORCE_PANIC_PRISMA_SCHEMA = '1';
        const command = new Format_1.Format();
        try {
            await command.parse([], await ctx.config());
        }
        catch (e) {
            expect((0, jestSnapshotSerializer_1.serialize)(e.message)).toMatchInlineSnapshot(`
        ""RuntimeError: panicked at prisma-schema-wasm/src/lib.rs:0:0:
        This is the panic triggered by \`prisma_fmt::debug_panic()\`""
      `);
            expect((0, internals_1.isRustPanic)(e)).toBe(true);
            expect(e.rustStack).toBeTruthy();
        }
    });
});
describe('artificial-panic get-config', () => {
    const OLD_ENV = { ...process.env };
    afterEach(() => {
        restoreEnvSnapshot(OLD_ENV);
    });
    it('get-config', async () => {
        ctx.fixture('artificial-panic');
        expect.assertions(3);
        process.env.FORCE_PANIC_GET_CONFIG = '1';
        const command = new Validate_1.Validate();
        try {
            await command.parse([], await ctx.config());
        }
        catch (e) {
            expect((0, jestSnapshotSerializer_1.serialize)(e.message)).toMatchInlineSnapshot(`
        ""RuntimeError: panicked at prisma-schema-wasm/src/lib.rs:0:0:
        This is the panic triggered by \`prisma_fmt::debug_panic()\`""
      `);
            expect((0, internals_1.isRustPanic)(e)).toBe(true);
            expect(e.rustStack).toBeTruthy();
        }
    });
});
describe('artificial-panic validate', () => {
    const OLD_ENV = { ...process.env };
    afterEach(() => {
        restoreEnvSnapshot(OLD_ENV);
    });
    it('validate', async () => {
        ctx.fixture('artificial-panic');
        expect.assertions(3);
        process.env.FORCE_PANIC_GET_DMMF = '1';
        const command = new Validate_1.Validate();
        try {
            await command.parse([], await ctx.config());
        }
        catch (e) {
            expect((0, jestSnapshotSerializer_1.serialize)(e.message)).toMatchInlineSnapshot(`
        ""RuntimeError: panicked at prisma-schema-wasm/src/lib.rs:0:0:
        This is the panic triggered by \`prisma_fmt::debug_panic()\`""
      `);
            expect((0, internals_1.isRustPanic)(e)).toBe(true);
            expect(e.rustStack).toBeTruthy();
        }
    });
    it('format', async () => {
        ctx.fixture('artificial-panic');
        expect.assertions(3);
        process.env.FORCE_PANIC_GET_DMMF = '1';
        const command = new Format_1.Format();
        try {
            await command.parse([], await ctx.config());
        }
        catch (e) {
            expect((0, jestSnapshotSerializer_1.serialize)(e.message)).toMatchInlineSnapshot(`
        ""RuntimeError: panicked at prisma-schema-wasm/src/lib.rs:0:0:
        This is the panic triggered by \`prisma_fmt::debug_panic()\`""
      `);
            expect((0, internals_1.isRustPanic)(e)).toBe(true);
            expect(e.rustStack).toBeTruthy();
        }
    });
});
describe('artificial-panic getDMMF', () => {
    const OLD_ENV = { ...process.env };
    afterEach(() => {
        restoreEnvSnapshot(OLD_ENV);
    });
    it('getDMMF', async () => {
        ctx.fixture('artificial-panic');
        expect.assertions(3);
        process.env.FORCE_PANIC_GET_DMMF = '1';
        try {
            await (0, internals_1.getDMMF)({
                datamodel: /* prisma */ `generator client {
  provider = "prisma-client-js"
}`,
            });
        }
        catch (e) {
            expect((0, jestSnapshotSerializer_1.serialize)(e.message)).toMatchInlineSnapshot(`
        ""RuntimeError: panicked at prisma-schema-wasm/src/lib.rs:0:0:
        This is the panic triggered by \`prisma_fmt::debug_panic()\`""
      `);
            expect((0, internals_1.isRustPanic)(e)).toBe(true);
            expect(e.rustStack).toBeTruthy();
        }
    });
});
