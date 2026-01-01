"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInFolder = generateInFolder;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const client_generator_js_1 = require("@prisma/client-generator-js");
const debug_1 = __importDefault(require("@prisma/debug"));
const internals_1 = require("@prisma/internals");
const internals_2 = require("@prisma/internals");
const copy_1 = __importDefault(require("@timsuchanek/copy"));
const perf_hooks_1 = require("perf_hooks");
const debug = (0, debug_1.default)('prisma:generateInFolder');
async function generateInFolder({ projectDir, packageSource }) {
    const before = perf_hooks_1.performance.now();
    if (!projectDir) {
        throw new Error(`Project dir missing. Usage: ts-node examples/generate.ts examples/accounts`);
    }
    if (!node_fs_1.default.existsSync(projectDir)) {
        throw new Error(`Path ${projectDir} does not exist`);
    }
    let schemaPathResult = null;
    const schemaNotFoundError = new Error(`Could not find any schema.prisma in ${projectDir} or sub directories.`);
    try {
        schemaPathResult = await (0, internals_1.getSchemaWithPath)({ schemaPath: { baseDir: projectDir }, cwd: projectDir });
    }
    catch (e) {
        debug('Error in getSchemaPath', e);
    }
    if (!schemaPathResult) {
        throw schemaNotFoundError;
    }
    const { schemas, schemaPath } = schemaPathResult;
    const config = await (0, internals_2.getConfig)({ datamodel: schemas });
    const previewFeatures = (0, internals_2.extractPreviewFeatures)(config.generators);
    const outputDir = node_path_1.default.join(projectDir, 'node_modules/@prisma/client');
    await node_fs_1.default.promises.rm(outputDir, { force: true, recursive: true });
    if (packageSource) {
        await (0, copy_1.default)({
            from: packageSource, // when using yarn pack and extracting it, it includes a folder called "package"
            to: outputDir,
            recursive: true,
            parallelJobs: 20,
            overwrite: true,
        });
    }
    else {
        await (0, internals_2.getPackedPackage)('@prisma/client', outputDir);
    }
    // TODO: use engine.getDmmf()
    const dmmf = await (0, internals_2.getDMMF)({
        datamodel: schemas,
        previewFeatures,
    });
    const schema = (0, internals_1.mergeSchemas)({ schemas });
    await (0, client_generator_js_1.generateClient)({
        binaryPaths: {},
        datamodel: schema,
        dmmf,
        ...config,
        outputDir,
        schemaPath,
        testMode: true,
        copyRuntime: false,
        runtimeSourcePath: node_path_1.default.join(__dirname, '../../runtime'),
        generator: config.generators[0],
        clientVersion: 'local',
        engineVersion: 'local',
        activeProvider: config.datasources[0].activeProvider,
        compilerBuild: 'fast',
    });
    const time = perf_hooks_1.performance.now() - before;
    debug(`Done generating client in ${time}`);
    return time;
}
