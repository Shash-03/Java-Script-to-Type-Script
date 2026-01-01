"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const compilerOptions_1 = require("../src/compilerOptions");
const typescript_1 = __importDefault(require("typescript"));
const fauxMonaco = {
    languages: {
        typescript: {
            ModuleResolutionKind: typescript_1.default.ModuleResolutionKind,
            ScriptTarget: typescript_1.default.ScriptTarget,
            JsxEmit: typescript_1.default.JsxEmit,
            ModuleKind: typescript_1.default.ModuleKind,
        },
    },
};
describe(compilerOptions_1.getCompilerOptionsFromParams, () => {
    it("ignores compiler flags which are the same as the defaults", () => {
        // noImplicitReturns=true is the default, and shouldn't be in the object
        const params = new URLSearchParams("?noImplicitThis=false&noImplicitReturns=true#code/JYOw");
        const defaults = (0, compilerOptions_1.getDefaultSandboxCompilerOptions)({ filetype: "js" }, fauxMonaco, {
            versionMajorMinor: "4.9",
        });
        expect((0, compilerOptions_1.getCompilerOptionsFromParams)(defaults, typescript_1.default, params)).toMatchInlineSnapshot(`
      {
        "noImplicitThis": false,
      }
    `);
    });
    it("ignores non-compiler flags", () => {
        const params = new URLSearchParams("?asdasdasdasd=false");
        const defaults = (0, compilerOptions_1.getDefaultSandboxCompilerOptions)({ filetype: "js" }, fauxMonaco, {
            versionMajorMinor: "4.9",
        });
        expect((0, compilerOptions_1.getCompilerOptionsFromParams)(defaults, typescript_1.default, params)).toMatchInlineSnapshot(`{}`);
    });
    it("handles mapped types like target et", () => {
        const params = new URLSearchParams("?target=6");
        const defaults = (0, compilerOptions_1.getDefaultSandboxCompilerOptions)({ filetype: "js" }, fauxMonaco, {
            versionMajorMinor: "4.9",
        });
        expect((0, compilerOptions_1.getCompilerOptionsFromParams)(defaults, typescript_1.default, params)).toMatchInlineSnapshot(`
      {
        "target": 6,
      }
    `);
    });
    it("handles settings options which haven't been given defaults in the monaco defaults", () => {
        const search = "?ts=4.4.0-beta&exactOptionalPropertyTypes=true#code/JYOw";
        const params = new URLSearchParams(search);
        expect(params.has("exactOptionalPropertyTypes")).toBeTruthy();
        const defaults = (0, compilerOptions_1.getDefaultSandboxCompilerOptions)({ filetype: "js" }, fauxMonaco, {
            versionMajorMinor: "4.9",
        });
        expect((0, compilerOptions_1.getCompilerOptionsFromParams)(defaults, typescript_1.default, params)).toMatchInlineSnapshot(`
      {
        "exactOptionalPropertyTypes": true,
      }
    `);
    });
    it("handles TS >= 5.0", () => {
        const params = new URLSearchParams("?target=6");
        const defaults = (0, compilerOptions_1.getDefaultSandboxCompilerOptions)({ filetype: "js" }, fauxMonaco, {
            versionMajorMinor: "5.0",
        });
        expect((0, compilerOptions_1.getCompilerOptionsFromParams)(defaults, typescript_1.default, params)).toMatchInlineSnapshot(`
      {
        "target": 6,
      }
    `);
    });
});
