"use strict";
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
var _JsonRpcGenerator_generatorProcess, _InProcessGenerator_generator;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InProcessGenerator = exports.JsonRpcGenerator = exports.Generator = void 0;
const generator_helper_1 = require("@prisma/generator-helper");
const parseEnvValue_1 = require("./utils/parseEnvValue");
class Generator {
    constructor(config) {
        this.manifest = null;
        this.config = config;
    }
    async init() {
        await this.initImpl();
        this.manifest = await this.getManifest();
    }
    generate() {
        if (!this.options) {
            throw new Error(`Please first run .setOptions() on the Generator to initialize the options`);
        }
        return this.generateImpl(this.options);
    }
    setOptions(options) {
        this.options = options;
    }
    setBinaryPaths(binaryPaths) {
        if (!this.options) {
            throw new Error(`Please first run .setOptions() on the Generator to initialize the options`);
        }
        this.options.binaryPaths = binaryPaths;
    }
    /**
     * Returns the pretty name of the generator specified in the manifest (e.g.,
     * "Prisma Client"), or, if the former is not defined, the generator's
     * provider name (e.g., "prisma-client-js") as a fallback.
     */
    getPrettyName() {
        return this.manifest?.prettyName ?? this.getProvider();
    }
    /**
     * Returns the provider name, parsed and resolved from environment variable
     * if necessary.
     */
    getProvider() {
        return (0, parseEnvValue_1.parseEnvValue)(this.config.provider);
    }
}
exports.Generator = Generator;
class JsonRpcGenerator extends Generator {
    constructor(executablePath, config, isNode) {
        super(config);
        _JsonRpcGenerator_generatorProcess.set(this, void 0);
        __classPrivateFieldSet(this, _JsonRpcGenerator_generatorProcess, new generator_helper_1.GeneratorProcess(executablePath, { isNode }), "f");
    }
    async initImpl() {
        await __classPrivateFieldGet(this, _JsonRpcGenerator_generatorProcess, "f").init();
    }
    async getManifest() {
        return await __classPrivateFieldGet(this, _JsonRpcGenerator_generatorProcess, "f").getManifest(this.config);
    }
    async generateImpl(options) {
        await __classPrivateFieldGet(this, _JsonRpcGenerator_generatorProcess, "f").generate(options);
    }
    stop() {
        __classPrivateFieldGet(this, _JsonRpcGenerator_generatorProcess, "f").stop();
    }
}
exports.JsonRpcGenerator = JsonRpcGenerator;
_JsonRpcGenerator_generatorProcess = new WeakMap();
class InProcessGenerator extends Generator {
    constructor(config, generator) {
        super(config);
        _InProcessGenerator_generator.set(this, void 0);
        __classPrivateFieldSet(this, _InProcessGenerator_generator, generator, "f");
    }
    async initImpl() { }
    async getManifest() {
        return await __classPrivateFieldGet(this, _InProcessGenerator_generator, "f").getManifest(this.config);
    }
    async generateImpl(options) {
        await __classPrivateFieldGet(this, _InProcessGenerator_generator, "f").generate(options);
    }
    stop() { }
}
exports.InProcessGenerator = InProcessGenerator;
_InProcessGenerator_generator = new WeakMap();
