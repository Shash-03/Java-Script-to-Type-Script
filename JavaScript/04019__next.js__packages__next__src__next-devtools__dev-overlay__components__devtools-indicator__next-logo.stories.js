"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompilingWithError = exports.WithMultipleErrors = exports.WithSingleError = exports.CacheDisabled = exports.Prerendering = exports.Rendering = exports.Compiling = exports.Idle = void 0;
const next_logo_1 = require("./next-logo");
const with_shadow_portal_1 = require("../../storybook/with-shadow-portal");
const with_dev_overlay_contexts_1 = require("../../storybook/with-dev-overlay-contexts");
const meta = {
    component: next_logo_1.NextLogo,
    parameters: {
        layout: 'centered',
    },
    args: {
        'aria-label': 'Open Next.js DevTools',
        onTriggerClick: () => console.log('Logo clicked'),
    },
    decorators: [
        (Story) => (<div style={{ padding: '2rem' }}>
        <Story />
      </div>),
        with_shadow_portal_1.withShadowPortal,
    ],
};
exports.default = meta;
exports.Idle = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 0,
            state: {
                buildingIndicator: false,
                renderingIndicator: false,
                cacheIndicator: 'ready',
            },
        }),
    ],
};
exports.Compiling = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 0,
            state: {
                buildingIndicator: true,
                renderingIndicator: false,
                cacheIndicator: 'ready',
            },
        }),
    ],
};
exports.Rendering = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 0,
            state: {
                buildingIndicator: false,
                renderingIndicator: true,
                cacheIndicator: 'ready',
            },
        }),
    ],
};
exports.Prerendering = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 0,
            state: {
                buildingIndicator: false,
                renderingIndicator: false,
                cacheIndicator: 'filling',
            },
        }),
    ],
};
exports.CacheDisabled = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 0,
            state: {
                buildingIndicator: false,
                renderingIndicator: true,
                cacheIndicator: 'bypass',
            },
        }),
    ],
};
exports.WithSingleError = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 1,
            state: {
                buildingIndicator: false,
                renderingIndicator: false,
                cacheIndicator: 'ready',
            },
        }),
    ],
};
exports.WithMultipleErrors = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 5,
            state: {
                buildingIndicator: false,
                renderingIndicator: false,
                cacheIndicator: 'ready',
            },
        }),
    ],
};
exports.CompilingWithError = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            totalErrorCount: 1,
            state: {
                buildingIndicator: true,
                renderingIndicator: false,
                cacheIndicator: 'ready',
            },
        }),
    ],
};
