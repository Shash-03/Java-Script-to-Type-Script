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
exports.ChatTodoListWidget = void 0;
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const button_js_1 = require("../../../../../../base/browser/ui/button/button.js");
const iconLabel_js_1 = require("../../../../../../base/browser/ui/iconLabel/iconLabel.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const nls_js_1 = require("../../../../../../nls.js");
const listService_js_1 = require("../../../../../../platform/list/browser/listService.js");
const chatContextKeys_js_1 = require("../../../common/actions/chatContextKeys.js");
const manageTodoListTool_js_1 = require("../../../common/tools/builtinTools/manageTodoListTool.js");
const resources_js_1 = require("../../../../../../base/common/resources.js");
class TodoListDelegate {
    getHeight(element) {
        return 22;
    }
    getTemplateId(element) {
        return TodoListRenderer.TEMPLATE_ID;
    }
}
class TodoListRenderer {
    constructor(configurationService) {
        this.configurationService = configurationService;
        this.templateId = TodoListRenderer.TEMPLATE_ID;
    }
    renderTemplate(container) {
        const templateDisposables = new lifecycle_js_1.DisposableStore();
        const todoElement = dom.append(container, dom.$('li.todo-item'));
        todoElement.setAttribute('role', 'listitem');
        const statusIcon = dom.append(todoElement, dom.$('.todo-status-icon.codicon'));
        statusIcon.setAttribute('aria-hidden', 'true');
        const todoContent = dom.append(todoElement, dom.$('.todo-content'));
        const iconLabel = templateDisposables.add(new iconLabel_js_1.IconLabel(todoContent, { supportIcons: false }));
        return { templateDisposables, todoElement, statusIcon, iconLabel };
    }
    renderElement(todo, index, templateData) {
        const { todoElement, statusIcon, iconLabel } = templateData;
        // Update status icon
        statusIcon.className = `todo-status-icon codicon ${this.getStatusIconClass(todo.status)}`;
        statusIcon.style.color = this.getStatusIconColor(todo.status);
        // Update title with tooltip if description exists and description field is enabled
        const includeDescription = this.configurationService.getValue(manageTodoListTool_js_1.TodoListToolDescriptionFieldSettingId) !== false;
        const title = includeDescription && todo.description && todo.description.trim() ? todo.description : undefined;
        iconLabel.setLabel(todo.title, undefined, { title });
        // Update aria-label
        const statusText = this.getStatusText(todo.status);
        const ariaLabel = includeDescription && todo.description && todo.description.trim()
            ? (0, nls_js_1.localize)('chat.todoList.itemWithDescription', '{0}, {1}, {2}', todo.title, statusText, todo.description)
            : (0, nls_js_1.localize)('chat.todoList.item', '{0}, {1}', todo.title, statusText);
        todoElement.setAttribute('aria-label', ariaLabel);
    }
    disposeTemplate(templateData) {
        templateData.templateDisposables.dispose();
    }
    getStatusText(status) {
        switch (status) {
            case 'completed':
                return (0, nls_js_1.localize)('chat.todoList.status.completed', 'completed');
            case 'in-progress':
                return (0, nls_js_1.localize)('chat.todoList.status.inProgress', 'in progress');
            case 'not-started':
            default:
                return (0, nls_js_1.localize)('chat.todoList.status.notStarted', 'not started');
        }
    }
    getStatusIconClass(status) {
        switch (status) {
            case 'completed':
                return 'codicon-pass';
            case 'in-progress':
                return 'codicon-record';
            case 'not-started':
            default:
                return 'codicon-circle-outline';
        }
    }
    getStatusIconColor(status) {
        switch (status) {
            case 'completed':
                return 'var(--vscode-charts-green)';
            case 'in-progress':
                return 'var(--vscode-charts-blue)';
            case 'not-started':
            default:
                return 'var(--vscode-foreground)';
        }
    }
}
TodoListRenderer.TEMPLATE_ID = 'todoListRenderer';
class ChatTodoListWidget extends lifecycle_js_1.Disposable {
    constructor(chatTodoListService, configurationService, instantiationService, contextKeyService) {
        super();
        this.chatTodoListService = chatTodoListService;
        this.configurationService = configurationService;
        this.instantiationService = instantiationService;
        this.contextKeyService = contextKeyService;
        this._onDidChangeHeight = this._register(new event_js_1.Emitter());
        this.onDidChangeHeight = this._onDidChangeHeight.event;
        this._isExpanded = false;
        this._userManuallyExpanded = false;
        this.domNode = this.createChatTodoWidget();
        // Listen to context key changes to update clear button state when request state changes
        this._register(this.contextKeyService.onDidChangeContext(e => {
            if (e.affectsSome(new Set([chatContextKeys_js_1.ChatContextKeys.requestInProgress.key]))) {
                this.updateClearButtonState();
            }
        }));
    }
    get height() {
        return this.domNode.style.display === 'none' ? 0 : this.domNode.offsetHeight;
    }
    hideWidget() {
        this.domNode.style.display = 'none';
        this._onDidChangeHeight.fire();
    }
    createChatTodoWidget() {
        const container = dom.$('.chat-todo-list-widget');
        container.style.display = 'none';
        const expandoContainer = dom.$('.todo-list-expand');
        this.expandoButton = this._register(new button_js_1.Button(expandoContainer, {
            supportIcons: true
        }));
        this.expandoButton.element.setAttribute('aria-expanded', String(this._isExpanded));
        this.expandoButton.element.setAttribute('aria-controls', 'todo-list-container');
        // Create title section to group icon and title
        const titleSection = dom.$('.todo-list-title-section');
        this.expandIcon = dom.$('.expand-icon.codicon');
        this.expandIcon.classList.add(this._isExpanded ? 'codicon-chevron-down' : 'codicon-chevron-right');
        this.expandIcon.setAttribute('aria-hidden', 'true');
        this.titleElement = dom.$('.todo-list-title');
        this.titleElement.id = 'todo-list-title';
        this.titleElement.textContent = (0, nls_js_1.localize)('chat.todoList.title', 'Todos');
        // Add clear button container to the expand element
        this.clearButtonContainer = dom.$('.todo-clear-button-container');
        this.createClearButton();
        titleSection.appendChild(this.expandIcon);
        titleSection.appendChild(this.titleElement);
        this.expandoButton.element.appendChild(titleSection);
        this.expandoButton.element.appendChild(this.clearButtonContainer);
        this.todoListContainer = dom.$('.todo-list-container');
        this.todoListContainer.style.display = this._isExpanded ? 'block' : 'none';
        this.todoListContainer.id = 'todo-list-container';
        this.todoListContainer.setAttribute('role', 'list');
        this.todoListContainer.setAttribute('aria-labelledby', 'todo-list-title');
        container.appendChild(expandoContainer);
        container.appendChild(this.todoListContainer);
        this._register(this.expandoButton.onDidClick(() => {
            this.toggleExpanded();
        }));
        return container;
    }
    createClearButton() {
        this.clearButton = new button_js_1.Button(this.clearButtonContainer, {
            supportIcons: true,
        });
        this.clearButton.element.tabIndex = 0;
        this.clearButton.icon = codicons_js_1.Codicon.clearAll;
        this._register(this.clearButton);
        this._register(this.clearButton.onDidClick(() => {
            this.clearAllTodos();
        }));
    }
    render(sessionResource) {
        if (!sessionResource) {
            this.hideWidget();
            return;
        }
        if (!(0, resources_js_1.isEqual)(this._currentSessionResource, sessionResource)) {
            this._userManuallyExpanded = false;
            this._currentSessionResource = sessionResource;
            this.hideWidget();
        }
        this.updateTodoDisplay();
    }
    clear(sessionResource, force = false) {
        if (!sessionResource || this.domNode.style.display === 'none') {
            return;
        }
        const currentTodos = this.chatTodoListService.getTodos(sessionResource);
        const shouldClear = force || (currentTodos.length > 0 && !currentTodos.some(todo => todo.status !== 'completed'));
        if (shouldClear) {
            this.clearAllTodos();
        }
    }
    updateTodoDisplay() {
        if (!this._currentSessionResource) {
            return;
        }
        const todoList = this.chatTodoListService.getTodos(this._currentSessionResource);
        const shouldShow = todoList.length > 2;
        if (!shouldShow) {
            this.domNode.classList.remove('has-todos');
            return;
        }
        this.domNode.classList.add('has-todos');
        this.renderTodoList(todoList);
        this.domNode.style.display = 'block';
        this._onDidChangeHeight.fire();
    }
    renderTodoList(todoList) {
        this.updateTitleElement(this.titleElement, todoList);
        const allIncomplete = todoList.every(todo => todo.status === 'not-started');
        if (allIncomplete) {
            this._userManuallyExpanded = false;
        }
        // Create or update the WorkbenchList
        if (!this._todoList) {
            this._todoList = this._register(this.instantiationService.createInstance((listService_js_1.WorkbenchList), 'ChatTodoListRenderer', this.todoListContainer, new TodoListDelegate(), [new TodoListRenderer(this.configurationService)], {
                alwaysConsumeMouseWheel: false,
                accessibilityProvider: {
                    getAriaLabel: (todo) => {
                        const statusText = this.getStatusText(todo.status);
                        const includeDescription = this.configurationService.getValue(manageTodoListTool_js_1.TodoListToolDescriptionFieldSettingId) !== false;
                        return includeDescription && todo.description && todo.description.trim()
                            ? (0, nls_js_1.localize)('chat.todoList.itemWithDescription', '{0}, {1}, {2}', todo.title, statusText, todo.description)
                            : (0, nls_js_1.localize)('chat.todoList.item', '{0}, {1}', todo.title, statusText);
                    },
                    getWidgetAriaLabel: () => (0, nls_js_1.localize)('chatTodoList', 'Chat Todo List')
                }
            }));
        }
        // Update list contents
        const maxItemsShown = 6;
        const itemsShown = Math.min(todoList.length, maxItemsShown);
        const height = itemsShown * 22;
        this._todoList.layout(height);
        this._todoList.getHTMLElement().style.height = `${height}px`;
        this._todoList.splice(0, this._todoList.length, todoList);
        const hasInProgressTask = todoList.some(todo => todo.status === 'in-progress');
        const hasCompletedTask = todoList.some(todo => todo.status === 'completed');
        // Update clear button state based on request progress
        this.updateClearButtonState();
        // Only auto-collapse if there are in-progress or completed tasks AND user hasn't manually expanded
        if ((hasInProgressTask || hasCompletedTask) && this._isExpanded && !this._userManuallyExpanded) {
            this._isExpanded = false;
            this.expandoButton.element.setAttribute('aria-expanded', 'false');
            this.todoListContainer.style.display = 'none';
            this.expandIcon.classList.remove('codicon-chevron-down');
            this.expandIcon.classList.add('codicon-chevron-right');
            this.updateTitleElement(this.titleElement, todoList);
            this._onDidChangeHeight.fire();
        }
    }
    toggleExpanded() {
        this._isExpanded = !this._isExpanded;
        this._userManuallyExpanded = true;
        this.expandIcon.classList.toggle('codicon-chevron-down', this._isExpanded);
        this.expandIcon.classList.toggle('codicon-chevron-right', !this._isExpanded);
        this.todoListContainer.style.display = this._isExpanded ? 'block' : 'none';
        if (this._currentSessionResource) {
            const todoList = this.chatTodoListService.getTodos(this._currentSessionResource);
            this.updateTitleElement(this.titleElement, todoList);
        }
        this._onDidChangeHeight.fire();
    }
    clearAllTodos() {
        if (!this._currentSessionResource) {
            return;
        }
        this.chatTodoListService.setTodos(this._currentSessionResource, []);
        this.hideWidget();
    }
    updateClearButtonState() {
        if (!this._currentSessionResource) {
            return;
        }
        const todoList = this.chatTodoListService.getTodos(this._currentSessionResource);
        const hasInProgressTask = todoList.some(todo => todo.status === 'in-progress');
        const isRequestInProgress = chatContextKeys_js_1.ChatContextKeys.requestInProgress.getValue(this.contextKeyService) ?? false;
        const shouldDisable = isRequestInProgress && hasInProgressTask;
        this.clearButton.enabled = !shouldDisable;
        // Update tooltip based on state
        if (shouldDisable) {
            this.clearButton.setTitle((0, nls_js_1.localize)('chat.todoList.clearButton.disabled', 'Cannot clear todos while a task is in progress'));
        }
        else {
            this.clearButton.setTitle((0, nls_js_1.localize)('chat.todoList.clearButton', 'Clear all todos'));
        }
    }
    updateTitleElement(titleElement, todoList) {
        titleElement.textContent = '';
        const completedCount = todoList.filter(todo => todo.status === 'completed').length;
        const totalCount = todoList.length;
        const inProgressTodos = todoList.filter(todo => todo.status === 'in-progress');
        const firstInProgressTodo = inProgressTodos.length > 0 ? inProgressTodos[0] : undefined;
        const notStartedTodos = todoList.filter(todo => todo.status === 'not-started');
        const firstNotStartedTodo = notStartedTodos.length > 0 ? notStartedTodos[0] : undefined;
        const currentTaskNumber = inProgressTodos.length > 0 ? completedCount + 1 : Math.max(1, completedCount);
        const expandButtonLabel = this._isExpanded
            ? (0, nls_js_1.localize)('chat.todoList.collapseButton', 'Collapse Todos')
            : (0, nls_js_1.localize)('chat.todoList.expandButton', 'Expand Todos');
        this.expandoButton.element.setAttribute('aria-label', expandButtonLabel);
        this.expandoButton.element.setAttribute('aria-expanded', this._isExpanded ? 'true' : 'false');
        if (this._isExpanded) {
            const titleText = dom.$('span');
            titleText.textContent = totalCount > 0 ?
                (0, nls_js_1.localize)('chat.todoList.titleWithCount', 'Todos ({0}/{1})', currentTaskNumber, totalCount) :
                (0, nls_js_1.localize)('chat.todoList.title', 'Todos');
            titleElement.appendChild(titleText);
        }
        else {
            // Show first in-progress todo, or if none, the first not-started todo
            const todoToShow = firstInProgressTodo || firstNotStartedTodo;
            if (todoToShow) {
                const icon = dom.$('.codicon');
                if (todoToShow === firstInProgressTodo) {
                    icon.classList.add('codicon-record');
                    icon.style.color = 'var(--vscode-charts-blue)';
                }
                else {
                    icon.classList.add('codicon-circle-outline');
                    icon.style.color = 'var(--vscode-foreground)';
                }
                icon.style.marginRight = '4px';
                icon.style.verticalAlign = 'middle';
                titleElement.appendChild(icon);
                const todoText = dom.$('span');
                todoText.textContent = (0, nls_js_1.localize)('chat.todoList.currentTask', '{0} ({1}/{2})', todoToShow.title, currentTaskNumber, totalCount);
                todoText.style.verticalAlign = 'middle';
                todoText.style.overflow = 'hidden';
                todoText.style.textOverflow = 'ellipsis';
                todoText.style.whiteSpace = 'nowrap';
                todoText.style.minWidth = '0';
                titleElement.appendChild(todoText);
            }
            // Show "Done" when all tasks are completed
            else if (completedCount > 0 && completedCount === totalCount) {
                const doneText = dom.$('span');
                doneText.textContent = (0, nls_js_1.localize)('chat.todoList.titleWithCount', 'Todos ({0}/{1})', totalCount, totalCount);
                doneText.style.verticalAlign = 'middle';
                titleElement.appendChild(doneText);
            }
        }
    }
    getStatusText(status) {
        switch (status) {
            case 'completed':
                return (0, nls_js_1.localize)('chat.todoList.status.completed', 'completed');
            case 'in-progress':
                return (0, nls_js_1.localize)('chat.todoList.status.inProgress', 'in progress');
            case 'not-started':
            default:
                return (0, nls_js_1.localize)('chat.todoList.status.notStarted', 'not started');
        }
    }
}
exports.ChatTodoListWidget = ChatTodoListWidget;
