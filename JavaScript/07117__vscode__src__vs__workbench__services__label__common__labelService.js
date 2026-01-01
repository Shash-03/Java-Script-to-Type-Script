"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.LabelService = void 0;
const nls_js_1 = require("../../../../nls.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const path_js_1 = require("../../../../base/common/path.js");
const event_js_1 = require("../../../../base/common/event.js");
const contributions_js_1 = require("../../../common/contributions.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const workspace_js_1 = require("../../../../platform/workspace/common/workspace.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const labels_js_1 = require("../../../../base/common/labels.js");
const label_js_1 = require("../../../../platform/label/common/label.js");
const extensionsRegistry_js_1 = require("../../extensions/common/extensionsRegistry.js");
const glob_js_1 = require("../../../../base/common/glob.js");
const lifecycle_js_2 = require("../../lifecycle/common/lifecycle.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const extensions_js_2 = require("../../extensions/common/extensions.js");
const platform_js_2 = require("../../../../base/common/platform.js");
const network_js_1 = require("../../../../base/common/network.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const memento_js_1 = require("../../../common/memento.js");
const resourceLabelFormattersExtPoint = extensionsRegistry_js_1.ExtensionsRegistry.registerExtensionPoint({
    extensionPoint: 'resourceLabelFormatters',
    jsonSchema: {
        description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters', 'Contributes resource label formatting rules.'),
        type: 'array',
        items: {
            type: 'object',
            required: ['scheme', 'formatting'],
            properties: {
                scheme: {
                    type: 'string',
                    description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.scheme', 'URI scheme on which to match the formatter on. For example "file". Simple glob patterns are supported.'),
                },
                authority: {
                    type: 'string',
                    description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.authority', 'URI authority on which to match the formatter on. Simple glob patterns are supported.'),
                },
                formatting: {
                    description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.formatting', "Rules for formatting uri resource labels."),
                    type: 'object',
                    properties: {
                        label: {
                            type: 'string',
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.label', "Label rules to display. For example: myLabel:/${path}. ${path}, ${scheme}, ${authority} and ${authoritySuffix} are supported as variables.")
                        },
                        separator: {
                            type: 'string',
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.separator', "Separator to be used in the uri label display. '/' or '\' as an example.")
                        },
                        stripPathStartingSeparator: {
                            type: 'boolean',
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.stripPathStartingSeparator', "Controls whether `${path}` substitutions should have starting separator characters stripped.")
                        },
                        tildify: {
                            type: 'boolean',
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.tildify', "Controls if the start of the uri label should be tildified when possible.")
                        },
                        workspaceSuffix: {
                            type: 'string',
                            description: (0, nls_js_1.localize)('vscode.extension.contributes.resourceLabelFormatters.formatting.workspaceSuffix', "Suffix appended to the workspace label.")
                        }
                    }
                }
            }
        }
    }
});
const posixPathSeparatorRegexp = /\//g; // on Unix, backslash is a valid filename character
const winPathSeparatorRegexp = /[\\\/]/g; // on Windows, neither slash nor backslash are valid filename characters
const labelMatchingRegexp = /\$\{(scheme|authoritySuffix|authority|path|(query)\.(.+?))\}/g;
function hasDriveLetterIgnorePlatform(path) {
    return !!(path && path[2] === ':');
}
class ResourceLabelFormattersHandler {
    constructor(labelService) {
        this.formattersDisposables = new Map();
        resourceLabelFormattersExtPoint.setHandler((extensions, delta) => {
            for (const added of delta.added) {
                for (const untrustedFormatter of added.value) {
                    // We cannot trust that the formatter as it comes from an extension
                    // adheres to our interface, so for the required properties we fill
                    // in some defaults if missing.
                    const formatter = { ...untrustedFormatter };
                    if (typeof formatter.formatting.label !== 'string') {
                        formatter.formatting.label = '${authority}${path}';
                    }
                    if (typeof formatter.formatting.separator !== `string`) {
                        formatter.formatting.separator = path_js_1.sep;
                    }
                    if (!(0, extensions_js_2.isProposedApiEnabled)(added.description, 'contribLabelFormatterWorkspaceTooltip') && formatter.formatting.workspaceTooltip) {
                        formatter.formatting.workspaceTooltip = undefined; // workspaceTooltip is only proposed
                    }
                    this.formattersDisposables.set(formatter, labelService.registerFormatter(formatter));
                }
            }
            for (const removed of delta.removed) {
                for (const formatter of removed.value) {
                    (0, lifecycle_js_1.dispose)(this.formattersDisposables.get(formatter));
                }
            }
        });
    }
}
platform_js_1.Registry.as(contributions_js_1.Extensions.Workbench).registerWorkbenchContribution(ResourceLabelFormattersHandler, lifecycle_js_2.LifecyclePhase.Restored);
const FORMATTER_CACHE_SIZE = 50;
class LabelService extends lifecycle_js_1.Disposable {
    constructor(environmentService, contextService, pathService, remoteAgentService, storageService, lifecycleService) {
        super();
        this.environmentService = environmentService;
        this.contextService = contextService;
        this.pathService = pathService;
        this.remoteAgentService = remoteAgentService;
        this._onDidChangeFormatters = this._register(new event_js_1.Emitter({ leakWarningThreshold: 400 }));
        this.onDidChangeFormatters = this._onDidChangeFormatters.event;
        // Find some meaningful defaults until the remote environment
        // is resolved, by taking the current OS we are running in
        // and by taking the local `userHome` if we run on a local
        // file scheme.
        this.os = platform_js_2.OS;
        this.userHome = pathService.defaultUriScheme === network_js_1.Schemas.file ? this.pathService.userHome({ preferLocal: true }) : undefined;
        const memento = this.storedFormattersMemento = new memento_js_1.Memento('cachedResourceLabelFormatters2', storageService);
        this.storedFormatters = memento.getMemento(storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        this.formatters = this.storedFormatters?.formatters?.slice() || [];
        // Remote environment is potentially long running
        this.resolveRemoteEnvironment();
    }
    async resolveRemoteEnvironment() {
        // OS
        const env = await this.remoteAgentService.getEnvironment();
        this.os = env?.os ?? platform_js_2.OS;
        // User home
        this.userHome = await this.pathService.userHome();
    }
    findFormatting(resource) {
        let bestResult;
        for (const formatter of this.formatters) {
            if (formatter.scheme === resource.scheme) {
                if (!formatter.authority && (!bestResult || formatter.priority)) {
                    bestResult = formatter;
                    continue;
                }
                if (!formatter.authority) {
                    continue;
                }
                if ((0, glob_js_1.match)(formatter.authority, resource.authority, { ignoreCase: true }) &&
                    (!bestResult?.authority ||
                        formatter.authority.length > bestResult.authority.length ||
                        ((formatter.authority.length === bestResult.authority.length) && formatter.priority))) {
                    bestResult = formatter;
                }
            }
        }
        return bestResult ? bestResult.formatting : undefined;
    }
    getUriLabel(resource, options = {}) {
        let formatting = this.findFormatting(resource);
        if (formatting && options.separator) {
            // mixin separator if defined from the outside
            formatting = { ...formatting, separator: options.separator };
        }
        let label = this.doGetUriLabel(resource, formatting, options);
        // Without formatting we still need to support the separator
        // as provided in options (https://github.com/microsoft/vscode/issues/130019)
        if (!formatting && options.separator) {
            label = this.adjustPathSeparators(label, options.separator);
        }
        if (options.appendWorkspaceSuffix && formatting?.workspaceSuffix) {
            label = this.appendWorkspaceSuffix(label, resource);
        }
        return label;
    }
    doGetUriLabel(resource, formatting, options = {}) {
        if (!formatting) {
            return (0, labels_js_1.getPathLabel)(resource, {
                os: this.os,
                tildify: this.userHome ? { userHome: this.userHome } : undefined,
                relative: options.relative ? {
                    noPrefix: options.noPrefix,
                    getWorkspace: () => this.contextService.getWorkspace(),
                    getWorkspaceFolder: resource => this.contextService.getWorkspaceFolder(resource)
                } : undefined
            });
        }
        // Relative label
        if (options.relative && this.contextService) {
            let folder = this.contextService.getWorkspaceFolder(resource);
            if (!folder) {
                // It is possible that the resource we want to resolve the
                // workspace folder for is not using the same scheme as
                // the folders in the workspace, so we help by trying again
                // to resolve a workspace folder by trying again with a
                // scheme that is workspace contained.
                const workspace = this.contextService.getWorkspace();
                const firstFolder = workspace.folders.at(0);
                if (firstFolder && resource.scheme !== firstFolder.uri.scheme && resource.path.startsWith(path_js_1.posix.sep)) {
                    folder = this.contextService.getWorkspaceFolder(firstFolder.uri.with({ path: resource.path }));
                }
            }
            if (folder) {
                const folderLabel = this.formatUri(folder.uri, formatting, options.noPrefix);
                let relativeLabel = this.formatUri(resource, formatting, options.noPrefix);
                let overlap = 0;
                while (relativeLabel[overlap] && relativeLabel[overlap] === folderLabel[overlap]) {
                    overlap++;
                }
                if (!relativeLabel[overlap] || relativeLabel[overlap] === formatting.separator) {
                    relativeLabel = relativeLabel.substring(1 + overlap);
                }
                else if (overlap === folderLabel.length && folder.uri.path === path_js_1.posix.sep) {
                    relativeLabel = relativeLabel.substring(overlap);
                }
                // always show root basename if there are multiple folders
                const hasMultipleRoots = this.contextService.getWorkspace().folders.length > 1;
                if (hasMultipleRoots && !options.noPrefix) {
                    const rootName = folder?.name ?? (0, resources_js_1.basenameOrAuthority)(folder.uri);
                    relativeLabel = relativeLabel ? `${rootName} • ${relativeLabel}` : rootName;
                }
                return relativeLabel;
            }
        }
        // Absolute label
        return this.formatUri(resource, formatting, options.noPrefix);
    }
    getUriBasenameLabel(resource) {
        const formatting = this.findFormatting(resource);
        const label = this.doGetUriLabel(resource, formatting);
        let pathLib;
        if (formatting?.separator === path_js_1.win32.sep) {
            pathLib = path_js_1.win32;
        }
        else if (formatting?.separator === path_js_1.posix.sep) {
            pathLib = path_js_1.posix;
        }
        else {
            pathLib = (this.os === platform_js_2.OperatingSystem.Windows) ? path_js_1.win32 : path_js_1.posix;
        }
        return pathLib.basename(label);
    }
    getWorkspaceLabel(workspace, options) {
        if ((0, workspace_js_1.isWorkspace)(workspace)) {
            const identifier = (0, workspace_js_1.toWorkspaceIdentifier)(workspace);
            if ((0, workspace_js_1.isSingleFolderWorkspaceIdentifier)(identifier) || (0, workspace_js_1.isWorkspaceIdentifier)(identifier)) {
                return this.getWorkspaceLabel(identifier, options);
            }
            return '';
        }
        // Workspace: Single Folder (as URI)
        if (uri_js_1.URI.isUri(workspace)) {
            return this.doGetSingleFolderWorkspaceLabel(workspace, options);
        }
        // Workspace: Single Folder (as workspace identifier)
        if ((0, workspace_js_1.isSingleFolderWorkspaceIdentifier)(workspace)) {
            return this.doGetSingleFolderWorkspaceLabel(workspace.uri, options);
        }
        // Workspace: Multi Root
        if ((0, workspace_js_1.isWorkspaceIdentifier)(workspace)) {
            return this.doGetWorkspaceLabel(workspace.configPath, options);
        }
        return '';
    }
    doGetWorkspaceLabel(workspaceUri, options) {
        // Workspace: Untitled
        if ((0, workspace_js_1.isUntitledWorkspace)(workspaceUri, this.environmentService)) {
            return (0, nls_js_1.localize)('untitledWorkspace', "Untitled (Workspace)");
        }
        // Workspace: Temporary
        if ((0, workspace_js_1.isTemporaryWorkspace)(workspaceUri)) {
            return (0, nls_js_1.localize)('temporaryWorkspace', "Workspace");
        }
        // Workspace: Saved
        let filename = (0, resources_js_1.basename)(workspaceUri);
        if (filename.endsWith(workspace_js_1.WORKSPACE_EXTENSION)) {
            filename = filename.substr(0, filename.length - workspace_js_1.WORKSPACE_EXTENSION.length - 1);
        }
        let label;
        switch (options?.verbose) {
            case label_js_1.Verbosity.SHORT:
                label = filename; // skip suffix for short label
                break;
            case label_js_1.Verbosity.LONG:
                label = (0, nls_js_1.localize)('workspaceNameVerbose', "{0} (Workspace)", this.getUriLabel((0, resources_js_1.joinPath)((0, resources_js_1.dirname)(workspaceUri), filename)));
                break;
            case label_js_1.Verbosity.MEDIUM:
            default:
                label = (0, nls_js_1.localize)('workspaceName', "{0} (Workspace)", filename);
                break;
        }
        if (options?.verbose === label_js_1.Verbosity.SHORT) {
            return label; // skip suffix for short label
        }
        return this.appendWorkspaceSuffix(label, workspaceUri);
    }
    doGetSingleFolderWorkspaceLabel(folderUri, options) {
        let label;
        switch (options?.verbose) {
            case label_js_1.Verbosity.LONG:
                label = this.getUriLabel(folderUri);
                break;
            case label_js_1.Verbosity.SHORT:
            case label_js_1.Verbosity.MEDIUM:
            default:
                label = (0, resources_js_1.basename)(folderUri) || path_js_1.posix.sep;
                break;
        }
        if (options?.verbose === label_js_1.Verbosity.SHORT) {
            return label; // skip suffix for short label
        }
        return this.appendWorkspaceSuffix(label, folderUri);
    }
    getSeparator(scheme, authority) {
        const formatter = this.findFormatting(uri_js_1.URI.from({ scheme, authority }));
        return formatter?.separator || path_js_1.posix.sep;
    }
    getHostLabel(scheme, authority) {
        const formatter = this.findFormatting(uri_js_1.URI.from({ scheme, authority }));
        return formatter?.workspaceSuffix || authority || '';
    }
    getHostTooltip(scheme, authority) {
        const formatter = this.findFormatting(uri_js_1.URI.from({ scheme, authority }));
        return formatter?.workspaceTooltip;
    }
    registerCachedFormatter(formatter) {
        var _a;
        const list = (_a = this.storedFormatters).formatters ?? (_a.formatters = []);
        let replace = list.findIndex(f => f.scheme === formatter.scheme && f.authority === formatter.authority);
        if (replace === -1 && list.length >= FORMATTER_CACHE_SIZE) {
            replace = FORMATTER_CACHE_SIZE - 1; // at max capacity, replace the last element
        }
        if (replace === -1) {
            list.unshift(formatter);
        }
        else {
            for (let i = replace; i > 0; i--) {
                list[i] = list[i - 1];
            }
            list[0] = formatter;
        }
        this.storedFormattersMemento.saveMemento();
        return this.registerFormatter(formatter);
    }
    registerFormatter(formatter) {
        this.formatters.push(formatter);
        this._onDidChangeFormatters.fire({ scheme: formatter.scheme });
        return {
            dispose: () => {
                this.formatters = this.formatters.filter(f => f !== formatter);
                this._onDidChangeFormatters.fire({ scheme: formatter.scheme });
            }
        };
    }
    formatUri(resource, formatting, forceNoTildify) {
        let label = formatting.label.replace(labelMatchingRegexp, (match, token, qsToken, qsValue) => {
            switch (token) {
                case 'scheme': return resource.scheme;
                case 'authority': return resource.authority;
                case 'authoritySuffix': {
                    const i = resource.authority.indexOf('+');
                    return i === -1 ? resource.authority : resource.authority.slice(i + 1);
                }
                case 'path':
                    return formatting.stripPathStartingSeparator
                        ? resource.path.slice(resource.path[0] === formatting.separator ? 1 : 0)
                        : resource.path;
                default: {
                    if (qsToken === 'query') {
                        const { query } = resource;
                        if (query && query[0] === '{' && query[query.length - 1] === '}') {
                            try {
                                return JSON.parse(query)[qsValue] || '';
                            }
                            catch { }
                        }
                    }
                    return '';
                }
            }
        });
        // convert \c:\something => C:\something
        if (formatting.normalizeDriveLetter && hasDriveLetterIgnorePlatform(label)) {
            label = label.charAt(1).toUpperCase() + label.substr(2);
        }
        if (formatting.tildify && !forceNoTildify) {
            if (this.userHome) {
                label = (0, labels_js_1.tildify)(label, this.userHome.fsPath, this.os);
            }
        }
        if (formatting.authorityPrefix && resource.authority) {
            label = formatting.authorityPrefix + label;
        }
        return this.adjustPathSeparators(label, formatting.separator);
    }
    adjustPathSeparators(label, separator) {
        return label.replace(this.os === platform_js_2.OperatingSystem.Windows ? winPathSeparatorRegexp : posixPathSeparatorRegexp, separator);
    }
    appendWorkspaceSuffix(label, uri) {
        const formatting = this.findFormatting(uri);
        const suffix = formatting && (typeof formatting.workspaceSuffix === 'string') ? formatting.workspaceSuffix : undefined;
        return suffix ? `${label} [${suffix}]` : label;
    }
}
exports.LabelService = LabelService;
(0, extensions_js_1.registerSingleton)(label_js_1.ILabelService, LabelService, extensions_js_1.InstantiationType.Delayed);
