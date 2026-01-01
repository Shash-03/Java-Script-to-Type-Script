#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = buildNative;
const node_fs_1 = require("node:fs");
const node_path_1 = __importDefault(require("node:path"));
const node_url_1 = __importDefault(require("node:url"));
const execa_1 = __importDefault(require("execa"));
const pack_util_1 = require("./pack-util");
const nextSwcDir = node_path_1.default.join(pack_util_1.NEXT_DIR, 'packages/next-swc');
async function buildNative(buildNativeArgs) {
    const buildCommand = ['pnpm', 'run', 'build-native', ...buildNativeArgs];
    (0, pack_util_1.logCommand)('Build native bindings', buildCommand);
    await (0, execa_1.default)(buildCommand[0], buildCommand.slice(1), {
        cwd: nextSwcDir,
        // Without a shell, `pnpm run build-native` returns a 0 exit code on SIGINT?
        shell: true,
        env: {
            NODE_ENV: process.env.NODE_ENV,
            CARGO_TERM_COLOR: 'always',
            TTY: '1',
        },
        stdio: 'inherit',
    });
    await (0, pack_util_1.execFn)('Copy generated types to `next/src/build/swc/generated-native.d.ts`', () => writeTypes());
}
// Check if this file is being run directly
if (import.meta.url === node_url_1.default.pathToFileURL(process.argv[1]).toString()) {
    buildNative(process.argv.slice(2)).catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
async function writeTypes() {
    const generatedTypesPath = node_path_1.default.join(pack_util_1.NEXT_DIR, 'packages/next-swc/native/index.d.ts');
    const vendoredTypesPath = node_path_1.default.join(pack_util_1.NEXT_DIR, 'packages/next/src/build/swc/generated-native.d.ts');
    const generatedTypesMarker = '// GENERATED-TYPES-BELOW\n';
    const generatedNotice = '// DO NOT MANUALLY EDIT THESE TYPES\n' +
        '// You can regenerate this file by running `pnpm swc-build-native` in the root of the repo.\n\n';
    const generatedTypes = await node_fs_1.promises.readFile(generatedTypesPath, 'utf8');
    let vendoredTypes = await node_fs_1.promises.readFile(vendoredTypesPath, 'utf8');
    vendoredTypes = vendoredTypes.split(generatedTypesMarker)[0];
    vendoredTypes =
        vendoredTypes + generatedTypesMarker + generatedNotice + generatedTypes;
    await node_fs_1.promises.writeFile(vendoredTypesPath, vendoredTypes);
    const prettifyCommand = ['prettier', '--write', vendoredTypesPath];
    (0, pack_util_1.logCommand)('Prettify generated types', prettifyCommand);
    await (0, execa_1.default)(prettifyCommand[0], prettifyCommand.slice(1), {
        cwd: pack_util_1.NEXT_DIR,
        stdio: 'inherit',
        preferLocal: true,
    });
}
