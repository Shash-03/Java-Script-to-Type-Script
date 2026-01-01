"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CredentialsStore = void 0;
const promises_1 = require("fs/promises");
const path_1 = __importDefault(require("path"));
const xdg_app_paths_1 = __importDefault(require("xdg-app-paths"));
/**
 * This class is used to store and retrieve credentials for the Prisma Platform from the user's config directory.
 * A given class instance caches loaded credentials in memory.
 *
 * In the future this class might be adapted to store and retrieve credentials from other locations.
 * E.g. keychains or working directory specific locations.
 */
class CredentialsStore {
    /**
     * @param authFilePathOverride - Override for the path to the auth file. Can also be set via the PRISMA_PLATFORM_AUTH_FILE environment variable. Useful for testing.
     */
    constructor(authFilePathOverride) {
        this.authFilePath =
            process.env.PRISMA_PLATFORM_AUTH_FILE ||
                authFilePathOverride ||
                path_1.default.join((0, xdg_app_paths_1.default)({ name: 'prisma-platform' }).config(), 'auth.json');
    }
    async reloadCredentialsFromDisk() {
        try {
            const content = await (0, promises_1.readFile)(this.authFilePath, 'utf-8');
            const data = JSON.parse(content);
            this.loadedCredentials = data.tokens || [];
        }
        catch (error) {
            // Fallback if file not exists or invalid JSON
            this.loadedCredentials = [];
        }
    }
    async storeCredentials(credentials) {
        await this.reloadCredentialsFromDisk();
        const updatedCredentials = [
            ...(this.loadedCredentials || []).filter((c) => c.workspaceId !== credentials.workspaceId),
            credentials,
        ];
        this.loadedCredentials = updatedCredentials;
        await this.writeCredentialsToDisk(updatedCredentials);
    }
    async deleteCredentials(workspaceId) {
        await this.reloadCredentialsFromDisk();
        const updatedCredentials = (this.loadedCredentials || []).filter((c) => c.workspaceId !== workspaceId);
        this.loadedCredentials = updatedCredentials;
        await this.writeCredentialsToDisk(updatedCredentials);
    }
    async getCredentials() {
        if (this.loadedCredentials === undefined) {
            await this.reloadCredentialsFromDisk();
        }
        return this.loadedCredentials || [];
    }
    async getCredentialsForWorkspace(workspaceId) {
        return (await this.getCredentials()).filter((c) => c.workspaceId === workspaceId)[0];
    }
    async writeCredentialsToDisk(credentials) {
        const data = { tokens: credentials };
        await (0, promises_1.mkdir)(path_1.default.dirname(this.authFilePath), { recursive: true });
        await (0, promises_1.writeFile)(this.authFilePath, JSON.stringify(data, null, 2));
    }
}
exports.CredentialsStore = CredentialsStore;
