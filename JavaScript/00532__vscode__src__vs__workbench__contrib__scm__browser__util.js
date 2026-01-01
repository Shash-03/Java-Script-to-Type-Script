"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusBarAction = void 0;
exports.isSCMViewService = isSCMViewService;
exports.isSCMRepository = isSCMRepository;
exports.isSCMInput = isSCMInput;
exports.isSCMActionButton = isSCMActionButton;
exports.isSCMResourceGroup = isSCMResourceGroup;
exports.isSCMResource = isSCMResource;
exports.isSCMResourceNode = isSCMResourceNode;
exports.isSCMHistoryItemViewModelTreeElement = isSCMHistoryItemViewModelTreeElement;
exports.isSCMHistoryItemLoadMoreTreeElement = isSCMHistoryItemLoadMoreTreeElement;
exports.isSCMHistoryItemChangeViewModelTreeElement = isSCMHistoryItemChangeViewModelTreeElement;
exports.isSCMHistoryItemChangeNode = isSCMHistoryItemChangeNode;
exports.isSCMArtifactGroupTreeElement = isSCMArtifactGroupTreeElement;
exports.isSCMArtifactNode = isSCMArtifactNode;
exports.isSCMArtifactTreeElement = isSCMArtifactTreeElement;
exports.connectPrimaryMenu = connectPrimaryMenu;
exports.collectContextMenuActions = collectContextMenuActions;
exports.getActionViewItemProvider = getActionViewItemProvider;
exports.getProviderKey = getProviderKey;
exports.getRepositoryResourceCount = getRepositoryResourceCount;
exports.getHistoryItemEditorTitle = getHistoryItemEditorTitle;
exports.getSCMRepositoryIcon = getSCMRepositoryIcon;
exports.getStatusBarCommandGenericName = getStatusBarCommandGenericName;
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const actions_js_2 = require("../../../../base/common/actions.js");
const menuEntryActionViewItem_js_1 = require("../../../../platform/actions/browser/menuEntryActionViewItem.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const actionViewItems_js_1 = require("../../../../base/browser/ui/actionbar/actionViewItems.js");
const iconLabels_js_1 = require("../../../../base/browser/ui/iconLabel/iconLabels.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const resourceTree_js_1 = require("../../../../base/common/resourceTree.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
function isSCMViewService(element) {
    return Array.isArray(element.repositories) && Array.isArray(element.visibleRepositories);
}
function isSCMRepository(element) {
    return !!element.provider && !!element.input;
}
function isSCMInput(element) {
    return !!element.validateInput && typeof element.value === 'string';
}
function isSCMActionButton(element) {
    return element.type === 'actionButton';
}
function isSCMResourceGroup(element) {
    return !!element.provider && !!element.resources;
}
function isSCMResource(element) {
    return !!element.sourceUri && isSCMResourceGroup(element.resourceGroup);
}
function isSCMResourceNode(element) {
    return resourceTree_js_1.ResourceTree.isResourceNode(element) && isSCMResourceGroup(element.context);
}
function isSCMHistoryItemViewModelTreeElement(element) {
    return element.type === 'historyItemViewModel';
}
function isSCMHistoryItemLoadMoreTreeElement(element) {
    return element.type === 'historyItemLoadMore';
}
function isSCMHistoryItemChangeViewModelTreeElement(element) {
    return element.type === 'historyItemChangeViewModel';
}
function isSCMHistoryItemChangeNode(element) {
    return resourceTree_js_1.ResourceTree.isResourceNode(element) && isSCMHistoryItemViewModelTreeElement(element.context);
}
function isSCMArtifactGroupTreeElement(element) {
    return element.type === 'artifactGroup';
}
function isSCMArtifactNode(element) {
    return resourceTree_js_1.ResourceTree.isResourceNode(element) && isSCMArtifactGroupTreeElement(element.context);
}
function isSCMArtifactTreeElement(element) {
    return element.type === 'artifact';
}
const compareActions = (a, b) => {
    if (a instanceof actions_js_1.MenuItemAction && b instanceof actions_js_1.MenuItemAction) {
        return a.id === b.id && a.enabled === b.enabled && a.hideActions?.isHidden === b.hideActions?.isHidden;
    }
    return a.id === b.id && a.enabled === b.enabled;
};
function connectPrimaryMenu(menu, callback, primaryGroup, arg) {
    let cachedPrimary = [];
    let cachedSecondary = [];
    const updateActions = () => {
        const { primary, secondary } = (0, menuEntryActionViewItem_js_1.getActionBarActions)(menu.getActions({ arg, shouldForwardArgs: true }), primaryGroup);
        if ((0, arrays_js_1.equals)(cachedPrimary, primary, compareActions) && (0, arrays_js_1.equals)(cachedSecondary, secondary, compareActions)) {
            return;
        }
        cachedPrimary = primary;
        cachedSecondary = secondary;
        callback(primary, secondary);
    };
    updateActions();
    return menu.onDidChange(updateActions);
}
function collectContextMenuActions(menu, arg) {
    return (0, menuEntryActionViewItem_js_1.getContextMenuActions)(menu.getActions({ arg, shouldForwardArgs: true }), 'inline').secondary;
}
class StatusBarAction extends actions_js_2.Action {
    constructor(command, commandService) {
        super(`statusbaraction{${command.id}}`, getStatusBarCommandGenericName(command), '', true);
        this.command = command;
        this.commandService = commandService;
        this.commandTitle = command.title;
        this.tooltip = command.tooltip || '';
    }
    run() {
        return this.commandService.executeCommand(this.command.id, ...(this.command.arguments || []));
    }
}
exports.StatusBarAction = StatusBarAction;
class StatusBarActionViewItem extends actionViewItems_js_1.ActionViewItem {
    constructor(action, options) {
        super(null, action, { ...options, icon: false, label: true });
        this._commandTitle = action.commandTitle;
    }
    render(container) {
        container.classList.add('scm-status-bar-action');
        super.render(container);
    }
    updateLabel() {
        if (this.options.label && this.label) {
            // Convert text nodes to span elements to enable
            // text overflow on the left hand side of the label
            const elements = (0, iconLabels_js_1.renderLabelWithIcons)(this._commandTitle ?? this.action.label)
                .map(element => {
                if (typeof element === 'string') {
                    const span = document.createElement('span');
                    span.textContent = element;
                    return span;
                }
                return element;
            });
            (0, dom_js_1.reset)(this.label, ...elements);
        }
    }
}
function getActionViewItemProvider(instaService) {
    return (action, options) => {
        if (action instanceof StatusBarAction) {
            return new StatusBarActionViewItem(action, options);
        }
        return (0, menuEntryActionViewItem_js_1.createActionViewItem)(instaService, action, options);
    };
}
function getProviderKey(provider) {
    return `${provider.providerId}:${provider.label}${provider.rootUri ? `:${provider.rootUri.toString()}` : ''}`;
}
function getRepositoryResourceCount(provider) {
    return provider.groups.reduce((r, g) => r + g.resources.length, 0);
}
function getHistoryItemEditorTitle(historyItem) {
    return `${historyItem.displayId ?? historyItem.id} - ${historyItem.subject}`;
}
function getSCMRepositoryIcon(activeRepository, repository) {
    if (!themables_js_1.ThemeIcon.isThemeIcon(repository.provider.iconPath)) {
        return codicons_js_1.Codicon.repo;
    }
    if (activeRepository?.pinned === true &&
        activeRepository?.repository.id === repository.id &&
        repository.provider.iconPath.id === codicons_js_1.Codicon.repo.id) {
        return codicons_js_1.Codicon.repoPinned;
    }
    return repository.provider.iconPath;
}
function getStatusBarCommandGenericName(command) {
    let genericName = undefined;
    // Get a generic name for the status bar action, derive this from the first
    // command argument which is in the form of "<extension>.<command>/<number>"
    if (typeof command.arguments?.[0] === 'string') {
        const lastIndex = command.arguments[0].lastIndexOf('/');
        genericName = lastIndex !== -1
            ? command.arguments[0].substring(0, lastIndex)
            : command.arguments[0];
        genericName = genericName
            .replace(/^(?:git\.|remoteHub\.)/, '')
            .trim();
        if (genericName.length === 0) {
            return undefined;
        }
        // Capitalize first letter
        genericName = genericName[0].toLocaleUpperCase() + genericName.slice(1);
    }
    return genericName;
}
