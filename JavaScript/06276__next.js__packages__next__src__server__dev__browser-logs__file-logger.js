"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileLogger = void 0;
exports.getFileLogger = getFileLogger;
exports.test__resetFileLogger = test__resetFileLogger;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
// Logging server and browser logs to a file
class FileLogger {
    constructor() {
        this.logFilePath = '';
        this.isInitialized = false;
        this.logQueue = [];
        this.flushTimer = null;
        this.mcpServerEnabled = false;
    }
    initialize(distDir, mcpServerEnabled) {
        this.logFilePath = path_1.default.join(distDir, 'logs', `next-development.log`);
        this.mcpServerEnabled = mcpServerEnabled;
        if (this.isInitialized) {
            return;
        }
        // Only initialize if mcpServer is enabled
        if (!this.mcpServerEnabled) {
            return;
        }
        try {
            // Clean up the log file on each initialization
            // ensure the directory exists
            fs_1.default.mkdirSync(path_1.default.dirname(this.logFilePath), { recursive: true });
            fs_1.default.writeFileSync(this.logFilePath, '');
            this.isInitialized = true;
        }
        catch (error) {
            console.error(error);
        }
    }
    formatTimestamp() {
        // Use performance.now() instead of Date.now() for avoid sync IO of cache components
        const now = performance.now();
        const hours = Math.floor(now / 3600000)
            .toString()
            .padStart(2, '0');
        const minutes = Math.floor((now % 3600000) / 60000)
            .toString()
            .padStart(2, '0');
        const seconds = Math.floor((now % 60000) / 1000)
            .toString()
            .padStart(2, '0');
        const milliseconds = Math.floor(now % 1000)
            .toString()
            .padStart(3, '0');
        return `${hours}:${minutes}:${seconds}.${milliseconds}`;
    }
    formatLogEntry(entry) {
        const { timestamp, source, level, message } = entry;
        const levelPadded = level.toUpperCase().padEnd(7, ' '); // Pad level to 7 characters for alignment
        const sourcePadded = source === 'Browser' ? source : 'Server ';
        return `[${timestamp}] ${sourcePadded} ${levelPadded} ${message}\n`;
    }
    scheduleFlush() {
        // Debounce the flush
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }
        // Delay the log flush to ensure more logs can be batched together asynchronously
        this.flushTimer = setTimeout(() => {
            this.flush();
        }, 100);
    }
    getLogQueue() {
        return this.logQueue;
    }
    flush() {
        if (this.logQueue.length === 0) {
            return;
        }
        // Only flush to disk if mcpServer is enabled
        if (!this.mcpServerEnabled) {
            this.logQueue = []; // Clear the queue without writing
            this.flushTimer = null;
            return;
        }
        try {
            // Ensure the directory exists before writing
            const logDir = path_1.default.dirname(this.logFilePath);
            if (!fs_1.default.existsSync(logDir)) {
                fs_1.default.mkdirSync(logDir, { recursive: true });
            }
            const logsToWrite = this.logQueue.join('');
            // Writing logs to files synchronously to ensure they're written before returning
            fs_1.default.appendFileSync(this.logFilePath, logsToWrite);
            this.logQueue = [];
        }
        catch (error) {
            console.error('Failed to flush logs to file:', error);
        }
        finally {
            this.flushTimer = null;
        }
    }
    enqueueLog(formattedEntry) {
        this.logQueue.push(formattedEntry);
        // Cancel existing timer and start a new one to ensure all logs are flushed together
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }
        this.scheduleFlush();
    }
    log(source, level, message) {
        // Don't log anything if mcpServer is disabled
        if (!this.mcpServerEnabled) {
            return;
        }
        if (!this.isInitialized) {
            return;
        }
        const logEntry = {
            timestamp: this.formatTimestamp(),
            source,
            level,
            message,
        };
        const formattedEntry = this.formatLogEntry(logEntry);
        this.enqueueLog(formattedEntry);
    }
    logServer(level, message) {
        this.log('Server', level, message);
    }
    logBrowser(level, message) {
        this.log('Browser', level, message);
    }
    // Force flush all queued logs immediately
    forceFlush() {
        if (this.flushTimer) {
            clearTimeout(this.flushTimer);
            this.flushTimer = null;
        }
        this.flush();
    }
    // Cleanup method to flush logs on process exit
    destroy() {
        this.forceFlush();
    }
}
exports.FileLogger = FileLogger;
// Singleton instance
let fileLogger = null;
function getFileLogger() {
    if (!fileLogger || process.env.NODE_ENV === 'test') {
        fileLogger = new FileLogger();
    }
    return fileLogger;
}
// Only used for testing
function test__resetFileLogger() {
    if (fileLogger) {
        fileLogger.destroy();
    }
    fileLogger = null;
}
