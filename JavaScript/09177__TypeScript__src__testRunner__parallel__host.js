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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.start = start;
const child_process_1 = require("child_process");
const fs_1 = require("fs");
const mocha_1 = __importDefault(require("mocha"));
const ms_1 = __importDefault(require("ms"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const readline_1 = __importDefault(require("readline"));
const tty_1 = __importDefault(require("tty"));
const Harness_js_1 = require("../_namespaces/Harness.js");
const Harness_Parallel_js_1 = require("../_namespaces/Harness.Parallel.js");
const ts = __importStar(require("../_namespaces/ts.js"));
const Utils = __importStar(require("../_namespaces/Utils.js"));
function start(importTests) {
    const Base = mocha_1.default.reporters.Base;
    const color = Base.color;
    const cursor = Base.cursor;
    const isatty = tty_1.default.isatty(1) && tty_1.default.isatty(2);
    // NOTE: paths for module and types for FailedTestReporter _do not_ line up when bundled
    const FailedTestReporter = require(Utils.findUpFile("scripts/failed-tests.cjs"));
    const perfdataFileNameFragment = ".parallelperf";
    const perfData = readSavedPerfData(Harness_js_1.configOption);
    const newTasks = [];
    let tasks = [];
    let unknownValue;
    let totalCost = 0;
    class RemoteSuite extends mocha_1.default.Suite {
        constructor(title) {
            super(title);
            this.suiteMap = new Map();
            this.pending = false;
            this.delayed = false;
        }
        addSuite(suite) {
            super.addSuite(suite);
            this.suiteMap.set(suite.title, suite);
            return this;
        }
        addTest(test) {
            return super.addTest(test);
        }
    }
    class RemoteTest extends mocha_1.default.Test {
        constructor(info) {
            super(info.name[info.name.length - 1]);
            this.info = info;
            this.state = "error" in info ? "failed" : "passed"; // eslint-disable-line local/no-in-operator
            this.pending = false;
        }
    }
    class ProgressBars {
        constructor(options) {
            if (!options)
                options = {};
            const open = options.open || "[";
            const close = options.close || "]";
            const complete = options.complete || "▬";
            const incomplete = options.incomplete || Base.symbols.dot;
            const maxWidth = Base.window.width - open.length - close.length - 34;
            const width = minMax(options.width || maxWidth, 10, maxWidth);
            this._options = {
                open,
                complete,
                incomplete,
                close,
                width,
                noColors: options.noColors || false,
            };
            this._progressBars = [];
            this._lineCount = 0;
            this._enabled = false;
        }
        enable() {
            if (!this._enabled) {
                process.stdout.write(os_1.default.EOL);
                this._enabled = true;
            }
        }
        disable() {
            if (this._enabled) {
                process.stdout.write(os_1.default.EOL);
                this._enabled = false;
            }
        }
        update(index, percentComplete, color, title, titleColor) {
            percentComplete = minMax(percentComplete, 0, 1);
            const progressBar = this._progressBars[index] || (this._progressBars[index] = {});
            const width = this._options.width;
            const n = Math.floor(width * percentComplete);
            const i = width - n;
            if (n === progressBar.lastN && title === progressBar.title && color === progressBar.progressColor) {
                return;
            }
            progressBar.lastN = n;
            progressBar.title = title;
            progressBar.progressColor = color;
            let progress = "  ";
            progress += this._color("progress", this._options.open);
            progress += this._color(color, fill(this._options.complete, n));
            progress += this._color("progress", fill(this._options.incomplete, i));
            progress += this._color("progress", this._options.close);
            if (title) {
                progress += this._color(titleColor || "progress", " " + title);
            }
            if (progressBar.text !== progress) {
                progressBar.text = progress;
                this._render(index);
            }
        }
        _render(index) {
            if (!this._enabled || !isatty) {
                return;
            }
            cursor.hide();
            readline_1.default.moveCursor(process.stdout, -process.stdout.columns, -this._lineCount);
            let lineCount = 0;
            const numProgressBars = this._progressBars.length;
            for (let i = 0; i < numProgressBars; i++) {
                if (i === index) {
                    readline_1.default.clearLine(process.stdout, 1);
                    process.stdout.write(this._progressBars[i].text + os_1.default.EOL);
                }
                else {
                    readline_1.default.moveCursor(process.stdout, -process.stdout.columns, +1);
                }
                lineCount++;
            }
            this._lineCount = lineCount;
            cursor.show();
        }
        _color(type, text) {
            return type && !this._options.noColors ? color(type, text) : text;
        }
    }
    function perfdataFileName(target) {
        return `${perfdataFileNameFragment}${target ? `.${target}` : ""}.json`;
    }
    function readSavedPerfData(target) {
        const perfDataContents = Harness_js_1.IO.readFile(perfdataFileName(target));
        if (perfDataContents) {
            return JSON.parse(perfDataContents);
        }
        return undefined;
    }
    function hashName(runner, test) {
        return `tsrunner-${runner}://${test}`;
    }
    function startDelayed(perfData, totalCost) {
        console.log(`Discovered ${tasks.length} unittest suites` + (newTasks.length ? ` and ${newTasks.length} new suites.` : "."));
        console.log("Discovering runner-based tests...");
        const discoverStart = +(new Date());
        for (const runner of Harness_js_1.runners) {
            for (const file of runner.getTestFiles()) {
                let size;
                if (!perfData) {
                    try {
                        size = (0, fs_1.statSync)(path_1.default.join(runner.workingDirectory, file)).size;
                    }
                    catch {
                        // May be a directory
                        try {
                            size = Harness_js_1.IO.listFiles(path_1.default.join(runner.workingDirectory, file), /.*/g, { recursive: true }).reduce((acc, elem) => acc + (0, fs_1.statSync)(elem).size, 0);
                        }
                        catch {
                            // Unknown test kind, just return 0 and let the historical analysis take over after one run
                            size = 0;
                        }
                    }
                }
                else {
                    const hashedName = hashName(runner.kind(), file);
                    size = perfData[hashedName];
                    if (size === undefined) {
                        size = 0;
                        unknownValue = hashedName;
                        newTasks.push({ runner: runner.kind(), file, size });
                        continue;
                    }
                }
                tasks.push({ runner: runner.kind(), file, size });
                totalCost += size;
            }
        }
        tasks.sort((a, b) => a.size - b.size);
        tasks = tasks.concat(newTasks);
        const batchCount = Harness_js_1.workerCount;
        const packfraction = 0.9;
        const chunkSize = 1000; // ~1KB or 1s for sending batches near the end of a test
        const batchSize = (totalCost / Harness_js_1.workerCount) * packfraction; // Keep spare tests for unittest thread in reserve
        console.log(`Discovered ${tasks.length} test files in ${+(new Date()) - discoverStart}ms.`);
        console.log(`Starting to run tests using ${Harness_js_1.workerCount} threads...`);
        const totalFiles = tasks.length;
        let passingFiles = 0;
        let failingFiles = 0;
        let errorResults = [];
        let passingResults = [];
        let totalPassing = 0;
        const startDate = new Date();
        const progressBars = new ProgressBars({ noColors: Harness_js_1.noColors });
        const progressUpdateInterval = 1 / progressBars._options.width;
        let nextProgress = progressUpdateInterval;
        const newPerfData = {};
        const workers = [];
        let closedWorkers = 0;
        for (let i = 0; i < Harness_js_1.workerCount; i++) {
            // TODO: Just send the config over the IPC channel or in the command line arguments
            const config = { light: Harness_js_1.lightMode, listenForWork: true, runUnitTests: Harness_js_1.runUnitTests, stackTraceLimit: Harness_js_1.stackTraceLimit, timeout: Harness_js_1.globalTimeout };
            const configPath = ts.combinePaths(Harness_js_1.taskConfigsFolder, `task-config${i}.json`);
            Harness_js_1.IO.writeFile(configPath, JSON.stringify(config));
            const worker = {
                process: (0, child_process_1.fork)(process.argv[1], [`--config="${configPath}"`], { stdio: ["pipe", "pipe", "pipe", "ipc"] }),
                accumulatedOutput: "",
                currentTasks: undefined,
                timer: undefined,
            };
            const appendOutput = (d) => {
                worker.accumulatedOutput += d.toString();
                console.log(`[Worker ${i}]`, d.toString());
            };
            worker.process.stderr.on("data", appendOutput);
            worker.process.stdout.on("data", appendOutput);
            const killChild = (timeout) => {
                worker.process.kill();
                console.error(`Worker exceeded ${timeout.duration}ms timeout ${worker.currentTasks && worker.currentTasks.length ? `while running test '${worker.currentTasks[0].file}'.` : `during test setup.`}`);
                return process.exit(2);
            };
            worker.process.on("error", err => {
                console.error("Unexpected error in child process:");
                console.error(err);
                return process.exit(2);
            });
            worker.process.on("exit", (code, _signal) => {
                if (code !== 0) {
                    console.error(`Test worker process exited with nonzero exit code! Output:
    ${worker.accumulatedOutput}`);
                    return process.exit(2);
                }
            });
            worker.process.on("message", (data) => {
                switch (data.type) {
                    case "error": {
                        console.error(`Test worker encountered unexpected error${data.payload.name ? ` during the execution of test ${data.payload.name}` : ""} and was forced to close:
            Message: ${data.payload.error}
            Stack: ${data.payload.stack}`);
                        return process.exit(2);
                    }
                    case "timeout": {
                        if (worker.timer) {
                            clearTimeout(worker.timer);
                        }
                        if (data.payload.duration === "reset") {
                            worker.timer = undefined;
                        }
                        else {
                            worker.timer = setTimeout(killChild, data.payload.duration, data.payload);
                        }
                        break;
                    }
                    case "progress":
                    case "result": {
                        if (worker.currentTasks) {
                            worker.currentTasks.shift();
                        }
                        totalPassing += data.payload.passing;
                        if (data.payload.errors.length) {
                            errorResults = errorResults.concat(data.payload.errors);
                            passingResults = passingResults.concat(data.payload.passes);
                            failingFiles++;
                        }
                        else {
                            passingResults = passingResults.concat(data.payload.passes);
                            passingFiles++;
                        }
                        newPerfData[hashName(data.payload.task.runner, data.payload.task.file)] = data.payload.duration;
                        const progress = (failingFiles + passingFiles) / totalFiles;
                        if (progress >= nextProgress) {
                            while (nextProgress < progress) {
                                nextProgress += progressUpdateInterval;
                            }
                            updateProgress(progress, errorResults.length ? `${errorResults.length} failing` : `${totalPassing} passing`, errorResults.length ? "fail" : undefined);
                        }
                        if (data.type === "result") {
                            if (tasks.length === 0) {
                                // No more tasks to distribute
                                worker.process.send({ type: "close" });
                                closedWorkers++;
                                if (closedWorkers === Harness_js_1.workerCount) {
                                    outputFinalResult();
                                }
                                return;
                            }
                            // Send tasks in blocks if the tasks are small
                            const taskList = [tasks.pop()];
                            while (tasks.length && taskList.reduce((p, c) => p + c.size, 0) < chunkSize) {
                                taskList.push(tasks.pop());
                            }
                            worker.currentTasks = taskList;
                            if (taskList.length === 1) {
                                worker.process.send({ type: "test", payload: taskList[0] }); // TODO: GH#18217
                            }
                            else {
                                worker.process.send({ type: "batch", payload: taskList }); // TODO: GH#18217
                            }
                        }
                    }
                }
            });
            workers.push(worker);
        }
        // It's only really worth doing an initial batching if there are a ton of files to go through (and they have estimates)
        if (totalFiles > 1000 && batchSize > 0) {
            console.log("Batching initial test lists...");
            const batches = new Array(batchCount);
            const doneBatching = new Array(batchCount);
            let scheduledTotal = 0;
            batcher: while (true) {
                for (let i = 0; i < batchCount; i++) {
                    if (tasks.length <= Harness_js_1.workerCount) { // Keep a small reserve even in the suboptimally packed case
                        console.log(`Suboptimal packing detected: no tests remain to be stolen. Reduce packing fraction from ${packfraction} to fix.`);
                        break batcher;
                    }
                    if (doneBatching[i]) {
                        continue;
                    }
                    if (!batches[i]) {
                        batches[i] = [];
                    }
                    const total = batches[i].reduce((p, c) => p + c.size, 0);
                    if (total >= batchSize) {
                        doneBatching[i] = true;
                        continue;
                    }
                    const task = tasks.pop();
                    batches[i].push(task);
                    scheduledTotal += task.size;
                }
                for (let j = 0; j < batchCount; j++) {
                    if (!doneBatching[j]) {
                        continue batcher;
                    }
                }
                break;
            }
            const prefix = `Batched into ${batchCount} groups`;
            if (unknownValue) {
                console.log(`${prefix}. Unprofiled tests including ${unknownValue} will be run first.`);
            }
            else {
                console.log(`${prefix} with approximate total ${perfData ? "time" : "file sizes"} of ${perfData ? (0, ms_1.default)(batchSize) : `${Math.floor(batchSize)} bytes`} in each group. (${(scheduledTotal / totalCost * 100).toFixed(1)}% of total tests batched)`);
            }
            for (const worker of workers) {
                const payload = batches.pop();
                if (payload) {
                    worker.currentTasks = payload;
                    worker.process.send({ type: "batch", payload });
                }
                else { // Out of batches, send off just one test
                    const payload = tasks.pop();
                    ts.Debug.assert(!!payload); // The reserve kept above should ensure there is always an initial task available, even in suboptimal scenarios
                    worker.currentTasks = [payload];
                    worker.process.send({ type: "test", payload });
                }
            }
        }
        else {
            for (let i = 0; i < Harness_js_1.workerCount; i++) {
                const task = tasks.pop();
                workers[i].currentTasks = [task];
                workers[i].process.send({ type: "test", payload: task });
            }
        }
        progressBars.enable();
        updateProgress(0);
        let duration;
        let endDate;
        function completeBar() {
            const isPartitionFail = failingFiles !== 0;
            const summaryColor = isPartitionFail ? "fail" : "green";
            const summarySymbol = isPartitionFail ? Base.symbols.err : Base.symbols.ok;
            const summaryTests = (isPartitionFail ? totalPassing + "/" + (errorResults.length + totalPassing) : totalPassing) + " passing";
            const summaryDuration = "(" + (0, ms_1.default)(duration) + ")";
            const savedUseColors = Base.useColors;
            Base.useColors = !Harness_js_1.noColors;
            const summary = color(summaryColor, summarySymbol + " " + summaryTests) + " " + color("light", summaryDuration);
            Base.useColors = savedUseColors;
            updateProgress(1, summary);
        }
        function updateProgress(percentComplete, title, titleColor) {
            let progressColor = "pending";
            if (failingFiles) {
                progressColor = "fail";
            }
            progressBars.update(0, percentComplete, progressColor, title, titleColor);
        }
        function outputFinalResult() {
            function patchStats(stats) {
                Object.defineProperties(stats, {
                    start: {
                        configurable: true,
                        enumerable: true,
                        get() {
                            return startDate;
                        },
                        set(_) { },
                    },
                    end: {
                        configurable: true,
                        enumerable: true,
                        get() {
                            return endDate;
                        },
                        set(_) { },
                    },
                    duration: {
                        configurable: true,
                        enumerable: true,
                        get() {
                            return duration;
                        },
                        set(_) { },
                    },
                });
            }
            function rebuildSuite(failures, passes) {
                const root = new RemoteSuite("");
                for (const result of [...failures, ...passes]) {
                    getSuite(root, result.name.slice(0, -1)).addTest(new RemoteTest(result));
                }
                return root;
                function getSuite(parent, titlePath) {
                    const title = titlePath[0];
                    let suite = parent.suiteMap.get(title);
                    if (!suite)
                        parent.addSuite(suite = new RemoteSuite(title));
                    return titlePath.length === 1 ? suite : getSuite(suite, titlePath.slice(1));
                }
            }
            function rebuildError(result) {
                const error = new Error(result.error);
                error.stack = result.stack;
                return error;
            }
            function replaySuite(runner, suite) {
                runner.emit("suite", suite);
                for (const test of suite.tests) {
                    replayTest(runner, test);
                }
                for (const child of suite.suites) {
                    replaySuite(runner, child);
                }
                runner.emit("suite end", suite);
            }
            function replayTest(runner, test) {
                runner.emit("test", test);
                if (test.isFailed()) {
                    runner.emit("fail", test, "error" in test.info ? rebuildError(test.info) : new Error("Unknown error")); // eslint-disable-line local/no-in-operator
                }
                else {
                    runner.emit("pass", test);
                }
                runner.emit("test end", test);
            }
            endDate = new Date();
            duration = +endDate - +startDate;
            completeBar();
            progressBars.disable();
            const replayRunner = new mocha_1.default.Runner(new mocha_1.default.Suite(""), { delay: false });
            replayRunner.started = true;
            const createStatsCollector = require("mocha/lib/stats-collector");
            createStatsCollector(replayRunner); // manually init stats collector like mocha.run would
            const consoleReporter = new Base(replayRunner);
            patchStats(consoleReporter.stats);
            let xunitReporter;
            let failedTestReporter;
            if (process.env.CI === "true") {
                xunitReporter = new mocha_1.default.reporters.XUnit(replayRunner, {
                    reporterOptions: {
                        suiteName: "Tests",
                        output: "./TEST-results.xml",
                    },
                });
                patchStats(xunitReporter.stats);
                xunitReporter.write(`<?xml version="1.0" encoding="UTF-8"?>\n`);
            }
            else {
                failedTestReporter = new FailedTestReporter(replayRunner, {
                    reporterOptions: {
                        file: path_1.default.resolve(".failed-tests"),
                        keepFailed: Harness_js_1.keepFailed,
                    },
                });
            }
            const savedUseColors = Base.useColors;
            if (Harness_js_1.noColors)
                Base.useColors = false;
            replayRunner.started = true;
            replayRunner.emit("start");
            replaySuite(replayRunner, rebuildSuite(errorResults, passingResults));
            replayRunner.emit("end");
            consoleReporter.epilogue();
            if (Harness_js_1.noColors)
                Base.useColors = savedUseColors;
            // eslint-disable-next-line no-restricted-syntax
            Harness_js_1.IO.writeFile(perfdataFileName(Harness_js_1.configOption), JSON.stringify(newPerfData, null, 4));
            if (xunitReporter) {
                xunitReporter.done(errorResults.length, failures => process.exit(failures));
            }
            else if (failedTestReporter) {
                failedTestReporter.done(errorResults.length, failures => process.exit(failures));
            }
            else {
                process.exit(errorResults.length);
            }
        }
    }
    function fill(ch, size) {
        let s = "";
        while (s.length < size) {
            s += ch;
        }
        return s.length > size ? s.substr(0, size) : s;
    }
    function minMax(value, min, max) {
        if (value < min)
            return min;
        if (value > max)
            return max;
        return value;
    }
    function shimDiscoveryInterface(context) {
        (0, Harness_Parallel_js_1.shimNoopTestInterface)(context);
        const perfData = readSavedPerfData(Harness_js_1.configOption);
        context.describe = addSuite;
        context.it = addSuite;
        function addSuite(title) {
            // Note, sub-suites are not indexed (we assume such granularity is not required)
            let size = 0;
            if (perfData) {
                size = perfData[hashName("unittest", title)];
                if (size === undefined) {
                    newTasks.push({ runner: "unittest", file: title, size: 0 });
                    unknownValue = title;
                    return;
                }
            }
            tasks.push({ runner: "unittest", file: title, size });
            totalCost += size;
        }
    }
    if (Harness_js_1.runUnitTests) {
        shimDiscoveryInterface(global);
    }
    else {
        (0, Harness_Parallel_js_1.shimNoopTestInterface)(global);
    }
    importTests().then(() => startDelayed(perfData, totalCost));
}
