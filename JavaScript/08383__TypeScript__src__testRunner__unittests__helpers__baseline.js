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
exports.fakeTsVersion = void 0;
exports.commandLineCallbacks = commandLineCallbacks;
exports.isReadableIncrementalBuildInfo = isReadableIncrementalBuildInfo;
exports.isReadableIncrementalBundleEmitBuildInfo = isReadableIncrementalBundleEmitBuildInfo;
exports.isReadableIncrementalMultiFileEmitBuildInfo = isReadableIncrementalMultiFileEmitBuildInfo;
exports.toPathWithSystem = toPathWithSystem;
exports.baselineBuildInfo = baselineBuildInfo;
exports.isWatch = isWatch;
exports.patchHostForBuildInfoReadWrite = patchHostForBuildInfoReadWrite;
exports.patchHostForBuildInfoWrite = patchHostForBuildInfoWrite;
exports.createBaseline = createBaseline;
exports.applyEdit = applyEdit;
exports.baselineAfterTscCompile = baselineAfterTscCompile;
exports.tscBaselineName = tscBaselineName;
const Harness_js_1 = require("../../_namespaces/Harness.js");
const ts = __importStar(require("../../_namespaces/ts.js"));
const helpers_js_1 = require("../helpers.js");
const virtualFileSystemWithWatch_js_1 = require("./virtualFileSystemWithWatch.js");
function isAnyProgram(program) {
    return !!program.getCompilerOptions;
}
function commandLineCallbacks(sys, originalReadCall) {
    let programs;
    return {
        cb: program => {
            if (isAnyProgram(program)) {
                baselineBuildInfo(program.getCompilerOptions(), sys, originalReadCall);
                (programs || (programs = [])).push(ts.isBuilderProgram(program) ?
                    [program.getProgram(), program] :
                    [program]);
            }
            else {
                baselineBuildInfo(program.options, sys, originalReadCall);
            }
        },
        getPrograms: () => {
            const result = programs || ts.emptyArray;
            programs = undefined;
            return result;
        },
    };
}
function baselinePrograms(baseline, programs, oldPrograms, baselineDependencies) {
    for (let i = 0; i < programs.length; i++) {
        baselineProgram(baseline, programs[i], oldPrograms[i], baselineDependencies);
    }
}
function baselineProgram(baseline, [program, builderProgram], oldProgram, baselineDependencies) {
    if (program !== oldProgram?.[0]) {
        const options = program.getCompilerOptions();
        baseline.push(`Program root files: ${(0, helpers_js_1.jsonToReadableText)(program.getRootFileNames())}`);
        baseline.push(`Program options: ${(0, helpers_js_1.jsonToReadableText)(options)}`);
        baseline.push(`Program structureReused: ${ts.StructureIsReused[program.structureIsReused]}`);
        baseline.push("Program files::");
        for (const file of program.getSourceFiles()) {
            baseline.push(file.fileName);
        }
    }
    else {
        baseline.push(`Program: Same as old program`);
    }
    baseline.push("");
    if (!builderProgram)
        return;
    if (builderProgram !== oldProgram?.[1]) {
        const internalState = builderProgram.state;
        if (builderProgram.state.semanticDiagnosticsPerFile.size) {
            baseline.push("Semantic diagnostics in builder refreshed for::");
            for (const file of program.getSourceFiles()) {
                if (!internalState.semanticDiagnosticsFromOldState || !internalState.semanticDiagnosticsFromOldState.has(file.resolvedPath)) {
                    baseline.push(file.fileName);
                }
            }
        }
        else {
            baseline.push("No cached semantic diagnostics in the builder::");
        }
        if (internalState) {
            baseline.push("");
            if (internalState.hasCalledUpdateShapeSignature?.size) {
                baseline.push("Shape signatures in builder refreshed for::");
                internalState.hasCalledUpdateShapeSignature.forEach((path) => {
                    const info = builderProgram.state.fileInfos.get(path);
                    const signatureInfo = internalState.signatureInfo?.get(path);
                    switch (signatureInfo) {
                        case ts.SignatureInfo.ComputedDts:
                            baseline.push(path + " (computed .d.ts)");
                            break;
                        case ts.SignatureInfo.StoredSignatureAtEmit:
                            baseline.push(path + " (computed .d.ts during emit)");
                            break;
                        case ts.SignatureInfo.UsedVersion:
                            ts.Debug.assert(info?.version === info?.signature || !info?.signature);
                            baseline.push(path + " (used version)");
                            break;
                        default:
                            ts.Debug.assertNever(signatureInfo);
                    }
                });
            }
            else {
                baseline.push("No shapes updated in the builder::");
            }
        }
        baseline.push("");
        if (!baselineDependencies)
            return;
        baseline.push("Dependencies for::");
        for (const file of builderProgram.getSourceFiles()) {
            baseline.push(`${file.fileName}:`);
            for (const depenedency of builderProgram.getAllDependencies(file)) {
                baseline.push(`  ${depenedency}`);
            }
        }
    }
    else {
        baseline.push(`BuilderProgram: Same as old builder program`);
    }
    baseline.push("");
}
function generateSourceMapBaselineFiles(sys) {
    const mapFileNames = ts.mapDefinedIterator(sys.writtenFiles.keys(), f => f.endsWith(".map") ? f : undefined);
    for (const mapFile of mapFileNames) {
        const text = Harness_js_1.SourceMapRecorder.getSourceMapRecordWithSystem(sys, mapFile);
        sys.writeFile(`${mapFile}.baseline.txt`, text);
    }
}
function isReadableIncrementalBuildInfo(buildInfo) {
    return !!buildInfo.fileNames;
}
function isReadableIncrementalBundleEmitBuildInfo(info) {
    return !!info && isReadableIncrementalBuildInfo(info) && !!info.options?.outFile;
}
function isReadableIncrementalMultiFileEmitBuildInfo(info) {
    return !!info && isReadableIncrementalBuildInfo(info) && !info.options?.outFile;
}
function generateBuildInfoBaseline(sys, buildInfoPath, buildInfo) {
    let fileIdsList;
    let result;
    const version = buildInfo.version === ts.version ? exports.fakeTsVersion : buildInfo.version;
    if (!ts.isIncrementalBuildInfo(buildInfo)) {
        result = {
            ...buildInfo,
            version,
            size: toSize(),
        };
    }
    else if (ts.isIncrementalBundleEmitBuildInfo(buildInfo)) {
        const fileInfos = {};
        buildInfo.fileInfos?.forEach((fileInfo, index) => fileInfos[toFileName(index + 1)] = ts.isString(fileInfo) ?
            fileInfo :
            toReadableIncrementalBuildInfoFileInfo(fileInfo, ts.identity));
        const pendingEmit = buildInfo.pendingEmit;
        result = {
            ...buildInfo,
            fileInfos,
            root: buildInfo.root.map(toReadableIncrementalBuildInfoRoot),
            resolvedRoot: buildInfo.resolvedRoot?.map(toReadableIncrementalBuildInfoResolvedRoot),
            semanticDiagnosticsPerFile: toReadableIncrementalBuildInfoDiagnostic(buildInfo.semanticDiagnosticsPerFile),
            emitDiagnosticsPerFile: toReadableIncrementalBuildInfoEmitDiagnostic(buildInfo.emitDiagnosticsPerFile),
            changeFileSet: buildInfo.changeFileSet?.map(toFileName),
            pendingEmit: pendingEmit === undefined ?
                undefined :
                [
                    toReadableBuilderFileEmit(ts.toProgramEmitPending(pendingEmit, buildInfo.options)),
                    pendingEmit,
                ],
            version,
            size: toSize(),
        };
    }
    else {
        const fileInfos = {};
        buildInfo.fileInfos.forEach((fileInfo, index) => fileInfos[toFileName(index + 1)] = toReadableIncrementalBuildInfoFileInfo(fileInfo, ts.toBuilderStateFileInfoForMultiEmit));
        fileIdsList = buildInfo.fileIdsList?.map(fileIdsListId => fileIdsListId.map(toFileName));
        const fullEmitForOptions = buildInfo.affectedFilesPendingEmit ? ts.getBuilderFileEmit(buildInfo.options || {}) : undefined;
        result = {
            ...buildInfo,
            fileIdsList,
            fileInfos,
            root: buildInfo.root.map(toReadableIncrementalBuildInfoRoot),
            resolvedRoot: buildInfo.resolvedRoot?.map(toReadableIncrementalBuildInfoResolvedRoot),
            referencedMap: toMapOfReferencedSet(buildInfo.referencedMap),
            semanticDiagnosticsPerFile: toReadableIncrementalBuildInfoDiagnostic(buildInfo.semanticDiagnosticsPerFile),
            emitDiagnosticsPerFile: toReadableIncrementalBuildInfoEmitDiagnostic(buildInfo.emitDiagnosticsPerFile),
            changeFileSet: buildInfo.changeFileSet?.map(toFileName),
            affectedFilesPendingEmit: buildInfo.affectedFilesPendingEmit?.map(value => toReadableIncrementalBuilderInfoFilePendingEmit(value, fullEmitForOptions)),
            emitSignatures: buildInfo.emitSignatures?.map(s => ts.isNumber(s) ?
                toFileName(s) :
                [toFileName(s[0]), s[1]]),
            version,
            size: toSize(),
        };
    }
    // For now its just JSON.stringify
    sys.writeFile(`${buildInfoPath}.readable.baseline.txt`, (0, helpers_js_1.jsonToReadableText)(result));
    function toSize() {
        return ts.getBuildInfoText({ ...buildInfo, version }).length;
    }
    function toFileName(fileId) {
        return buildInfo.fileNames[fileId - 1];
    }
    function toFileNames(fileIdsListId) {
        return fileIdsList[fileIdsListId - 1];
    }
    function toReadableIncrementalBuildInfoFileInfo(original, toFileInfo) {
        const info = toFileInfo(original);
        return {
            original: ts.isString(original) ? undefined : original,
            ...info,
            impliedFormat: info.impliedFormat && ts.getNameOfCompilerOptionValue(info.impliedFormat, ts.moduleOptionDeclaration.type),
        };
    }
    function toReadableIncrementalBuildInfoRoot(original) {
        if (!ts.isArray(original))
            return [original, toFileName(original)];
        const readable = [];
        for (let index = original[0]; index <= original[1]; index++)
            readable.push(toFileName(index));
        return [original, readable];
    }
    function toReadableIncrementalBuildInfoResolvedRoot(original) {
        return [original, [toFileName(original[0]), toFileName(original[1])]];
    }
    function toMapOfReferencedSet(referenceMap) {
        if (!referenceMap)
            return undefined;
        const result = {};
        for (const [fileNamesKey, fileNamesListKey] of referenceMap) {
            result[toFileName(fileNamesKey)] = toFileNames(fileNamesListKey);
        }
        return result;
    }
    function toReadableIncrementalBuilderInfoFilePendingEmit(value, fullEmitForOptions) {
        return [
            ts.isNumber(value) ?
                toFileName(value) :
                !value[1] ?
                    [toFileName(value[0])] :
                    [toFileName(value[0]), value[1]],
            toReadableBuilderFileEmit(ts.toBuilderFileEmit(value, fullEmitForOptions)),
        ];
    }
    function toReadableBuilderFileEmit(emit) {
        let result = "";
        if (emit) {
            if (emit & ts.BuilderFileEmit.Js)
                addFlags("Js");
            if (emit & ts.BuilderFileEmit.JsMap)
                addFlags("JsMap");
            if (emit & ts.BuilderFileEmit.JsInlineMap)
                addFlags("JsInlineMap");
            if ((emit & ts.BuilderFileEmit.Dts) === ts.BuilderFileEmit.Dts)
                addFlags("Dts");
            else {
                if (emit & ts.BuilderFileEmit.DtsEmit)
                    addFlags("DtsEmit");
                if (emit & ts.BuilderFileEmit.DtsErrors)
                    addFlags("DtsErrors");
            }
            if (emit & ts.BuilderFileEmit.DtsMap)
                addFlags("DtsMap");
        }
        return (result || "None");
        function addFlags(flag) {
            result = result ? `${result} | ${flag}` : flag;
        }
    }
    function toReadableIncrementalBuildInfoDiagnostic(diagnostics) {
        return diagnostics?.map(d => ts.isNumber(d) ?
            [toFileName(d), "not cached or not changed"] :
            [toFileName(d[0]), d[1]]);
    }
    function toReadableIncrementalBuildInfoEmitDiagnostic(diagnostics) {
        return diagnostics?.map(d => [toFileName(d[0]), d[1]]);
    }
}
function toPathWithSystem(sys, fileName) {
    return ts.toPath(fileName, sys.getCurrentDirectory(), ts.createGetCanonicalFileName(sys.useCaseSensitiveFileNames));
}
function baselineBuildInfo(options, sys, originalReadCall) {
    const buildInfoPath = ts.getTsBuildInfoEmitOutputFilePath(options);
    if (!buildInfoPath || !sys.writtenFiles.has(toPathWithSystem(sys, buildInfoPath)))
        return;
    if (!sys.fileExists(buildInfoPath))
        return;
    const buildInfo = ts.getBuildInfo(buildInfoPath, (originalReadCall || sys.readFile).call(sys, buildInfoPath, "utf8"));
    if (!buildInfo)
        return sys.writeFile(`${buildInfoPath}.baseline.txt`, "Error reading valid buildinfo file");
    generateBuildInfoBaseline(sys, buildInfoPath, buildInfo);
}
function isWatch(commandLineArgs) {
    return ts.forEach(commandLineArgs, arg => {
        if (arg.charCodeAt(0) !== ts.CharacterCodes.minus)
            return false;
        const option = arg.slice(arg.charCodeAt(1) === ts.CharacterCodes.minus ? 2 : 1).toLowerCase();
        return option === "watch" || option === "w";
    });
}
function changeToTestServerHostWithTimeoutLogging(host, baseline) {
    const logger = {
        log: s => baseline.push(s),
        logs: baseline,
    };
    host.switchToBaseliningInvoke(logger, virtualFileSystemWithWatch_js_1.SerializeOutputOrder.BeforeDiff);
    return host;
}
exports.fakeTsVersion = "FakeTSVersion";
function patchHostForBuildInfoReadWrite(sys) {
    const originalReadFile = sys.readFile;
    sys.readFile = (path, encoding) => {
        const value = originalReadFile.call(sys, path, encoding);
        if (!value || !ts.isBuildInfoFile(path))
            return value;
        const buildInfo = ts.getBuildInfo(path, value);
        if (!buildInfo)
            return value;
        ts.Debug.assert(buildInfo.version === exports.fakeTsVersion);
        buildInfo.version = ts.version;
        return ts.getBuildInfoText(buildInfo);
    };
    return patchHostForBuildInfoWrite(sys, exports.fakeTsVersion);
}
function patchHostForBuildInfoWrite(sys, version) {
    const originalWrite = sys.write;
    sys.write = msg => originalWrite.call(sys, msg.replace(ts.version, version));
    const originalWriteFile = sys.writeFile;
    sys.writeFile = (fileName, content, writeByteOrderMark) => {
        if (ts.isBuildInfoFile(fileName)) {
            const buildInfo = ts.getBuildInfo(fileName, content);
            if (buildInfo) {
                buildInfo.version = version;
                return originalWriteFile.call(sys, fileName, ts.getBuildInfoText(buildInfo), writeByteOrderMark);
            }
        }
        return originalWriteFile.call(sys, fileName, content, writeByteOrderMark);
    };
    return sys;
}
function createBaseline(system, modifySystem) {
    const originalRead = system.readFile;
    const initialSys = patchHostForBuildInfoReadWrite(system);
    modifySystem?.(initialSys, originalRead);
    const baseline = [];
    const sys = changeToTestServerHostWithTimeoutLogging((0, virtualFileSystemWithWatch_js_1.changeToHostTrackingWrittenFiles)(initialSys), baseline);
    baseline.push(`currentDirectory:: ${sys.getCurrentDirectory()} useCaseSensitiveFileNames:: ${sys.useCaseSensitiveFileNames}`);
    baseline.push("Input::");
    sys.serializeState(baseline, virtualFileSystemWithWatch_js_1.SerializeOutputOrder.None);
    const { cb, getPrograms } = commandLineCallbacks(sys);
    return { sys, baseline, cb, getPrograms };
}
function applyEdit(sys, baseline, edit, caption) {
    baseline.push(`Change::${caption ? " " + caption : ""}`, "");
    edit(sys);
    baseline.push("Input::");
    sys.serializeState(baseline, virtualFileSystemWithWatch_js_1.SerializeOutputOrder.AfterDiff);
}
function baselineAfterTscCompile(sys, baseline, getPrograms, oldPrograms, baselineSourceMap, shouldBaselinePrograms, baselineDependencies) {
    if (baselineSourceMap)
        generateSourceMapBaselineFiles(sys);
    const programs = getPrograms();
    sys.writtenFiles.forEach((value, key) => {
        // When buildinfo is same for two projects,
        // it gives error and doesnt write buildinfo but because buildInfo is written for one project,
        // readable baseline will be written two times for those two projects with same contents and is ok
        ts.Debug.assert(value === 1 || ts.endsWith(key, "baseline.txt"), `Expected to write file ${key} only once`);
    });
    sys.serializeState(baseline, virtualFileSystemWithWatch_js_1.SerializeOutputOrder.BeforeDiff);
    if (shouldBaselinePrograms) {
        baselinePrograms(baseline, programs, oldPrograms, baselineDependencies);
    }
    baseline.push(`exitCode:: ExitStatus.${ts.ExitStatus[sys.exitCode]}`, "");
    return programs;
}
function tscBaselineName(scenario, subScenario, commandLineArgs, suffix) {
    return `${ts.isBuildCommand(commandLineArgs) ? "tsbuild" : "tsc"}${isWatch(commandLineArgs) ? "Watch" : ""}/${scenario}/${subScenario.split(" ").join("-")}${suffix ? suffix : ""}.js`;
}
