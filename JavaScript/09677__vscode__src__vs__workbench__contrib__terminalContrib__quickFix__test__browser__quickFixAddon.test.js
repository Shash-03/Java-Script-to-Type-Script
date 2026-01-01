"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const amdX_js_1 = require("../../../../../../amdX.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const editorTestServices_js_1 = require("../../../../../../editor/test/browser/editorTestServices.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const contextMenuService_js_1 = require("../../../../../../platform/contextview/browser/contextMenuService.js");
const contextView_js_1 = require("../../../../../../platform/contextview/browser/contextView.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const label_js_1 = require("../../../../../../platform/label/common/label.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const opener_js_1 = require("../../../../../../platform/opener/common/opener.js");
const storage_js_1 = require("../../../../../../platform/storage/common/storage.js");
const capabilities_js_1 = require("../../../../../../platform/terminal/common/capabilities/capabilities.js");
const commandDetectionCapability_js_1 = require("../../../../../../platform/terminal/common/capabilities/commandDetectionCapability.js");
const terminalCapabilityStore_js_1 = require("../../../../../../platform/terminal/common/capabilities/terminalCapabilityStore.js");
const quickFix_js_1 = require("../../browser/quickFix.js");
const quickFixAddon_js_1 = require("../../browser/quickFixAddon.js");
const terminalQuickFixBuiltinActions_js_1 = require("../../browser/terminalQuickFixBuiltinActions.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const uuid_js_1 = require("../../../../../../base/common/uuid.js");
suite('QuickFixAddon', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let quickFixAddon;
    let commandDetection;
    let commandService;
    let openerService;
    let labelService;
    let terminal;
    let instantiationService;
    setup(async () => {
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        terminal = store.add(new TerminalCtor({
            allowProposedApi: true,
            cols: 80,
            rows: 30
        }));
        instantiationService.stub(storage_js_1.IStorageService, store.add(new workbenchTestServices_js_1.TestStorageService()));
        instantiationService.stub(quickFix_js_1.ITerminalQuickFixService, {
            onDidRegisterProvider: event_js_1.Event.None,
            onDidUnregisterProvider: event_js_1.Event.None,
            onDidRegisterCommandSelector: event_js_1.Event.None,
            extensionQuickFixes: Promise.resolve([])
        });
        instantiationService.stub(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService());
        labelService = instantiationService.stub(label_js_1.ILabelService, {});
        const capabilities = store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore());
        instantiationService.stub(log_js_1.ILogService, new log_js_1.NullLogService());
        commandDetection = store.add(instantiationService.createInstance(commandDetectionCapability_js_1.CommandDetectionCapability, terminal));
        capabilities.add(capabilities_js_1.TerminalCapability.CommandDetection, commandDetection);
        instantiationService.stub(contextView_js_1.IContextMenuService, store.add(instantiationService.createInstance(contextMenuService_js_1.ContextMenuService)));
        openerService = instantiationService.stub(opener_js_1.IOpenerService, {});
        commandService = new editorTestServices_js_1.TestCommandService(instantiationService);
        quickFixAddon = instantiationService.createInstance(quickFixAddon_js_1.TerminalQuickFixAddon, (0, uuid_js_1.generateUuid)(), [], capabilities);
        terminal.loadAddon(quickFixAddon);
    });
    suite('registerCommandFinishedListener & getMatchActions', () => {
        suite('gitSimilarCommand', () => {
            const expectedMap = new Map();
            const command = `git sttatus`;
            let output = `git: 'sttatus' is not a git command. See 'git --help'.

			The most similar command is
			status`;
            const exitCode = 1;
            const actions = [{
                    id: 'Git Similar',
                    enabled: true,
                    label: 'Run: git status',
                    tooltip: 'Run: git status',
                    command: 'git status'
                }];
            const outputLines = output.split('\n');
            setup(() => {
                const command = (0, terminalQuickFixBuiltinActions_js_1.gitSimilar)();
                expectedMap.set(command.commandLineMatcher.toString(), [command]);
                quickFixAddon.registerCommandFinishedListener(command);
            });
            suite('returns undefined when', () => {
                test('output does not match', async () => {
                    (0, assert_1.strictEqual)(await ((0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, exitCode, [`invalid output`]), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('command does not match', async () => {
                    (0, assert_1.strictEqual)(await ((0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(`gt sttatus`, output, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, exitCode, outputLines), expectedMap, commandService, openerService, labelService)), undefined);
                });
            });
            suite('returns actions when', () => {
                test('expected unix exit code', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, exitCode, outputLines), expectedMap, commandService, openerService, labelService)), actions);
                });
                test('matching exit status', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, 2, outputLines), expectedMap, commandService, openerService, labelService)), actions);
                });
            });
            suite('returns match', () => {
                test('returns match', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, exitCode, outputLines), expectedMap, commandService, openerService, labelService)), actions);
                });
                test('returns multiple match', async () => {
                    output = `git: 'pu' is not a git command. See 'git --help'.
				The most similar commands are
						pull
						push`;
                    const actions = [{
                            id: 'Git Similar',
                            enabled: true,
                            label: 'Run: git pull',
                            tooltip: 'Run: git pull',
                            command: 'git pull'
                        }, {
                            id: 'Git Similar',
                            enabled: true,
                            label: 'Run: git push',
                            tooltip: 'Run: git push',
                            command: 'git push'
                        }];
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand('git pu', output, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, exitCode, output.split('\n')), expectedMap, commandService, openerService, labelService)), actions);
                });
                test('passes any arguments through', async () => {
                    output = `git: 'checkoutt' is not a git command. See 'git --help'.
				The most similar commands are
						checkout`;
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand('git checkoutt .', output, terminalQuickFixBuiltinActions_js_1.GitSimilarOutputRegex, exitCode, output.split('\n')), expectedMap, commandService, openerService, labelService)), [{
                            id: 'Git Similar',
                            enabled: true,
                            label: 'Run: git checkout .',
                            tooltip: 'Run: git checkout .',
                            command: 'git checkout .'
                        }]);
                });
            });
        });
        suite('gitTwoDashes', () => {
            const expectedMap = new Map();
            const command = `git add . -all`;
            const output = 'error: did you mean `--all` (with two dashes)?';
            const exitCode = 1;
            const actions = [{
                    id: 'Git Two Dashes',
                    enabled: true,
                    label: 'Run: git add . --all',
                    tooltip: 'Run: git add . --all',
                    command: 'git add . --all'
                }];
            setup(() => {
                const command = (0, terminalQuickFixBuiltinActions_js_1.gitTwoDashes)();
                expectedMap.set(command.commandLineMatcher.toString(), [command]);
                quickFixAddon.registerCommandFinishedListener(command);
            });
            suite('returns undefined when', () => {
                test('output does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.GitTwoDashesRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('command does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(`gt sttatus`, output, terminalQuickFixBuiltinActions_js_1.GitTwoDashesRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
            });
            suite('returns actions when', () => {
                test('expected unix exit code', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitTwoDashesRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
                });
                test('matching exit status', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitTwoDashesRegex, 2), expectedMap, commandService, openerService, labelService)), actions);
                });
            });
        });
        suite('gitFastForwardPull', () => {
            const expectedMap = new Map();
            const command = `git checkout vnext`;
            const output = 'Already on \'vnext\' \n Your branch is behind \'origin/vnext\' by 1 commit, and can be fast-forwarded.';
            const exitCode = 0;
            const actions = [{
                    id: 'Git Fast Forward Pull',
                    enabled: true,
                    label: 'Run: git pull',
                    tooltip: 'Run: git pull',
                    command: 'git pull'
                }];
            setup(() => {
                const command = (0, terminalQuickFixBuiltinActions_js_1.gitFastForwardPull)();
                expectedMap.set(command.commandLineMatcher.toString(), [command]);
                quickFixAddon.registerCommandFinishedListener(command);
            });
            suite('returns undefined when', () => {
                test('output does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.GitFastForwardPullOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('command does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(`gt add`, output, terminalQuickFixBuiltinActions_js_1.GitFastForwardPullOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('exit code does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitFastForwardPullOutputRegex, 2), expectedMap, commandService, openerService, labelService)), undefined);
                });
            });
            suite('returns actions when', () => {
                test('matching exit status, command, ouput', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitFastForwardPullOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
                });
            });
        });
        if (!platform_js_1.isWindows) {
            suite('freePort', () => {
                const expectedMap = new Map();
                const portCommand = `yarn start dev`;
                const output = `yarn run v1.22.17
			warning ../../package.json: No license field
			Error: listen EADDRINUSE: address already in use 0.0.0.0:3000
				at Server.setupListenHandle [as _listen2] (node:net:1315:16)
				at listenInCluster (node:net:1363:12)
				at doListen (node:net:1501:7)
				at processTicksAndRejections (node:internal/process/task_queues:84:21)
			Emitted 'error' event on WebSocketServer instance at:
				at Server.emit (node:events:394:28)
				at emitErrorNT (node:net:1342:8)
				at processTicksAndRejections (node:internal/process/task_queues:83:21) {
			}
			error Command failed with exit code 1.
			info Visit https://yarnpkg.com/en/docs/cli/run for documentation about this command.`;
                const actionOptions = [{
                        id: 'Free Port',
                        label: 'Free port 3000',
                        run: true,
                        tooltip: 'Free port 3000',
                        enabled: true
                    }];
                setup(() => {
                    const command = (0, terminalQuickFixBuiltinActions_js_1.freePort)(() => Promise.resolve());
                    expectedMap.set(command.commandLineMatcher.toString(), [command]);
                    quickFixAddon.registerCommandFinishedListener(command);
                });
                suite('returns undefined when', () => {
                    test('output does not match', async () => {
                        (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(portCommand, `invalid output`, terminalQuickFixBuiltinActions_js_1.FreePortOutputRegex), expectedMap, commandService, openerService, labelService)), undefined);
                    });
                });
                test('returns actions', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(portCommand, output, terminalQuickFixBuiltinActions_js_1.FreePortOutputRegex), expectedMap, commandService, openerService, labelService)), actionOptions);
                });
            });
        }
        suite('gitPushSetUpstream', () => {
            const expectedMap = new Map();
            const command = `git push`;
            const output = `fatal: The current branch test22 has no upstream branch.
			To push the current branch and set the remote as upstream, use

				git push --set-upstream origin test22`;
            const exitCode = 128;
            const actions = [{
                    id: 'Git Push Set Upstream',
                    enabled: true,
                    label: 'Run: git push --set-upstream origin test22',
                    tooltip: 'Run: git push --set-upstream origin test22',
                    command: 'git push --set-upstream origin test22'
                }];
            setup(() => {
                const command = (0, terminalQuickFixBuiltinActions_js_1.gitPushSetUpstream)();
                expectedMap.set(command.commandLineMatcher.toString(), [command]);
                quickFixAddon.registerCommandFinishedListener(command);
            });
            suite('returns undefined when', () => {
                test('output does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('command does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(`git status`, output, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
            });
            suite('returns actions when', () => {
                test('expected unix exit code', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
                });
                test('matching exit status', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, 2), expectedMap, commandService, openerService, labelService)), actions);
                });
            });
        });
        suite('gitCreatePr', () => {
            const expectedMap = new Map();
            const command = `git push`;
            const output = `Total 0 (delta 0), reused 0 (delta 0), pack-reused 0
			remote:
			remote: Create a pull request for 'test22' on GitHub by visiting:
			remote:      https://github.com/meganrogge/xterm.js/pull/new/test22
			remote:
			To https://github.com/meganrogge/xterm.js
			 * [new branch]        test22 -> test22
			Branch 'test22' set up to track remote branch 'test22' from 'origin'. `;
            const exitCode = 0;
            const actions = [{
                    id: 'Git Create Pr',
                    enabled: true,
                    label: 'Open: https://github.com/meganrogge/xterm.js/pull/new/test22',
                    tooltip: 'Open: https://github.com/meganrogge/xterm.js/pull/new/test22',
                    uri: uri_js_1.URI.parse('https://github.com/meganrogge/xterm.js/pull/new/test22')
                }];
            setup(() => {
                const command = (0, terminalQuickFixBuiltinActions_js_1.gitCreatePr)();
                expectedMap.set(command.commandLineMatcher.toString(), [command]);
                quickFixAddon.registerCommandFinishedListener(command);
            });
            suite('returns undefined when', () => {
                test('output does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.GitCreatePrOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('command does not match', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(`git status`, output, terminalQuickFixBuiltinActions_js_1.GitCreatePrOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
                });
                test('failure exit status', async () => {
                    (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitCreatePrOutputRegex, 2), expectedMap, commandService, openerService, labelService)), undefined);
                });
            });
            suite('returns actions when', () => {
                test('expected unix exit code', async () => {
                    assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitCreatePrOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
                });
            });
        });
    });
    suite('gitPush - multiple providers', () => {
        const expectedMap = new Map();
        const command = `git push`;
        const output = `fatal: The current branch test22 has no upstream branch.
		To push the current branch and set the remote as upstream, use

			git push --set-upstream origin test22`;
        const exitCode = 128;
        const actions = [{
                id: 'Git Push Set Upstream',
                enabled: true,
                label: 'Run: git push --set-upstream origin test22',
                tooltip: 'Run: git push --set-upstream origin test22',
                command: 'git push --set-upstream origin test22'
            }];
        setup(() => {
            const pushCommand = (0, terminalQuickFixBuiltinActions_js_1.gitPushSetUpstream)();
            const prCommand = (0, terminalQuickFixBuiltinActions_js_1.gitCreatePr)();
            quickFixAddon.registerCommandFinishedListener(prCommand);
            expectedMap.set(pushCommand.commandLineMatcher.toString(), [pushCommand, prCommand]);
        });
        suite('returns undefined when', () => {
            test('output does not match', async () => {
                (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
            });
            test('command does not match', async () => {
                (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(`git status`, output, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
            });
        });
        suite('returns actions when', () => {
            test('expected unix exit code', async () => {
                assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
            });
            test('matching exit status', async () => {
                assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.GitPushOutputRegex, 2), expectedMap, commandService, openerService, labelService)), actions);
            });
        });
    });
    suite('pwsh feedback providers', () => {
        suite('General', () => {
            const expectedMap = new Map();
            const command = `not important`;
            const output = [
                `...`,
                ``,
                `Suggestion [General]:`,
                `  The most similar commands are: python3, python3m, pamon, python3.6, rtmon, echo, pushd, etsn, pwsh, pwconv.`,
                ``,
                `Suggestion [cmd-not-found]:`,
                `  Command 'python' not found, but can be installed with:`,
                `  sudo apt install python3`,
                `  sudo apt install python`,
                `  sudo apt install python-minimal`,
                `  You also have python3 installed, you can run 'python3' instead.'`,
                ``,
            ].join('\n');
            const exitCode = 128;
            const actions = [
                'python3',
                'python3m',
                'pamon',
                'python3.6',
                'rtmon',
                'echo',
                'pushd',
                'etsn',
                'pwsh',
                'pwconv',
            ].map(command => {
                return {
                    id: 'Pwsh General Error',
                    enabled: true,
                    label: `Run: ${command}`,
                    tooltip: `Run: ${command}`,
                    command: command
                };
            });
            setup(() => {
                const pushCommand = (0, terminalQuickFixBuiltinActions_js_1.pwshGeneralError)();
                quickFixAddon.registerCommandFinishedListener(pushCommand);
                expectedMap.set(pushCommand.commandLineMatcher.toString(), [pushCommand]);
            });
            test('returns undefined when output does not match', async () => {
                (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.PwshGeneralErrorOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
            });
            test('returns actions when output matches', async () => {
                assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.PwshGeneralErrorOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
            });
        });
        suite('Unix cmd-not-found', () => {
            const expectedMap = new Map();
            const command = `not important`;
            const output = [
                `...`,
                ``,
                `Suggestion [General]`,
                `  The most similar commands are: python3, python3m, pamon, python3.6, rtmon, echo, pushd, etsn, pwsh, pwconv.`,
                ``,
                `Suggestion [cmd-not-found]:`,
                `  Command 'python' not found, but can be installed with:`,
                `  sudo apt install python3`,
                `  sudo apt install python`,
                `  sudo apt install python-minimal`,
                `  You also have python3 installed, you can run 'python3' instead.'`,
                ``,
            ].join('\n');
            const exitCode = 128;
            const actions = [
                'sudo apt install python3',
                'sudo apt install python',
                'sudo apt install python-minimal',
                'python3',
            ].map(command => {
                return {
                    id: 'Pwsh Unix Command Not Found Error',
                    enabled: true,
                    label: `Run: ${command}`,
                    tooltip: `Run: ${command}`,
                    command: command
                };
            });
            setup(() => {
                const pushCommand = (0, terminalQuickFixBuiltinActions_js_1.pwshUnixCommandNotFoundError)();
                quickFixAddon.registerCommandFinishedListener(pushCommand);
                expectedMap.set(pushCommand.commandLineMatcher.toString(), [pushCommand]);
            });
            test('returns undefined when output does not match', async () => {
                (0, assert_1.strictEqual)((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, `invalid output`, terminalQuickFixBuiltinActions_js_1.PwshUnixCommandNotFoundErrorOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), undefined);
            });
            test('returns actions when output matches', async () => {
                assertMatchOptions((await (0, quickFixAddon_js_1.getQuickFixesForCommand)([], terminal, createCommand(command, output, terminalQuickFixBuiltinActions_js_1.PwshUnixCommandNotFoundErrorOutputRegex, exitCode), expectedMap, commandService, openerService, labelService)), actions);
            });
        });
    });
});
function createCommand(command, output, outputMatcher, exitCode, outputLines) {
    return {
        cwd: '',
        commandStartLineContent: '',
        markProperties: {},
        executedX: undefined,
        startX: undefined,
        command,
        isTrusted: true,
        exitCode,
        getOutput: () => { return output; },
        getOutputMatch: (_matcher) => {
            if (outputMatcher) {
                const regexMatch = output.match(outputMatcher) ?? undefined;
                if (regexMatch) {
                    return outputLines ? { regexMatch, outputLines } : { regexMatch, outputLines: [] };
                }
            }
            return undefined;
        },
        timestamp: Date.now(),
        hasOutput: () => !!output
    };
}
function assertMatchOptions(actual, expected) {
    (0, assert_1.strictEqual)(actual?.length, expected.length);
    for (let i = 0; i < expected.length; i++) {
        const expectedItem = expected[i];
        const actualItem = actual[i];
        (0, assert_1.strictEqual)(actualItem.id, expectedItem.id, `ID`);
        (0, assert_1.strictEqual)(actualItem.enabled, expectedItem.enabled, `enabled`);
        (0, assert_1.strictEqual)(actualItem.label, expectedItem.label, `label`);
        (0, assert_1.strictEqual)(actualItem.tooltip, expectedItem.tooltip, `tooltip`);
        if (expectedItem.command) {
            (0, assert_1.strictEqual)(actualItem.command, expectedItem.command);
        }
        if (expectedItem.uri) {
            (0, assert_1.strictEqual)(actualItem.uri.toString(), expectedItem.uri.toString());
        }
    }
}
