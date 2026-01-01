"use strict";
/**
 * Shared utilities for MCP tools that communicate with the browser.
 * This module provides a common infrastructure for request-response
 * communication between MCP endpoints and browser sessions via HMR.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_BROWSER_REQUEST_TIMEOUT_MS = void 0;
exports.createBrowserRequest = createBrowserRequest;
exports.handleBrowserPageResponse = handleBrowserPageResponse;
const nanoid_1 = require("next/dist/compiled/nanoid");
exports.DEFAULT_BROWSER_REQUEST_TIMEOUT_MS = 5000;
const pendingRequests = new Map();
function createBrowserRequest(messageType, sendHmrMessage, getActiveConnectionCount, timeoutMs) {
    const connectionCount = getActiveConnectionCount();
    if (connectionCount === 0) {
        return Promise.resolve([]);
    }
    const requestId = `mcp-${messageType}-${(0, nanoid_1.nanoid)()}`;
    const responsePromise = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            const pending = pendingRequests.get(requestId);
            if (pending && pending.responses.length > 0) {
                resolve(pending.responses);
            }
            else {
                reject(new Error(`Timeout waiting for response from frontend. The browser may not be responding to HMR messages.`));
            }
            pendingRequests.delete(requestId);
        }, timeoutMs);
        pendingRequests.set(requestId, {
            responses: [],
            expectedCount: connectionCount,
            resolve: resolve,
            reject,
            timeout,
        });
    });
    sendHmrMessage({
        type: messageType,
        requestId,
    });
    return responsePromise;
}
function handleBrowserPageResponse(requestId, data, url) {
    if (!url) {
        throw new Error('URL is required in MCP browser response. This is a bug in Next.js.');
    }
    const pending = pendingRequests.get(requestId);
    if (pending) {
        pending.responses.push({ url, data });
        if (pending.responses.length >= pending.expectedCount) {
            clearTimeout(pending.timeout);
            pending.resolve(pending.responses);
            pendingRequests.delete(requestId);
        }
    }
}
