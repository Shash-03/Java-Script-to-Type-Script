"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listMigrations = listMigrations;
const promises_1 = __importDefault(require("node:fs/promises"));
const node_path_1 = __importDefault(require("node:path"));
/**
 * Lists migrations present in the migrations directory, sorted lexicographically by name.
 * Returns an empty array if the directory doesn't exist.
 *
 * @param migrationsDirectoryPath Absolute path to the migrations directory
 * @returns Promise resolving to a sorted list of migrations
 */
async function listMigrations(migrationsDirectoryPath, shadowDbInitScript) {
    const baseDir = migrationsDirectoryPath;
    const lockfileName = 'migration_lock.toml';
    const lockfileContent = await promises_1.default
        .readFile(node_path_1.default.join(migrationsDirectoryPath, lockfileName), { encoding: 'utf-8' })
        .catch(() => null);
    const lockfile = {
        path: lockfileName,
        content: lockfileContent,
    };
    // Read the directory entries. If a directory doesn't exist, we return an empty array.
    // For any other error, we re-throw it.
    let entries = [];
    try {
        entries = await promises_1.default.readdir(migrationsDirectoryPath, { withFileTypes: true, recursive: false }).catch((_) => []);
    }
    catch (error) {
        // If directory doesn't exist, return an empty array
        if (error.code === 'ENOENT') {
            return {
                baseDir,
                lockfile,
                migrationDirectories: [],
                shadowDbInitScript,
            };
        }
        throw error;
    }
    const migrationDirectories = [];
    for (const entry of entries.filter((entry) => entry.isDirectory())) {
        const migrationPath = node_path_1.default.join(baseDir, entry.name);
        const migrationFileName = 'migration.sql';
        const migrationFileContent = await promises_1.default
            .readFile(node_path_1.default.join(migrationPath, migrationFileName), { encoding: 'utf-8' })
            .then((content) => ({ tag: 'ok', value: content }))
            .catch((error) => ({ tag: 'error', value: error.message }));
        migrationDirectories.push({
            path: entry.name,
            migrationFile: {
                path: migrationFileName,
                content: migrationFileContent,
            },
        });
    }
    // Sort lexicographically by name
    const sortedMigrations = migrationDirectories.sort((a, b) => a.path.localeCompare(b.path));
    return {
        baseDir,
        lockfile,
        migrationDirectories: sortedMigrations,
        shadowDbInitScript,
    };
}
