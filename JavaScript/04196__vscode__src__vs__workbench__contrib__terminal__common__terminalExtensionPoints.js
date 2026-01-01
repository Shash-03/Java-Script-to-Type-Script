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
exports.TerminalContributionService = exports.ITerminalContributionService = void 0;
const extensionsRegistry = __importStar(require("../../../services/extensions/common/extensionsRegistry.js"));
const terminal_js_1 = require("./terminal.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const event_js_1 = require("../../../../base/common/event.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const types_js_1 = require("../../../../base/common/types.js");
// terminal extension point
const terminalsExtPoint = extensionsRegistry.ExtensionsRegistry.registerExtensionPoint(terminal_js_1.terminalContributionsDescriptor);
exports.ITerminalContributionService = (0, instantiation_js_1.createDecorator)('terminalContributionsService');
class TerminalContributionService {
    get terminalProfiles() { return this._terminalProfiles; }
    get terminalCompletionProviders() { return this._terminalCompletionProviders; }
    constructor() {
        this._terminalProfiles = [];
        this._terminalCompletionProviders = [];
        this._onDidChangeTerminalCompletionProviders = new event_js_1.Emitter();
        this.onDidChangeTerminalCompletionProviders = this._onDidChangeTerminalCompletionProviders.event;
        terminalsExtPoint.setHandler(contributions => {
            this._terminalProfiles = contributions.map(c => {
                return c.value?.profiles?.filter(p => hasValidTerminalIcon(p)).map(e => {
                    return { ...e, extensionIdentifier: c.description.identifier.value };
                }) || [];
            }).flat();
            this._terminalCompletionProviders = contributions.map(c => {
                if (!(0, extensions_js_1.isProposedApiEnabled)(c.description, 'terminalCompletionProvider')) {
                    return [];
                }
                return c.value?.completionProviders?.map(p => {
                    return { ...p, extensionIdentifier: c.description.identifier.value };
                }) || [];
            }).flat();
            this._onDidChangeTerminalCompletionProviders.fire();
        });
    }
}
exports.TerminalContributionService = TerminalContributionService;
function hasValidTerminalIcon(profile) {
    function isValidDarkLightIcon(obj) {
        return ((0, types_js_1.isObject)(obj) &&
            'light' in obj && uri_js_1.URI.isUri(obj.light) &&
            'dark' in obj && uri_js_1.URI.isUri(obj.dark));
    }
    return !profile.icon || ((0, types_js_1.isString)(profile.icon) ||
        uri_js_1.URI.isUri(profile.icon) ||
        isValidDarkLightIcon(profile.icon));
}
