"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ɵɵsanitizeHtml = ɵɵsanitizeHtml;
exports.ɵɵsanitizeStyle = ɵɵsanitizeStyle;
exports.ɵɵsanitizeUrl = ɵɵsanitizeUrl;
exports.ɵɵsanitizeResourceUrl = ɵɵsanitizeResourceUrl;
exports.ɵɵsanitizeScript = ɵɵsanitizeScript;
exports.ɵɵtrustConstantHtml = ɵɵtrustConstantHtml;
exports.ɵɵtrustConstantResourceUrl = ɵɵtrustConstantResourceUrl;
exports.getUrlSanitizer = getUrlSanitizer;
exports.ɵɵsanitizeUrlOrResourceUrl = ɵɵsanitizeUrlOrResourceUrl;
exports.validateAgainstEventProperties = validateAgainstEventProperties;
exports.validateAgainstEventAttributes = validateAgainstEventAttributes;
exports.ɵɵvalidateAttribute = ɵɵvalidateAttribute;
const error_details_base_url_1 = require("../error_details_base_url");
const errors_1 = require("../errors");
const element_validation_1 = require("../render3/instructions/element_validation");
const document_1 = require("../render3/interfaces/document");
const node_1 = require("../render3/interfaces/node");
const view_1 = require("../render3/interfaces/view");
const state_1 = require("../render3/state");
const stringify_utils_1 = require("../render3/util/stringify_utils");
const view_utils_1 = require("../render3/util/view_utils");
const trusted_types_1 = require("../util/security/trusted_types");
const trusted_types_bypass_1 = require("../util/security/trusted_types_bypass");
const bypass_1 = require("./bypass");
const html_sanitizer_1 = require("./html_sanitizer");
const iframe_attrs_validation_1 = require("./iframe_attrs_validation");
const security_1 = require("./security");
const url_sanitizer_1 = require("./url_sanitizer");
/**
 * An `html` sanitizer which converts untrusted `html` **string** into trusted string by removing
 * dangerous content.
 *
 * This method parses the `html` and locates potentially dangerous content (such as urls and
 * javascript) and removes it.
 *
 * It is possible to mark a string as trusted by calling {@link bypassSanitizationTrustHtml}.
 *
 * @param unsafeHtml untrusted `html`, typically from the user.
 * @returns `html` string which is safe to display to user, because all of the dangerous javascript
 * and urls have been removed.
 *
 * @codeGenApi
 */
function ɵɵsanitizeHtml(unsafeHtml) {
    const sanitizer = getSanitizer();
    if (sanitizer) {
        return (0, trusted_types_bypass_1.trustedHTMLFromStringBypass)(sanitizer.sanitize(security_1.SecurityContext.HTML, unsafeHtml) || '');
    }
    if ((0, bypass_1.allowSanitizationBypassAndThrow)(unsafeHtml, bypass_1.BypassType.Html)) {
        return (0, trusted_types_bypass_1.trustedHTMLFromStringBypass)((0, bypass_1.unwrapSafeValue)(unsafeHtml));
    }
    return (0, html_sanitizer_1._sanitizeHtml)((0, document_1.getDocument)(), (0, stringify_utils_1.renderStringify)(unsafeHtml));
}
/**
 * A `style` sanitizer which converts untrusted `style` **string** into trusted string by removing
 * dangerous content.
 *
 * It is possible to mark a string as trusted by calling {@link bypassSanitizationTrustStyle}.
 *
 * @param unsafeStyle untrusted `style`, typically from the user.
 * @returns `style` string which is safe to bind to the `style` properties.
 *
 * @codeGenApi
 */
function ɵɵsanitizeStyle(unsafeStyle) {
    const sanitizer = getSanitizer();
    if (sanitizer) {
        return sanitizer.sanitize(security_1.SecurityContext.STYLE, unsafeStyle) || '';
    }
    if ((0, bypass_1.allowSanitizationBypassAndThrow)(unsafeStyle, bypass_1.BypassType.Style)) {
        return (0, bypass_1.unwrapSafeValue)(unsafeStyle);
    }
    return (0, stringify_utils_1.renderStringify)(unsafeStyle);
}
/**
 * A `url` sanitizer which converts untrusted `url` **string** into trusted string by removing
 * dangerous
 * content.
 *
 * This method parses the `url` and locates potentially dangerous content (such as javascript) and
 * removes it.
 *
 * It is possible to mark a string as trusted by calling {@link bypassSanitizationTrustUrl}.
 *
 * @param unsafeUrl untrusted `url`, typically from the user.
 * @returns `url` string which is safe to bind to the `src` properties such as `<img src>`, because
 * all of the dangerous javascript has been removed.
 *
 * @codeGenApi
 */
