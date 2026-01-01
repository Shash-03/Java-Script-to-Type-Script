"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tryToParsePath = tryToParsePath;
const path_to_regexp_1 = require("next/dist/compiled/path-to-regexp");
const is_error_1 = __importDefault(require("./is-error"));
const route_pattern_normalizer_1 = require("./route-pattern-normalizer");
/**
 * If there is an error show our error link but still show original error or
 * a formatted one if we can
 */
function reportError({ route, parsedPath }, err) {
    let errMatches;
    if ((0, is_error_1.default)(err) && (errMatches = err.message.match(/at (\d{0,})/))) {
        const position = parseInt(errMatches[1], 10);
        console.error(`\nError parsing \`${route}\` ` +
            `https://nextjs.org/docs/messages/invalid-route-source\n` +
            `Reason: ${err.message}\n\n` +
            `  ${parsedPath}\n` +
            `  ${new Array(position).fill(' ').join('')}^\n`);
    }
    else {
        console.error(`\nError parsing ${route} https://nextjs.org/docs/messages/invalid-route-source`, err);
    }
}
/**
 * Safe wrapper around tokensToRegexp that handles path-to-regexp 6.3.0+ validation errors.
 */
function safeTokensToRegexp(tokens) {
    try {
        return (0, path_to_regexp_1.tokensToRegexp)(tokens);
    }
    catch (error) {
        if ((0, is_error_1.default)(error)) {
            // Try to normalize tokens with repeating modifiers but no prefix/suffix
            const normalizedTokens = (0, route_pattern_normalizer_1.normalizeTokensForRegexp)(tokens);
            return (0, path_to_regexp_1.tokensToRegexp)(normalizedTokens);
        }
        throw error;
    }
}
/**
 * Attempts to parse a given route with `path-to-regexp` and returns an object
 * with the result. Whenever an error happens on parse, it will print an error
 * attempting to find the error position and showing a link to the docs. When
 * `handleUrl` is set to `true` it will also attempt to parse the route
 * and use the resulting pathname to parse with `path-to-regexp`.
 */
function tryToParsePath(route, options) {
    const result = { route, parsedPath: route };
    try {
        if (options?.handleUrl) {
            const parsed = new URL(route, 'http://n');
            result.parsedPath = `${parsed.pathname}${parsed.hash || ''}`;
        }
        result.tokens = (0, path_to_regexp_1.parse)(result.parsedPath);
        // Use safe wrapper instead of proactive detection
        if (result.tokens) {
            result.regexStr = safeTokensToRegexp(result.tokens).source;
        }
    }
    catch (err) {
        reportError(result, err);
        result.error = err;
    }
    return result;
}
