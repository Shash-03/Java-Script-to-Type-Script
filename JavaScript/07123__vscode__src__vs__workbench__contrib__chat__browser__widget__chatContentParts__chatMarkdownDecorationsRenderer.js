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
exports.ChatMarkdownDecorationsRenderer = void 0;
exports.agentToMarkdown = agentToMarkdown;
exports.agentSlashCommandToMarkdown = agentSlashCommandToMarkdown;
const dom = __importStar(require("../../../../../../base/browser/dom.js"));
const button_js_1 = require("../../../../../../base/browser/ui/button/button.js");
const hoverDelegateFactory_js_1 = require("../../../../../../base/browser/ui/hover/hoverDelegateFactory.js");
const errorMessage_js_1 = require("../../../../../../base/common/errorMessage.js");
const lazy_js_1 = require("../../../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const colorUtils_js_1 = require("../../../../../../platform/theme/common/colorUtils.js");
const annotations_js_1 = require("../../../common/widget/annotations.js");
const chatAgents_js_1 = require("../../../common/participants/chatAgents.js");
const chatColors_js_1 = require("../../../common/widget/chatColors.js");
const chatParserTypes_js_1 = require("../../../common/requestParser/chatParserTypes.js");
const chatAgentHover_js_1 = require("../chatAgentHover.js");
const chatInlineAnchorWidget_js_1 = require("./chatInlineAnchorWidget.js");
/** For rendering slash commands, variables */
const decorationRefUrl = `http://_vscodedecoration_`;
/** For rendering agent decorations with hover */
const agentRefUrl = `http://_chatagent_`;
/** For rendering agent decorations with hover */
const agentSlashRefUrl = `http://_chatslash_`;
function agentToMarkdown(agent, sessionResource, isClickable, accessor) {
    const chatAgentNameService = accessor.get(chatAgents_js_1.IChatAgentNameService);
    const chatAgentService = accessor.get(chatAgents_js_1.IChatAgentService);
    const isAllowed = chatAgentNameService.getAgentNameRestriction(agent);
    let name = `${isAllowed ? agent.name : (0, chatAgents_js_1.getFullyQualifiedId)(agent)}`;
    const isDupe = isAllowed && chatAgentService.agentHasDupeName(agent.id);
    if (isDupe) {
        name += ` (${agent.publisherDisplayName})`;
    }
    const args = { agentId: agent.id, sessionResource, name, isClickable };
    return `[${agent.name}](${agentRefUrl}?${encodeURIComponent(JSON.stringify(args))})`;
}
function agentSlashCommandToMarkdown(agent, command, sessionResource) {
    const text = `${chatParserTypes_js_1.chatSubcommandLeader}${command.name}`;
    const args = { agentId: agent.id, command: command.name, sessionResource };
    return `[${text}](${agentSlashRefUrl}?${encodeURIComponent(JSON.stringify(args))})`;
}
class ChatMarkdownDecorationsRenderer {
    constructor(keybindingService, logService, chatAgentService, instantiationService, hoverService, chatService, chatWidgetService, commandService, labelService, toolsService, chatMarkdownAnchorService) {
        this.keybindingService = keybindingService;
        this.logService = logService;
        this.chatAgentService = chatAgentService;
        this.instantiationService = instantiationService;
        this.hoverService = hoverService;
        this.chatService = chatService;
        this.chatWidgetService = chatWidgetService;
        this.commandService = commandService;
        this.labelService = labelService;
        this.toolsService = toolsService;
        this.chatMarkdownAnchorService = chatMarkdownAnchorService;
    }
    convertParsedRequestToMarkdown(sessionResource, parsedRequest) {
        let result = '';
        for (const part of parsedRequest.parts) {
            if (part instanceof chatParserTypes_js_1.ChatRequestTextPart) {
                result += part.text;
            }
            else if (part instanceof chatParserTypes_js_1.ChatRequestAgentPart) {
                result += this.instantiationService.invokeFunction(accessor => agentToMarkdown(part.agent, sessionResource, false, accessor));
            }
            else {
                result += this.genericDecorationToMarkdown(part);
            }
        }
        return result;
    }
    genericDecorationToMarkdown(part) {
        const uri = part instanceof chatParserTypes_js_1.ChatRequestDynamicVariablePart && part.data instanceof uri_js_1.URI ?
            part.data :
            undefined;
        const title = uri ? this.labelService.getUriLabel(uri, { relative: true }) :
            part instanceof chatParserTypes_js_1.ChatRequestSlashCommandPart ? part.slashCommand.detail :
                part instanceof chatParserTypes_js_1.ChatRequestAgentSubcommandPart ? part.command.description :
                    part instanceof chatParserTypes_js_1.ChatRequestSlashPromptPart ? part.name :
                        part instanceof chatParserTypes_js_1.ChatRequestToolPart ? (this.toolsService.getTool(part.toolId)?.userDescription) :
                            '';
        const args = { title };
        const text = part.text;
        return `[${text}](${decorationRefUrl}?${encodeURIComponent(JSON.stringify(args))})`;
    }
    walkTreeAndAnnotateReferenceLinks(content, element) {
        const store = new lifecycle_js_1.DisposableStore();
        // eslint-disable-next-line no-restricted-syntax
        element.querySelectorAll('a').forEach(a => {
            const href = a.getAttribute('data-href');
            if (href) {
                if (href.startsWith(agentRefUrl)) {
                    let args;
                    try {
                        args = JSON.parse(decodeURIComponent(href.slice(agentRefUrl.length + 1)));
                    }
                    catch (e) {
                        this.logService.error('Invalid chat widget render data JSON', (0, errorMessage_js_1.toErrorMessage)(e));
                    }
                    if (args) {
                        a.replaceWith(this.renderAgentWidget(args, store));
                    }
                }
                else if (href.startsWith(agentSlashRefUrl)) {
                    let args;
                    try {
                        args = JSON.parse(decodeURIComponent(href.slice(agentRefUrl.length + 1)));
                    }
                    catch (e) {
                        this.logService.error('Invalid chat slash command render data JSON', (0, errorMessage_js_1.toErrorMessage)(e));
                    }
                    if (args) {
                        a.replaceWith(this.renderSlashCommandWidget(a.textContent, args, store));
                    }
                }
                else if (href.startsWith(decorationRefUrl)) {
                    let args;
                    try {
                        args = JSON.parse(decodeURIComponent(href.slice(decorationRefUrl.length + 1)));
                    }
                    catch (e) { }
                    a.replaceWith(this.renderResourceWidget(a.textContent, args, store));
                }
                else if (href.startsWith(annotations_js_1.contentRefUrl)) {
                    this.renderFileWidget(content, href, a, store);
                }
                else if (href.startsWith('command:')) {
                    this.injectKeybindingHint(a, href, this.keybindingService);
                }
            }
        });
        return store;
    }
    renderAgentWidget(args, store) {
        const nameWithLeader = `${chatParserTypes_js_1.chatAgentLeader}${args.name}`;
        let container;
        if (args.isClickable) {
            container = dom.$('span.chat-agent-widget');
            const button = store.add(new button_js_1.Button(container, {
                buttonBackground: (0, colorUtils_js_1.asCssVariable)(chatColors_js_1.chatSlashCommandBackground),
                buttonForeground: (0, colorUtils_js_1.asCssVariable)(chatColors_js_1.chatSlashCommandForeground),
                buttonHoverBackground: undefined
            }));
            button.label = nameWithLeader;
            store.add(button.onDidClick(() => {
                const agent = this.chatAgentService.getAgent(args.agentId);
                const widget = this.chatWidgetService.getWidgetBySessionResource(args.sessionResource) || this.chatWidgetService.lastFocusedWidget;
                if (!widget || !agent) {
                    return;
                }
                this.chatService.sendRequest(widget.viewModel.sessionResource, agent.metadata.sampleRequest ?? '', {
                    location: widget.location,
                    agentId: agent.id,
                    userSelectedModelId: widget.input.currentLanguageModel,
                    modeInfo: widget.input.currentModeInfo
                });
            }));
        }
        else {
            container = this.renderResourceWidget(nameWithLeader, undefined, store);
        }
        const agent = this.chatAgentService.getAgent(args.agentId);
        const hover = new lazy_js_1.Lazy(() => store.add(this.instantiationService.createInstance(chatAgentHover_js_1.ChatAgentHover)));
        store.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('element'), container, () => {
            hover.value.setAgent(args.agentId);
            return hover.value.domNode;
        }, agent && (0, chatAgentHover_js_1.getChatAgentHoverOptions)(() => agent, this.commandService)));
        return container;
    }
    renderSlashCommandWidget(name, args, store) {
        const container = dom.$('span.chat-agent-widget.chat-command-widget');
        const agent = this.chatAgentService.getAgent(args.agentId);
        const button = store.add(new button_js_1.Button(container, {
            buttonBackground: (0, colorUtils_js_1.asCssVariable)(chatColors_js_1.chatSlashCommandBackground),
            buttonForeground: (0, colorUtils_js_1.asCssVariable)(chatColors_js_1.chatSlashCommandForeground),
            buttonHoverBackground: undefined
        }));
        button.label = name;
        store.add(button.onDidClick(() => {
            const widget = this.chatWidgetService.getWidgetBySessionResource(args.sessionResource) || this.chatWidgetService.lastFocusedWidget;
            if (!widget || !agent) {
                return;
            }
            const command = agent.slashCommands.find(c => c.name === args.command);
            this.chatService.sendRequest(widget.viewModel.sessionResource, command?.sampleRequest ?? '', {
                location: widget.location,
                agentId: agent.id,
                slashCommand: args.command,
                userSelectedModelId: widget.input.currentLanguageModel,
                modeInfo: widget.input.currentModeInfo
            });
        }));
        return container;
    }
    renderFileWidget(content, href, a, store) {
        // TODO this can be a nicer FileLabel widget with an icon. Do a simple link for now.
        const fullUri = uri_js_1.URI.parse(href);
        const data = content.inlineReferences?.[fullUri.path.slice(1)];
        if (!data) {
            this.logService.error('Invalid chat widget render data JSON');
            return;
        }
        const inlineAnchor = store.add(this.instantiationService.createInstance(chatInlineAnchorWidget_js_1.InlineAnchorWidget, a, data));
        store.add(this.chatMarkdownAnchorService.register(inlineAnchor));
    }
    renderResourceWidget(name, args, store) {
        const container = dom.$('span.chat-resource-widget');
        const alias = dom.$('span', undefined, name);
        if (args?.title) {
            store.add(this.hoverService.setupManagedHover((0, hoverDelegateFactory_js_1.getDefaultHoverDelegate)('element'), container, args.title));
        }
        container.appendChild(alias);
        return container;
    }
    injectKeybindingHint(a, href, keybindingService) {
        const command = href.match(/command:([^\)]+)/)?.[1];
        if (command) {
            const kb = keybindingService.lookupKeybinding(command);
            if (kb) {
                const keybinding = kb.getLabel();
                if (keybinding) {
                    a.textContent = `${a.textContent} (${keybinding})`;
                }
            }
        }
    }
}
exports.ChatMarkdownDecorationsRenderer = ChatMarkdownDecorationsRenderer;
