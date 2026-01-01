"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentSessionsDragAndDrop = exports.AgentSessionsKeyboardNavigationLabelProvider = exports.AgentSessionsSorter = exports.AgentSessionsCompressionDelegate = exports.AgentSessionsIdentityProvider = exports.AgentSessionSectionLabels = exports.AgentSessionsDataSource = exports.AgentSessionsAccessibilityProvider = exports.AgentSessionsListDelegate = exports.AgentSessionSectionRenderer = exports.AgentSessionRenderer = void 0;
exports.groupAgentSessions = groupAgentSessions;
require("./media/agentsessionsviewer.css");
const dom_js_1 = require("../../../../../base/browser/dom.js");
const nls_js_1 = require("../../../../../nls.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const agentSessionsModel_js_1 = require("./agentSessionsModel.js");
const iconLabel_js_1 = require("../../../../../base/browser/ui/iconLabel/iconLabel.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const date_js_1 = require("../../../../../base/common/date.js");
const filters_js_1 = require("../../../../../base/common/filters.js");
const chatContentMarkdownRenderer_js_1 = require("../widget/chatContentMarkdownRenderer.js");
const arrays_js_1 = require("../../../../../base/common/arrays.js");
const dnd_js_1 = require("../../../../browser/dnd.js");
const hover_js_1 = require("../../../../../base/browser/ui/hover/hover.js");
const async_js_1 = require("../../../../../base/common/async.js");
const toolbar_js_1 = require("../../../../../platform/actions/browser/toolbar.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const markdownRenderer_js_1 = require("../../../../../base/browser/markdownRenderer.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
class AgentSessionRenderer {
    constructor(options, markdownRendererService, productService, hoverService, instantiationService, contextKeyService) {
        this.options = options;
        this.markdownRendererService = markdownRendererService;
        this.productService = productService;
        this.hoverService = hoverService;
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this.templateId = AgentSessionRenderer.TEMPLATE_ID;
    }
    renderTemplate(container) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const elementDisposable = disposables.add(new lifecycle_js_1.DisposableStore());
        const elements = (0, dom_js_1.h)('div.agent-session-item@item', [
            (0, dom_js_1.h)('div.agent-session-icon-col', [
                (0, dom_js_1.h)('div.agent-session-icon@icon')
            ]),
            (0, dom_js_1.h)('div.agent-session-main-col', [
                (0, dom_js_1.h)('div.agent-session-title-row', [
                    (0, dom_js_1.h)('div.agent-session-title@title'),
                    (0, dom_js_1.h)('div.agent-session-title-toolbar@titleToolbar'),
                ]),
                (0, dom_js_1.h)('div.agent-session-details-row', [
                    (0, dom_js_1.h)('div.agent-session-diff-container@diffContainer', [
                        (0, dom_js_1.h)('span.agent-session-diff-files@filesSpan'),
                        (0, dom_js_1.h)('span.agent-session-diff-added@addedSpan'),
                        (0, dom_js_1.h)('span.agent-session-diff-removed@removedSpan')
                    ]),
                    (0, dom_js_1.h)('div.agent-session-badge@badge'),
                    (0, dom_js_1.h)('div.agent-session-description@description'),
                    (0, dom_js_1.h)('div.agent-session-status@status')
                ])
            ])
        ]);
        const contextKeyService = disposables.add(this.contextKeyService.createScoped(elements.item));
        const scopedInstantiationService = disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyService])));
        const titleToolbar = disposables.add(scopedInstantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, elements.titleToolbar, actions_js_1.MenuId.AgentSessionItemToolbar, {
            menuOptions: { shouldForwardArgs: true },
        }));
        container.appendChild(elements.item);
        return {
            element: elements.item,
            icon: elements.icon,
            title: disposables.add(new iconLabel_js_1.IconLabel(elements.title, { supportHighlights: true, supportIcons: true })),
            titleToolbar,
            diffContainer: elements.diffContainer,
            diffFilesSpan: elements.filesSpan,
            diffAddedSpan: elements.addedSpan,
            diffRemovedSpan: elements.removedSpan,
            badge: elements.badge,
            description: elements.description,
            status: elements.status,
            contextKeyService,
            elementDisposable,
            disposables
        };
    }
    renderElement(session, index, template, details) {
        // Clear old state
        template.elementDisposable.clear();
        template.diffFilesSpan.textContent = '';
        template.diffAddedSpan.textContent = '';
        template.diffRemovedSpan.textContent = '';
        template.badge.textContent = '';
        template.description.textContent = '';
        // Archived
        template.element.classList.toggle('archived', session.element.isArchived());
        // Icon
        template.icon.className = `agent-session-icon ${themables_js_1.ThemeIcon.asClassName(this.getIcon(session.element))}`;
        // Title
        const markdownTitle = new htmlContent_js_1.MarkdownString(session.element.label);
        template.title.setLabel((0, markdownRenderer_js_1.renderAsPlaintext)(markdownTitle), undefined, { matches: (0, filters_js_1.createMatches)(session.filterData) });
        // Title Actions - Update context keys
        chatContextKeys_js_1.ChatContextKeys.isArchivedAgentSession.bindTo(template.contextKeyService).set(session.element.isArchived());
        chatContextKeys_js_1.ChatContextKeys.isReadAgentSession.bindTo(template.contextKeyService).set(session.element.isRead());
        chatContextKeys_js_1.ChatContextKeys.agentSessionType.bindTo(template.contextKeyService).set(session.element.providerType);
        template.titleToolbar.context = session.element;
        // Diff information
        let hasDiff = false;
        const { changes: diff } = session.element;
        if (!(0, agentSessionsModel_js_1.isSessionInProgressStatus)(session.element.status) && diff && (0, agentSessionsModel_js_1.hasValidDiff)(diff)) {
            if (this.renderDiff(session, template)) {
                hasDiff = true;
            }
        }
        template.diffContainer.classList.toggle('has-diff', hasDiff);
        // Badge
        let hasBadge = false;
        if (!(0, agentSessionsModel_js_1.isSessionInProgressStatus)(session.element.status)) {
            hasBadge = this.renderBadge(session, template);
        }
        template.badge.classList.toggle('has-badge', hasBadge);
        // Description (unless diff is shown)
        if (!hasDiff) {
            this.renderDescription(session, template, hasBadge);
        }
        // Status
        this.renderStatus(session, template);
        // Hover
        this.renderHover(session, template);
    }
    renderBadge(session, template) {
        const badge = session.element.badge;
        if (badge) {
            this.renderMarkdownOrText(badge, template.badge, template.elementDisposable);
        }
        return !!badge;
    }
    renderMarkdownOrText(content, container, disposables) {
        if (typeof content === 'string') {
            container.textContent = content;
        }
        else {
            disposables.add(this.markdownRendererService.render(content, {
                sanitizerConfig: {
                    replaceWithPlaintext: true,
                    allowedTags: {
                        override: chatContentMarkdownRenderer_js_1.allowedChatMarkdownHtmlTags,
                    },
                    allowedLinkSchemes: { augment: [this.productService.urlProtocol] }
                },
            }, container));
        }
    }
    renderDiff(session, template) {
        const diff = (0, agentSessionsModel_js_1.getAgentChangesSummary)(session.element.changes);
        if (!diff) {
            return false;
        }
        if (diff.files > 0) {
            template.diffFilesSpan.textContent = diff.files === 1 ? (0, nls_js_1.localize)('diffFile', "1 file") : (0, nls_js_1.localize)('diffFiles', "{0} files", diff.files);
        }
        if (diff.insertions >= 0 /* render even `0` for more homogeneity */) {
            template.diffAddedSpan.textContent = `+${diff.insertions}`;
        }
        if (diff.deletions >= 0 /* render even `0` for more homogeneity */) {
            template.diffRemovedSpan.textContent = `-${diff.deletions}`;
        }
        return true;
    }
    getIcon(session) {
        if (session.status === agentSessionsModel_js_1.AgentSessionStatus.InProgress) {
            return codicons_js_1.Codicon.sessionInProgress;
        }
        if (session.status === agentSessionsModel_js_1.AgentSessionStatus.NeedsInput) {
            return codicons_js_1.Codicon.report;
        }
        if (session.status === agentSessionsModel_js_1.AgentSessionStatus.Failed) {
            return codicons_js_1.Codicon.error;
        }
        if (!session.isRead() && !session.isArchived()) {
            return codicons_js_1.Codicon.circleFilled;
        }
        return codicons_js_1.Codicon.circleSmallFilled;
    }
    renderDescription(session, template, hasBadge) {
        const description = session.element.description;
        if (description) {
            this.renderMarkdownOrText(description, template.description, template.elementDisposable);
        }
        // Fallback to state label
        else {
            if (session.element.status === agentSessionsModel_js_1.AgentSessionStatus.InProgress) {
                template.description.textContent = (0, nls_js_1.localize)('chat.session.status.inProgress', "Working...");
            }
            else if (session.element.status === agentSessionsModel_js_1.AgentSessionStatus.NeedsInput) {
                template.description.textContent = (0, nls_js_1.localize)('chat.session.status.needsInput', "Input needed.");
            }
            else if (hasBadge && session.element.status === agentSessionsModel_js_1.AgentSessionStatus.Completed) {
                template.description.textContent = ''; // no description if completed and has badge
            }
            else if (session.element.timing.finishedOrFailedTime &&
                session.element.timing.inProgressTime &&
                session.element.timing.finishedOrFailedTime > session.element.timing.inProgressTime) {
                const duration = this.toDuration(session.element.timing.inProgressTime, session.element.timing.finishedOrFailedTime, false);
                template.description.textContent = session.element.status === agentSessionsModel_js_1.AgentSessionStatus.Failed ?
                    (0, nls_js_1.localize)('chat.session.status.failedAfter', "Failed after {0}.", duration ?? '1s') :
                    (0, nls_js_1.localize)('chat.session.status.completedAfter', "Completed in {0}.", duration ?? '1s');
            }
            else {
                template.description.textContent = session.element.status === agentSessionsModel_js_1.AgentSessionStatus.Failed ?
                    (0, nls_js_1.localize)('chat.session.status.failed', "Failed") :
                    (0, nls_js_1.localize)('chat.session.status.completed', "Completed");
            }
        }
    }
    toDuration(startTime, endTime, useFullTimeWords) {
        const elapsed = Math.round((endTime - startTime) / 1000) * 1000;
        if (elapsed < 1000) {
            return undefined;
        }
        return (0, date_js_1.getDurationString)(elapsed, useFullTimeWords);
    }
    renderStatus(session, template) {
        const getStatus = (session) => {
            let timeLabel;
            if (session.status === agentSessionsModel_js_1.AgentSessionStatus.InProgress && session.timing.inProgressTime) {
                timeLabel = this.toDuration(session.timing.inProgressTime, Date.now(), false);
            }
            if (!timeLabel) {
                timeLabel = (0, date_js_1.fromNow)(session.timing.endTime || session.timing.startTime);
            }
            return `${session.providerLabel} • ${timeLabel}`;
        };
        template.status.textContent = getStatus(session.element);
        const timer = template.elementDisposable.add(new async_js_1.IntervalTimer());
        timer.cancelAndSet(() => template.status.textContent = getStatus(session.element), session.element.status === agentSessionsModel_js_1.AgentSessionStatus.InProgress ? 1000 /* every second */ : 60 * 1000 /* every minute */);
    }
    renderHover(session, template) {
        template.elementDisposable.add(this.hoverService.setupDelayedHover(template.element, () => ({
            content: this.buildTooltip(session.element),
            style: hover_js_1.HoverStyle.Pointer,
            position: {
                hoverPosition: this.options.getHoverPosition()
            }
        }), { groupId: 'agent.sessions' }));
    }
    buildTooltip(session) {
        const lines = [];
        // Title
        lines.push(`**${session.label}**`);
        // Tooltip (from provider)
        if (session.tooltip) {
            const tooltip = typeof session.tooltip === 'string' ? session.tooltip : session.tooltip.value;
            lines.push(tooltip);
        }
        else {
            // Description
            if (session.description) {
                const description = typeof session.description === 'string' ? session.description : session.description.value;
                lines.push(description);
            }
            // Badge
            if (session.badge) {
                const badge = typeof session.badge === 'string' ? session.badge : session.badge.value;
                lines.push(badge);
            }
        }
        // Details line: Status • Provider • Duration/Time
        const details = [];
        // Status
        details.push(toStatusLabel(session.status));
        // Provider
        details.push(session.providerLabel);
        // Duration or start time
        if (session.timing.finishedOrFailedTime && session.timing.inProgressTime) {
            const duration = this.toDuration(session.timing.inProgressTime, session.timing.finishedOrFailedTime, true);
            if (duration) {
                details.push(duration);
            }
        }
        else {
            details.push((0, date_js_1.fromNow)(session.timing.startTime, true, true));
        }
        lines.push(details.join(' • '));
        // Diff information
        const diff = (0, agentSessionsModel_js_1.getAgentChangesSummary)(session.changes);
        if (diff && (0, agentSessionsModel_js_1.hasValidDiff)(session.changes)) {
            const diffParts = [];
            if (diff.files > 0) {
                diffParts.push(diff.files === 1 ? (0, nls_js_1.localize)('tooltip.file', "1 file") : (0, nls_js_1.localize)('tooltip.files', "{0} files", diff.files));
            }
            if (diff.insertions > 0) {
                diffParts.push(`+${diff.insertions}`);
            }
            if (diff.deletions > 0) {
                diffParts.push(`-${diff.deletions}`);
            }
            if (diffParts.length > 0) {
                lines.push(`$(diff) ${diffParts.join(', ')}`);
            }
        }
        // Archived status
        if (session.isArchived()) {
            lines.push(`$(archive) ${(0, nls_js_1.localize)('tooltip.archived', "Archived")}`);
        }
        return new htmlContent_js_1.MarkdownString(lines.join('\n\n'), { supportThemeIcons: true });
    }
    renderCompressedElements(node, index, templateData, details) {
        throw new Error('Should never happen since session is incompressible');
    }
    disposeElement(element, index, template, details) {
        template.elementDisposable.clear();
    }
    disposeTemplate(templateData) {
        templateData.disposables.dispose();
    }
}
exports.AgentSessionRenderer = AgentSessionRenderer;
AgentSessionRenderer.TEMPLATE_ID = 'agent-session';
function toStatusLabel(status) {
    let statusLabel;
    switch (status) {
        case agentSessionsModel_js_1.AgentSessionStatus.NeedsInput:
            statusLabel = (0, nls_js_1.localize)('agentSessionNeedsInput', "Needs Input");
            break;
        case agentSessionsModel_js_1.AgentSessionStatus.InProgress:
            statusLabel = (0, nls_js_1.localize)('agentSessionInProgress', "In Progress");
            break;
        case agentSessionsModel_js_1.AgentSessionStatus.Failed:
            statusLabel = (0, nls_js_1.localize)('agentSessionFailed', "Failed");
            break;
        default:
            statusLabel = (0, nls_js_1.localize)('agentSessionCompleted', "Completed");
    }
    return statusLabel;
}
class AgentSessionSectionRenderer {
    constructor(instantiationService, contextKeyService) {
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this.templateId = AgentSessionSectionRenderer.TEMPLATE_ID;
    }
    renderTemplate(container) {
        const disposables = new lifecycle_js_1.DisposableStore();
        const elements = (0, dom_js_1.h)('div.agent-session-section@container', [
            (0, dom_js_1.h)('span.agent-session-section-label@label'),
            (0, dom_js_1.h)('div.agent-session-section-toolbar@toolbar')
        ]);
        const contextKeyService = disposables.add(this.contextKeyService.createScoped(elements.container));
        const scopedInstantiationService = disposables.add(this.instantiationService.createChild(new serviceCollection_js_1.ServiceCollection([contextkey_js_1.IContextKeyService, contextKeyService])));
        const toolbar = disposables.add(scopedInstantiationService.createInstance(toolbar_js_1.MenuWorkbenchToolBar, elements.toolbar, actions_js_1.MenuId.AgentSessionSectionToolbar, {
            menuOptions: { shouldForwardArgs: true },
        }));
        container.appendChild(elements.container);
        return {
            container: elements.container,
            label: elements.label,
            toolbar,
            contextKeyService,
            disposables
        };
    }
    renderElement(element, index, template, details) {
        // Label
        template.label.textContent = element.element.label;
        // Toolbar
        chatContextKeys_js_1.ChatContextKeys.agentSessionSection.bindTo(template.contextKeyService).set(element.element.section);
        template.toolbar.context = element.element;
    }
    renderCompressedElements(node, index, templateData, details) {
        throw new Error('Should never happen since section header is incompressible');
    }
    disposeElement(element, index, template, details) {
        // noop
    }
    disposeTemplate(templateData) {
        templateData.disposables.dispose();
    }
}
exports.AgentSessionSectionRenderer = AgentSessionSectionRenderer;
AgentSessionSectionRenderer.TEMPLATE_ID = 'agent-session-section';
//#endregion
class AgentSessionsListDelegate {
    getHeight(element) {
        if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return AgentSessionsListDelegate.SECTION_HEIGHT;
        }
        return AgentSessionsListDelegate.ITEM_HEIGHT;
    }
    getTemplateId(element) {
        if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return AgentSessionSectionRenderer.TEMPLATE_ID;
        }
        return AgentSessionRenderer.TEMPLATE_ID;
    }
}
exports.AgentSessionsListDelegate = AgentSessionsListDelegate;
AgentSessionsListDelegate.ITEM_HEIGHT = 52;
AgentSessionsListDelegate.SECTION_HEIGHT = 26;
class AgentSessionsAccessibilityProvider {
    getWidgetAriaLabel() {
        return (0, nls_js_1.localize)('agentSessions', "Agent Sessions");
    }
    getAriaLabel(element) {
        if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return (0, nls_js_1.localize)('agentSessionSectionAriaLabel', "{0} sessions section", element.label);
        }
        return (0, nls_js_1.localize)('agentSessionItemAriaLabel', "{0} session {1} ({2}), created {3}", element.providerLabel, element.label, toStatusLabel(element.status), new Date(element.timing.startTime).toLocaleString());
    }
}
exports.AgentSessionsAccessibilityProvider = AgentSessionsAccessibilityProvider;
class AgentSessionsDataSource {
    constructor(filter, sorter) {
        this.filter = filter;
        this.sorter = sorter;
    }
    hasChildren(element) {
        // Sessions model
        if ((0, agentSessionsModel_js_1.isAgentSessionsModel)(element)) {
            return true;
        }
        // Sessions	section
        else if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return element.sessions.length > 0;
        }
        // Session element
        else {
            return false;
        }
    }
    getChildren(element) {
        // Sessions model
        if ((0, agentSessionsModel_js_1.isAgentSessionsModel)(element)) {
            // Apply filter if configured
            let filteredSessions = element.sessions.filter(session => !this.filter?.exclude(session));
            // Apply sorter unless we group into sections or we are to limit results
            const limitResultsCount = this.filter?.limitResults?.();
            if (!this.filter?.groupResults?.() || typeof limitResultsCount === 'number') {
                filteredSessions.sort(this.sorter.compare.bind(this.sorter));
            }
            // Apply limiter if configured (requires sorting)
            if (typeof limitResultsCount === 'number') {
                filteredSessions = filteredSessions.slice(0, limitResultsCount);
            }
            // Callback results count
            this.filter?.notifyResults?.(filteredSessions.length);
            // Group sessions into sections if enabled
            if (this.filter?.groupResults?.()) {
                return this.groupSessionsIntoSections(filteredSessions);
            }
            // Otherwise return flat sorted list
            return filteredSessions;
        }
        // Sessions	section
        else if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return element.sessions;
        }
        // Session element
        else {
            return [];
        }
    }
    groupSessionsIntoSections(sessions) {
        const result = [];
        const sortedSessions = sessions.sort(this.sorter.compare.bind(this.sorter));
        const groupedSessions = groupAgentSessions(sortedSessions);
        for (const { sessions, section, label } of groupedSessions.values()) {
            if (sessions.length === 0) {
                continue;
            }
            result.push({ section, label, sessions });
        }
        return result;
    }
}
exports.AgentSessionsDataSource = AgentSessionsDataSource;
const DAY_THRESHOLD = 24 * 60 * 60 * 1000;
const WEEK_THRESHOLD = 7 * DAY_THRESHOLD;
exports.AgentSessionSectionLabels = {
    [agentSessionsModel_js_1.AgentSessionSection.InProgress]: (0, nls_js_1.localize)('agentSessions.inProgressSection', "In Progress"),
    [agentSessionsModel_js_1.AgentSessionSection.Today]: (0, nls_js_1.localize)('agentSessions.todaySection', "Today"),
    [agentSessionsModel_js_1.AgentSessionSection.Yesterday]: (0, nls_js_1.localize)('agentSessions.yesterdaySection', "Yesterday"),
    [agentSessionsModel_js_1.AgentSessionSection.Week]: (0, nls_js_1.localize)('agentSessions.weekSection', "Last Week"),
    [agentSessionsModel_js_1.AgentSessionSection.Older]: (0, nls_js_1.localize)('agentSessions.olderSection', "Older"),
    [agentSessionsModel_js_1.AgentSessionSection.Archived]: (0, nls_js_1.localize)('agentSessions.archivedSection', "Archived"),
};
function groupAgentSessions(sessions) {
    const now = Date.now();
    const startOfToday = new Date(now).setHours(0, 0, 0, 0);
    const startOfYesterday = startOfToday - DAY_THRESHOLD;
    const weekThreshold = now - WEEK_THRESHOLD;
    const inProgressSessions = [];
    const todaySessions = [];
    const yesterdaySessions = [];
    const weekSessions = [];
    const olderSessions = [];
    const archivedSessions = [];
    for (const session of sessions) {
        if ((0, agentSessionsModel_js_1.isSessionInProgressStatus)(session.status)) {
            inProgressSessions.push(session);
        }
        else if (session.isArchived()) {
            archivedSessions.push(session);
        }
        else {
            const sessionTime = session.timing.endTime || session.timing.startTime;
            if (sessionTime >= startOfToday) {
                todaySessions.push(session);
            }
            else if (sessionTime >= startOfYesterday) {
                yesterdaySessions.push(session);
            }
            else if (sessionTime >= weekThreshold) {
                weekSessions.push(session);
            }
            else {
                olderSessions.push(session);
            }
        }
    }
    return new Map([
        [agentSessionsModel_js_1.AgentSessionSection.InProgress, { section: agentSessionsModel_js_1.AgentSessionSection.InProgress, label: exports.AgentSessionSectionLabels[agentSessionsModel_js_1.AgentSessionSection.InProgress], sessions: inProgressSessions }],
        [agentSessionsModel_js_1.AgentSessionSection.Today, { section: agentSessionsModel_js_1.AgentSessionSection.Today, label: exports.AgentSessionSectionLabels[agentSessionsModel_js_1.AgentSessionSection.Today], sessions: todaySessions }],
        [agentSessionsModel_js_1.AgentSessionSection.Yesterday, { section: agentSessionsModel_js_1.AgentSessionSection.Yesterday, label: exports.AgentSessionSectionLabels[agentSessionsModel_js_1.AgentSessionSection.Yesterday], sessions: yesterdaySessions }],
        [agentSessionsModel_js_1.AgentSessionSection.Week, { section: agentSessionsModel_js_1.AgentSessionSection.Week, label: exports.AgentSessionSectionLabels[agentSessionsModel_js_1.AgentSessionSection.Week], sessions: weekSessions }],
        [agentSessionsModel_js_1.AgentSessionSection.Older, { section: agentSessionsModel_js_1.AgentSessionSection.Older, label: exports.AgentSessionSectionLabels[agentSessionsModel_js_1.AgentSessionSection.Older], sessions: olderSessions }],
        [agentSessionsModel_js_1.AgentSessionSection.Archived, { section: agentSessionsModel_js_1.AgentSessionSection.Archived, label: exports.AgentSessionSectionLabels[agentSessionsModel_js_1.AgentSessionSection.Archived], sessions: archivedSessions }],
    ]);
}
class AgentSessionsIdentityProvider {
    getId(element) {
        if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return `section-${element.section}`;
        }
        if ((0, agentSessionsModel_js_1.isAgentSession)(element)) {
            return element.resource.toString();
        }
        return 'agent-sessions-id';
    }
}
exports.AgentSessionsIdentityProvider = AgentSessionsIdentityProvider;
class AgentSessionsCompressionDelegate {
    isIncompressible(element) {
        return true;
    }
}
exports.AgentSessionsCompressionDelegate = AgentSessionsCompressionDelegate;
class AgentSessionsSorter {
    constructor(options) {
        this.options = options;
    }
    compare(sessionA, sessionB) {
        // Input Needed
        const aNeedsInput = sessionA.status === agentSessionsModel_js_1.AgentSessionStatus.NeedsInput;
        const bNeedsInput = sessionB.status === agentSessionsModel_js_1.AgentSessionStatus.NeedsInput;
        if (aNeedsInput && !bNeedsInput) {
            return -1; // a (needs input) comes before b (other)
        }
        if (!aNeedsInput && bNeedsInput) {
            return 1; // a (other) comes after b (needs input)
        }
        // In Progress
        const aInProgress = sessionA.status === agentSessionsModel_js_1.AgentSessionStatus.InProgress;
        const bInProgress = sessionB.status === agentSessionsModel_js_1.AgentSessionStatus.InProgress;
        if (aInProgress && !bInProgress) {
            return -1; // a (in-progress) comes before b (finished)
        }
        if (!aInProgress && bInProgress) {
            return 1; // a (finished) comes after b (in-progress)
        }
        // Archived
        const aArchived = sessionA.isArchived();
        const bArchived = sessionB.isArchived();
        if (!aArchived && bArchived) {
            return -1; // a (non-archived) comes before b (archived)
        }
        if (aArchived && !bArchived) {
            return 1; // a (archived) comes after b (non-archived)
        }
        // Before we compare by time, allow override
        const override = this.options?.overrideCompare?.(sessionA, sessionB);
        if (typeof override === 'number') {
            return override;
        }
        //Sort by end or start time (most recent first)
        return (sessionB.timing.endTime || sessionB.timing.startTime) - (sessionA.timing.endTime || sessionA.timing.startTime);
    }
}
exports.AgentSessionsSorter = AgentSessionsSorter;
class AgentSessionsKeyboardNavigationLabelProvider {
    getKeyboardNavigationLabel(element) {
        if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return element.label;
        }
        return element.label;
    }
    getCompressedNodeKeyboardNavigationLabel(elements) {
        return undefined; // not enabled
    }
}
exports.AgentSessionsKeyboardNavigationLabelProvider = AgentSessionsKeyboardNavigationLabelProvider;
class AgentSessionsDragAndDrop extends lifecycle_js_1.Disposable {
    constructor(instantiationService) {
        super();
        this.instantiationService = instantiationService;
    }
    onDragStart(data, originalEvent) {
        const elements = data.getData().filter(e => (0, agentSessionsModel_js_1.isAgentSession)(e));
        const uris = (0, arrays_js_1.coalesce)(elements.map(e => e.resource));
        this.instantiationService.invokeFunction(accessor => (0, dnd_js_1.fillEditorsDragData)(accessor, uris, originalEvent));
    }
    getDragURI(element) {
        if ((0, agentSessionsModel_js_1.isAgentSessionSection)(element)) {
            return null; // section headers are not draggable
        }
        return element.resource.toString();
    }
    getDragLabel(elements, originalEvent) {
        const sessions = elements.filter(e => (0, agentSessionsModel_js_1.isAgentSession)(e));
        if (sessions.length === 1) {
            return sessions[0].label;
        }
        return (0, nls_js_1.localize)('agentSessions.dragLabel', "{0} agent sessions", sessions.length);
    }
    onDragOver(data, targetElement, targetIndex, targetSector, originalEvent) {
        return false;
    }
    drop(data, targetElement, targetIndex, targetSector, originalEvent) { }
}
exports.AgentSessionsDragAndDrop = AgentSessionsDragAndDrop;
