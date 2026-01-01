"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MigrateDeploy = void 0;
const debug_1 = __importDefault(require("@prisma/debug"));
const internals_1 = require("@prisma/internals");
const colors_1 = require("kleur/colors");
const Migrate_1 = require("../Migrate");
const ensureDatabaseExists_1 = require("../utils/ensureDatabaseExists");
const printDatasource_1 = require("../utils/printDatasource");
const printFiles_1 = require("../utils/printFiles");
const debug = (0, debug_1.default)('prisma:migrate:deploy');
class MigrateDeploy {
    static new() {
        return new MigrateDeploy();
    }
    async parse(argv, config, baseDir) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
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
        const cmd = 'migrate deploy';
        const validatedConfig = (0, internals_1.validatePrismaConfigWithDatasource)({ config, cmd });
        (0, internals_1.checkUnsupportedDataProxy)({ cmd, validatedConfig });
        (0, printDatasource_1.printDatasource)({ datasourceInfo: (0, ensureDatabaseExists_1.parseDatasourceInfo)(schemaContext.primaryDatasource, validatedConfig) });
        const schemaFilter = {
            externalTables: config.tables?.external ?? [],
            externalEnums: config.enums?.external ?? [],
        };
        const migrate = await Migrate_1.Migrate.setup({
            schemaEngineConfig: config,
            baseDir,
            migrationsDirPath,
            schemaContext,
            schemaFilter,
            extensions: config['extensions'],
        });
        try {
            // Automatically create the database if it doesn't exist
            const successMessage = await (0, ensureDatabaseExists_1.ensureDatabaseExists)(baseDir, (0, internals_1.getSchemaDatasourceProvider)(schemaContext), validatedConfig);
            if (successMessage) {
                process.stdout.write('\n' + successMessage + '\n');
            }
        }
        catch (e) {
            process.stdout.write('\n'); // empty line
            throw e;
        }
        const listMigrationDirectoriesResult = await migrate.listMigrationDirectories();
        debug({ listMigrationDirectoriesResult });
        process.stdout.write('\n'); // empty line
        if (listMigrationDirectoriesResult.migrations.length > 0) {
            const migrations = listMigrationDirectoriesResult.migrations;
            process.stdout.write(`${migrations.length} migration${migrations.length > 1 ? 's' : ''} found in prisma/migrations\n`);
        }
        else {
            process.stdout.write(`No migration found in prisma/migrations\n`);
        }
        let migrationIds;
        try {
            process.stdout.write('\n'); // empty line
            const { appliedMigrationNames } = await migrate.applyMigrations();
            migrationIds = appliedMigrationNames;
        }
        finally {
            // Stop engine
            await migrate.stop();
        }
        process.stdout.write('\n'); // empty line
        if (migrationIds.length === 0) {
            return (0, colors_1.green)(`No pending migrations to apply.`);
        }
        else {
            return `The following migration(s) have been applied:\n\n${(0, printFiles_1.printFilesFromMigrationIds)('migrations', migrationIds, {
                'migration.sql': '',
            })}

${(0, colors_1.green)('All migrations have been successfully applied.')}`;
        }
    }
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${MigrateDeploy.help}`);
        }
        return MigrateDeploy.help;
    }
}
exports.MigrateDeploy = MigrateDeploy;
MigrateDeploy.help = (0, internals_1.format)(`
Apply pending migrations to update the database schema in production/staging

${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma migrate deploy [options]

  The datasource URL configuration is read from the Prisma config file (e.g., ${(0, colors_1.italic)('prisma.config.ts')}).

${(0, colors_1.bold)('Options')}

  -h, --help   Display this help message
    --config   Custom path to your Prisma config file
    --schema   Custom path to your Prisma schema

${(0, colors_1.bold)('Examples')}

  Deploy your pending migrations to your production/staging database
  ${(0, colors_1.dim)('$')} prisma migrate deploy

  Specify a schema
  ${(0, colors_1.dim)('$')} prisma migrate deploy --schema=./schema.prisma

`);
