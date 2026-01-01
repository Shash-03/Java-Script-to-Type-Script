"use strict";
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
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importStar(require("assert"));
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const terminalCompletionModel_js_1 = require("../../browser/terminalCompletionModel.js");
const simpleCompletionModel_js_1 = require("../../../../../services/suggest/browser/simpleCompletionModel.js");
const terminalCompletionItem_js_1 = require("../../browser/terminalCompletionItem.js");
function createItem(options) {
    return new terminalCompletionItem_js_1.TerminalCompletionItem({
        ...options,
        kind: options.kind ?? terminalCompletionItem_js_1.TerminalCompletionItemKind.Method,
        label: options.label || 'defaultLabel',
        provider: options.provider || 'defaultProvider',
        replacementRange: options.replacementRange || [0, 1],
    });
}
function createFileItems(...labels) {
    return labels.map(label => createItem({ label, kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File }));
}
function createFileItemsModel(...labels) {
    return new terminalCompletionModel_js_1.TerminalCompletionModel(createFileItems(...labels), new simpleCompletionModel_js_1.LineContext('', 0));
}
function createFolderItems(...labels) {
    return labels.map(label => createItem({ label, kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder }));
}
function createFolderItemsModel(...labels) {
    return new terminalCompletionModel_js_1.TerminalCompletionModel(createFolderItems(...labels), new simpleCompletionModel_js_1.LineContext('', 0));
}
function assertItems(model, labels) {
    assert_1.default.deepStrictEqual(model.items.map(i => i.completion.label), labels);
    assert_1.default.strictEqual(model.items.length, labels.length); // sanity check
}
suite('TerminalCompletionModel', function () {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let model;
    test('should handle an empty list', function () {
        model = new terminalCompletionModel_js_1.TerminalCompletionModel([], new simpleCompletionModel_js_1.LineContext('', 0));
        assert_1.default.strictEqual(model.items.length, 0);
    });
    test('should handle a list with one item', function () {
        model = new terminalCompletionModel_js_1.TerminalCompletionModel([
            createItem({ label: 'a' }),
        ], new simpleCompletionModel_js_1.LineContext('', 0));
        assert_1.default.strictEqual(model.items.length, 1);
        assert_1.default.strictEqual(model.items[0].completion.label, 'a');
    });
    test('should sort alphabetically', function () {
        model = new terminalCompletionModel_js_1.TerminalCompletionModel([
            createItem({ label: 'b' }),
            createItem({ label: 'z' }),
            createItem({ label: 'a' }),
        ], new simpleCompletionModel_js_1.LineContext('', 0));
        assert_1.default.strictEqual(model.items.length, 3);
        assert_1.default.strictEqual(model.items[0].completion.label, 'a');
        assert_1.default.strictEqual(model.items[1].completion.label, 'b');
        assert_1.default.strictEqual(model.items[2].completion.label, 'z');
    });
    test('fuzzy matching', () => {
        const initial = [
            '.\\.eslintrc',
            '.\\resources\\',
            '.\\scripts\\',
            '.\\src\\',
        ];
        const expected = [
            '.\\scripts\\',
            '.\\src\\',
            '.\\.eslintrc',
            '.\\resources\\',
        ];
        model = new terminalCompletionModel_js_1.TerminalCompletionModel(initial.map(e => (createItem({ label: e }))), new simpleCompletionModel_js_1.LineContext('s', 0));
        assertItems(model, expected);
    });
    suite('files and folders', () => {
        test('should deprioritize files that start with underscore', function () {
            const initial = ['_a', 'a', 'z'];
            const expected = ['a', 'z', '_a'];
            assertItems(createFileItemsModel(...initial), expected);
            assertItems(createFolderItemsModel(...initial), expected);
        });
        test('should ignore the dot in dotfiles when sorting', function () {
            const initial = ['b', '.a', 'a', '.b'];
            const expected = ['.a', 'a', 'b', '.b'];
            assertItems(createFileItemsModel(...initial), expected);
            assertItems(createFolderItemsModel(...initial), expected);
        });
        test('should handle many files and folders correctly', function () {
            // This is VS Code's root directory with some python items added that have special
            // sorting
            const items = [
                ...createFolderItems('__pycache', '.build', '.configurations', '.devcontainer', '.eslint-plugin-local', '.github', '.profile-oss', '.vscode', '.vscode-test', 'build', 'cli', 'extensions', 'node_modules', 'out', 'remote', 'resources', 'scripts', 'src', 'test'),
                ...createFileItems('__init__.py', '.editorconfig', '.eslint-ignore', '.git-blame-ignore-revs', '.gitattributes', '.gitignore', '.lsifrc.json', '.mailmap', '.mention-bot', '.npmrc', '.nvmrc', '.vscode-test.js', 'cglicenses.json', 'cgmanifest.json', 'CodeQL.yml', 'CONTRIBUTING.md', 'eslint.config.js', 'gulpfile.js', 'LICENSE.txt', 'package-lock.json', 'package.json', 'product.json', 'README.md', 'SECURITY.md', 'ThirdPartyNotices.txt', 'tsfmt.json')
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('', 0));
            assertItems(model, [
                '.build',
                'build',
                'cglicenses.json',
                'cgmanifest.json',
                'cli',
                'CodeQL.yml',
                '.configurations',
                'CONTRIBUTING.md',
                '.devcontainer',
                '.editorconfig',
                'eslint.config.js',
                '.eslint-ignore',
                '.eslint-plugin-local',
                'extensions',
                '.gitattributes',
                '.git-blame-ignore-revs',
                '.github',
                '.gitignore',
                'gulpfile.js',
                'LICENSE.txt',
                '.lsifrc.json',
                '.mailmap',
                '.mention-bot',
                'node_modules',
                '.npmrc',
                '.nvmrc',
                'out',
                'package.json',
                'package-lock.json',
                'product.json',
                '.profile-oss',
                'README.md',
                'remote',
                'resources',
                'scripts',
                'SECURITY.md',
                'src',
                'test',
                'ThirdPartyNotices.txt',
                'tsfmt.json',
                '.vscode',
                '.vscode-test',
                '.vscode-test.js',
                '__init__.py',
                '__pycache',
            ]);
        });
    });
    suite('Punctuation', () => {
        test('punctuation chars should be below other methods', function () {
            const items = [
                createItem({ label: 'a' }),
                createItem({ label: 'b' }),
                createItem({ label: ',' }),
                createItem({ label: ';' }),
                createItem({ label: ':' }),
                createItem({ label: 'c' }),
                createItem({ label: '[' }),
                createItem({ label: '...' }),
            ];
            model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('', 0));
            assertItems(model, ['a', 'b', 'c', ',', ';', ':', '[', '...']);
        });
        test('punctuation chars should be below other files', function () {
            const items = [
                createItem({ label: '..' }),
                createItem({ label: '...' }),
                createItem({ label: '../' }),
                createItem({ label: './a/' }),
                createItem({ label: './b/' }),
            ];
            model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('', 0));
            assertItems(model, ['./a/', './b/', '..', '...', '../']);
        });
    });
    suite('inline completions', () => {
        function createItems(kind) {
            return [
                ...createFolderItems('a', 'c'),
                ...createFileItems('b', 'd'),
                new terminalCompletionItem_js_1.TerminalCompletionItem({
                    label: 'ab',
                    provider: 'core',
                    replacementRange: [0, 0],
                    kind
                })
            ];
        }
        suite('InlineSuggestion', () => {
            test('should put on top generally', function () {
                const model = new terminalCompletionModel_js_1.TerminalCompletionModel(createItems(terminalCompletionItem_js_1.TerminalCompletionItemKind.InlineSuggestion), new simpleCompletionModel_js_1.LineContext('', 0));
                (0, assert_1.strictEqual)(model.items[0].completion.label, 'ab');
            });
            test('should NOT put on top when there\'s an exact match of another item', function () {
                const model = new terminalCompletionModel_js_1.TerminalCompletionModel(createItems(terminalCompletionItem_js_1.TerminalCompletionItemKind.InlineSuggestion), new simpleCompletionModel_js_1.LineContext('a', 0));
                (0, assert_1.notStrictEqual)(model.items[0].completion.label, 'ab');
                (0, assert_1.strictEqual)(model.items[1].completion.label, 'ab');
            });
        });
        suite('InlineSuggestionAlwaysOnTop', () => {
            test('should put on top generally', function () {
                const model = new terminalCompletionModel_js_1.TerminalCompletionModel(createItems(terminalCompletionItem_js_1.TerminalCompletionItemKind.InlineSuggestionAlwaysOnTop), new simpleCompletionModel_js_1.LineContext('', 0));
                (0, assert_1.strictEqual)(model.items[0].completion.label, 'ab');
            });
            test('should put on top even if there\'s an exact match of another item', function () {
                const model = new terminalCompletionModel_js_1.TerminalCompletionModel(createItems(terminalCompletionItem_js_1.TerminalCompletionItemKind.InlineSuggestionAlwaysOnTop), new simpleCompletionModel_js_1.LineContext('a', 0));
                (0, assert_1.strictEqual)(model.items[0].completion.label, 'ab');
            });
        });
    });
    suite('git branch priority sorting', () => {
        test('should prioritize main and master branches for git commands', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'feature-branch' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'master' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'development' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'main' })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('git checkout ', 0));
            assertItems(model, ['main', 'master', 'development', 'feature-branch']);
        });
        test('should prioritize main and master branches for git switch command', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'feature-branch' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'main' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'another-feature' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'master' })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('git switch ', 0));
            assertItems(model, ['main', 'master', 'another-feature', 'feature-branch']);
        });
        test('should not prioritize main and master for non-git commands', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'feature-branch' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'master' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'main' })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('ls ', 0));
            assertItems(model, ['feature-branch', 'main', 'master']);
        });
        test('should handle git commands with leading whitespace', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'feature-branch' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'master' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'main' })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('  git checkout ', 0));
            assertItems(model, ['main', 'master', 'feature-branch']);
        });
        test('should work with complex label objects', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: { label: 'feature-branch', description: 'Feature branch' } }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: { label: 'master', description: 'Master branch' } }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: { label: 'main', description: 'Main branch' } })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('git checkout ', 0));
            assertItems(model, [
                { label: 'main', description: 'Main branch' },
                { label: 'master', description: 'Master branch' },
                { label: 'feature-branch', description: 'Feature branch' },
            ]);
        });
        test('should not prioritize branches with similar names', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'mainline' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'masterpiece' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'main' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'master' })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('git checkout ', 0));
            assertItems(model, ['main', 'master', 'mainline', 'masterpiece']);
        });
        test('should prioritize for git branch -d', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'main' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'master' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'dev' })
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('git branch -d ', 0));
            assertItems(model, ['main', 'master', 'dev']);
        });
    });
    suite('mixed kind sorting', () => {
        test('should sort arguments before flags and options', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Flag, label: '--verbose' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Option, label: '--config' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'value2' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'value1' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Flag, label: '--all' }),
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('cmd ', 0));
            assertItems(model, ['value1', 'value2', '--all', '--config', '--verbose']);
        });
        test('should sort by kind hierarchy: methods/aliases, arguments, others, files/folders', () => {
            const items = [
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File, label: 'file.txt' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Flag, label: '--flag' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, label: 'arg' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Method, label: 'method' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder, label: 'folder/' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Option, label: '--option' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Alias, label: 'alias' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.SymbolicLinkFile, label: 'file2.txt' }),
                createItem({ kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.SymbolicLinkFolder, label: 'folder2/' }),
            ];
            const model = new terminalCompletionModel_js_1.TerminalCompletionModel(items, new simpleCompletionModel_js_1.LineContext('', 0));
            assertItems(model, ['alias', 'method', 'arg', '--flag', '--option', 'file2.txt', 'file.txt', 'folder/', 'folder2/']);
        });
    });
});
