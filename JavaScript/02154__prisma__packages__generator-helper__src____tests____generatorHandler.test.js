"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const vitest_1 = require("vitest");
const GeneratorProcess_1 = require("../GeneratorProcess");
const testIf = (condition) => (condition ? vitest_1.test : vitest_1.test.skip);
const stubOptions = {
    datamodel: '',
    datasources: [],
    dmmf: {
        datamodel: {
            enums: [],
            models: [],
            types: [],
        },
        mappings: {
            modelOperations: [],
            otherOperations: {
                read: [],
                write: [],
            },
        },
        schema: {
            enumTypes: {
                prisma: [],
            },
            inputObjectTypes: {
                prisma: [],
            },
            outputObjectTypes: {
                model: [],
                prisma: [],
            },
            fieldRefTypes: {},
        },
    },
    generator: {
        config: {},
        name: 'some-generator',
        output: null,
        binaryTargets: [],
        provider: {
            value: '',
            fromEnvVar: null,
        },
        previewFeatures: [],
    },
    otherGenerators: [],
    schemaPath: '',
    version: 'latest',
};
function getExecutable(name) {
    let fullName = node_path_1.default.join(__dirname, name);
    if (process.platform === 'win32') {
        fullName += '.cmd';
    }
    return fullName;
}
(0, vitest_1.describe)('generatorHandler', () => {
    // TODO: Windows: this test fails with ENOENT on CI because it can't file the .cmd file:
    //   spawn D:\\a\\prisma\\prisma\\packages\\generator-helper\\src\\__tests__\\exiting-executable.cmd ENOENT
    // This does not happen on Windows locally.
    testIf(process.platform !== 'win32')('exiting', async () => {
        const generator = new GeneratorProcess_1.GeneratorProcess(getExecutable('exiting-executable'));
        await generator.init();
        try {
            await generator.generate(stubOptions);
            generator.stop();
        }
        catch (e) {
            (0, vitest_1.expect)(e.message).toContain('Console error before exit');
        }
    });
    // TODO: Windows: this test fails with ENOENT on CI because it can't file the .cmd file:
    //   spawn D:\\a\\prisma\\prisma\\packages\\generator-helper\\src\\__tests__\\invalid-executable.cmd ENOENT
    // This does not happen on Windows locally.
    testIf(process.platform !== 'win32')('parsing error', async () => {
        const generator = new GeneratorProcess_1.GeneratorProcess(getExecutable('invalid-executable'));
        await generator.init();
        await (0, vitest_1.expect)(() => generator.getManifest(stubOptions.generator)).rejects.toThrow('Cannot find module');
    }, 10000);
    (0, vitest_1.test)('minimal-executable', async () => {
        const generator = new GeneratorProcess_1.GeneratorProcess(getExecutable('minimal-executable'));
        await generator.init();
        const manifest = await generator.getManifest(stubOptions.generator);
        (0, vitest_1.expect)(manifest).toMatchInlineSnapshot(`
      {
        "defaultOutput": "default-output",
        "denylists": {
          "models": [
            "SomeForbiddenModel",
          ],
        },
        "prettyName": "This is a pretty name",
        "requiresEngines": [
          "schema-engine",
        ],
        "requiresGenerators": [
          "prisma-client-js",
        ],
      }
    `);
        (0, vitest_1.expect)(() => generator.generate(stubOptions)).not.toThrow();
        generator.stop();
    });
    (0, vitest_1.test)('failing-executable', async () => {
        const generator = new GeneratorProcess_1.GeneratorProcess(getExecutable('failing-executable'));
        await generator.init();
        await (0, vitest_1.expect)(generator.getManifest(stubOptions.generator)).rejects.toThrow();
        await (0, vitest_1.expect)(generator.generate(stubOptions)).rejects.toThrow();
        generator.stop();
    });
    (0, vitest_1.test)('failing-after-1s-executable', async () => {
        const generator = new GeneratorProcess_1.GeneratorProcess(getExecutable('failing-after-1s-executable'));
        await generator.init();
        await (0, vitest_1.expect)(generator.getManifest(stubOptions.generator)).rejects.toThrow('test');
        generator.stop();
    });
    (0, vitest_1.test)('nonexistent executable', async () => {
        const generator = new GeneratorProcess_1.GeneratorProcess(getExecutable('this-executable-does-not-exist'));
        await generator.init();
        await (0, vitest_1.expect)(generator.getManifest(stubOptions.generator)).rejects.toThrow();
    });
});
