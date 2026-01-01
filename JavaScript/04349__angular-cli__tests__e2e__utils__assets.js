"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assetDir = assetDir;
exports.copyProjectAsset = copyProjectAsset;
exports.copyAssets = copyAssets;
exports.createProjectFromAsset = createProjectFromAsset;
exports.getTestAssetsDir = getTestAssetsDir;
const node_path_1 = require("node:path");
const promises_1 = require("node:fs/promises");
const fast_glob_1 = __importDefault(require("fast-glob"));
const env_1 = require("./env");
const node_path_2 = require("node:path");
const fs_1 = require("./fs");
const packages_1 = require("./packages");
const project_1 = require("./project");
function assetDir(assetName) {
    return (0, node_path_1.join)(__dirname, '../e2e/assets', assetName);
}
function copyProjectAsset(assetName, to) {
    const tempRoot = (0, node_path_1.join)((0, env_1.getGlobalVariable)('projects-root'), 'test-project');
    const sourcePath = assetDir(assetName);
    const targetPath = (0, node_path_1.join)(tempRoot, to || assetName);
    return (0, fs_1.copyFile)(sourcePath, targetPath);
}
function copyAssets(assetName, to) {
    const seed = +Date.now();
    const tempRoot = (0, node_path_1.join)(getTestAssetsDir(), assetName + '-' + seed);
    const root = assetDir(assetName);
    return Promise.resolve()
        .then(() => {
        const allFiles = fast_glob_1.default.sync('**/*', { dot: true, cwd: root });
        return allFiles.reduce((promise, filePath) => {
            const toPath = to !== undefined ? (0, node_path_2.resolve)((0, project_1.getTestProjectDir)(), to, filePath) : (0, node_path_1.join)(tempRoot, filePath);
            return promise
                .then(() => (0, fs_1.copyFile)((0, node_path_1.join)(root, filePath), toPath))
                .then(() => (0, promises_1.chmod)(toPath, 0o777));
        }, Promise.resolve());
    })
        .then(() => tempRoot);
}
/**
 * @returns a method that once called will restore the environment
 * to use the local NPM registry.
 * */
async function createProjectFromAsset(assetName, useNpmPackages = false, skipInstall = false) {
    const dir = await copyAssets(assetName);
    process.chdir(dir);
    await (0, packages_1.setRegistry)(!useNpmPackages /** useTestRegistry */);
    if (!useNpmPackages) {
        await (0, project_1.useBuiltPackagesVersions)();
    }
    if (!skipInstall) {
        await (0, packages_1.installWorkspacePackages)();
    }
    return () => (0, packages_1.setRegistry)(true /** useTestRegistry */);
}
function getTestAssetsDir() {
    return (0, node_path_1.join)((0, env_1.getGlobalVariable)('projects-root'), 'assets');
}
