"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCMHistoryItemChangeRangeContentProvider = exports.SCMHistoryItemContextContribution = void 0;
exports.extractSCMHistoryItemDropData = extractSCMHistoryItemDropData;
const arrays_js_1 = require("../../../../base/common/arrays.js");
const async_js_1 = require("../../../../base/common/async.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const date_js_1 = require("../../../../base/common/date.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const nls_js_1 = require("../../../../nls.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const dnd_js_1 = require("../../../../platform/dnd/browser/dnd.js");
const chat_js_1 = require("../../chat/browser/chat.js");
const chatContextPickService_js_1 = require("../../chat/browser/attachments/chatContextPickService.js");
const chatContextKeys_js_1 = require("../../chat/common/actions/chatContextKeys.js");
const scmMultiDiffSourceResolver_js_1 = require("../../multiDiffEditor/browser/scmMultiDiffSourceResolver.js");
function extractSCMHistoryItemDropData(e) {
    if (!e.dataTransfer?.types.includes(dnd_js_1.CodeDataTransfers.SCM_HISTORY_ITEM)) {
        return undefined;
    }
    const data = e.dataTransfer?.getData(dnd_js_1.CodeDataTransfers.SCM_HISTORY_ITEM);
    if (!data) {
        return undefined;
    }
    return JSON.parse(data);
}
class SCMHistoryItemContextContribution extends lifecycle_js_1.Disposable {
    constructor(contextPickService, instantiationService, textModelResolverService) {
        super();
        this._store.add(contextPickService.registerChatContextItem(instantiationService.createInstance(SCMHistoryItemContext)));
        this._store.add(textModelResolverService.registerTextModelContentProvider(scmMultiDiffSourceResolver_js_1.ScmHistoryItemResolver.scheme, instantiationService.createInstance(SCMHistoryItemContextContentProvider)));
        this._store.add(textModelResolverService.registerTextModelContentProvider(SCMHistoryItemChangeRangeContentProvider.scheme, instantiationService.createInstance(SCMHistoryItemChangeRangeContentProvider)));
    }
}
exports.SCMHistoryItemContextContribution = SCMHistoryItemContextContribution;
SCMHistoryItemContextContribution.ID = 'workbench.contrib.chat.scmHistoryItemContextContribution';
class SCMHistoryItemContext {
    static asAttachment(provider, historyItem) {
        const historyItemParentId = historyItem.parentIds.length > 0 ? historyItem.parentIds[0] : undefined;
        const multiDiffSourceUri = scmMultiDiffSourceResolver_js_1.ScmHistoryItemResolver.getMultiDiffSourceUri(provider, historyItem.id, historyItemParentId, historyItem.displayId);
        const attachmentName = `$(${codicons_js_1.Codicon.repo.id})\u00A0${provider.name}\u00A0$(${codicons_js_1.Codicon.gitCommit.id})\u00A0${historyItem.displayId ?? historyItem.id}`;
        return {
            id: historyItem.id,
            name: attachmentName,
            value: multiDiffSourceUri,
            historyItem: {
                ...historyItem,
                references: []
            },
            kind: 'scmHistoryItem'
        };
    }
    constructor(_scmViewService) {
        this._scmViewService = _scmViewService;
        this.type = 'pickerPick';
        this.label = (0, nls_js_1.localize)('chatContext.scmHistoryItems', 'Source Control...');
        this.icon = codicons_js_1.Codicon.gitCommit;
        this._delayer = new async_js_1.ThrottledDelayer(200);
    }
    isEnabled(widget) {
        const activeRepository = this._scmViewService.activeRepository.get();
        const supported = !!widget.attachmentCapabilities.supportsSourceControlAttachments;
        return activeRepository?.repository.provider.historyProvider.get() !== undefined && supported;
    }
    asPicker(_widget) {
        return {
            placeholder: (0, nls_js_1.localize)('chatContext.scmHistoryItems.placeholder', 'Select a change'),
            picks: (0, chatContextPickService_js_1.picksWithPromiseFn)((query, token) => {
                const filterText = query.trim() !== '' ? query.trim() : undefined;
                const activeRepository = this._scmViewService.activeRepository.get();
                const historyProvider = activeRepository?.repository.provider.historyProvider.get();
                if (!activeRepository || !historyProvider) {
                    return Promise.resolve([]);
                }
                const historyItemRefs = (0, arrays_js_1.coalesce)([
                    historyProvider.historyItemRef.get(),
                    historyProvider.historyItemRemoteRef.get(),
                    historyProvider.historyItemBaseRef.get(),
                ]).map(ref => ref.id);
                return this._delayer.trigger(() => {
                    return historyProvider.provideHistoryItems({ historyItemRefs, filterText, limit: 100 }, token)
                        .then(historyItems => {
                        if (!historyItems) {
                            return [];
                        }
                        return historyItems.map(historyItem => {
                            const details = [`${historyItem.displayId ?? historyItem.id}`];
                            if (historyItem.author) {
                                details.push(historyItem.author);
                            }
                            if (historyItem.statistics) {
                                details.push(`${historyItem.statistics.files} ${(0, nls_js_1.localize)('files', 'file(s)')}`);
                            }
                            if (historyItem.timestamp) {
                                details.push((0, date_js_1.fromNow)(historyItem.timestamp, true, true));
                            }
                            return {
                                iconClass: themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.gitCommit),
                                label: historyItem.subject,
                                detail: details.join(`$(${codicons_js_1.Codicon.circleSmallFilled.id})`),
                                asAttachment: () => SCMHistoryItemContext.asAttachment(activeRepository.repository.provider, historyItem)
                            };
                        });
                    });
                });
            })
        };
    }
}
class SCMHistoryItemContextContentProvider {
    constructor(_modelService, _scmService) {
        this._modelService = _modelService;
        this._scmService = _scmService;
    }
    async provideTextContent(resource) {
        const uriFields = scmMultiDiffSourceResolver_js_1.ScmHistoryItemResolver.parseUri(resource);
        if (!uriFields) {
            return null;
        }
        const textModel = this._modelService.getModel(resource);
        if (textModel) {
            return textModel;
        }
        const { repositoryId, historyItemId } = uriFields;
        const repository = this._scmService.getRepository(repositoryId);
        const historyProvider = repository?.provider.historyProvider.get();
        if (!repository || !historyProvider) {
            return null;
        }
        const historyItemContext = await historyProvider.resolveHistoryItemChatContext(historyItemId);
        if (!historyItemContext) {
            return null;
        }
        return this._modelService.createModel(historyItemContext, null, resource, false);
    }
}
class SCMHistoryItemChangeRangeContentProvider {
    constructor(_modelService, _scmService) {
        this._modelService = _modelService;
        this._scmService = _scmService;
    }
    async provideTextContent(resource) {
        const uriFields = this._parseUri(resource);
        if (!uriFields) {
            return null;
        }
        const textModel = this._modelService.getModel(resource);
        if (textModel) {
            return textModel;
        }
        const { repositoryId, start, end } = uriFields;
        const repository = this._scmService.getRepository(repositoryId);
        const historyProvider = repository?.provider.historyProvider.get();
        if (!repository || !historyProvider) {
            return null;
        }
        const historyItemChangeRangeContext = await historyProvider.resolveHistoryItemChangeRangeChatContext(end, start, resource.path);
        if (!historyItemChangeRangeContext) {
            return null;
        }
        return this._modelService.createModel(historyItemChangeRangeContext, null, resource, false);
    }
    _parseUri(uri) {
        if (uri.scheme !== SCMHistoryItemChangeRangeContentProvider.scheme) {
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
        const { repositoryId, start, end } = query;
        if (typeof repositoryId !== 'string' || typeof start !== 'string' || typeof end !== 'string') {
            return undefined;
        }
        return { repositoryId, start, end };
    }
}
exports.SCMHistoryItemChangeRangeContentProvider = SCMHistoryItemChangeRangeContentProvider;
SCMHistoryItemChangeRangeContentProvider.scheme = 'scm-history-item-change-range';
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.scm.action.graph.addHistoryItemToChat',
            title: (0, nls_js_1.localize)('chat.action.scmHistoryItemContext', 'Add to Chat'),
            f1: false,
            menu: {
                id: actions_js_1.MenuId.SCMHistoryItemContext,
                group: 'z_chat',
                order: 1,
                when: chatContextKeys_js_1.ChatContextKeys.enabled
            }
        });
    }
    async run(accessor, provider, historyItem) {
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = await chatWidgetService.revealWidget();
        if (!provider || !historyItem || !widget) {
            return;
        }
        widget.attachmentModel.addContext(SCMHistoryItemContext.asAttachment(provider, historyItem));
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.scm.action.graph.summarizeHistoryItem',
            title: (0, nls_js_1.localize)('chat.action.scmHistoryItemSummarize', 'Explain Changes'),
            f1: false,
            menu: {
                id: actions_js_1.MenuId.SCMHistoryItemContext,
                group: 'z_chat',
                order: 2,
                when: chatContextKeys_js_1.ChatContextKeys.enabled
            }
        });
    }
    async run(accessor, provider, historyItem) {
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = await chatWidgetService.revealWidget();
        if (!provider || !historyItem || !widget) {
            return;
        }
        widget.attachmentModel.addContext(SCMHistoryItemContext.asAttachment(provider, historyItem));
        await widget.acceptInput('Summarize the attached history item');
    }
});
(0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.scm.action.graph.addHistoryItemChangeToChat',
            title: (0, nls_js_1.localize)('chat.action.scmHistoryItemContext', 'Add to Chat'),
            f1: false,
            menu: {
                id: actions_js_1.MenuId.SCMHistoryItemChangeContext,
                group: 'z_chat',
                order: 1,
                when: chatContextKeys_js_1.ChatContextKeys.enabled
            }
        });
    }
    async run(accessor, historyItem, historyItemChange) {
        const chatWidgetService = accessor.get(chat_js_1.IChatWidgetService);
        const widget = await chatWidgetService.revealWidget();
        if (!historyItem || !historyItemChange.modifiedUri || !widget) {
            return;
        }
        widget.attachmentModel.addContext({
            id: historyItemChange.uri.toString(),
            name: `${(0, resources_js_1.basename)(historyItemChange.modifiedUri)}`,
            value: historyItemChange.modifiedUri,
            historyItem: historyItem,
            kind: 'scmHistoryItemChange',
        });
    }
});
