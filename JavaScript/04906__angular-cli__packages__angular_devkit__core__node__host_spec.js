"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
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
/* eslint-disable @typescript-eslint/no-non-null-assertion */
const fs = __importStar(require("node:fs"));
const node_os_1 = require("node:os");
const node_path_1 = require("node:path");
const src_1 = require("../src");
const host_1 = require("./host");
// TODO: replace this with an "it()" macro that's reusable globally.
let linuxOnlyIt = it;
if (process.platform.startsWith('win') || process.platform.startsWith('darwin')) {
    linuxOnlyIt = xit;
}
describe('NodeJsAsyncHost', () => {
    let root;
    let host;
    beforeEach(() => {
        root = fs.mkdtempSync((0, node_path_1.join)(fs.realpathSync((0, node_os_1.tmpdir)()), 'core-node-spec-'));
        host = new src_1.virtualFs.ScopedHost(new host_1.NodeJsAsyncHost(), (0, src_1.normalize)(root));
    });
    afterEach(async () => host.delete((0, src_1.normalize)('/')).toPromise());
    it('should get correct result for exists', async () => {
        const filePath = (0, src_1.normalize)('not-found');
        expect(await host.exists(filePath).toPromise()).toBeFalse();
        await host.write(filePath, src_1.virtualFs.stringToFileBuffer('content')).toPromise();
        expect(await host.exists(filePath).toPromise()).toBeTrue();
    });
    linuxOnlyIt('can watch', async () => {
        const content = src_1.virtualFs.stringToFileBuffer('hello world');
        const content2 = src_1.virtualFs.stringToFileBuffer('hello world 2');
        const allEvents = [];
        fs.mkdirSync(root + '/sub1');
        fs.writeFileSync(root + '/sub1/file1', 'hello world');
        const obs = host.watch((0, src_1.normalize)('/sub1'), { recursive: true });
        expect(obs).toBeDefined();
        const subscription = obs.subscribe((event) => {
            allEvents.push(event);
        });
        await new Promise((resolve) => setTimeout(resolve, 100));
        // Discard the events registered so far.
        allEvents.splice(0);
        await host.write((0, src_1.normalize)('/sub1/sub2/file3'), content).toPromise();
        await host.write((0, src_1.normalize)('/sub1/file2'), content2).toPromise();
        await host.delete((0, src_1.normalize)('/sub1/file1')).toPromise();
        await new Promise((resolve) => setTimeout(resolve, 2000));
        expect(allEvents.length).toBe(3);
        subscription.unsubscribe();
    }, 30000);
});
describe('NodeJsSyncHost', () => {
    let root;
    let host;
    beforeEach(() => {
        root = fs.mkdtempSync((0, node_path_1.join)(fs.realpathSync((0, node_os_1.tmpdir)()), 'core-node-spec-'));
        host = new src_1.virtualFs.SyncDelegateHost(new src_1.virtualFs.ScopedHost(new host_1.NodeJsSyncHost(), (0, src_1.normalize)(root)));
    });
    afterEach(() => {
        host.delete((0, src_1.normalize)('/'));
    });
    linuxOnlyIt('can watch', async () => {
        const content = src_1.virtualFs.stringToFileBuffer('hello world');
        const content2 = src_1.virtualFs.stringToFileBuffer('hello world 2');
        const allEvents = [];
        fs.mkdirSync(root + '/sub1');
        fs.writeFileSync(root + '/sub1/file1', 'hello world');
        const obs = host.watch((0, src_1.normalize)('/sub1'), { recursive: true });
        expect(obs).toBeDefined();
        const subscription = obs.subscribe((event) => {
            allEvents.push(event);
        });
        await new Promise((resolve) => setTimeout(resolve, 100));
        // Discard the events registered so far.
        allEvents.splice(0);
        host.write((0, src_1.normalize)('/sub1/sub2/file3'), content);
        host.write((0, src_1.normalize)('/sub1/file2'), content2);
        host.delete((0, src_1.normalize)('/sub1/file1'));
        await new Promise((resolve) => setTimeout(resolve, 2000));
        expect(allEvents.length).toBe(3);
        subscription.unsubscribe();
    }, 30000);
    linuxOnlyIt('rename to a non-existing dir', () => {
        fs.mkdirSync(root + '/rename');
        fs.writeFileSync(root + '/rename/a.txt', 'hello world');
        host.rename((0, src_1.normalize)('/rename/a.txt'), (0, src_1.normalize)('/rename/b/c/d/a.txt'));
        if (fs.existsSync(root + '/rename/b/c/d/a.txt')) {
            const resContent = host.read((0, src_1.normalize)('/rename/b/c/d/a.txt'));
            const content = src_1.virtualFs.fileBufferToString(resContent);
            expect(content).toEqual('hello world');
        }
    }, 30000);
});
