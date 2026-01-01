"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGetErrorsTool = registerGetErrorsTool;
exports.handleErrorStateResponse = handleErrorStateResponse;
const hot_reloader_types_1 = require("../../dev/hot-reloader-types");
const format_errors_1 = require("./utils/format-errors");
const browser_communication_1 = require("./utils/browser-communication");
const next_instance_error_state_1 = require("./next-instance-error-state");
const mcp_telemetry_tracker_1 = require("../mcp-telemetry-tracker");
function registerGetErrorsTool(server, sendHmrMessage, getActiveConnectionCount) {
    server.registerTool('get_errors', {
        description: 'Get the current error state from the Next.js dev server, including Next.js global errors (e.g., next.config validation), browser runtime errors, and build errors with source-mapped stack traces',
        inputSchema: {},
    }, async (_request) => {
        // Track telemetry
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_errors');
        try {
            const connectionCount = getActiveConnectionCount();
            if (connectionCount === 0) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: 'No browser sessions connected. Please open your application in a browser to retrieve error state.',
                        },
                    ],
                };
            }
            const responses = await (0, browser_communication_1.createBrowserRequest)(hot_reloader_types_1.HMR_MESSAGE_SENT_TO_BROWSER.REQUEST_CURRENT_ERROR_STATE, sendHmrMessage, getActiveConnectionCount, browser_communication_1.DEFAULT_BROWSER_REQUEST_TIMEOUT_MS);
            // The error state for each route
            // key is the route path, value is the error state
            const routesErrorState = new Map();
            for (const response of responses) {
                if (response.data) {
                    routesErrorState.set(response.url, response.data);
                }
            }
            const hasRouteErrors = Array.from(routesErrorState.values()).some((state) => state.errors.length > 0 || !!state.buildError);
            const hasInstanceErrors = next_instance_error_state_1.NextInstanceErrorState.nextConfig.length > 0;
            if (!hasRouteErrors && !hasInstanceErrors) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: responses.length === 0
                                ? 'No browser sessions responded.'
                                : `No errors detected in ${responses.length} browser session(s).`,
                        },
                    ],
                };
            }
            const output = await (0, format_errors_1.formatErrors)(routesErrorState, next_instance_error_state_1.NextInstanceErrorState);
            return {
                content: [
                    {
                        type: 'text',
                        text: output,
                    },
                ],
            };
        }
        catch (error) {
            return {
                content: [
                    {
                        type: 'text',
                        text: `Error: ${error instanceof Error ? error.message : String(error)}`,
                    },
                ],
            };
        }
    });
}
// Browser will first receive an HMR message from server to send back its error state.
// The actual state is sent back in a subsequent HMR message, which is handled by this function
// on the server.
function handleErrorStateResponse(requestId, errorState, url) {
    (0, browser_communication_1.handleBrowserPageResponse)(requestId, errorState, url || '');
}
