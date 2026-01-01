"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
require("mocha");
const node_assert_1 = require("node:assert");
const tokens_1 = require("../tokens");
const terminalSuggestMain_1 = require("../terminalSuggestMain");
suite('Terminal Suggest', () => {
    test('simple command', () => {
        (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo', cursorIndex: 'echo'.length }, undefined), tokens_1.TokenType.Command);
    });
    test('simple argument', () => {
        (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello', cursorIndex: 'echo hello'.length }, undefined), tokens_1.TokenType.Argument);
    });
    test('simple command, cursor mid text', () => {
        (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello', cursorIndex: 'echo'.length }, undefined), tokens_1.TokenType.Command);
    });
    test('simple argument, cursor mid text', () => {
        (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello', cursorIndex: 'echo hel'.length }, undefined), tokens_1.TokenType.Argument);
    });
    suite('reset to command', () => {
        test('|', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello | ', cursorIndex: 'echo hello | '.length }, undefined), tokens_1.TokenType.Command);
        });
        test(';', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; ', cursorIndex: 'echo hello; '.length }, undefined), tokens_1.TokenType.Command);
        });
        test('&&', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && ', cursorIndex: 'echo hello && '.length }, undefined), tokens_1.TokenType.Command);
        });
        test('||', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello || ', cursorIndex: 'echo hello || '.length }, undefined), tokens_1.TokenType.Command);
        });
    });
    suite('pwsh', () => {
        test('simple command', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'Write-Host', cursorIndex: 'Write-Host'.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Command);
        });
        test('simple argument', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'Write-Host hello', cursorIndex: 'Write-Host hello'.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Argument);
        });
        test('reset char', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: `Write-Host hello -and `, cursorIndex: `Write-Host hello -and `.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Command);
        });
        test('arguments after reset char', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: `Write-Host hello -and $true `, cursorIndex: `Write-Host hello -and $true `.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Argument);
        });
        test('; reset char', () => {
            (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: `Write-Host hello; `, cursorIndex: `Write-Host hello; `.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Command);
        });
        suite('multiple commands on the line', () => {
            test('multiple commands, cursor at end', () => {
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world', cursorIndex: 'echo hello && ech'.length }, undefined), tokens_1.TokenType.Command);
                // Bash
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world', cursorIndex: 'echo hello && ech'.length }, terminalSuggestMain_1.TerminalShellType.Bash), tokens_1.TokenType.Command);
                // Zsh
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world', cursorIndex: 'echo hello && ech'.length }, terminalSuggestMain_1.TerminalShellType.Zsh), tokens_1.TokenType.Command);
                // Fish (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world', cursorIndex: 'echo hello; ech'.length }, terminalSuggestMain_1.TerminalShellType.Fish), tokens_1.TokenType.Command);
                // PowerShell (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world', cursorIndex: 'echo hello; ech'.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Command);
            });
            test('multiple commands, cursor mid text', () => {
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world', cursorIndex: 'echo hello && echo w'.length }, undefined), tokens_1.TokenType.Argument);
                // Bash
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world', cursorIndex: 'echo hello && echo w'.length }, terminalSuggestMain_1.TerminalShellType.Bash), tokens_1.TokenType.Argument);
                // Zsh
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world', cursorIndex: 'echo hello && echo w'.length }, terminalSuggestMain_1.TerminalShellType.Zsh), tokens_1.TokenType.Argument);
                // Fish (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world', cursorIndex: 'echo hello; echo w'.length }, terminalSuggestMain_1.TerminalShellType.Fish), tokens_1.TokenType.Argument);
                // PowerShell (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world', cursorIndex: 'echo hello; echo w'.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Argument);
            });
            test('multiple commands, cursor at end with reset char', () => {
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world; ', cursorIndex: 'echo hello && echo world; '.length }, undefined), tokens_1.TokenType.Command);
                // Bash
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world; ', cursorIndex: 'echo hello && echo world; '.length }, terminalSuggestMain_1.TerminalShellType.Bash), tokens_1.TokenType.Command);
                // Zsh
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world; ', cursorIndex: 'echo hello && echo world; '.length }, terminalSuggestMain_1.TerminalShellType.Zsh), tokens_1.TokenType.Command);
                // Fish (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world; ', cursorIndex: 'echo hello; echo world; '.length }, terminalSuggestMain_1.TerminalShellType.Fish), tokens_1.TokenType.Command);
                // PowerShell (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world; ', cursorIndex: 'echo hello; echo world; '.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Command);
            });
            test('multiple commands, cursor mid text with reset char', () => {
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world; ', cursorIndex: 'echo hello && echo worl'.length }, undefined), tokens_1.TokenType.Argument);
                // Bash
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world; ', cursorIndex: 'echo hello && echo worl'.length }, terminalSuggestMain_1.TerminalShellType.Bash), tokens_1.TokenType.Argument);
                // Zsh
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello && echo world; ', cursorIndex: 'echo hello && echo worl'.length }, terminalSuggestMain_1.TerminalShellType.Zsh), tokens_1.TokenType.Argument);
                // Fish (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world; ', cursorIndex: 'echo hello; echo worl'.length }, terminalSuggestMain_1.TerminalShellType.Fish), tokens_1.TokenType.Argument);
                // PowerShell (use ';' as separator)
                (0, node_assert_1.strictEqual)((0, tokens_1.getTokenType)({ commandLine: 'echo hello; echo world; ', cursorIndex: 'echo hello; echo worl'.length }, terminalSuggestMain_1.TerminalShellType.PowerShell), tokens_1.TokenType.Argument);
            });
        });
    });
});
