"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbExecute = void 0;
const consumers_1 = __importDefault(require("node:stream/consumers"));
const internals_1 = require("@prisma/internals");
const fs_1 = __importDefault(require("fs"));
const colors_1 = require("kleur/colors");
const path_1 = __importDefault(require("path"));
const Migrate_1 = require("../Migrate");
const helpOptions = (0, internals_1.format)(`${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma db execute [options]

  The datasource URL configuration is read from the Prisma config file (e.g., ${(0, colors_1.italic)('prisma.config.ts')}).

${(0, colors_1.bold)('Options')}

-h, --help            Display this help message
--config              Custom path to your Prisma config file

${(0, colors_1.italic)('Script input, only 1 must be provided:')}
--file                Path to a file. The content will be sent as the script to be executed

${(0, colors_1.bold)('Flags')}

--stdin              Use the terminal standard input as the script to be executed`);
class DbExecute {
    static new() {
        return new DbExecute();
    }
    async parse(argv, config, baseDir) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--config': String,
            '--stdin': Boolean,
            '--file': String,
            '--telemetry-information': String,
        }, false);
        if ((0, internals_1.isError)(args)) {
            return this.help(args.message);
        }
        if (args['--help']) {
            return this.help();
        }
        const cmd = 'db execute';
        const validatedConfig = (0, internals_1.validatePrismaConfigWithDatasource)({ config, cmd });
        // One of --stdin or --file is required
        if (args['--stdin'] && args['--file']) {
            throw new Error(`--stdin and --file cannot be used at the same time. Only 1 must be provided.
See \`${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma db execute -h'))}\``);
        }
        else if (!args['--stdin'] && !args['--file']) {
            throw new Error(`Either --stdin or --file must be provided.
See \`${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma db execute -h'))}\``);
        }
        let script = '';
        // Read file
        if (args['--file']) {
            try {
                script = fs_1.default.readFileSync(path_1.default.resolve(args['--file']), 'utf-8');
            }
            catch (e) {
                if (e.code === 'ENOENT') {
                    throw new Error(`Provided --file at ${args['--file']} doesn't exist.`);
                }
                else {
                    console.error(`An error occurred while reading the provided --file at ${args['--file']}`);
                    throw e;
                }
            }
        }
        // Read stdin
        if (args['--stdin']) {
            script = await consumers_1.default.text(process.stdin);
        }
        (0, internals_1.checkUnsupportedDataProxy)({ cmd, validatedConfig });
        const datasourceType = {
            tag: 'url',
            url: validatedConfig.datasource.url,
        };
        const migrate = await Migrate_1.Migrate.setup({
            schemaEngineConfig: config,
            extensions: config['extensions'],
            baseDir,
        });
        try {
            await migrate.engine.dbExecute({
                script,
                datasourceType,
            });
        }
        finally {
            await migrate.stop();
        }
        return `Script executed successfully.`;
    }
    help(error) {
        if (error) {
            throw new internals_1.HelpError(`\n${error}\n\n${helpOptions}`);
        }
        return DbExecute.help;
    }
}
exports.DbExecute = DbExecute;
// TODO: This command needs to get proper support for `prisma.config.ts` eventually. Not just taking the schema path
//  from prisma.config.ts but likely to support driver adapters, too?
//  See https://linear.app/prisma-company/issue/ORM-639/prisma-db-execute-support-prismaconfigts-and-driver-adapters
DbExecute.help = (0, internals_1.format)(`
${process.platform === 'win32' ? '' : '📝 '}Execute native commands to your database

This command takes as input a datasource defined in ${(0, colors_1.italic)('prisma.config.ts')} and a script, using ${(0, colors_1.green)(`--stdin`)} or ${(0, colors_1.green)(`--file`)}.
The script input parameters are mutually exclusive, only 1 must be provided.

The output of the command is connector-specific, and is not meant for returning data, but only to report success or failure.

On SQL databases, this command takes as input a SQL script.
The whole script will be sent as a single command to the database.

${(0, colors_1.italic)(`This command is currently not supported on MongoDB.`)}

${helpOptions}
${(0, colors_1.bold)('Examples')}

  Execute the content of a SQL script file using the datasource configured in prisma.config.ts
  ${(0, colors_1.dim)('$')} prisma db execute --file ./script.sql

  Execute the SQL script from stdin using the configured datasource
  ${(0, colors_1.dim)('$')} echo 'TRUNCATE TABLE dev;' | \\
    prisma db execute \\
    --stdin
`);
