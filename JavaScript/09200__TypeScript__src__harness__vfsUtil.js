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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Mount = exports.Symlink = exports.Unlink = exports.Rmdir = exports.Link = exports.SameFileWithModifiedTime = exports.SameFileContentFile = exports.File = exports.Directory = exports.IOErrorMessages = exports.Stats = exports.FileSystem = exports.timeIncrements = exports.srcFolder = exports.testLibFolder = exports.projectsFolder = exports.builtFolder = void 0;
exports.createResolver = createResolver;
exports.createFromFileSystem = createFromFileSystem;
exports.createIOError = createIOError;
exports.formatPatch = formatPatch;
exports.iteratePatch = iteratePatch;
const collections = __importStar(require("./_namespaces/collections.js"));
const documents = __importStar(require("./_namespaces/documents.js"));
const Harness = __importStar(require("./_namespaces/Harness.js"));
const ts = __importStar(require("./_namespaces/ts.js"));
const vpath = __importStar(require("./_namespaces/vpath.js"));
/**
 * Posix-style path to the TypeScript compiler build outputs (including tsc.js, lib.d.ts, etc.)
 */
exports.builtFolder = "/.ts";
/**
 * Posix-style path to additional mountable folders (./tests/projects in this repo)
 */
exports.projectsFolder = "/.projects";
/**
 * Posix-style path to additional test libraries
 */
exports.testLibFolder = "/.lib";
/**
 * Posix-style path to sources under test
 */
exports.srcFolder = "/.src";
// file type
const S_IFMT = 0o170000; // file type
const S_IFSOCK = 0o140000; // socket
const S_IFLNK = 0o120000; // symbolic link
const S_IFREG = 0o100000; // regular file
const S_IFBLK = 0o060000; // block device
const S_IFDIR = 0o040000; // directory
const S_IFCHR = 0o020000; // character device
const S_IFIFO = 0o010000; // FIFO
let devCount = 0; // A monotonically increasing count of device ids
let inoCount = 0; // A monotonically increasing count of inodes
exports.timeIncrements = 1000;
/**
 * Represents a virtual POSIX-like file system.
 */
