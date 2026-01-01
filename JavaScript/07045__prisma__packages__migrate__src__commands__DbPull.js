"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbPull = void 0;
const debug_1 = __importDefault(require("@prisma/debug"));
const internals_1 = require("@prisma/internals");
const colors_1 = require("kleur/colors");
const path_1 = __importDefault(require("path"));
const Migrate_1 = require("../Migrate");
const countModelsAndTypes_1 = require("../utils/countModelsAndTypes");
const ensureDatabaseExists_1 = require("../utils/ensureDatabaseExists");
const errors_1 = require("../utils/errors");
const isSchemaEmpty_1 = require("../utils/isSchemaEmpty");
const printDatasource_1 = require("../utils/printDatasource");
const printIntrospectedSchema_1 = require("../utils/printIntrospectedSchema");
const removeSchemaFiles_1 = require("../utils/removeSchemaFiles");
const saveSchemaFiles_1 = require("../utils/saveSchemaFiles");
const spinner_1 = require("../utils/spinner");
const debug = (0, debug_1.default)('prisma:db:pull');
class DbPull {
    static new() {
        return new DbPull();
    }
    async parse(argv, config, baseDir = process.cwd()) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--print': Boolean,
            '--schema': String,
            '--config': String,
            '--schemas': String,
            '--force': Boolean,
            '--composite-type-depth': Number, // optional, only on mongodb
            '--url': String,
        });
        const spinnerFactory = (0, spinner_1.createSpinner)(!args['--print']);
        if (args instanceof Error) {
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
            printLoadMessage: false,
            allowNull: true,
        });
        let cmdSpecificConfig = config;
        if (args['--url']) {
            cmdSpecificConfig = {
                ...cmdSpecificConfig,
                datasource: {
                    ...cmdSpecificConfig.datasource,
                    url: args['--url'],
                },
            };
        }
        const cmd = 'db pull';
        const validatedConfig = (0, internals_1.validatePrismaConfigWithDatasource)({ config: cmdSpecificConfig, cmd });
        (0, internals_1.checkUnsupportedDataProxy)({ cmd, validatedConfig });
        // Print to console if --print is not passed to only have the schema in stdout
        if (schemaContext && !args['--print']) {
            (0, internals_1.printSchemaLoadedMessage)(schemaContext.loadedFromPathForLogMessages);
            (0, printDatasource_1.printDatasource)({ datasourceInfo: (0, ensureDatabaseExists_1.parseDatasourceInfo)(schemaContext?.primaryDatasource, validatedConfig) });
        }
        if (!schemaContext) {
            throw new errors_1.NoSchemaFoundError();
        }
        const firstDatasource = schemaContext.primaryDatasource;
        const schema = schemaContext.schemaFiles;
        await (0, internals_1.getConfig)({
            datamodel: schema,
        });
        // Re-Introspection is not supported on MongoDB
        const modelRegex = /\s*model\s*(\w+)\s*{/;
        const isReintrospection = schema.some(([_, schema]) => !!modelRegex.exec(schema));
        if (isReintrospection && !args['--force'] && firstDatasource?.provider === 'mongodb') {
            throw new Error(`Iterating on one schema using re-introspection with db pull is currently not supported with MongoDB provider.
You can explicitly ignore and override your current local schema file with ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma db pull --force'))}
Some information will be lost (relations, comments, mapped fields, @ignore...), follow ${(0, internals_1.link)('https://github.com/prisma/prisma/issues/9585')} for more info.`);
        }
        const migrate = await Migrate_1.Migrate.setup({
            schemaEngineConfig: cmdSpecificConfig,
            baseDir,
            schemaContext,
            extensions: cmdSpecificConfig['extensions'],
        });
        const engine = migrate.engine;
        const basedOn = firstDatasource
            ? ` based on datasource defined in ${(0, colors_1.underline)(schemaContext.loadedFromPathForLogMessages)}`
            : '';
        const introspectionSpinner = spinnerFactory(`Introspecting${basedOn}`);
        const before = Math.round(performance.now());
        let introspectionSchema = undefined;
        let introspectionWarnings;
        try {
            const directoryConfig = (0, internals_1.inferDirectoryConfig)(schemaContext, cmdSpecificConfig);
            const introspectionResult = await engine.introspect({
                schema: (0, internals_1.toSchemasContainer)(schema),
                baseDirectoryPath: schemaContext?.schemaRootDir ?? process.cwd(),
                viewsDirectoryPath: directoryConfig.viewsDirPath,
                force: args['--force'],
                compositeTypeDepth: args['--composite-type-depth'],
                namespaces: args['--schemas']?.split(','),
            });
            introspectionSchema = introspectionResult.schema;
            introspectionWarnings = introspectionResult.warnings;
            debug(`Introspection warnings`, introspectionWarnings);
        }
        catch (e) {
            introspectionSpinner.failure();
            /**
             * Human-friendly error handling based on:
             * https://www.prisma.io/docs/reference/api-reference/error-reference
             */
            if (e.code === 'P4001' && (0, isSchemaEmpty_1.isSchemaEmpty)(introspectionSchema)) {
                /* P4001: The introspected database was empty */
                throw new Error(`\n${(0, colors_1.red)((0, colors_1.bold)(`${e.code} `))}${(0, colors_1.red)('The introspected database was empty:')}

${(0, colors_1.bold)('prisma db pull')} could not create any models in your ${(0, colors_1.bold)('schema.prisma')} file and you will not be able to generate Prisma Client with the ${(0, colors_1.bold)((0, internals_1.getCommandWithExecutor)('prisma generate'))} command.

${(0, colors_1.bold)('To fix this, you have two options:')}

- manually create a table in your database.
- make sure the database connection URL inside the ${(0, colors_1.bold)('datasource')} block in ${(0, colors_1.bold)('schema.prisma')} points to a database that is not empty (it must contain at least one table).

Then you can run ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma db pull'))} again.
`);
            }
            else if (e.code === 'P1003') {
                /* P1003: Database does not exist */
                throw new Error(`\n${(0, colors_1.red)((0, colors_1.bold)(`${e.code} `))}${(0, colors_1.red)('The introspected database does not exist:')}

${(0, colors_1.bold)('prisma db pull')} could not create any models in your ${(0, colors_1.bold)('schema.prisma')} file and you will not be able to generate Prisma Client with the ${(0, colors_1.bold)((0, internals_1.getCommandWithExecutor)('prisma generate'))} command.

${(0, colors_1.bold)('To fix this, you have two options:')}

- manually create a database.
- make sure the database connection URL inside the ${(0, colors_1.bold)('datasource')} block in ${(0, colors_1.bold)('schema.prisma')} points to an existing database.

Then you can run ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma db pull'))} again.
`);
            }
            else if (e.code === 'P1012') {
                /* P1012: Schema parsing error */
                process.stdout.write('\n'); // empty line
                const message = (0, internals_1.relativizePathInPSLError)(e.message);
                throw new Error(`${(0, colors_1.red)(message)}
Introspection failed as your current Prisma schema file is invalid

Please fix your current schema manually (using either ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma validate'))} or the Prisma VS Code extension to understand what's broken and confirm you fixed it), and then run this command again.
Or run this command with the ${(0, colors_1.green)('--force')} flag to ignore your current schema and overwrite it. All local modifications will be lost.\n`);
            }
            process.stdout.write('\n'); // empty line
            throw e;
        }
        const introspectionWarningsMessage = this.getWarningMessage(introspectionWarnings);
        if (args['--print']) {
            (0, printIntrospectedSchema_1.printIntrospectedSchema)(introspectionSchema, process.stdout);
            if (introspectionWarningsMessage.trim().length > 0) {
                // Replace make it a // comment block
                console.error(introspectionWarningsMessage.replace(/(\n)/gm, '\n// '));
            }
        }
        else {
            if (args['--force']) {
                await (0, removeSchemaFiles_1.removeSchemaFiles)(schema);
            }
            await (0, saveSchemaFiles_1.saveSchemaFiles)(introspectionSchema);
            const { modelsCount, typesCount } = (0, countModelsAndTypes_1.countModelsAndTypes)(introspectionSchema);
            const modelsCountMessage = `${modelsCount} ${modelsCount > 1 ? 'models' : 'model'}`;
            const typesCountMessage = `${typesCount} ${typesCount > 1 ? 'embedded documents' : 'embedded document'}`;
            let modelsAndTypesMessage;
            if (typesCount > 0) {
                modelsAndTypesMessage = `${modelsCountMessage} and ${typesCountMessage}`;
            }
            else {
                modelsAndTypesMessage = `${modelsCountMessage}`;
            }
            const modelsAndTypesCountMessage = modelsCount + typesCount > 1
                ? `${modelsAndTypesMessage} and wrote them`
                : `${modelsAndTypesMessage} and wrote it`;
            const introspectedSchemaPath = schemaContext?.loadedFromPathForLogMessages || introspectionSchema.files[0].path;
            introspectionSpinner.success(`Introspected ${modelsAndTypesCountMessage} into ${(0, colors_1.underline)(path_1.default.relative(process.cwd(), introspectedSchemaPath))} in ${(0, colors_1.bold)((0, internals_1.formatms)(Math.round(performance.now()) - before))}
      ${(0, colors_1.yellow)(introspectionWarningsMessage)}
${`Run ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma generate'))} to generate Prisma Client.`}`);
        }
        return '';
    }
    getWarningMessage(warnings) {
        if (warnings) {
            return `\n${warnings}`;
        }
        return '';
    }
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${DbPull.help}`);
        }
        return DbPull.help;
    }
}
exports.DbPull = DbPull;
DbPull.help = (0, internals_1.format)(`
Pull the state from the database to the Prisma schema using introspection

${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma db pull [flags/options]

  The datasource URL configuration is read from the Prisma config file (e.g., ${(0, colors_1.italic)('prisma.config.ts')}).

${(0, colors_1.bold)('Flags')}

              -h, --help   Display this help message
                 --force   Ignore current Prisma schema file
                 --print   Print the introspected Prisma schema to stdout

${(0, colors_1.bold)('Options')}

                --config   Custom path to your Prisma config file
                --schema   Custom path to your Prisma schema
                 --url     Override the datasource URL from the Prisma config file
  --composite-type-depth   Specify the depth for introspecting composite types (e.g. Embedded Documents in MongoDB)
                           Number, default is -1 for infinite depth, 0 = off
               --schemas   Specify the database schemas to introspect. This overrides the schemas defined in the datasource block of your Prisma schema.
              --local-d1   Generate a Prisma schema from a local Cloudflare D1 database
${(0, colors_1.bold)('Examples')}

With an existing Prisma schema
  ${(0, colors_1.dim)('$')} prisma db pull

Or specify a Prisma schema path
  ${(0, colors_1.dim)('$')} prisma db pull --schema=./schema.prisma

Instead of saving the result to the filesystem, you can also print it to stdout
  ${(0, colors_1.dim)('$')} prisma db pull --print

Overwrite the current schema with the introspected schema instead of enriching it
  ${(0, colors_1.dim)('$')} prisma db pull --force

Set composite types introspection depth to 2 levels
  ${(0, colors_1.dim)('$')} prisma db pull --composite-type-depth=2

`);
