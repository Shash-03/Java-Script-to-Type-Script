"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MigrateResolve = void 0;
const internals_1 = require("@prisma/internals");
const colors_1 = require("kleur/colors");
const Migrate_1 = require("../Migrate");
const ensureDatabaseExists_1 = require("../utils/ensureDatabaseExists");
const printDatasource_1 = require("../utils/printDatasource");
class MigrateResolve {
    static new() {
        return new MigrateResolve();
    }
    async parse(argv, config, baseDir) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--applied': String,
            '--rolled-back': String,
            '--schema': String,
            '--config': String,
            '--telemetry-information': String,
        }, false);
        if ((0, internals_1.isError)(args)) {
            return this.help(args.message);
        }
        if (args['--help']) {
            return this.help();
        }
        const schemaContext = await (0, internals_1.loadSchemaContext)({
            schemaPath: (0, internals_1.createSchemaPathInput)({
                schemaPathFromArgs: args['--schema'],
                schemaPathFromConfig: config.schema,
                baseDir,
            }),
        });
        const { migrationsDirPath } = (0, internals_1.inferDirectoryConfig)(schemaContext, config);
        const cmd = 'migrate resolve';
        const validatedConfig = (0, internals_1.validatePrismaConfigWithDatasource)({ config, cmd });
        (0, internals_1.checkUnsupportedDataProxy)({ cmd, validatedConfig });
        (0, printDatasource_1.printDatasource)({ datasourceInfo: (0, ensureDatabaseExists_1.parseDatasourceInfo)(schemaContext.primaryDatasource, validatedConfig) });
        // if both are not defined
        if (!args['--applied'] && !args['--rolled-back']) {
            throw new Error(`--applied or --rolled-back must be part of the command like:
${(0, colors_1.bold)((0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma migrate resolve --applied 20201231000000_example')))}
${(0, colors_1.bold)((0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma migrate resolve --rolled-back 20201231000000_example')))}`);
        }
        // if both are defined
        else if (args['--applied'] && args['--rolled-back']) {
            throw new Error('Pass either --applied or --rolled-back, not both.');
        }
        if (args['--applied']) {
            if (typeof args['--applied'] !== 'string' || args['--applied'].length === 0) {
                throw new Error(`--applied value must be a string like ${(0, colors_1.bold)((0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma migrate resolve --applied 20201231000000_example')))}`);
            }
            // TODO: check why the output and error handling here is different than in `MigrateDeploy`.
            await (0, ensureDatabaseExists_1.ensureCanConnectToDatabase)(baseDir, validatedConfig);
            const migrate = await Migrate_1.Migrate.setup({
                schemaEngineConfig: config,
                baseDir,
                migrationsDirPath,
                schemaContext,
                extensions: config['extensions'],
            });
            try {
                await migrate.markMigrationApplied({
                    migrationId: args['--applied'],
                });
            }
            finally {
                await migrate.stop();
            }
            process.stdout.write(`\nMigration ${args['--applied']} marked as applied.\n`);
            return ``;
        }
        else {
            if (typeof args['--rolled-back'] !== 'string' || args['--rolled-back'].length === 0) {
                throw new Error(`--rolled-back value must be a string like ${(0, colors_1.bold)((0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma migrate resolve --rolled-back 20201231000000_example')))}`);
            }
            await (0, ensureDatabaseExists_1.ensureCanConnectToDatabase)(baseDir, validatedConfig);
            const migrate = await Migrate_1.Migrate.setup({
                schemaEngineConfig: config,
                baseDir,
                migrationsDirPath,
                schemaContext,
                extensions: config['extensions'],
            });
            try {
                await migrate.markMigrationRolledBack({
                    migrationId: args['--rolled-back'],
                });
            }
            finally {
                await migrate.stop();
            }
            process.stdout.write(`\nMigration ${args['--rolled-back']} marked as rolled back.\n`);
            return ``;
        }
    }
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${MigrateResolve.help}`);
        }
        return MigrateResolve.help;
    }
}
exports.MigrateResolve = MigrateResolve;
MigrateResolve.help = (0, internals_1.format)(`
Resolve issues with database migrations in deployment databases:
- recover from failed migrations
- baseline databases when starting to use Prisma Migrate on existing databases
- reconcile hotfixes done manually on databases with your migration history

Run "prisma migrate status" to identify if you need to use resolve.

Read more about resolving migration history issues: ${(0, internals_1.link)('https://pris.ly/d/migrate-resolve')}

${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma migrate resolve [options]

  The datasource URL configuration is read from the Prisma config file (e.g., ${(0, colors_1.italic)('prisma.config.ts')}).

${(0, colors_1.bold)('Options')}

    -h, --help   Display this help message
      --config   Custom path to your Prisma config file
      --schema   Custom path to your Prisma schema
     --applied   Record a specific migration as applied
 --rolled-back   Record a specific migration as rolled back

${(0, colors_1.bold)('Examples')}

  Update migrations table, recording a specific migration as applied
  ${(0, colors_1.dim)('$')} prisma migrate resolve --applied 20201231000000_add_users_table

  Update migrations table, recording a specific migration as rolled back
  ${(0, colors_1.dim)('$')} prisma migrate resolve --rolled-back 20201231000000_add_users_table

  Specify a schema
  ${(0, colors_1.dim)('$')} prisma migrate resolve --rolled-back 20201231000000_add_users_table --schema=./schema.prisma
`);
