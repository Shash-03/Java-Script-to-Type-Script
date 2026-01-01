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
const assert_1 = __importDefault(require("assert"));
const uuid = __importStar(require("../../../../../base/common/uuid.js"));
const platform_js_1 = require("../../../../../base/common/platform.js");
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const keybindings_js_1 = require("../../../../../base/common/keybindings.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const keybinding_js_1 = require("../../../../../platform/keybinding/common/keybinding.js");
const extensions_js_1 = require("../../../extensions/common/extensions.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const keybindingsEditorModel_js_1 = require("../../browser/keybindingsEditorModel.js");
const resolvedKeybindingItem_js_1 = require("../../../../../platform/keybinding/common/resolvedKeybindingItem.js");
const usLayoutResolvedKeybinding_js_1 = require("../../../../../platform/keybinding/common/usLayoutResolvedKeybinding.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const extensions_js_2 = require("../../../../../platform/extensions/common/extensions.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('KeybindingsEditorModel', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let testObject;
    let extensions = [];
    setup(() => {
        extensions = [];
        instantiationService = disposables.add(new instantiationServiceMock_js_1.TestInstantiationService());
        instantiationService.stub(keybinding_js_1.IKeybindingService, {});
        instantiationService.stub(extensions_js_1.IExtensionService, {
            whenInstalledExtensionsRegistered: () => Promise.resolve(true),
            get extensions() { return extensions; }
        });
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OS));
        disposables.add(commands_js_1.CommandsRegistry.registerCommand('command_without_keybinding', () => { }));
    });
    test('fetch returns default keybindings', async () => {
        const expected = prepareKeybindingService(aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'b' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }));
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch(''));
        assertKeybindingItems(actuals, expected);
    });
    test('fetch returns distinct keybindings', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = prepareKeybindingService(aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }));
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch(''));
        assertKeybindingItems(actuals, [expected[0]]);
    });
    test('fetch returns default keybindings at the top', async () => {
        const expected = prepareKeybindingService(aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'b' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }));
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch('').slice(0, 2), true);
        assertKeybindingItems(actuals, expected);
    });
    test('fetch returns default keybindings sorted by command id', async () => {
        const keybindings = prepareKeybindingService(aResolvedKeybindingItem({ command: 'b' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'c' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Backspace } }));
        const expected = [keybindings[2], keybindings[0], keybindings[1]];
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch(''));
        assertKeybindingItems(actuals, expected);
    });
    test('fetch returns user keybinding first if default and user has same id', async () => {
        const sameId = 'b' + uuid.generateUuid();
        const keybindings = prepareKeybindingService(aResolvedKeybindingItem({ command: sameId, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: sameId, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, isDefault: false }));
        const expected = [keybindings[1], keybindings[0]];
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch(''));
        assertKeybindingItems(actuals, expected);
    });
    test('fetch returns keybinding with titles first', async () => {
        const keybindings = prepareKeybindingService(aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'b' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'c' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'd' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }));
        registerCommandWithTitle(keybindings[1].command, 'B Title');
        registerCommandWithTitle(keybindings[3].command, 'A Title');
        const expected = [keybindings[3], keybindings[1], keybindings[0], keybindings[2]];
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'getKeybindings', () => keybindings);
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'getDefaultKeybindings', () => keybindings);
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch(''));
        assertKeybindingItems(actuals, expected);
    });
    test('fetch returns keybinding with user first if title and id matches', async () => {
        const sameId = 'b' + uuid.generateUuid();
        const keybindings = prepareKeybindingService(aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: sameId, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'c' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: sameId, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, isDefault: false }));
        registerCommandWithTitle(keybindings[1].command, 'Same Title');
        const expected = [keybindings[3], keybindings[1], keybindings[0], keybindings[2]];
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch(''));
        assertKeybindingItems(actuals, expected);
    });
    test('fetch returns default keybindings sorted by precedence', async () => {
        const expected = prepareKeybindingService(aResolvedKeybindingItem({ command: 'b' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'c' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }), aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Backspace } }));
        await testObject.resolve(new Map());
        const actuals = asResolvedKeybindingItems(testObject.fetch('', true));
        assertKeybindingItems(actuals, expected);
    });
    test('convert keybinding without title to entry', async () => {
        const expected = aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2' });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('')[0];
        assert_1.default.strictEqual(actual.keybindingItem.command, expected.command);
        assert_1.default.strictEqual(actual.keybindingItem.commandLabel, '');
        assert_1.default.strictEqual(actual.keybindingItem.commandDefaultLabel, null);
        assert_1.default.strictEqual(actual.keybindingItem.keybinding.getAriaLabel(), expected.resolvedKeybinding.getAriaLabel());
        assert_1.default.strictEqual(actual.keybindingItem.when, expected.when.serialize());
    });
    test('convert keybinding with title to entry', async () => {
        const expected = aResolvedKeybindingItem({ command: 'a' + uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2' });
        prepareKeybindingService(expected);
        registerCommandWithTitle(expected.command, 'Some Title');
        await testObject.resolve(new Map());
        const actual = testObject.fetch('')[0];
        assert_1.default.strictEqual(actual.keybindingItem.command, expected.command);
        assert_1.default.strictEqual(actual.keybindingItem.commandLabel, 'Some Title');
        assert_1.default.strictEqual(actual.keybindingItem.commandDefaultLabel, null);
        assert_1.default.strictEqual(actual.keybindingItem.keybinding.getAriaLabel(), expected.resolvedKeybinding.getAriaLabel());
        assert_1.default.strictEqual(actual.keybindingItem.when, expected.when.serialize());
    });
    test('convert without title and binding to entry', async () => {
        disposables.add(commands_js_1.CommandsRegistry.registerCommand('command_without_keybinding', () => { }));
        prepareKeybindingService();
        await testObject.resolve(new Map());
        const actual = testObject.fetch('').filter(element => element.keybindingItem.command === 'command_without_keybinding')[0];
        assert_1.default.strictEqual(actual.keybindingItem.command, 'command_without_keybinding');
        assert_1.default.strictEqual(actual.keybindingItem.commandLabel, '');
        assert_1.default.strictEqual(actual.keybindingItem.commandDefaultLabel, null);
        assert_1.default.strictEqual(actual.keybindingItem.keybinding, undefined);
        assert_1.default.strictEqual(actual.keybindingItem.when, '');
    });
    test('convert with title and without binding to entry', async () => {
        const id = 'a' + uuid.generateUuid();
        registerCommandWithTitle(id, 'some title');
        prepareKeybindingService();
        await testObject.resolve(new Map());
        const actual = testObject.fetch('').filter(element => element.keybindingItem.command === id)[0];
        assert_1.default.strictEqual(actual.keybindingItem.command, id);
        assert_1.default.strictEqual(actual.keybindingItem.commandLabel, 'some title');
        assert_1.default.strictEqual(actual.keybindingItem.commandDefaultLabel, null);
        assert_1.default.strictEqual(actual.keybindingItem.keybinding, undefined);
        assert_1.default.strictEqual(actual.keybindingItem.when, '');
    });
    test('filter by command id', async () => {
        const id = 'workbench.action.increaseViewSize';
        registerCommandWithTitle(id, 'some title');
        prepareKeybindingService();
        await testObject.resolve(new Map());
        const actual = testObject.fetch('workbench action view size').filter(element => element.keybindingItem.command === id)[0];
        assert_1.default.ok(actual);
    });
    test('filter by command title', async () => {
        const id = 'a' + uuid.generateUuid();
        registerCommandWithTitle(id, 'Increase view size');
        prepareKeybindingService();
        await testObject.resolve(new Map());
        const actual = testObject.fetch('increase size').filter(element => element.keybindingItem.command === id)[0];
        assert_1.default.ok(actual);
    });
    test('filter by system source', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2' });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('system').filter(element => element.keybindingItem.command === command)[0];
        assert_1.default.ok(actual);
    });
    test('filter by user source', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2', isDefault: false });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('user').filter(element => element.keybindingItem.command === command)[0];
        assert_1.default.ok(actual);
    });
    test('filter by default source with "@source: " prefix', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2', isDefault: true });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('@source: default').filter(element => element.keybindingItem.command === command)[0];
        assert_1.default.ok(actual);
    });
    test('filter by user source with "@source: " prefix', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2', isDefault: false });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('@source: user').filter(element => element.keybindingItem.command === command)[0];
        assert_1.default.ok(actual);
    });
    test('filter by command prefix with different commands', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2', isDefault: true });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command: uuid.generateUuid(), firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: true }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch(`@command:${command}`);
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.deepStrictEqual(actual[0].keybindingItem.command, command);
    });
    test('filter by command prefix with same commands', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'context1 && context2', isDefault: true });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: true }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch(`@command:${command}`);
        assert_1.default.strictEqual(actual.length, 2);
        assert_1.default.deepStrictEqual(actual[0].keybindingItem.command, command);
        assert_1.default.deepStrictEqual(actual[1].keybindingItem.command, command);
    });
    test('filter by when context', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('when context').filter(element => element.keybindingItem.command === command)[0];
        assert_1.default.ok(actual);
    });
    test('filter by cmd key', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected);
        await testObject.resolve(new Map());
        const actual = testObject.fetch('cmd').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by meta key', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('meta').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by command key', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('command').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by windows key', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Windows));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('windows').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by alt key', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('alt').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { altKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by option key', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('option').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { altKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by ctrl key', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('ctrl').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { ctrlKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by control key', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('control').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { ctrlKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by shift key', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('shift').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { shiftKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by arrow', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.RightArrow, modifiers: { shiftKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('arrow').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by modifier and key', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.RightArrow, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.RightArrow, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('alt right').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { altKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by key and modifier', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.RightArrow, modifiers: { altKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.RightArrow, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('right alt').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(0, actual.length);
    });
    test('filter by modifiers and key', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true, metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('alt cmd esc').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { altKey: true, metaKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by modifiers in random order and key', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('cmd shift esc').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true, shiftKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by first part', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Delete }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('cmd shift esc').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true, shiftKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter matches in chord part', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Delete }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('cmd del').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { metaKey: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, { keyCode: true });
    });
    test('filter matches first part and in chord part', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Delete }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.UpArrow }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('cmd shift esc del').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { shiftKey: true, metaKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, { keyCode: true });
    });
    test('filter exact matches', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"ctrl c"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { ctrlKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter exact matches with first and chord part', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"shift meta escape ctrl c"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { shiftKey: true, metaKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, { ctrlKey: true, keyCode: true });
    });
    test('filter exact matches with first and chord part no results', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.Delete, modifiers: { metaKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.UpArrow }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"cmd shift esc del"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(0, actual.length);
    });
    test('filter matches with + separator', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"control+c"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { ctrlKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter by keybinding prefix', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('@keybinding:control+c').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { ctrlKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter matches with + separator in first and chord parts', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"shift+meta+escape ctrl+c"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { shiftKey: true, metaKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, { keyCode: true, ctrlKey: true });
    });
    test('filter by keybinding prefix with chord', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('@keybinding:"shift+meta+escape ctrl+c"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { shiftKey: true, metaKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, { keyCode: true, ctrlKey: true });
    });
    test('filter exact matches with space #32993', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Space, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Backspace, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"ctrl+space"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
    });
    test('filter exact matches with user settings label', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.DownArrow } });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command: 'down', firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape } }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"down"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { keyCode: true });
    });
    test('filter exact matches also return chords', async () => {
        const command = 'a' + uuid.generateUuid();
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.KeyK, modifiers: { ctrlKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { shiftKey: true, metaKey: true } }, secondChord: { keyCode: keyCodes_js_1.KeyCode.KeyC, modifiers: { ctrlKey: true } }, when: 'whenContext1 && whenContext2', isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('"control+k"').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { ctrlKey: true, keyCode: true });
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.chordPart, {});
    });
    test('filter modifiers are not matched when not completely matched (prefix)', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const term = `alt.${uuid.generateUuid()}`;
        const command = `command.${term}`;
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command: 'some_command', firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch(term);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.strictEqual(command, actual[0].keybindingItem.command);
        assert_1.default.strictEqual(1, actual[0].commandIdMatches?.length);
    });
    test('filter modifiers are not matched when not completely matched (includes)', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const term = `abcaltdef.${uuid.generateUuid()}`;
        const command = `command.${term}`;
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command: 'some_command', firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch(term);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.strictEqual(command, actual[0].keybindingItem.command);
        assert_1.default.strictEqual(1, actual[0].commandIdMatches?.length);
    });
    test('filter modifiers are matched with complete term', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command = `command.${uuid.generateUuid()}`;
        const expected = aResolvedKeybindingItem({ command, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, isDefault: false });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command: 'some_command', firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape }, isDefault: false }));
        await testObject.resolve(new Map());
        const actual = testObject.fetch('alt').filter(element => element.keybindingItem.command === command);
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingMatches.firstPart, { altKey: true });
    });
    test('filter by extension', async () => {
        testObject = disposables.add(instantiationService.createInstance(keybindingsEditorModel_js_1.KeybindingsEditorModel, platform_js_1.OperatingSystem.Macintosh));
        const command1 = `command.${uuid.generateUuid()}`;
        const command2 = `command.${uuid.generateUuid()}`;
        extensions.push({ identifier: new extensions_js_2.ExtensionIdentifier('foo'), displayName: 'foo bar' }, { identifier: new extensions_js_2.ExtensionIdentifier('bar'), displayName: 'bar foo' });
        disposables.add(actions_js_1.MenuRegistry.addCommand({ id: command2, title: 'title', category: 'category', source: { id: extensions[1].identifier.value, title: extensions[1].displayName } }));
        const expected = aResolvedKeybindingItem({ command: command1, firstChord: { keyCode: keyCodes_js_1.KeyCode.Escape, modifiers: { altKey: true } }, isDefault: true, extensionId: extensions[0].identifier.value });
        prepareKeybindingService(expected, aResolvedKeybindingItem({ command: command2, isDefault: true }));
        await testObject.resolve(new Map());
        let actual = testObject.fetch('@ext:foo');
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingItem.command, command1);
        actual = testObject.fetch('@ext:"bar foo"');
        assert_1.default.strictEqual(1, actual.length);
        assert_1.default.deepStrictEqual(actual[0].keybindingItem.command, command2);
    });
    function prepareKeybindingService(...keybindingItems) {
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'getKeybindings', () => keybindingItems);
        instantiationService.stub(keybinding_js_1.IKeybindingService, 'getDefaultKeybindings', () => keybindingItems);
        return keybindingItems;
    }
    function registerCommandWithTitle(command, title) {
        disposables.add((0, actions_js_1.registerAction2)(class extends actions_js_1.Action2 {
            constructor() {
                super({
                    id: command,
                    title: { value: title, original: title },
                    f1: true
                });
            }
            async run() { }
        }));
    }
    function assertKeybindingItems(actual, expected) {
        assert_1.default.strictEqual(actual.length, expected.length);
        for (let i = 0; i < actual.length; i++) {
            assertKeybindingItem(actual[i], expected[i]);
        }
    }
    function assertKeybindingItem(actual, expected) {
        assert_1.default.strictEqual(actual.command, expected.command);
        if (actual.when) {
            assert_1.default.ok(!!expected.when);
            assert_1.default.strictEqual(actual.when.serialize(), expected.when.serialize());
        }
        else {
            assert_1.default.ok(!expected.when);
        }
        assert_1.default.strictEqual(actual.isDefault, expected.isDefault);
        if (actual.resolvedKeybinding) {
            assert_1.default.ok(!!expected.resolvedKeybinding);
            assert_1.default.strictEqual(actual.resolvedKeybinding.getLabel(), expected.resolvedKeybinding.getLabel());
        }
        else {
            assert_1.default.ok(!expected.resolvedKeybinding);
        }
    }
    function aResolvedKeybindingItem({ command, when, isDefault, firstChord, secondChord, extensionId }) {
        const aSimpleKeybinding = function (chord) {
            const { ctrlKey, shiftKey, altKey, metaKey } = chord.modifiers || { ctrlKey: false, shiftKey: false, altKey: false, metaKey: false };
            return new keybindings_js_1.KeyCodeChord(ctrlKey, shiftKey, altKey, metaKey, chord.keyCode);
        };
        const chords = [];
        if (firstChord) {
            chords.push(aSimpleKeybinding(firstChord));
            if (secondChord) {
                chords.push(aSimpleKeybinding(secondChord));
            }
        }
        const keybinding = chords.length > 0 ? new usLayoutResolvedKeybinding_js_1.USLayoutResolvedKeybinding(chords, platform_js_1.OS) : undefined;
        return new resolvedKeybindingItem_js_1.ResolvedKeybindingItem(keybinding, command || 'some command', null, when ? contextkey_js_1.ContextKeyExpr.deserialize(when) : undefined, isDefault === undefined ? true : isDefault, extensionId ?? null, false);
    }
    function asResolvedKeybindingItems(keybindingEntries, keepUnassigned = false) {
        if (!keepUnassigned) {
            keybindingEntries = keybindingEntries.filter(keybindingEntry => !!keybindingEntry.keybindingItem.keybinding);
        }
        return keybindingEntries.map(entry => entry.keybindingItem.keybindingItem);
    }
});
