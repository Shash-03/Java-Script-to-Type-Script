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
const assert = __importStar(require("assert"));
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const storage_js_1 = require("../../../../../../platform/storage/common/storage.js");
const languageModelToolsConfirmationService_js_1 = require("../../../browser/tools/languageModelToolsConfirmationService.js");
const chatService_js_1 = require("../../../common/chatService/chatService.js");
const languageModelToolsService_js_1 = require("../../../common/tools/languageModelToolsService.js");
suite('LanguageModelToolsConfirmationService', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let service;
    let instantiationService;
    setup(() => {
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        instantiationService.stub(storage_js_1.IStorageService, store.add(new storage_js_1.InMemoryStorageService()));
        service = store.add(instantiationService.createInstance(languageModelToolsConfirmationService_js_1.LanguageModelToolsConfirmationService));
    });
    function createToolRef(toolId, source = languageModelToolsService_js_1.ToolDataSource.Internal, parameters = {}) {
        return { toolId, source, parameters };
    }
    function createMcpToolRef(toolId, definitionId, serverLabel, parameters = {}) {
        return {
            toolId,
            source: {
                type: 'mcp',
                label: serverLabel,
                serverLabel,
                instructions: undefined,
                collectionId: 'testCollection',
                definitionId
            },
            parameters
        };
    }
    test('getPreConfirmAction returns undefined by default', () => {
        const ref = createToolRef('testTool');
        const result = service.getPreConfirmAction(ref);
        assert.strictEqual(result, undefined);
    });
    test('getPostConfirmAction returns undefined by default', () => {
        const ref = createToolRef('testTool');
        const result = service.getPostConfirmAction(ref);
        assert.strictEqual(result, undefined);
    });
    test('getPreConfirmActions returns default tool-level actions', () => {
        const ref = createToolRef('testTool');
        const actions = service.getPreConfirmActions(ref);
        assert.ok(actions.length >= 3);
        assert.ok(actions.some(a => a.label.includes('Session')));
        assert.ok(actions.some(a => a.label.includes('Workspace')));
        assert.ok(actions.some(a => a.label.includes('Always Allow')));
    });
    test('getPostConfirmActions returns default tool-level actions', () => {
        const ref = createToolRef('testTool');
        const actions = service.getPostConfirmActions(ref);
        assert.ok(actions.length >= 3);
        assert.ok(actions.some(a => a.label.includes('Session')));
        assert.ok(actions.some(a => a.label.includes('Workspace')));
        assert.ok(actions.some(a => a.label.includes('Always Allow')));
    });
    test('getPreConfirmActions includes server-level actions for MCP tools', () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        const actions = service.getPreConfirmActions(ref);
        assert.ok(actions.some(a => a.label.includes('Test Server') && a.label.includes('Session')));
        assert.ok(actions.some(a => a.label.includes('Test Server') && a.label.includes('Workspace')));
        assert.ok(actions.some(a => a.label.includes('Test Server') && a.label.includes('Always Allow')));
    });
    test('getPostConfirmActions includes server-level actions for MCP tools', () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        const actions = service.getPostConfirmActions(ref);
        assert.ok(actions.some(a => a.label.includes('Test Server') && a.label.includes('Session')));
        assert.ok(actions.some(a => a.label.includes('Test Server') && a.label.includes('Workspace')));
        assert.ok(actions.some(a => a.label.includes('Test Server') && a.label.includes('Always Allow')));
    });
    test('pre-execution session confirmation works', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPreConfirmActions(ref);
        const sessionAction = actions.find(a => a.label.includes('Session') && !a.label.includes('Server'));
        assert.ok(sessionAction);
        await sessionAction.select();
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
    });
    test('pre-execution workspace confirmation works', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPreConfirmActions(ref);
        const workspaceAction = actions.find(a => a.label.includes('Workspace') && !a.label.includes('Server'));
        assert.ok(workspaceAction);
        await workspaceAction.select();
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('pre-execution profile confirmation works', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPreConfirmActions(ref);
        const profileAction = actions.find(a => a.label.includes('Always Allow') && !a.label.includes('Server'));
        assert.ok(profileAction);
        await profileAction.select();
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'profile' });
    });
    test('post-execution session confirmation works', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPostConfirmActions(ref);
        const sessionAction = actions.find(a => a.label.includes('Session') && !a.label.includes('Server'));
        assert.ok(sessionAction);
        await sessionAction.select();
        const result = service.getPostConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
    });
    test('post-execution workspace confirmation works', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPostConfirmActions(ref);
        const workspaceAction = actions.find(a => a.label.includes('Workspace') && !a.label.includes('Server'));
        assert.ok(workspaceAction);
        await workspaceAction.select();
        const result = service.getPostConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('post-execution profile confirmation works', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPostConfirmActions(ref);
        const profileAction = actions.find(a => a.label.includes('Always Allow') && !a.label.includes('Server'));
        assert.ok(profileAction);
        await profileAction.select();
        const result = service.getPostConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'profile' });
    });
    test('MCP server-level pre-execution session confirmation works', async () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        const actions = service.getPreConfirmActions(ref);
        const serverAction = actions.find(a => a.label.includes('Test Server') && a.label.includes('Session'));
        assert.ok(serverAction);
        await serverAction.select();
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
    });
    test('MCP server-level pre-execution workspace confirmation works', async () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        const actions = service.getPreConfirmActions(ref);
        const serverAction = actions.find(a => a.label.includes('Test Server') && a.label.includes('Workspace'));
        assert.ok(serverAction);
        await serverAction.select();
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('MCP server-level pre-execution profile confirmation works', async () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        const actions = service.getPreConfirmActions(ref);
        const serverAction = actions.find(a => a.label.includes('Test Server') && a.label.includes('Always Allow'));
        assert.ok(serverAction);
        await serverAction.select();
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'profile' });
    });
    test('MCP server-level post-execution session confirmation works', async () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        const actions = service.getPostConfirmActions(ref);
        const serverAction = actions.find(a => a.label.includes('Test Server') && a.label.includes('Session'));
        assert.ok(serverAction);
        await serverAction.select();
        const result = service.getPostConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
    });
    test('MCP server-level confirmation applies to all tools from that server', async () => {
        const ref1 = createMcpToolRef('mcpTool1', 'serverId', 'Test Server');
        const ref2 = createMcpToolRef('mcpTool2', 'serverId', 'Test Server');
        const actions = service.getPreConfirmActions(ref1);
        const serverAction = actions.find(a => a.label.includes('Test Server') && a.label.includes('Session'));
        assert.ok(serverAction);
        await serverAction.select();
        const result1 = service.getPreConfirmAction(ref1);
        const result2 = service.getPreConfirmAction(ref2);
        assert.deepStrictEqual(result1, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
        assert.deepStrictEqual(result2, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
    });
    test('tool-level confirmation takes precedence over server-level confirmation', async () => {
        const ref = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        // Set server-level confirmation
        const serverActions = service.getPreConfirmActions(ref);
        const serverAction = serverActions.find(a => a.label.includes('Test Server') && a.label.includes('Session'));
        assert.ok(serverAction);
        await serverAction.select();
        // Set tool-level confirmation to a different scope
        const toolActions = service.getPreConfirmActions(ref);
        const toolAction = toolActions.find(a => !a.label.includes('Test Server') && a.label.includes('Workspace'));
        assert.ok(toolAction);
        await toolAction.select();
        // Tool-level should take precedence
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('registerConfirmationContribution allows custom pre-confirm actions', () => {
        const contribution = {
            getPreConfirmAction: (ref) => {
                return { type: chatService_js_1.ToolConfirmKind.UserAction };
            }
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        const ref = createToolRef('customTool');
        const result = service.getPreConfirmAction(ref);
        assert.ok(result);
        assert.strictEqual(result.type, chatService_js_1.ToolConfirmKind.UserAction);
    });
    test('registerConfirmationContribution allows custom post-confirm actions', () => {
        const contribution = {
            getPostConfirmAction: (ref) => {
                return { type: chatService_js_1.ToolConfirmKind.UserAction };
            }
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        const ref = createToolRef('customTool');
        const result = service.getPostConfirmAction(ref);
        assert.ok(result);
        assert.strictEqual(result.type, chatService_js_1.ToolConfirmKind.UserAction);
    });
    test('registerConfirmationContribution allows custom pre-confirm action list', () => {
        const customActions = [
            {
                label: 'Custom Action 1',
                select: async () => true
            },
            {
                label: 'Custom Action 2',
                select: async () => true
            }
        ];
        const contribution = {
            getPreConfirmActions: (ref) => customActions
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        const ref = createToolRef('customTool');
        const actions = service.getPreConfirmActions(ref);
        // Should include both custom actions and default actions
        assert.ok(actions.some(a => a.label === 'Custom Action 1'));
        assert.ok(actions.some(a => a.label === 'Custom Action 2'));
        assert.ok(actions.some(a => a.label.includes('Session')));
    });
    test('registerConfirmationContribution with canUseDefaultApprovals=false only shows custom actions', () => {
        const customActions = [
            {
                label: 'Custom Action Only',
                select: async () => true
            }
        ];
        const contribution = {
            canUseDefaultApprovals: false,
            getPreConfirmActions: (ref) => customActions
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        const ref = createToolRef('customTool');
        const actions = service.getPreConfirmActions(ref);
        assert.strictEqual(actions.length, 1);
        assert.strictEqual(actions[0].label, 'Custom Action Only');
    });
    test('contribution getPreConfirmAction takes precedence over default stores', () => {
        const contribution = {
            getPreConfirmAction: (ref) => {
                return { type: chatService_js_1.ToolConfirmKind.UserAction };
            }
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        // Contribution should take precedence even without setting default
        const ref = createToolRef('customTool');
        const result = service.getPreConfirmAction(ref);
        assert.ok(result);
        assert.strictEqual(result.type, chatService_js_1.ToolConfirmKind.UserAction);
    });
    test('contribution with canUseDefaultApprovals=false prevents default store checks', () => {
        const contribution = {
            canUseDefaultApprovals: false,
            getPreConfirmAction: () => undefined
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        const ref = createToolRef('customTool');
        const actions = service.getPreConfirmActions(ref);
        // Should have no actions since canUseDefaultApprovals is false
        assert.strictEqual(actions.length, 0);
    });
    test('resetToolAutoConfirmation clears all confirmations', async () => {
        const ref1 = createToolRef('tool1');
        const ref2 = createMcpToolRef('mcpTool', 'serverId', 'Test Server');
        // Set some confirmations
        const actions1 = service.getPreConfirmActions(ref1);
        const sessionAction1 = actions1.find(a => a.label.includes('Session') && !a.label.includes('Server'));
        assert.ok(sessionAction1);
        await sessionAction1.select();
        const actions2 = service.getPreConfirmActions(ref2);
        const serverAction = actions2.find(a => a.label.includes('Test Server') && a.label.includes('Session'));
        assert.ok(serverAction);
        await serverAction.select();
        // Verify they're set
        assert.ok(service.getPreConfirmAction(ref1));
        assert.ok(service.getPreConfirmAction(ref2));
        // Reset
        service.resetToolAutoConfirmation();
        // Verify they're cleared
        assert.strictEqual(service.getPreConfirmAction(ref1), undefined);
        assert.strictEqual(service.getPreConfirmAction(ref2), undefined);
    });
    test('resetToolAutoConfirmation calls contribution reset', () => {
        let resetCalled = false;
        const contribution = {
            reset: () => {
                resetCalled = true;
            }
        };
        store.add(service.registerConfirmationContribution('customTool', contribution));
        service.resetToolAutoConfirmation();
        assert.strictEqual(resetCalled, true);
    });
    test('disposing contribution registration removes it', () => {
        const contribution = {
            getPreConfirmAction: (ref) => {
                return { type: chatService_js_1.ToolConfirmKind.UserAction };
            }
        };
        const disposable = service.registerConfirmationContribution('customTool', contribution);
        const ref = createToolRef('customTool');
        let result = service.getPreConfirmAction(ref);
        assert.ok(result);
        assert.strictEqual(result.type, chatService_js_1.ToolConfirmKind.UserAction);
        disposable.dispose();
        result = service.getPreConfirmAction(ref);
        assert.strictEqual(result, undefined);
    });
    test('different tools have independent confirmations', async () => {
        const ref1 = createToolRef('tool1');
        const ref2 = createToolRef('tool2');
        // Set session for tool1
        const actions1 = service.getPreConfirmActions(ref1);
        const sessionAction = actions1.find(a => a.label.includes('Session') && !a.label.includes('Server'));
        assert.ok(sessionAction);
        await sessionAction.select();
        // Set workspace for tool2
        const actions2 = service.getPreConfirmActions(ref2);
        const workspaceAction = actions2.find(a => a.label.includes('Workspace') && !a.label.includes('Server'));
        assert.ok(workspaceAction);
        await workspaceAction.select();
        // Verify they're independent
        const result1 = service.getPreConfirmAction(ref1);
        const result2 = service.getPreConfirmAction(ref2);
        assert.deepStrictEqual(result1, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
        assert.deepStrictEqual(result2, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('pre and post execution confirmations are independent', async () => {
        const ref = createToolRef('testTool');
        // Set pre-execution to session
        const preActions = service.getPreConfirmActions(ref);
        const preSessionAction = preActions.find(a => a.label.includes('Session') && !a.label.includes('Server'));
        assert.ok(preSessionAction);
        await preSessionAction.select();
        // Set post-execution to workspace
        const postActions = service.getPostConfirmActions(ref);
        const postWorkspaceAction = postActions.find(a => a.label.includes('Workspace') && !a.label.includes('Server'));
        assert.ok(postWorkspaceAction);
        await postWorkspaceAction.select();
        // Verify they're independent
        const preResult = service.getPreConfirmAction(ref);
        const postResult = service.getPostConfirmAction(ref);
        assert.deepStrictEqual(preResult, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
        assert.deepStrictEqual(postResult, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('different MCP servers have independent confirmations', async () => {
        const ref1 = createMcpToolRef('tool1', 'server1', 'Server 1');
        const ref2 = createMcpToolRef('tool2', 'server2', 'Server 2');
        // Set server1 to session
        const actions1 = service.getPreConfirmActions(ref1);
        const serverAction1 = actions1.find(a => a.label.includes('Server 1') && a.label.includes('Session'));
        assert.ok(serverAction1);
        await serverAction1.select();
        // Set server2 to workspace
        const actions2 = service.getPreConfirmActions(ref2);
        const serverAction2 = actions2.find(a => a.label.includes('Server 2') && a.label.includes('Workspace'));
        assert.ok(serverAction2);
        await serverAction2.select();
        // Verify they're independent
        const result1 = service.getPreConfirmAction(ref1);
        const result2 = service.getPreConfirmAction(ref2);
        assert.deepStrictEqual(result1, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
        assert.deepStrictEqual(result2, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'workspace' });
    });
    test('actions return true when select is called', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPreConfirmActions(ref);
        for (const action of actions) {
            const result = await action.select();
            assert.strictEqual(result, true);
        }
    });
    test('session confirmations are stored in memory only', async () => {
        const ref = createToolRef('testTool');
        const actions = service.getPreConfirmActions(ref);
        const sessionAction = actions.find(a => a.label.includes('Session') && !a.label.includes('Server'));
        assert.ok(sessionAction);
        await sessionAction.select();
        // Verify it's set
        const result = service.getPreConfirmAction(ref);
        assert.deepStrictEqual(result, { type: chatService_js_1.ToolConfirmKind.LmServicePerTool, scope: 'session' });
        // Create new service instance (simulating restart)
        const newService = store.add(instantiationService.createInstance(languageModelToolsConfirmationService_js_1.LanguageModelToolsConfirmationService));
        // Session confirmation should not persist
        const newResult = newService.getPreConfirmAction(ref);
        assert.strictEqual(newResult, undefined);
    });
});
