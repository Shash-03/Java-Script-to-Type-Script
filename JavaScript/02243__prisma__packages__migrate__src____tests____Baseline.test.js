"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_jetpack_1 = __importDefault(require("fs-jetpack"));
const DbPull_1 = require("../commands/DbPull");
const MigrateDeploy_1 = require("../commands/MigrateDeploy");
const MigrateDev_1 = require("../commands/MigrateDev");
const MigrateReset_1 = require("../commands/MigrateReset");
const MigrateResolve_1 = require("../commands/MigrateResolve");
const conditionalTests_1 = require("./__helpers__/conditionalTests");
const context_1 = require("./__helpers__/context");
const ctx = (0, context_1.createDefaultTestContext)();
// Covered in docs: https://www.prisma.io/docs/guides/database/developing-with-prisma-migrate/add-prisma-migrate-to-a-project
// We have a dev and prod database
// And we want to baseline the production database with a baseline migration
// For that, we use `db pull`, `migrate dev`, `migrate resolve` and `migrate deploy` commands
describe('Baselining', () => {
    beforeEach(() => {
        // Disable prompts
        process.env.GITHUB_ACTIONS = '1';
    });
    (0, conditionalTests_1.describeMatrix)({ providers: { sqlite: true } }, 'SQLite', () => {
        it('should succeed', async () => {
            ctx.fixture('baseline-sqlite');
            fs_jetpack_1.default.remove('prisma/migrations');
            fs_jetpack_1.default.copy('dev.db', 'prod.db');
            // Start with the dev database
            ctx.setDatasource({
                url: `file:${ctx.fs.path('dev.db')}`,
            });
            // db pull
            const dbPull = DbPull_1.DbPull.new().parse([], await ctx.config(), ctx.configDir());
            await expect(dbPull).resolves.toMatchInlineSnapshot(`""`);
            expect(ctx.normalizedCapturedStderr()).toMatchInlineSnapshot(`
        "Prisma schema loaded from prisma/schema.prisma.
        "
      `);
            expect(ctx.normalizedCapturedStdout()).toMatchInlineSnapshot(`
        "Datasource "my_db": SQLite database "dev.db" <location placeholder>

        - Introspecting based on datasource defined in prisma/schema.prisma
        ✔ Introspected 1 model and wrote it into prisma/schema.prisma in XXXms
              
        Run prisma generate to generate Prisma Client.
        "
      `);
            ctx.clearCapturedStderr();
            ctx.clearCapturedStdout();
            // migrate reset --force
            const migrateReset = MigrateReset_1.MigrateReset.new().parse(['--force'], await ctx.config(), ctx.configDir());
            await expect(migrateReset).resolves.toMatchInlineSnapshot(`""`);
            expect(ctx.normalizedCapturedStderr()).toMatchInlineSnapshot(`
        "Prisma schema loaded from prisma/schema.prisma.
        "
      `);
            expect(ctx.normalizedCapturedStdout()).toMatchInlineSnapshot(`
        "Datasource "my_db": SQLite database "dev.db" <location placeholder>

        Database reset successful

        "
      `);
            ctx.clearCapturedStderr();
            ctx.clearCapturedStdout();
            // migrate dev --create-only
            const migrateDevCreateOnly = MigrateDev_1.MigrateDev.new().parse(['--create-only'], await ctx.config(), ctx.configDir());
            await expect(migrateDevCreateOnly).resolves.toMatchInlineSnapshot(`
        "Prisma Migrate created the following migration without applying it 20201231000000

        You can now edit it and apply it by running prisma migrate dev."
      `);
            expect(ctx.normalizedCapturedStderr()).toMatchInlineSnapshot(`
        "Prisma schema loaded from prisma/schema.prisma.
        "
      `);
            expect(ctx.normalizedCapturedStdout()).toMatchInlineSnapshot(`
        "Datasource "my_db": SQLite database "dev.db" <location placeholder>

        "
      `);
            ctx.clearCapturedStderr();
            ctx.clearCapturedStdout();
            // migrate dev
            const migrateDev = MigrateDev_1.MigrateDev.new().parse([], await ctx.config(), ctx.configDir());
            await expect(migrateDev).resolves.toMatchInlineSnapshot(`""`);
            expect(ctx.normalizedCapturedStderr()).toMatchInlineSnapshot(`
        "Prisma schema loaded from prisma/schema.prisma.
        "
      `);
            expect(ctx.normalizedCapturedStdout()).toMatchInlineSnapshot(`
        "Datasource "my_db": SQLite database "dev.db" <location placeholder>


        The following migration(s) have been applied:

        migrations/
          └─ 20201231000000/
            └─ migration.sql

        Your database is now in sync with your schema.
        "
      `);
            ctx.clearCapturedStderr();
            ctx.clearCapturedStdout();
            // Switch to PROD database
            ctx.setDatasource({
                url: `file:${ctx.fs.path('prod.db')}`,
            });
            // migrate resolve --applied migration_name
            const migrationName = fs_jetpack_1.default.list('prisma/migrations')[0];
            const migrateResolveProd = MigrateResolve_1.MigrateResolve.new().parse(['--applied', migrationName], await ctx.config(), ctx.configDir());
            await expect(migrateResolveProd).resolves.toMatchInlineSnapshot(`""`);
            expect(ctx.normalizedCapturedStderr()).toMatchInlineSnapshot(`
        "Prisma schema loaded from prisma/schema.prisma.
        "
      `);
            expect(ctx.normalizedCapturedStdout()).toMatchInlineSnapshot(`
        "Datasource "my_db": SQLite database "prod.db" <location placeholder>

        Migration 20201231000000 marked as applied.
        "
      `);
            ctx.clearCapturedStderr();
            ctx.clearCapturedStdout();
            // migrate deploy
            const migrateDeployProd = MigrateDeploy_1.MigrateDeploy.new().parse([], await ctx.config(), ctx.configDir());
            await expect(migrateDeployProd).resolves.toMatchInlineSnapshot(`"No pending migrations to apply."`);
            expect(ctx.normalizedCapturedStderr()).toMatchInlineSnapshot(`
        "Prisma schema loaded from prisma/schema.prisma.
        "
      `);
            expect(ctx.normalizedCapturedStdout()).toMatchInlineSnapshot(`
        "Datasource "my_db": SQLite database "prod.db" <location placeholder>

        1 migration found in prisma/migrations


        "
      `);
            expect(ctx.mocked['console.log'].mock.calls).toEqual([]);
            expect(ctx.mocked['console.error'].mock.calls).toEqual([]);
        });
    });
});
