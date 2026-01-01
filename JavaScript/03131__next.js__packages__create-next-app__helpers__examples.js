"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isUrlOk = isUrlOk;
exports.getRepoInfo = getRepoInfo;
exports.hasRepo = hasRepo;
exports.existsInRepo = existsInRepo;
exports.downloadAndExtractRepo = downloadAndExtractRepo;
exports.downloadAndExtractExample = downloadAndExtractExample;
/* eslint-disable import/no-extraneous-dependencies */
const node_stream_1 = require("node:stream");
const node_path_1 = require("node:path");
const promises_1 = require("node:stream/promises");
const tar_1 = require("tar");
async function isUrlOk(url) {
    try {
        const res = await fetch(url, { method: 'HEAD' });
        return res.status === 200;
    }
    catch {
        return false;
    }
}
async function getRepoInfo(url, examplePath) {
    const [, username, name, t, _branch, ...file] = url.pathname.split('/');
    const filePath = examplePath ? examplePath.replace(/^\//, '') : file.join('/');
    if (
    // Support repos whose entire purpose is to be a Next.js example, e.g.
    // https://github.com/:username/:my-cool-nextjs-example-repo-name.
    t === undefined ||
        // Support GitHub URL that ends with a trailing slash, e.g.
        // https://github.com/:username/:my-cool-nextjs-example-repo-name/
        // In this case "t" will be an empty string while the next part "_branch" will be undefined
        (t === '' && _branch === undefined)) {
        try {
            const infoResponse = await fetch(`https://api.github.com/repos/${username}/${name}`);
            if (infoResponse.status !== 200) {
                return;
            }
            const info = await infoResponse.json();
            return { username, name, branch: info['default_branch'], filePath };
        }
        catch {
            return;
        }
    }
    // If examplePath is available, the branch name takes the entire path
    const branch = examplePath
        ? `${_branch}/${file.join('/')}`.replace(new RegExp(`/${filePath}|/$`), '')
        : _branch;
    if (username && name && branch && t === 'tree') {
        return { username, name, branch, filePath };
    }
}
function hasRepo({ username, name, branch, filePath, }) {
    const contentsUrl = `https://api.github.com/repos/${username}/${name}/contents`;
    const packagePath = `${filePath ? `/${filePath}` : ''}/package.json`;
    return isUrlOk(contentsUrl + packagePath + `?ref=${branch}`);
}
function existsInRepo(nameOrUrl) {
    try {
        const url = new URL(nameOrUrl);
        return isUrlOk(url.href);
    }
    catch {
        return isUrlOk(`https://api.github.com/repos/vercel/next.js/contents/examples/${encodeURIComponent(nameOrUrl)}`);
    }
}
async function downloadTarStream(url) {
    const res = await fetch(url);
    if (!res.body) {
        throw new Error(`Failed to download: ${url}`);
    }
    return node_stream_1.Readable.fromWeb(res.body);
}
async function downloadAndExtractRepo(root, { username, name, branch, filePath }) {
    let rootPath = null;
    await (0, promises_1.pipeline)(await downloadTarStream(`https://codeload.github.com/${username}/${name}/tar.gz/${branch}`), (0, tar_1.x)({
        cwd: root,
        strip: filePath ? filePath.split('/').length + 1 : 1,
        filter: (p) => {
            // Convert Windows path separators to POSIX style
            const posixPath = p.split(node_path_1.sep).join(node_path_1.posix.sep);
            // Determine the unpacked root path dynamically instead of hardcoding to the fetched repo's name / branch.
            // This avoids the condition when the repository has been renamed, and the old repository name is used to fetch the example.
            // The tar download will work as it is redirected automatically, but the root directory of the extracted
            // example will be the new, renamed name instead of the name used to fetch the example, breaking the filter.
            if (rootPath === null) {
                const pathSegments = posixPath.split(node_path_1.posix.sep);
                rootPath = pathSegments.length ? pathSegments[0] : null;
            }
            return posixPath.startsWith(`${rootPath}${filePath ? `/${filePath}/` : '/'}`);
        },
    }));
}
async function downloadAndExtractExample(root, name) {
    if (name === '__internal-testing-retry') {
        throw new Error('This is an internal example for testing the CLI.');
    }
    await (0, promises_1.pipeline)(await downloadTarStream('https://codeload.github.com/vercel/next.js/tar.gz/canary'), (0, tar_1.x)({
        cwd: root,
        strip: 2 + name.split('/').length,
        filter: (p) => p.includes(`next.js-canary/examples/${name}/`),
    }));
}
