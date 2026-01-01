"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptFilesLocator = void 0;
exports.isValidGlob = isValidGlob;
const uri_js_1 = require("../../../../../../base/common/uri.js");
const path_js_1 = require("../../../../../../base/common/path.js");
const map_js_1 = require("../../../../../../base/common/map.js");
const config_js_1 = require("../config/config.js");
const resources_js_1 = require("../../../../../../base/common/resources.js");
const promptFileLocations_js_1 = require("../config/promptFileLocations.js");
const promptTypes_js_1 = require("../promptTypes.js");
const network_js_1 = require("../../../../../../base/common/network.js");
const search_js_1 = require("../../../../../services/search/common/search.js");
const errors_js_1 = require("../../../../../../base/common/errors.js");
const promptsService_js_1 = require("../service/promptsService.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
/**
 * Utility class to locate prompt files.
 */
class PromptFilesLocator {
    constructor(fileService, configService, workspaceService, environmentService, searchService, userDataService, logService, pathService) {
        this.fileService = fileService;
        this.configService = configService;
        this.workspaceService = workspaceService;
        this.environmentService = environmentService;
        this.searchService = searchService;
        this.userDataService = userDataService;
        this.logService = logService;
        this.pathService = pathService;
    }
    /**
     * List all prompt files from the filesystem.
     *
     * @returns List of prompt files found in the workspace.
     */
    async listFiles(type, storage, token) {
        if (storage === promptsService_js_1.PromptsStorage.local) {
            return await this.listFilesInLocal(type, token);
        }
        else if (storage === promptsService_js_1.PromptsStorage.user) {
            return await this.listFilesInUserData(type, token);
        }
        throw new Error(`Unsupported prompt file storage: ${storage}`);
    }
    async listFilesInUserData(type, token) {
        const files = await this.resolveFilesAtLocation(this.userDataService.currentProfile.promptsHome, token);
        return files.filter(file => (0, promptFileLocations_js_1.getPromptFileType)(file) === type);
    }
    createFilesUpdatedEvent(type) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const eventEmitter = disposables.add(new event_js_1.Emitter());
        const userDataFolder = this.userDataService.currentProfile.promptsHome;
        const key = (0, config_js_1.getPromptFileLocationsConfigKey)(type);
        let parentFolders = this.getLocalParentFolders(type);
        const externalFolderWatchers = disposables.add(new lifecycle_js_1.DisposableStore());
        const updateExternalFolderWatchers = () => {
            externalFolderWatchers.clear();
            for (const folder of parentFolders) {
                if (!this.workspaceService.getWorkspaceFolder(folder.parent)) {
                    // if the folder is not part of the workspace, we need to watch it
                    const recursive = folder.filePattern !== undefined;
                    externalFolderWatchers.add(this.fileService.watch(folder.parent, { recursive, excludes: [] }));
                }
            }
        };
        updateExternalFolderWatchers();
        disposables.add(this.configService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(key)) {
                parentFolders = this.getLocalParentFolders(type);
                updateExternalFolderWatchers();
                eventEmitter.fire();
            }
        }));
        disposables.add(this.fileService.onDidFilesChange(e => {
            if (e.affects(userDataFolder)) {
                eventEmitter.fire();
                return;
            }
            if (parentFolders.some(folder => e.affects(folder.parent))) {
                eventEmitter.fire();
                return;
            }
        }));
        disposables.add(this.fileService.watch(userDataFolder));
        return { event: eventEmitter.event, dispose: () => disposables.dispose() };
    }
    getAgentSourceFolder() {
        return this.toAbsoluteLocations([promptFileLocations_js_1.AGENTS_SOURCE_FOLDER]);
    }
    /**
     * Get all possible unambiguous prompt file source folders based on
     * the current workspace folder structure.
     *
     * This method is currently primarily used by the `> Create Prompt`
     * command that providers users with the list of destination folders
     * for a newly created prompt file. Because such a list cannot contain
     * paths that include `glob pattern` in them, we need to process config
     * values and try to create a list of clear and unambiguous locations.
     *
     * @returns List of possible unambiguous prompt file folders.
     */
    getConfigBasedSourceFolders(type) {
        const configuredLocations = config_js_1.PromptsConfig.promptSourceFolders(this.configService, type);
        const absoluteLocations = this.toAbsoluteLocations(configuredLocations);
        // locations in the settings can contain glob patterns so we need
        // to process them to get "clean" paths; the goal here is to have
        // a list of unambiguous folder paths where prompt files are stored
        const result = new map_js_1.ResourceSet();
        for (let absoluteLocation of absoluteLocations) {
            const baseName = (0, resources_js_1.basename)(absoluteLocation);
            // if a path ends with a well-known "any file" pattern, remove
            // it so we can get the dirname path of that setting value
            const filePatterns = ['*.md', `*${(0, promptFileLocations_js_1.getPromptFileExtension)(type)}`];
            for (const filePattern of filePatterns) {
                if (baseName === filePattern) {
                    absoluteLocation = (0, resources_js_1.dirname)(absoluteLocation);
                    continue;
                }
            }
            // likewise, if the pattern ends with single `*` (any file name)
            // remove it to get the dirname path of the setting value
            if (baseName === '*') {
                absoluteLocation = (0, resources_js_1.dirname)(absoluteLocation);
            }
            // if after replacing the "file name" glob pattern, the path
            // still contains a glob pattern, then ignore the path
            if (isValidGlob(absoluteLocation.path) === true) {
                continue;
            }
            result.add(absoluteLocation);
        }
        return [...result];
    }
    /**
     * Finds all existent prompt files in the configured local source folders.
     *
     * @returns List of prompt files found in the local source folders.
     */
    async listFilesInLocal(type, token) {
        // find all prompt files in the provided locations, then match
        // the found file paths against (possible) glob patterns
        const paths = new map_js_1.ResourceSet();
        for (const { parent, filePattern } of this.getLocalParentFolders(type)) {
            const files = (filePattern === undefined)
                ? await this.resolveFilesAtLocation(parent, token) // if the location does not contain a glob pattern, resolve the location directly
                : await this.searchFilesInLocation(parent, filePattern, token);
            for (const file of files) {
                if ((0, promptFileLocations_js_1.getPromptFileType)(file) === type) {
                    paths.add(file);
                }
            }
            if (token.isCancellationRequested) {
                return [];
            }
        }
        return [...paths];
    }
    getLocalParentFolders(type) {
        const configuredLocations = config_js_1.PromptsConfig.promptSourceFolders(this.configService, type);
        if (type === promptTypes_js_1.PromptsType.agent) {
            configuredLocations.push(promptFileLocations_js_1.AGENTS_SOURCE_FOLDER);
        }
        const absoluteLocations = this.toAbsoluteLocations(configuredLocations);
        return absoluteLocations.map(firstNonGlobParentAndPattern);
    }
    /**
     * Converts locations defined in `settings` to absolute filesystem path URIs.
     * This conversion is needed because locations in settings can be relative,
     * hence we need to resolve them based on the current workspace folders.
     */
    toAbsoluteLocations(configuredLocations) {
        const result = new map_js_1.ResourceSet();
        const { folders } = this.workspaceService.getWorkspace();
        for (const configuredLocation of configuredLocations) {
            try {
                if ((0, path_js_1.isAbsolute)(configuredLocation)) {
                    let uri = uri_js_1.URI.file(configuredLocation);
                    const remoteAuthority = this.environmentService.remoteAuthority;
                    if (remoteAuthority) {
                        // if the location is absolute and we are in a remote environment,
                        // we need to convert it to a file URI with the remote authority
                        uri = uri.with({ scheme: network_js_1.Schemas.vscodeRemote, authority: remoteAuthority });
                    }
                    result.add(uri);
                }
                else {
                    for (const workspaceFolder of folders) {
                        const absolutePath = (0, resources_js_1.joinPath)(workspaceFolder.uri, configuredLocation);
                        result.add(absolutePath);
                    }
                }
            }
            catch (error) {
                this.logService.error(`Failed to resolve prompt file location: ${configuredLocation}`, error);
            }
        }
        return [...result];
    }
    /**
     * Uses the file service to resolve the provided location and return either the file at the location of files in the directory.
     */
    async resolveFilesAtLocation(location, token) {
        try {
            const info = await this.fileService.resolve(location);
            if (info.isFile) {
                return [info.resource];
            }
            else if (info.isDirectory && info.children) {
                const result = [];
                for (const child of info.children) {
                    if (child.isFile) {
                        result.push(child.resource);
                    }
                }
                return result;
            }
        }
        catch (error) {
        }
        return [];
    }
    /**
     * Uses the search service to find all files at the provided location
     */
    async searchFilesInLocation(folder, filePattern, token) {
        const disregardIgnoreFiles = this.configService.getValue('explorer.excludeGitIgnore');
        const workspaceRoot = this.workspaceService.getWorkspaceFolder(folder);
        const getExcludePattern = (folder) => (0, search_js_1.getExcludes)(this.configService.getValue({ resource: folder })) || {};
        const searchOptions = {
            folderQueries: [{ folder, disregardIgnoreFiles }],
            type: search_js_1.QueryType.File,
            shouldGlobMatchFilePattern: true,
            excludePattern: workspaceRoot ? getExcludePattern(workspaceRoot.uri) : undefined,
            sortByScore: true,
            filePattern
        };
        try {
            const searchResult = await this.searchService.fileSearch(searchOptions, token);
            if (token.isCancellationRequested) {
                return [];
            }
            return searchResult.results.map(r => r.resource);
        }
        catch (e) {
            if (!(0, errors_js_1.isCancellationError)(e)) {
                throw e;
            }
        }
        return [];
    }
    async findCopilotInstructionsMDsInWorkspace(token) {
        const result = [];
        const { folders } = this.workspaceService.getWorkspace();
        for (const folder of folders) {
            const file = (0, resources_js_1.joinPath)(folder.uri, `.github/` + promptFileLocations_js_1.COPILOT_CUSTOM_INSTRUCTIONS_FILENAME);
            try {
                const stat = await this.fileService.stat(file);
                if (stat.isFile) {
                    result.push(file);
                }
            }
            catch (error) {
                this.logService.trace(`[PromptFilesLocator] Skipping copilot-instructions.md at ${file.toString()}: ${error}`);
            }
        }
        return result;
    }
    /**
     * Gets list of `AGENTS.md` files anywhere in the workspace.
     */
    async findAgentMDsInWorkspace(token) {
        const result = await Promise.all(this.workspaceService.getWorkspace().folders.map(folder => this.findAgentMDsInFolder(folder.uri, token)));
        return result.flat(1);
    }
    async findAgentMDsInFolder(folder, token) {
        const disregardIgnoreFiles = this.configService.getValue('explorer.excludeGitIgnore');
        const getExcludePattern = (folder) => (0, search_js_1.getExcludes)(this.configService.getValue({ resource: folder })) || {};
        const searchOptions = {
            folderQueries: [{ folder, disregardIgnoreFiles }],
            type: search_js_1.QueryType.File,
            shouldGlobMatchFilePattern: true,
            excludePattern: getExcludePattern(folder),
            filePattern: '**/AGENTS.md',
        };
        try {
            const searchResult = await this.searchService.fileSearch(searchOptions, token);
            if (token.isCancellationRequested) {
                return [];
            }
            return searchResult.results.map(r => r.resource);
        }
        catch (e) {
            if (!(0, errors_js_1.isCancellationError)(e)) {
                throw e;
            }
        }
        return [];
    }
    /**
     * Gets list of `AGENTS.md` files only at the root workspace folder(s).
     */
    async findAgentMDsInWorkspaceRoots(token) {
        const result = [];
        const { folders } = this.workspaceService.getWorkspace();
        const resolvedRoots = await this.fileService.resolveAll(folders.map(f => ({ resource: f.uri })));
        for (const root of resolvedRoots) {
            if (root.success && root.stat?.children) {
                const agentMd = root.stat.children.find(c => c.isFile && c.name.toLowerCase() === 'agents.md');
                if (agentMd) {
                    result.push(agentMd.resource);
                }
            }
        }
        return result;
    }
    getAgentFileURIFromModeFile(oldURI) {
        if (oldURI.path.endsWith(promptFileLocations_js_1.LEGACY_MODE_FILE_EXTENSION)) {
            let newLocation;
            const workspaceFolder = this.workspaceService.getWorkspaceFolder(oldURI);
            if (workspaceFolder) {
                newLocation = (0, resources_js_1.joinPath)(workspaceFolder.uri, promptFileLocations_js_1.AGENTS_SOURCE_FOLDER, (0, promptFileLocations_js_1.getCleanPromptName)(oldURI) + promptFileLocations_js_1.AGENT_FILE_EXTENSION);
            }
            else if ((0, resources_js_1.isEqualOrParent)(oldURI, this.userDataService.currentProfile.promptsHome)) {
                newLocation = (0, resources_js_1.joinPath)(this.userDataService.currentProfile.promptsHome, (0, promptFileLocations_js_1.getCleanPromptName)(oldURI) + promptFileLocations_js_1.AGENT_FILE_EXTENSION);
            }
            return newLocation;
        }
        return undefined;
    }
    async findAgentSkillsInFolder(uri, relativePath, token) {
        const result = [];
        try {
            const stat = await this.fileService.resolve((0, resources_js_1.joinPath)(uri, relativePath));
            if (token.isCancellationRequested) {
                return [];
            }
            if (stat.isDirectory && stat.children) {
                for (const skillDir of stat.children) {
                    if (skillDir.isDirectory) {
                        const skillFile = (0, resources_js_1.joinPath)(skillDir.resource, 'SKILL.md');
                        if (await this.fileService.exists(skillFile)) {
                            result.push(skillFile);
                        }
                    }
                }
            }
        }
        catch (error) {
            // no such folder, return empty list
            return [];
        }
        return result;
    }
    /**
     * Searches for skills in all default directories in the workspace.
     * Each skill is stored in its own subdirectory with a SKILL.md file.
     */
    async findAgentSkillsInWorkspace(token) {
        const workspace = this.workspaceService.getWorkspace();
        const allResults = [];
        for (const folder of workspace.folders) {
            for (const { path, type } of promptFileLocations_js_1.DEFAULT_AGENT_SKILLS_WORKSPACE_FOLDERS) {
                const results = await this.findAgentSkillsInFolder(folder.uri, path, token);
                allResults.push(...results.map(uri => ({ uri, type })));
            }
        }
        return allResults;
    }
    /**
     * Searches for skills in all default directories in the home folder.
     * Each skill is stored in its own subdirectory with a SKILL.md file.
     */
    async findAgentSkillsInUserHome(token) {
        const userHome = await this.pathService.userHome();
        const allResults = [];
        for (const { path, type } of promptFileLocations_js_1.DEFAULT_AGENT_SKILLS_USER_HOME_FOLDERS) {
            const results = await this.findAgentSkillsInFolder(userHome, path, token);
            allResults.push(...results.map(uri => ({ uri, type })));
        }
        return allResults;
    }
}
exports.PromptFilesLocator = PromptFilesLocator;
/**
 * Checks if the provided `pattern` could be a valid glob pattern.
 */
