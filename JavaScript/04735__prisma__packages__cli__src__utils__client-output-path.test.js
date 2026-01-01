"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const get_platform_1 = require("@prisma/get-platform");
const client_output_path_1 = require("./client-output-path");
const ctx = get_platform_1.jestContext.new().assemble();
const defaultSchemaDir = () => node_path_1.default.join(process.cwd(), 'prisma');
test('empty dir', () => {
    ctx.fixture('client-output-path/empty-dir');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../generated/prisma');
});
test('directory with src', () => {
    ctx.fixture('client-output-path/with-src');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../src/generated/prisma');
});
test('directory with lib', () => {
    ctx.fixture('client-output-path/with-lib');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../lib/generated/prisma');
});
test('directory with app', () => {
    ctx.fixture('client-output-path/with-app');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../app/generated/prisma');
});
test('with rootDir in tsconfig.json', () => {
    ctx.fixture('client-output-path/with-tsconfig-rootdir');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../custom-src/generated/prisma');
});
test('with baseUrl in tsconfig.json', () => {
    ctx.fixture('client-output-path/with-tsconfig-baseurl');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../base-dir/generated/prisma');
});
test('with rootDirs in tsconfig.json', () => {
    ctx.fixture('client-output-path/with-tsconfig-rootdirs');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../root-dir-1/generated/prisma');
});
test('with extends in tsconfig.json and no override', () => {
    ctx.fixture('client-output-path/with-tsconfig-extends-no-override');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../src-base/generated/prisma');
});
test('with extends in tsconfig.json and an override', () => {
    ctx.fixture('client-output-path/with-tsconfig-extends-override');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../src-override/generated/prisma');
});
test('tsconfig takes precedence over directory heuristic', () => {
    ctx.fixture('client-output-path/with-src-and-tsconfig');
    const output = (0, client_output_path_1.determineClientOutputPath)(defaultSchemaDir());
    expect(output).toBe('../src/application/generated/prisma');
});
test('non-default schema path', () => {
    ctx.fixture('client-output-path/with-src');
    const output = (0, client_output_path_1.determineClientOutputPath)(node_path_1.default.join(process.cwd(), 'config', 'prisma'));
    expect(output).toBe('../../src/generated/prisma');
});
