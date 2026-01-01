"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpTask = exports.McpServerRequestHandler = void 0;
const arrays_js_1 = require("../../../../base/common/arrays.js");
const assert_js_1 = require("../../../../base/common/assert.js");
const async_js_1 = require("../../../../base/common/async.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const event_js_1 = require("../../../../base/common/event.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const productService_js_1 = require("../../../../platform/product/common/productService.js");
const mcpTypes_js_1 = require("./mcpTypes.js");
const mcpTypesUtils_js_1 = require("./mcpTypesUtils.js");
const modelContextProtocol_js_1 = require("./modelContextProtocol.js");
/**
 * Request handler for communicating with an MCP server.
 *
 * Handles sending requests and receiving responses, with automatic
 * handling of ping requests and typed client request methods.
 */
class McpServerRequestHandler extends lifecycle_js_1.Disposable {
    set roots(roots) {
        if (!(0, arrays_js_1.equals)(this._roots, roots)) {
            this._roots = roots;
            if (this._hasAnnouncedRoots) {
                this.sendNotification({ method: 'notifications/roots/list_changed' });
                this._hasAnnouncedRoots = false;
            }
        }
    }
    get capabilities() {
        return this._serverInit.capabilities;
    }
    get serverInfo() {
        return this._serverInit.serverInfo;
    }
    get serverInstructions() {
        return this._serverInit.instructions;
    }
    /**
     * Connects to the MCP server and does the initialization handshake.
     * @throws MpcResponseError if the server fails to initialize.
     */
    static async create(instaService, opts, token) {
        const mcp = new McpServerRequestHandler(opts);
        const store = new lifecycle_js_1.DisposableStore();
        try {
            const timer = store.add(new async_js_1.IntervalTimer());
            timer.cancelAndSet(() => {
                opts.logger.info('Waiting for server to respond to `initialize` request...');
            }, 5000);
            await instaService.invokeFunction(async (accessor) => {
                const productService = accessor.get(productService_js_1.IProductService);
                const initialized = await mcp.sendRequest({
                    method: 'initialize',
                    params: {
                        protocolVersion: modelContextProtocol_js_1.MCP.LATEST_PROTOCOL_VERSION,
                        capabilities: {
                            roots: { listChanged: true },
                            sampling: opts.createMessageRequestHandler ? {} : undefined,
                            elicitation: opts.elicitationRequestHandler ? { form: {}, url: {} } : undefined,
                            tasks: {
                                list: {},
                                cancel: {},
                                requests: {
                                    sampling: opts.createMessageRequestHandler ? { createMessage: {} } : undefined,
                                    elicitation: opts.elicitationRequestHandler ? { create: {} } : undefined,
                                },
                            },
                        },
                        clientInfo: {
                            name: productService.nameLong,
                            version: productService.version,
                        }
                    }
                }, token);
                mcp._serverInit = initialized;
                mcp._sendLogLevelToServer(opts.logger.getLevel());
                mcp.sendNotification({
                    method: 'notifications/initialized'
                });
            });
            return mcp;
        }
        catch (e) {
            mcp.dispose();
            throw e;
        }
        finally {
            store.dispose();
        }
    }
    constructor({ launch, logger, createMessageRequestHandler, elicitationRequestHandler, requestLogLevel = log_js_1.LogLevel.Debug, taskManager, }) {
        super();
        this._nextRequestId = 1;
        this._pendingRequests = new Map();
        this._hasAnnouncedRoots = false;
        this._roots = [];
        // Event emitters for server notifications
        this._onDidReceiveCancelledNotification = this._register(new event_js_1.Emitter());
        this.onDidReceiveCancelledNotification = this._onDidReceiveCancelledNotification.event;
        this._onDidReceiveProgressNotification = this._register(new event_js_1.Emitter());
        this.onDidReceiveProgressNotification = this._onDidReceiveProgressNotification.event;
        this._onDidReceiveElicitationCompleteNotification = this._register(new event_js_1.Emitter());
        this.onDidReceiveElicitationCompleteNotification = this._onDidReceiveElicitationCompleteNotification.event;
        this._onDidChangeResourceList = this._register(new event_js_1.Emitter());
        this.onDidChangeResourceList = this._onDidChangeResourceList.event;
        this._onDidUpdateResource = this._register(new event_js_1.Emitter());
        this.onDidUpdateResource = this._onDidUpdateResource.event;
        this._onDidChangeToolList = this._register(new event_js_1.Emitter());
        this.onDidChangeToolList = this._onDidChangeToolList.event;
        this._onDidChangePromptList = this._register(new event_js_1.Emitter());
        this.onDidChangePromptList = this._onDidChangePromptList.event;
        this._launch = launch;
        this.logger = logger;
        this._requestLogLevel = requestLogLevel;
        this._createMessageRequestHandler = createMessageRequestHandler;
        this._elicitationRequestHandler = elicitationRequestHandler;
        this._taskManager = taskManager;
        // Attach this handler to the task manager
        this._taskManager.setHandler(this);
        this._register(this._taskManager.onDidUpdateTask(task => {
            this.send({
                jsonrpc: modelContextProtocol_js_1.MCP.JSONRPC_VERSION,
                method: 'notifications/tasks/status',
                params: task
            });
        }));
        this._register((0, lifecycle_js_1.toDisposable)(() => this._taskManager.setHandler(undefined)));
        this._register(launch.onDidReceiveMessage(message => this.handleMessage(message)));
        this._register((0, observable_js_1.autorun)(reader => {
            const state = launch.state.read(reader).state;
            // the handler will get disposed when the launch stops, but if we're still
            // create()'ing we need to make sure to cancel the initialize request.
            if (state === mcpTypes_js_1.McpConnectionState.Kind.Error || state === mcpTypes_js_1.McpConnectionState.Kind.Stopped) {
                this.cancelAllRequests();
            }
        }));
        // Listen for log level changes and forward them to the MCP server
        this._register(logger.onDidChangeLogLevel((logLevel) => {
            this._sendLogLevelToServer(logLevel);
        }));
    }
    /**
     * Send a client request to the server and return the response.
     *
     * @param request The request to send
     * @param token Cancellation token
     * @param timeoutMs Optional timeout in milliseconds
     * @returns A promise that resolves with the response
     */
    async sendRequest(request, token = cancellation_js_1.CancellationToken.None) {
        if (this._store.isDisposed) {
            return Promise.reject(new errors_js_1.CancellationError());
        }
        const id = this._nextRequestId++;
        // Create the full JSON-RPC request
        const jsonRpcRequest = {
            jsonrpc: modelContextProtocol_js_1.MCP.JSONRPC_VERSION,
            id,
            ...request
        };
        const promise = new async_js_1.DeferredPromise();
        // Store the pending request
        this._pendingRequests.set(id, { promise });
        // Set up cancellation
        const cancelListener = token.onCancellationRequested(() => {
            if (!promise.isSettled) {
                this._pendingRequests.delete(id);
                this.sendNotification({ method: 'notifications/cancelled', params: { requestId: id } });
                promise.cancel();
            }
            cancelListener.dispose();
        });
        // Send the request
        this.send(jsonRpcRequest);
        const ret = promise.p.finally(() => {
            cancelListener.dispose();
            this._pendingRequests.delete(id);
        });
        return ret;
    }
    send(mcp) {
        if ((0, log_js_1.canLog)(this.logger.getLevel(), this._requestLogLevel)) { // avoid building the string if we don't need to
            (0, log_js_1.log)(this.logger, this._requestLogLevel, `[editor -> server] ${JSON.stringify(mcp)}`);
        }
        this._launch.send(mcp);
    }
    /**
     * Handles paginated requests by making multiple requests until all items are retrieved.
     *
     * @param method The method name to call
     * @param getItems Function to extract the array of items from a result
     * @param initialParams Initial parameters
     * @param token Cancellation token
     * @returns Promise with all items combined
     */
    async *sendRequestPaginated(method, getItems, initialParams, token = cancellation_js_1.CancellationToken.None) {
        let nextCursor = undefined;
        do {
            const params = {
                ...initialParams,
                cursor: nextCursor
            };
            const result = await this.sendRequest({ method, params }, token);
            yield getItems(result);
            nextCursor = result.nextCursor;
        } while (nextCursor !== undefined && !token.isCancellationRequested);
    }
    sendNotification(notification) {
        this.send({ ...notification, jsonrpc: modelContextProtocol_js_1.MCP.JSONRPC_VERSION });
    }
    /**
     * Handle incoming messages from the server
     */
    handleMessage(message) {
        if ((0, log_js_1.canLog)(this.logger.getLevel(), this._requestLogLevel)) { // avoid building the string if we don't need to
            (0, log_js_1.log)(this.logger, this._requestLogLevel, `[server -> editor] ${JSON.stringify(message)}`);
        }
        // Handle responses to our requests
        if ('id' in message) {
            if ('result' in message) {
                this.handleResult(message);
            }
            else if ('error' in message) {
                this.handleError(message);
            }
        }
        // Handle requests from the server
        if ('method' in message) {
            if ('id' in message) {
                this.handleServerRequest(message);
            }
            else {
                this.handleServerNotification(message);
            }
        }
    }
    /**
     * Handle successful responses
     */
    handleResult(response) {
        const request = this._pendingRequests.get(response.id);
        if (request) {
            this._pendingRequests.delete(response.id);
            request.promise.complete(response.result);
        }
    }
    /**
     * Handle error responses
     */
    handleError(response) {
        const request = this._pendingRequests.get(response.id);
        if (request) {
            this._pendingRequests.delete(response.id);
            request.promise.error(new mcpTypes_js_1.MpcResponseError(response.error.message, response.error.code, response.error.data));
        }
    }
    /**
     * Handle incoming server requests
     */
    async handleServerRequest(request) {
        try {
            let response;
            if (request.method === 'ping') {
                response = this.handlePing(request);
            }
            else if (request.method === 'roots/list') {
                response = this.handleRootsList(request);
            }
            else if (request.method === 'sampling/createMessage' && this._createMessageRequestHandler) {
                // Check if this is a task-augmented request
                if (request.params.task) {
                    const taskResult = this._taskManager.createTask(request.params.task.ttl ?? null, (token) => this._createMessageRequestHandler(request.params, token));
                    taskResult._meta ?? (taskResult._meta = {});
                    taskResult._meta['io.modelcontextprotocol/related-task'] = { taskId: taskResult.task.taskId };
                    response = taskResult;
                }
                else {
                    response = await this._createMessageRequestHandler(request.params);
                }
            }
            else if (request.method === 'elicitation/create' && this._elicitationRequestHandler) {
                // Check if this is a task-augmented request
                if (request.params.task) {
                    const taskResult = this._taskManager.createTask(request.params.task.ttl ?? null, (token) => this._elicitationRequestHandler(request.params, token));
                    taskResult._meta ?? (taskResult._meta = {});
                    taskResult._meta['io.modelcontextprotocol/related-task'] = { taskId: taskResult.task.taskId };
                    response = taskResult;
                }
                else {
                    response = await this._elicitationRequestHandler(request.params);
                }
            }
            else if (request.method === 'tasks/get') {
                response = this._taskManager.getTask(request.params.taskId);
            }
            else if (request.method === 'tasks/result') {
                response = await this._taskManager.getTaskResult(request.params.taskId);
            }
            else if (request.method === 'tasks/cancel') {
                response = this._taskManager.cancelTask(request.params.taskId);
            }
            else if (request.method === 'tasks/list') {
                response = this._taskManager.listTasks();
            }
            else {
                throw mcpTypes_js_1.McpError.methodNotFound(request.method);
            }
            this.respondToRequest(request, response);
        }
        catch (e) {
            if (!(e instanceof mcpTypes_js_1.McpError)) {
                this.logger.error(`Error handling request ${request.method}:`, e);
                e = mcpTypes_js_1.McpError.unknown(e);
            }
            const errorResponse = {
                jsonrpc: modelContextProtocol_js_1.MCP.JSONRPC_VERSION,
                id: request.id,
                error: {
                    code: e.code,
                    message: e.message,
                    data: e.data,
                }
            };
            this.send(errorResponse);
        }
    }
    /**
     * Handle incoming server notifications
     */
    handleServerNotification(request) {
        switch (request.method) {
            case 'notifications/message':
                return this.handleLoggingNotification(request);
            case 'notifications/cancelled':
                this._onDidReceiveCancelledNotification.fire(request);
                return this.handleCancelledNotification(request);
            case 'notifications/progress':
                this._onDidReceiveProgressNotification.fire(request);
                return;
            case 'notifications/resources/list_changed':
                this._onDidChangeResourceList.fire();
                return;
            case 'notifications/resources/updated':
                this._onDidUpdateResource.fire(request);
                return;
            case 'notifications/tools/list_changed':
                this._onDidChangeToolList.fire();
                return;
            case 'notifications/prompts/list_changed':
                this._onDidChangePromptList.fire();
                return;
            case 'notifications/elicitation/complete':
                this._onDidReceiveElicitationCompleteNotification.fire(request);
                return;
            case 'notifications/tasks/status':
                this._taskManager.getClientTask(request.params.taskId)?.onDidUpdateState(request.params);
                return;
            default:
                (0, assert_js_1.softAssertNever)(request);
        }
    }
    handleCancelledNotification(request) {
        if (request.params.requestId) {
            const pendingRequest = this._pendingRequests.get(request.params.requestId);
            if (pendingRequest) {
                this._pendingRequests.delete(request.params.requestId);
                pendingRequest.promise.cancel();
            }
        }
    }
    handleLoggingNotification(request) {
        let contents = typeof request.params.data === 'string' ? request.params.data : JSON.stringify(request.params.data);
        if (request.params.logger) {
            contents = `${request.params.logger}: ${contents}`;
        }
        switch (request.params?.level) {
            case 'debug':
                this.logger.debug(contents);
                break;
            case 'info':
            case 'notice':
                this.logger.info(contents);
                break;
            case 'warning':
                this.logger.warn(contents);
                break;
            case 'error':
            case 'critical':
            case 'alert':
            case 'emergency':
                this.logger.error(contents);
                break;
            default:
                this.logger.info(contents);
                break;
        }
    }
    /**
     * Send a generic response to a request
     */
    respondToRequest(request, result) {
        const response = {
            jsonrpc: modelContextProtocol_js_1.MCP.JSONRPC_VERSION,
            id: request.id,
            result
        };
        this.send(response);
    }
    /**
     * Send a response to a ping request
     */
    handlePing(_request) {
        return {};
    }
    /**
     * Send a response to a roots/list request
     */
    handleRootsList(_request) {
        this._hasAnnouncedRoots = true;
        return { roots: this._roots };
    }
    cancelAllRequests() {
        this._pendingRequests.forEach(pending => pending.promise.cancel());
        this._pendingRequests.clear();
    }
    dispose() {
        this.cancelAllRequests();
        super.dispose();
    }
    /**
     * Forwards log level changes to the MCP server if it supports logging
     */
    async _sendLogLevelToServer(logLevel) {
        try {
            // Only send if the server supports logging capabilities
            if (!this.capabilities.logging) {
                return;
            }
            await this.setLevel({ level: mapLogLevelToMcp(logLevel) });
        }
        catch (error) {
            this.logger.error(`Failed to set MCP server log level: ${error}`);
        }
    }
    /**
     * Send an initialize request
     */
    initialize(params, token) {
        return this.sendRequest({ method: 'initialize', params }, token);
    }
    /**
     * List available resources
     */
    listResources(params, token) {
        return iterator_js_1.Iterable.asyncToArrayFlat(this.listResourcesIterable(params, token));
    }
    /**
     * List available resources (iterable)
     */
    listResourcesIterable(params, token) {
        return this.sendRequestPaginated('resources/list', result => result.resources, params, token);
    }
    /**
     * Read a specific resource
     */
    readResource(params, token) {
        return this.sendRequest({ method: 'resources/read', params }, token);
    }
    /**
     * List available resource templates
     */
    listResourceTemplates(params, token) {
        return iterator_js_1.Iterable.asyncToArrayFlat(this.sendRequestPaginated('resources/templates/list', result => result.resourceTemplates, params, token));
    }
    /**
     * Subscribe to resource updates
     */
    subscribe(params, token) {
        return this.sendRequest({ method: 'resources/subscribe', params }, token);
    }
    /**
     * Unsubscribe from resource updates
     */
    unsubscribe(params, token) {
        return this.sendRequest({ method: 'resources/unsubscribe', params }, token);
    }
    /**
     * List available prompts
     */
    listPrompts(params, token) {
        return iterator_js_1.Iterable.asyncToArrayFlat(this.sendRequestPaginated('prompts/list', result => result.prompts, params, token));
    }
    /**
     * Get a specific prompt
     */
    getPrompt(params, token) {
        return this.sendRequest({ method: 'prompts/get', params }, token);
    }
    /**
     * List available tools
     */
    listTools(params, token) {
        return iterator_js_1.Iterable.asyncToArrayFlat(this.sendRequestPaginated('tools/list', result => result.tools, params, token));
    }
    /**
     * Call a specific tool. Supports tasks automatically if `task` is set on the request.
     */
    async callTool(params, token) {
        const response = await this.sendRequest({ method: 'tools/call', params }, token);
        if ((0, mcpTypesUtils_js_1.isTaskResult)(response)) {
            const task = new McpTask(response.task, token);
            this._taskManager.adoptClientTask(task);
            task.setHandler(this);
            return task.result.finally(() => {
                this._taskManager.abandonClientTask(task.id);
            });
        }
        return response;
    }
    /**
     * Set the logging level
     */
    setLevel(params, token) {
        return this.sendRequest({ method: 'logging/setLevel', params }, token);
    }
    /**
     * Find completions for an argument
     */
    complete(params, token) {
        return this.sendRequest({ method: 'completion/complete', params }, token);
    }
    /**
     * Get task status
     */
    getTask(params, token) {
        return this.sendRequest({ method: 'tasks/get', params }, token);
    }
    /**
     * Get task result
     */
    getTaskResult(params, token) {
        return this.sendRequest({ method: 'tasks/result', params }, token);
    }
    /**
     * Cancel a task
     */
    cancelTask(params, token) {
        return this.sendRequest({ method: 'tasks/cancel', params }, token);
    }
    /**
     * List all tasks
     */
    listTasks(params, token) {
        return iterator_js_1.Iterable.asyncToArrayFlat(this.sendRequestPaginated('tasks/list', result => result.tasks, params, token));
    }
}
exports.McpServerRequestHandler = McpServerRequestHandler;
function isTaskInTerminalState(task) {
    return task.status === 'completed' || task.status === 'failed' || task.status === 'cancelled';
}
/**
 * Implementation of a task that handles polling, status notifications, and handler reconnections. It implements the task polling loop internally and can also be
 * updated externally via `onDidUpdateState`, when notifications are received
 * for example.
 * @internal
 */
class McpTask extends lifecycle_js_1.Disposable {
    get result() {
        return this.promise.p;
    }
    get id() {
        return this._task.taskId;
    }
    constructor(_task, _token = cancellation_js_1.CancellationToken.None) {
        super();
        this._task = _task;
        this.promise = new async_js_1.DeferredPromise();
        this._handler = (0, observable_js_1.observableValue)('mcpTaskHandler', undefined);
        const expiresAt = _task.ttl ? (Date.now() + _task.ttl) : undefined;
        this._lastTaskState = (0, observable_js_1.observableValue)('lastTaskState', this._task);
        const store = this._register(new lifecycle_js_1.DisposableStore());
        // Handle external cancellation token
        if (_token.isCancellationRequested) {
            this._lastTaskState.set({ ...this._task, status: 'cancelled' }, undefined);
        }
        else {
            store.add(_token.onCancellationRequested(() => {
                const current = this._lastTaskState.get();
                if (!isTaskInTerminalState(current)) {
                    this._lastTaskState.set({ ...current, status: 'cancelled' }, undefined);
                }
            }));
        }
        // Handle TTL expiration with an explicit timeout
        if (expiresAt) {
            const ttlTimeout = expiresAt - Date.now();
            if (ttlTimeout <= 0) {
                this._lastTaskState.set({ ...this._task, status: 'cancelled', statusMessage: 'Task timed out.' }, undefined);
            }
            else {
                store.add((0, async_js_1.disposableTimeout)(() => {
                    const current = this._lastTaskState.get();
                    if (!isTaskInTerminalState(current)) {
                        this._lastTaskState.set({ ...current, status: 'cancelled', statusMessage: 'Task timed out.' }, undefined);
                    }
                }, ttlTimeout));
            }
        }
        // A `tasks/result` call triggered by an input_required state.
        const inputRequiredLookup = (0, observable_js_1.observableValue)('activeResultLookup', undefined);
        // 1. Poll for task updates when the task isn't in a terminal state
        store.add((0, observable_js_1.autorun)(reader => {
            const current = this._lastTaskState.read(reader);
            if (isTaskInTerminalState(current)) {
                return;
            }
            // When a task goes into the input_required state, by spec we should call
            // `tasks/result` which can return an SSE stream of task updates. No need
            // to poll while such a lookup is going on, but once it resolves we should
            // clear and update our state.
            const lookup = inputRequiredLookup.read(reader);
            if (lookup) {
                const result = lookup.promiseResult.read(reader);
                return (0, observable_js_1.transaction)(tx => {
                    if (!result) {
                        // still ongoing
                    }
                    else if (result.data) {
                        inputRequiredLookup.set(undefined, tx);
                        this._lastTaskState.set(result.data, tx);
                    }
                    else {
                        inputRequiredLookup.set(undefined, tx);
                        if (result.error instanceof mcpTypes_js_1.McpError && result.error.code === modelContextProtocol_js_1.MCP.INVALID_PARAMS) {
                            this._lastTaskState.set({ ...current, status: 'cancelled' }, undefined);
                        }
                        else {
                            // Maybe a connection error -- start polling again
                            this._lastTaskState.set({ ...current, status: 'working' }, undefined);
                        }
                    }
                });
            }
            const handler = this._handler.read(reader);
            if (!handler) {
                return;
            }
            const pollInterval = _task.pollInterval ?? 2000;
            const cts = new cancellation_js_1.CancellationTokenSource(_token);
            reader.store.add((0, lifecycle_js_1.toDisposable)(() => cts.dispose(true)));
            reader.store.add((0, async_js_1.disposableTimeout)(() => {
                handler.getTask({ taskId: current.taskId }, cts.token)
                    .catch((e) => {
                    if (e instanceof mcpTypes_js_1.McpError && e.code === modelContextProtocol_js_1.MCP.INVALID_PARAMS) {
                        return { ...current, status: 'cancelled' };
                    }
                    else {
                        return { ...current }; // errors are already logged, keep in current state
                    }
                })
                    .then(r => {
                    if (r && !cts.token.isCancellationRequested) {
                        this._lastTaskState.set(r, undefined);
                    }
                });
            }, pollInterval));
        }));
        // 2. Get the result once it's available (or propagate errors). Trigger
        // input_required handling as needed. Only react when the status itself changes.
        const lastStatus = this._lastTaskState.map(task => task.status);
        store.add((0, observable_js_1.autorun)(reader => {
            const status = lastStatus.read(reader);
            if (status === 'failed') {
                const current = this._lastTaskState.read(undefined);
                this.promise.error(new Error(`Task ${current.taskId} failed: ${current.statusMessage ?? 'unknown error'}`));
                store.dispose();
            }
            else if (status === 'cancelled') {
                this.promise.cancel();
                store.dispose();
            }
            else if (status === 'input_required') {
                const handler = this._handler.read(reader);
                if (handler) {
                    const current = this._lastTaskState.read(undefined);
                    const cts = new cancellation_js_1.CancellationTokenSource(_token);
                    reader.store.add((0, lifecycle_js_1.toDisposable)(() => cts.dispose(true)));
                    inputRequiredLookup.set(new observable_js_1.ObservablePromise(handler.getTask({ taskId: current.taskId }, cts.token)), undefined);
                }
            }
            else if (status === 'completed') {
                const handler = this._handler.read(reader);
                if (handler) {
                    this.promise.settleWith(handler.getTaskResult({ taskId: _task.taskId }, _token));
                    store.dispose();
                }
            }
            else if (status === 'working') {
                // no-op
            }
            else {
                (0, assert_js_1.softAssertNever)(status);
            }
        }));
    }
    onDidUpdateState(task) {
        this._lastTaskState.set(task, undefined);
    }
    setHandler(handler) {
        this._handler.set(handler, undefined);
    }
}
exports.McpTask = McpTask;
/**
 * Maps VSCode LogLevel to MCP LoggingLevel
 */
function mapLogLevelToMcp(logLevel) {
    switch (logLevel) {
        case log_js_1.LogLevel.Trace:
            return 'debug'; // MCP doesn't have trace, use debug
        case log_js_1.LogLevel.Debug:
            return 'debug';
        case log_js_1.LogLevel.Info:
            return 'info';
        case log_js_1.LogLevel.Warning:
            return 'warning';
        case log_js_1.LogLevel.Error:
            return 'error';
        case log_js_1.LogLevel.Off:
            return 'emergency'; // MCP doesn't have off, use emergency
        default:
            return (0, assert_js_1.assertNever)(logLevel); // Off and other levels are not supported
    }
}
