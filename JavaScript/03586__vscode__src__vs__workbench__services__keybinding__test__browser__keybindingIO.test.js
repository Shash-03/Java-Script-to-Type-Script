"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const keyCodes_js_1 = require("../../../../../base/common/keyCodes.js");
const keybindings_js_1 = require("../../../../../base/common/keybindings.js");
const keybindingParser_js_1 = require("../../../../../base/common/keybindingParser.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const keybindingIO_js_1 = require("../../common/keybindingIO.js");
const keybindingsTestUtils_js_1 = require("../../../../../platform/keybinding/test/common/keybindingsTestUtils.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('keybindingIO', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('serialize/deserialize', () => {
        function testOneSerialization(keybinding, expected, msg, OS) {
            const usLayoutResolvedKeybinding = (0, keybindingsTestUtils_js_1.createUSLayoutResolvedKeybinding)(keybinding, OS);
            const actualSerialized = usLayoutResolvedKeybinding.getUserSettingsLabel();
            assert_1.default.strictEqual(actualSerialized, expected, expected + ' - ' + msg);
        }
        function testSerialization(keybinding, expectedWin, expectedMac, expectedLinux) {
            testOneSerialization(keybinding, expectedWin, 'win', platform_js_1.OperatingSystem.Windows);
            testOneSerialization(keybinding, expectedMac, 'mac', platform_js_1.OperatingSystem.Macintosh);
            testOneSerialization(keybinding, expectedLinux, 'linux', platform_js_1.OperatingSystem.Linux);
        }
        function testOneDeserialization(keybinding, _expected, msg, OS) {
            const actualDeserialized = keybindingParser_js_1.KeybindingParser.parseKeybinding(keybinding);
            const expected = (0, keybindings_js_1.decodeKeybinding)(_expected, OS);
            assert_1.default.deepStrictEqual(actualDeserialized, expected, keybinding + ' - ' + msg);
        }
        function testDeserialization(inWin, inMac, inLinux, expected) {
            testOneDeserialization(inWin, expected, 'win', platform_js_1.OperatingSystem.Windows);
            testOneDeserialization(inMac, expected, 'mac', platform_js_1.OperatingSystem.Macintosh);
            testOneDeserialization(inLinux, expected, 'linux', platform_js_1.OperatingSystem.Linux);
        }
        function testRoundtrip(keybinding, expectedWin, expectedMac, expectedLinux) {
            testSerialization(keybinding, expectedWin, expectedMac, expectedLinux);
            testDeserialization(expectedWin, expectedMac, expectedLinux, keybinding);
        }
        testRoundtrip(keyCodes_js_1.KeyCode.Digit0, '0', '0', '0');
        testRoundtrip(keyCodes_js_1.KeyCode.KeyA, 'a', 'a', 'a');
        testRoundtrip(keyCodes_js_1.KeyCode.UpArrow, 'up', 'up', 'up');
        testRoundtrip(keyCodes_js_1.KeyCode.RightArrow, 'right', 'right', 'right');
        testRoundtrip(keyCodes_js_1.KeyCode.DownArrow, 'down', 'down', 'down');
        testRoundtrip(keyCodes_js_1.KeyCode.LeftArrow, 'left', 'left', 'left');
        // one modifier
        testRoundtrip(keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyA, 'alt+a', 'alt+a', 'alt+a');
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyA, 'ctrl+a', 'cmd+a', 'ctrl+a');
        testRoundtrip(keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyA, 'shift+a', 'shift+a', 'shift+a');
        testRoundtrip(keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'win+a', 'ctrl+a', 'meta+a');
        // two modifiers
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyA, 'ctrl+alt+a', 'alt+cmd+a', 'ctrl+alt+a');
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.KeyA, 'ctrl+shift+a', 'shift+cmd+a', 'ctrl+shift+a');
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'ctrl+win+a', 'ctrl+cmd+a', 'ctrl+meta+a');
        testRoundtrip(keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyA, 'shift+alt+a', 'shift+alt+a', 'shift+alt+a');
        testRoundtrip(keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'shift+win+a', 'ctrl+shift+a', 'shift+meta+a');
        testRoundtrip(keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'alt+win+a', 'ctrl+alt+a', 'alt+meta+a');
        // three modifiers
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyA, 'ctrl+shift+alt+a', 'shift+alt+cmd+a', 'ctrl+shift+alt+a');
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'ctrl+shift+win+a', 'ctrl+shift+cmd+a', 'ctrl+shift+meta+a');
        testRoundtrip(keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'shift+alt+win+a', 'ctrl+shift+alt+a', 'shift+alt+meta+a');
        // all modifiers
        testRoundtrip(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA, 'ctrl+shift+alt+win+a', 'ctrl+shift+alt+cmd+a', 'ctrl+shift+alt+meta+a');
        // chords
        testRoundtrip((0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyA, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyA), 'ctrl+a ctrl+a', 'cmd+a cmd+a', 'ctrl+a ctrl+a');
        testRoundtrip((0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow), 'ctrl+up ctrl+up', 'cmd+up cmd+up', 'ctrl+up ctrl+up');
        // OEM keys
        testRoundtrip(keyCodes_js_1.KeyCode.Semicolon, ';', ';', ';');
        testRoundtrip(keyCodes_js_1.KeyCode.Equal, '=', '=', '=');
        testRoundtrip(keyCodes_js_1.KeyCode.Comma, ',', ',', ',');
        testRoundtrip(keyCodes_js_1.KeyCode.Minus, '-', '-', '-');
        testRoundtrip(keyCodes_js_1.KeyCode.Period, '.', '.', '.');
        testRoundtrip(keyCodes_js_1.KeyCode.Slash, '/', '/', '/');
        testRoundtrip(keyCodes_js_1.KeyCode.Backquote, '`', '`', '`');
        testRoundtrip(keyCodes_js_1.KeyCode.ABNT_C1, 'abnt_c1', 'abnt_c1', 'abnt_c1');
        testRoundtrip(keyCodes_js_1.KeyCode.ABNT_C2, 'abnt_c2', 'abnt_c2', 'abnt_c2');
        testRoundtrip(keyCodes_js_1.KeyCode.BracketLeft, '[', '[', '[');
        testRoundtrip(keyCodes_js_1.KeyCode.Backslash, '\\', '\\', '\\');
        testRoundtrip(keyCodes_js_1.KeyCode.BracketRight, ']', ']', ']');
        testRoundtrip(keyCodes_js_1.KeyCode.Quote, '\'', '\'', '\'');
        testRoundtrip(keyCodes_js_1.KeyCode.OEM_8, 'oem_8', 'oem_8', 'oem_8');
        testRoundtrip(keyCodes_js_1.KeyCode.IntlBackslash, 'oem_102', 'oem_102', 'oem_102');
        // OEM aliases
        testDeserialization('OEM_1', 'OEM_1', 'OEM_1', keyCodes_js_1.KeyCode.Semicolon);
        testDeserialization('OEM_PLUS', 'OEM_PLUS', 'OEM_PLUS', keyCodes_js_1.KeyCode.Equal);
        testDeserialization('OEM_COMMA', 'OEM_COMMA', 'OEM_COMMA', keyCodes_js_1.KeyCode.Comma);
        testDeserialization('OEM_MINUS', 'OEM_MINUS', 'OEM_MINUS', keyCodes_js_1.KeyCode.Minus);
        testDeserialization('OEM_PERIOD', 'OEM_PERIOD', 'OEM_PERIOD', keyCodes_js_1.KeyCode.Period);
        testDeserialization('OEM_2', 'OEM_2', 'OEM_2', keyCodes_js_1.KeyCode.Slash);
        testDeserialization('OEM_3', 'OEM_3', 'OEM_3', keyCodes_js_1.KeyCode.Backquote);
        testDeserialization('ABNT_C1', 'ABNT_C1', 'ABNT_C1', keyCodes_js_1.KeyCode.ABNT_C1);
        testDeserialization('ABNT_C2', 'ABNT_C2', 'ABNT_C2', keyCodes_js_1.KeyCode.ABNT_C2);
        testDeserialization('OEM_4', 'OEM_4', 'OEM_4', keyCodes_js_1.KeyCode.BracketLeft);
        testDeserialization('OEM_5', 'OEM_5', 'OEM_5', keyCodes_js_1.KeyCode.Backslash);
        testDeserialization('OEM_6', 'OEM_6', 'OEM_6', keyCodes_js_1.KeyCode.BracketRight);
        testDeserialization('OEM_7', 'OEM_7', 'OEM_7', keyCodes_js_1.KeyCode.Quote);
        testDeserialization('OEM_8', 'OEM_8', 'OEM_8', keyCodes_js_1.KeyCode.OEM_8);
        testDeserialization('OEM_102', 'OEM_102', 'OEM_102', keyCodes_js_1.KeyCode.IntlBackslash);
        // accepts '-' as separator
        testDeserialization('ctrl-shift-alt-win-a', 'ctrl-shift-alt-cmd-a', 'ctrl-shift-alt-meta-a', keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA);
        // various input mistakes
        testDeserialization(' ctrl-shift-alt-win-A ', ' shift-alt-cmd-Ctrl-A ', ' ctrl-shift-alt-META-A ', keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.KeyA);
    });
    test('deserialize scan codes', () => {
        assert_1.default.deepStrictEqual(keybindingParser_js_1.KeybindingParser.parseKeybinding('ctrl+shift+[comma] ctrl+/'), new keybindings_js_1.Keybinding([new keybindings_js_1.ScanCodeChord(true, true, false, false, keyCodes_js_1.ScanCode.Comma), new keybindings_js_1.KeyCodeChord(true, false, false, false, keyCodes_js_1.KeyCode.Slash)]));
    });
    test('issue #10452 - invalid command', () => {
        const strJSON = `[{ "key": "ctrl+k ctrl+f", "command": ["firstcommand", "seccondcommand"] }]`;
        const userKeybinding = JSON.parse(strJSON)[0];
        const keybindingItem = keybindingIO_js_1.KeybindingIO.readUserKeybindingItem(userKeybinding);
        assert_1.default.strictEqual(keybindingItem.command, null);
    });
    test('issue #10452 - invalid when', () => {
        const strJSON = `[{ "key": "ctrl+k ctrl+f", "command": "firstcommand", "when": [] }]`;
        const userKeybinding = JSON.parse(strJSON)[0];
        const keybindingItem = keybindingIO_js_1.KeybindingIO.readUserKeybindingItem(userKeybinding);
        assert_1.default.strictEqual(keybindingItem.when, undefined);
    });
    test('issue #10452 - invalid key', () => {
        const strJSON = `[{ "key": [], "command": "firstcommand" }]`;
        const userKeybinding = JSON.parse(strJSON)[0];
        const keybindingItem = keybindingIO_js_1.KeybindingIO.readUserKeybindingItem(userKeybinding);
        assert_1.default.deepStrictEqual(keybindingItem.keybinding, null);
    });
    test('issue #10452 - invalid key 2', () => {
        const strJSON = `[{ "key": "", "command": "firstcommand" }]`;
        const userKeybinding = JSON.parse(strJSON)[0];
        const keybindingItem = keybindingIO_js_1.KeybindingIO.readUserKeybindingItem(userKeybinding);
        assert_1.default.deepStrictEqual(keybindingItem.keybinding, null);
    });
    test('test commands args', () => {
        const strJSON = `[{ "key": "ctrl+k ctrl+f", "command": "firstcommand", "when": [], "args": { "text": "theText" } }]`;
        const userKeybinding = JSON.parse(strJSON)[0];
        const keybindingItem = keybindingIO_js_1.KeybindingIO.readUserKeybindingItem(userKeybinding);
        assert_1.default.strictEqual(keybindingItem.commandArgs.text, 'theText');
    });
});
