"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.configs = exports.rules = void 0;
const google_font_display_1 = __importDefault(require("./rules/google-font-display"));
const google_font_preconnect_1 = __importDefault(require("./rules/google-font-preconnect"));
const inline_script_id_1 = __importDefault(require("./rules/inline-script-id"));
const next_script_for_ga_1 = __importDefault(require("./rules/next-script-for-ga"));
const no_assign_module_variable_1 = __importDefault(require("./rules/no-assign-module-variable"));
const no_async_client_component_1 = __importDefault(require("./rules/no-async-client-component"));
const no_before_interactive_script_outside_document_1 = __importDefault(require("./rules/no-before-interactive-script-outside-document"));
const no_css_tags_1 = __importDefault(require("./rules/no-css-tags"));
const no_document_import_in_page_1 = __importDefault(require("./rules/no-document-import-in-page"));
const no_duplicate_head_1 = __importDefault(require("./rules/no-duplicate-head"));
const no_head_element_1 = __importDefault(require("./rules/no-head-element"));
const no_head_import_in_document_1 = __importDefault(require("./rules/no-head-import-in-document"));
const no_html_link_for_pages_1 = __importDefault(require("./rules/no-html-link-for-pages"));
const no_img_element_1 = __importDefault(require("./rules/no-img-element"));
const no_page_custom_font_1 = __importDefault(require("./rules/no-page-custom-font"));
const no_script_component_in_head_1 = __importDefault(require("./rules/no-script-component-in-head"));
const no_styled_jsx_in_document_1 = __importDefault(require("./rules/no-styled-jsx-in-document"));
const no_sync_scripts_1 = __importDefault(require("./rules/no-sync-scripts"));
const no_title_in_document_head_1 = __importDefault(require("./rules/no-title-in-document-head"));
const no_typos_1 = __importDefault(require("./rules/no-typos"));
const no_unwanted_polyfillio_1 = __importDefault(require("./rules/no-unwanted-polyfillio"));
const recommendedRules = {
    // warnings
    '@next/next/google-font-display': 'warn',
    '@next/next/google-font-preconnect': 'warn',
    '@next/next/next-script-for-ga': 'warn',
    '@next/next/no-async-client-component': 'warn',
    '@next/next/no-before-interactive-script-outside-document': 'warn',
    '@next/next/no-css-tags': 'warn',
    '@next/next/no-head-element': 'warn',
    '@next/next/no-html-link-for-pages': 'warn',
    '@next/next/no-img-element': 'warn',
    '@next/next/no-page-custom-font': 'warn',
    '@next/next/no-styled-jsx-in-document': 'warn',
    '@next/next/no-sync-scripts': 'warn',
    '@next/next/no-title-in-document-head': 'warn',
    '@next/next/no-typos': 'warn',
    '@next/next/no-unwanted-polyfillio': 'warn',
    // errors
    '@next/next/inline-script-id': 'error',
    '@next/next/no-assign-module-variable': 'error',
    '@next/next/no-document-import-in-page': 'error',
    '@next/next/no-duplicate-head': 'error',
    '@next/next/no-head-import-in-document': 'error',
    '@next/next/no-script-component-in-head': 'error',
};
const coreWebVitalsRules = {
    '@next/next/no-html-link-for-pages': 'error',
    '@next/next/no-sync-scripts': 'error',
};
const plugin = {
    meta: {
        name: '@next/eslint-plugin-next',
    },
    rules: {
        'google-font-display': google_font_display_1.default,
        'google-font-preconnect': google_font_preconnect_1.default,
        'inline-script-id': inline_script_id_1.default,
        'next-script-for-ga': next_script_for_ga_1.default,
        'no-assign-module-variable': no_assign_module_variable_1.default,
        'no-async-client-component': no_async_client_component_1.default,
        'no-before-interactive-script-outside-document': no_before_interactive_script_outside_document_1.default,
        'no-css-tags': no_css_tags_1.default,
        'no-document-import-in-page': no_document_import_in_page_1.default,
        'no-duplicate-head': no_duplicate_head_1.default,
        'no-head-element': no_head_element_1.default,
        'no-head-import-in-document': no_head_import_in_document_1.default,
        'no-html-link-for-pages': no_html_link_for_pages_1.default,
        'no-img-element': no_img_element_1.default,
        'no-page-custom-font': no_page_custom_font_1.default,
        'no-script-component-in-head': no_script_component_in_head_1.default,
        'no-styled-jsx-in-document': no_styled_jsx_in_document_1.default,
        'no-sync-scripts': no_sync_scripts_1.default,
        'no-title-in-document-head': no_title_in_document_head_1.default,
        'no-typos': no_typos_1.default,
        'no-unwanted-polyfillio': no_unwanted_polyfillio_1.default,
    },
    configs: {},
};
Object.assign(plugin.configs, {
    'recommended-legacy': {
        plugins: ['@next/next'],
        rules: recommendedRules,
    },
    'core-web-vitals-legacy': {
        plugins: ['@next/next'],
        extends: ['plugin:@next/next/recommended-legacy'],
        rules: coreWebVitalsRules,
    },
    recommended: {
        name: 'next/recommended',
        plugins: {
            '@next/next': plugin,
        },
        rules: recommendedRules,
    },
    'core-web-vitals': {
        name: 'next/core-web-vitals',
        plugins: {
            '@next/next': plugin,
        },
        rules: {
            ...recommendedRules,
            ...coreWebVitalsRules,
        },
    },
});
exports.default = plugin;
exports.rules = plugin.rules, exports.configs = plugin.configs;