function isValidGlob(pattern) {
    let squareBrackets = false;
    let squareBracketsCount = 0;
    let curlyBrackets = false;
    let curlyBracketsCount = 0;
    let previousCharacter;
    for (const char of pattern) {
        // skip all escaped characters
        if (previousCharacter === '\\') {
            previousCharacter = char;
            continue;
        }
        if (char === '*') {
            return true;
        }
        if (char === '?') {
            return true;
        }
        if (char === '[') {
            squareBrackets = true;
            squareBracketsCount++;
            previousCharacter = char;
            continue;
        }
        if (char === ']') {
            squareBrackets = true;
            squareBracketsCount--;
            previousCharacter = char;
            continue;
        }
        if (char === '{') {
            curlyBrackets = true;
            curlyBracketsCount++;
            continue;
        }
        if (char === '}') {
            curlyBrackets = true;
            curlyBracketsCount--;
            previousCharacter = char;
            continue;
        }
        previousCharacter = char;
    }
    // if square brackets exist and are in pairs, this is a `valid glob`
    if (squareBrackets && (squareBracketsCount === 0)) {
        return true;
    }
    // if curly brackets exist and are in pairs, this is a `valid glob`
    if (curlyBrackets && (curlyBracketsCount === 0)) {
        return true;
    }
    return false;
}
/**
 * Finds the first parent of the provided location that does not contain a `glob pattern`.
 *
 * Asumes that the location that is provided has a valid path (is abstract)
 *
 * ## Examples
 *
 * ```typescript
 * assert.strictDeepEqual(
 *     firstNonGlobParentAndPattern(URI.file('/home/user/{folder1,folder2}/file.md')).path,
 *     { parent: URI.file('/home/user'), filePattern: '{folder1,folder2}/file.md' },
 *     'Must find correct non-glob parent dirname.',
 * );
 * ```
 */
function firstNonGlobParentAndPattern(location) {
    const segments = location.path.split('/');
    let i = 0;
    while (i < segments.length && isValidGlob(segments[i]) === false) {
        i++;
    }
    if (i === segments.length) {
        // the path does not contain a glob pattern, so we can
        // just find all prompt files in the provided location
        return { parent: location };
    }
    const parent = location.with({ path: segments.slice(0, i).join('/') });
    if (i === segments.length - 1 && segments[i] === '*' || segments[i] === ``) {
        return { parent };
    }
    // the path contains a glob pattern, so we search in last folder that does not contain a glob pattern
    return {
        parent,
        filePattern: segments.slice(i).join('/')
    };
}
