"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptValidatorContribution = exports.knownGithubCopilotTools = exports.PromptValidator = exports.MARKERS_OWNER_ID = void 0;
exports.getValidAttributeNames = getValidAttributeNames;
exports.isNonRecommendedAttribute = isNonRecommendedAttribute;
exports.isGithubTarget = isGithubTarget;
const glob_js_1 = require("../../../../../../base/common/glob.js");
const iterator_js_1 = require("../../../../../../base/common/iterator.js");
const range_js_1 = require("../../../../../../editor/common/core/range.js");
const nls_js_1 = require("../../../../../../nls.js");
const markers_js_1 = require("../../../../../../platform/markers/common/markers.js");
const constants_js_1 = require("../../constants.js");
const languageModels_js_1 = require("../../languageModels.js");
const languageModelToolsService_js_1 = require("../../tools/languageModelToolsService.js");
const promptTypes_js_1 = require("../promptTypes.js");
const promptFileParser_js_1 = require("../promptFileParser.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const async_js_1 = require("../../../../../../base/common/async.js");
const map_js_1 = require("../../../../../../base/common/map.js");
const promptFileLocations_js_1 = require("../config/promptFileLocations.js");
const lazy_js_1 = require("../../../../../../base/common/lazy.js");
exports.MARKERS_OWNER_ID = 'prompts-diagnostics-provider';
class PromptValidator {
    constructor(languageModelsService, languageModelToolsService, chatModeService, fileService, labelService, promptsService) {
        this.languageModelsService = languageModelsService;
        this.languageModelToolsService = languageModelToolsService;
        this.chatModeService = chatModeService;
        this.fileService = fileService;
        this.labelService = labelService;
        this.promptsService = promptsService;
    }
    async validate(promptAST, promptType, report) {
        promptAST.header?.errors.forEach(error => report(toMarker(error.message, error.range, markers_js_1.MarkerSeverity.Error)));
        this.validateHeader(promptAST, promptType, report);
        await this.validateBody(promptAST, promptType, report);
        await this.validateFileName(promptAST, promptType, report);
    }
    async validateFileName(promptAST, promptType, report) {
        if (promptType === promptTypes_js_1.PromptsType.agent && promptAST.uri.path.endsWith(promptFileLocations_js_1.LEGACY_MODE_FILE_EXTENSION)) {
            const location = this.promptsService.getAgentFileURIFromModeFile(promptAST.uri);
            if (location && await this.fileService.canCreateFile(location)) {
                report(toMarker((0, nls_js_1.localize)('promptValidator.chatModesRenamedToAgents', "Chat modes have been renamed to agents. Please move this file to {0}", location.toString()), new range_js_1.Range(1, 1, 1, 4), markers_js_1.MarkerSeverity.Warning));
            }
            else {
                report(toMarker((0, nls_js_1.localize)('promptValidator.chatModesRenamedToAgentsNoMove', "Chat modes have been renamed to agents. Please move the file to {0}", promptFileLocations_js_1.AGENTS_SOURCE_FOLDER), new range_js_1.Range(1, 1, 1, 4), markers_js_1.MarkerSeverity.Warning));
            }
        }
    }
    async validateBody(promptAST, promptType, report) {
        const body = promptAST.body;
        if (!body) {
            return;
        }
        // Validate file references
        const fileReferenceChecks = [];
        for (const ref of body.fileReferences) {
            const resolved = body.resolveFilePath(ref.content);
            if (!resolved) {
                report(toMarker((0, nls_js_1.localize)('promptValidator.invalidFileReference', "Invalid file reference '{0}'.", ref.content), ref.range, markers_js_1.MarkerSeverity.Warning));
                continue;
            }
            if (promptAST.uri.scheme === resolved.scheme) {
                // only validate if the link is in the file system of the prompt file
                fileReferenceChecks.push((async () => {
                    try {
                        const exists = await this.fileService.exists(resolved);
                        if (exists) {
                            return;
                        }
                    }
                    catch {
                    }
                    const loc = this.labelService.getUriLabel(resolved);
                    report(toMarker((0, nls_js_1.localize)('promptValidator.fileNotFound', "File '{0}' not found at '{1}'.", ref.content, loc), ref.range, markers_js_1.MarkerSeverity.Warning));
                })());
            }
        }
        const isGitHubTarget = isGithubTarget(promptType, promptAST.header?.target);
        // Validate variable references (tool or toolset names)
        if (body.variableReferences.length && !isGitHubTarget) {
            const headerTools = promptAST.header?.tools;
            const headerTarget = promptAST.header?.target;
            const headerToolsMap = headerTools ? this.languageModelToolsService.toToolAndToolSetEnablementMap(headerTools, headerTarget) : undefined;
            const available = new Set(this.languageModelToolsService.getFullReferenceNames());
            const deprecatedNames = this.languageModelToolsService.getDeprecatedFullReferenceNames();
            for (const variable of body.variableReferences) {
                if (!available.has(variable.name)) {
                    if (deprecatedNames.has(variable.name)) {
                        const currentNames = deprecatedNames.get(variable.name);
                        if (currentNames && currentNames.size > 0) {
                            if (currentNames.size === 1) {
                                const newName = Array.from(currentNames)[0];
                                report(toMarker((0, nls_js_1.localize)('promptValidator.deprecatedVariableReference', "Tool or toolset '{0}' has been renamed, use '{1}' instead.", variable.name, newName), variable.range, markers_js_1.MarkerSeverity.Info));
                            }
                            else {
                                const newNames = Array.from(currentNames).sort((a, b) => a.localeCompare(b)).join(', ');
                                report(toMarker((0, nls_js_1.localize)('promptValidator.deprecatedVariableReferenceMultipleNames', "Tool or toolset '{0}' has been renamed, use the following tools instead: {1}", variable.name, newNames), variable.range, markers_js_1.MarkerSeverity.Info));
                            }
                        }
                    }
                    else {
                        report(toMarker((0, nls_js_1.localize)('promptValidator.unknownVariableReference', "Unknown tool or toolset '{0}'.", variable.name), variable.range, markers_js_1.MarkerSeverity.Warning));
                    }
                }
                else if (headerToolsMap) {
                    const tool = this.languageModelToolsService.getToolByFullReferenceName(variable.name);
                    if (tool && headerToolsMap.get(tool) === false) {
                        report(toMarker((0, nls_js_1.localize)('promptValidator.disabledTool', "Tool or toolset '{0}' also needs to be enabled in the header.", variable.name), variable.range, markers_js_1.MarkerSeverity.Warning));
                    }
                }
            }
        }
        await Promise.all(fileReferenceChecks);
    }
    validateHeader(promptAST, promptType, report) {
        const header = promptAST.header;
        if (!header) {
            return;
        }
        const attributes = header.attributes;
        const isGitHubTarget = isGithubTarget(promptType, header.target);
        this.checkForInvalidArguments(attributes, promptType, isGitHubTarget, report);
        this.validateName(attributes, isGitHubTarget, report);
        this.validateDescription(attributes, report);
        this.validateArgumentHint(attributes, report);
        switch (promptType) {
            case promptTypes_js_1.PromptsType.prompt: {
                const agent = this.validateAgent(attributes, report);
                this.validateTools(attributes, agent?.kind ?? constants_js_1.ChatModeKind.Agent, header.target, report);
                this.validateModel(attributes, agent?.kind ?? constants_js_1.ChatModeKind.Agent, report);
                break;
            }
            case promptTypes_js_1.PromptsType.instructions:
                this.validateApplyTo(attributes, report);
                this.validateExcludeAgent(attributes, report);
                break;
            case promptTypes_js_1.PromptsType.agent: {
                this.validateTarget(attributes, report);
                this.validateInfer(attributes, report);
                this.validateTools(attributes, constants_js_1.ChatModeKind.Agent, header.target, report);
                if (!isGitHubTarget) {
                    this.validateModel(attributes, constants_js_1.ChatModeKind.Agent, report);
                    this.validateHandoffs(attributes, report);
                }
                break;
            }
        }
    }
    checkForInvalidArguments(attributes, promptType, isGitHubTarget, report) {
        const validAttributeNames = getValidAttributeNames(promptType, true, isGitHubTarget);
        const validGithubCopilotAttributeNames = new lazy_js_1.Lazy(() => new Set(getValidAttributeNames(promptType, false, true)));
        for (const attribute of attributes) {
            if (!validAttributeNames.includes(attribute.key)) {
                const supportedNames = new lazy_js_1.Lazy(() => getValidAttributeNames(promptType, false, isGitHubTarget).sort().join(', '));
                switch (promptType) {
                    case promptTypes_js_1.PromptsType.prompt:
                        report(toMarker((0, nls_js_1.localize)('promptValidator.unknownAttribute.prompt', "Attribute '{0}' is not supported in prompt files. Supported: {1}.", attribute.key, supportedNames.value), attribute.range, markers_js_1.MarkerSeverity.Warning));
                        break;
                    case promptTypes_js_1.PromptsType.agent:
                        if (isGitHubTarget) {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.unknownAttribute.github-agent', "Attribute '{0}' is not supported in custom GitHub Copilot agent files. Supported: {1}.", attribute.key, supportedNames.value), attribute.range, markers_js_1.MarkerSeverity.Warning));
                        }
                        else {
                            if (validGithubCopilotAttributeNames.value.has(attribute.key)) {
                                report(toMarker((0, nls_js_1.localize)('promptValidator.ignoredAttribute.vscode-agent', "Attribute '{0}' is ignored when running locally in VS Code.", attribute.key), attribute.range, markers_js_1.MarkerSeverity.Info));
                            }
                            else {
                                report(toMarker((0, nls_js_1.localize)('promptValidator.unknownAttribute.vscode-agent', "Attribute '{0}' is not supported in VS Code agent files. Supported: {1}.", attribute.key, supportedNames.value), attribute.range, markers_js_1.MarkerSeverity.Warning));
                            }
                        }
                        break;
                    case promptTypes_js_1.PromptsType.instructions:
                        report(toMarker((0, nls_js_1.localize)('promptValidator.unknownAttribute.instructions', "Attribute '{0}' is not supported in instructions files. Supported: {1}.", attribute.key, supportedNames.value), attribute.range, markers_js_1.MarkerSeverity.Warning));
                        break;
                }
            }
        }
    }
    validateName(attributes, isGitHubTarget, report) {
        const nameAttribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.name);
        if (!nameAttribute) {
            return;
        }
        if (nameAttribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.nameMustBeString', "The 'name' attribute must be a string."), nameAttribute.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        if (nameAttribute.value.value.trim().length === 0) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.nameShouldNotBeEmpty', "The 'name' attribute must not be empty."), nameAttribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
    }
    validateDescription(attributes, report) {
        const descriptionAttribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.description);
        if (!descriptionAttribute) {
            return;
        }
        if (descriptionAttribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.descriptionMustBeString', "The 'description' attribute must be a string."), descriptionAttribute.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        if (descriptionAttribute.value.value.trim().length === 0) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.descriptionShouldNotBeEmpty', "The 'description' attribute should not be empty."), descriptionAttribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
    }
    validateArgumentHint(attributes, report) {
        const argumentHintAttribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.argumentHint);
        if (!argumentHintAttribute) {
            return;
        }
        if (argumentHintAttribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.argumentHintMustBeString', "The 'argument-hint' attribute must be a string."), argumentHintAttribute.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        if (argumentHintAttribute.value.value.trim().length === 0) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.argumentHintShouldNotBeEmpty', "The 'argument-hint' attribute should not be empty."), argumentHintAttribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
    }
    validateModel(attributes, agentKind, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.model);
        if (!attribute) {
            return;
        }
        if (attribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.modelMustBeString', "The 'model' attribute must be a string."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        const modelName = attribute.value.value.trim();
        if (modelName.length === 0) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.modelMustBeNonEmpty', "The 'model' attribute must be a non-empty string."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        const languageModes = this.languageModelsService.getLanguageModelIds();
        if (languageModes.length === 0) {
            // likely the service is not initialized yet
            return;
        }
        const modelMetadata = this.findModelByName(languageModes, modelName);
        if (!modelMetadata) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.modelNotFound', "Unknown model '{0}'.", modelName), attribute.value.range, markers_js_1.MarkerSeverity.Warning));
        }
        else if (agentKind === constants_js_1.ChatModeKind.Agent && !languageModels_js_1.ILanguageModelChatMetadata.suitableForAgentMode(modelMetadata)) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.modelNotSuited', "Model '{0}' is not suited for agent mode.", modelName), attribute.value.range, markers_js_1.MarkerSeverity.Warning));
        }
    }
    findModelByName(languageModes, modelName) {
        for (const model of languageModes) {
            const metadata = this.languageModelsService.lookupLanguageModel(model);
            if (metadata && metadata.isUserSelectable !== false && languageModels_js_1.ILanguageModelChatMetadata.matchesQualifiedName(modelName, metadata)) {
                return metadata;
            }
        }
        return undefined;
    }
    validateAgent(attributes, report) {
        const agentAttribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.agent);
        const modeAttribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.mode);
        if (modeAttribute) {
            if (agentAttribute) {
                report(toMarker((0, nls_js_1.localize)('promptValidator.modeDeprecated', "The 'mode' attribute has been deprecated. The 'agent' attribute is used instead."), modeAttribute.range, markers_js_1.MarkerSeverity.Warning));
            }
            else {
                report(toMarker((0, nls_js_1.localize)('promptValidator.modeDeprecated.useAgent', "The 'mode' attribute has been deprecated. Please rename it to 'agent'."), modeAttribute.range, markers_js_1.MarkerSeverity.Error));
            }
        }
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.agent) ?? modeAttribute;
        if (!attribute) {
            return undefined; // default agent for prompts is Agent
        }
        if (attribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.attributeMustBeString', "The '{0}' attribute must be a string.", attribute.key), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return undefined;
        }
        const agentValue = attribute.value.value;
        if (agentValue.trim().length === 0) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.attributeMustBeNonEmpty', "The '{0}' attribute must be a non-empty string.", attribute.key), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return undefined;
        }
        return this.validateAgentValue(attribute.value, report);
    }
    validateAgentValue(value, report) {
        const agents = this.chatModeService.getModes();
        const availableAgents = [];
        // Check if agent exists in builtin or custom agents
        for (const agent of iterator_js_1.Iterable.concat(agents.builtin, agents.custom)) {
            if (agent.name.get() === value.value) {
                return agent;
            }
            availableAgents.push(agent.name.get()); // collect all available agent names
        }
        const errorMessage = (0, nls_js_1.localize)('promptValidator.agentNotFound', "Unknown agent '{0}'. Available agents: {1}.", value.value, availableAgents.join(', '));
        report(toMarker(errorMessage, value.range, markers_js_1.MarkerSeverity.Warning));
        return undefined;
    }
    validateTools(attributes, agentKind, target, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.tools);
        if (!attribute) {
            return;
        }
        if (agentKind !== constants_js_1.ChatModeKind.Agent) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.toolsOnlyInAgent', "The 'tools' attribute is only supported when using agents. Attribute will be ignored."), attribute.range, markers_js_1.MarkerSeverity.Warning));
        }
        switch (attribute.value.type) {
            case 'array':
                if (target === promptFileParser_js_1.Target.GitHubCopilot) {
                    // no validation for github-copilot target
                }
                else {
                    this.validateVSCodeTools(attribute.value, target, report);
                }
                break;
            default:
                report(toMarker((0, nls_js_1.localize)('promptValidator.toolsMustBeArrayOrMap', "The 'tools' attribute must be an array."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
        }
    }
    validateVSCodeTools(valueItem, target, report) {
        if (valueItem.items.length > 0) {
            const available = new Set(this.languageModelToolsService.getFullReferenceNames());
            const deprecatedNames = this.languageModelToolsService.getDeprecatedFullReferenceNames();
            for (const item of valueItem.items) {
                if (item.type !== 'string') {
                    report(toMarker((0, nls_js_1.localize)('promptValidator.eachToolMustBeString', "Each tool name in the 'tools' attribute must be a string."), item.range, markers_js_1.MarkerSeverity.Error));
                }
                else if (item.value) {
                    if (!available.has(item.value)) {
                        const currentNames = deprecatedNames.get(item.value);
                        if (currentNames) {
                            if (currentNames?.size === 1) {
                                const newName = Array.from(currentNames)[0];
                                report(toMarker((0, nls_js_1.localize)('promptValidator.toolDeprecated', "Tool or toolset '{0}' has been renamed, use '{1}' instead.", item.value, newName), item.range, markers_js_1.MarkerSeverity.Info));
                            }
                            else {
                                const newNames = Array.from(currentNames).sort((a, b) => a.localeCompare(b)).join(', ');
                                report(toMarker((0, nls_js_1.localize)('promptValidator.toolDeprecatedMultipleNames', "Tool or toolset '{0}' has been renamed, use the following tools instead: {1}", item.value, newNames), item.range, markers_js_1.MarkerSeverity.Info));
                            }
                        }
                        else {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.toolNotFound', "Unknown tool '{0}'.", item.value), item.range, markers_js_1.MarkerSeverity.Warning));
                        }
                    }
                }
            }
        }
    }
    validateApplyTo(attributes, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.applyTo);
        if (!attribute) {
            return;
        }
        if (attribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.applyToMustBeString', "The 'applyTo' attribute must be a string."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        const pattern = attribute.value.value;
        try {
            const patterns = (0, glob_js_1.splitGlobAware)(pattern, ',');
            if (patterns.length === 0) {
                report(toMarker((0, nls_js_1.localize)('promptValidator.applyToMustBeValidGlob', "The 'applyTo' attribute must be a valid glob pattern."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
                return;
            }
            for (const pattern of patterns) {
                const globPattern = (0, glob_js_1.parse)(pattern);
                if ((0, glob_js_1.isEmptyPattern)(globPattern)) {
                    report(toMarker((0, nls_js_1.localize)('promptValidator.applyToMustBeValidGlob', "The 'applyTo' attribute must be a valid glob pattern."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
                    return;
                }
            }
        }
        catch (_error) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.applyToMustBeValidGlob', "The 'applyTo' attribute must be a valid glob pattern."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
        }
    }
    validateExcludeAgent(attributes, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.excludeAgent);
        if (!attribute) {
            return;
        }
        if (attribute.value.type !== 'array') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.excludeAgentMustBeArray', "The 'excludeAgent' attribute must be an array."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
    }
    validateHandoffs(attributes, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.handOffs);
        if (!attribute) {
            return;
        }
        if (attribute.value.type !== 'array') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.handoffsMustBeArray', "The 'handoffs' attribute must be an array."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        for (const item of attribute.value.items) {
            if (item.type !== 'object') {
                report(toMarker((0, nls_js_1.localize)('promptValidator.eachHandoffMustBeObject', "Each handoff in the 'handoffs' attribute must be an object with 'label', 'agent', 'prompt' and optional 'send'."), item.range, markers_js_1.MarkerSeverity.Error));
                continue;
            }
            const required = new Set(['label', 'agent', 'prompt']);
            for (const prop of item.properties) {
                switch (prop.key.value) {
                    case 'label':
                        if (prop.value.type !== 'string' || prop.value.value.trim().length === 0) {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.handoffLabelMustBeNonEmptyString', "The 'label' property in a handoff must be a non-empty string."), prop.value.range, markers_js_1.MarkerSeverity.Error));
                        }
                        break;
                    case 'agent':
                        if (prop.value.type !== 'string' || prop.value.value.trim().length === 0) {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.handoffAgentMustBeNonEmptyString', "The 'agent' property in a handoff must be a non-empty string."), prop.value.range, markers_js_1.MarkerSeverity.Error));
                        }
                        else {
                            this.validateAgentValue(prop.value, report);
                        }
                        break;
                    case 'prompt':
                        if (prop.value.type !== 'string') {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.handoffPromptMustBeString', "The 'prompt' property in a handoff must be a string."), prop.value.range, markers_js_1.MarkerSeverity.Error));
                        }
                        break;
                    case 'send':
                        if (prop.value.type !== 'boolean') {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.handoffSendMustBeBoolean', "The 'send' property in a handoff must be a boolean."), prop.value.range, markers_js_1.MarkerSeverity.Error));
                        }
                        break;
                    case 'showContinueOn':
                        if (prop.value.type !== 'boolean') {
                            report(toMarker((0, nls_js_1.localize)('promptValidator.handoffShowContinueOnMustBeBoolean', "The 'showContinueOn' property in a handoff must be a boolean."), prop.value.range, markers_js_1.MarkerSeverity.Error));
                        }
                        break;
                    default:
                        report(toMarker((0, nls_js_1.localize)('promptValidator.unknownHandoffProperty', "Unknown property '{0}' in handoff object. Supported properties are 'label', 'agent', 'prompt' and optional 'send', 'showContinueOn'.", prop.key.value), prop.value.range, markers_js_1.MarkerSeverity.Warning));
                }
                required.delete(prop.key.value);
            }
            if (required.size > 0) {
                report(toMarker((0, nls_js_1.localize)('promptValidator.missingHandoffProperties', "Missing required properties {0} in handoff object.", Array.from(required).map(s => `'${s}'`).join(', ')), item.range, markers_js_1.MarkerSeverity.Error));
            }
        }
    }
    validateInfer(attributes, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.infer);
        if (!attribute) {
            return;
        }
        if (attribute.value.type !== 'boolean') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.inferMustBeBoolean', "The 'infer' attribute must be a boolean."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
    }
    validateTarget(attributes, report) {
        const attribute = attributes.find(attr => attr.key === promptFileParser_js_1.PromptHeaderAttributes.target);
        if (!attribute) {
            return;
        }
        if (attribute.value.type !== 'string') {
            report(toMarker((0, nls_js_1.localize)('promptValidator.targetMustBeString', "The 'target' attribute must be a string."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        const targetValue = attribute.value.value.trim();
        if (targetValue.length === 0) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.targetMustBeNonEmpty', "The 'target' attribute must be a non-empty string."), attribute.value.range, markers_js_1.MarkerSeverity.Error));
            return;
        }
        const validTargets = ['github-copilot', 'vscode'];
        if (!validTargets.includes(targetValue)) {
            report(toMarker((0, nls_js_1.localize)('promptValidator.targetInvalidValue', "The 'target' attribute must be one of: {0}.", validTargets.join(', ')), attribute.value.range, markers_js_1.MarkerSeverity.Error));
        }
    }
}
exports.PromptValidator = PromptValidator;
const allAttributeNames = {
    [promptTypes_js_1.PromptsType.prompt]: [promptFileParser_js_1.PromptHeaderAttributes.name, promptFileParser_js_1.PromptHeaderAttributes.description, promptFileParser_js_1.PromptHeaderAttributes.model, promptFileParser_js_1.PromptHeaderAttributes.tools, promptFileParser_js_1.PromptHeaderAttributes.mode, promptFileParser_js_1.PromptHeaderAttributes.agent, promptFileParser_js_1.PromptHeaderAttributes.argumentHint],
    [promptTypes_js_1.PromptsType.instructions]: [promptFileParser_js_1.PromptHeaderAttributes.name, promptFileParser_js_1.PromptHeaderAttributes.description, promptFileParser_js_1.PromptHeaderAttributes.applyTo, promptFileParser_js_1.PromptHeaderAttributes.excludeAgent],
    [promptTypes_js_1.PromptsType.agent]: [promptFileParser_js_1.PromptHeaderAttributes.name, promptFileParser_js_1.PromptHeaderAttributes.description, promptFileParser_js_1.PromptHeaderAttributes.model, promptFileParser_js_1.PromptHeaderAttributes.tools, promptFileParser_js_1.PromptHeaderAttributes.advancedOptions, promptFileParser_js_1.PromptHeaderAttributes.handOffs, promptFileParser_js_1.PromptHeaderAttributes.argumentHint, promptFileParser_js_1.PromptHeaderAttributes.target, promptFileParser_js_1.PromptHeaderAttributes.infer]
};
const githubCopilotAgentAttributeNames = [promptFileParser_js_1.PromptHeaderAttributes.name, promptFileParser_js_1.PromptHeaderAttributes.description, promptFileParser_js_1.PromptHeaderAttributes.tools, promptFileParser_js_1.PromptHeaderAttributes.target, promptFileParser_js_1.GithubPromptHeaderAttributes.mcpServers, promptFileParser_js_1.PromptHeaderAttributes.infer];
const recommendedAttributeNames = {
    [promptTypes_js_1.PromptsType.prompt]: allAttributeNames[promptTypes_js_1.PromptsType.prompt].filter(name => !isNonRecommendedAttribute(name)),
    [promptTypes_js_1.PromptsType.instructions]: allAttributeNames[promptTypes_js_1.PromptsType.instructions].filter(name => !isNonRecommendedAttribute(name)),
    [promptTypes_js_1.PromptsType.agent]: allAttributeNames[promptTypes_js_1.PromptsType.agent].filter(name => !isNonRecommendedAttribute(name))
};
function getValidAttributeNames(promptType, includeNonRecommended, isGitHubTarget) {
    if (isGitHubTarget && promptType === promptTypes_js_1.PromptsType.agent) {
        return githubCopilotAgentAttributeNames;
    }
    return includeNonRecommended ? allAttributeNames[promptType] : recommendedAttributeNames[promptType];
}
function isNonRecommendedAttribute(attributeName) {
    return attributeName === promptFileParser_js_1.PromptHeaderAttributes.advancedOptions || attributeName === promptFileParser_js_1.PromptHeaderAttributes.excludeAgent || attributeName === promptFileParser_js_1.PromptHeaderAttributes.mode;
}
// The list of tools known to be used by GitHub Copilot custom agents
exports.knownGithubCopilotTools = [
    languageModelToolsService_js_1.SpecedToolAliases.execute, languageModelToolsService_js_1.SpecedToolAliases.read, languageModelToolsService_js_1.SpecedToolAliases.edit, languageModelToolsService_js_1.SpecedToolAliases.search, languageModelToolsService_js_1.SpecedToolAliases.agent,
];
function isGithubTarget(promptType, target) {
    return promptType === promptTypes_js_1.PromptsType.agent && target === promptFileParser_js_1.Target.GitHubCopilot;
}
function toMarker(message, range, severity = markers_js_1.MarkerSeverity.Error) {
    return { severity, message, ...range };
}
class PromptValidatorContribution extends lifecycle_js_1.Disposable {
    constructor(modelService, instantiationService, markerService, promptsService, languageModelsService, languageModelToolsService, chatModeService) {
        super();
        this.modelService = modelService;
        this.markerService = markerService;
        this.promptsService = promptsService;
        this.languageModelsService = languageModelsService;
        this.languageModelToolsService = languageModelToolsService;
        this.chatModeService = chatModeService;
        this.localDisposables = this._register(new lifecycle_js_1.DisposableStore());
        this.validator = instantiationService.createInstance(PromptValidator);
        this.updateRegistration();
    }
    updateRegistration() {
        this.localDisposables.clear();
        const trackers = new map_js_1.ResourceMap();
        this.localDisposables.add((0, lifecycle_js_1.toDisposable)(() => {
            trackers.forEach(tracker => tracker.dispose());
            trackers.clear();
        }));
        this.modelService.getModels().forEach(model => {
            const promptType = (0, promptTypes_js_1.getPromptsTypeForLanguageId)(model.getLanguageId());
            if (promptType) {
                trackers.set(model.uri, new ModelTracker(model, promptType, this.validator, this.promptsService, this.markerService));
            }
        });
        this.localDisposables.add(this.modelService.onModelAdded((model) => {
            const promptType = (0, promptTypes_js_1.getPromptsTypeForLanguageId)(model.getLanguageId());
            if (promptType && !trackers.has(model.uri)) {
                trackers.set(model.uri, new ModelTracker(model, promptType, this.validator, this.promptsService, this.markerService));
            }
        }));
        this.localDisposables.add(this.modelService.onModelRemoved((model) => {
            const tracker = trackers.get(model.uri);
            if (tracker) {
                tracker.dispose();
                trackers.delete(model.uri);
            }
        }));
        this.localDisposables.add(this.modelService.onModelLanguageChanged((event) => {
            const { model } = event;
            const tracker = trackers.get(model.uri);
            if (tracker) {
                tracker.dispose();
                trackers.delete(model.uri);
            }
            const promptType = (0, promptTypes_js_1.getPromptsTypeForLanguageId)(model.getLanguageId());
            if (promptType) {
                trackers.set(model.uri, new ModelTracker(model, promptType, this.validator, this.promptsService, this.markerService));
            }
        }));
        const validateAll = () => trackers.forEach(tracker => tracker.validate());
        this.localDisposables.add(this.languageModelToolsService.onDidChangeTools(() => validateAll()));
        this.localDisposables.add(this.chatModeService.onDidChangeChatModes(() => validateAll()));
        this.localDisposables.add(this.languageModelsService.onDidChangeLanguageModels(() => validateAll()));
    }
}
exports.PromptValidatorContribution = PromptValidatorContribution;
class ModelTracker extends lifecycle_js_1.Disposable {
    constructor(textModel, promptType, validator, promptsService, markerService) {
        super();
        this.textModel = textModel;
        this.promptType = promptType;
        this.validator = validator;
        this.promptsService = promptsService;
        this.markerService = markerService;
        this.delayer = this._register(new async_js_1.Delayer(200));
        this._register(textModel.onDidChangeContent(() => this.validate()));
        this.validate();
    }
    validate() {
        this.delayer.trigger(async () => {
            const markers = [];
            const ast = this.promptsService.getParsedPromptFile(this.textModel);
            await this.validator.validate(ast, this.promptType, m => markers.push(m));
            this.markerService.changeOne(exports.MARKERS_OWNER_ID, this.textModel.uri, markers);
        });
    }
    dispose() {
        this.markerService.remove(exports.MARKERS_OWNER_ID, [this.textModel.uri]);
        super.dispose();
    }
}
