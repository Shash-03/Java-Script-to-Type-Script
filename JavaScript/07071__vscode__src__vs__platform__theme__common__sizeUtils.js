"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.workbenchSizesSchemaId = exports.DEFAULT_SIZE_CONFIG_VALUE = exports.Extensions = void 0;
exports.asCssVariableName = asCssVariableName;
exports.asCssVariable = asCssVariable;
exports.asCssVariableWithDefault = asCssVariableWithDefault;
exports.isSizeDefaults = isSizeDefaults;
exports.size = size;
exports.sizeForAllThemes = sizeForAllThemes;
exports.sizeValueToCss = sizeValueToCss;
exports.registerSize = registerSize;
exports.getSizeRegistry = getSizeRegistry;
const event_js_1 = require("../../../base/common/event.js");
const jsonContributionRegistry_js_1 = require("../../jsonschemas/common/jsonContributionRegistry.js");
const platform = __importStar(require("../../registry/common/platform.js"));
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const async_js_1 = require("../../../base/common/async.js");
/**
 * Returns the css variable name for the given size identifier. Dots (`.`) are replaced with hyphens (`-`) and
 * everything is prefixed with `--vscode-`.
 *
 * @sample `editor.fontSize` is `--vscode-editor-fontSize`.
 */
function asCssVariableName(sizeIdent) {
    return `--vscode-${sizeIdent.replace(/\./g, '-')}`;
}
function asCssVariable(size) {
    return `var(${asCssVariableName(size)})`;
}
function asCssVariableWithDefault(size, defaultCssValue) {
    return `var(${asCssVariableName(size)}, ${defaultCssValue})`;
}
function isSizeDefaults(value) {
    return value !== null && typeof value === 'object' && 'light' in value && 'dark' in value;
}
/**
 * Helper function to create a size value
 */
function size(value, unit = 'px') {
    return { value, unit };
}
/**
 * Helper function to create size defaults that use the same value for all themes
 */
function sizeForAllThemes(value, unit = 'px') {
    const sizeValue = size(value, unit);
    return {
        light: sizeValue,
        dark: sizeValue,
        hcDark: sizeValue,
        hcLight: sizeValue
    };
}
/**
 * Convert a size value to a CSS string
 */
function sizeValueToCss(sizeValue) {
    return `${sizeValue.value}${sizeValue.unit}`;
}
// size registry
exports.Extensions = {
    SizeContribution: 'base.contributions.sizes'
};
exports.DEFAULT_SIZE_CONFIG_VALUE = 'default';
class SizeRegistry extends lifecycle_js_1.Disposable {
    constructor() {
        super();
        this._onDidChangeSchema = this._register(new event_js_1.Emitter());
        this.onDidChangeSchema = this._onDidChangeSchema.event;
        this.sizeSchema = { type: 'object', properties: {} };
        this.sizeReferenceSchema = { type: 'string', enum: [], enumDescriptions: [] };
        this.sizesById = {};
    }
    notifyThemeUpdate(theme) {
        for (const key of Object.keys(this.sizesById)) {
            const sizeVal = this.resolveDefaultSize(key, theme);
            if (sizeVal) {
                this.sizeSchema.properties[key].default = sizeValueToCss(sizeVal);
            }
        }
        this._onDidChangeSchema.fire();
    }
    registerSize(id, defaults, description, deprecationMessage) {
        const sizeContribution = { id, description, defaults, deprecationMessage };
        this.sizesById[id] = sizeContribution;
        const propertySchema = {
            type: 'string',
            pattern: '^(\\d+(\\.\\d+)?(px|rem|em|%))|default$',
            patternErrorMessage: 'Size must be a number followed by px, rem, em, or % (e.g., "12px", "1.5rem") or "default"'
        };
        if (deprecationMessage) {
            propertySchema.deprecationMessage = deprecationMessage;
        }
        this.sizeSchema.properties[id] = {
            description,
            ...propertySchema
        };
        this.sizeReferenceSchema.enum.push(id);
        this.sizeReferenceSchema.enumDescriptions.push(description);
        this._onDidChangeSchema.fire();
        return id;
    }
    deregisterSize(id) {
        delete this.sizesById[id];
        delete this.sizeSchema.properties[id];
        const index = this.sizeReferenceSchema.enum.indexOf(id);
        if (index !== -1) {
            this.sizeReferenceSchema.enum.splice(index, 1);
            this.sizeReferenceSchema.enumDescriptions.splice(index, 1);
        }
        this._onDidChangeSchema.fire();
    }
    getSizes() {
        return Object.keys(this.sizesById).map(id => this.sizesById[id]);
    }
    resolveDefaultSize(id, theme) {
        const sizeDesc = this.sizesById[id];
        if (sizeDesc?.defaults) {
            const sizeValue = isSizeDefaults(sizeDesc.defaults) ? sizeDesc.defaults[theme.type] : sizeDesc.defaults;
            return sizeValue ?? undefined;
        }
        return undefined;
    }
    getSizeSchema() {
        return this.sizeSchema;
    }
    getSizeReferenceSchema() {
        return this.sizeReferenceSchema;
    }
    toString() {
        const sorter = (a, b) => {
            const cat1 = a.indexOf('.') === -1 ? 0 : 1;
            const cat2 = b.indexOf('.') === -1 ? 0 : 1;
            if (cat1 !== cat2) {
                return cat1 - cat2;
            }
            return a.localeCompare(b);
        };
        return Object.keys(this.sizesById).sort(sorter).map(k => `- \`${k}\`: ${this.sizesById[k].description}`).join('\n');
    }
}
const sizeRegistry = new SizeRegistry();
platform.Registry.add(exports.Extensions.SizeContribution, sizeRegistry);
function registerSize(id, defaults, description, deprecationMessage) {
    return sizeRegistry.registerSize(id, defaults, description, deprecationMessage);
}
function getSizeRegistry() {
    return sizeRegistry;
}
exports.workbenchSizesSchemaId = 'vscode://schemas/workbench-sizes';
const schemaRegistry = platform.Registry.as(jsonContributionRegistry_js_1.Extensions.JSONContribution);
schemaRegistry.registerSchema(exports.workbenchSizesSchemaId, sizeRegistry.getSizeSchema());
const delayer = new async_js_1.RunOnceScheduler(() => schemaRegistry.notifySchemaChanged(exports.workbenchSizesSchemaId), 200);
sizeRegistry.onDidChangeSchema(() => {
    if (!delayer.isScheduled()) {
        delayer.schedule();
    }
});
