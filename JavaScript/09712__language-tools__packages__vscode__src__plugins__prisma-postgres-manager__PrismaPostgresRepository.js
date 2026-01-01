"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaPostgresRepository = exports.DatabaseSchema = exports.ProjectSchema = exports.WorkspaceSchema = void 0;
exports.isWorkspace = isWorkspace;
exports.isProject = isProject;
exports.isRemoteDatabase = isRemoteDatabase;
const vscode_1 = require("vscode");
const management_api_sdk_1 = require("@prisma/management-api-sdk");
const credentials_store_1 = require("@prisma/credentials-store");
const zod_1 = require("zod");
const WorkspaceTokenStorage_1 = require("./WorkspaceTokenStorage");
const CLIENT_ID = 'cmamnw2go00005812nlbzb4pi';
const DEFAULT_UTM_MEDIUM = 'ppg-cloud-list';
exports.WorkspaceSchema = zod_1.z.object({
    type: zod_1.z.literal('workspace'),
    id: zod_1.z.string(),
    name: zod_1.z.string(),
});
function isWorkspace(item) {
    return exports.WorkspaceSchema.safeParse(item).success;
}
exports.ProjectSchema = zod_1.z.object({
    type: zod_1.z.literal('project'),
    id: zod_1.z.string(),
    name: zod_1.z.string(),
    workspaceId: zod_1.z.string(),
});
function isProject(item) {
    return exports.ProjectSchema.safeParse(item).success;
}
exports.DatabaseSchema = zod_1.z.object({
    type: zod_1.z.literal('remoteDatabase'),
    id: zod_1.z.string(),
    name: zod_1.z.string(),
    region: zod_1.z.string().nullable(),
    projectId: zod_1.z.string(),
    workspaceId: zod_1.z.string(),
});
function isRemoteDatabase(item) {
    return exports.DatabaseSchema.safeParse(item).success;
}
// Simple cache manager to handle all caching logic
class CacheManager {
    constructor() {
        this.regions = [];
        this.workspaces = new Map();
        this.projects = new Map();
        this.databases = new Map();
    }
    generateKey(workspaceId, projectId) {
        return projectId ? `${workspaceId}.${projectId}` : workspaceId;
    }
    // Workspace cache
    setWorkspaces(workspaces) {
        this.workspaces.clear();
        workspaces.forEach((w) => this.workspaces.set(w.id, w));
    }
    getWorkspaces() {
        return Array.from(this.workspaces.values());
    }
    hasWorkspaces() {
        return this.workspaces.size > 0;
    }
    removeWorkspace(workspaceId) {
        this.workspaces.delete(workspaceId);
        this.projects.delete(workspaceId);
        // Remove all databases for this workspace
        Array.from(this.databases.keys())
            .filter((key) => key.startsWith(`${workspaceId}.`))
            .forEach((key) => this.databases.delete(key));
    }
    // Project cache
    setProjects(workspaceId, projects) {
        const projectMap = new Map();
        projects.forEach((p) => projectMap.set(p.id, p));
        this.projects.set(workspaceId, projectMap);
    }
    getProjects(workspaceId) {
        return Array.from(this.projects.get(workspaceId)?.values() || []);
    }
    hasProjects(workspaceId) {
        return this.projects.has(workspaceId);
    }
    addProject(project) {
        if (!this.projects.has(project.workspaceId)) {
            this.projects.set(project.workspaceId, new Map());
        }
        this.projects.get(project.workspaceId).set(project.id, project);
    }
    removeProject(workspaceId, projectId) {
        this.projects.get(workspaceId)?.delete(projectId);
        this.databases.delete(this.generateKey(workspaceId, projectId));
    }
    // Database cache
    setDatabases(workspaceId, projectId, databases) {
        const databaseMap = new Map();
        databases.forEach((db) => databaseMap.set(db.id, db));
        this.databases.set(this.generateKey(workspaceId, projectId), databaseMap);
    }
    getDatabases(workspaceId, projectId) {
        return Array.from(this.databases.get(this.generateKey(workspaceId, projectId))?.values() || []);
    }
    hasDatabases(workspaceId, projectId) {
        return this.databases.has(this.generateKey(workspaceId, projectId));
    }
    addDatabase(database) {
        const key = this.generateKey(database.workspaceId, database.projectId);
        if (!this.databases.has(key)) {
            this.databases.set(key, new Map());
        }
        this.databases.get(key).set(database.id, database);
    }
    removeDatabase(workspaceId, projectId, databaseId) {
        this.databases.get(this.generateKey(workspaceId, projectId))?.delete(databaseId);
    }
    clearDatabases(workspaceId, projectId) {
        this.databases.delete(this.generateKey(workspaceId, projectId));
    }
    // Region cache
    setRegions(regions) {
        this.regions = regions;
    }
    getRegions() {
        return this.regions;
    }
    hasRegions() {
        return this.regions.length > 0;
    }
    clearAll() {
        this.workspaces.clear();
        this.projects.clear();
        this.databases.clear();
        this.regions = [];
    }
}
class PrismaPostgresRepository {
    constructor(extensionId, connectionStringStorage) {
        this.extensionId = extensionId;
        this.connectionStringStorage = connectionStringStorage;
        this.reloadPromise = undefined;
        this.managementAPIs = new Map();
        this.credentialsStore = new credentials_store_1.CredentialsStore();
        this.cache = new CacheManager();
        // Auth state
        this.authAPI = null;
        this.authTokenStorage = new WorkspaceTokenStorage_1.WorkspaceTokenStorage('', this.credentialsStore);
        this.latestLoginResult = null;
        this.refreshEventEmitter = new vscode_1.EventEmitter();
        // Start preloading data in the background for better UX
        this.reloadPromise = this.reloadAllData();
    }
    getRedirectUri() {
        return `${vscode_1.env.uriScheme}://${this.extensionId.toLowerCase()}/auth/callback`;
    }
    /**
     * Get the cached auth API instance (used for login flows).
     * Reuses a single instance instead of creating fresh ones each time.
     */
    getAuthAPI() {
        if (!this.authAPI) {
            this.authAPI = (0, management_api_sdk_1.createManagementAPI)({
                clientId: CLIENT_ID,
                redirectUri: this.getRedirectUri(),
                tokenStorage: this.authTokenStorage,
            });
        }
        return this.authAPI;
    }
    /**
     * Initiates the OAuth login flow by opening the browser.
     */
    async login(options = {}) {
        const result = await this.getAuthAPI().getLoginUrl({
            scope: 'workspace:admin offline_access',
            additionalParams: {
                utm_source: 'vscode',
                utm_medium: options.utmMedium ?? DEFAULT_UTM_MEDIUM,
            },
        });
        this.latestLoginResult = result;
        await vscode_1.env.openExternal(vscode_1.Uri.parse(result.url));
    }
    /**
     * Handles the OAuth callback after browser authentication.
     * Returns true if this was an auth callback that was handled, false otherwise.
     */
    async handleAuthCallback(uri) {
        if (uri.path !== '/auth/callback')
            return false;
        if (!this.latestLoginResult) {
            throw new Error('No login in progress');
        }
        const { state, verifier } = this.latestLoginResult;
        // SDK's handleCallback stores tokens directly to credentialsStore via authTokenStorage
        await this.getAuthAPI().handleCallback({
            callbackUrl: `${this.getRedirectUri()}?${uri.query}`,
            verifier,
            expectedState: state,
        });
        this.latestLoginResult = null;
        const tokens = await this.authTokenStorage.getTokens();
        if (!tokens) {
            throw new Error('No tokens received from callback');
        }
        await this.addWorkspace({ workspaceId: tokens.workspaceId });
        return true;
    }
    async reloadAllData() {
        // Only one reload at once
        if (this.reloadPromise) {
            return;
        }
        // Empty all the caches
        this.cache.clearAll();
        try {
            // Load the regions
            const regionsPromise = this.getRegions({ reload: true });
            // Load workspaces first
            const workspaces = await this.getWorkspaces({ reload: true });
            // Load projects for all workspaces in parallel
            const projectPromises = workspaces.map(async (workspace) => {
                const projects = await this.getProjects({ workspaceId: workspace.id, reload: true });
                // Load databases for all projects in parallel
                const databasePromises = projects.map((project) => this.getRemoteDatabases({ workspaceId: workspace.id, projectId: project.id, reload: true }));
                // Wait for all databases to load (but don't block other workspaces)
                await Promise.allSettled(databasePromises);
                return projects;
            });
            // Wait for all workspaces to finish loading their projects and databases
            await Promise.allSettled([...projectPromises, regionsPromise]);
        }
        catch (error) {
            console.error('Error reloading data:', error);
            // Don't throw - preloading is optional for UX, shouldn't break functionality
        }
        finally {
            this.reloadPromise = undefined;
        }
    }
    getAPI(workspaceId) {
        const strippedWorkspaceId = (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(workspaceId);
        if (!this.managementAPIs.has(strippedWorkspaceId)) {
            const api = (0, management_api_sdk_1.createManagementAPI)({
                clientId: CLIENT_ID,
                redirectUri: this.getRedirectUri(),
                tokenStorage: new WorkspaceTokenStorage_1.WorkspaceTokenStorage(strippedWorkspaceId, this.credentialsStore),
            });
            this.managementAPIs.set(strippedWorkspaceId, api);
        }
        return this.managementAPIs.get(strippedWorkspaceId);
    }
    checkResponseOrThrow(workspaceId, response) {
        console.log('Received response', { error: response.error, statusCode: response.response.status });
        if (response.response.status < 400 && !response.error)
            return;
        if (response.response.status === 401) {
            void this.removeWorkspace({ workspaceId });
            throw new Error(`Session expired. Please sign in to continue.`);
        }
        const errorMessage = this.extractErrorMessage(response.error);
        if (!errorMessage) {
            throw new Error(`Unknown API error occurred. Status Code: ${response.response.status}.`);
        }
        throw new Error(errorMessage);
    }
    extractErrorMessage(error) {
        const parsed = zod_1.z
            .object({
            message: zod_1.z.string().optional(),
            errorDescription: zod_1.z.string().optional(),
            error: zod_1.z.object({ message: zod_1.z.string().optional() }).optional(),
        })
            .safeParse(error);
        return parsed.data?.message || parsed.data?.error?.message || parsed.data?.errorDescription;
    }
    triggerRefresh() {
        void this.credentialsStore.reloadCredentialsFromDisk();
        this.reloadPromise = this.reloadAllData();
        this.refreshEventEmitter.fire();
    }
    async getRegions({ reload } = {}) {
        if (!reload) {
            await this.reloadPromise;
        }
        if (this.cache.hasRegions()) {
            return this.cache.getRegions();
        }
        const workspaces = await this.getWorkspaces();
        const workspaceId = workspaces[0]?.id;
        if (!workspaceId)
            return [];
        const api = this.getAPI(workspaceId);
        const response = await api.client.GET('/v1/regions/postgres');
        this.checkResponseOrThrow(workspaceId, response);
        const regions = response.data.data;
        this.cache.setRegions(regions);
        return regions;
    }
    ensureValidRegion(value) {
        const regions = this.cache.getRegions();
        if (!regions.some((r) => r.id === value)) {
            throw new Error(`Invalid region: ${value}. Available regions: ${regions.map((r) => r.id).join(', ')}.`);
        }
    }
    async getWorkspaces({ reload } = {}) {
        if (!reload) {
            await this.reloadPromise;
        }
        if (this.cache.hasWorkspaces()) {
            return this.cache.getWorkspaces();
        }
        const credentials = await this.credentialsStore.getCredentials();
        const results = await Promise.allSettled(credentials.map(async (cred) => {
            const api = this.getAPI(cred.workspaceId);
            const response = await api.client.GET('/v1/workspaces');
            this.checkResponseOrThrow(cred.workspaceId, response);
            const [workspace] = response.data.data;
            if (!workspace) {
                throw new Error(`Workspaces endpoint returned no workspace info.`);
            }
            return {
                id: (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(workspace.id),
                name: workspace.name,
                type: 'workspace',
            };
        }));
        const workspaces = results
            .flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
            .sort((a, b) => a.name.localeCompare(b.name));
        this.cache.setWorkspaces(workspaces);
        return workspaces;
    }
    async addWorkspace({ workspaceId }) {
        const api = this.getAPI(workspaceId);
        const response = await api.client.GET('/v1/workspaces');
        this.checkResponseOrThrow(workspaceId, response);
        const [workspace] = response.data.data;
        this.cache.setWorkspaces([
            ...this.cache.getWorkspaces(),
            { id: workspaceId, name: workspace?.name ?? workspaceId, type: 'workspace' },
        ]);
        this.refreshEventEmitter.fire();
    }
    async removeWorkspace({ workspaceId }) {
        this.managementAPIs.delete(workspaceId);
        await this.connectionStringStorage.removeConnectionString({ workspaceId });
        await this.credentialsStore.deleteCredentials(workspaceId);
        await this.credentialsStore.deleteCredentials(`wksp_${workspaceId}`);
        this.cache.removeWorkspace(workspaceId);
        this.refreshEventEmitter.fire();
    }
    async getProjects({ workspaceId, reload }) {
        if (!reload) {
            await this.reloadPromise;
        }
        if (this.cache.hasProjects(workspaceId)) {
            return this.cache.getProjects(workspaceId);
        }
        const api = this.getAPI(workspaceId);
        const projects = [];
        let pagination = undefined;
        do {
            const response = await api.client.GET('/v1/projects', {
                params: {
                    query: { cursor: pagination?.nextCursor || null, limit: 100 },
                },
            });
            this.checkResponseOrThrow(workspaceId, response);
            const data = response.data;
            pagination = data.pagination;
            projects.push(...data.data.map((project) => ({
                id: (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(project.id),
                name: project.name,
                type: 'project',
                workspaceId,
            })));
        } while (pagination?.hasMore);
        this.cache.setProjects(workspaceId, projects);
        return projects;
    }
    async createProject({ workspaceId, name, region, options = {}, }) {
        this.ensureValidRegion(region);
        const api = this.getAPI(workspaceId);
        const response = await api.client.POST('/v1/projects', {
            body: { name, region },
        });
        this.checkResponseOrThrow(workspaceId, response);
        const { database, ...project } = response.data.data;
        const strippedProjectId = (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(project.id);
        const simplifiedProject = {
            id: strippedProjectId,
            name: project.name,
            type: project.type,
            workspaceId,
        };
        if (!database) {
            return { database: null, project: simplifiedProject };
        }
        const { connectionString } = database;
        const strippedDatabaseId = (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(database.id);
        if (connectionString) {
            await this.connectionStringStorage.storeConnectionString({
                connectionString,
                databaseId: strippedDatabaseId,
                projectId: strippedProjectId,
                workspaceId,
            });
        }
        const simplifiedDatabase = {
            connectionString,
            id: strippedDatabaseId,
            name: database.name,
            projectId: strippedProjectId,
            region: database.region.name,
            type: 'remoteDatabase',
            workspaceId,
        };
        if (!options.skipRefresh) {
            this.cache.addProject(simplifiedProject);
            this.cache.addDatabase(simplifiedDatabase);
            this.refreshEventEmitter.fire();
        }
        return { database: simplifiedDatabase, project: simplifiedProject };
    }
    async deleteProject({ workspaceId, id }) {
        const api = this.getAPI(workspaceId);
        const response = await api.client.DELETE('/v1/projects/{id}', {
            params: { path: { id } },
        });
        this.checkResponseOrThrow(workspaceId, response);
        await this.connectionStringStorage.removeConnectionString({ projectId: id, workspaceId });
        this.cache.removeProject(workspaceId, id);
        this.refreshEventEmitter.fire();
    }
    async getRemoteDatabases({ workspaceId, projectId, reload, }) {
        if (!reload) {
            await this.reloadPromise;
        }
        if (this.cache.hasDatabases(workspaceId, projectId)) {
            return this.cache.getDatabases(workspaceId, projectId);
        }
        const api = this.getAPI(workspaceId);
        const databases = [];
        let pagination = undefined;
        do {
            const response = await api.client.GET('/v1/projects/{projectId}/databases', {
                params: {
                    path: { projectId },
                    query: { cursor: pagination?.nextCursor || null, limit: 100 },
                },
            });
            this.checkResponseOrThrow(workspaceId, response);
            const data = response.data;
            pagination = data.pagination;
            databases.push(...data.data.map((database) => ({
                id: (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(database.id),
                name: database.name,
                projectId,
                region: database.region?.name ?? null,
                type: 'remoteDatabase',
                workspaceId,
            })));
        } while (pagination?.hasMore);
        this.cache.setDatabases(workspaceId, projectId, databases);
        return databases;
    }
    async getStoredRemoteDatabaseConnectionString({ workspaceId, projectId, databaseId, }) {
        return this.connectionStringStorage.getConnectionString({ workspaceId, projectId, databaseId });
    }
    async createRemoteDatabaseConnectionString({ workspaceId, projectId, databaseId, }) {
        const api = this.getAPI(workspaceId);
        const response = await api.client.POST('/v1/databases/{databaseId}/connections', {
            params: {
                path: { databaseId },
            },
            body: {
                name: "Created by Prisma's VSCode Extension",
            },
        });
        this.checkResponseOrThrow(workspaceId, response);
        const { connectionString } = response.data.data;
        await this.connectionStringStorage.storeConnectionString({ connectionString, databaseId, projectId, workspaceId });
        return connectionString;
    }
    async createRemoteDatabase({ workspaceId, projectId, name, region, options = {}, }) {
        this.ensureValidRegion(region);
        const api = this.getAPI(workspaceId);
        const response = await api.client.POST('/v1/projects/{projectId}/databases', {
            params: { path: { projectId } },
            body: { name, region },
        });
        this.checkResponseOrThrow(workspaceId, response);
        const { data: database } = response.data;
        const { connectionString, id } = database;
        const strippedDatabaseId = (0, WorkspaceTokenStorage_1.stripResourceIdentifierPrefix)(id);
        if (connectionString) {
            await this.connectionStringStorage.storeConnectionString({
                connectionString,
                databaseId: strippedDatabaseId,
                projectId,
                workspaceId,
            });
        }
        const simplifiedDatabase = {
            connectionString,
            id: strippedDatabaseId,
            name: database.name,
            region: database.region.name,
            projectId,
            type: 'remoteDatabase',
            workspaceId,
        };
        if (!options.skipRefresh) {
            this.cache.addDatabase(simplifiedDatabase);
            this.refreshEventEmitter.fire();
        }
        return simplifiedDatabase;
    }
    async deleteRemoteDatabase({ workspaceId, projectId, id, }) {
        const api = this.getAPI(workspaceId);
        const response = await api.client.DELETE('/v1/databases/{databaseId}', {
            params: { path: { databaseId: id } },
        });
        this.checkResponseOrThrow(workspaceId, response);
        await this.connectionStringStorage.removeConnectionString({ databaseId: id, projectId, workspaceId });
        this.cache.removeDatabase(workspaceId, projectId, id);
        this.refreshEventEmitter.fire();
    }
}
exports.PrismaPostgresRepository = PrismaPostgresRepository;
