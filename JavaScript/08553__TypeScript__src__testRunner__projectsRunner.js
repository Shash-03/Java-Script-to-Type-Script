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
exports.ProjectRunner = void 0;
const documents = __importStar(require("./_namespaces/documents.js"));
const fakes = __importStar(require("./_namespaces/fakes.js"));
const Harness = __importStar(require("./_namespaces/Harness.js"));
const ts = __importStar(require("./_namespaces/ts.js"));
const Utils = __importStar(require("./_namespaces/Utils.js"));
const vfs = __importStar(require("./_namespaces/vfs.js"));
const vpath = __importStar(require("./_namespaces/vpath.js"));
class ProjectRunner extends Harness.RunnerBase {
    enumerateTestFiles() {
        const all = this.enumerateFiles("tests/cases/project", /\.json$/, { recursive: true });
        if (Harness.shards === 1) {
            return all;
        }
        return all.filter((_val, idx) => idx % Harness.shards === (Harness.shardId - 1));
    }
    kind() {
        return "project";
    }
    initializeTests() {
        describe("projects tests", () => {
            const tests = this.tests.length === 0 ? this.enumerateTestFiles() : this.tests;
            for (const test of tests) {
                this.runProjectTestCase(test);
            }
        });
    }
    runProjectTestCase(testCaseFileName) {
        for (const { name, payload } of ProjectTestCase.getConfigurations(testCaseFileName)) {
            describe("Compiling project for " + payload.testCase.scenario + ": testcase " + testCaseFileName + (name ? ` (${name})` : ``), () => {
                let projectTestCase;
                before(() => {
                    projectTestCase = new ProjectTestCase(testCaseFileName, payload);
                });
                it(`Correct module resolution tracing for ${testCaseFileName}`, () => projectTestCase && projectTestCase.verifyResolution());
                it(`Correct errors for ${testCaseFileName}`, () => projectTestCase && projectTestCase.verifyDiagnostics());
                it(`Correct JS output for ${testCaseFileName}`, () => projectTestCase && projectTestCase.verifyJavaScriptOutput());
                // NOTE: This check was commented out in previous code. Leaving this here to eventually be restored if needed.
                // it(`Correct sourcemap content for ${testCaseFileName}`, () => projectTestCase && projectTestCase.verifySourceMapRecord());
                it(`Correct declarations for ${testCaseFileName}`, () => projectTestCase && projectTestCase.verifyDeclarations());
                after(() => {
                    projectTestCase = undefined;
                });
            });
        }
    }
}
exports.ProjectRunner = ProjectRunner;
class ProjectCompilerHost extends fakes.CompilerHost {
    constructor(sys, compilerOptions, _testCaseJustName, testCase, _moduleKind) {
        super(sys, compilerOptions);
        this._testCase = testCase;
    }
    get parseConfigHost() {
        return this._projectParseConfigHost || (this._projectParseConfigHost = new ProjectParseConfigHost(this.sys, this._testCase));
    }
    getDefaultLibFileName(_options) {
        return vpath.resolve(this.getDefaultLibLocation(), "lib.es5.d.ts");
    }
}
class ProjectParseConfigHost extends fakes.ParseConfigHost {
    constructor(sys, testCase) {
        super(sys);
        this._testCase = testCase;
    }
    readDirectory(path, extensions, excludes, includes, depth) {
        const result = super.readDirectory(path, extensions, excludes, includes, depth);
        const projectRoot = vpath.resolve(vfs.srcFolder, this._testCase.projectRoot);
        return result.map(item => vpath.relative(projectRoot, vpath.resolve(projectRoot, item), this.vfs.ignoreCase));
    }
}
class ProjectTestCase {
    constructor(testCaseFileName, { testCase, moduleKind, vfs }) {
        this.testCase = testCase;
        this.testCaseJustName = testCaseFileName.replace(/^.*[\\/]/, "").replace(/\.json/, "");
        this.compilerOptions = createCompilerOptions(testCase, moduleKind);
        this.sys = new fakes.System(vfs);
        let configFileName;
        let inputFiles = testCase.inputFiles;
        if (this.compilerOptions.project) {
            // Parse project
            configFileName = ts.normalizePath(ts.combinePaths(this.compilerOptions.project, "tsconfig.json"));
            assert(!inputFiles || inputFiles.length === 0, "cannot specify input files and project option together");
        }
        else if (!inputFiles || inputFiles.length === 0) {
            configFileName = ts.findConfigFile("", path => this.sys.fileExists(path));
        }
        let errors;
        const configFileSourceFiles = [];
        if (configFileName) {
            const result = ts.readJsonConfigFile(configFileName, path => this.sys.readFile(path));
            configFileSourceFiles.push(result);
            const configParseHost = new ProjectParseConfigHost(this.sys, this.testCase);
            const configParseResult = ts.parseJsonSourceFileConfigFileContent(result, configParseHost, ts.getDirectoryPath(configFileName), this.compilerOptions);
            inputFiles = configParseResult.fileNames;
            this.compilerOptions = configParseResult.options;
            errors = [...result.parseDiagnostics, ...configParseResult.errors];
        }
        const compilerHost = new ProjectCompilerHost(this.sys, this.compilerOptions, this.testCaseJustName, this.testCase, moduleKind);
        const projectCompilerResult = this.compileProjectFiles(moduleKind, configFileSourceFiles, () => inputFiles, compilerHost, this.compilerOptions);
        this.compilerResult = {
            configFileSourceFiles,
            moduleKind,
            program: projectCompilerResult.program,
            compilerOptions: this.compilerOptions,
            sourceMapData: projectCompilerResult.sourceMapData,
            outputFiles: compilerHost.outputs,
            errors: errors ? ts.concatenate(errors, projectCompilerResult.errors) : projectCompilerResult.errors,
        };
    }
    get vfs() {
        return this.sys.vfs;
    }
    static getConfigurations(testCaseFileName) {
        let testCase;
        let testFileText;
        try {
            testFileText = Harness.IO.readFile(testCaseFileName);
        }
        catch (e) {
            assert(false, "Unable to open testcase file: " + testCaseFileName + ": " + e.message);
        }
        try {
            testCase = JSON.parse(testFileText);
        }
        catch (e) {
            throw assert(false, "Testcase: " + testCaseFileName + " does not contain valid json format: " + e.message);
        }
        function makeFileSystem() {
            const fs = vfs.createFromFileSystem(Harness.IO, /*ignoreCase*/ false);
            fs.mountSync(vpath.resolve(Harness.IO.getWorkspaceRoot(), "tests"), vpath.combine(vfs.srcFolder, "tests"), vfs.createResolver(Harness.IO));
            fs.mkdirpSync(vpath.combine(vfs.srcFolder, testCase.projectRoot));
            fs.chdir(vpath.combine(vfs.srcFolder, testCase.projectRoot));
            fs.makeReadonly();
            return fs;
        }
        let fs;
        return [
            {
                name: `@module: commonjs`,
                payload: {
                    testCase,
                    moduleKind: ts.ModuleKind.CommonJS,
                    get vfs() {
                        return fs ?? (fs = makeFileSystem());
                    },
                },
            },
            {
                name: `@module: amd`,
                payload: {
                    testCase,
                    moduleKind: ts.ModuleKind.AMD,
                    get vfs() {
                        return fs ?? (fs = makeFileSystem());
                    },
                },
            },
        ];
    }
    verifyResolution() {
        const cwd = this.vfs.cwd();
        const ignoreCase = this.vfs.ignoreCase;
        const resolutionInfo = JSON.parse(JSON.stringify(this.testCase));
        resolutionInfo.resolvedInputFiles = this.compilerResult.program.getSourceFiles()
            .map(({ fileName: input }) => vpath.beneath(vfs.builtFolder, input, this.vfs.ignoreCase) || vpath.beneath(vfs.testLibFolder, input, this.vfs.ignoreCase) ? Utils.removeTestPathPrefixes(input) :
            vpath.isAbsolute(input) ? vpath.relative(cwd, input, ignoreCase) :
                input);
        resolutionInfo.emittedFiles = this.compilerResult.outputFiles
            .map(output => output.meta.get("fileName") || output.file)
            .map(output => Utils.removeTestPathPrefixes(vpath.isAbsolute(output) ? vpath.relative(cwd, output, ignoreCase) : output));
        const content = JSON.stringify(resolutionInfo, undefined, "    ");
        Harness.Baseline.runBaseline(this.getBaselineFolder(this.compilerResult.moduleKind) + this.testCaseJustName + ".json", content);
    }
    verifyDiagnostics() {
        if (this.compilerResult.errors.length) {
            Harness.Baseline.runBaseline(this.getBaselineFolder(this.compilerResult.moduleKind) + this.testCaseJustName + ".errors.txt", getErrorsBaseline(this.compilerResult));
        }
    }
    verifyJavaScriptOutput() {
        if (this.testCase.baselineCheck) {
            const errs = [];
            let nonSubfolderDiskFiles = 0;
            for (const output of this.compilerResult.outputFiles) {
                try {
                    // convert file name to rooted name
                    // if filename is not rooted - concat it with project root and then expand project root relative to current directory
                    const fileName = output.meta.get("fileName") || output.file;
                    const diskFileName = vpath.isAbsolute(fileName) ? fileName : vpath.resolve(this.vfs.cwd(), fileName);
                    // compute file name relative to current directory (expanded project root)
                    let diskRelativeName = vpath.relative(this.vfs.cwd(), diskFileName, this.vfs.ignoreCase);
                    if (vpath.isAbsolute(diskRelativeName) || diskRelativeName.startsWith("../")) {
                        // If the generated output file resides in the parent folder or is rooted path,
                        // we need to instead create files that can live in the project reference folder
                        // but make sure extension of these files matches with the fileName the compiler asked to write
                        diskRelativeName = `diskFile${nonSubfolderDiskFiles}${vpath.extname(fileName, [".js.map", ".js", ".d.ts"], this.vfs.ignoreCase)}`;
                        nonSubfolderDiskFiles++;
                    }
                    const content = Utils.removeTestPathPrefixes(output.text, /*retainTrailingDirectorySeparator*/ true);
                    Harness.Baseline.runBaseline(this.getBaselineFolder(this.compilerResult.moduleKind) + diskRelativeName, content); // eslint-disable-line no-restricted-syntax
                }
                catch (e) {
                    errs.push(e);
                }
            }
            if (errs.length) {
                throw Error(errs.join("\n     "));
            }
        }
    }
    verifySourceMapRecord() {
        // NOTE: This check was commented out in previous code. Leaving this here to eventually be restored if needed.
        // if (compilerResult.sourceMapData) {
        //     Harness.Baseline.runBaseline(getBaselineFolder(compilerResult.moduleKind) + testCaseJustName + ".sourcemap.txt", () => {
        //         return Harness.SourceMapRecorder.getSourceMapRecord(compilerResult.sourceMapData, compilerResult.program,
        //             ts.filter(compilerResult.outputFiles, outputFile => Harness.Compiler.isJS(outputFile.emittedFileName)));
        //     });
        // }
    }
    verifyDeclarations() {
        if (!this.compilerResult.errors.length && this.testCase.declaration) {
            const dTsCompileResult = this.compileDeclarations(this.compilerResult);
            if (dTsCompileResult && dTsCompileResult.errors.length) {
                Harness.Baseline.runBaseline(this.getBaselineFolder(this.compilerResult.moduleKind) + this.testCaseJustName + ".dts.errors.txt", getErrorsBaseline(dTsCompileResult));
            }
        }
    }
    // Project baselines verified go in project/testCaseName/moduleKind/
    getBaselineFolder(moduleKind) {
        return "project/" + this.testCaseJustName + "/" + moduleNameToString(moduleKind) + "/";
    }
    cleanProjectUrl(url) {
        let diskProjectPath = ts.normalizeSlashes(Harness.IO.resolvePath(this.testCase.projectRoot));
        let projectRootUrl = "file:///" + diskProjectPath;
        const normalizedProjectRoot = ts.normalizeSlashes(this.testCase.projectRoot);
        diskProjectPath = diskProjectPath.substr(0, diskProjectPath.lastIndexOf(normalizedProjectRoot));
        projectRootUrl = projectRootUrl.substr(0, projectRootUrl.lastIndexOf(normalizedProjectRoot));
        if (url && url.length) {
            if (url.indexOf(projectRootUrl) === 0) {
                // replace the disk specific project url path into project root url
                url = "file:///" + url.substr(projectRootUrl.length);
            }
            else if (url.indexOf(diskProjectPath) === 0) {
                // Replace the disk specific path into the project root path
                url = url.substr(diskProjectPath.length);
                if (url.charCodeAt(0) !== ts.CharacterCodes.slash) {
                    url = "/" + url;
                }
            }
        }
        return url;
    }
    compileProjectFiles(moduleKind, configFileSourceFiles, getInputFiles, compilerHost, compilerOptions) {
        const program = ts.createProgram(getInputFiles(), compilerOptions, compilerHost);
        const errors = ts.getPreEmitDiagnostics(program);
        const { sourceMaps: sourceMapData, diagnostics: emitDiagnostics } = program.emit();
        // Clean up source map data that will be used in baselining
        if (sourceMapData) {
            for (const data of sourceMapData) {
                data.sourceMap = {
                    ...data.sourceMap,
                    sources: data.sourceMap.sources.map(source => this.cleanProjectUrl(source)),
                    sourceRoot: data.sourceMap.sourceRoot && this.cleanProjectUrl(data.sourceMap.sourceRoot),
                };
            }
        }
        return {
            configFileSourceFiles,
            moduleKind,
            program,
            errors: ts.concatenate(errors, emitDiagnostics),
            sourceMapData,
        };
    }
    compileDeclarations(compilerResult) {
        if (!compilerResult.program) {
            return;
        }
        const compilerOptions = compilerResult.program.getCompilerOptions();
        const allInputFiles = [];
        const rootFiles = [];
        ts.forEach(compilerResult.program.getSourceFiles(), sourceFile => {
            if (sourceFile.isDeclarationFile) {
                if (!vpath.isDefaultLibrary(sourceFile.fileName)) {
                    allInputFiles.unshift(new documents.TextDocument(sourceFile.fileName, sourceFile.text));
                }
                rootFiles.unshift(sourceFile.fileName);
            }
            else if (!(compilerOptions.outFile)) {
                let emitOutputFilePathWithoutExtension;
                if (compilerOptions.outDir) {
                    let sourceFilePath = ts.getNormalizedAbsolutePath(sourceFile.fileName, compilerResult.program.getCurrentDirectory());
                    sourceFilePath = sourceFilePath.replace(compilerResult.program.getCommonSourceDirectory(), "");
                    emitOutputFilePathWithoutExtension = ts.removeFileExtension(ts.combinePaths(compilerOptions.outDir, sourceFilePath));
                }
                else {
                    emitOutputFilePathWithoutExtension = ts.removeFileExtension(sourceFile.fileName);
                }
                const outputDtsFileName = emitOutputFilePathWithoutExtension + ts.Extension.Dts;
                const file = findOutputDtsFile(outputDtsFileName);
                if (file) {
                    allInputFiles.unshift(file);
                    rootFiles.unshift(file.meta.get("fileName") || file.file);
                }
            }
            else {
                const outputDtsFileName = ts.removeFileExtension(compilerOptions.outFile) + ts.Extension.Dts;
                const outputDtsFile = findOutputDtsFile(outputDtsFileName);
                if (!ts.contains(allInputFiles, outputDtsFile)) {
                    allInputFiles.unshift(outputDtsFile);
                    rootFiles.unshift(outputDtsFile.meta.get("fileName") || outputDtsFile.file);
                }
            }
        });
        const _vfs = vfs.createFromFileSystem(Harness.IO, /*ignoreCase*/ false, {
            documents: allInputFiles,
            cwd: vpath.combine(vfs.srcFolder, this.testCase.projectRoot),
        });
        // Dont allow config files since we are compiling existing source options
        const compilerHost = new ProjectCompilerHost(_vfs, compilerResult.compilerOptions, this.testCaseJustName, this.testCase, compilerResult.moduleKind);
        return this.compileProjectFiles(compilerResult.moduleKind, compilerResult.configFileSourceFiles, () => rootFiles, compilerHost, compilerResult.compilerOptions);
        function findOutputDtsFile(fileName) {
            return ts.forEach(compilerResult.outputFiles, outputFile => outputFile.meta.get("fileName") === fileName ? outputFile : undefined);
        }
    }
}
function moduleNameToString(moduleKind) {
    return moduleKind === ts.ModuleKind.AMD ? "amd" :
        moduleKind === ts.ModuleKind.CommonJS ? "node" : "none";
}
function getErrorsBaseline(compilerResult) {
    const inputSourceFiles = compilerResult.configFileSourceFiles.slice();
    if (compilerResult.program) {
        for (const sourceFile of compilerResult.program.getSourceFiles()) {
            if (!Harness.isDefaultLibraryFile(sourceFile.fileName)) {
                inputSourceFiles.push(sourceFile);
            }
        }
    }
    const inputFiles = inputSourceFiles.map(sourceFile => ({
        unitName: ts.isRootedDiskPath(sourceFile.fileName) ?
            Harness.RunnerBase.removeFullPaths(sourceFile.fileName) :
            sourceFile.fileName,
        content: sourceFile.text,
    }));
    return Harness.Compiler.getErrorBaseline(inputFiles, compilerResult.errors);
}
function createCompilerOptions(testCase, moduleKind) {
    // Set the special options that depend on other testcase options
    const compilerOptions = {
        noErrorTruncation: false,
        skipDefaultLibCheck: false,
        moduleResolution: ts.ModuleResolutionKind.Classic,
        module: moduleKind,
        newLine: ts.NewLineKind.CarriageReturnLineFeed,
        mapRoot: testCase.resolveMapRoot && testCase.mapRoot
            ? vpath.resolve(vfs.srcFolder, testCase.mapRoot)
            : testCase.mapRoot,
        sourceRoot: testCase.resolveSourceRoot && testCase.sourceRoot
            ? vpath.resolve(vfs.srcFolder, testCase.sourceRoot)
            : testCase.sourceRoot,
    };
    // Set the values specified using json
    const optionNameMap = ts.arrayToMap(ts.optionDeclarations, option => option.name);
    for (const name in testCase) {
        if (name !== "mapRoot" && name !== "sourceRoot") {
            const option = optionNameMap.get(name);
            if (option) {
                const optType = option.type;
                let value = testCase[name];
                if (!ts.isString(optType)) {
                    const key = value.toLowerCase();
                    const optTypeValue = optType.get(key);
                    if (optTypeValue) {
                        value = optTypeValue;
                    }
                }
                compilerOptions[option.name] = value;
            }
        }
    }
    return compilerOptions;
}
