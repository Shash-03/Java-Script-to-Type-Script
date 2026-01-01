"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LaunchArgRemoteSchema = exports.LaunchArgLocalSchema = void 0;
exports.launchStudio = launchStudio;
const vscode_1 = require("vscode");
const zod_1 = require("zod");
const launch_1 = require("../../prisma-studio/commands/launch");
exports.LaunchArgLocalSchema = zod_1.z.object({
    type: zod_1.z.literal('local'),
    name: zod_1.z.string(),
});
exports.LaunchArgRemoteSchema = zod_1.z.object({
    type: zod_1.z.literal('remote'),
    workspaceId: zod_1.z.string(),
    projectId: zod_1.z.string(),
    databaseId: zod_1.z.string(),
    name: zod_1.z.string(),
});
const LaunchArgSchema = zod_1.z.union([exports.LaunchArgLocalSchema, exports.LaunchArgRemoteSchema]);
async function launchStudio({ args, context, ppgRepository, prismaDevRepository, }) {
    const database = LaunchArgSchema.parse(args);
    if (database.type === 'local') {
        await prismaDevRepository.startInstance(database);
        // TODO: There is currently an issue of connecting Studio to a PPG Dev instance via regular `postgres://` TCP urls.
        // This is a temporary workaround to use the HTTP aka `prisma+postgres://` URL instead.
        // See https://linear.app/prisma-company/issue/TML-1670.
        const connectionString = await prismaDevRepository.getInstanceConnectionString({
            name: database.name,
            type: 'http',
        });
        return void (await (0, launch_1.launch)({ database, dbUrl: connectionString, context }));
    }
    const connectionString = await getConnectionString(ppgRepository, database);
    if (!connectionString) {
        return;
    }
    await (0, launch_1.launch)({ database, dbUrl: connectionString, context });
}
async function getConnectionString(ppgRepository, database) {
    const connectionString = await ppgRepository.getStoredRemoteDatabaseConnectionString(database);
    if (connectionString)
        return connectionString;
    const result = await vscode_1.window.showInformationMessage(`Create Connection String`, {
        detail: `To open Studio with this database a connection string is required but no locally stored connection string was found.\n\nDo you want to create a new connection string?`,
        modal: true,
    }, { id: 'create', title: 'Create connection string', isCloseAffordance: false }, { id: 'cancel', title: 'Cancel', isCloseAffordance: true });
    if (result?.id !== 'create')
        return undefined;
    const createdConnectionString = await vscode_1.window.withProgress({
        location: vscode_1.ProgressLocation.Notification,
        title: `Creating connection string...`,
    }, () => ppgRepository.createRemoteDatabaseConnectionString(database));
    return createdConnectionString;
}
