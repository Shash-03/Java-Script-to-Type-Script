"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactNode = exports.SuperLongString = exports.LongString = exports.ShortString = void 0;
const error_message_1 = require("./error-message");
const with_shadow_portal_1 = require("../../../storybook/with-shadow-portal");
const meta = {
    component: error_message_1.ErrorMessage,
    parameters: {
        layout: 'fullscreen',
        backgrounds: {
            default: 'background-100-light',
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
exports.ShortString = {
    args: {
        errorMessage: 'A simple error message',
    },
};
exports.LongString = {
    args: {
        errorMessage: `
    Lorem ipsum dolor sit amet consectetur.
    Aliquet nulla ut fames eu posuere leo.
    Sed dolor lacus sit risus diam aliquam augue.
    Amet dictum donec scelerisque morbi aliquam volutpat.
    Sit nec sit faucibus elit id ultrices est.
    Nunc elementum fames at mattis nisi.
    Quisque lectus nec ultrices morbi aliquam vestibulum.
    Tempor quis volutpat urna proin.
    `,
    },
};
exports.SuperLongString = {
    args: {
        errorMessage: 'Lorem ipsum dolor sit, amet consectetur adipisicing elit. Praesentium molestiae, perspiciatis earum labore repudiandae aliquid atque soluta ullam. Quidem provident non at. Reprehenderit similique harum recusandae id est dolore temporibus!\n'.repeat(30),
    },
};
exports.ReactNode = {
    args: {
        errorMessage: (<span>
        An error message with <strong>formatted</strong> content
      </span>),
    },
};
