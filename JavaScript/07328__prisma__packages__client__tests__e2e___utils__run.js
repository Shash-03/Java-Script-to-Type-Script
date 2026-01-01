"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _Semaphore_permits, _Semaphore_waiting;
Object.defineProperty(exports, "__esModule", { value: true });
const node_os_1 = __importDefault(require("node:os"));
const promises_1 = require("node:stream/promises");
const internals_1 = require("@prisma/internals");
const fs_1 = require("fs");
const promises_2 = __importDefault(require("fs/promises"));
const globby_1 = __importDefault(require("globby"));
const path_1 = __importDefault(require("path"));
const zx_1 = require("zx");
const monorepoRoot = path_1.default.resolve(__dirname, '..', '..', '..', '..', '..');
const e2eRoot = path_1.default.join(monorepoRoot, 'packages', 'client', 'tests', 'e2e');
const args = (0, internals_1.arg)(process.argv.slice(2), {
    // see which commands are run and the outputs of the failures
    '--verbose': Boolean,
    // like run jest in band, useful for debugging and CI
    '--runInBand': Boolean,
    '--run-in-band': '--runInBand',
    // do not fully pack cli and client packages before packing
    '--skipPack': Boolean,
    '--skip-pack': '--skipPack',
    // a way to cleanup created files that also works on linux
    '--clean': Boolean,
    // number of workers to use for parallel tests
    '--maxWorkers': Number,
    '--max-workers': '--maxWorkers',
}, true, true);
async function main() {
    if (args instanceof Error) {
        console.log(args.message);
        process.exit(1);
    }
    args['--maxWorkers'] = args['--maxWorkers'] ?? node_os_1.default.cpus().length;
    args['--runInBand'] = args['--runInBand'] ?? false;
    args['--skipPack'] = args['--skipPack'] ?? false;
    args['--verbose'] = args['--verbose'] ?? false;
    args['--clean'] = args['--clean'] ?? false;
    zx_1.$.verbose = args['--verbose'];
    if (args['--verbose'] === true) {
        await (0, zx_1.$) `docker -v`;
    }
    console.log('🧹 Cleaning up old files');
    if (args['--clean'] === true) {
        await (0, zx_1.$) `docker compose -f ${__dirname}/docker-compose-clean.yml down --remove-orphans`;
        await (0, zx_1.$) `docker compose -f ${__dirname}/docker-compose-clean.yml up clean`;
    }
    console.log('🎠 Preparing e2e tests');
    let allPackageFolderNames = await promises_2.default.readdir(path_1.default.join(monorepoRoot, 'packages'));
    allPackageFolderNames = allPackageFolderNames.filter((p) => !p.includes('DS_Store'));
    const prismaTmpDir = path_1.default.join(node_os_1.default.homedir(), '.local', 'share', 'prisma-tmp');
    if (args['--skipPack'] === false) {
        // this process will need to modify some package.json, we save copies
        await (0, zx_1.$) `pnpm -r exec cp package.json package.copy.json`;
        // we prepare to replace references to local packages with their tarballs names
        const localPackageNames = [...allPackageFolderNames.map((p) => `@prisma/${p}`), 'prisma'];
        const allPackageFolders = allPackageFolderNames.map((p) => path_1.default.join(monorepoRoot, 'packages', p));
        const allPkgJsonPaths = allPackageFolders.map((p) => path_1.default.join(p, 'package.json'));
        const allPkgJson = allPkgJsonPaths.map((p) => require(p));
        // replace references to unbundled local packages with built and packaged tarballs
        for (let i = 0; i < allPkgJson.length; i++) {
            for (const key of Object.keys(allPkgJson[i].dependencies ?? {})) {
                if (localPackageNames.includes(key)) {
                    allPkgJson[i].dependencies[key] = `/tmp/${key.replace('@prisma/', 'prisma-')}-0.0.0.tgz`;
                }
            }
            await promises_2.default.writeFile(allPkgJsonPaths[i], JSON.stringify(allPkgJson[i], null, 2));
        }
        await (0, zx_1.$) `pnpm -r --parallel exec pnpm pack --pack-destination ${prismaTmpDir}/`;
        await restoreOriginalState();
    }
    console.log('🐳 Starting tests in docker');
    // tarball was created, ready to send it to docker and begin e2e tests
    const testStepFiles = await (0, globby_1.default)(['../**/_steps.ts', '../**/_steps.cts'], { cwd: __dirname });
    let e2eTestNames = testStepFiles.map((p) => path_1.default.relative('..', path_1.default.dirname(p)));
    if (args._.length > 0) {
        e2eTestNames = e2eTestNames.filter((p) => args._.some((a) => p.includes(a)));
    }
    const dockerVolumes = [
        `${prismaTmpDir}/prisma-0.0.0.tgz:/tmp/prisma-0.0.0.tgz`, // hardcoded because folder doesn't match name
        ...allPackageFolderNames.map((p) => `${prismaTmpDir}/prisma-${p}-0.0.0.tgz:/tmp/prisma-${p}-0.0.0.tgz`),
        `${path_1.default.join(monorepoRoot, 'packages', 'engines')}:/engines`,
        `${path_1.default.join(monorepoRoot, 'packages', 'client')}:/client`,
        `${e2eRoot}:/e2e`,
        `${path_1.default.join(e2eRoot, '.cache')}:/root/.cache`,
        `${(await (0, zx_1.$) `pnpm store path`.quiet()).stdout.trim()}:/root/.local/share/pnpm/store/v3`,
    ];
    const dockerVolumeArgs = dockerVolumes.flatMap((v) => ['-v', v]);
    await (0, zx_1.$) `docker compose -f ${__dirname}/docker-compose.yaml build test-e2e`;
    const dockerJobs = e2eTestNames.map((testPath) => {
        const composeFileArgs = ['-f', `${__dirname}/docker-compose.yaml`];
        const localComposePath = path_1.default.join(e2eRoot, testPath, 'docker-compose.yaml');
        if ((0, fs_1.existsSync)(localComposePath)) {
            composeFileArgs.push('-f', localComposePath);
        }
        const projectName = testPath.toLocaleLowerCase().replace(/[^0-9a-z_-]/g, '-');
        const networkName = `${projectName}_default`;
        return async () => {
            const result = await (0, zx_1.$) `docker compose ${composeFileArgs} -p ${projectName} run --rm ${dockerVolumeArgs} -e "NAME=${testPath}" test-e2e`.nothrow();
            await (0, zx_1.$) `docker compose ${composeFileArgs} -p ${projectName} logs > ${path_1.default.join(e2eRoot, testPath, 'LOGS.docker.txt')}`;
            await (0, zx_1.$) `docker compose ${composeFileArgs} -p ${projectName} stop`;
            await (0, zx_1.$) `docker compose ${composeFileArgs} -p ${projectName} rm -f`;
            await (0, zx_1.$) `docker network rm -f ${networkName}`;
            return result;
        };
    });
    const jobResults = [];
    if (args['--runInBand'] === true) {
        console.log('🏃 Running tests in band');
        for (const [i, job] of dockerJobs.entries()) {
            console.log(`💡 Running test ${i + 1}/${dockerJobs.length}`);
            jobResults.push(Object.assign(await job(), { name: e2eTestNames[i] }));
        }
    }
    else {
        console.log('🏃 Running tests in parallel');
        const pendingJobResults = [];
        const semaphore = new Semaphore(args['--maxWorkers']);
        for (const [i, job] of dockerJobs.entries()) {
            await semaphore.acquire();
            const pendingJob = (async () => {
                console.log(`💡 Running test ${i + 1}/${dockerJobs.length}`);
                jobResults.push(Object.assign(await job(), { name: e2eTestNames[i] }));
            })();
            pendingJobResults.push(pendingJob.finally(() => semaphore.release()));
        }
        await Promise.allSettled(pendingJobResults);
    }
    const failedJobResults = jobResults.filter((r) => r.exitCode !== 0);
    const passedJobResults = jobResults.filter((r) => r.exitCode === 0);
    if (args['--verbose'] === true) {
        for (const result of failedJobResults) {
            console.log(`-----------------------------------------------------------------------`);
            console.log(`🛑🛑🛑 Test "${result.name}" failed with exit code ${result.exitCode} 🛑🛑🛑`);
            console.log(`\t\t⬇️ Container Log output below ⬇️\n\n`);
            console.log(`-----------------------------------------------------------------------`);
            const logsPath = path_1.default.resolve(__dirname, '..', result.name, 'LOGS.txt');
            const dockerLogsPath = path_1.default.resolve(__dirname, '..', result.name, 'LOGS.docker.txt');
            if (await isFile(logsPath)) {
                await printFile(logsPath);
            }
            else if (await isFile(dockerLogsPath)) {
                await printFile(dockerLogsPath);
            }
            await (0, zx_1.sleep)(50); // give some time for the logs to be printed (CI issue)
            console.log(`-----------------------------------------------------------------------`);
            console.log(`🛑 ⬆️ Container Log output of test failure "${result.name}" above ⬆️ 🛑`);
            console.log(`-----------------------------------------------------------------------`);
        }
    }
    // let the tests run and gather a list of logs for containers that have failed
    if (failedJobResults.length > 0) {
        const failedJobLogPaths = failedJobResults.map((result) => path_1.default.resolve(__dirname, '..', result.name, 'LOGS.txt'));
        console.log(`-----------------------------------------------------------------------`);
        console.log(`✅ ${passedJobResults.length}/${jobResults.length} tests passed`);
        console.log(`🛑 ${failedJobResults.length}/${jobResults.length} tests failed`, failedJobLogPaths);
        throw new Error('Some tests exited with a non-zero exit code');
    }
    else {
        console.log(`-----------------------------------------------------------------------`);
        console.log(`✅ All ${passedJobResults.length}/${jobResults.length} tests passed`);
    }
}
async function restoreOriginalState() {
    if (args['--skipPack'] === false) {
        await (0, zx_1.$) `pnpm -r exec cp package.copy.json package.json`;
    }
}
async function printFile(filePath) {
    try {
        const fileStream = (0, fs_1.createReadStream)(filePath);
        fileStream.pipe(process.stdout, { end: false });
        await (0, promises_1.finished)(fileStream);
    }
    catch (err) {
        console.error(`Error trying to print log file "${filePath}":`, err);
    }
}
async function isFile(filePath) {
    try {
        const stat = await promises_2.default.stat(filePath);
        return stat.isFile();
    }
    catch (e) {
        if (e.code === 'ENOENT') {
            return false;
        }
        throw e;
    }
}
class Semaphore {
    constructor(permits) {
        _Semaphore_permits.set(this, void 0);
        _Semaphore_waiting.set(this, []);
        __classPrivateFieldSet(this, _Semaphore_permits, permits, "f");
    }
    async acquire() {
        var _a;
        if (__classPrivateFieldGet(this, _Semaphore_permits, "f") > 0) {
            __classPrivateFieldSet(this, _Semaphore_permits, (_a = __classPrivateFieldGet(this, _Semaphore_permits, "f"), _a--, _a), "f");
        }
        else {
            await new Promise((resolve) => __classPrivateFieldGet(this, _Semaphore_waiting, "f").push(resolve));
        }
    }
    release() {
        var _a;
        if (__classPrivateFieldGet(this, _Semaphore_waiting, "f").length > 0) {
            __classPrivateFieldGet(this, _Semaphore_waiting, "f").shift()();
        }
        else {
            __classPrivateFieldSet(this, _Semaphore_permits, (_a = __classPrivateFieldGet(this, _Semaphore_permits, "f"), _a++, _a), "f");
        }
    }
}
_Semaphore_permits = new WeakMap(), _Semaphore_waiting = new WeakMap();
process.on('SIGINT', async () => {
    await restoreOriginalState();
    process.exit(0);
});
void main().catch((e) => {
    console.log(e);
    void restoreOriginalState();
    process.exit(1);
});
