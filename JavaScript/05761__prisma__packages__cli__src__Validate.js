"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validate = void 0;
const node_path_1 = __importDefault(require("node:path"));
const internals_1 = require("@prisma/internals");
const colors_1 = require("kleur/colors");
/**
 * $ prisma validate
 */
class Validate {
    static new() {
        return new Validate();
    }
    async parse(argv, config, baseDir = process.cwd()) {
        const args = (0, internals_1.arg)(argv, {
            '--help': Boolean,
            '-h': '--help',
            '--schema': String,
            '--config': String,
            '--telemetry-information': String,
        });
        if (args instanceof Error) {
            return this.help(args.message);
        }
        if (args['--help']) {
            return this.help();
        }
        const { schemaPath, schemas } = await (0, internals_1.getSchemaWithPath)({
            schemaPath: (0, internals_1.createSchemaPathInput)({
                schemaPathFromArgs: args['--schema'],
                schemaPathFromConfig: config.schema,
                baseDir,
            }),
        });
        (0, internals_1.printSchemaLoadedMessage)(schemaPath);
        const { lintDiagnostics } = (0, internals_1.handleLintPanic)(() => {
            // the only possible error here is a Rust panic
            const lintDiagnostics = (0, internals_1.lintSchema)({ schemas });
            return { lintDiagnostics };
        });
        const lintWarnings = (0, internals_1.getLintWarningsAsText)(lintDiagnostics);
        if (lintWarnings && internals_1.logger.should.warn()) {
            // Output warnings to stderr
            console.warn(lintWarnings);
        }
        (0, internals_1.validate)({
            schemas,
        });
        await (0, internals_1.getConfig)({
            datamodel: schemas,
        });
        const schemaRelativePath = node_path_1.default.relative(process.cwd(), schemaPath);
        if (schemas.length > 1) {
            return `The schemas at ${(0, colors_1.underline)(schemaRelativePath)} are valid 🚀`;
        }
        return `The schema at ${(0, colors_1.underline)(schemaRelativePath)} is valid 🚀`;
    }
    // help message
    help(error) {
        if (error) {
            return new internals_1.HelpError(`\n${(0, colors_1.bold)((0, colors_1.red)(`!`))} ${error}\n${Validate.help}`);
        }
        return Validate.help;
    }
}
exports.Validate = Validate;
Validate.help = (0, internals_1.format)(`
Validate a Prisma schema.

${(0, colors_1.bold)('Usage')}

  ${(0, colors_1.dim)('$')} prisma validate [options]

${(0, colors_1.bold)('Options')}

  -h, --help   Display this help message
    --config   Custom path to your Prisma config file
    --schema   Custom path to your Prisma schema

${(0, colors_1.bold)('Examples')}

  With an existing Prisma schema
    ${(0, colors_1.dim)('$')} prisma validate

  With a Prisma config file
    ${(0, colors_1.dim)('$')} prisma validate --config=./prisma.config.ts

  Or specify a Prisma schema path
    ${(0, colors_1.dim)('$')} prisma validate --schema=./schema.prisma

`);