function ɵɵsanitizeUrl(unsafeUrl) {
    const sanitizer = getSanitizer();
    if (sanitizer) {
        return sanitizer.sanitize(security_1.SecurityContext.URL, unsafeUrl) || '';
    }
    if ((0, bypass_1.allowSanitizationBypassAndThrow)(unsafeUrl, bypass_1.BypassType.Url)) {
        return (0, bypass_1.unwrapSafeValue)(unsafeUrl);
    }
    return (0, url_sanitizer_1._sanitizeUrl)((0, stringify_utils_1.renderStringify)(unsafeUrl));
}
/**
 * A `url` sanitizer which only lets trusted `url`s through.
 *
 * This passes only `url`s marked trusted by calling {@link bypassSanitizationTrustResourceUrl}.
 *
 * @param unsafeResourceUrl untrusted `url`, typically from the user.
 * @returns `url` string which is safe to bind to the `src` properties such as `<img src>`, because
 * only trusted `url`s have been allowed to pass.
 *
 * @codeGenApi
 */
function ɵɵsanitizeResourceUrl(unsafeResourceUrl) {
    const sanitizer = getSanitizer();
    if (sanitizer) {
        return (0, trusted_types_bypass_1.trustedScriptURLFromStringBypass)(sanitizer.sanitize(security_1.SecurityContext.RESOURCE_URL, unsafeResourceUrl) || '');
    }
    if ((0, bypass_1.allowSanitizationBypassAndThrow)(unsafeResourceUrl, bypass_1.BypassType.ResourceUrl)) {
        return (0, trusted_types_bypass_1.trustedScriptURLFromStringBypass)((0, bypass_1.unwrapSafeValue)(unsafeResourceUrl));
    }
    throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.UNSAFE_VALUE_IN_RESOURCE_URL, ngDevMode && `unsafe value used in a resource URL context (see ${error_details_base_url_1.XSS_SECURITY_URL})`);
}
/**
 * A `script` sanitizer which only lets trusted javascript through.
 *
 * This passes only `script`s marked trusted by calling {@link
 * bypassSanitizationTrustScript}.
 *
 * @param unsafeScript untrusted `script`, typically from the user.
 * @returns `url` string which is safe to bind to the `<script>` element such as `<img src>`,
 * because only trusted `scripts` have been allowed to pass.
 *
 * @codeGenApi
 */
function ɵɵsanitizeScript(unsafeScript) {
    const sanitizer = getSanitizer();
    if (sanitizer) {
        return (0, trusted_types_bypass_1.trustedScriptFromStringBypass)(sanitizer.sanitize(security_1.SecurityContext.SCRIPT, unsafeScript) || '');
    }
    if ((0, bypass_1.allowSanitizationBypassAndThrow)(unsafeScript, bypass_1.BypassType.Script)) {
        return (0, trusted_types_bypass_1.trustedScriptFromStringBypass)((0, bypass_1.unwrapSafeValue)(unsafeScript));
    }
    throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.UNSAFE_VALUE_IN_SCRIPT, ngDevMode && 'unsafe value used in a script context');
}
/**
 * A template tag function for promoting the associated constant literal to a
 * TrustedHTML. Interpolation is explicitly not allowed.
 *
 * @param html constant template literal containing trusted HTML.
 * @returns TrustedHTML wrapping `html`.
 *
 * @security This is a security-sensitive function and should only be used to
 * convert constant values of attributes and properties found in
 * application-provided Angular templates to TrustedHTML.
 *
 * @codeGenApi
 */
function ɵɵtrustConstantHtml(html) {
    // The following runtime check ensures that the function was called as a
    // template tag (e.g. ɵɵtrustConstantHtml`content`), without any interpolation
    // (e.g. not ɵɵtrustConstantHtml`content ${variable}`). A TemplateStringsArray
    // is an array with a `raw` property that is also an array. The associated
    // template literal has no interpolation if and only if the length of the
    // TemplateStringsArray is 1.
    if (ngDevMode && (!Array.isArray(html) || !Array.isArray(html.raw) || html.length !== 1)) {
        throw new Error(`Unexpected interpolation in trusted HTML constant: ${html.join('?')}`);
    }
    return (0, trusted_types_1.trustedHTMLFromString)(html[0]);
}
/**
 * A template tag function for promoting the associated constant literal to a
 * TrustedScriptURL. Interpolation is explicitly not allowed.
 *
 * @param url constant template literal containing a trusted script URL.
 * @returns TrustedScriptURL wrapping `url`.
 *
 * @security This is a security-sensitive function and should only be used to
 * convert constant values of attributes and properties found in
 * application-provided Angular templates to TrustedScriptURL.
 *
 * @codeGenApi
 */
