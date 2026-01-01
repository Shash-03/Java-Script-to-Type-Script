"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MigrateReset = void 0;
const internals_1 = require("@prisma/internals");
const colors_1 = require("kleur/colors");
const prompts_1 = __importDefault(require("prompts"));
const Migrate_1 = require("../Migrate");
const ai_safety_1 = require("../utils/ai-safety");
const ensureDatabaseExists_1 = require("../utils/ensureDatabaseExists");
const errors_1 = require("../utils/errors");
const printDatasource_1 = require("../utils/printDatasource");
const printFiles_1 = require("../utils/printFiles");
class MigrateReset {
    static new() {
        return new MigrateReset();
    }
    async parse(argv, config, baseDir) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--force': Boolean,
            '-f': '--force',
            '--schema': String,
            '--config': String,
            '--telemetry-information': String,
        });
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
        const cmd = 'migrate reset';
        const validatedConfig = (0, internals_1.validatePrismaConfigWithDatasource)({ config, cmd });
        const { migrationsDirPath } = (0, internals_1.inferDirectoryConfig)(schemaContext, config);
        const datasourceInfo = (0, ensureDatabaseExists_1.parseDatasourceInfo)(schemaContext.primaryDatasource, validatedConfig);
        (0, printDatasource_1.printDatasource)({ datasourceInfo });
        (0, internals_1.checkUnsupportedDataProxy)({ cmd, validatedConfig });
        // TODO: check why the output and error handling here is different than in `MigrateDeploy`.
        // Automatically create the database if it doesn't exist
        const successMessage = await (0, ensureDatabaseExists_1.ensureDatabaseExists)(baseDir, (0, internals_1.getSchemaDatasourceProvider)(schemaContext), validatedConfig);
        if (successMessage) {
            process.stdout.write('\n' + successMessage + '\n');
        }
        process.stdout.write('\n');
        if (!args['--force']) {
            if (!(0, internals_1.canPrompt)()) {
                throw new errors_1.MigrateResetEnvNonInteractiveError();
            }
            const confirmation = await (0, prompts_1.default)({
                type: 'confirm',
                name: 'value',
                message: `Are you sure you want to reset your database? ${(0, colors_1.red)('All data will be lost')}.`,
            });
            process.stdout.write('\n'); // empty line
            if (!confirmation.value) {
                process.stdout.write('Reset cancelled.\n');
                // Return SIGINT exit code to signal that the process was cancelled
                process.exit(130);
            }
        }
        (0, ai_safety_1.aiAgentConfirmationCheckpoint)();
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
        let migrationIds;
        try {
            await migrate.reset();
            const { appliedMigrationNames } = await migrate.applyMigrations();
            migrationIds = appliedMigrationNames;
        }
        finally {
            // Stop engine
            await migrate.stop();
        }
        if (migrationIds.length === 0) {
            process.stdout.write(`${(0, colors_1.green)('Database reset successful\n')}\n`);
        }
        else {
            process.stdout.write('\n'); // empty line
            process.stdout.write(`${(0, colors_1.green)('Database reset successful')}

The following migration(s) have been applied:\n\n${(0, printFiles_1.printFilesFromMigrationIds)('migrations', migrationIds, {
                'migration.sql': '',
            })}\n`);
        }
        return ``;
    }
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${MigrateReset.help}`);
        }
        return MigrateReset.help;
    }
}
exports.MigrateReset = MigrateReset;
MigrateReset.help = (0, internals_1.format)(`
Reset your database and apply all migrations, all data will be lost

${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma migrate reset [options]

  The datasource URL configuration is read from the Prisma config file (e.g., ${(0, colors_1.italic)('prisma.config.ts')}).

${(0, colors_1.bold)('Options')}

       -h, --help   Display this help message
         --config   Custom path to your Prisma config file
         --schema   Custom path to your Prisma schema
      -f, --force   Skip the confirmation prompt

${(0, colors_1.bold)('Examples')}

  Reset your database and apply all migrations, all data will be lost
  ${(0, colors_1.dim)('$')} prisma migrate reset

  Specify a schema
  ${(0, colors_1.dim)('$')} prisma migrate reset --schema=./schema.prisma

  Use --force to skip the confirmation prompt
  ${(0, colors_1.dim)('$')} prisma migrate reset --force
  `);
