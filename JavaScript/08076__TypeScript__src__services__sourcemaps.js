"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSourceMapper = getSourceMapper;
exports.getDocumentPositionMapper = getDocumentPositionMapper;
const ts_js_1 = require("./_namespaces/ts.js");
const base64UrlRegExp = /^data:(?:application\/json;charset=[uU][tT][fF]-8;base64,([A-Za-z0-9+/=]+)$)?/;
/** @internal */
function getSourceMapper(host) {
    const getCanonicalFileName = (0, ts_js_1.createGetCanonicalFileName)(host.useCaseSensitiveFileNames());
    const currentDirectory = host.getCurrentDirectory();
    const sourceFileLike = new Map();
    const documentPositionMappers = new Map();
    return {
        tryGetSourcePosition,
        tryGetGeneratedPosition,
        toLineColumnOffset,
        clearCache,
        documentPositionMappers,
    };
    function toPath(fileName) {
        return (0, ts_js_1.toPath)(fileName, currentDirectory, getCanonicalFileName);
    }
    function getDocumentPositionMapper(generatedFileName, sourceFileName) {
        const path = toPath(generatedFileName);
        const value = documentPositionMappers.get(path);
        if (value)
            return value;
        let mapper;
        if (host.getDocumentPositionMapper) {
            mapper = host.getDocumentPositionMapper(generatedFileName, sourceFileName);
        }
        else if (host.readFile) {
            const file = getSourceFileLike(generatedFileName);
            mapper = file && (0, ts_js_1.getDocumentPositionMapper)({ getSourceFileLike, getCanonicalFileName, log: s => host.log(s) }, generatedFileName, (0, ts_js_1.getLineInfo)(file.text, (0, ts_js_1.getLineStarts)(file)), f => !host.fileExists || host.fileExists(f) ? host.readFile(f) : undefined);
        }
        documentPositionMappers.set(path, mapper || ts_js_1.identitySourceMapConsumer);
        return mapper || ts_js_1.identitySourceMapConsumer;
    }
    function tryGetSourcePosition(info) {
        if (!(0, ts_js_1.isDeclarationFileName)(info.fileName))
            return undefined;
        const file = getSourceFile(info.fileName);
        if (!file)
            return undefined;
        const newLoc = getDocumentPositionMapper(info.fileName).getSourcePosition(info);
        return !newLoc || newLoc === info ? undefined : tryGetSourcePosition(newLoc) || newLoc;
    }
    function tryGetGeneratedPosition(info) {
        if ((0, ts_js_1.isDeclarationFileName)(info.fileName))
            return undefined;
        const sourceFile = getSourceFile(info.fileName);
        if (!sourceFile)
            return undefined;
        const program = host.getProgram();
        // If this is source file of project reference source (instead of redirect) there is no generated position
        if (program.isSourceOfProjectReferenceRedirect(sourceFile.fileName)) {
            return undefined;
        }
        const options = program.getCompilerOptions();
        const outPath = options.outFile;
        const declarationPath = outPath ?
            (0, ts_js_1.removeFileExtension)(outPath) + ts_js_1.Extension.Dts :
            (0, ts_js_1.getDeclarationEmitOutputFilePathWorker)(info.fileName, program.getCompilerOptions(), program);
        if (declarationPath === undefined)
            return undefined;
        const newLoc = getDocumentPositionMapper(declarationPath, info.fileName).getGeneratedPosition(info);
        return newLoc === info ? undefined : newLoc;
    }
    function getSourceFile(fileName) {
        const program = host.getProgram();
        if (!program)
            return undefined;
        const path = toPath(fileName);
        // file returned here could be .d.ts when asked for .ts file if projectReferences and module resolution created this source file
        const file = program.getSourceFileByPath(path);
        return file && file.resolvedPath === path ? file : undefined;
    }
    function getOrCreateSourceFileLike(fileName) {
        const path = toPath(fileName);
        const fileFromCache = sourceFileLike.get(path);
        if (fileFromCache !== undefined)
            return fileFromCache ? fileFromCache : undefined;
        if (!host.readFile || host.fileExists && !host.fileExists(fileName)) {
            sourceFileLike.set(path, false);
            return undefined;
        }
        // And failing that, check the disk
        const text = host.readFile(fileName);
        const file = text ? createSourceFileLike(text) : false;
        sourceFileLike.set(path, file);
        return file ? file : undefined;
    }
    // This can be called from source mapper in either source program or program that includes generated file
    function getSourceFileLike(fileName) {
        return !host.getSourceFileLike ?
            getSourceFile(fileName) || getOrCreateSourceFileLike(fileName) :
            host.getSourceFileLike(fileName);
    }
    function toLineColumnOffset(fileName, position) {
        const file = getSourceFileLike(fileName); // TODO: GH#18217
        return file.getLineAndCharacterOfPosition(position);
    }
    function clearCache() {
        sourceFileLike.clear();
        documentPositionMappers.clear();
    }
}
/** @internal */
function getDocumentPositionMapper(host, generatedFileName, generatedFileLineInfo, readMapFile) {
    let mapFileName = (0, ts_js_1.tryGetSourceMappingURL)(generatedFileLineInfo);
    if (mapFileName) {
        const match = base64UrlRegExp.exec(mapFileName);
        if (match) {
            if (match[1]) {
                const base64Object = match[1];
                return convertDocumentToSourceMapper(host, (0, ts_js_1.base64decode)(ts_js_1.sys, base64Object), generatedFileName);
            }
            // Not a data URL we can parse, skip it
            mapFileName = undefined;
        }
    }
    const possibleMapLocations = [];
    if (mapFileName) {
        possibleMapLocations.push(mapFileName);
    }
    possibleMapLocations.push(generatedFileName + ".map");
    const originalMapFileName = mapFileName && (0, ts_js_1.getNormalizedAbsolutePath)(mapFileName, (0, ts_js_1.getDirectoryPath)(generatedFileName));
    for (const location of possibleMapLocations) {
        const mapFileName = (0, ts_js_1.getNormalizedAbsolutePath)(location, (0, ts_js_1.getDirectoryPath)(generatedFileName));
        const mapFileContents = readMapFile(mapFileName, originalMapFileName);
        if ((0, ts_js_1.isString)(mapFileContents)) {
            return convertDocumentToSourceMapper(host, mapFileContents, mapFileName);
        }
        if (mapFileContents !== undefined) {
            return mapFileContents || undefined;
        }
    }
    return undefined;
}
function convertDocumentToSourceMapper(host, contents, mapFileName) {
    const map = (0, ts_js_1.tryParseRawSourceMap)(contents);
    if (!map || !map.sources || !map.file || !map.mappings) {
        // obviously invalid map
        return undefined;
    }
    // Dont support sourcemaps that contain inlined sources
    if (map.sourcesContent && map.sourcesContent.some(ts_js_1.isString))
        return undefined;
    return (0, ts_js_1.createDocumentPositionMapper)(host, map, mapFileName);
}
function createSourceFileLike(text, lineMap) {
    return {
        text,
        lineMap,
        getLineAndCharacterOfPosition(pos) {
            return (0, ts_js_1.computeLineAndCharacterOfPosition)((0, ts_js_1.getLineStarts)(this), pos);
        },
    };
}
