"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const src_1 = require("../src");
const typescript_1 = __importDefault(require("typescript"));
it("runs a virtual environment and gets the right results from the LSP", () => {
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)({});
    fsMap.set("index.ts", "const hello = 'hi'");
    const system = (0, src_1.createSystem)(fsMap);
    const compilerOpts = {};
    const env = (0, src_1.createVirtualTypeScriptEnvironment)(system, ["index.ts"], typescript_1.default, compilerOpts);
    // You can then interact with the languageService to introspect the code
    const definitions = env.languageService.getDefinitionAtPosition("index.ts", 7);
    expect(definitions).toMatchInlineSnapshot(`
    [
      {
        "containerKind": undefined,
        "containerName": "",
        "contextSpan": {
          "length": 18,
          "start": 0,
        },
        "failedAliasResolution": false,
        "fileName": "index.ts",
        "isAmbient": false,
        "isLocal": false,
        "kind": "const",
        "name": "hello",
        "textSpan": {
          "length": 5,
          "start": 6,
        },
        "unverified": false,
      },
    ]
  `);
});
// Previously lib.dom.d.ts was not included
it("runs a virtual environment with the default globals", () => {
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)({});
    fsMap.set("index.ts", "console.log('Hi!'')");
    const system = (0, src_1.createSystem)(fsMap);
    const compilerOpts = {};
    const env = (0, src_1.createVirtualTypeScriptEnvironment)(system, ["index.ts"], typescript_1.default, compilerOpts);
    const definitions = env.languageService.getDefinitionAtPosition("index.ts", 7);
    expect(definitions.length).toBeGreaterThan(0);
});
// Ensures that people can include something lib es2015 etc
it("handles 'lib' in compiler options", () => {
    const compilerOpts = {
        lib: ["es2015", "ES2020"],
    };
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)(compilerOpts);
    fsMap.set("index.ts", "Object.keys(console)");
    const system = (0, src_1.createSystem)(fsMap);
    const env = (0, src_1.createVirtualTypeScriptEnvironment)(system, ["index.ts"], typescript_1.default, compilerOpts);
    const definitions = env.languageService.getDefinitionAtPosition("index.ts", 7);
    expect(definitions.length).toBeGreaterThan(0);
});
//
it("compiles in the right DTS files", () => {
    const opts = { target: typescript_1.default.ScriptTarget.ES2015 };
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)(opts);
    fsMap.set("index.ts", "[1,3,5,6].find(a => a === 2)");
    const system = (0, src_1.createSystem)(fsMap);
    const env = (0, src_1.createVirtualTypeScriptEnvironment)(system, ["index.ts"], typescript_1.default, opts);
    const semDiags = env.languageService.getSemanticDiagnostics("index.ts");
    expect(semDiags.length).toBe(0);
});
it("emits new files to the fsMap", () => {
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)({});
    fsMap.set("index.ts", "console.log('Hi!'')");
    const system = (0, src_1.createSystem)(fsMap);
    const compilerOpts = {};
    const env = (0, src_1.createVirtualTypeScriptEnvironment)(system, ["index.ts"], typescript_1.default, compilerOpts);
    const emitted = env.languageService.getProgram()?.emit(undefined, system.writeFile);
    expect(emitted.emitSkipped).toEqual(false);
    expect(Array.from(fsMap.keys())).toContain("index.js");
});
it("creates a map from the CDN without cache", async () => {
    const fetcher = jest.fn();
    fetcher.mockResolvedValue({ text: () => Promise.resolve("// Contents of file") });
    const store = jest.fn();
    const compilerOpts = { target: typescript_1.default.ScriptTarget.ES5 };
    const libs = (0, src_1.knownLibFilesForCompilerOptions)(compilerOpts, typescript_1.default);
    expect(libs.length).toBeGreaterThan(0);
    const map = await (0, src_1.createDefaultMapFromCDN)(compilerOpts, "3.7.3", false, typescript_1.default, undefined, fetcher, store);
    expect(map.size).toBeGreaterThan(0);
    libs.forEach(l => {
        expect(map.get("/" + l)).toBeDefined();
    });
});
it("creates a map from the CDN and stores it in local storage cache", async () => {
    const fetcher = jest.fn();
    fetcher.mockResolvedValue({ text: () => Promise.resolve("// Contents of file") });
    const store = {
        getItem: jest.fn(),
        setItem: jest.fn(),
    };
    const compilerOpts = { target: typescript_1.default.ScriptTarget.ES5 };
    const libs = (0, src_1.knownLibFilesForCompilerOptions)(compilerOpts, typescript_1.default);
    expect(libs.length).toBeGreaterThan(0);
    const map = await (0, src_1.createDefaultMapFromCDN)(compilerOpts, "3.7.3", true, typescript_1.default, undefined, fetcher, store);
    expect(map.size).toBeGreaterThan(0);
    libs.forEach(l => expect(map.get("/" + l)).toBeDefined());
    expect(store.setItem).toBeCalledTimes(libs.length);
});
it("creates a map from the CDN and uses the existing local storage cache", async () => {
    const fetcher = jest.fn();
    fetcher.mockResolvedValue({ text: () => Promise.resolve("// Contents of file") });
    const store = {
        getItem: jest.fn(),
        setItem: jest.fn(),
    };
    // Once return a value from the store
    store.getItem.mockReturnValueOnce("// From Cache");
    const compilerOpts = { target: typescript_1.default.ScriptTarget.ES5 };
    const libs = (0, src_1.knownLibFilesForCompilerOptions)(compilerOpts, typescript_1.default);
    expect(libs.length).toBeGreaterThan(0);
    const map = await (0, src_1.createDefaultMapFromCDN)(compilerOpts, "3.7.3", true, typescript_1.default, undefined, fetcher, store);
    expect(map.size).toBeGreaterThan(0);
    libs.forEach(l => expect(map.get("/" + l)).toBeDefined());
    // Should be one less fetch, and the first item would be from the cache instead
    expect(store.setItem).toBeCalledTimes(libs.length - 1);
    expect(map.get("/" + libs[0])).toMatchInlineSnapshot(`"// From Cache"`);
});
describe(src_1.knownLibFilesForCompilerOptions, () => {
    it("handles blank", () => {
        const libs = (0, src_1.knownLibFilesForCompilerOptions)({}, typescript_1.default);
        expect(libs.length).toBeGreaterThan(0);
    });
    it("handles a target", () => {
        const baseline = (0, src_1.knownLibFilesForCompilerOptions)({}, typescript_1.default);
        const libs = (0, src_1.knownLibFilesForCompilerOptions)({ target: typescript_1.default.ScriptTarget.ES2017 }, typescript_1.default);
        expect(libs.length).toBeGreaterThan(baseline.length);
    });
    it("handles lib", () => {
        const baseline = (0, src_1.knownLibFilesForCompilerOptions)({}, typescript_1.default);
        const libs = (0, src_1.knownLibFilesForCompilerOptions)({ lib: ["ES2020"] }, typescript_1.default);
        expect(libs.length).toBeGreaterThan(baseline.length);
    });
    it("handles both", () => {
        const baseline = (0, src_1.knownLibFilesForCompilerOptions)({ target: typescript_1.default.ScriptTarget.ES2016 }, typescript_1.default);
        const libs = (0, src_1.knownLibFilesForCompilerOptions)({ lib: ["ES2020"], target: typescript_1.default.ScriptTarget.ES2016 }, typescript_1.default);
        expect(libs.length).toBeGreaterThan(baseline.length);
    });
    it("actually includes the right things", () => {
        const baseline = (0, src_1.knownLibFilesForCompilerOptions)({ target: typescript_1.default.ScriptTarget.ES2016 }, typescript_1.default);
        expect(baseline).toContain("lib.es2016.d.ts");
    });
});
it("throws when you request a lib file which isn't in the fsMap", () => {
    const t = () => {
        const fsMap = new Map();
        fsMap.set("index.js", "// hi there");
        const system = (0, src_1.createSystem)(fsMap);
        const host = (0, src_1.createVirtualCompilerHost)(system, { target: typescript_1.default.ScriptTarget.ES2020 }, typescript_1.default);
        typescript_1.default.createProgram({
            rootNames: ["/index.js"],
            options: { target: typescript_1.default.ScriptTarget.ES2020 },
            host: host.compilerHost,
        });
    };
    expect(t).toThrow();
});
it("grabs lib dts files from node_modules", async () => {
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)({});
    expect(fsMap.get("/lib.es2015.collection.d.ts")).toBeDefined();
});
it("empty file content", async () => {
    const options = { target: typescript_1.default.ScriptTarget.ES2020 };
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)(options, typescript_1.default);
    fsMap.set("index.ts", "");
    const system = (0, src_1.createSystem)(fsMap);
    const host = (0, src_1.createVirtualCompilerHost)(system, options, typescript_1.default);
    typescript_1.default.createProgram({
        rootNames: ["index.ts"],
        options,
        host: host.compilerHost,
    });
});
it("moduleDetection options", async () => {
    const options = {
        module: typescript_1.default.ModuleKind.AMD,
        moduleDetection: typescript_1.default.ModuleDetectionKind.Force,
    };
    const fsMap = (0, src_1.createDefaultMapFromNodeModules)(options, typescript_1.default);
    fsMap.set("index.ts", "let foo = 'foo'");
    const system = (0, src_1.createSystem)(fsMap);
    const host = (0, src_1.createVirtualCompilerHost)(system, options, typescript_1.default);
    const program = typescript_1.default.createProgram({
        rootNames: ["index.ts"],
        options,
        host: host.compilerHost,
    });
    program.emit();
    expect(fsMap.get("index.js")).toEqual(`define(["require", "exports"], function (require, exports) {\n    "use strict";\n    Object.defineProperty(exports, "__esModule", { value: true });\n    var foo = 'foo';\n});\n`);
});
