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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.renderSearchMessage = void 0;
const nls = __importStar(require("../../../../nls.js"));
const dom = __importStar(require("../../../../base/browser/dom.js"));
const linkedText_js_1 = require("../../../../base/common/linkedText.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const severityIcon_js_1 = require("../../../../base/browser/ui/severityIcon/severityIcon.js");
const searchExtTypes_js_1 = require("../../../services/search/common/searchExtTypes.js");
const network_js_1 = require("../../../../base/common/network.js");
const link_js_1 = require("../../../../platform/opener/browser/link.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const renderSearchMessage = (message, instantiationService, notificationService, openerService, commandService, disposableStore, triggerSearch) => {
    const div = dom.$('div.providerMessage');
    const linkedText = (0, linkedText_js_1.parseLinkedText)(message.text);
    dom.append(div, dom.$('.' +
        severityIcon_js_1.SeverityIcon.className(message.type === searchExtTypes_js_1.TextSearchCompleteMessageType.Information
            ? severity_js_1.default.Info
            : severity_js_1.default.Warning)
            .split(' ')
            .join('.')));
    for (const node of linkedText.nodes) {
        if (typeof node === 'string') {
            dom.append(div, document.createTextNode(node));
        }
        else {
            const link = instantiationService.createInstance(link_js_1.Link, div, node, {
                opener: async (href) => {
                    if (!message.trusted) {
                        return;
                    }
                    const parsed = uri_js_1.URI.parse(href, true);
                    if (parsed.scheme === network_js_1.Schemas.command && message.trusted) {
                        const result = await commandService.executeCommand(parsed.path);
                        // eslint-disable-next-line local/code-no-any-casts
                        if (result?.triggerSearch) {
                            triggerSearch();
                        }
                    }
                    else if (parsed.scheme === network_js_1.Schemas.https) {
                        openerService.open(parsed);
                    }
                    else {
                        if (parsed.scheme === network_js_1.Schemas.command && !message.trusted) {
                            notificationService.error(nls.localize('unable to open trust', "Unable to open command link from untrusted source: {0}", href));
                        }
                        else {
                            notificationService.error(nls.localize('unable to open', "Unable to open unknown link: {0}", href));
                        }
                    }
                }
            });
            disposableStore.add(link);
        }
    }
    return div;
};
exports.renderSearchMessage = renderSearchMessage;