class FileSystem {
    constructor(ignoreCase, options = {}) {
        // lazy-initialized state that should be mutable even if the FileSystem is frozen.
        this._lazy = {};
        const { time = exports.timeIncrements, files, meta } = options;
        this.ignoreCase = ignoreCase;
        this.stringComparer = this.ignoreCase ? vpath.compareCaseInsensitive : vpath.compareCaseSensitive;
        this._time = time;
        if (meta) {
            for (const key of Object.keys(meta)) {
                this.meta.set(key, meta[key]);
            }
        }
        if (files) {
            this._applyFiles(files, /*dirname*/ "");
        }
        let cwd = options.cwd;
        if ((!cwd || !vpath.isRoot(cwd)) && this._lazy.links) {
            for (const name of this._lazy.links.keys()) {
                cwd = cwd ? vpath.resolve(name, cwd) : name;
                break;
            }
        }
        if (cwd) {
            vpath.validate(cwd, vpath.ValidationFlags.Absolute);
            this.mkdirpSync(cwd);
        }
        this._cwd = cwd || "";
    }
    /**
     * Gets metadata for this `FileSystem`.
     */
    get meta() {
        if (!this._lazy.meta) {
            this._lazy.meta = new collections.Metadata(this._shadowRoot ? this._shadowRoot.meta : undefined);
        }
        return this._lazy.meta;
    }
    /**
     * Gets a value indicating whether the file system is read-only.
     */
    get isReadonly() {
        return Object.isFrozen(this);
    }
    /**
     * Makes the file system read-only.
     */
    makeReadonly() {
        Object.freeze(this);
        return this;
    }
    /**
     * Gets the file system shadowed by this file system.
     */
    get shadowRoot() {
        return this._shadowRoot;
    }
    /**
     * Snapshots the current file system, effectively shadowing itself. This is useful for
     * generating file system patches using `.diff()` from one snapshot to the next. Performs
     * no action if this file system is read-only.
     */
    snapshot() {
        if (this.isReadonly)
            return;
        const fs = new FileSystem(this.ignoreCase, { time: this._time });
        fs._lazy = this._lazy;
        fs._cwd = this._cwd;
        fs._time = this._time;
        fs._shadowRoot = this._shadowRoot;
        fs._dirStack = this._dirStack;
        fs.makeReadonly();
        this._lazy = {};
        this._shadowRoot = fs;
    }
    /**
     * Gets a shadow copy of this file system. Changes to the shadow copy do not affect the
     * original, allowing multiple copies of the same core file system without multiple copies
     * of the same data.
     */
    shadow(ignoreCase = this.ignoreCase) {
        if (!this.isReadonly)
            throw new Error("Cannot shadow a mutable file system.");
        if (ignoreCase && !this.ignoreCase)
            throw new Error("Cannot create a case-insensitive file system from a case-sensitive one.");
        const fs = new FileSystem(ignoreCase, { time: this._time });
        fs._shadowRoot = this;
        fs._cwd = this._cwd;
        return fs;
    }
    /**
     * Gets or sets the timestamp (in milliseconds) used for file status, returning the previous timestamp.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/time.html
     */
    time(value) {
        if (value !== undefined) {
            if (this.isReadonly)
                throw createIOError("EPERM");
            this._time = value;
        }
        else if (!this.isReadonly) {
            this._time += exports.timeIncrements;
        }
        return this._time;
    }
    /**
     * Gets the metadata object for a path.
     * @param path
     */
    filemeta(path) {
        const { node } = this._walk(this._resolve(path));
        if (!node)
            throw createIOError("ENOENT");
        return this._filemeta(node);
    }
    _filemeta(node) {
        if (!node.meta) {
            const parentMeta = node.shadowRoot && this._shadowRoot && this._shadowRoot._filemeta(node.shadowRoot);
            node.meta = new collections.Metadata(parentMeta);
        }
        return node.meta;
    }
    /**
     * Get the pathname of the current working directory.
     *
     * @link - http://pubs.opengroup.org/onlinepubs/9699919799/functions/getcwd.html
     */
    cwd() {
        if (!this._cwd)
            throw new Error("The current working directory has not been set.");
        const { node } = this._walk(this._cwd);
        if (!node)
            throw createIOError("ENOENT");
        if (!isDirectory(node))
            throw createIOError("ENOTDIR");
        return this._cwd;
    }
    /**
     * Changes the current working directory.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/chdir.html
     */
    chdir(path) {
        if (this.isReadonly)
            throw createIOError("EPERM");
        path = this._resolve(path);
        const { node } = this._walk(path);
        if (!node)
            throw createIOError("ENOENT");
        if (!isDirectory(node))
            throw createIOError("ENOTDIR");
        this._cwd = path;
    }
    /**
     * Pushes the current directory onto the directory stack and changes the current working directory to the supplied path.
     */
    pushd(path) {
        if (this.isReadonly)
            throw createIOError("EPERM");
        if (path)
            path = this._resolve(path);
        if (this._cwd) {
            if (!this._dirStack)
                this._dirStack = [];
            this._dirStack.push(this._cwd);
        }
        if (path && path !== this._cwd) {
            this.chdir(path);
        }
    }
    /**
     * Pops the previous directory from the location stack and changes the current directory to that directory.
     */
    popd() {
        if (this.isReadonly)
            throw createIOError("EPERM");
        const path = this._dirStack && this._dirStack.pop();
        if (path) {
            this.chdir(path);
        }
    }
    /**
     * Update the file system with a set of files.
     */
    apply(files) {
        this._applyFiles(files, this._cwd);
    }
    /**
     * Scan file system entries along a path. If `path` is a symbolic link, it is dereferenced.
     * @param path The path at which to start the scan.
     * @param axis The axis along which to traverse.
     * @param traversal The traversal scheme to use.
     */
    scanSync(path, axis, traversal) {
        path = this._resolve(path);
        const results = [];
        this._scan(path, this._stat(this._walk(path)), axis, traversal, /*noFollow*/ false, results);
        return results;
    }
    /**
     * Scan file system entries along a path.
     * @param path The path at which to start the scan.
     * @param axis The axis along which to traverse.
     * @param traversal The traversal scheme to use.
     */
    lscanSync(path, axis, traversal) {
        path = this._resolve(path);
        const results = [];
        this._scan(path, this._stat(this._walk(path, /*noFollow*/ true)), axis, traversal, /*noFollow*/ true, results);
        return results;
    }
    _scan(path, stats, axis, traversal, noFollow, results) {
        if (axis === "ancestors-or-self" || axis === "self" || axis === "descendants-or-self") {
            if (!traversal.accept || traversal.accept(path, stats)) {
                results.push(path);
            }
        }
        if (axis === "ancestors-or-self" || axis === "ancestors") {
            const dirname = vpath.dirname(path);
            if (dirname !== path) {
                try {
                    const stats = this._stat(this._walk(dirname, noFollow));
                    if (!traversal.traverse || traversal.traverse(dirname, stats)) {
                        this._scan(dirname, stats, "ancestors-or-self", traversal, noFollow, results);
                    }
                }
                catch { /*ignored*/ }
            }
        }
        if (axis === "descendants-or-self" || axis === "descendants") {
            if (stats.isDirectory() && (!traversal.traverse || traversal.traverse(path, stats))) {
                for (const file of this.readdirSync(path)) {
                    try {
                        const childpath = vpath.combine(path, file);
                        const stats = this._stat(this._walk(childpath, noFollow));
                        this._scan(childpath, stats, "descendants-or-self", traversal, noFollow, results);
                    }
                    catch { /*ignored*/ }
                }
            }
        }
    }
    /**
     * Mounts a physical or virtual file system at a location in this virtual file system.
     *
     * @param source The path in the physical (or other virtual) file system.
     * @param target The path in this virtual file system.
     * @param resolver An object used to resolve files in `source`.
     */
    mountSync(source, target, resolver) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        source = vpath.validate(source, vpath.ValidationFlags.Absolute);
        const { parent, links, node: existingNode, basename } = this._walk(this._resolve(target), /*noFollow*/ true);
        if (existingNode)
            throw createIOError("EEXIST");
        const time = this.time();
        const node = this._mknod(parent ? parent.dev : ++devCount, S_IFDIR, /*mode*/ 0o777, time);
        node.source = source;
        node.resolver = resolver;
        this._addLink(parent, links, basename, node, time);
    }
    /**
     * Recursively remove all files and directories underneath the provided path.
     */
    rimrafSync(path) {
        try {
            const stats = this.lstatSync(path);
            if (stats.isFile() || stats.isSymbolicLink()) {
                this.unlinkSync(path);
            }
            else if (stats.isDirectory()) {
                for (const file of this.readdirSync(path)) {
                    this.rimrafSync(vpath.combine(path, file));
                }
                this.rmdirSync(path);
            }
        }
        catch (e) {
            if (e.code === "ENOENT")
                return;
            throw e;
        }
    }
    /**
     * Make a directory and all of its parent paths (if they don't exist).
     */
    mkdirpSync(path) {
        path = this._resolve(path);
        const result = this._walk(path, /*noFollow*/ true, (error, result) => {
            if (error.code === "ENOENT") {
                this._mkdir(result);
                return "retry";
            }
            return "throw";
        });
        if (!result.node)
            this._mkdir(result);
    }
    getFileListing() {
        let result = "";
        const printLinks = (dirname, links) => {
            for (const [name, node] of links) {
                const path = dirname ? vpath.combine(dirname, name) : name;
                const marker = vpath.compare(this._cwd, path, this.ignoreCase) === 0 ? "*" : " ";
                if (result)
                    result += "\n";
                result += marker;
                if (isDirectory(node)) {
                    result += vpath.addTrailingSeparator(path);
                    printLinks(path, this._getLinks(node));
                }
                else if (isFile(node)) {
                    result += path;
                }
                else if (isSymlink(node)) {
                    result += path + " -> " + node.symlink;
                }
            }
        };
        printLinks(/*dirname*/ undefined, this._getRootLinks());
        return result;
    }
    /**
     * Print diagnostic information about the structure of the file system to the console.
     */
    debugPrint() {
        console.log(this.getFileListing());
    }
    // POSIX API (aligns with NodeJS "fs" module API)
    /**
     * Determines whether a path exists.
     */
    existsSync(path) {
        const result = this._walk(this._resolve(path), /*noFollow*/ true, () => "stop");
        return result !== undefined && result.node !== undefined;
    }
    /**
     * Get file status. If `path` is a symbolic link, it is dereferenced.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/stat.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    statSync(path) {
        return this._stat(this._walk(this._resolve(path)));
    }
    /**
     * Change file access times
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    utimesSync(path, atime, mtime) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        if (!isFinite(+atime) || !isFinite(+mtime))
            throw createIOError("EINVAL");
        const entry = this._walk(this._resolve(path));
        if (!entry || !entry.node) {
            throw createIOError("ENOENT");
        }
        entry.node.atimeMs = +atime;
        entry.node.mtimeMs = +mtime;
        entry.node.ctimeMs = this.time();
    }
    /**
     * Get file status. If `path` is a symbolic link, it is dereferenced.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/lstat.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    lstatSync(path) {
        return this._stat(this._walk(this._resolve(path), /*noFollow*/ true));
    }
    _stat(entry) {
        const node = entry.node;
        if (!node)
            throw createIOError(`ENOENT`, entry.realpath);
        return new Stats(node.dev, node.ino, node.mode, node.nlink, 
        /*rdev*/ 0, 
        /*size*/ isFile(node) ? this._getSize(node) : isSymlink(node) ? node.symlink.length : 0, 
        /*blksize*/ 4096, 
        /*blocks*/ 0, node.atimeMs, node.mtimeMs, node.ctimeMs, node.birthtimeMs);
    }
    /**
     * Read a directory. If `path` is a symbolic link, it is dereferenced.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/readdir.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    readdirSync(path) {
        const { node } = this._walk(this._resolve(path));
        if (!node)
            throw createIOError("ENOENT");
        if (!isDirectory(node))
            throw createIOError("ENOTDIR");
        return ts.arrayFrom(this._getLinks(node).keys());
    }
    /**
     * Make a directory.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/mkdir.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    mkdirSync(path) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        this._mkdir(this._walk(this._resolve(path), /*noFollow*/ true));
    }
    _mkdir({ parent, links, node: existingNode, basename }) {
        if (existingNode)
            throw createIOError("EEXIST");
        const time = this.time();
        const node = this._mknod(parent ? parent.dev : ++devCount, S_IFDIR, /*mode*/ 0o777, time);
        this._addLink(parent, links, basename, node, time);
    }
    /**
     * Remove a directory.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/rmdir.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    rmdirSync(path) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        path = this._resolve(path);
        const { parent, links, node, basename } = this._walk(path, /*noFollow*/ true);
        if (!parent)
            throw createIOError("EPERM");
        if (!isDirectory(node))
            throw createIOError("ENOTDIR");
        if (this._getLinks(node).size !== 0)
            throw createIOError("ENOTEMPTY");
        this._removeLink(parent, links, basename, node);
    }
    /**
     * Link one file to another file (also known as a "hard link").
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/link.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    linkSync(oldpath, newpath) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        const { node } = this._walk(this._resolve(oldpath));
        if (!node)
            throw createIOError("ENOENT");
        if (isDirectory(node))
            throw createIOError("EPERM");
        const { parent, links, basename, node: existingNode } = this._walk(this._resolve(newpath), /*noFollow*/ true);
        if (!parent)
            throw createIOError("EPERM");
        if (existingNode)
            throw createIOError("EEXIST");
        this._addLink(parent, links, basename, node);
    }
    /**
     * Remove a directory entry.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/unlink.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    unlinkSync(path) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        const { parent, links, node, basename } = this._walk(this._resolve(path), /*noFollow*/ true);
        if (!parent)
            throw createIOError("EPERM");
        if (!node)
            throw createIOError("ENOENT");
        if (isDirectory(node))
            throw createIOError("EISDIR");
        this._removeLink(parent, links, basename, node);
    }
    /**
     * Rename a file.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/rename.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    renameSync(oldpath, newpath) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        const { parent: oldParent, links: oldParentLinks, node, basename: oldBasename } = this._walk(this._resolve(oldpath), /*noFollow*/ true);
        if (!oldParent)
            throw createIOError("EPERM");
        if (!node)
            throw createIOError("ENOENT");
        const { parent: newParent, links: newParentLinks, node: existingNode, basename: newBasename } = this._walk(this._resolve(newpath), /*noFollow*/ true);
        if (!newParent)
            throw createIOError("EPERM");
        const time = this.time();
        if (existingNode) {
            if (isDirectory(node)) {
                if (!isDirectory(existingNode))
                    throw createIOError("ENOTDIR");
                // if both old and new arguments point to the same directory, just pass. So we could rename /src/a/1 to /src/A/1 in Win.
                // if not and the directory pointed by the new path is not empty, throw an error.
                if (this.stringComparer(oldpath, newpath) !== 0 && this._getLinks(existingNode).size > 0)
                    throw createIOError("ENOTEMPTY");
            }
            else {
                if (isDirectory(existingNode))
                    throw createIOError("EISDIR");
            }
            this._removeLink(newParent, newParentLinks, newBasename, existingNode, time);
        }
        this._replaceLink(oldParent, oldParentLinks, oldBasename, newParent, newParentLinks, newBasename, node, time);
    }
    /**
     * Make a symbolic link.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/symlink.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    symlinkSync(target, linkpath) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        const { parent, links, node: existingNode, basename } = this._walk(this._resolve(linkpath), /*noFollow*/ true);
        if (!parent)
            throw createIOError("EPERM");
        if (existingNode)
            throw createIOError("EEXIST");
        const time = this.time();
        const node = this._mknod(parent.dev, S_IFLNK, /*mode*/ 0o666, time);
        node.symlink = vpath.validate(target, vpath.ValidationFlags.RelativeOrAbsolute);
        this._addLink(parent, links, basename, node, time);
    }
    /**
     * Resolve a pathname.
     *
     * @link http://pubs.opengroup.org/onlinepubs/9699919799/functions/realpath.html
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    realpathSync(path) {
        const { realpath } = this._walk(this._resolve(path));
        return realpath;
    }
    readFileSync(path, encoding = null) {
        const { node } = this._walk(this._resolve(path));
        if (!node)
            throw createIOError("ENOENT");
        if (isDirectory(node))
            throw createIOError("EISDIR");
        if (!isFile(node))
            throw createIOError("EBADF");
        const fileBuffer = this._getBuffer(node, encoding ?? undefined);
        return !fileBuffer.encoding ? fileBuffer.data.slice() : fileBuffer.data;
    }
    /**
     * Write to a file.
     *
     * NOTE: do not rename this method as it is intended to align with the same named export of the "fs" module.
     */
    // eslint-disable-next-line no-restricted-syntax
    writeFileSync(path, data, encoding = null) {
        if (this.isReadonly)
            throw createIOError("EROFS");
        const { parent, links, node: existingNode, basename } = this._walk(this._resolve(path), /*noFollow*/ false);
        if (!parent)
            throw createIOError("EPERM");
        const time = this.time();
        let node = existingNode;
        if (!node) {
            node = this._mknod(parent.dev, S_IFREG, 0o666, time);
            this._addLink(parent, links, basename, node, time);
        }
        if (isDirectory(node))
            throw createIOError("EISDIR");
        if (!isFile(node))
            throw createIOError("EBADF");
        node.buffer = Buffer.isBuffer(data) ?
            { encoding: undefined, data: data.slice() } :
            { encoding: (encoding ?? "utf8"), data };
        // Updated the size if it's easy to get, otherwise set to undefined. _getSize will compute the correct size
        node.size = !node.buffer.encoding ? node.buffer.data.byteLength : undefined;
        node.mtimeMs = time;
        node.ctimeMs = time;
    }
    /**
     * Generates a `FileSet` patch containing all the entries in this `FileSystem` that are not in `base`.
     * @param base The base file system. If not provided, this file system's `shadowRoot` is used (if present).
     */
    diff(base, options = {}) {
        if (!base && !options.baseIsNotShadowRoot)
            base = this.shadowRoot;
        const differences = {};
        const hasDifferences = base ?
            FileSystem.rootDiff(differences, this, base, options) :
            FileSystem.trackCreatedInodes(differences, this, this._getRootLinks());
        return hasDifferences ? differences : undefined;
    }
    /**
     * Generates a `FileSet` patch containing all the entries in `changed` that are not in `base`.
     */
    static diff(changed, base, options = {}) {
        const differences = {};
        return FileSystem.rootDiff(differences, changed, base, options) ?
            differences :
            undefined;
    }
    static diffWorker(container, changed, changedLinks, base, baseLinks, options) {
        if (changedLinks && !baseLinks)
            return FileSystem.trackCreatedInodes(container, changed, changedLinks);
        if (baseLinks && !changedLinks)
            return FileSystem.trackDeletedInodes(container, baseLinks);
        if (changedLinks && baseLinks) {
            let hasChanges = false;
            // track base items missing in changed
            baseLinks.forEach((node, basename) => {
                if (!changedLinks.has(basename)) {
                    container[basename] = isDirectory(node) ? new Rmdir() : new Unlink();
                    hasChanges = true;
                }
            });
            // track changed items missing or differing in base
            changedLinks.forEach((changedNode, basename) => {
                const baseNode = baseLinks.get(basename);
                if (baseNode) {
                    if (isDirectory(changedNode) && isDirectory(baseNode)) {
                        return hasChanges = FileSystem.directoryDiff(container, basename, changed, changedNode, base, baseNode, options) || hasChanges;
                    }
                    if (isFile(changedNode) && isFile(baseNode)) {
                        return hasChanges = FileSystem.fileDiff(container, basename, changed, changedNode, base, baseNode, options) || hasChanges;
                    }
                    if (isSymlink(changedNode) && isSymlink(baseNode)) {
                        return hasChanges = FileSystem.symlinkDiff(container, basename, changedNode, baseNode) || hasChanges;
                    }
                }
                return hasChanges = FileSystem.trackCreatedInode(container, basename, changed, changedNode) || hasChanges;
            });
            return hasChanges;
        }
        return false;
    }
    static rootDiff(container, changed, base, options) {
        while (!changed._lazy.links && changed._shadowRoot)
            changed = changed._shadowRoot;
        while (!base._lazy.links && base._shadowRoot)
            base = base._shadowRoot;
        // no difference if the file systems are the same reference
        if (changed === base)
            return false;
        // no difference if the root links are empty and unshadowed
        if (!changed._lazy.links && !changed._shadowRoot && !base._lazy.links && !base._shadowRoot)
            return false;
        return FileSystem.diffWorker(container, changed, changed._getRootLinks(), base, base._getRootLinks(), options);
    }
    static directoryDiff(container, basename, changed, changedNode, base, baseNode, options) {
        while (!changedNode.links && changedNode.shadowRoot)
            changedNode = changedNode.shadowRoot;
        while (!baseNode.links && baseNode.shadowRoot)
            baseNode = baseNode.shadowRoot;
        // no difference if the nodes are the same reference
        if (changedNode === baseNode)
            return false;
        // no difference if both nodes are non shadowed and have no entries
        if (isEmptyNonShadowedDirectory(changedNode) && isEmptyNonShadowedDirectory(baseNode))
            return false;
        // no difference if both nodes are unpopulated and point to the same mounted file system
        if (!changedNode.links && !baseNode.links &&
            changedNode.resolver && changedNode.source !== undefined &&
            baseNode.resolver === changedNode.resolver && baseNode.source === changedNode.source)
            return false;
        // no difference if both nodes have identical children
        const children = {};
        if (!FileSystem.diffWorker(children, changed, changed._getLinks(changedNode), base, base._getLinks(baseNode), options)) {
            return false;
        }
        container[basename] = new Directory(children);
        return true;
    }
    static fileDiff(container, basename, changed, changedNode, base, baseNode, options) {
        changedNode = walkSameNodes(changedNode);
        baseNode = walkSameNodes(baseNode);
        // no difference if the nodes are the same reference
        if (changedNode === baseNode)
            return false;
        // no difference if both nodes are non shadowed and have no entries
        if (isEmptyNonShadowedFile(changedNode) && isEmptyNonShadowedFile(baseNode))
            return false;
        // no difference if both nodes are unpopulated and point to the same mounted file system
        if (!changedNode.buffer && !baseNode.buffer &&
            changedNode.resolver && changedNode.source !== undefined &&
            baseNode.resolver === changedNode.resolver && baseNode.source === changedNode.source)
            return false;
        const encoding = changedNode.buffer?.encoding ?? baseNode.buffer?.encoding ?? FileSystem.defaultEncoding;
        const changedBuffer = changed._getBuffer(changedNode, encoding);
        const baseBuffer = base._getBuffer(baseNode, encoding);
        // no difference if both buffers are the same reference
        if (changedBuffer === baseBuffer) {
            if (!options.includeChangedFileWithSameContent || changedNode.mtimeMs === baseNode.mtimeMs)
                return false;
            container[basename] = new SameFileWithModifiedTime(changedBuffer.data, { encoding: changedBuffer.encoding });
            return true;
        }
        // no difference if both buffers are identical
        if (!changedBuffer.encoding && !baseBuffer.encoding && Buffer.compare(changedBuffer.data, baseBuffer.data) === 0 // same buffer content
            || changedBuffer.encoding === baseBuffer.encoding && changedBuffer.data === baseBuffer.data // same string content
        ) {
            if (!options.includeChangedFileWithSameContent)
                return false;
            container[basename] = new SameFileContentFile(changedBuffer.data, { encoding: changedBuffer.encoding });
            return true;
        }
        container[basename] = new File(changedBuffer.data, { encoding: changedBuffer.encoding });
        return true;
        function walkSameNodes(node) {
            while (!node.buffer &&
                node.shadowRoot &&
                (!options.includeChangedFileWithSameContent || node.mtimeMs === node.shadowRoot.mtimeMs))
                node = node.shadowRoot;
            return node;
        }
    }
    static symlinkDiff(container, basename, changedNode, baseNode) {
        // no difference if the nodes are the same reference
        if (changedNode.symlink === baseNode.symlink)
            return false;
        container[basename] = new Symlink(changedNode.symlink);
        return true;
    }
    static trackCreatedInode(container, basename, changed, node) {
        if (isDirectory(node)) {
            const children = {};
            FileSystem.trackCreatedInodes(children, changed, changed._getLinks(node));
            container[basename] = new Directory(children);
        }
        else if (isSymlink(node)) {
            container[basename] = new Symlink(node.symlink);
        }
        else {
            const buffer = changed._getBuffer(node, FileSystem.defaultEncoding);
            container[basename] = new File(buffer.data, { encoding: buffer.encoding ?? undefined });
        }
        return true;
    }
    static trackCreatedInodes(container, changed, changedLinks) {
        // no difference if links are empty
        if (!changedLinks.size)
            return false;
        changedLinks.forEach((node, basename) => {
            FileSystem.trackCreatedInode(container, basename, changed, node);
        });
        return true;
    }
    static trackDeletedInodes(container, baseLinks) {
        // no difference if links are empty
        if (!baseLinks.size)
            return false;
        baseLinks.forEach((node, basename) => {
            container[basename] = isDirectory(node) ? new Rmdir() : new Unlink();
        });
        return true;
    }
    _mknod(dev, type, mode, time = this.time()) {
        return {
            dev,
            ino: ++inoCount,
            mode: (mode & ~S_IFMT & ~0o022 & 0o7777) | (type & S_IFMT),
            atimeMs: time,
            mtimeMs: time,
            ctimeMs: time,
            birthtimeMs: time,
            nlink: 0,
        };
    }
    _addLink(parent, links, name, node, time = this.time()) {
        links.set(name, node);
        node.nlink++;
        node.ctimeMs = time;
        if (parent)
            parent.mtimeMs = time;
        if (!parent && !this._cwd)
            this._cwd = name;
    }
    _removeLink(parent, links, name, node, time = this.time()) {
        links.delete(name);
        node.nlink--;
        node.ctimeMs = time;
        if (parent)
            parent.mtimeMs = time;
    }
    _replaceLink(oldParent, oldLinks, oldName, newParent, newLinks, newName, node, time) {
        if (oldParent !== newParent) {
            this._removeLink(oldParent, oldLinks, oldName, node, time);
            this._addLink(newParent, newLinks, newName, node, time);
        }
        else {
            oldLinks.delete(oldName);
            oldLinks.set(newName, node);
            oldParent.mtimeMs = time;
            newParent.mtimeMs = time;
        }
    }
    _getRootLinks() {
        if (!this._lazy.links) {
            this._lazy.links = new collections.SortedMap(this.stringComparer);
            if (this._shadowRoot) {
                this._copyShadowLinks(this._shadowRoot._getRootLinks(), this._lazy.links);
            }
        }
        return this._lazy.links;
    }
    _getLinks(node) {
        if (!node.links) {
            const links = new collections.SortedMap(this.stringComparer);
            const { source, resolver } = node;
            if (source && resolver) {
                node.source = undefined;
                node.resolver = undefined;
                for (const name of resolver.readdirSync(source)) {
                    const path = vpath.combine(source, name);
                    const stats = resolver.statSync(path);
                    switch (stats.mode & S_IFMT) {
                        case S_IFDIR:
                            const dir = this._mknod(node.dev, S_IFDIR, 0o777);
                            dir.source = vpath.combine(source, name);
                            dir.resolver = resolver;
                            this._addLink(node, links, name, dir);
                            break;
                        case S_IFREG:
                            const file = this._mknod(node.dev, S_IFREG, 0o666);
                            file.source = vpath.combine(source, name);
                            file.resolver = resolver;
                            file.size = stats.size;
                            this._addLink(node, links, name, file);
                            break;
                    }
                }
            }
            else if (this._shadowRoot && node.shadowRoot) {
                this._copyShadowLinks(this._shadowRoot._getLinks(node.shadowRoot), links);
            }
            node.links = links;
        }
        return node.links;
    }
    _getShadow(root) {
        const shadows = this._lazy.shadows || (this._lazy.shadows = new Map());
        let shadow = shadows.get(root.ino);
        if (!shadow) {
            shadow = {
                dev: root.dev,
                ino: root.ino,
                mode: root.mode,
                atimeMs: root.atimeMs,
                mtimeMs: root.mtimeMs,
                ctimeMs: root.ctimeMs,
                birthtimeMs: root.birthtimeMs,
                nlink: root.nlink,
                shadowRoot: root,
            };
            if (isSymlink(root))
                shadow.symlink = root.symlink;
            shadows.set(shadow.ino, shadow);
        }
        return shadow;
    }
    _copyShadowLinks(source, target) {
        for (const [name, root] of source) {
            target.set(name, this._getShadow(root));
        }
    }
    _getSize(node) {
        if (node.buffer)
            return Buffer.byteLength(node.buffer.data);
        if (node.size !== undefined)
            return node.size;
        if (node.source && node.resolver)
            return node.size = node.resolver.statSync(node.source).size;
        if (this._shadowRoot && node.shadowRoot)
            return node.size = this._shadowRoot._getSize(node.shadowRoot);
        return 0;
    }
    _getBuffer(node, encoding) {
        if (!node.buffer) {
            const { source, resolver } = node;
            if (source && resolver) {
                node.source = undefined;
                node.resolver = undefined;
                node.size = undefined;
                node.buffer = resolver.readFileSync(source);
            }
            else if (this._shadowRoot && node.shadowRoot) {
                node.buffer = this._shadowRoot._getBuffer(node.shadowRoot, encoding);
            }
            else {
                node.buffer = { encoding: undefined, data: Buffer.allocUnsafe(0) };
            }
        }
        ensureBufferEncoding(node.buffer, encoding);
        return node.buffer;
    }
    _walk(path, noFollow, onError) {
        let links = this._getRootLinks();
        let parent;
        let components = vpath.parse(path);
        let step = 0;
        let depth = 0;
        let retry = false;
        while (true) {
            if (depth >= 40)
                throw createIOError("ELOOP");
            const lastStep = step === components.length - 1;
            let basename = components[step];
            const linkEntry = links.getEntry(basename);
            if (linkEntry) {
                components[step] = basename = linkEntry[0];
            }
            const node = linkEntry?.[1];
            if (lastStep && (noFollow || !isSymlink(node))) {
                return { realpath: vpath.format(components), basename, parent, links, node };
            }
            if (node === undefined) {
                if (trapError(createIOError("ENOENT"), node))
                    continue;
                return undefined;
            }
            if (isSymlink(node)) {
                const dirname = vpath.format(components.slice(0, step));
                const symlink = vpath.resolve(dirname, node.symlink);
                links = this._getRootLinks();
                parent = undefined;
                components = vpath.parse(symlink).concat(components.slice(step + 1));
                step = 0;
                depth++;
                retry = false;
                continue;
            }
            if (isDirectory(node)) {
                links = this._getLinks(node);
                parent = node;
                step++;
                retry = false;
                continue;
            }
            if (trapError(createIOError("ENOTDIR"), node))
                continue;
            return undefined;
        }
        function trapError(error, node) {
            const realpath = vpath.format(components.slice(0, step + 1));
            const basename = components[step];
            const result = !retry && onError ? onError(error, { realpath, basename, parent, links, node }) : "throw";
            if (result === "stop")
                return false;
            if (result === "retry") {
                retry = true;
                return true;
            }
            throw error;
        }
    }
    /**
     * Resolve a path relative to the current working directory.
     */
    _resolve(path) {
        return this._cwd
            ? vpath.resolve(this._cwd, vpath.validate(path, vpath.ValidationFlags.RelativeOrAbsolute | vpath.ValidationFlags.AllowWildcard))
            : vpath.validate(path, vpath.ValidationFlags.Absolute | vpath.ValidationFlags.AllowWildcard);
    }
    _applyFiles(files, dirname) {
        const deferred = [];
        this._applyFilesWorker(files, dirname, deferred);
        for (const [entry, path] of deferred) {
            this.mkdirpSync(vpath.dirname(path));
            this.pushd(vpath.dirname(path));
            if (entry instanceof Symlink) {
                if (this.stringComparer(vpath.dirname(path), path) === 0) {
                    throw new TypeError("Roots cannot be symbolic links.");
                }
                this.symlinkSync(vpath.resolve(dirname, entry.symlink), path);
                this._applyFileExtendedOptions(path, entry);
            }
            else if (entry instanceof Link) {
                if (this.stringComparer(vpath.dirname(path), path) === 0) {
                    throw new TypeError("Roots cannot be hard links.");
                }
                this.linkSync(entry.path, path);
            }
            else {
                this.mountSync(entry.source, path, entry.resolver);
                this._applyFileExtendedOptions(path, entry);
            }
            this.popd();
        }
    }
    _applyFileExtendedOptions(path, entry) {
        const { meta } = entry;
        if (meta !== undefined) {
            const filemeta = this.filemeta(path);
            for (const key of Object.keys(meta)) {
                filemeta.set(key, meta[key]);
            }
        }
    }
    _applyFilesWorker(files, dirname, deferred) {
        for (const key of Object.keys(files)) {
            const value = normalizeFileSetEntry(files[key]);
            const path = dirname ? vpath.resolve(dirname, key) : key;
            vpath.validate(path, vpath.ValidationFlags.Absolute | vpath.ValidationFlags.AllowWildcard);
            // eslint-disable-next-line no-restricted-syntax
            if (value === null || value === undefined || value instanceof Rmdir || value instanceof Unlink) {
                if (this.stringComparer(vpath.dirname(path), path) === 0) {
                    throw new TypeError("Roots cannot be deleted.");
                }
                this.rimrafSync(path);
            }
            else if (value instanceof File) {
                if (this.stringComparer(vpath.dirname(path), path) === 0) {
                    throw new TypeError("Roots cannot be files.");
                }
                this.mkdirpSync(vpath.dirname(path));
                this.writeFileSync(path, value.data, value.encoding);
                this._applyFileExtendedOptions(path, value);
            }
            else if (value instanceof Directory) {
                this.mkdirpSync(path);
                this._applyFileExtendedOptions(path, value);
                this._applyFilesWorker(value.files, path, deferred);
            }
            else {
                deferred.push([value, path]);
            }
        }
    }
}
exports.FileSystem = FileSystem;
FileSystem.defaultEncoding = "utf8";
function createResolver(host) {
    return {
        readdirSync(path) {
            const { files, directories } = host.getAccessibleFileSystemEntries(path);
            return directories.concat(files);
        },
        statSync(path) {
            if (host.directoryExists(path)) {
                return { mode: S_IFDIR | 0o777, size: 0 };
            }
            else if (host.fileExists(path)) {
                return { mode: S_IFREG | 0o666, size: host.getFileSize(path) };
            }
            else {
                throw new Error("ENOENT: path does not exist");
            }
        },
        readFileSync(path) {
            return { encoding: "utf8", data: host.readFile(path) };
        },
    };
}
/**
 * Create a virtual file system from a physical file system using the following path mappings:
 *
 *  - `/.ts` is a directory mapped to `${workspaceRoot}/built/local`
 *  - `/.lib` is a directory mapped to `${workspaceRoot}/tests/lib`
 *  - `/.src` is a virtual directory to be used for tests.
 *
 * Unless overridden, `/.src` will be the current working directory for the virtual file system.
 */
