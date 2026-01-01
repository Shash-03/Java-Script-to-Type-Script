"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vscode_1 = require("vscode");
const execa_1 = require("execa");
async function runCommand({ args, cwd, cancelToken }) {
    const childProcess = (0, execa_1.command)('npx -y prisma ' + args.join(' '), { cwd });
    cancelToken.onCancellationRequested(() => {
        childProcess.cancel();
    });
    const result = await childProcess;
    return `${result.stdout}\n${result.stderr}`;
}
class MigrateStatusTool {
    async invoke(options, cancelToken) {
        const result = await runCommand({
            args: ['migrate', 'status'],
            cwd: options.input.projectCwd,
            cancelToken,
        });
        return new vscode_1.LanguageModelToolResult([new vscode_1.LanguageModelTextPart(result)]);
    }
    prepareInvocation(_options, _token) {
        return {
            invocationMessage: 'Getting Prisma migrate status...',
        };
    }
}
class MigrateDevTool {
    async invoke(options, cancelToken) {
        const result = await runCommand({
            args: ['migrate', 'dev', '--name', options.input.name],
            cwd: options.input.projectCwd,
            cancelToken,
        });
        return new vscode_1.LanguageModelToolResult([new vscode_1.LanguageModelTextPart(result)]);
    }
    prepareInvocation(options, _token) {
        return {
            invocationMessage: `Running \`prisma migrate dev\` with name ${options.input.name}...`,
        };
    }
}
class MigrateResetTool {
    async invoke(options, cancelToken) {
        const result = await runCommand({
            args: ['migrate', 'reset', '--force'],
            cwd: options.input.projectCwd,
            cancelToken,
        });
        return new vscode_1.LanguageModelToolResult([new vscode_1.LanguageModelTextPart(result)]);
    }
    prepareInvocation(_options, _token) {
        return {
            invocationMessage: 'Resetting database...',
        };
    }
}
class StudioTool {
    async invoke(options, cancelToken) {
        const result = await runCommand({
            args: ['studio'],
            cwd: options.input.projectCwd,
            cancelToken,
        });
        return new vscode_1.LanguageModelToolResult([new vscode_1.LanguageModelTextPart(result)]);
    }
    prepareInvocation(_options, _token) {
        return {
            invocationMessage: 'Running Prisma Studio...',
        };
    }
}
const plugin = {
    name: 'prisma-local-ai-tools',
    enabled: () => true,
    activate: (context) => {
        context.subscriptions.push(vscode_1.lm.registerTool('prisma-migrate-status', new MigrateStatusTool()));
        context.subscriptions.push(vscode_1.lm.registerTool('prisma-migrate-dev', new MigrateDevTool()));
        context.subscriptions.push(vscode_1.lm.registerTool('prisma-migrate-reset', new MigrateResetTool()));
        context.subscriptions.push(vscode_1.lm.registerTool('prisma-studio', new StudioTool()));
    },
    deactivate: () => { },
};
exports.default = plugin;
