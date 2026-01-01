"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextFormatter = exports.JsonFormatter = void 0;
exports.parseLogFormat = parseLogFormat;
exports.createLogFormatter = createLogFormatter;
const log_level_1 = require("./log-level");
/**
 * Parses a string into a valid {@link LogFormat}.
 *
 * @param format The string to parse
 * @returns The parsed LogFormat
 * @throws {Error} if the format is not supported
 */
function parseLogFormat(format) {
    if (format === 'json' || format === 'text') {
        return format;
    }
    throw new Error(`Invalid log format: ${format}`);
}
/**
 * Creates a formatter for the specified log format.
 */
function createLogFormatter(format) {
    switch (format) {
        case 'json':
            return new JsonFormatter();
        case 'text':
            return new TextFormatter();
        default:
            throw new Error(`Invalid log format: ${format}`);
    }
}
/**
 * Formatter that outputs log events as JSON strings.
 */
class JsonFormatter {
    format(event) {
        return ['%s', JSON.stringify(event)];
    }
}
exports.JsonFormatter = JsonFormatter;
function mergeFragments(fragments) {
    const fmt = fragments.map((fragment) => fragment.fmt).join(' ');
    const params = fragments.flatMap((fragment) => fragment.params);
    return { fmt, params };
}
const levelStyles = {
    debug: 'color: blue',
    query: 'color: magenta',
    info: 'color: green',
    warn: 'color: yellow',
    error: 'color: red',
};
/**
 * Formatter that outputs log events as human-readable text with color highlighting.
 */
class TextFormatter {
    format(event) {
        const { fmt, params } = mergeFragments([
            TextFormatter.formatLevel(event.level),
            TextFormatter.formatTimestamp(event.timestamp),
            TextFormatter.formatMessage(event.message),
            ...TextFormatter.formatAttributes(event.attributes),
        ]);
        return [fmt, ...params];
    }
    static formatLevel(level) {
        return {
            fmt: '%c%s%c',
            params: [levelStyles[level], level.toUpperCase().padEnd(TextFormatter.maxLevelLength), 'color: initial'],
        };
    }
    static formatTimestamp(timestamp) {
        return {
            fmt: '%c%s%c',
            params: ['color: gray', timestamp.toString(), 'color: initial'],
        };
    }
    static formatMessage(message) {
        return { fmt: '%s', params: [message] };
    }
    static formatAttributes(attributes) {
        return Object.entries(attributes).map(([key, value]) => ({
            fmt: '%c%s%c=%o',
            params: ['color: cyan', key, 'color: initial', value],
        }));
    }
}
exports.TextFormatter = TextFormatter;
TextFormatter.maxLevelLength = Math.max(...log_level_1.validLogLevels.map((level) => level.length));
