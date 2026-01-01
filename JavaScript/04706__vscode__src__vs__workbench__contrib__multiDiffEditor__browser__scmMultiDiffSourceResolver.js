"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenScmGroupAction = exports.ScmMultiDiffSourceResolverContribution = exports.ScmHistoryItemResolver = exports.ScmMultiDiffSourceResolver = void 0;
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const path_js_1 = require("../../../../base/common/path.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const activity_js_1 = require("../../../services/activity/common/activity.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const multiDiffSourceResolverService_js_1 = require("./multiDiffSourceResolverService.js");
class ScmMultiDiffSourceResolver {
    static getMultiDiffSourceUri(repositoryUri, groupId) {
        return uri_js_1.URI.from({
            scheme: ScmMultiDiffSourceResolver._scheme,
            query: JSON.stringify({ repositoryUri, groupId }),
        });
    }
    static parseUri(uri) {
        if (uri.scheme !== ScmMultiDiffSourceResolver._scheme) {
            return undefined;
        }
        let query;
        try {
            query = JSON.parse(uri.query);
        }
        catch (e) {
            return undefined;
        }
        if (typeof query !== 'object' || query === null) {
            return undefined;
        }
        const { repositoryUri, groupId } = query;
        if (typeof repositoryUri !== 'string' || typeof groupId !== 'string') {
            return undefined;
        }
        return { repositoryUri: uri_js_1.URI.parse(repositoryUri), groupId };
    }
    constructor(_scmService, _activityService) {
        this._scmService = _scmService;
        this._activityService = _activityService;
    }
    canHandleUri(uri) {
        return ScmMultiDiffSourceResolver.parseUri(uri) !== undefined;
    }
    async resolveDiffSource(uri) {
        const { repositoryUri, groupId } = ScmMultiDiffSourceResolver.parseUri(uri);
        const repository = await (0, observable_js_1.waitForState)((0, observable_js_1.observableFromEvent)(this, this._scmService.onDidAddRepository, () => [...this._scmService.repositories].find(r => r.provider.rootUri?.toString() === repositoryUri.toString())));
        const group = await (0, observable_js_1.waitForState)((0, observable_js_1.observableFromEvent)(this, repository.provider.onDidChangeResourceGroups, () => repository.provider.groups.find(g => g.id === groupId)));
        const scmActivities = (0, observable_js_1.observableFromEvent)(this._activityService.onDidChangeActivity, () => [...this._activityService.getViewContainerActivities('workbench.view.scm')]);
        const scmViewHasNoProgressBadge = scmActivities.map(activities => !activities.some(a => a.badge instanceof activity_js_1.ProgressBadge));
        await (0, observable_js_1.waitForState)(scmViewHasNoProgressBadge, v => v);
        return new ScmResolvedMultiDiffSource(group, repository);
    }
}
exports.ScmMultiDiffSourceResolver = ScmMultiDiffSourceResolver;
ScmMultiDiffSourceResolver._scheme = 'scm-multi-diff-source';
class ScmHistoryItemResolver {
    static getMultiDiffSourceUri(provider, historyItemId, historyItemParentId, historyItemDisplayId) {
        return uri_js_1.URI.from({
            scheme: ScmHistoryItemResolver.scheme,
            path: provider.rootUri?.fsPath,
            query: JSON.stringify({
                repositoryId: provider.id,
                historyItemId,
                historyItemParentId,
                historyItemDisplayId
            })
        }, true);
    }
    static parseUri(uri) {
        if (uri.scheme !== ScmHistoryItemResolver.scheme) {
            return undefined;
        }
        let query;
        try {
            query = JSON.parse(uri.query);
        }
        catch (e) {
            return undefined;
        }
        if (typeof query !== 'object' || query === null) {
            return undefined;
        }
        const { repositoryId, historyItemId, historyItemParentId, historyItemDisplayId } = query;
        if (typeof repositoryId !== 'string' || typeof historyItemId !== 'string' ||
            (typeof historyItemParentId !== 'string' && historyItemParentId !== undefined) ||
            (typeof historyItemDisplayId !== 'string' && historyItemDisplayId !== undefined)) {
            return undefined;
        }
        return { repositoryId, historyItemId, historyItemParentId, historyItemDisplayId };
    }
    constructor(_scmService) {
        this._scmService = _scmService;
    }
    canHandleUri(uri) {
        return ScmHistoryItemResolver.parseUri(uri) !== undefined;
    }
    async resolveDiffSource(uri) {
        const { repositoryId, historyItemId, historyItemParentId, historyItemDisplayId } = ScmHistoryItemResolver.parseUri(uri);
        const repository = this._scmService.getRepository(repositoryId);
        const historyProvider = repository?.provider.historyProvider.get();
        const historyItemChanges = await historyProvider?.provideHistoryItemChanges(historyItemId, historyItemParentId) ?? [];
        const resources = event_js_1.ValueWithChangeEvent.const(historyItemChanges.map(change => {
            const goToFileEditorTitle = change.modifiedUri
                ? `${(0, path_js_1.basename)(change.modifiedUri.fsPath)} (${historyItemDisplayId ?? historyItemId})`
                : undefined;
            return new multiDiffSourceResolverService_js_1.MultiDiffEditorItem(change.originalUri, change.modifiedUri, change.modifiedUri, goToFileEditorTitle);
        }));
        return { resources };
    }
}
exports.ScmHistoryItemResolver = ScmHistoryItemResolver;
ScmHistoryItemResolver.scheme = 'scm-history-item';
class ScmResolvedMultiDiffSource {
    constructor(_group, _repository) {
        this._group = _group;
        this._repository = _repository;
        this._resources = (0, observable_js_1.observableFromEvent)(this._group.onDidChangeResources, () => /** @description resources */ this._group.resources.map(e => new multiDiffSourceResolverService_js_1.MultiDiffEditorItem(e.multiDiffEditorOriginalUri, e.multiDiffEditorModifiedUri, e.sourceUri)));
        this.resources = new observable_js_1.ValueWithChangeEventFromObservable(this._resources);
        this.contextKeys = {
            scmResourceGroup: this._group.id,
            scmProvider: this._repository.provider.providerId,
        };
    }
}
class ScmMultiDiffSourceResolverContribution extends lifecycle_js_1.Disposable {
    constructor(instantiationService, multiDiffSourceResolverService) {
        super();
        this._register(multiDiffSourceResolverService.registerResolver(instantiationService.createInstance(ScmHistoryItemResolver)));
        this._register(multiDiffSourceResolverService.registerResolver(instantiationService.createInstance(ScmMultiDiffSourceResolver)));
    }
}
exports.ScmMultiDiffSourceResolverContribution = ScmMultiDiffSourceResolverContribution;
ScmMultiDiffSourceResolverContribution.ID = 'workbench.contrib.scmMultiDiffSourceResolver';
class OpenScmGroupAction extends actions_js_1.Action2 {
    static async openMultiFileDiffEditor(editorService, label, repositoryRootUri, resourceGroupId, options) {
        if (!repositoryRootUri) {
            return;
        }
        const multiDiffSource = ScmMultiDiffSourceResolver.getMultiDiffSourceUri(repositoryRootUri.toString(), resourceGroupId);
        return await editorService.openEditor({ label, multiDiffSource, options });
    }
    constructor() {
        super({
            id: '_workbench.openScmMultiDiffEditor',
            title: (0, nls_js_1.localize2)('openChanges', 'Open Changes'),
            f1: false
        });
    }
    async run(accessor, options) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        await OpenScmGroupAction.openMultiFileDiffEditor(editorService, options.title, uri_js_1.URI.revive(options.repositoryUri), options.resourceGroupId);
    }
}
exports.OpenScmGroupAction = OpenScmGroupAction;
