"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGetRoutesTool = registerGetRoutesTool;
const mcp_telemetry_tracker_1 = require("../mcp-telemetry-tracker");
const entries_1 = require("../../../build/entries");
const find_page_file_1 = require("../../lib/find-page-file");
const page_types_1 = require("../../../lib/page-types");
const zod_1 = __importDefault(require("next/dist/compiled/zod"));
function registerGetRoutesTool(server, options) {
    server.registerTool('get_routes', {
        description: 'Get all routes that will become entry points in the Next.js application by scanning the filesystem. Returns routes grouped by router type (appRouter, pagesRouter). Dynamic segments appear as [param] or [...slug] patterns. API routes are included in their respective routers (e.g., /api/* routes from pages/ are in pagesRouter). Optional parameter: routerType ("app" | "pages") - filter by specific router type, omit to get all routes.',
        inputSchema: {
            routerType: zod_1.default.union([zod_1.default.literal('app'), zod_1.default.literal('pages')]).optional(),
        },
    }, async (request) => {
        // Track telemetry
        mcp_telemetry_tracker_1.mcpTelemetryTracker.recordToolCall('mcp/get_routes');
        try {
            const routerType = request.routerType === 'app' || request.routerType === 'pages'
                ? request.routerType
                : undefined;
            const routes = [];
            const { projectPath, nextConfig, pagesDir, appDir } = options;
            // Check if we have any directories to scan
            if (!pagesDir && !appDir) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: 'No pages or app directory found in the project.',
                        },
                    ],
                };
            }
            const isSrcDir = (pagesDir && pagesDir.includes('/src/')) ||
                (appDir && appDir.includes('/src/'));
            // Create valid file matcher for filtering
            const validFileMatcher = (0, find_page_file_1.createValidFileMatcher)(nextConfig.pageExtensions, appDir);
            // Collect and process App Router routes if requested
            if (appDir && (!routerType || routerType === 'app')) {
                try {
                    const { appPaths } = await (0, entries_1.collectAppFiles)(appDir, validFileMatcher);
                    if (appPaths.length > 0) {
                        const mappedAppPages = await (0, entries_1.createPagesMapping)({
                            pagePaths: appPaths,
                            isDev: true,
                            pagesType: page_types_1.PAGE_TYPES.APP,
                            pageExtensions: nextConfig.pageExtensions,
                            pagesDir,
                            appDir,
                            appDirOnly: pagesDir ? false : true,
                        });
                        const { appRoutes, appRouteHandlers } = (0, entries_1.processAppRoutes)(mappedAppPages, validFileMatcher, projectPath, isSrcDir || false);
                        // Add app page routes
                        for (const { route } of appRoutes) {
                            routes.push({
                                route,
                                type: 'app',
                            });
                        }
                        // Add app route handlers
                        for (const { route } of appRouteHandlers) {
                            routes.push({
                                route,
                                type: 'app',
                            });
                        }
                    }
                }
                catch (error) {
                    // Error collecting app routes - continue anyway
                }
            }
            // Collect and process Pages Router routes if requested
            if (pagesDir && (!routerType || routerType === 'pages')) {
                try {
                    const pagePaths = await (0, entries_1.collectPagesFiles)(pagesDir, validFileMatcher);
                    if (pagePaths.length > 0) {
                        const mappedPages = await (0, entries_1.createPagesMapping)({
                            pagePaths,
                            isDev: true,
                            pagesType: page_types_1.PAGE_TYPES.PAGES,
                            pageExtensions: nextConfig.pageExtensions,
                            pagesDir,
                            appDir,
                            appDirOnly: false,
                        });
                        const { pageRoutes, pageApiRoutes } = (0, entries_1.processPageRoutes)(mappedPages, projectPath, isSrcDir || false);
                        // Add page routes
                        for (const { route } of pageRoutes) {
                            routes.push({
                                route,
                                type: 'page',
                            });
                        }
                        // Add API routes (always included as part of pages router)
                        for (const { route } of pageApiRoutes) {
                            routes.push({
                                route,
                                type: 'api',
                            });
                        }
                    }
                }
                catch (error) {
                    // Error collecting pages routes - continue anyway
                }
            }
            if (routes.length === 0) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: 'No routes found in the project.',
                        },
                    ],
                };
            }
            // Group routes by router type
            const appRoutes = routes
                .filter((r) => r.type === 'app')
                .map((r) => r.route)
                .sort();
            const pageRoutes = routes
                .filter((r) => r.type === 'page' || r.type === 'api')
                .map((r) => r.route)
                .sort();
            // Format the output with grouped routes
            const output = {
                appRouter: appRoutes.length > 0 ? appRoutes : undefined,
                pagesRouter: pageRoutes.length > 0 ? pageRoutes : undefined,
            };
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(output, null, 2),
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
