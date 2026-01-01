"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnonymousSource = exports.NoSource = exports.HasSource = void 0;
const call_stack_frame_1 = require("./call-stack-frame");
const with_shadow_portal_1 = require("../../storybook/with-shadow-portal");
const meta = {
    component: call_stack_frame_1.CallStackFrame,
    parameters: {
        layout: 'fullscreen',
        backgrounds: {
            default: 'background-100-dark',
        },
        a11y: {
            config: {
                rules: [
                    {
                        id: 'color-contrast',
                        // Manual testing shows no violation.
                        // TODO: We might have setup more explicit backgrounds depending on theme.
                        enabled: false,
                    },
                ],
            },
        },
    },
    decorators: [with_shadow_portal_1.withShadowPortal],
};
exports.default = meta;
const frame = {
    originalCodeFrame: null,
    originalStackFrame: {
        file: './app/page.tsx',
        methodName: 'MyComponent',
        arguments: [],
        line1: 10,
        column1: 5,
        ignored: false,
    },
    sourceStackFrame: {
        file: './app/page.tsx',
        methodName: 'MyComponent',
        arguments: [],
        line1: 10,
        column1: 5,
    },
    error: false,
    reason: null,
    external: false,
    ignored: false,
};
exports.HasSource = {
    args: {
        frame: {
            ...frame,
            originalCodeFrame: 'export default function MyComponent() {',
        },
    },
};
exports.NoSource = {
    args: {
        frame,
    },
};
exports.AnonymousSource = {
    args: {
        frame: {
            ...frame,
            originalStackFrame: {
                ...frame.originalStackFrame,
                file: '<anonymous>',
            },
        },
    },
};
