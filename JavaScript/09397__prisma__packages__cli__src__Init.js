"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Init = exports.defaultConfig = exports.defaultPreviewFeatures = exports.defaultGeneratorProvider = exports.defaultURL = exports.defaultPort = exports.defaultEnv = exports.defaultSchema = exports.isBun = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const prompts_1 = require("@inquirer/prompts");
const dev_1 = require("@prisma/dev");
const state_1 = require("@prisma/dev/internal/state");
const internals_1 = require("@prisma/internals");
const dotenv_1 = __importDefault(require("dotenv"));
const effect_1 = require("effect");
const colors_1 = require("kleur/colors");
const ora_1 = __importDefault(require("ora"));
const ts_pattern_1 = require("ts-pattern");
const file_writer_1 = require("./init/file-writer");
const auth_1 = require("./management-api/auth");
const auth_client_1 = require("./management-api/auth-client");
const token_storage_1 = require("./management-api/token-storage");
const _1 = require("./platform/_");
const messages_1 = require("./platform/_lib/messages");
const client_output_path_1 = require("./utils/client-output-path");
const print_1 = require("./utils/prompt/utils/print");
/**
 * Indicates if running in Bun runtime.
 */
exports.isBun = 
// @ts-ignore
!!globalThis.Bun || !!globalThis.process?.versions?.bun;
const defaultSchema = (props) => {
    const { datasourceProvider = 'postgresql', generatorProvider = exports.defaultGeneratorProvider, previewFeatures = exports.defaultPreviewFeatures, output = '../generated/prisma', withModel = false, } = props ?? {};
    const aboutAccelerate = `\n// Looking for ways to speed up your queries, or scale easily with your serverless or edge functions?
// Try Prisma Accelerate: https://pris.ly/cli/accelerate-init\n`;
    const isProviderCompatibleWithAccelerate = datasourceProvider !== 'sqlite';
    let schema = `// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema
${isProviderCompatibleWithAccelerate ? aboutAccelerate : ''}
generator client {
  provider = "${generatorProvider}"
${previewFeatures.length > 0
        ? `  previewFeatures = [${previewFeatures.map((feature) => `"${feature}"`).join(', ')}]\n`
        : ''}  output   = "${output}"
}

datasource db {
  provider = "${datasourceProvider}"
}
`;
    // We add a model to the schema file if the user passed the --with-model flag
    if (withModel) {
        const defaultAttributes = `email String  @unique
  name  String?`;
        switch (datasourceProvider) {
            case 'mongodb':
                schema += `
model User {
  id    String  @id @default(auto()) @map("_id") @db.ObjectId
  ${defaultAttributes}
}
`;
                break;
            case 'cockroachdb':
                schema += `
model User {
  id    BigInt  @id @default(sequence())
  ${defaultAttributes}
}
`;
                break;
            default:
                schema += `
model User {
  id    Int     @id @default(autoincrement())
  ${defaultAttributes}
}
`;
        }
    }
    return schema;
};
exports.defaultSchema = defaultSchema;
const defaultEnv = async (url, debug = false, comments = true) => {
    if (url === undefined) {
        let created = false;
        const state = (await state_1.ServerState.fromServerDump({ debug })) ||
            ((created = true), await state_1.ServerState.createExclusively({ debug, persistenceMode: 'stateful' }));
        if (created) {
            await state.close();
        }
        const server = await (0, dev_1.startPrismaDevServer)({
            databasePort: state.databasePort,
            dryRun: true,
            name: state.name,
            persistenceMode: 'stateful',
            port: state.port,
            shadowDatabasePort: state.shadowDatabasePort,
            debug,
        });
        url = server.ppg.url;
    }
    let env = comments
        ? `# Environment variables declared in this file are NOT automatically loaded by Prisma.
# Please add \`import "dotenv/config";\` to your \`prisma.config.ts\` file, or use the Prisma CLI with Bun
# to load environment variables from .env files: https://pris.ly/prisma-config-env-vars.

# Prisma supports the native connection string format for PostgreSQL, MySQL, SQLite, SQL Server, MongoDB and CockroachDB.
# See the documentation for all the connection string options: https://pris.ly/d/connection-strings

${url.startsWith('prisma+postgres:') && url.includes('localhost')
            ? `# The following \`prisma+postgres\` URL is similar to the URL produced by running a local Prisma Postgres
# server with the \`prisma dev\` CLI command, when not choosing any non-default ports or settings. The API key, unlike the
# one found in a remote Prisma Postgres URL, does not contain any sensitive information.\n\n`
            : ''}`
        : '';
    env += `DATABASE_URL="${url}"`;
    return env;
};
exports.defaultEnv = defaultEnv;
const defaultPort = (datasourceProvider) => {
    switch (datasourceProvider) {
        case 'mysql':
            return 3306;
        case 'sqlserver':
            return 1433;
        case 'mongodb':
            return 27017;
        case 'postgresql':
            return 5432;
        case 'cockroachdb':
            return 26257;
        case internals_1.PRISMA_POSTGRES_PROVIDER:
            return null;
    }
    return undefined;
};
exports.defaultPort = defaultPort;
const defaultURL = (datasourceProvider, port = (0, exports.defaultPort)(datasourceProvider), schema = 'public') => {
    switch (datasourceProvider) {
        case 'postgresql':
            return `postgresql://johndoe:randompassword@localhost:${port}/mydb?schema=${schema}`;
        case 'cockroachdb':
            return `postgresql://johndoe:randompassword@localhost:${port}/mydb?schema=${schema}`;
        case 'mysql':
            return `mysql://johndoe:randompassword@localhost:${port}/mydb`;
        case 'sqlserver':
            return `sqlserver://localhost:${port};database=mydb;user=SA;password=randompassword;`;
        case 'mongodb':
            return `mongodb+srv://root:randompassword@cluster0.ab1cd.mongodb.net/mydb?retryWrites=true&w=majority`;
        case 'sqlite':
            return 'file:./dev.db';
        default:
            return undefined;
    }
};
exports.defaultURL = defaultURL;
const defaultGitIgnore = () => {
    return `node_modules
# Keep environment variables out of version control
.env
`;
};
exports.defaultGeneratorProvider = 'prisma-client';
exports.defaultPreviewFeatures = [];
function normalizePath(configPath) {
    return JSON.stringify(configPath.replaceAll(node_path_1.default.sep, '/'));
}
const defaultConfig = ({ prismaFolder, runtime }) => {
    const schemaPath = node_path_1.default.relative(process.cwd(), node_path_1.default.join(prismaFolder, 'schema.prisma'));
    const migrationsPath = node_path_1.default.relative(process.cwd(), node_path_1.default.join(prismaFolder, 'migrations'));
    const configSrc = (0, ts_pattern_1.match)({ runtime })
        .with({ runtime: 'bun' }, () => {
        return `\
// This file was generated by Prisma, and assumes you run Prisma commands using \`bun --bun run prisma [command]\`.
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: ${normalizePath(schemaPath)},
  migrations: {
    path: ${normalizePath(migrationsPath)},
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
`;
    })
        .otherwise(() => {
        return `\
// This file was generated by Prisma, and assumes you have installed the following:
// npm install --save-dev prisma dotenv
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: ${normalizePath(schemaPath)},
  migrations: {
    path: ${normalizePath(migrationsPath)},
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
`;
    });
    return configSrc;
};
exports.defaultConfig = defaultConfig;
class Init {
    static new() {
        return new Init();
    }
    async parse(argv, _config) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--url': String,
            '--datasource-provider': String,
            '--generator-provider': String,
            '--preview-feature': [String],
            '--output': String,
            '--with-model': Boolean,
            '--db': Boolean,
            '--region': String,
            '--name': String,
            '--non-interactive': Boolean,
            '--prompt': String,
            '--vibe': String,
            '--debug': Boolean,
        });
        if ((0, internals_1.isError)(args) || args['--help']) {
            return this.help();
        }
        const urlArg = args['--url'];
        if (urlArg) {
            (0, internals_1.checkUnsupportedDataProxy)({
                cmd: 'init',
                validatedConfig: { datasource: { url: urlArg } },
            });
        }
        /**
         * Validation
         */
        const outputDirName = args._[0];
        if (outputDirName) {
            throw Error('The init command does not take any argument.');
        }
        const { datasourceProvider, url } = await (0, ts_pattern_1.match)(args)
            .with({
            '--datasource-provider': ts_pattern_1.P.when((datasourceProvider) => Boolean(datasourceProvider)),
        }, (input) => {
            const datasourceProvider = input['--datasource-provider'].toLowerCase();
            assertDatasourceProvider(datasourceProvider);
            const url = (0, exports.defaultURL)(datasourceProvider);
            return { datasourceProvider, url };
        })
            .with({
            '--url': ts_pattern_1.P.when((url) => Boolean(url)),
        }, async (input) => {
            const url = input['--url'];
            const canConnect = await (0, internals_1.canConnectToDatabase)(url);
            if (canConnect !== true) {
                const { code, message } = canConnect;
                // P1003 means that the db doesn't exist but we can connect
                if (code !== 'P1003') {
                    if (code) {
                        throw new Error(`${code}: ${message}`);
                    }
                    else {
                        throw new Error(message);
                    }
                }
            }
            const datasourceProvider = (0, internals_1.protocolToConnectorType)(`${url.split(':')[0]}:`);
            return { datasourceProvider, url };
        })
            .otherwise(() => {
            return {
                datasourceProvider: 'postgresql',
                url: undefined,
            };
        });
        const generatorProvider = args['--generator-provider'];
        const previewFeatures = args['--preview-feature'];
        const output = args['--output'];
        const isPpgCommand = args['--db'] || datasourceProvider === internals_1.PRISMA_POSTGRES_PROVIDER || args['--prompt'] || args['--vibe'];
        if (args['--debug']) {
            console.log(`[isBun]`, exports.isBun);
        }
        let prismaPostgresDatabaseUrl;
        let workspaceId;
        let projectId;
        let environmentId;
        const outputDir = process.cwd();
        const prismaFolder = node_path_1.default.join(outputDir, 'prisma');
        const writer = new file_writer_1.FileWriter(outputDir);
        let generatedSchema;
        let generatedName;
        if (isPpgCommand) {
            const tokenStorage = new token_storage_1.FileTokenStorage();
            const tokens = await tokenStorage.getTokens();
            if (!tokens) {
                if (args['--non-interactive']) {
                    return 'Please authenticate before creating a Prisma Postgres project.';
                }
                console.log('This will create a project for you on console.prisma.io and requires you to be authenticated.');
                const authAnswer = await (0, prompts_1.confirm)({
                    message: 'Would you like to authenticate?',
                });
                if (!authAnswer) {
                    return 'Project creation aborted. You need to authenticate to use Prisma Postgres';
                }
                await (0, auth_1.login)({ utmMedium: 'command-init-db' });
            }
            if (args['--prompt'] || args['--vibe']) {
                const prompt = args['--prompt'] || args['--vibe'] || '';
                const spinner = (0, ora_1.default)(`Generating a Prisma Schema based on your description ${(0, colors_1.bold)(prompt)} ...`).start();
                try {
                    const serverResponseShape = effect_1.Schema.Struct({
                        generatedSchema: effect_1.Schema.String,
                        generatedName: effect_1.Schema.String,
                    });
                    ({ generatedSchema, generatedName } = effect_1.Schema.decodeUnknownSync(serverResponseShape)(await (await fetch(`https://prisma-generate-server.prisma.workers.dev/`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            description: prompt,
                        }),
                    })).json()));
                }
                catch (e) {
                    spinner.fail();
                    throw e;
                }
                spinner.succeed('Schema is ready');
            }
            console.log("Let's set up your Prisma Postgres database!");
            const managementAPI = (0, auth_client_1.createAuthenticatedManagementAPI)();
            const client = managementAPI.client;
            const { data: regionsData, error: regionsError } = await client.GET('/v1/regions/postgres');
            if (regionsError) {
                const errorMessage = regionsError.error?.message;
                throw new Error(typeof errorMessage === 'string' ? errorMessage : 'Failed to fetch regions');
            }
            if (!regionsData) {
                throw new Error('No regions data returned');
            }
            const regions = regionsData.data;
            const ppgRegionSelection = args['--region'] ||
                (await (0, prompts_1.select)({
                    message: 'Select your region:',
                    default: 'us-east-1',
                    choices: regions.map((region) => ({
                        name: `${region.id} - ${region.name}`,
                        value: region.id,
                        disabled: region.status !== 'available',
                    })),
                    loop: true,
                }));
            const projectDisplayNameAnswer = args['--name'] ||
                (await (0, prompts_1.input)({
                    message: 'Enter a project name:',
                    default: generatedName || 'My Prisma Project',
                }));
            const spinner = (0, ora_1.default)(`Creating project ${(0, colors_1.bold)(projectDisplayNameAnswer)} (this may take a few seconds)...`).start();
            try {
                const { data: projectData, error: projectError } = await client.POST('/v1/projects', {
                    body: {
                        createDatabase: true,
                        name: projectDisplayNameAnswer,
                        region: ppgRegionSelection,
                    },
                });
                if (projectError) {
                    const errorMessage = projectError.error?.message;
                    throw new Error(typeof errorMessage === 'string' ? errorMessage : 'Failed to create project');
                }
                if (!projectData) {
                    throw new Error('No project data returned');
                }
                const project = projectData.data;
                if (!project.database) {
                    // This should never happen: `database` should only be `null` when
                    // the request body has `createDatabase: false`.
                    throw new Error('Missing database info in response');
                }
                if (!project.database.directConnection) {
                    // This should never happen: OpenAPI types are not entirely correct,
                    // `directConnection` is not independently nullable and must always
                    // be present if `database` is in the response body.
                    throw new Error('Missing connection string in response');
                }
                const { host, user, pass } = project.database.directConnection;
                prismaPostgresDatabaseUrl = `postgres://${user}:${pass}@${host}/postgres?sslmode=require`;
                workspaceId = project.workspace.id.replace(/^wksp_/, '');
                projectId = project.id.replace(/^proj_/, '');
                environmentId = project.database.id.replace(/^db_/, '');
                spinner.succeed((0, messages_1.successMessage)('Your Prisma Postgres database is ready ✅'));
            }
            catch (error) {
                spinner.fail(error instanceof Error ? error.message : 'Something went wrong');
                throw error;
            }
        }
        if (node_fs_1.default.existsSync(node_path_1.default.join(outputDir, 'schema.prisma')) ||
            node_fs_1.default.existsSync(prismaFolder) ||
            node_fs_1.default.existsSync(node_path_1.default.join(prismaFolder, 'schema.prisma'))) {
            if (isPpgCommand) {
                return (0, _1.printPpgInitOutput)({
                    databaseUrl: prismaPostgresDatabaseUrl,
                    workspaceId: workspaceId,
                    projectId: projectId,
                    environmentId,
                    isExistingPrismaProject: true,
                });
            }
        }
        if (node_fs_1.default.existsSync(node_path_1.default.join(outputDir, 'schema.prisma'))) {
            console.log((0, print_1.printError)(`File ${(0, colors_1.bold)('schema.prisma')} already exists in your project.
        Please try again in a project that is not yet using Prisma.
      `));
            process.exit(1);
        }
        if (node_fs_1.default.existsSync(prismaFolder)) {
            console.log((0, print_1.printError)(`A folder called ${(0, colors_1.bold)('prisma')} already exists in your project.
        Please try again in a project that is not yet using Prisma.
      `));
            process.exit(1);
        }
        if (node_fs_1.default.existsSync(node_path_1.default.join(prismaFolder, 'schema.prisma'))) {
            console.log((0, print_1.printError)(`File ${(0, colors_1.bold)('prisma/schema.prisma')} already exists in your project.
        Please try again in a project that is not yet using Prisma.
      `));
            process.exit(1);
        }
        /**
         * Validation successful? Let's create everything!
         */
        if (!node_fs_1.default.existsSync(outputDir)) {
            node_fs_1.default.mkdirSync(outputDir);
        }
        if (!node_fs_1.default.existsSync(prismaFolder)) {
            node_fs_1.default.mkdirSync(prismaFolder);
        }
        const clientOutput = output ?? (0, client_output_path_1.determineClientOutputPath)(prismaFolder);
        writer.write(node_path_1.default.join(prismaFolder, 'schema.prisma'), generatedSchema ||
            (0, exports.defaultSchema)({
                datasourceProvider,
                generatorProvider,
                previewFeatures,
                output: clientOutput,
                withModel: args['--with-model'],
            }));
        const databaseUrl = prismaPostgresDatabaseUrl || url;
        const warnings = [];
        writer.write(node_path_1.default.join(outputDir, 'prisma.config.ts'), (0, exports.defaultConfig)({
            prismaFolder,
            runtime: exports.isBun ? 'bun' : 'other',
        }));
        const envPath = node_path_1.default.join(outputDir, '.env');
        if (!node_fs_1.default.existsSync(envPath)) {
            writer.write(envPath, await (0, exports.defaultEnv)(databaseUrl, args['--debug']));
        }
        else {
            const envFile = node_fs_1.default.readFileSync(envPath, { encoding: 'utf8' });
            const config = dotenv_1.default.parse(envFile); // will return an object
            if (Object.keys(config).includes('DATABASE_URL')) {
                warnings.push(`${(0, colors_1.yellow)('warn')} Prisma would have added DATABASE_URL but it already exists in ${(0, colors_1.bold)(node_path_1.default.relative(outputDir, envPath))}.`);
            }
            else {
                node_fs_1.default.appendFileSync(envPath, `\n\n` + '# This was inserted by `prisma init`:\n' + (await (0, exports.defaultEnv)(databaseUrl, args['--debug'])));
            }
        }
        const gitignorePath = node_path_1.default.join(outputDir, '.gitignore');
        try {
            writer.write(gitignorePath, defaultGitIgnore(), { flag: 'wx' });
        }
        catch (e) {
            if (e.code === 'EEXIST') {
                warnings.push(`${(0, colors_1.yellow)('warn')} You already have a ${(0, colors_1.bold)('.gitignore')} file. Don't forget to add ${(0, colors_1.bold)('.env')} in it to not commit any private information.`);
            }
            else {
                console.error('Failed to write .gitignore file, reason: ', e);
            }
        }
        // Append the generated client to the .gitignore file regardless of whether we created it
        // in the previous step.
        const clientPathRelativeToOutputDir = node_path_1.default.relative(outputDir, node_path_1.default.resolve(prismaFolder, clientOutput));
        try {
            node_fs_1.default.appendFileSync(gitignorePath, `\n/${clientPathRelativeToOutputDir.replaceAll(node_path_1.default.sep, '/')}\n`);
        }
        catch (e) {
            console.error('Failed to append client path to .gitignore file, reason: ', e);
        }
        const connectExistingDatabaseSteps = `\
  1. Configure your DATABASE_URL in ${(0, colors_1.green)('prisma.config.ts')}
  2. Run ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma db pull'))} to introspect your database.`;
        const postgresProviders = ['postgres', 'postgresql', 'prisma+postgres'];
        let setupDatabaseSection;
        if (postgresProviders.includes(datasourceProvider)) {
            setupDatabaseSection = `\
Next, choose how you want to set up your database:

CONNECT EXISTING DATABASE:
${connectExistingDatabaseSteps}

CREATE NEW DATABASE:
  Local: ${(0, colors_1.green)('npx prisma dev')} (runs Postgres locally in your terminal)
  Cloud: ${(0, colors_1.green)('npx create-db')} (creates a free Prisma Postgres database)`;
        }
        else {
            setupDatabaseSection = `\
Next, set up your database:
${connectExistingDatabaseSteps}`;
        }
        const defaultOutput = `
Initialized Prisma in your project

${writer.format({
            level: 0,
            printHeadersFromLevel: 1,
            indentSize: 2,
        })}
${warnings.length > 0 && internals_1.logger.should.warn() ? `\n${warnings.join('\n')}\n` : ''}
${setupDatabaseSection}

Then, define your models in ${(0, colors_1.green)('prisma/schema.prisma')} and run ${(0, colors_1.green)((0, internals_1.getCommandWithExecutor)('prisma migrate dev'))} to apply your schema.

Learn more: ${(0, internals_1.link)('https://pris.ly/getting-started')}
 `;
        return isPpgCommand
            ? (0, _1.printPpgInitOutput)({
                databaseUrl: prismaPostgresDatabaseUrl,
                workspaceId: workspaceId,
                projectId: projectId,
                environmentId,
            })
            : defaultOutput;
    }
    // help message
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${Init.help}`);
        }
        return Init.help;
    }
}
exports.Init = Init;
Init.help = (0, internals_1.format)(`
  Set up a new Prisma project

  ${(0, colors_1.bold)('Usage')}

    ${(0, colors_1.dim)('$')} prisma init [options]

  ${(0, colors_1.bold)('Options')}

             -h, --help   Display this help message
                   --db   Provisions a fully managed Prisma Postgres database on the Prisma Data Platform.
  --datasource-provider   Define the datasource provider to use: postgresql, mysql, sqlite, sqlserver, mongodb or cockroachdb
   --generator-provider   Define the generator provider to use. Default: \`prisma-client-js\`
      --preview-feature   Define a preview feature to use.
               --output   Define Prisma Client generator output path to use.
                  --url   Define a custom datasource url

  ${(0, colors_1.bold)('Flags')}

           --with-model   Add example model to created schema file

  ${(0, colors_1.bold)('Examples')}

  Set up a new \`prisma dev\`-ready (local Prisma Postgres) Prisma project
    ${(0, colors_1.dim)('$')} prisma init

  Set up a new Prisma project and specify MySQL as the datasource provider to use
    ${(0, colors_1.dim)('$')} prisma init --datasource-provider mysql

  Set up a new \`prisma dev\`-ready (local Prisma Postgres) Prisma project and specify \`prisma-client-js\` as the generator provider to use
    ${(0, colors_1.dim)('$')} prisma init --generator-provider prisma-client-js

  Set up a new \`prisma dev\`-ready (local Prisma Postgres) Prisma project and specify \`x\` and \`y\` as the preview features to use
    ${(0, colors_1.dim)('$')} prisma init --preview-feature x --preview-feature y

  Set up a new \`prisma dev\`-ready (local Prisma Postgres) Prisma project and specify \`./generated-client\` as the output path to use
    ${(0, colors_1.dim)('$')} prisma init --output ./generated-client

  Set up a new Prisma project and specify the url that will be used
    ${(0, colors_1.dim)('$')} prisma init --url mysql://user:password@localhost:3306/mydb

  Set up a new \`prisma dev\`-ready (local Prisma Postgres) Prisma project with an example model
    ${(0, colors_1.dim)('$')} prisma init --with-model
  `);
// order matters for the error message.
const DATASOURCE_PROVIDERS = [
    'postgresql',
    'mysql',
    'sqlite',
    'sqlserver',
    'mongodb',
    'cockroachdb',
    'prismapostgres',
    'prisma+postgres',
];
function assertDatasourceProvider(thing) {
    if (typeof thing !== 'string' || !DATASOURCE_PROVIDERS.includes(thing)) {
        throw new Error(`Provider "${thing}" is invalid or not supported. Try again with ${DATASOURCE_PROVIDERS.slice(0, -1)
            .map((p) => `"${p}"`)
            .join(', ')} or "${DATASOURCE_PROVIDERS.at(-1)}".`);
    }
}
