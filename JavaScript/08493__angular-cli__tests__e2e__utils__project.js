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
exports.updateJsonFile = updateJsonFile;
exports.updateTsConfig = updateTsConfig;
exports.ngServe = ngServe;
exports.prepareProjectForE2e = prepareProjectForE2e;
exports.useBuiltPackagesVersions = useBuiltPackagesVersions;
exports.useSha = useSha;
exports.useCIDefaults = useCIDefaults;
exports.useCIChrome = useCIChrome;
exports.getNgCLIVersion = getNgCLIVersion;
exports.isPrereleaseCli = isPrereleaseCli;
exports.updateServerFileForEsbuild = updateServerFileForEsbuild;
exports.getTestProjectDir = getTestProjectDir;
const fs = __importStar(require("node:fs"));
const path = __importStar(require("node:path"));
const semver_1 = require("semver");
const env_1 = require("./env");
const fs_1 = require("./fs");
const git_1 = require("./git");
const network_1 = require("./network");
const packages_1 = require("./packages");
const process_1 = require("./process");
const node_path_1 = require("node:path");
function updateJsonFile(filePath, fn) {
    return (0, fs_1.readFile)(filePath).then((tsConfigJson) => {
        // Remove single and multiline comments
        const tsConfig = JSON.parse(tsConfigJson.replace(/\/\*\s(.|\n|\r)*\s\*\/|\/\/.*/g, ''));
        const result = fn(tsConfig) || tsConfig;
        return (0, fs_1.writeFile)(filePath, JSON.stringify(result, null, 2));
    });
}
function updateTsConfig(fn) {
    return updateJsonFile('tsconfig.json', fn);
}
async function ngServe(...args) {
    const port = await (0, network_1.findFreePort)();
    const esbuild = (0, env_1.getGlobalVariable)('argv')['esbuild'];
    const validBundleRegEx = esbuild ? /complete\./ : /Compiled successfully\./;
    await (0, process_1.execAndWaitForOutputToMatch)('ng', ['serve', '--port', String(port), ...args], validBundleRegEx);
    return port;
}
async function prepareProjectForE2e(name) {
    const argv = (0, env_1.getGlobalVariable)('argv');
    await (0, process_1.git)('config', 'user.email', 'angular-core+e2e@google.com');
    await (0, process_1.git)('config', 'user.name', 'Angular CLI E2E');
    await (0, process_1.git)('config', 'commit.gpgSign', 'false');
    await (0, process_1.git)('config', 'core.longpaths', 'true');
    if (argv['ng-snapshots'] || argv['ng-tag']) {
        await useSha();
    }
    console.log(`Project ${name} created... Installing packages.`);
    await (0, packages_1.installWorkspacePackages)();
    await (0, process_1.ng)('generate', 'private-e2e', '--related-app-name', name);
    await useCIChrome(name, 'e2e');
    await useCIChrome(name, '');
    await useCIDefaults(name);
    // Force sourcemaps to be from the root of the filesystem.
    await updateJsonFile('tsconfig.json', (json) => {
        json['compilerOptions']['sourceRoot'] = '/';
    });
    await (0, git_1.gitCommit)('prepare-project-for-e2e');
}
function useBuiltPackagesVersions() {
    const packages = (0, env_1.getGlobalVariable)('package-tars');
    return updateJsonFile('package.json', (json) => {
        json['dependencies'] ?? (json['dependencies'] = {});
        json['devDependencies'] ?? (json['devDependencies'] = {});
        for (const packageName of Object.keys(packages)) {
            if (packageName in json['dependencies']) {
                json['dependencies'][packageName] = packages[packageName].version;
            }
            else if (packageName in json['devDependencies']) {
                json['devDependencies'][packageName] = packages[packageName].version;
            }
        }
    });
}
async function useSha() {
    const argv = (0, env_1.getGlobalVariable)('argv');
    if (!argv['ng-snapshots'] && !argv['ng-tag']) {
        return;
    }
    // We need more than the sha here, version is also needed. Examples of latest tags:
    // 7.0.0-beta.4+dd2a650
    // 6.1.6+4a8d56a
    const label = argv['ng-tag'] || '';
    const ngSnapshotVersions = require('../ng-snapshot/package.json');
    return updateJsonFile('package.json', (json) => {
        // Install over the project with snapshot builds.
        function replaceDependencies(key) {
            const missingSnapshots = [];
            Object.keys(json[key] || {})
                .filter((name) => name.startsWith('@angular/'))
                .forEach((name) => {
                const pkgName = name.split(/\//)[1];
                if (pkgName === 'cli' || pkgName === 'ssr' || pkgName === 'build') {
                    return;
                }
                if (label) {
                    json[key][`@angular/${pkgName}`] = `github:angular/${pkgName}-builds${label}`;
                }
                else {
                    const replacement = ngSnapshotVersions.dependencies[`@angular/${pkgName}`];
                    if (!replacement) {
                        missingSnapshots.push(`missing @angular/${pkgName}`);
                    }
                    json[key][`@angular/${pkgName}`] = replacement;
                }
            });
            if (missingSnapshots.length > 0) {
                throw new Error('e2e test with --ng-snapshots requires all angular packages be ' +
                    'listed in tests/e2e/ng-snapshot/package.json.\nErrors:\n' +
                    missingSnapshots.join('\n  '));
            }
        }
        replaceDependencies('dependencies');
        replaceDependencies('devDependencies');
    });
}
function useCIDefaults(projectName = 'test-project') {
    return updateJsonFile('angular.json', (workspaceJson) => {
        var _a;
        // Disable progress reporting on CI to reduce spam.
        const project = workspaceJson.projects[projectName];
        const appTargets = project.targets || project.architect;
        appTargets.build.options.progress = false;
        appTargets.test.options.progress = false;
        if (appTargets.e2e) {
            // Disable auto-updating webdriver in e2e.
            appTargets.e2e.options.webdriverUpdate = false;
            // Use a random port in e2e.
            appTargets.e2e.options.port = 0;
        }
        if (appTargets.serve) {
            // Use a random port in serve.
            (_a = appTargets.serve).options ?? (_a.options = {});
            appTargets.serve.options.port = 0;
        }
    });
}
async function useCIChrome(projectName, projectDir = '') {
    const protractorConf = path.join(projectDir, 'protractor.conf.js');
    if (fs.existsSync(protractorConf)) {
        // Ensure the headless sandboxed chrome is configured in the protractor config
        await (0, fs_1.replaceInFile)(protractorConf, `browserName: 'chrome'`, `browserName: 'chrome',
      chromeOptions: {
        args: ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
        binary: String.raw\`${process.env.CHROME_BIN}\`,
      }`);
        await (0, fs_1.replaceInFile)(protractorConf, 'directConnect: true,', `directConnect: true, chromeDriver: String.raw\`${process.env.CHROMEDRIVER_BIN}\`,`);
    }
    const karmaConf = path.join(projectDir, 'karma.conf.js');
    if (fs.existsSync(karmaConf)) {
        // Ensure the headless sandboxed chrome is configured in the karma config
        await (0, fs_1.replaceInFile)(karmaConf, `browsers: ['Chrome'],`, `browsers: ['ChromeHeadlessNoSandbox'],
      customLaunchers: {
        ChromeHeadlessNoSandbox: {
          base: 'ChromeHeadless',
          flags: ['--no-sandbox', '--headless', '--disable-gpu', '--disable-dev-shm-usage'],
        },
      },`);
    }
    // Update to use the headless sandboxed chrome
    return updateJsonFile('angular.json', (workspaceJson) => {
        const project = workspaceJson.projects[projectName];
        const appTargets = project.targets || project.architect;
        if (appTargets.test.builder === '@angular/build:unit-test') {
            appTargets.test.options.browsers = ['ChromeHeadlessNoSandbox'];
        }
        else {
            appTargets.test.options.browsers = 'ChromeHeadlessNoSandbox';
        }
    });
}
function getNgCLIVersion() {
    const packages = (0, env_1.getGlobalVariable)('package-tars');
    return new semver_1.SemVer(packages['@angular/cli'].version);
}
function isPrereleaseCli() {
    return ((0, semver_1.prerelease)(getNgCLIVersion())?.length ?? 0) > 0;
}
function updateServerFileForEsbuild(filepath) {
    return (0, fs_1.writeFile)(filepath, `
    import { APP_BASE_HREF } from '@angular/common';
    import { CommonEngine } from '@angular/ssr/node';
    import express from 'express';
    import { join, resolve } from 'node:path';
    import bootstrap from './main.server';

    // The Express app is exported so that it can be used by serverless Functions.
    export function app(): express.Express {
      const server = express();
      const serverDistFolder = import.meta.dirname;
      const browserDistFolder = resolve(serverDistFolder, '../browser');
      const indexHtml = join(serverDistFolder, 'index.server.html');

      const commonEngine = new CommonEngine();

      server.set('view engine', 'html');
      server.set('views', browserDistFolder);

      server.use(express.static(browserDistFolder, {
        maxAge: '1y',
        index: false,
      }));

      // All regular routes use the Angular engine
      server.use((req, res, next) => {
        const { protocol, originalUrl, baseUrl, headers } = req;

        commonEngine
          .render({
            bootstrap,
            documentFilePath: indexHtml,
            url: \`\${protocol}://\${headers.host}\${originalUrl}\`,
            publicPath: browserDistFolder,
            providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
          })
          .then((html) => res.send(html))
          .catch((err) => next(err));
      });

      return server;
    }

    function run(): void {
      const port = process.env['PORT'] || 4000;
      const server = app();
      server.listen(port, (error) => {
        if (error) {
          throw error;
        }
        console.log(\`Node Express server listening on http://localhost:\${port}\`);
      });
    }

    run();
    `);
}
function getTestProjectDir() {
    return (0, node_path_1.join)((0, env_1.getGlobalVariable)('projects-root'), 'test-project');
}
