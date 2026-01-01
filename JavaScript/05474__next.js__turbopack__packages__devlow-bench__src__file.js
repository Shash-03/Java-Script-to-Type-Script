"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.waitForFile = waitForFile;
const fs_1 = require("fs");
const promises_1 = require("fs/promises");
const path_1 = require("path");
async function waitForFile(path, timeout) {
    let currentAction = '';
    let timeoutRef;
    const timeoutPromise = new Promise((resolve, reject) => {
        timeoutRef = setTimeout(() => {
            reject(new Error(`Timed out waiting for file ${path} (${currentAction}))`));
        }, timeout || 60000);
    });
    const elements = [];
    let current = path;
    while (true) {
        elements.push(current);
        const parent = (0, path_1.dirname)(current);
        if (parent === current) {
            break;
        }
        current = parent;
    }
    elements.reverse();
    try {
        for (const path of elements) {
            const checkAccess = () => (0, promises_1.access)(path, promises_1.constants.F_OK)
                .then(() => true)
                .catch(() => false);
            if (!(await checkAccess())) {
                let resolveCheckAgain = () => { };
                const watcher = (0, fs_1.watch)((0, path_1.dirname)(path), () => {
                    resolveCheckAgain();
                });
                currentAction = `waiting for ${path}`;
                let checkAgainPromise = new Promise((resolve) => {
                    resolveCheckAgain = resolve;
                });
                try {
                    do {
                        await Promise.race([timeoutPromise, checkAgainPromise]);
                        // eslint-disable-next-line no-loop-func
                        checkAgainPromise = new Promise((resolve) => {
                            resolveCheckAgain = resolve;
                        });
                    } while (!(await checkAccess()));
                }
                finally {
                    watcher.close();
                }
            }
        }
    }
    finally {
        clearTimeout(timeoutRef);
    }
}
