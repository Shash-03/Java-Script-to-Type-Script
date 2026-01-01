"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Adapted from Node.js. Copyright Joyent, Inc. and other Node contributors.
Object.defineProperty(exports, "__esModule", { value: true });
exports.cpSyncFn = cpSyncFn;
const node_path_1 = require("node:path");
const _fs_chmod_ts_1 = require("ext:deno_node/_fs/_fs_chmod.ts");
const _fs_copy_ts_1 = require("ext:deno_node/_fs/_fs_copy.ts");
const _fs_exists_ts_1 = require("ext:deno_node/_fs/_fs_exists.ts");
const _fs_mkdir_ts_1 = require("ext:deno_node/_fs/_fs_mkdir.ts");
const _fs_opendir_ts_1 = require("ext:deno_node/_fs/_fs_opendir.ts");
const _fs_readlink_ts_1 = require("ext:deno_node/_fs/_fs_readlink.ts");
const _fs_symlink_ts_1 = require("ext:deno_node/_fs/_fs_symlink.ts");
const _fs_unlink_ts_1 = require("ext:deno_node/_fs/_fs_unlink.ts");
const _fs_utimes_ts_1 = require("ext:deno_node/_fs/_fs_utimes.ts");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const mod_js_1 = require("ext:core/mod.js");
const constants_ts_1 = require("ext:deno_node/internal_binding/constants.ts");
const cp_ts_1 = require("ext:deno_node/_fs/cp/cp.ts");
const { isPromise, } = mod_js_1.core;
const { ObjectPrototypeIsPrototypeOf, } = mod_js_1.primordials;
const { errno: { EEXIST, EISDIR, EINVAL, ENOTDIR, }, } = constants_ts_1.os;
// Deno.statSync and Deno.lstatSync are preferred over node:fs versions because
// they are more performant, as the node:fs versions use the Deno implementation
// under the hood, and adds overhead by converting the result to a node fs.Stats object.
function safeStatSyncFn(statFn, path) {
    try {
        return statFn(path);
    }
    catch (error) {
        if (ObjectPrototypeIsPrototypeOf(Deno.errors.NotFound.prototype, error)) {
            return;
        }
        throw error;
    }
}
function cpSyncFn(src, dest, opts) {
    if (opts.filter) {
        // `filter` is a option property from `cpSync`
        // deno-lint-ignore prefer-primordials
        const shouldCopy = opts.filter(src, dest);
        if (isPromise(shouldCopy)) {
            throw new errors_ts_1.ERR_INVALID_RETURN_VALUE("boolean", "filter", shouldCopy);
        }
        if (!shouldCopy)
            return;
    }
    const { srcStat, destStat, skipped } = checkPathsSync(src, dest, opts);
    if (skipped)
        return;
    checkParentPathsSync(src, srcStat, dest);
    return checkParentDir(destStat, src, dest, opts);
}
function checkPathsSync(src, dest, opts) {
    if (opts.filter) {
        // `filter` is a option property from `cpSync`
        // deno-lint-ignore prefer-primordials
        const shouldCopy = opts.filter(src, dest);
        if (isPromise(shouldCopy)) {
            throw new errors_ts_1.ERR_INVALID_RETURN_VALUE("boolean", "filter", shouldCopy);
        }
        if (!shouldCopy)
            return { __proto__: null, skipped: true };
    }
    const { srcStat, destStat } = getStatsSync(src, dest, opts);
    if (destStat) {
        if ((0, cp_ts_1.areIdentical)(srcStat, destStat)) {
            throw new errors_ts_1.ERR_FS_CP_EINVAL({
                message: "src and dest cannot be the same",
                path: dest,
                syscall: "cp",
                errno: EINVAL,
                code: "EINVAL",
            });
        }
        if (srcStat.isDirectory && !destStat.isDirectory) {
            throw new errors_ts_1.ERR_FS_CP_DIR_TO_NON_DIR({
                message: `cannot overwrite non-directory ${dest} ` +
                    `with directory ${src}`,
                path: dest,
                syscall: "cp",
                errno: EISDIR,
                code: "EISDIR",
            });
        }
        if (!srcStat.isDirectory && destStat.isDirectory) {
            throw new errors_ts_1.ERR_FS_CP_NON_DIR_TO_DIR({
                message: `cannot overwrite directory ${dest} ` +
                    `with non-directory ${src}`,
                path: dest,
                syscall: "cp",
                errno: ENOTDIR,
                code: "ENOTDIR",
            });
        }
    }
    if (srcStat.isDirectory && (0, cp_ts_1.isSrcSubdir)(src, dest)) {
        throw new errors_ts_1.ERR_FS_CP_EINVAL({
            message: `cannot copy ${src} to a subdirectory of self ${dest}`,
            path: dest,
            syscall: "cp",
            errno: EINVAL,
            code: "EINVAL",
        });
    }
    return { __proto__: null, srcStat, destStat, skipped: false };
}
function getStatsSync(src, dest, opts) {
    const statFunc = opts.dereference ? Deno.statSync : Deno.lstatSync;
    const srcStat = statFunc(src);
    const destStat = safeStatSyncFn(statFunc, dest);
    return { srcStat, destStat };
}
function checkParentPathsSync(src, srcStat, dest) {
    const srcParent = (0, node_path_1.resolve)((0, node_path_1.dirname)(src));
    const destParent = (0, node_path_1.resolve)((0, node_path_1.dirname)(dest));
    if (destParent === srcParent || destParent === (0, node_path_1.parse)(destParent).root)
        return;
    const destStat = safeStatSyncFn(Deno.statSync, destParent);
    if (destStat === undefined) {
        return;
    }
    if ((0, cp_ts_1.areIdentical)(srcStat, destStat)) {
        throw new errors_ts_1.ERR_FS_CP_EINVAL({
            message: `cannot copy ${src} to a subdirectory of self ${dest}`,
            path: dest,
            syscall: "cp",
            errno: EINVAL,
            code: "EINVAL",
        });
    }
    return checkParentPathsSync(src, srcStat, destParent);
}
function checkParentDir(destStat, src, dest, opts) {
    const destParent = (0, node_path_1.dirname)(dest);
    if (!(0, _fs_exists_ts_1.existsSync)(destParent))
        (0, _fs_mkdir_ts_1.mkdirSync)(destParent, { recursive: true });
    return getStats(destStat, src, dest, opts);
}
function getStats(destStat, src, dest, opts) {
    const statSyncFn = opts.dereference ? Deno.statSync : Deno.lstatSync;
    const srcStat = statSyncFn(src);
    if (srcStat.isDirectory && opts.recursive) {
        return onDir(srcStat, destStat, src, dest, opts);
    }
    else if (srcStat.isDirectory) {
        throw new errors_ts_1.ERR_FS_EISDIR({
            message: `${src} is a directory (not copied)`,
            path: src,
            syscall: "cp",
            errno: EISDIR,
            code: "EISDIR",
        });
    }
    else if (srcStat.isFile ||
        srcStat.isCharDevice ||
        srcStat.isBlockDevice) {
        return onFile(srcStat, destStat, src, dest, opts);
    }
    else if (srcStat.isSymlink) {
        return onLink(destStat, src, dest, opts);
    }
    else if (srcStat.isSocket) {
        throw new errors_ts_1.ERR_FS_CP_SOCKET({
            message: `cannot copy a socket file: ${dest}`,
            path: dest,
            syscall: "cp",
            errno: EINVAL,
            code: "EINVAL",
        });
    }
    else if (srcStat.isFifo) {
        throw new errors_ts_1.ERR_FS_CP_FIFO_PIPE({
            message: `cannot copy a FIFO pipe: ${dest}`,
            path: dest,
            syscall: "cp",
            errno: EINVAL,
            code: "EINVAL",
        });
    }
    throw new errors_ts_1.ERR_FS_CP_UNKNOWN({
        message: `cannot copy an unknown file type: ${dest}`,
        path: dest,
        syscall: "cp",
        errno: EINVAL,
        code: "EINVAL",
    });
}
function onFile(srcStat, destStat, src, dest, opts) {
    if (!destStat)
        return copyFile(srcStat, src, dest, opts);
    return mayCopyFile(srcStat, src, dest, opts);
}
function mayCopyFile(srcStat, src, dest, opts) {
    if (opts.force) {
        (0, _fs_unlink_ts_1.unlinkSync)(dest);
        return copyFile(srcStat, src, dest, opts);
    }
    else if (opts.errorOnExist) {
        throw new errors_ts_1.ERR_FS_CP_EEXIST({
            message: `${dest} already exists`,
            path: dest,
            syscall: "cp",
            errno: EEXIST,
            code: "EEXIST",
        });
    }
}
function copyFile(srcStat, src, dest, opts) {
    (0, _fs_copy_ts_1.copyFileSync)(src, dest, opts.mode);
    if (opts.preserveTimestamps)
        handleTimestamps(srcStat.mode, src, dest);
    return setDestMode(dest, srcStat.mode);
}
function handleTimestamps(srcMode, src, dest) {
    // Make sure the file is writable before setting the timestamp
    // otherwise open fails with EPERM when invoked with 'r+'
    // (through utimes call)
    if (fileIsNotWritable(srcMode))
        makeFileWritable(dest, srcMode);
    return setDestTimestamps(src, dest);
}
function fileIsNotWritable(srcMode) {
    return (srcMode & 0o200) === 0;
}
function makeFileWritable(dest, srcMode) {
    return setDestMode(dest, srcMode | 0o200);
}
function setDestMode(dest, srcMode) {
    return (0, _fs_chmod_ts_1.chmodSync)(dest, srcMode);
}
function setDestTimestamps(src, dest) {
    // The initial srcStat.atime cannot be trusted
    // because it is modified by the read(2) system call
    // (See https://nodejs.org/api/fs.html#fs_stat_time_values)
    const updatedSrcStat = Deno.statSync(src);
    if (!updatedSrcStat.atime || !updatedSrcStat.mtime)
        return;
    return (0, _fs_utimes_ts_1.utimesSync)(dest, updatedSrcStat.atime, updatedSrcStat.mtime);
}
function onDir(srcStat, destStat, src, dest, opts) {
    if (!destStat)
        return mkDirAndCopy(srcStat.mode, src, dest, opts);
    return copyDir(src, dest, opts);
}
function mkDirAndCopy(srcMode, src, dest, opts) {
    (0, _fs_mkdir_ts_1.mkdirSync)(dest);
    copyDir(src, dest, opts);
    return setDestMode(dest, srcMode);
}
function copyDir(src, dest, opts) {
    const dir = (0, _fs_opendir_ts_1.opendirSync)(src);
    try {
        let dirent;
        while ((dirent = dir.readSync()) !== null) {
            const { name } = dirent;
            const srcItem = (0, node_path_1.join)(src, name);
            const destItem = (0, node_path_1.join)(dest, name);
            const { destStat, skipped } = checkPathsSync(srcItem, destItem, opts);
            if (!skipped)
                getStats(destStat, srcItem, destItem, opts);
        }
    }
    finally {
        dir.closeSync();
    }
}
function onLink(destStat, src, dest, opts) {
    let resolvedSrc = (0, _fs_readlink_ts_1.readlinkSync)(src);
    if (!opts.verbatimSymlinks && !(0, node_path_1.isAbsolute)(resolvedSrc)) {
        resolvedSrc = (0, node_path_1.resolve)((0, node_path_1.dirname)(src), resolvedSrc);
    }
    if (!destStat) {
        return (0, _fs_symlink_ts_1.symlinkSync)(resolvedSrc, dest);
    }
    let resolvedDest;
    try {
        resolvedDest = (0, _fs_readlink_ts_1.readlinkSync)(dest);
    }
    catch (err) {
        // Dest exists and is a regular file or directory,
        // Windows may throw UNKNOWN error. If dest already exists,
        // fs throws error anyway, so no need to guard against it here.
        //@ts-expect-error `err.code` always exists
        if (err.code === "EINVAL" || err.code === "UNKNOWN") {
            return (0, _fs_symlink_ts_1.symlinkSync)(resolvedSrc, dest);
        }
        throw err;
    }
    if (!(0, node_path_1.isAbsolute)(resolvedDest)) {
        resolvedDest = (0, node_path_1.resolve)((0, node_path_1.dirname)(dest), resolvedDest);
    }
    if (Deno.statSync(src).isDirectory && (0, cp_ts_1.isSrcSubdir)(resolvedSrc, resolvedDest)) {
        throw new errors_ts_1.ERR_FS_CP_EINVAL({
            message: `cannot copy ${resolvedSrc} to a subdirectory of self ` +
                `${resolvedDest}`,
            path: dest,
            syscall: "cp",
            errno: EINVAL,
            code: "EINVAL",
        });
    }
    // Prevent copy if src is a subdir of dest since unlinking
    // dest in this case would result in removing src contents
    // and therefore a broken symlink would be created.
    if (Deno.statSync(dest).isDirectory && (0, cp_ts_1.isSrcSubdir)(resolvedDest, resolvedSrc)) {
        throw new errors_ts_1.ERR_FS_CP_SYMLINK_TO_SUBDIRECTORY({
            message: `cannot overwrite ${resolvedDest} with ${resolvedSrc}`,
            path: dest,
            syscall: "cp",
            errno: EINVAL,
            code: "EINVAL",
        });
    }
    return copyLink(resolvedSrc, dest);
}
function copyLink(resolvedSrc, dest) {
    (0, _fs_unlink_ts_1.unlinkSync)(dest);
    return (0, _fs_symlink_ts_1.symlinkSync)(resolvedSrc, dest);
}