function ɵɵtrustConstantResourceUrl(url) {
    // The following runtime check ensures that the function was called as a
    // template tag (e.g. ɵɵtrustConstantResourceUrl`content`), without any
    // interpolation (e.g. not ɵɵtrustConstantResourceUrl`content ${variable}`). A
    // TemplateStringsArray is an array with a `raw` property that is also an
    // array. The associated template literal has no interpolation if and only if
    // the length of the TemplateStringsArray is 1.
    if (ngDevMode && (!Array.isArray(url) || !Array.isArray(url.raw) || url.length !== 1)) {
        throw new Error(`Unexpected interpolation in trusted URL constant: ${url.join('?')}`);
    }
    return (0, trusted_types_1.trustedScriptURLFromString)(url[0]);
}
/**
 * Detects which sanitizer to use for URL property, based on tag name and prop name.
 *
 * The rules are based on the RESOURCE_URL context config from
 * `packages/compiler/src/schema/dom_security_schema.ts`.
 * If tag and prop names don't match Resource URL schema, use URL sanitizer.
 */
function getUrlSanitizer(tag, prop) {
    if ((prop === 'src' &&
        (tag === 'embed' ||
            tag === 'frame' ||
            tag === 'iframe' ||
            tag === 'media' ||
            tag === 'script')) ||
        (prop === 'href' && (tag === 'base' || tag === 'link'))) {
        return ɵɵsanitizeResourceUrl;
    }
    return ɵɵsanitizeUrl;
}
/**
 * Sanitizes URL, selecting sanitizer function based on tag and property names.
 *
 * This function is used in case we can't define security context at compile time, when only prop
 * name is available. This happens when we generate host bindings for Directives/Components. The
 * host element is unknown at compile time, so we defer calculation of specific sanitizer to
 * runtime.
 *
 * @param unsafeUrl untrusted `url`, typically from the user.
 * @param tag target element tag name.
 * @param prop name of the property that contains the value.
 * @returns `url` string which is safe to bind.
 *
 * @codeGenApi
 */
function ɵɵsanitizeUrlOrResourceUrl(unsafeUrl, tag, prop) {
    return getUrlSanitizer(tag, prop)(unsafeUrl);
}
function validateAgainstEventProperties(name) {
    if (name.toLowerCase().startsWith('on')) {
        const errorMessage = `Binding to event property '${name}' is disallowed for security reasons, ` +
            `please use (${name.slice(2)})=...` +
            `\nIf '${name}' is a directive input, make sure the directive is imported by the` +
            ` current module.`;
        throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.INVALID_EVENT_BINDING, errorMessage);
    }
}
function validateAgainstEventAttributes(name) {
    if (name.toLowerCase().startsWith('on')) {
        const errorMessage = `Binding to event attribute '${name}' is disallowed for security reasons, ` +
            `please use (${name.slice(2)})=...`;
        throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.INVALID_EVENT_BINDING, errorMessage);
    }
}
function getSanitizer() {
    const lView = (0, state_1.getLView)();
    return lView && lView[view_1.ENVIRONMENT].sanitizer;
}
const attributeName = new Set(['attributename']);
/**
 * @remarks Keep this in sync with DOM Security Schema.
 * @see [SECURITY_SCHEMA](../../../compiler/src/schema/dom_security_schema.ts)
 */
const SECURITY_SENSITIVE_ELEMENTS = {
    'iframe': new Set([
        'sandbox',
        'allow',
        'allowfullscreen',
        'referrerpolicy',
        'csp',
        'fetchpriority',
    ]),
    'animate': attributeName,
    'set': attributeName,
    'animatemotion': attributeName,
    'animatetransform': attributeName,
};
/**
 * Validates that the attribute binding is safe to use.
 *
 * @param value The value of the attribute.
 * @param tagName The name of the tag.
 * @param attributeName The name of the attribute.
 */
function ɵɵvalidateAttribute(value, tagName, attributeName) {
    const lowerCaseTagName = tagName.toLowerCase();
    const lowerCaseAttrName = attributeName.toLowerCase();
    if (!SECURITY_SENSITIVE_ELEMENTS[lowerCaseTagName]?.has(lowerCaseAttrName)) {
        return value;
    }
    const tNode = (0, state_1.getSelectedTNode)();
    if (tNode.type !== node_1.TNodeType.Element) {
        return value;
    }
    const lView = (0, state_1.getLView)();
    if (lowerCaseTagName === 'iframe') {
        const element = (0, view_utils_1.getNativeByTNode)(tNode, lView);
        (0, iframe_attrs_validation_1.enforceIframeSecurity)(element);
    }
    const errorMessage = ngDevMode &&
        `Angular has detected that the \`${attributeName}\` was applied ` +
            `as a binding to the <${tagName}> element${(0, element_validation_1.getTemplateLocationDetails)(lView)}. ` +
            `For security reasons, the \`${attributeName}\` can be set on the <${tagName}> element ` +
            `as a static attribute only. \n` +
            `To fix this, switch the \`${attributeName}\` binding to a static attribute ` +
            `in a template or in host bindings section.`;
    throw new errors_1.RuntimeError(errors_1.RuntimeErrorCode.UNSAFE_ATTRIBUTE_BINDING, errorMessage);
}
