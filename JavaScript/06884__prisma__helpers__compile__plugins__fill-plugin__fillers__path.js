"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.posix = exports.delimiter = exports.sep = void 0;
exports.resolve = resolve;
exports.join = join;
exports.parse = parse;
exports.basename = basename;
exports.dirname = dirname;
exports.normalize = normalize;
function resolve(...args) {
    return args.join('/');
}
function join(...args) {
    return args.join('/');
}
function parse(path) {
    const base = basename(path);
    const dir = dirname(path);
    const [name, ext] = base.split('.');
    return { root: '/', dir, base, ext, name };
}
function basename(path) {
    const parts = path.split('/');
    return parts[parts.length - 1];
}
function dirname(path) {
    const parts = path.split('/');
    return parts.slice(0, -1).join('/');
}
exports.sep = '/';
exports.delimiter = ':';
function normalize(path) {
    // Simple normalization - remove duplicate slashes and resolve . and ..
    const parts = path.split('/').filter((part) => part !== '' && part !== '.');
    const normalized = [];
    for (const part of parts) {
        if (part === '..') {
            normalized.pop();
        }
        else {
            normalized.push(part);
        }
    }
    const result = normalized.join('/');
    return path.startsWith('/') ? '/' + result : result;
}
exports.posix = {
    sep: exports.sep,
};
/**
 * A poor man's shim for the "path" module
 */
const path = {
    basename,
    delimiter: exports.delimiter,
    dirname,
    join,
    normalize,
    parse,
    posix: exports.posix,
    resolve,
    sep: exports.sep,
};
exports.default = path;