function createFromFileSystem(host, ignoreCase, { documents, files, cwd, time, meta } = {}) {
    const fs = getBuiltLocal(host, ignoreCase).shadow();
    if (meta) {
        for (const key of Object.keys(meta)) {
            fs.meta.set(key, meta[key]);
        }
    }
    if (time) {
        fs.time(time);
    }
    if (cwd) {
        fs.mkdirpSync(cwd);
        fs.chdir(cwd);
    }
    if (documents) {
        for (const document of documents) {
            fs.mkdirpSync(vpath.dirname(document.file));
            fs.writeFileSync(document.file, document.text, "utf8");
            fs.filemeta(document.file).set("document", document);
            // Add symlinks
            const symlink = document.meta.get("symlink");
            if (symlink) {
                for (const link of symlink.split(",").map(link => link.trim())) {
                    fs.mkdirpSync(vpath.dirname(link));
                    fs.symlinkSync(vpath.resolve(fs.cwd(), document.file), link);
                }
            }
        }
    }
    if (files) {
        fs.apply(files);
    }
    return fs;
}
class Stats {
    constructor(dev = 0, ino = 0, mode = 0, nlink = 0, rdev = 0, size = 0, blksize = 0, blocks = 0, atimeMs = 0, mtimeMs = 0, ctimeMs = 0, birthtimeMs = 0) {
        this.dev = dev;
        this.ino = ino;
        this.mode = mode;
        this.nlink = nlink;
        this.uid = 0;
        this.gid = 0;
        this.rdev = rdev;
        this.size = size;
        this.blksize = blksize;
        this.blocks = blocks;
        this.atimeMs = atimeMs;
        this.mtimeMs = mtimeMs;
        this.ctimeMs = ctimeMs;
        this.birthtimeMs = birthtimeMs;
        this.atime = new Date(this.atimeMs);
        this.mtime = new Date(this.mtimeMs);
        this.ctime = new Date(this.ctimeMs);
        this.birthtime = new Date(this.birthtimeMs);
    }
    isFile() {
        return (this.mode & S_IFMT) === S_IFREG;
    }
    isDirectory() {
        return (this.mode & S_IFMT) === S_IFDIR;
    }
    isSymbolicLink() {
        return (this.mode & S_IFMT) === S_IFLNK;
    }
    isBlockDevice() {
        return (this.mode & S_IFMT) === S_IFBLK;
    }
    isCharacterDevice() {
        return (this.mode & S_IFMT) === S_IFCHR;
    }
    isFIFO() {
        return (this.mode & S_IFMT) === S_IFIFO;
    }
    isSocket() {
        return (this.mode & S_IFMT) === S_IFSOCK;
    }
}
exports.Stats = Stats;
// IOErrorMessages is defined like this to reduce duplication for --isolatedDeclarations
const TemplateIOErrorMessages = {
    EACCES: "access denied",
    EIO: "an I/O error occurred",
    ENOENT: "no such file or directory",
    EEXIST: "file already exists",
    ELOOP: "too many symbolic links encountered",
    ENOTDIR: "no such directory",
    EISDIR: "path is a directory",
    EBADF: "invalid file descriptor",
    EINVAL: "invalid value",
    ENOTEMPTY: "directory not empty",
    EPERM: "operation not permitted",
    EROFS: "file system is read-only",
};
exports.IOErrorMessages = Object.freeze(TemplateIOErrorMessages);
function createIOError(code, details = "") {
    const err = new Error(`${code}: ${exports.IOErrorMessages[code]} ${details}`);
    err.code = code;
    if (Error.captureStackTrace)
        Error.captureStackTrace(err, createIOError);
    return err;
}
/** Extended options for a directory in a `FileSet` */
class Directory {
    constructor(files, { meta } = {}) {
        this.files = files;
        this.meta = meta;
    }
}
exports.Directory = Directory;
/** Extended options for a file in a `FileSet` */
class File {
    constructor(data, { meta, encoding } = {}) {
        this.data = data;
        this.encoding = encoding;
        this.meta = meta;
    }
}
exports.File = File;
class SameFileContentFile extends File {
    constructor(data, metaAndEncoding) {
        super(data, metaAndEncoding);
    }
}
exports.SameFileContentFile = SameFileContentFile;
class SameFileWithModifiedTime extends File {
    constructor(data, metaAndEncoding) {
        super(data, metaAndEncoding);
    }
}
exports.SameFileWithModifiedTime = SameFileWithModifiedTime;
/** Extended options for a hard link in a `FileSet` */
class Link {
    constructor(path) {
        this.path = path;
    }
}
exports.Link = Link;
/** Removes a directory in a `FileSet` */
class Rmdir {
}
exports.Rmdir = Rmdir;
/** Unlinks a file in a `FileSet` */
class Unlink {
}
exports.Unlink = Unlink;
/** Extended options for a symbolic link in a `FileSet` */
class Symlink {
    constructor(symlink, { meta } = {}) {
        this.symlink = symlink;
        this.meta = meta;
    }
}
exports.Symlink = Symlink;
/** Extended options for mounting a virtual copy of an external file system via a `FileSet` */
class Mount {
    constructor(source, resolver, { meta } = {}) {
        this.source = source;
        this.resolver = resolver;
        this.meta = meta;
    }
}
exports.Mount = Mount;
function ensureBufferEncoding(fileBuffer, encoding) {
    if (fileBuffer.encoding === encoding)
        return;
    const buffer = !fileBuffer.encoding ? fileBuffer.data : Buffer.from(fileBuffer.data, fileBuffer.encoding);
    fileBuffer.encoding = encoding;
    fileBuffer.data = !encoding ? buffer : buffer.toString(encoding);
}
function isEmptyNonShadowedDirectory(node) {
    return !node.links && !node.shadowRoot && !node.resolver && !node.source;
}
function isEmptyNonShadowedFile(node) {
    return !node.buffer && !node.shadowRoot && !node.resolver && !node.source;
}
function isFile(node) {
    return node !== undefined && (node.mode & S_IFMT) === S_IFREG;
}
function isDirectory(node) {
    return node !== undefined && (node.mode & S_IFMT) === S_IFDIR;
}
function isSymlink(node) {
    return node !== undefined && (node.mode & S_IFMT) === S_IFLNK;
}
let builtLocalHost;
let builtLocalCI;
let builtLocalCS;
function getBuiltLocal(host, ignoreCase) {
    if (builtLocalHost !== host) {
        builtLocalCI = undefined;
        builtLocalCS = undefined;
        builtLocalHost = host;
    }
    if (!builtLocalCI) {
        const resolver = createResolver(host);
        builtLocalCI = new FileSystem(/*ignoreCase*/ true, {
            files: {
                [exports.builtFolder]: new Mount(vpath.resolve(host.getWorkspaceRoot(), "built/local"), resolver),
                [exports.testLibFolder]: new Mount(vpath.resolve(host.getWorkspaceRoot(), "tests/lib"), resolver),
                [exports.projectsFolder]: new Mount(vpath.resolve(host.getWorkspaceRoot(), "tests/projects"), resolver),
                [exports.srcFolder]: {},
            },
            cwd: exports.srcFolder,
            meta: { defaultLibLocation: exports.builtFolder },
        });
        builtLocalCI.makeReadonly();
    }
    if (ignoreCase)
        return builtLocalCI;
    if (!builtLocalCS) {
        builtLocalCS = builtLocalCI.shadow(/*ignoreCase*/ false);
        builtLocalCS.makeReadonly();
    }
    return builtLocalCS;
}
/* eslint-disable no-restricted-syntax */
function normalizeFileSetEntry(value) {
    if (value === undefined ||
        value === null ||
        value instanceof Directory ||
        value instanceof File ||
        value instanceof Link ||
        value instanceof Symlink ||
        value instanceof Mount ||
        value instanceof Rmdir ||
        value instanceof Unlink) {
        return value;
    }
    return typeof value === "string" || Buffer.isBuffer(value) ? new File(value) : new Directory(value);
}
function formatPatch(patch) {
    return patch ? formatPatchWorker("", patch) : null;
}
/* eslint-enable no-restricted-syntax */
function formatPatchWorker(dirname, container) {
    let text = "";
    for (const name of Object.keys(container)) {
        const entry = normalizeFileSetEntry(container[name]);
        const file = dirname ? vpath.combine(dirname, name) : name;
        // eslint-disable-next-line no-restricted-syntax
        if (entry === null || entry === undefined || entry instanceof Unlink) {
            text += `//// [${file}] unlink\r\n`;
        }
        else if (entry instanceof Rmdir) {
            text += `//// [${vpath.addTrailingSeparator(file)}] rmdir\r\n`;
        }
        else if (entry instanceof Directory) {
            text += formatPatchWorker(file, entry.files);
        }
        else if (entry instanceof SameFileWithModifiedTime) {
            text += `//// [${file}] file changed its modified time\r\n`;
        }
        else if (entry instanceof SameFileContentFile) {
            text += `//// [${file}] file written with same contents\r\n`;
        }
        else if (entry instanceof File) {
            const content = typeof entry.data === "string" ? entry.data : entry.data.toString("utf8");
            text += `//// [${file}]\r\n${content}\r\n\r\n`;
        }
        else if (entry instanceof Link) {
            text += `//// [${file}] link(${entry.path})\r\n`;
        }
        else if (entry instanceof Symlink) {
            text += `//// [${file}] symlink(${entry.symlink})\r\n`;
        }
        else if (entry instanceof Mount) {
            text += `//// [${file}] mount(${entry.source})\r\n`;
        }
    }
    return text;
}
function iteratePatch(patch) {
    // eslint-disable-next-line no-restricted-syntax
    return patch ? Harness.Compiler.iterateOutputs(iteratePatchWorker("", patch)) : null;
}
function* iteratePatchWorker(dirname, container) {
    for (const name of Object.keys(container)) {
        const entry = normalizeFileSetEntry(container[name]);
        const file = dirname ? vpath.combine(dirname, name) : name;
        if (entry instanceof Directory) {
            yield* iteratePatchWorker(file, entry.files);
        }
        else if (entry instanceof File) {
            const content = typeof entry.data === "string" ? entry.data : entry.data.toString("utf8");
            yield new documents.TextDocument(file, content);
        }
    }
}
