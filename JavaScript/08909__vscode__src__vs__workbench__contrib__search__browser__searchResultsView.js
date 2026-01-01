"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchAccessibilityProvider = exports.MatchRenderer = exports.FileMatchRenderer = exports.FolderMatchRenderer = exports.TextSearchResultRenderer = exports.SearchDelegate = void 0;
const DOM = __importStar(require("../../../../base/browser/dom.js"));
const countBadge_js_1 = require("../../../../base/browser/ui/countBadge/countBadge.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const paths = __importStar(require("../../../../base/common/path.js"));
const nls = __importStar(require("../../../../nls.js"));
const files_js_1 = require("../../../../platform/files/common/files.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const toolbar_js_1 = require("../../../../platform/actions/browser/toolbar.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const serviceCollection_js_1 = require("../../../../platform/instantiation/common/serviceCollection.js");
const defaultStyles_js_1 = require("../../../../platform/theme/browser/defaultStyles.js");
const constants_js_1 = require("../common/constants.js");
const hoverDelegateFactory_js_1 = require("../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const searchTreeCommon_js_1 = require("./searchTreeModel/searchTreeCommon.js");
const aiSearchModelBase_js_1 = require("./AISearch/aiSearchModelBase.js");
class SearchDelegate {
    getHeight(element) {
        return SearchDelegate.ITEM_HEIGHT;
    }
    getTemplateId(element) {
        if ((0, searchTreeCommon_js_1.isSearchTreeFolderMatch)(element)) {
            return FolderMatchRenderer.TEMPLATE_ID;
        }
        else if ((0, searchTreeCommon_js_1.isSearchTreeFileMatch)(element)) {
            return FileMatchRenderer.TEMPLATE_ID;
        }
        else if ((0, searchTreeCommon_js_1.isSearchTreeMatch)(element)) {
            return MatchRenderer.TEMPLATE_ID;
        }
        else if ((0, searchTreeCommon_js_1.isTextSearchHeading)(element)) {
            return TextSearchResultRenderer.TEMPLATE_ID;
        }
        console.error('Invalid search tree element', element);
        throw new Error('Invalid search tree element');
    }
}
exports.SearchDelegate = SearchDelegate;
SearchDelegate.ITEM_HEIGHT = 22;
class TextSearchResultRenderer extends lifecycle_js_1.Disposable {
    constructor(labels, contextService, instantiationService, contextKeyService) {
        super();
        this.labels = labels;
        this.contextService = contextService;
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this.templateId = TextSearchResultRenderer.TEMPLATE_ID;
    }
    renderTemplate(container) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const textSearchResultElement = DOM.append(container, DOM.$('.textsearchresult'));
        const label = this.labels.create(textSearchResultElement, { supportDescriptionHighlights: true, supportHighlights: true, supportIcons: true });
        disposables.add(label);
        const actionBarContainer = DOM.append(textSearchResultElement, DOM.$('.actionBarContainer'));
        const contextKeyServiceMain = disposables.add(this.contextKeyService.createScoped(container));
        const instantiationService = disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyServiceMain])));
        const actions = disposables.add(instantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, actionBarContainer, actions_js_1.MenuId.SearchActionMenu, {
            menuOptions: {
                shouldForwardArgs: true
            },
            highlightToggledItems: true,
            hiddenItemStrategy: toolbar_js_1.HiddenItemStrategy.Ignore,
            toolbarOptions: {
                primaryGroup: (g) => /^inline/.test(g),
            },
        }));
        return { label, disposables, actions, contextKeyService: contextKeyServiceMain };
    }
    async renderElement(node, index, templateData) {
        if ((0, searchTreeCommon_js_1.isPlainTextSearchHeading)(node.element)) {
            templateData.label.setLabel(nls.localize('searchFolderMatch.plainText.label', "Text Results"));
            constants_js_1.SearchContext.AIResultsTitle.bindTo(templateData.contextKeyService).set(false);
            constants_js_1.SearchContext.MatchFocusKey.bindTo(templateData.contextKeyService).set(false);
            constants_js_1.SearchContext.FileFocusKey.bindTo(templateData.contextKeyService).set(false);
            constants_js_1.SearchContext.FolderFocusKey.bindTo(templateData.contextKeyService).set(false);
        }
        else {
            try {
                await node.element.parent().searchModel.getAITextResultProviderName();
            }
            catch {
                // ignore
            }
            const localizedLabel = nls.localize({
                key: 'searchFolderMatch.aiText.label',
                comment: ['This is displayed before the AI text search results, now always "AI-assisted results".']
            }, 'AI-assisted results');
            // todo: make icon extension-contributed.
            templateData.label.setLabel(`$(${codicons_js_1.Codicon.searchSparkle.id}) ${localizedLabel}`);
            constants_js_1.SearchContext.AIResultsTitle.bindTo(templateData.contextKeyService).set(true);
            constants_js_1.SearchContext.MatchFocusKey.bindTo(templateData.contextKeyService).set(false);
            constants_js_1.SearchContext.FileFocusKey.bindTo(templateData.contextKeyService).set(false);
            constants_js_1.SearchContext.FolderFocusKey.bindTo(templateData.contextKeyService).set(false);
        }
    }
    disposeTemplate(templateData) {
        templateData.disposables.dispose();
    }
    renderCompressedElements(node, index, templateData) {
    }
}
exports.TextSearchResultRenderer = TextSearchResultRenderer;
TextSearchResultRenderer.TEMPLATE_ID = 'textResultMatch';
class FolderMatchRenderer extends lifecycle_js_1.Disposable {
    constructor(searchView, labels, contextService, labelService, instantiationService, contextKeyService) {
        super();
        this.searchView = searchView;
        this.labels = labels;
        this.contextService = contextService;
        this.labelService = labelService;
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this.templateId = FolderMatchRenderer.TEMPLATE_ID;
    }
    renderCompressedElements(node, index, templateData) {
        const compressed = node.element;
        const folder = compressed.elements[compressed.elements.length - 1];
        const label = compressed.elements.map(e => e.name());
        if (folder.resource) {
            const fileKind = ((0, searchTreeCommon_js_1.isSearchTreeFolderMatchWorkspaceRoot)(folder)) ? files_js_1.FileKind.ROOT_FOLDER : files_js_1.FileKind.FOLDER;
            templateData.label.setResource({ resource: folder.resource, name: label }, {
                fileKind,
                separator: this.labelService.getSeparator(folder.resource.scheme),
            });
        }
        else {
            templateData.label.setLabel(nls.localize('searchFolderMatch.other.label', "Other files"));
        }
        this.renderFolderDetails(folder, templateData);
    }
    renderTemplate(container) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const folderMatchElement = DOM.append(container, DOM.$('.foldermatch'));
        const label = this.labels.create(folderMatchElement, { supportDescriptionHighlights: true, supportHighlights: true });
        disposables.add(label);
        const badge = new countBadge_js_1.CountBadge(DOM.append(folderMatchElement, DOM.$('.badge')), {}, defaultStyles_js_1.defaultCountBadgeStyles);
        disposables.add(badge);
        const actionBarContainer = DOM.append(folderMatchElement, DOM.$('.actionBarContainer'));
        const elementDisposables = new lifecycle_js_1.DisposableStore();
        disposables.add(elementDisposables);
        const contextKeyServiceMain = disposables.add(this.contextKeyService.createScoped(container));
        constants_js_1.SearchContext.AIResultsTitle.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.MatchFocusKey.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.FileFocusKey.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.FolderFocusKey.bindTo(contextKeyServiceMain).set(true);
        const instantiationService = disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyServiceMain])));
        const actions = disposables.add(instantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, actionBarContainer, actions_js_1.MenuId.SearchActionMenu, {
            menuOptions: {
                shouldForwardArgs: true
            },
            hiddenItemStrategy: toolbar_js_1.HiddenItemStrategy.Ignore,
            toolbarOptions: {
                primaryGroup: (g) => /^inline/.test(g),
            },
        }));
        return {
            label,
            badge,
            actions,
            disposables,
            elementDisposables,
            contextKeyService: contextKeyServiceMain
        };
    }
    renderElement(node, index, templateData) {
        const folderMatch = node.element;
        if (folderMatch.resource) {
            const workspaceFolder = this.contextService.getWorkspaceFolder(folderMatch.resource);
            if (workspaceFolder && (0, resources_js_1.isEqual)(workspaceFolder.uri, folderMatch.resource)) {
                templateData.label.setFile(folderMatch.resource, { fileKind: files_js_1.FileKind.ROOT_FOLDER, hidePath: true });
            }
            else {
                templateData.label.setFile(folderMatch.resource, { fileKind: files_js_1.FileKind.FOLDER, hidePath: this.searchView.isTreeLayoutViewVisible });
            }
        }
        else {
            templateData.label.setLabel(nls.localize('searchFolderMatch.other.label', "Other files"));
        }
        constants_js_1.SearchContext.IsEditableItemKey.bindTo(templateData.contextKeyService).set(!folderMatch.hasOnlyReadOnlyMatches());
        templateData.elementDisposables.add(folderMatch.onChange(() => {
            constants_js_1.SearchContext.IsEditableItemKey.bindTo(templateData.contextKeyService).set(!folderMatch.hasOnlyReadOnlyMatches());
        }));
        this.renderFolderDetails(folderMatch, templateData);
    }
    disposeElement(element, index, templateData) {
        templateData.elementDisposables.clear();
    }
    disposeCompressedElements(node, index, templateData) {
        templateData.elementDisposables.clear();
    }
    disposeTemplate(templateData) {
        templateData.disposables.dispose();
    }
    renderFolderDetails(folder, templateData) {
        const count = folder.recursiveMatchCount();
        templateData.badge.setCount(count);
        templateData.badge.setTitleFormat(count > 1 ? nls.localize('searchFileMatches', "{0} files found", count) : nls.localize('searchFileMatch', "{0} file found", count));
        templateData.actions.context = { viewer: this.searchView.getControl(), element: folder };
    }
}
exports.FolderMatchRenderer = FolderMatchRenderer;
FolderMatchRenderer.TEMPLATE_ID = 'folderMatch';
class FileMatchRenderer extends lifecycle_js_1.Disposable {
    constructor(searchView, labels, contextService, configurationService, instantiationService, contextKeyService) {
        super();
        this.searchView = searchView;
        this.labels = labels;
        this.contextService = contextService;
        this.configurationService = configurationService;
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this.templateId = FileMatchRenderer.TEMPLATE_ID;
    }
    renderCompressedElements(node, index, templateData) {
        throw new Error('Should never happen since node is incompressible.');
    }
    renderTemplate(container) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const elementDisposables = new lifecycle_js_1.DisposableStore();
        disposables.add(elementDisposables);
        const fileMatchElement = DOM.append(container, DOM.$('.filematch'));
        const label = this.labels.create(fileMatchElement);
        disposables.add(label);
        const badge = new countBadge_js_1.CountBadge(DOM.append(fileMatchElement, DOM.$('.badge')), {}, defaultStyles_js_1.defaultCountBadgeStyles);
        disposables.add(badge);
        const actionBarContainer = DOM.append(fileMatchElement, DOM.$('.actionBarContainer'));
        const contextKeyServiceMain = disposables.add(this.contextKeyService.createScoped(container));
        constants_js_1.SearchContext.AIResultsTitle.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.MatchFocusKey.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.FileFocusKey.bindTo(contextKeyServiceMain).set(true);
        constants_js_1.SearchContext.FolderFocusKey.bindTo(contextKeyServiceMain).set(false);
        const instantiationService = disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyServiceMain])));
        const actions = disposables.add(instantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, actionBarContainer, actions_js_1.MenuId.SearchActionMenu, {
            menuOptions: {
                shouldForwardArgs: true
            },
            hiddenItemStrategy: toolbar_js_1.HiddenItemStrategy.Ignore,
            toolbarOptions: {
                primaryGroup: (g) => /^inline/.test(g),
            },
        }));
        return {
            el: fileMatchElement,
            label,
            badge,
            actions,
            disposables,
            elementDisposables,
            contextKeyService: contextKeyServiceMain
        };
    }
    renderElement(node, index, templateData) {
        const fileMatch = node.element;
        templateData.el.setAttribute('data-resource', fileMatch.resource.toString());
        const decorationConfig = this.configurationService.getValue('search').decorations;
        templateData.label.setFile(fileMatch.resource, { range: (0, aiSearchModelBase_js_1.isSearchTreeAIFileMatch)(fileMatch) ? fileMatch.getFullRange() : undefined, hidePath: this.searchView.isTreeLayoutViewVisible && !((0, searchTreeCommon_js_1.isSearchTreeFolderMatchNoRoot)(fileMatch.parent())), hideIcon: false, fileDecorations: { colors: decorationConfig.colors, badges: decorationConfig.badges } });
        const count = fileMatch.count();
        templateData.badge.setCount(count);
        templateData.badge.setTitleFormat(count > 1 ? nls.localize('searchMatches', "{0} matches found", count) : nls.localize('searchMatch', "{0} match found", count));
        templateData.actions.context = { viewer: this.searchView.getControl(), element: fileMatch };
        constants_js_1.SearchContext.IsEditableItemKey.bindTo(templateData.contextKeyService).set(!fileMatch.hasOnlyReadOnlyMatches());
        templateData.elementDisposables.add(fileMatch.onChange(() => {
            constants_js_1.SearchContext.IsEditableItemKey.bindTo(templateData.contextKeyService).set(!fileMatch.hasOnlyReadOnlyMatches());
        }));
        // when hidesExplorerArrows: true, then the file nodes should still have a twistie because it would otherwise
        // be hard to tell whether the node is collapsed or expanded.
        // eslint-disable-next-line no-restricted-syntax
        const twistieContainer = templateData.el.parentElement?.parentElement?.querySelector('.monaco-tl-twistie');
        twistieContainer?.classList.add('force-twistie');
    }
    disposeElement(element, index, templateData) {
        templateData.elementDisposables.clear();
    }
    disposeTemplate(templateData) {
        templateData.disposables.dispose();
    }
}
exports.FileMatchRenderer = FileMatchRenderer;
FileMatchRenderer.TEMPLATE_ID = 'fileMatch';
class MatchRenderer extends lifecycle_js_1.Disposable {
    constructor(searchView, contextService, configurationService, instantiationService, contextKeyService, hoverService) {
        super();
        this.searchView = searchView;
        this.contextService = contextService;
        this.configurationService = configurationService;
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this.hoverService = hoverService;
        this.templateId = MatchRenderer.TEMPLATE_ID;
    }
    renderCompressedElements(node, index, templateData) {
        throw new Error('Should never happen since node is incompressible.');
    }
    renderTemplate(container) {
        container.classList.add('linematch');
        const lineNumber = DOM.append(container, DOM.$('span.matchLineNum'));
        const parent = DOM.append(container, DOM.$('a.plain.match'));
        const before = DOM.append(parent, DOM.$('span'));
        const match = DOM.append(parent, DOM.$('span.findInFileMatch'));
        const replace = DOM.append(parent, DOM.$('span.replaceMatch'));
        const after = DOM.append(parent, DOM.$('span'));
        const actionBarContainer = DOM.append(container, DOM.$('span.actionBarContainer'));
        const disposables = new lifecycle_js_1.DisposableStore();
        const contextKeyServiceMain = disposables.add(this.contextKeyService.createScoped(container));
        constants_js_1.SearchContext.AIResultsTitle.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.MatchFocusKey.bindTo(contextKeyServiceMain).set(true);
        constants_js_1.SearchContext.FileFocusKey.bindTo(contextKeyServiceMain).set(false);
        constants_js_1.SearchContext.FolderFocusKey.bindTo(contextKeyServiceMain).set(false);
        const instantiationService = disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyServiceMain])));
        const actions = disposables.add(instantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, actionBarContainer, actions_js_1.MenuId.SearchActionMenu, {
            menuOptions: {
                shouldForwardArgs: true
            },
            hiddenItemStrategy: toolbar_js_1.HiddenItemStrategy.Ignore,
            toolbarOptions: {
                primaryGroup: (g) => /^inline/.test(g),
            },
        }));
        return {
            parent,
            before,
            match,
            replace,
            after,
            lineNumber,
            actions,
            disposables,
            contextKeyService: contextKeyServiceMain
        };
    }
    renderElement(node, index, templateData) {
        const match = node.element;
        const preview = match.preview();
        const replace = this.searchView.model.isReplaceActive() &&
            !!this.searchView.model.replaceString &&
            !match.isReadonly;
        templateData.before.textContent = preview.before;
        templateData.match.textContent = preview.inside;
        templateData.match.classList.toggle('replace', replace);
        templateData.replace.textContent = replace ? match.replaceString : '';
        templateData.after.textContent = preview.after;
        const title = (preview.fullBefore + (replace ? match.replaceString : preview.inside) + preview.after).trim().substr(0, 999);
        templateData.disposables.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), templateData.parent, title));
        constants_js_1.SearchContext.IsEditableItemKey.bindTo(templateData.contextKeyService).set(!match.isReadonly);
        const numLines = match.range().endLineNumber - match.range().startLineNumber;
        const extraLinesStr = numLines > 0 ? `+${numLines}` : '';
        const showLineNumbers = this.configurationService.getValue('search').showLineNumbers;
        const lineNumberStr = showLineNumbers ? `${match.range().startLineNumber}:` : '';
        templateData.lineNumber.classList.toggle('show', (numLines > 0) || showLineNumbers);
        templateData.lineNumber.textContent = lineNumberStr + extraLinesStr;
        templateData.disposables.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('mouse'), templateData.lineNumber, this.getMatchTitle(match, showLineNumbers)));
        templateData.actions.context = { viewer: this.searchView.getControl(), element: match };
    }
    disposeTemplate(templateData) {
        templateData.disposables.dispose();
    }
    getMatchTitle(match, showLineNumbers) {
        const startLine = match.range().startLineNumber;
        const numLines = match.range().endLineNumber - match.range().startLineNumber;
        const lineNumStr = showLineNumbers ?
            nls.localize('lineNumStr', "From line {0}", startLine, numLines) + ' ' :
            '';
        const numLinesStr = numLines > 0 ?
            '+ ' + nls.localize('numLinesStr', "{0} more lines", numLines) :
            '';
        return lineNumStr + numLinesStr;
    }
}
exports.MatchRenderer = MatchRenderer;
MatchRenderer.TEMPLATE_ID = 'match';
class SearchAccessibilityProvider {
    constructor(searchView, labelService) {
        this.searchView = searchView;
        this.labelService = labelService;
    }
    getWidgetAriaLabel() {
        return nls.localize('search', "Search");
    }
    getAriaLabel(element) {
        if ((0, searchTreeCommon_js_1.isSearchTreeFolderMatch)(element)) {
            const count = element.allDownstreamFileMatches().reduce((total, current) => total + current.count(), 0);
            return element.resource ?
                nls.localize('folderMatchAriaLabel', "{0} matches in folder root {1}, Search result", count, element.name()) :
                nls.localize('otherFilesAriaLabel', "{0} matches outside of the workspace, Search result", count);
        }
        if ((0, searchTreeCommon_js_1.isSearchTreeFileMatch)(element)) {
            const path = this.labelService.getUriLabel(element.resource, { relative: true }) || element.resource.fsPath;
            return nls.localize('fileMatchAriaLabel', "{0} matches in file {1} of folder {2}, Search result", element.count(), element.name(), paths.dirname(path));
        }
        if ((0, searchTreeCommon_js_1.isSearchTreeMatch)(element)) {
            const match = element;
            const searchModel = this.searchView.model;
            const replace = searchModel.isReplaceActive() && !!searchModel.replaceString;
            const matchString = match.getMatchString();
            const range = match.range();
            const matchText = match.text().substr(0, range.endColumn + 150);
            if (replace) {
                return nls.localize('replacePreviewResultAria', "'{0}' at column {1} replace {2} with {3}", matchText, range.startColumn, matchString, match.replaceString);
            }
            return nls.localize('searchResultAria', "'{0}' at column {1} found {2}", matchText, range.startColumn, matchString);
        }
        return null;
    }
}
exports.SearchAccessibilityProvider = SearchAccessibilityProvider;
