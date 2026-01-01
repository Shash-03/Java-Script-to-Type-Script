"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deployPrismaDevInstance = deployPrismaDevInstance;
const node_crypto_1 = require("node:crypto");
const telemetryReporter_1 = __importDefault(require("../../../telemetryReporter"));
const createRemoteDatabase_1 = require("./createRemoteDatabase");
const vscode_1 = require("vscode");
const getPackageJSON_1 = require("../../../getPackageJSON");
const util_1 = require("../../../util");
const PrismaDevRepository_1 = require("../PrismaDevRepository");
const ensureLoggedIn_1 = require("../utils/ensureLoggedIn");
async function deployPrismaDevInstance(options) {
    const { args, context, ppgRepository, prismaDevRepository } = options;
    const packageJson = (0, getPackageJSON_1.getPackageJSON)(context);
    const telemetryReporter = new telemetryReporter_1.default(`prisma.${packageJson.name || 'prisma-unknown'}.dev`, packageJson.version || '0.0.0');
    try {
        const { name } = PrismaDevRepository_1.DevInstanceSchema.parse(args);
        await (0, ensureLoggedIn_1.ensureLoggedIn)(ppgRepository, { utmMedium: 'local-ppg-deploy' });
        const attemptEventId = (0, node_crypto_1.randomUUID)();
        const isDebugOrTest = (0, util_1.isDebugOrTestSession)();
        if (!isDebugOrTest) {
            void telemetryReporter
                .sendTelemetryEvent({
                check_if_update_available: false,
                command: 'deploy-to-ppg-attempt',
                client_event_id: attemptEventId,
                information: JSON.stringify({
                    name,
                }),
            })
                .catch(() => {
                // noop
            });
        }
        const devInstance = await prismaDevRepository.getInstance({ name });
        if (devInstance?.running) {
            const confirmation = await vscode_1.window.showInformationMessage('To deploy your Prisma Dev database, you will need to stop the database first. Proceed?', { modal: true }, 'Yes');
            if (confirmation !== 'Yes') {
                return void vscode_1.window.showInformationMessage('Deployment cancelled.');
            }
        }
        const createdDb = await (0, createRemoteDatabase_1.createRemoteDatabaseSafely)(ppgRepository, undefined, { skipRefresh: true });
        if (createdDb?.database == null) {
            throw new Error('Unexpected error, no database was returned');
        }
        const { database, project: { workspaceId, id: projectId }, } = createdDb;
        if (!database.connectionString) {
            database.connectionString = await vscode_1.window.withProgress({
                location: vscode_1.ProgressLocation.Notification,
                title: `Creating connection string...`,
            }, () => ppgRepository.createRemoteDatabaseConnectionString({
                databaseId: database.id,
                projectId,
                workspaceId,
            }));
        }
        await vscode_1.window.withProgress({
            location: vscode_1.ProgressLocation.Notification,
            title: `Deploying remote database...`,
        }, async () => {
            await prismaDevRepository.deployInstance({ name, url: database.connectionString });
            ppgRepository.triggerRefresh();
        });
        if (!isDebugOrTest) {
            void telemetryReporter
                .sendTelemetryEvent({
                check_if_update_available: false,
                client_event_id: (0, node_crypto_1.randomUUID)(),
                command: 'deploy-to-ppg-success',
                information: JSON.stringify({
                    name,
                    projectId,
                    workspaceId,
                }),
                previous_client_event_id: attemptEventId,
            })
                .catch(() => {
                // noop
            });
        }
        await vscode_1.window.showInformationMessage('Deployment was successful!');
    }
    finally {
        telemetryReporter.dispose();
    }
}
