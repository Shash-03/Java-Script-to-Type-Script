"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkedKatexSupport = void 0;
const amdX_js_1 = require("../../../../amdX.js");
const lazy_js_1 = require("../../../../base/common/lazy.js");
const markedKatexExtension_js_1 = require("../common/markedKatexExtension.js");
class MarkedKatexSupport {
    static getSanitizerOptions(baseConfig) {
        return {
            allowedTags: {
                override: [
                    ...baseConfig.allowedTags,
                    ...trustedMathMlTags,
                ]
            },
            allowedAttributes: {
                override: [
                    ...baseConfig.allowedAttributes,
                    // Math
                    'stretchy',
                    'encoding',
                    'accent',
                    markedKatexExtension_js_1.katexContainerLatexAttributeName,
                    // SVG
                    'd',
                    'viewBox',
                    'preserveAspectRatio',
                    // Allow all classes since we don't have a list of allowed katex classes
                    'class',
                    // Sanitize allowed styles for katex
                    {
                        attributeName: 'style',
                        shouldKeep: (_el, data) => this.sanitizeKatexStyles(data.attrValue),
                    },
                ]
            },
        };
    }
    static sanitizeStyles(styleString, allowedProperties) {
        const style = this.tempSanitizerRule.value;
        style.cssText = styleString;
        const sanitizedProps = [];
        for (let i = 0; i < style.length; i++) {
            const prop = style[i];
            if (allowedProperties.includes(prop)) {
                const value = style.getPropertyValue(prop);
                // Allow through lists of numbers with units or bare words like 'block'
                // Main goal is to block things like 'url()'.
                if (/^(([\d\.\-]+\w*\s?)+|\w+)$/.test(value)) {
                    sanitizedProps.push(`${prop}: ${value}`);
                }
            }
        }
        return sanitizedProps.join('; ');
    }
    static sanitizeKatexStyles(styleString) {
        const allowedProperties = [
            'display',
            'position',
            'font-family',
            'font-style',
            'font-weight',
            'font-size',
            'height',
            'min-height',
            'max-height',
            'width',
            'min-width',
            'max-width',
            'margin',
            'margin-top',
            'margin-right',
            'margin-bottom',
            'margin-left',
            'padding',
            'padding-top',
            'padding-right',
            'padding-bottom',
            'padding-left',
            'top',
            'left',
            'right',
            'bottom',
            'vertical-align',
            'transform',
            'border',
            'border-top-width',
            'border-right-width',
            'border-bottom-width',
            'border-left-width',
            'color',
            'white-space',
            'text-align',
            'line-height',
            'float',
            'clear',
        ];
        return this.sanitizeStyles(styleString, allowedProperties);
    }
    static getExtension(window, options = {}) {
        if (!this._katex) {
            return undefined;
        }
        this.ensureKatexStyles(window);
        return markedKatexExtension_js_1.MarkedKatexExtension.extension(this._katex, options);
    }
    static async loadExtension(window, options = {}) {
        const katex = await this._katexPromise.value;
        this.ensureKatexStyles(window);
        return markedKatexExtension_js_1.MarkedKatexExtension.extension(katex, options);
    }
    static ensureKatexStyles(window) {
        const doc = window.document;
        // eslint-disable-next-line no-restricted-syntax
        if (!doc.querySelector('link.katex')) {
            const katexStyle = document.createElement('link');
            katexStyle.classList.add('katex');
            katexStyle.rel = 'stylesheet';
            katexStyle.href = (0, amdX_js_1.resolveAmdNodeModulePath)('katex', 'dist/katex.min.css');
            doc.head.appendChild(katexStyle);
        }
    }
}
exports.MarkedKatexSupport = MarkedKatexSupport;
_a = MarkedKatexSupport;
MarkedKatexSupport.tempSanitizerRule = new lazy_js_1.Lazy(() => {
    // Create a CSSStyleDeclaration object via a style sheet rule
    const styleSheet = new CSSStyleSheet();
    styleSheet.insertRule(`.temp{}`);
    const rule = styleSheet.cssRules[0];
    if (!(rule instanceof CSSStyleRule)) {
        throw new Error('Invalid CSS rule');
    }
    return rule.style;
});
MarkedKatexSupport._katexPromise = new lazy_js_1.Lazy(async () => {
    _a._katex = await (0, amdX_js_1.importAMDNodeModule)('katex', 'dist/katex.min.js');
    return _a._katex;
});
const trustedMathMlTags = Object.freeze([
    'semantics',
    'annotation',
    'math',
    'menclose',
    'merror',
    'mfenced',
    'mfrac',
    'mglyph',
    'mi',
    'mlabeledtr',
    'mmultiscripts',
    'mn',
    'mo',
    'mover',
    'mpadded',
    'mphantom',
    'mroot',
    'mrow',
    'ms',
    'mspace',
    'msqrt',
    'mstyle',
    'msub',
    'msup',
    'msubsup',
    'mtable',
    'mtd',
    'mtext',
    'mtr',
    'munder',
    'munderover',
    'mprescripts',
    // svg tags
    'svg',
    'altglyph',
    'altglyphdef',
    'altglyphitem',
    'circle',
    'clippath',
    'defs',
    'desc',
    'ellipse',
    'filter',
    'font',
    'g',
    'glyph',
    'glyphref',
    'hkern',
    'line',
    'lineargradient',
    'marker',
    'mask',
    'metadata',
    'mpath',
    'path',
    'pattern',
    'polygon',
    'polyline',
    'radialgradient',
    'rect',
    'stop',
    'style',
    'switch',
    'symbol',
    'text',
    'textpath',
    'title',
    'tref',
    'tspan',
    'view',
    'vkern',
]);
