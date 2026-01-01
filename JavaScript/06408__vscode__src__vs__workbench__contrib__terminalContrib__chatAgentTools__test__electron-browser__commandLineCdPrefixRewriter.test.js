"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const workbenchTestServices_js_1 = require("../../../../../test/browser/workbenchTestServices.js");
const commandLineCdPrefixRewriter_js_1 = require("../../browser/tools/commandLineRewriter/commandLineCdPrefixRewriter.js");
suite('CommandLineCdPrefixRewriter', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let rewriter;
    function createRewriteOptions(command, cwd, shell, os) {
        return {
            commandLine: command,
            cwd,
            shell,
            os
        };
    }
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)({}, store);
        rewriter = store.add(instantiationService.createInstance(commandLineCdPrefixRewriter_js_1.CommandLineCdPrefixRewriter));
    });
    suite('cd <cwd> && <suffix> -> <suffix>', () => {
        (!platform_js_1.isWindows ? suite : suite.skip)('Posix', () => {
            const cwd = uri_js_1.URI.file('/test/workspace');
            function t(commandLine, shell, expectedResult) {
                const options = createRewriteOptions(commandLine, cwd, shell, platform_js_1.OperatingSystem.Linux);
                const result = rewriter.rewrite(options);
                (0, assert_1.strictEqual)(result?.rewritten, expectedResult);
                if (expectedResult !== undefined) {
                    (0, assert_1.strictEqual)(result?.reasoning, 'Removed redundant cd command');
                }
            }
            test('should return undefined when no cd prefix pattern matches', () => t('echo hello world', 'bash', undefined));
            test('should return undefined when cd pattern does not have suffix', () => t('cd /some/path', 'bash', undefined));
            test('should rewrite command with ; separator when directory matches cwd', () => t('cd /test/workspace; npm test', 'pwsh', 'npm test'));
            test('should rewrite command with && separator when directory matches cwd', () => t('cd /test/workspace && npm install', 'bash', 'npm install'));
            test('should rewrite command when the path is wrapped in double quotes', () => t('cd "/test/workspace" && npm install', 'bash', 'npm install'));
            test('should not rewrite command when directory does not match cwd', () => t('cd /different/path && npm install', 'bash', undefined));
            test('should handle commands with complex suffixes', () => t('cd /test/workspace && npm install && npm test && echo "done"', 'bash', 'npm install && npm test && echo "done"'));
            test('should ignore any trailing forward slash', () => t('cd /test/workspace/ && npm install', 'bash', 'npm install'));
        });
        (platform_js_1.isWindows ? suite : suite.skip)('Windows', () => {
            const cwd = uri_js_1.URI.file('C:\\test\\workspace');
            function t(commandLine, shell, expectedResult) {
                const options = createRewriteOptions(commandLine, cwd, shell, platform_js_1.OperatingSystem.Windows);
                const result = rewriter.rewrite(options);
                (0, assert_1.strictEqual)(result?.rewritten, expectedResult);
                if (expectedResult !== undefined) {
                    (0, assert_1.strictEqual)(result?.reasoning, 'Removed redundant cd command');
                }
            }
            test('should ignore any trailing back slash', () => t('cd c:\\test\\workspace\\ && npm install', 'cmd', 'npm install'));
            test('should rewrite command with && separator when directory matches cwd', () => t('cd C:\\test\\workspace && npm test', 'cmd', 'npm test'));
            test('should rewrite command with ; separator when directory matches cwd - PowerShell style', () => t('cd C:\\test\\workspace; npm test', 'pwsh', 'npm test'));
            test('should not rewrite when cwd differs from cd path', () => t('cd C:\\different\\path && npm test', 'cmd', undefined));
            test('should handle case-insensitive comparison on Windows', () => t('cd c:\\test\\workspace && npm test', 'cmd', 'npm test'));
            test('should handle quoted paths', () => t('cd "C:\\test\\workspace" && npm test', 'cmd', 'npm test'));
            test('should handle cd /d flag when directory matches cwd', () => t('cd /d C:\\test\\workspace && echo hello', 'pwsh', 'echo hello'));
            test('should handle cd /d flag with quoted paths when directory matches cwd', () => t('cd /d "C:\\test\\workspace" && echo hello', 'pwsh', 'echo hello'));
            test('should not rewrite cd /d when directory does not match cwd', () => t('cd /d C:\\different\\path ; echo hello', 'pwsh', undefined));
            test('should handle cd /d flag with semicolon separator', () => t('cd /d C:\\test\\workspace; echo hello', 'pwsh', 'echo hello'));
        });
    });
});
