"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDir = exports.removeTempDir = void 0;
const node_child_process_1 = require("node:child_process");
const promises_1 = __importDefault(require("node:fs/promises"));
const node_path_1 = __importDefault(require("node:path"));
const node_util_1 = require("node:util");
const rimraf_1 = require("rimraf");
const exec = (0, node_util_1.promisify)(node_child_process_1.exec);
const cliPath = process.env.TEST_DIST ? 'rtk-query-codegen-openapi' : `yarn cli`;
const cli = async (args) => {
    return await exec(`${cliPath} ${args.join(' ')}`);
};
const tmpDir = node_path_1.default.resolve(__dirname, 'tmp');
const removeTempDir = async () => {
    await (0, rimraf_1.rimraf)(tmpDir);
};
exports.removeTempDir = removeTempDir;
const isDir = async (filePath) => {
    try {
        const stat = await promises_1.default.lstat(filePath);
        return stat.isDirectory();
    }
    catch {
        return false;
    }
};
exports.isDir = isDir;
describe('CLI options testing', () => {
    beforeAll(async () => {
        if (!(await (0, exports.isDir)(tmpDir))) {
            await promises_1.default.mkdir(tmpDir, { recursive: true });
        }
    });
    afterEach(async () => {
        await (0, rimraf_1.rimraf)(`${tmpDir}/*.ts`, { glob: true });
    });
    test('generation with `config.example.js`', { timeout: 25000 }, async () => {
        const out = await cli(['./test/config.example.js']);
        expect(out).toEqual({
            stdout: `Generating ./tmp/example.ts
Done
`,
            stderr: '',
        });
        expect(await promises_1.default.readFile(node_path_1.default.resolve(tmpDir, 'example.ts'), 'utf-8')).toMatchSnapshot();
    });
    test('paths are relative to config file, not to cwd', { timeout: 25000 }, async () => {
        const out = await cli([`./test/config.example.js`]);
        expect(out).toEqual({
            stdout: `Generating ./tmp/example.ts
Done
`,
            stderr: '',
        });
        expect(await promises_1.default.readFile(node_path_1.default.resolve(tmpDir, 'example.ts'), 'utf-8')).toMatchSnapshot();
    });
    test('ts, js and json all work the same', { timeout: 120000 }, async () => {
        await cli([`./test/config.example.js`]);
        const fromJs = await promises_1.default.readFile(node_path_1.default.resolve(tmpDir, 'example.ts'), 'utf-8');
        await cli([`./test/config.example.ts`]);
        const fromTs = await promises_1.default.readFile(node_path_1.default.resolve(tmpDir, 'example.ts'), 'utf-8');
        await cli([`./test/config.example.json`]);
        const fromJson = await promises_1.default.readFile(node_path_1.default.resolve(tmpDir, 'example.ts'), 'utf-8');
        expect(fromTs).toEqual(fromJs);
        expect(fromJson).toEqual(fromJs);
    });
    test("missing parameters doesn't fail", { timeout: 25000 }, async () => {
        await expect(() => cli([`./test/config.invalid-example.json`])).rejects.toThrowError("Error: path parameter petId does not seem to be defined in '/pet/{petId}'!");
    });
});
