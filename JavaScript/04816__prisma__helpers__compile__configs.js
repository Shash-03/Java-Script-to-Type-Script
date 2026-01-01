"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unbundledConfig = exports.adapterConfig = void 0;
exports.createAdapterConfig = createAdapterConfig;
const node_path_1 = __importDefault(require("node:path"));
function createAdapterConfig(entries) {
    return entries.flatMap(({ entry, outfile }) => {
        const baseName = node_path_1.default.basename(outfile);
        return [
            {
                name: `${baseName}-cjs`,
                format: 'cjs',
                bundle: true,
                entryPoints: [entry],
                outfile,
                outExtension: { '.js': '.js' },
                emitTypes: true,
            },
            {
                name: `${baseName}-esm`,
                format: 'esm',
                bundle: true,
                entryPoints: [entry],
                outfile,
                outExtension: { '.js': '.mjs' },
                emitTypes: true,
            },
        ];
    });
}
exports.adapterConfig = createAdapterConfig([{ entry: 'src/index.ts', outfile: 'dist/index' }]);
exports.unbundledConfig = [
    {
        name: 'cjs',
        format: 'cjs',
        entryPoints: ['src/**/*.ts'],
        outdir: 'dist',
        outExtension: { '.js': '.js' },
        emitTypes: true,
    },
    {
        name: 'esm',
        format: 'esm',
        entryPoints: ['src/**/*.ts'],
        outdir: 'dist',
        outExtension: { '.js': '.mjs' },
        emitTypes: true,
    },
];
