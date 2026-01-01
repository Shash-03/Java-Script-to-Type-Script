"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.vercelPkgPathRegex = void 0;
exports.download = download;
exports.getVersion = getVersion;
exports.getBinaryName = getBinaryName;
exports.maybeCopyToTmp = maybeCopyToTmp;
exports.plusX = plusX;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const node_util_1 = require("node:util");
const debug_1 = __importDefault(require("@prisma/debug"));
const get_platform_1 = require("@prisma/get-platform");
const execa_1 = require("execa");
const fs_extra_1 = require("fs-extra");
const colors_1 = require("kleur/colors");
const p_filter_1 = __importDefault(require("p-filter"));
const temp_dir_1 = __importDefault(require("temp-dir"));
const chmodPlusX_1 = require("./chmodPlusX");
const cleanupCache_1 = require("./cleanupCache");
const downloadZip_1 = require("./downloadZip");
const env_1 = require("./env");
const getHash_1 = require("./getHash");
const log_1 = require("./log");
const utils_1 = require("./utils");
const { enginesOverride } = require('../package.json');
const debug = (0, debug_1.default)('prisma:fetch-engine:download');
const exists = (0, node_util_1.promisify)(node_fs_1.default.exists);
const channel = 'master';
// matches `/snapshot/` or `C:\\snapshot\\` or `C:/snapshot/` for vercel's pkg apps
exports.vercelPkgPathRegex = /^((\w:[\\\/])|\/)snapshot[\/\\]/;
async function download(options) {
    // no need to do anything, if there are no binaries
    if (!options.binaries || Object.values(options.binaries).length === 0) {
        return {}; // we don't download anything if nothing is provided
    }
    if (enginesOverride?.['branch'] || enginesOverride?.['folder']) {
        // if this is true the engines have been fetched before and already cached
        // into .cache/prisma/master/_local_ for us to be able to use this version
        options.version = '_local_';
        options.skipCacheIntegrityCheck = true;
    }
    // get platform
    const { binaryTarget, ...os } = await (0, get_platform_1.getPlatformInfo)();
    if (os.targetDistro && ['nixos'].includes(os.targetDistro) && !(0, env_1.allEngineEnvVarsSet)(Object.keys(options.binaries))) {
        console.error(`${(0, colors_1.yellow)('Warning')} Precompiled engine files are not available for ${os.targetDistro}, please provide the paths via environment variables, see https://pris.ly/d/custom-engines`);
    }
    else if (['freebsd11', 'freebsd12', 'freebsd13', 'freebsd14', 'freebsd15', 'openbsd', 'netbsd'].includes(binaryTarget)) {
        console.error(`${(0, colors_1.yellow)('Warning')} Precompiled engine files are not available for ${binaryTarget}. Read more about building your own engines at https://pris.ly/d/build-engines`);
    }
    // merge options
    const opts = {
        ...options,
        binaryTargets: options.binaryTargets ?? [binaryTarget],
        version: options.version ?? 'latest',
        binaries: options.binaries,
    };
    // creates a matrix of binaries x binary targets
    const binaryJobs = Object.entries(opts.binaries).flatMap(([binaryName, targetFolder]) => opts.binaryTargets.map((binaryTarget) => {
        const fileName = getBinaryName(binaryName, binaryTarget);
        const targetFilePath = node_path_1.default.join(targetFolder, fileName);
        return {
            binaryName,
            targetFolder,
            binaryTarget,
            fileName,
            targetFilePath,
            envVarPath: (0, env_1.getBinaryEnvVarPath)(binaryName)?.path,
            skipCacheIntegrityCheck: !!opts.skipCacheIntegrityCheck,
        };
    }));
    if (process.env.BINARY_DOWNLOAD_VERSION) {
        debug(`process.env.BINARY_DOWNLOAD_VERSION is set to "${process.env.BINARY_DOWNLOAD_VERSION}"`);
        opts.version = process.env.BINARY_DOWNLOAD_VERSION;
    }
    if (opts.printVersion) {
        console.log(`version: ${opts.version}`);
    }
    // filter out files, which don't yet exist or have to be created
    const binariesToDownload = await (0, p_filter_1.default)(binaryJobs, async (job) => {
        const needsToBeDownloaded = await binaryNeedsToBeDownloaded(job, binaryTarget, opts.version);
        const isSupported = get_platform_1.binaryTargets.includes(job.binaryTarget);
        const shouldDownload = isSupported &&
            !job.envVarPath && // this is for custom binaries
            needsToBeDownloaded;
        if (needsToBeDownloaded && !isSupported) {
            throw new Error(`Unknown binaryTarget ${job.binaryTarget} and no custom engine files were provided`);
        }
        return shouldDownload;
    });
    if (binariesToDownload.length > 0) {
        const cleanupPromise = (0, cleanupCache_1.cleanupCache)(); // already start cleaning up while we download
        let finishBar;
        let setProgress;
        if (opts.showProgress) {
            const collectiveBar = getCollectiveBar(opts);
            finishBar = collectiveBar.finishBar;
            setProgress = collectiveBar.setProgress;
        }
        const promises = binariesToDownload.map((job) => {
            const downloadUrl = (0, utils_1.getDownloadUrl)({
                channel: 'all_commits',
                version: opts.version,
                binaryTarget: job.binaryTarget,
                binaryName: job.binaryName,
            });
            debug(`${downloadUrl} will be downloaded to ${job.targetFilePath}`);
            return downloadBinary({
                ...job,
                downloadUrl,
                version: opts.version,
                failSilent: opts.failSilent,
                progressCb: setProgress ? setProgress(job.targetFilePath) : undefined,
            });
        });
        await Promise.all(promises);
        await cleanupPromise; // make sure, that cleanup finished
        if (finishBar) {
            finishBar();
        }
    }
    const binaryPaths = binaryJobsToBinaryPaths(binaryJobs);
    // this is necessary for pkg
    if (__dirname.match(exports.vercelPkgPathRegex)) {
        for (const engineType in binaryPaths) {
            const binaryTargets = binaryPaths[engineType];
            for (const binaryTarget in binaryTargets) {
                const binaryPath = binaryTargets[binaryTarget];
                binaryTargets[binaryTarget] = await maybeCopyToTmp(binaryPath);
            }
        }
    }
    return binaryPaths;
}
function getCollectiveBar(options) {
    const bar = (0, log_1.getBar)(`Downloading Prisma engines for ${options.binaryTargets?.map((p) => (0, colors_1.bold)(p)).join(' and ')}`);
    const progressMap = {};
    // Object.values is faster than Object.keys
    const numDownloads = Object.values(options.binaries).length * Object.values(options?.binaryTargets ?? []).length;
    const setProgress = (sourcePath) => (progress) => {
        progressMap[sourcePath] = progress;
        const progressValues = Object.values(progressMap);
        const totalProgress = progressValues.reduce((acc, curr) => {
            return acc + curr;
        }, 0) / numDownloads;
        if (options.progressCb) {
            options.progressCb(totalProgress);
        }
        if (bar) {
            bar.update(totalProgress);
        }
    };
    return {
        setProgress,
        finishBar: () => {
            bar.update(1);
            bar.terminate();
        },
    };
}
function binaryJobsToBinaryPaths(jobs) {
    return jobs.reduce((acc, job) => {
        if (!acc[job.binaryName]) {
            acc[job.binaryName] = {};
        }
        // if an env var path has been provided, prefer that one
        acc[job.binaryName][job.binaryTarget] = job.envVarPath || job.targetFilePath;
        return acc;
    }, {});
}
async function binaryNeedsToBeDownloaded(job, nativePlatform, version) {
    // If there is an ENV Override and the file exists then it does not need to be downloaded
    if (job.envVarPath && node_fs_1.default.existsSync(job.envVarPath)) {
        return false;
    }
    // 1. Check if file exists
    const targetExists = await exists(job.targetFilePath);
    // 2. If exists, check, if cached file exists and is up to date and has same hash as file.
    // If not, copy cached file over
    const cachedFile = await getCachedBinaryPath({
        ...job,
        version,
    });
    if (cachedFile) {
        // for local development, when using `enginesOverride`
        // we don't have the sha256 hash, so we can't check it
        if (job.skipCacheIntegrityCheck === true) {
            await (0, utils_1.overwriteFile)(cachedFile, job.targetFilePath);
            return false;
        }
        const sha256FilePath = cachedFile + '.sha256';
        if (await exists(sha256FilePath)) {
            const sha256File = await node_fs_1.default.promises.readFile(sha256FilePath, 'utf-8');
            const sha256Cache = await (0, getHash_1.getHash)(cachedFile);
            if (sha256File === sha256Cache) {
                if (!targetExists) {
                    debug(`copying ${cachedFile} to ${job.targetFilePath}`);
                    // TODO Remove when https://github.com/docker/for-linux/issues/1015 is fixed
                    // Workaround for https://github.com/prisma/prisma/issues/7037
                    await node_fs_1.default.promises.utimes(cachedFile, new Date(), new Date());
                    await (0, utils_1.overwriteFile)(cachedFile, job.targetFilePath);
                }
                const targetSha256 = await (0, getHash_1.getHash)(job.targetFilePath);
                if (sha256File !== targetSha256) {
                    debug(`overwriting ${job.targetFilePath} with ${cachedFile} as hashes do not match`);
                    await (0, utils_1.overwriteFile)(cachedFile, job.targetFilePath);
                }
                return false;
            }
            else {
                return true;
            }
        }
        else if (process.env.PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING) {
            debug(`the checksum file ${sha256FilePath} is missing but this was ignored because the PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING environment variable is set`);
            if (targetExists) {
                return false;
            }
            if (cachedFile) {
                debug(`copying ${cachedFile} to ${job.targetFilePath}`);
                await (0, utils_1.overwriteFile)(cachedFile, job.targetFilePath);
                return false;
            }
            return true;
        }
        else {
            return true;
        }
    }
    // If there is no cache and the file doesn't exist, we for sure need to download it
    if (!targetExists) {
        debug(`file ${job.targetFilePath} does not exist and must be downloaded`);
        return true;
    }
    // 3. If same platform, check --version and compare to expected version
    if (job.binaryTarget === nativePlatform) {
        const currentVersion = await getVersion(job.targetFilePath, job.binaryName);
        if (currentVersion?.includes(version) !== true) {
            debug(`file ${job.targetFilePath} exists but its version is ${currentVersion} and we expect ${version}`);
            return true;
        }
    }
    return false;
}
async function getVersion(enginePath, _binaryName) {
    try {
        const result = await (0, execa_1.execa)(enginePath, ['--version']);
        return result.stdout;
    }
    catch { }
    return undefined;
}
function getBinaryName(binaryName, binaryTarget) {
    const extension = binaryTarget === 'windows' ? '.exe' : '';
    return `${binaryName}-${binaryTarget}${extension}`;
}
async function getCachedBinaryPath({ version, binaryTarget, binaryName, }) {
    const cacheDir = await (0, utils_1.getCacheDir)(channel, version, binaryTarget);
    if (!cacheDir) {
        return null;
    }
    const cachedTargetPath = node_path_1.default.join(cacheDir, binaryName);
    if (!node_fs_1.default.existsSync(cachedTargetPath)) {
        return null;
    }
    // All versions not called 'latest' are unique
    // only latest needs more checks
    if (version !== 'latest') {
        return cachedTargetPath;
    }
    if (await exists(cachedTargetPath)) {
        return cachedTargetPath;
    }
    return null;
}
async function downloadBinary(options) {
    const { version, progressCb, targetFilePath, downloadUrl } = options;
    const targetDir = node_path_1.default.dirname(targetFilePath);
    try {
        node_fs_1.default.accessSync(targetDir, node_fs_1.default.constants.W_OK);
        await (0, fs_extra_1.ensureDir)(targetDir);
    }
    catch (e) {
        if (options.failSilent || e.code !== 'EACCES') {
            return;
        }
        else {
            throw new Error(`Can't write to ${targetDir} please make sure you install "prisma" with the right permissions.`);
        }
    }
    debug(`Downloading ${downloadUrl} to ${targetFilePath} ...`);
    if (progressCb) {
        progressCb(0);
    }
    const { sha256, zippedSha256 } = await (0, downloadZip_1.downloadZip)(downloadUrl, targetFilePath, progressCb);
    if (progressCb) {
        progressCb(1);
    }
    (0, chmodPlusX_1.chmodPlusX)(targetFilePath);
    // Cache result
    await saveFileToCache(options, version, sha256, zippedSha256);
}
async function saveFileToCache(job, version, sha256, zippedSha256) {
    // always fail silent, as the cache is optional
    const cacheDir = await (0, utils_1.getCacheDir)(channel, version, job.binaryTarget);
    if (!cacheDir) {
        return;
    }
    const cachedTargetPath = node_path_1.default.join(cacheDir, job.binaryName);
    const cachedSha256Path = node_path_1.default.join(cacheDir, job.binaryName + '.sha256');
    const cachedSha256ZippedPath = node_path_1.default.join(cacheDir, job.binaryName + '.gz.sha256');
    try {
        await (0, utils_1.overwriteFile)(job.targetFilePath, cachedTargetPath);
        if (sha256 != null) {
            await node_fs_1.default.promises.writeFile(cachedSha256Path, sha256);
        }
        if (zippedSha256 != null) {
            await node_fs_1.default.promises.writeFile(cachedSha256ZippedPath, zippedSha256);
        }
    }
    catch (e) {
        debug(e);
        // let this fail silently - the CI system may have reached the file size limit
    }
}
async function maybeCopyToTmp(file) {
    // in this case, we are in a "pkg" context with a virtual fs
    // to make this work, we need to copy the binary to /tmp and execute it from there
    if (__dirname.match(exports.vercelPkgPathRegex)) {
        const targetDir = node_path_1.default.join(temp_dir_1.default, 'prisma-binaries');
        await (0, fs_extra_1.ensureDir)(targetDir);
        const target = node_path_1.default.join(targetDir, node_path_1.default.basename(file));
        const data = await node_fs_1.default.promises.readFile(file);
        await node_fs_1.default.promises.writeFile(target, data);
        // We have to read and write until https://github.com/zeit/pkg/issues/639
        // is resolved
        // await copyFile(file, target)
        plusX(target);
        return target;
    }
    return file;
}
function plusX(file) {
    const s = node_fs_1.default.statSync(file);
    const newMode = s.mode | 64 | 8 | 1;
    if (s.mode === newMode) {
        return;
    }
    const base8 = newMode.toString(8).slice(-3);
    node_fs_1.default.chmodSync(file, base8);
}
