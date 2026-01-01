"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbSeed = void 0;
const internals_1 = require("@prisma/internals");
const arg_1 = require("arg");
const colors_1 = require("kleur/colors");
const seed_1 = require("../utils/seed");
class DbSeed {
    static new() {
        return new DbSeed();
    }
    async parse(argv, config) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--schema': String,
            '--config': String,
            '--telemetry-information': String,
        }, false);
        if ((0, internals_1.isError)(args)) {
            if (args instanceof arg_1.ArgError && args.code === 'ARG_UNKNOWN_OPTION') {
                throw new Error(`${args.message}
Did you mean to pass these as arguments to your seed script? If so, add a -- separator before them:
${(0, colors_1.dim)('$')} prisma db seed -- --arg1 value1 --arg2 value2`);
            }
            return this.help(args.message);
        }
        if (args['--help']) {
            return this.help();
        }
        const seedCommand = config.migrations?.seed;
        if (!seedCommand) {
            return (0, internals_1.format)(`⚠️ ${(0, colors_1.bold)('No seed command configured')}

To seed your database, add a ${(0, colors_1.bold)('seed')} property to the ${(0, colors_1.bold)('migrations')} section in your ${(0, colors_1.bold)('Prisma config')} file.

${(0, colors_1.bold)('Example')}

  ${(0, colors_1.dim)('// prisma.config.ts')}
  export default defineConfig({
    ${(0, colors_1.bold)('migrations: {')}
      ${(0, colors_1.bold)(`seed: 'bun·./prisma/seed.ts'`)},
    ${(0, colors_1.bold)('}')},
    ${(0, colors_1.dim)('datasource: {')}
      ${(0, colors_1.dim)(`url: '[your database URL]'`)},
    ${(0, colors_1.dim)('}')},
  })
`);
        }
        // We pass the extra params after a -- separator
        // Example: db seed -- --custom-param
        // Then args._ will be ['--custom-param']
        const extraArgs = args._.join(' ');
        // Seed command is set
        // Execute user seed command
        const successfulSeeding = await (0, seed_1.executeSeedCommand)({ commandFromConfig: seedCommand, extraArgs });
        if (successfulSeeding) {
            return `\n${process.platform === 'win32' ? '' : '🌱  '}The seed command has been executed.`;
        }
        else {
            process.exit(1);
        }
    }
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${DbSeed.help}`);
        }
        return DbSeed.help;
    }
}
exports.DbSeed = DbSeed;
DbSeed.help = (0, internals_1.format)(`
${process.platform === 'win32' ? '' : '🙌  '}Seed your database

${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma db seed [options]

${(0, colors_1.bold)('Options')}

  -h, --help   Display this help message
    --config   Custom path to your Prisma config file

${(0, colors_1.bold)('Examples')}

  Passing extra arguments to the seed command
    ${(0, colors_1.dim)('$')} prisma db seed -- --arg1 value1 --arg2 value2
`);
