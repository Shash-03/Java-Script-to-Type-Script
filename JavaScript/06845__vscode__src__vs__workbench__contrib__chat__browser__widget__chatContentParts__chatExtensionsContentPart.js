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
exports.ChatExtensionsContentPart = void 0;
require("./media/chatExtensionsContent.css");
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const extensionsViewer_js_1 = require("../../../../extensions/browser/extensionsViewer.js");
const chat_js_1 = require("../../chat.js");
const paging_js_1 = require("../../../../../../base/common/paging.js");
const codicons_js_1 = require("../../../../../../base/common/codicons.js");
const themables_js_1 = require("../../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../../nls.js");
class ChatExtensionsContentPart extends lifecycle_js_1.Disposable {
    get codeblocks() {
        return [];
    }
    get codeblocksPartId() {
        return undefined;
    }
    constructor(extensionsContent, extensionsWorkbenchService, instantiationService) {
        super();
        this.extensionsContent = extensionsContent;
        this._onDidChangeHeight = this._register(new event_js_1.Emitter());
        this.onDidChangeHeight = this._onDidChangeHeight.event;
        this.domNode = dom.$('.chat-extensions-content-part');
        const loadingElement = dom.append(this.domNode, dom.$('.loading-extensions-element'));
        dom.append(loadingElement, dom.$(themables_js_1.ThemeIcon.asCSSSelector(themables_js_1.ThemeIcon.modify(codicons_js_1.Codicon.loading, 'spin'))), dom.$('span.loading-message', undefined, (0, nls_js_1.localize)('chat.extensions.loading', 'Loading extensions...')));
        const extensionsList = dom.append(this.domNode, dom.$('.extensions-list'));
        const list = this._register(instantiationService.createInstance(extensionsViewer_js_1.ExtensionsList, extensionsList, chat_js_1.ChatViewId, { alwaysConsumeMouseWheel: false }, { onFocus: event_js_1.Event.None, onBlur: event_js_1.Event.None, filters: {} }));
        (0, extensionsViewer_js_1.getExtensions)(extensionsContent.extensions, extensionsWorkbenchService).then(extensions => {
            loadingElement.remove();
            if (this._store.isDisposed) {
                return;
            }
            list.setModel(new paging_js_1.PagedModel(extensions));
            list.layout();
            this._onDidChangeHeight.fire();
        });
    }
    hasSameContent(other, followingContent, element) {
        return other.kind === 'extensions' && other.extensions.length === this.extensionsContent.extensions.length && other.extensions.every(ext => this.extensionsContent.extensions.includes(ext));
    }
    addDisposable(disposable) {
        this._register(disposable);
    }
}
exports.ChatExtensionsContentPart = ChatExtensionsContentPart;
