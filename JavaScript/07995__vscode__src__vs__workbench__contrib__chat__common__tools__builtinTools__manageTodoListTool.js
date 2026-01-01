"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManageTodoListTool = exports.ManageTodoListToolData = exports.ManageTodoListToolToolId = exports.TodoListToolDescriptionFieldSettingId = exports.TodoListToolWriteOnlySettingId = void 0;
exports.createManageTodoListToolData = createManageTodoListToolData;
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const themables_js_1 = require("../../../../../../base/common/themables.js");
const languageModelToolsService_js_1 = require("../languageModelToolsService.js");
const nls_js_1 = require("../../../../../../nls.js");
const htmlContent_js_1 = require("../../../../../../base/common/htmlContent.js");
const chatUri_js_1 = require("../../model/chatUri.js");
exports.TodoListToolWriteOnlySettingId = 'chat.todoListTool.writeOnly';
exports.TodoListToolDescriptionFieldSettingId = 'chat.todoListTool.descriptionField';
exports.ManageTodoListToolToolId = 'manage_todo_list';
function createManageTodoListToolData(writeOnly, includeDescription = true) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const baseProperties = {
        todoList: {
            type: 'array',
            description: writeOnly
                ? 'Complete array of all todo items. Must include ALL items - both existing and new.'
                : 'Complete array of all todo items (required for write operation, ignored for read). Must include ALL items - both existing and new.',
            items: {
                type: 'object',
                properties: {
                    id: {
                        type: 'number',
                        description: 'Unique identifier for the todo. Use sequential numbers starting from 1.'
                    },
                    title: {
                        type: 'string',
                        description: 'Concise action-oriented todo label (3-7 words). Displayed in UI.'
                    },
                    ...(includeDescription && {
                        description: {
                            type: 'string',
                            description: 'Detailed context, requirements, or implementation notes. Include file paths, specific methods, or acceptance criteria.'
                        }
                    }),
                    status: {
                        type: 'string',
                        enum: ['not-started', 'in-progress', 'completed'],
                        description: 'not-started: Not begun | in-progress: Currently working (max 1) | completed: Fully finished with no blockers'
                    },
                },
                required: includeDescription ? ['id', 'title', 'description', 'status'] : ['id', 'title', 'status']
            }
        }
    };
    // Only require the full todoList when operating in write-only mode.
    // In read/write mode, the write path validates todoList at runtime, so it's not schema-required.
    const requiredFields = writeOnly ? ['todoList'] : [];
    if (!writeOnly) {
        baseProperties.operation = {
            type: 'string',
            enum: ['write', 'read'],
            description: 'write: Replace entire todo list with new content. read: Retrieve current todo list. ALWAYS provide complete list when writing - partial updates not supported.'
        };
        requiredFields.unshift('operation');
    }
    return {
        id: exports.ManageTodoListToolToolId,
        toolReferenceName: 'todo',
        legacyToolReferenceFullNames: ['todos'],
        canBeReferencedInPrompt: true,
        icon: themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.checklist.id),
        displayName: (0, nls_js_1.localize)('tool.manageTodoList.displayName', 'Manage and track todo items for task planning'),
        userDescription: (0, nls_js_1.localize)('tool.manageTodoList.userDescription', 'Manage and track todo items for task planning'),
        modelDescription: 'Manage a structured todo list to track progress and plan tasks throughout your coding session. Use this tool VERY frequently to ensure task visibility and proper planning.\n\nWhen to use this tool:\n- Complex multi-step work requiring planning and tracking\n- When user provides multiple tasks or requests (numbered/comma-separated)\n- After receiving new instructions that require multiple steps\n- BEFORE starting work on any todo (mark as in-progress)\n- IMMEDIATELY after completing each todo (mark completed individually)\n- When breaking down larger tasks into smaller actionable steps\n- To give users visibility into your progress and planning\n\nWhen NOT to use:\n- Single, trivial tasks that can be completed in one step\n- Purely conversational/informational requests\n- When just reading files or performing simple searches\n\nCRITICAL workflow:\n1. Plan tasks by writing todo list with specific, actionable items\n2. Mark ONE todo as in-progress before starting work\n3. Complete the work for that specific todo\n4. Mark that todo as completed IMMEDIATELY\n5. Move to next todo and repeat\n\nTodo states:\n- not-started: Todo not yet begun\n- in-progress: Currently working (limit ONE at a time)\n- completed: Finished successfully\n\nIMPORTANT: Mark todos completed as soon as they are done. Do not batch completions.',
        source: languageModelToolsService_js_1.ToolDataSource.Internal,
        inputSchema: {
            type: 'object',
            properties: baseProperties,
            required: requiredFields
        }
    };
}
exports.ManageTodoListToolData = createManageTodoListToolData(false);
class ManageTodoListTool extends lifecycle_js_1.Disposable {
    constructor(writeOnly, includeDescription, chatTodoListService, logService, telemetryService) {
        super();
        this.writeOnly = writeOnly;
        this.includeDescription = includeDescription;
        this.chatTodoListService = chatTodoListService;
        this.logService = logService;
        this.telemetryService = telemetryService;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async invoke(invocation, _countTokens, _progress, _token) {
        const args = invocation.parameters;
        // For: #263001 Use default sessionId
        const DEFAULT_TODO_SESSION_ID = 'default';
        const chatSessionId = invocation.context?.sessionId ?? args.chatSessionId ?? DEFAULT_TODO_SESSION_ID;
        this.logService.debug(`ManageTodoListTool: Invoking with options ${JSON.stringify(args)}`);
        try {
            // Determine operation: in writeOnly mode, always write; otherwise use args.operation
            const operation = this.writeOnly ? 'write' : args.operation;
            if (!operation) {
                return {
                    content: [{
                            kind: 'text',
                            value: 'Error: operation parameter is required'
                        }]
                };
            }
            if (operation === 'read') {
                return this.handleReadOperation(chatUri_js_1.LocalChatSessionUri.forSession(chatSessionId));
            }
            else if (operation === 'write') {
                return this.handleWriteOperation(args, chatUri_js_1.LocalChatSessionUri.forSession(chatSessionId));
            }
            else {
                return {
                    content: [{
                            kind: 'text',
                            value: 'Error: Unknown operation'
                        }]
                };
            }
        }
        catch (error) {
            const errorMessage = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
            return {
                content: [{
                        kind: 'text',
                        value: errorMessage
                    }]
            };
        }
    }
    async prepareToolInvocation(context, _token) {
        const args = context.parameters;
        // For: #263001 Use default sessionId
        const DEFAULT_TODO_SESSION_ID = 'default';
        const chatSessionId = context.chatSessionId ?? args.chatSessionId ?? DEFAULT_TODO_SESSION_ID;
        const currentTodoItems = this.chatTodoListService.getTodos(chatUri_js_1.LocalChatSessionUri.forSession(chatSessionId));
        let message;
        const operation = this.writeOnly ? 'write' : args.operation;
        switch (operation) {
            case 'write': {
                if (args.todoList) {
                    message = this.generatePastTenseMessage(currentTodoItems, args.todoList);
                }
                break;
            }
            case 'read': {
                message = (0, nls_js_1.localize)('todo.readOperation', "Read todo list");
                break;
            }
            default:
                break;
        }
        const items = args.todoList ?? currentTodoItems;
        const todoList = items.map(todo => ({
            id: todo.id.toString(),
            title: todo.title,
            description: todo.description || '',
            status: todo.status
        }));
        return {
            pastTenseMessage: new htmlContent_js_1.MarkdownString(message ?? (0, nls_js_1.localize)('todo.updatedList', "Updated todo list")),
            toolSpecificData: {
                kind: 'todoList',
                sessionId: chatSessionId,
                todoList: todoList
            }
        };
    }
    generatePastTenseMessage(currentTodos, newTodos) {
        // If no current todos, this is creating new ones
        if (currentTodos.length === 0) {
            return newTodos.length === 1
                ? (0, nls_js_1.localize)('todo.created.single', "Created 1 todo")
                : (0, nls_js_1.localize)('todo.created.multiple', "Created {0} todos", newTodos.length);
        }
        // Create map for easier comparison
        const currentTodoMap = new Map(currentTodos.map(todo => [todo.id, todo]));
        // Check for newly started todos (marked as in-progress) - highest priority
        const startedTodos = newTodos.filter(newTodo => {
            const currentTodo = currentTodoMap.get(newTodo.id);
            return currentTodo && currentTodo.status !== 'in-progress' && newTodo.status === 'in-progress';
        });
        if (startedTodos.length > 0) {
            const startedTodo = startedTodos[0]; // Should only be one in-progress at a time
            const totalTodos = newTodos.length;
            const currentPosition = newTodos.findIndex(todo => todo.id === startedTodo.id) + 1;
            return (0, nls_js_1.localize)('todo.starting', "Starting: *{0}* ({1}/{2})", startedTodo.title, currentPosition, totalTodos);
        }
        // Check for newly completed todos
        const completedTodos = newTodos.filter(newTodo => {
            const currentTodo = currentTodoMap.get(newTodo.id);
            return currentTodo && currentTodo.status !== 'completed' && newTodo.status === 'completed';
        });
        if (completedTodos.length > 0) {
            const completedTodo = completedTodos[0]; // Get the first completed todo for the message
            const totalTodos = newTodos.length;
            const currentPosition = newTodos.findIndex(todo => todo.id === completedTodo.id) + 1;
            return (0, nls_js_1.localize)('todo.completed', "Completed: *{0}* ({1}/{2})", completedTodo.title, currentPosition, totalTodos);
        }
        // Check for new todos added
        const addedTodos = newTodos.filter(newTodo => !currentTodoMap.has(newTodo.id));
        if (addedTodos.length > 0) {
            return addedTodos.length === 1
                ? (0, nls_js_1.localize)('todo.added.single', "Added 1 todo")
                : (0, nls_js_1.localize)('todo.added.multiple', "Added {0} todos", addedTodos.length);
        }
        // Default message for other updates
        return (0, nls_js_1.localize)('todo.updated', "Updated todo list");
    }
    handleRead(todoItems, sessionResource) {
        if (todoItems.length === 0) {
            return 'No todo list found.';
        }
        const markdownTaskList = this.formatTodoListAsMarkdownTaskList(todoItems);
        return `# Todo List\n\n${markdownTaskList}`;
    }
    handleReadOperation(chatSessionResource) {
        const todoItems = this.chatTodoListService.getTodos(chatSessionResource);
        const readResult = this.handleRead(todoItems, chatSessionResource);
        const statusCounts = this.calculateStatusCounts(todoItems);
        this.telemetryService.publicLog2('todoListToolInvoked', {
            operation: 'read',
            notStartedCount: statusCounts.notStartedCount,
            inProgressCount: statusCounts.inProgressCount,
            completedCount: statusCounts.completedCount,
            chatSessionId: (0, chatUri_js_1.chatSessionResourceToId)(chatSessionResource)
        });
        return {
            content: [{
                    kind: 'text',
                    value: readResult
                }]
        };
    }
    handleWriteOperation(args, chatSessionResource) {
        if (!args.todoList) {
            return {
                content: [{
                        kind: 'text',
                        value: 'Error: todoList is required for write operation'
                    }]
            };
        }
        const todoList = args.todoList.map((parsedTodo) => ({
            id: parsedTodo.id,
            title: parsedTodo.title,
            description: parsedTodo.description || '',
            status: parsedTodo.status
        }));
        const existingTodos = this.chatTodoListService.getTodos(chatSessionResource);
        const changes = this.calculateTodoChanges(existingTodos, todoList);
        this.chatTodoListService.setTodos(chatSessionResource, todoList);
        const statusCounts = this.calculateStatusCounts(todoList);
        // Build warnings
        const warnings = [];
        if (todoList.length < 3) {
            warnings.push('Warning: Small todo list (<3 items). This task might not need a todo list.');
        }
        else if (todoList.length > 10) {
            warnings.push('Warning: Large todo list (>10 items). Consider keeping the list focused and actionable.');
        }
        if (changes > 3) {
            warnings.push('Warning: Did you mean to update so many todos at the same time? Consider working on them one by one.');
        }
        this.telemetryService.publicLog2('todoListToolInvoked', {
            operation: 'write',
            notStartedCount: statusCounts.notStartedCount,
            inProgressCount: statusCounts.inProgressCount,
            completedCount: statusCounts.completedCount,
            chatSessionId: (0, chatUri_js_1.chatSessionResourceToId)(chatSessionResource)
        });
        return {
            content: [{
                    kind: 'text',
                    value: `Successfully wrote todo list${warnings.length ? '\n\n' + warnings.join('\n') : ''}`
                }],
            toolMetadata: {
                warnings: warnings
            }
        };
    }
    calculateStatusCounts(todos) {
        const notStartedCount = todos.filter(todo => todo.status === 'not-started').length;
        const inProgressCount = todos.filter(todo => todo.status === 'in-progress').length;
        const completedCount = todos.filter(todo => todo.status === 'completed').length;
        return { notStartedCount, inProgressCount, completedCount };
    }
    formatTodoListAsMarkdownTaskList(todoList) {
        if (todoList.length === 0) {
            return '';
        }
        return todoList.map(todo => {
            let checkbox;
            switch (todo.status) {
                case 'completed':
                    checkbox = '[x]';
                    break;
                case 'in-progress':
                    checkbox = '[-]';
                    break;
                case 'not-started':
                default:
                    checkbox = '[ ]';
                    break;
            }
            const lines = [`- ${checkbox} ${todo.title}`];
            if (this.includeDescription && todo.description && todo.description.trim()) {
                lines.push(`  - ${todo.description.trim()}`);
            }
            return lines.join('\n');
        }).join('\n');
    }
    calculateTodoChanges(oldList, newList) {
        // Assume arrays are equivalent in order; compare index-by-index
        let modified = 0;
        const minLen = Math.min(oldList.length, newList.length);
        for (let i = 0; i < minLen; i++) {
            const o = oldList[i];
            const n = newList[i];
            if (o.title !== n.title || (o.description ?? '') !== (n.description ?? '') || o.status !== n.status) {
                modified++;
            }
        }
        const added = Math.max(0, newList.length - oldList.length);
        const removed = Math.max(0, oldList.length - newList.length);
        const totalChanges = added + removed + modified;
        return totalChanges;
    }
}
exports.ManageTodoListTool = ManageTodoListTool;
