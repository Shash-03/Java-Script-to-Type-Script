"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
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
var _DenoWorkspace_repo;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DenoWorkspace = void 0;
const deps_ts_1 = require("./deps.ts");
class DenoWorkspace {
    static get rootDirPath() {
        const currentDirPath = deps_ts_1.$.path(import.meta.dirname);
        return currentDirPath.parentOrThrow().parentOrThrow();
    }
    static async load() {
        return new DenoWorkspace(await deps_ts_1.Repo.load({
            name: "deno",
            path: DenoWorkspace.rootDirPath,
        }));
    }
    constructor(repo) {
        _DenoWorkspace_repo.set(this, void 0);
        __classPrivateFieldSet(this, _DenoWorkspace_repo, repo, "f");
    }
    get repo() {
        return __classPrivateFieldGet(this, _DenoWorkspace_repo, "f");
    }
    get crates() {
        return __classPrivateFieldGet(this, _DenoWorkspace_repo, "f").crates;
    }
    /** Gets the CLI dependency crates that should be published. */
    getCliDependencyCrates() {
        return this.getCliCrate()
            .descendantDependenciesInRepo()
            .filter((c) => c.name !== "test_server" && c.name !== "test_macro");
    }
    getCliCrate() {
        return this.getCrate("deno");
    }
    getDenoRtCrate() {
        return this.getCrate("denort");
    }
    getDenoLibCrate() {
        return this.getCrate("deno_lib");
    }
    getCrate(name) {
        return __classPrivateFieldGet(this, _DenoWorkspace_repo, "f").getCrate(name);
    }
    getReleasesMdFile() {
        return new deps_ts_1.ReleasesMdFile(DenoWorkspace.rootDirPath.join("Releases.md").toString());
    }
    async runFormatter() {
        await __classPrivateFieldGet(this, _DenoWorkspace_repo, "f").command("deno run --allow-write --allow-read --allow-net --allow-run ./tools/format.js");
    }
}
exports.DenoWorkspace = DenoWorkspace;
_DenoWorkspace_repo = new WeakMap();
