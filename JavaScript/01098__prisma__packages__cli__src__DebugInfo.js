"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebugInfo = void 0;
const internals_1 = require("@prisma/internals");
const colors_1 = require("kleur/colors");
const utils_1 = require("../../fetch-engine/src/utils");
/**
 * $ prisma debug
 */
class DebugInfo {
    static new() {
        return new DebugInfo();
    }
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${DebugInfo.help}`);
        }
        return DebugInfo.help;
    }
    async parse(argv, config, baseDir = process.cwd()) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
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
        const formatEnvValue = (name, text) => {
            const value = process.env[name];
            const line = `- ${name}${text ? ` ${text}` : ''}`;
            if (value === undefined) {
                return (0, colors_1.dim)(line + ':');
            }
            return (0, colors_1.bold)(line + `: \`${value}\``);
        };
        let schemaPath;
        try {
            const schemaResult = await (0, internals_1.getSchemaWithPath)({
                schemaPath: (0, internals_1.createSchemaPathInput)({
                    schemaPathFromArgs: args['--schema'],
                    schemaPathFromConfig: config.schema,
                    baseDir,
                }),
            });
            schemaPath = (0, internals_1.link)(schemaResult.schemaPath);
        }
        catch (e) {
            schemaPath = e.message;
        }
        const rootCacheDir = (0, internals_1.link)(await (0, utils_1.getRootCacheDir)());
        return `${(0, colors_1.underline)('-- Prisma schema --')}
Path: ${schemaPath}

${(0, colors_1.underline)('-- Local cache directory for engines files --')}
Path: ${rootCacheDir}

${(0, colors_1.underline)('-- Environment variables --')}
When not set, the line is dimmed and no value is displayed.
When set, the line is bold and the value is inside the \`\` backticks.

For general debugging
${formatEnvValue('CI')}
${formatEnvValue('DEBUG')}
${formatEnvValue('NODE_ENV')}
${formatEnvValue('RUST_LOG')}
${formatEnvValue('RUST_BACKTRACE')}
${formatEnvValue('NO_COLOR')}
${formatEnvValue('TERM')}
${formatEnvValue('NODE_TLS_REJECT_UNAUTHORIZED')}
${formatEnvValue('NO_PROXY')}
${formatEnvValue('http_proxy')}
${formatEnvValue('HTTP_PROXY')}
${formatEnvValue('https_proxy')}
${formatEnvValue('HTTPS_PROXY')}

For more information about Prisma environment variables:
See ${(0, internals_1.link)('https://pris.ly/d/env-vars')}

For hiding messages
${formatEnvValue('PRISMA_DISABLE_WARNINGS')}
${formatEnvValue('PRISMA_HIDE_PREVIEW_FLAG_WARNINGS')}
${formatEnvValue('PRISMA_HIDE_UPDATE_MESSAGE')}

For downloading engines
${formatEnvValue('PRISMA_ENGINES_MIRROR')}
${formatEnvValue('PRISMA_BINARIES_MIRROR', '(deprecated)')}
${formatEnvValue('PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING')}
${formatEnvValue('BINARY_DOWNLOAD_VERSION')}

For custom engines
${formatEnvValue('PRISMA_SCHEMA_ENGINE_BINARY')}
${formatEnvValue('PRISMA_MIGRATION_ENGINE_BINARY')}

For Prisma Client
${formatEnvValue('PRISMA_SHOW_ALL_TRACES')}

For Prisma Migrate
${formatEnvValue('PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK')}

For Prisma Studio
${formatEnvValue('BROWSER')}

${(0, colors_1.underline)('-- Terminal is interactive? --')}
${(0, internals_1.isInteractive)()}

${(0, colors_1.underline)('-- CI detected? --')}
${(0, internals_1.isCi)()}
`;
    }
}
exports.DebugInfo = DebugInfo;
DebugInfo.help = (0, internals_1.format)(`
  Print information helpful for debugging and bug reports

  ${(0, colors_1.bold)('Usage')}

    ${(0, colors_1.dim)('$')} prisma debug [options]

  ${(0, colors_1.bold)('Options')}

    -h, --help     Display this help message
    --config       Custom path to your Prisma config file
    --schema       Custom path to your Prisma schema
`);
