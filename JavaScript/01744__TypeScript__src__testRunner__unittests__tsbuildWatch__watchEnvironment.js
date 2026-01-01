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
const ts = __importStar(require("../../_namespaces/ts.js"));
const helpers_js_1 = require("../helpers.js");
const baseline_js_1 = require("../helpers/baseline.js");
const tscWatch_js_1 = require("../helpers/tscWatch.js");
const virtualFileSystemWithWatch_js_1 = require("../helpers/virtualFileSystemWithWatch.js");
describe("unittests:: tsbuildWatch:: watchEnvironment:: tsbuild:: watchMode:: with different watch environments", () => {
    it("watchFile on same file multiple times because file is part of multiple projects", () => {
        const project = `/user/username/projects/myproject`;
        let maxPkgs = 4;
        const configPath = `${project}/tsconfig.json`;
        const typing = {
            path: `${project}/typings/xterm.d.ts`,
            content: "export const typing = 10;",
        };
        const allPkgFiles = pkgs(pkgFiles);
        const system = virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem([typing, ...flatArray(allPkgFiles)], { currentDirectory: project });
        writePkgReferences(system);
        const { sys, baseline, cb, getPrograms } = (0, baseline_js_1.createBaseline)(system);
        const host = (0, tscWatch_js_1.createSolutionBuilderWithWatchHostForBaseline)(sys, cb);
        const solutionBuilder = ts.createSolutionBuilderWithWatch(host, ["tsconfig.json"], { watch: true, verbose: true });
        solutionBuilder.build();
        (0, tscWatch_js_1.runWatchBaseline)({
            scenario: "watchEnvironment",
            subScenario: `same file in multiple projects with single watcher per file`,
            commandLineArgs: ["--b", "--w"],
            sys,
            baseline,
            getPrograms,
            edits: [
                {
                    caption: "modify typing file",
                    edit: sys => sys.writeFile(typing.path, `${typing.content}export const typing1 = 10;`),
                    timeouts: sys => {
                        sys.runQueuedTimeoutCallbacks();
                        sys.runQueuedTimeoutCallbacks();
                    },
                },
                {
                    // Make change
                    caption: "change pkg references",
                    edit: sys => {
                        maxPkgs--;
                        writePkgReferences(sys);
                    },
                    timeouts: sys => sys.runQueuedTimeoutCallbacks(),
                },
                {
                    caption: "modify typing file",
                    edit: sys => sys.writeFile(typing.path, typing.content),
                    timeouts: sys => {
                        sys.runQueuedTimeoutCallbacks();
                        sys.runQueuedTimeoutCallbacks();
                    },
                },
                {
                    // Make change to remove all watches
                    caption: "change pkg references to remove all watches",
                    edit: sys => {
                        maxPkgs = 0;
                        writePkgReferences(sys);
                    },
                    timeouts: sys => sys.runQueuedTimeoutCallbacks(),
                },
                {
                    caption: "modify typing file",
                    edit: sys => sys.writeFile(typing.path, `${typing.content}export const typing1 = 10;`),
                    timeouts: ts.noop,
                },
            ],
            watchOrSolution: solutionBuilder,
        });
        function flatArray(arr) {
            return ts.flatMap(arr, ts.identity);
        }
        function pkgs(cb) {
            const result = [];
            for (let index = 0; index < maxPkgs; index++) {
                result.push(cb(index));
            }
            return result;
        }
        function createPkgReference(index) {
            return { path: `./pkg${index}` };
        }
        function pkgFiles(index) {
            return [
                {
                    path: `${project}/pkg${index}/index.ts`,
                    content: `export const pkg${index} = ${index};`,
                },
                {
                    path: `${project}/pkg${index}/tsconfig.json`,
                    content: (0, helpers_js_1.jsonToReadableText)({
                        complerOptions: { composite: true },
                        include: [
                            "**/*.ts",
                            "../typings/xterm.d.ts",
                        ],
                    }),
                },
            ];
        }
        function writePkgReferences(system) {
            system.writeFile(configPath, (0, helpers_js_1.jsonToReadableText)({
                files: [],
                include: [],
                references: pkgs(createPkgReference),
            }));
        }
    });
});
