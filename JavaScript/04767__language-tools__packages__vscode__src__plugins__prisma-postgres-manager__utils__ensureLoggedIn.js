"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureLoggedIn = ensureLoggedIn;
const vscode_1 = require("vscode");
const handleCommandError_1 = require("../shared-ui/handleCommandError");
const LOGIN_TIMEOUT_MS = 2 * 60 * 1000;
async function waitForWorkspaceAccess(ppgRepository) {
    const hasWorkspaces = async () => (await ppgRepository.getWorkspaces({ reload: true })).length > 0;
    if (await hasWorkspaces())
        return;
    await vscode_1.window.withProgress({
        location: vscode_1.ProgressLocation.Notification,
        title: 'Waiting for Prisma login to finish...',
        cancellable: true,
    }, (_, cancelToken) => {
        let listener;
        let cancellation;
        let timeout;
        return new Promise((resolve, reject) => {
            listener = ppgRepository.refreshEventEmitter.event(async () => {
                if (await hasWorkspaces())
                    return resolve();
            });
            cancellation = cancelToken.onCancellationRequested(() => {
                reject(new handleCommandError_1.CommandAbortError('Login cancelled.'));
            });
            timeout = setTimeout(() => {
                reject(new handleCommandError_1.CommandAbortError('Login timed out. Please try again.'));
            }, LOGIN_TIMEOUT_MS);
            if (cancelToken.isCancellationRequested) {
                reject(new handleCommandError_1.CommandAbortError('Login cancelled.'));
                return;
            }
            void hasWorkspaces()
                .then((hasAccess) => {
                if (hasAccess)
                    resolve();
            })
                .catch((error) => reject(error));
        }).finally(() => {
            clearTimeout(timeout);
            listener?.dispose();
            cancellation?.dispose();
        });
    });
}
async function ensureLoggedIn(ppgRepository, loginOptions) {
    const hasWorkspaces = (await ppgRepository.getWorkspaces()).length > 0;
    if (hasWorkspaces) {
        return;
    }
    const confirmation = await vscode_1.window.showInformationMessage('You need to login to Prisma to deploy your local Postgres DB.', { modal: true }, 'Sign in now');
    if (confirmation !== 'Sign in now') {
        return;
    }
    await vscode_1.commands.executeCommand('prisma.login', loginOptions);
    await waitForWorkspaceAccess(ppgRepository);
    const postLoginWorkspaces = await ppgRepository.getWorkspaces();
    if (postLoginWorkspaces.length === 0) {
        throw new handleCommandError_1.CommandAbortError('Login required before deploying Prisma Dev instance.');
    }
}
