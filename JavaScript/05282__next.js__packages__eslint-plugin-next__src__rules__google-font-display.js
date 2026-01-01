"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const define_rule_1 = require("../utils/define-rule");
const node_attributes_1 = __importDefault(require("../utils/node-attributes"));
const url = 'https://nextjs.org/docs/messages/google-font-display';
exports.default = (0, define_rule_1.defineRule)({
    meta: {
        docs: {
            description: 'Enforce font-display behavior with Google Fonts.',
            recommended: true,
            url,
        },
        type: 'problem',
        schema: [],
    },
    create(context) {
        return {
            JSXOpeningElement(node) {
                let message;
                if (node.name.name !== 'link') {
                    return;
                }
                const attributes = new node_attributes_1.default(node);
                if (!attributes.has('href') || !attributes.hasValue('href')) {
                    return;
                }
                const hrefValue = attributes.value('href');
                const isGoogleFont = typeof hrefValue === 'string' &&
                    hrefValue.startsWith('https://fonts.googleapis.com/css');
                if (isGoogleFont) {
                    const params = new URLSearchParams(hrefValue.split('?', 2)[1]);
                    const displayValue = params.get('display');
                    if (!params.has('display')) {
                        message =
                            'A font-display parameter is missing (adding `&display=optional` is recommended).';
                    }
                    else if (displayValue === 'auto' ||
                        displayValue === 'block' ||
                        displayValue === 'fallback') {
                        message = `${displayValue[0].toUpperCase() + displayValue.slice(1)} is not recommended.`;
                    }
                }
                if (message) {
                    context.report({
                        node,
                        message: `${message} See: ${url}`,
                    });
                }
            },
        };
    },
});
