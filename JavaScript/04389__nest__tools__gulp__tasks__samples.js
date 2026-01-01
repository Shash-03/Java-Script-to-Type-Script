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
const ansis_1 = require("ansis");
const childProcess = __importStar(require("child_process"));
const child_process_1 = require("child_process");
const log = __importStar(require("fancy-log"));
const gulp_1 = require("gulp");
const path_1 = require("path");
const util_1 = require("util");
const config_1 = require("../config");
const task_helpers_1 = require("../util/task-helpers");
const exec = (0, util_1.promisify)(childProcess.exec);
const execFile = (0, util_1.promisify)(child_process_1.execFile);
async function executeNpmScriptInSamples(script, appendScript) {
    const nodejsVersionMajorSlice = Number.parseInt(process.versions.node);
    const directories = (0, task_helpers_1.getDirs)(config_1.samplePath);
    // TODO: temporarily ignore Prisma sample as require('.')
    // leads to Module '"@prisma/client"' has no exported member 'Post' error
    const prismaSampleIndex = directories.indexOf(`${config_1.samplePath}/22-graphql-prisma`);
    if (prismaSampleIndex !== -1) {
        directories.splice(prismaSampleIndex, 1);
    }
    // A dictionary that maps the sample number to the minimum Node.js version
    // required to execute any scripts.
    const minNodejsVersionBySampleNumber = {
        '34': 18, // we could use `engines.node` from package.json instead of hardcoding
        '35': 22,
    };
    for await (const dir of directories) {
        const sampleIdentifier = dir.match(/\d+/)?.[0];
        const minNodejsVersionForDir = sampleIdentifier && sampleIdentifier in minNodejsVersionBySampleNumber
            ? minNodejsVersionBySampleNumber[sampleIdentifier]
            : undefined;
        const isOnDesiredMinNodejsVersion = minNodejsVersionForDir
            ? nodejsVersionMajorSlice >= minNodejsVersionForDir
            : true;
        if (!isOnDesiredMinNodejsVersion) {
            console.info(`Skipping sample ${sampleIdentifier} because it requires Node.js version v${minNodejsVersionForDir}`);
            continue;
        }
        // Check if the sample is a multi-application sample
        const isSingleApplicationSample = (0, task_helpers_1.containsPackageJson)(dir);
        if (!isSingleApplicationSample) {
            // Application is a multi-application sample
            // Go down into the sub-directories
            const subDirs = (0, task_helpers_1.getDirs)(dir);
            for (const subDir of subDirs) {
                await executeNPMScriptInDirectory(subDir, script, appendScript);
            }
        }
        else {
            await executeNPMScriptInDirectory(dir, script, appendScript);
        }
    }
}
/**
 * Executes the provided NPM script in the specified directory
 * @param dir directory of the application
 * @param script script to execute
 * @param appendScript additional params appended to the script
 */
async function executeNPMScriptInDirectory(dir, script, appendScript) {
    const dirName = dir.replace((0, path_1.resolve)(__dirname, '../../../'), '');
    log.info(`Running ${(0, ansis_1.blue)(script)} in ${(0, ansis_1.magenta)(dirName)}`);
    try {
        // Split the script into command and arguments
        const scriptParts = script.split(' ').filter(Boolean);
        const command = scriptParts[0];
        const args = scriptParts.slice(1);
        // Add --prefix and dir
        args.push('--prefix', dir);
        // If appendScript is provided, split and append
        if (appendScript) {
            args.push('--', ...appendScript.split(' ').filter(Boolean));
        }
        const result = await execFile(command, args);
        log.info(`Finished running ${(0, ansis_1.blue)(script)} in ${(0, ansis_1.magenta)(dirName)}`);
        if (result.stderr) {
            log.error(result.stderr);
        }
        if (result.stdout) {
            log.error(result.stdout);
        }
    }
    catch (err) {
        log.error(`Failed running ${(0, ansis_1.blue)(script)} in ${(0, ansis_1.magenta)(dirName)}`);
        if (err.stderr) {
            log.error(err.stderr);
        }
        if (err.stdout) {
            log.error(err.stdout);
        }
        process.exit(1);
    }
}
(0, gulp_1.task)('install:samples', async () => executeNpmScriptInSamples(
// 'npm ci --no-audit --no-shrinkwrap --no-optional',
'npm install --legacy-peer-deps'));
(0, gulp_1.task)('build:samples', async () => executeNpmScriptInSamples('npm run build'));
(0, gulp_1.task)('test:samples', async () => executeNpmScriptInSamples('npm run test', '--passWithNoTests'));
(0, gulp_1.task)('test:e2e:samples', async () => executeNpmScriptInSamples('npm run test:e2e', '--passWithNoTests'));
