"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const shared_1 = require("../shared");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const constants_1 = require("../../shared/lib/constants");
const to_json_1 = require("./to-json");
let writeStream;
let batch;
const writeStreamOptions = {
    flags: 'a',
    encoding: 'utf8',
};
class RotatingWriteStream {
    constructor(file, sizeLimit) {
        this.file = file;
        this.size = 0;
        this.sizeLimit = sizeLimit;
        this.createWriteStream();
    }
    createWriteStream() {
        this.writeStream = fs_1.default.createWriteStream(this.file, writeStreamOptions);
    }
    // Recreate the file
    async rotate() {
        await this.end();
        try {
            fs_1.default.unlinkSync(this.file);
        }
        catch (err) {
            // It's fine if the file does not exist yet
            if (err.code !== 'ENOENT') {
                throw err;
            }
        }
        this.size = 0;
        this.createWriteStream();
        this.rotatePromise = undefined;
    }
    async write(data) {
        if (this.rotatePromise)
            await this.rotatePromise;
        this.size += data.length;
        if (this.size > this.sizeLimit) {
            await (this.rotatePromise = this.rotate());
        }
        if (!this.writeStream.write(data, 'utf8')) {
            if (this.drainPromise === undefined) {
                this.drainPromise = new Promise((resolve, _reject) => {
                    this.writeStream.once('drain', () => {
                        this.drainPromise = undefined;
                        resolve();
                    });
                });
            }
            await this.drainPromise;
        }
    }
    end() {
        return new Promise((resolve) => {
            this.writeStream.end(resolve);
        });
    }
}
const allowlistedEvents = new Set([
    'next-build',
    'run-turbopack',
    'run-webpack',
    'run-typescript',
    'run-eslint',
    'static-check',
    'collect-build-traces',
    'static-generation',
    'output-export-full-static-export',
    'adapter-handle-build-complete',
    'output-standalone',
    'telemetry-flush',
]);
function reportToJsonBuild(event) {
    if (!allowlistedEvents.has(event.name)) {
        return;
    }
    const distDir = shared_1.traceGlobals.get('distDir');
    const phase = shared_1.traceGlobals.get('phase');
    if (!distDir || !phase) {
        return;
    }
    // Only report in production builds
    if (phase !== constants_1.PHASE_PRODUCTION_BUILD) {
        return;
    }
    if (!batch) {
        batch = (0, to_json_1.batcher)(async (events) => {
            if (!writeStream) {
                await fs_1.default.promises.mkdir(distDir, { recursive: true });
                const file = path_1.default.join(distDir, 'trace-build');
                writeStream = new RotatingWriteStream(file, 
                // Development is limited to 50MB, production is unlimited
                phase === constants_1.PHASE_DEVELOPMENT_SERVER ? 52428800 : Infinity);
            }
            const eventsJson = JSON.stringify(events);
            try {
                await writeStream.write(eventsJson + '\n');
            }
            catch (err) {
                console.log(err);
            }
        });
    }
    batch.report({
        ...event,
        traceId: shared_1.traceId,
    });
}
exports.default = {
    flushAll: (opts) => batch
        ? batch.flushAll().then(() => {
            const phase = shared_1.traceGlobals.get('phase');
            // Only end writeStream when manually flushing in production
            if (opts?.end || phase !== constants_1.PHASE_DEVELOPMENT_SERVER) {
                return writeStream.end();
            }
        })
        : undefined,
    report: reportToJsonBuild,
};
