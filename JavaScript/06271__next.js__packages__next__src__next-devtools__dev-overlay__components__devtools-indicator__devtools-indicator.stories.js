"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MultipleErrors = exports.SingleError = exports.Default = void 0;
const devtools_indicator_1 = require("./devtools-indicator");
const with_shadow_portal_1 = require("../../storybook/with-shadow-portal");
const with_dev_overlay_contexts_1 = require("../../storybook/with-dev-overlay-contexts");
const shared_1 = require("../../shared");
const meta = {
    component: devtools_indicator_1.DevToolsIndicator,
    parameters: {
        layout: 'centered',
    },
    argTypes: {},
    decorators: [
        with_shadow_portal_1.withShadowPortal,
        // Test for high z-index
        (Story) => (<div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(230,240,255,0.8) 0%, rgba(200,220,255,0.6) 100%)',
            }}>
        <Story />
      </div>),
    ],
};
const state = {
    ...shared_1.INITIAL_OVERLAY_STATE,
    routerType: 'app',
    isErrorOverlayOpen: false,
};
exports.default = meta;
exports.Default = {};
exports.SingleError = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            state,
            totalErrorCount: 1,
        }),
    ],
};
exports.MultipleErrors = {
    decorators: [
        (0, with_dev_overlay_contexts_1.withDevOverlayContexts)({
            state,
            totalErrorCount: 3,
        }),
    ],
};
