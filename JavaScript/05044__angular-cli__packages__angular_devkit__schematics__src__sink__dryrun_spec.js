"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@angular-devkit/core");
const rxjs_1 = require("rxjs");
const host_tree_1 = require("../tree/host-tree");
const dryrun_1 = require("./dryrun");
const host = new core_1.virtualFs.test.TestHost({
    '/hello': '',
    '/sub/file1': '',
    '/sub/directory/file2': '',
});
describe('DryRunSink', () => {
    it('works when creating everything', async () => {
        const tree = new host_tree_1.HostCreateTree(host);
        tree.create('/test', 'testing 1 2');
        const recorder = tree.beginUpdate('/test');
        recorder.insertLeft(8, 'testing ');
        tree.commitUpdate(recorder);
        tree.overwrite('/hello', 'world');
        const files = ['/hello', '/sub/directory/file2', '/sub/file1', '/test'];
        const treeFiles = [];
        tree.visit((path) => treeFiles.push(path));
        treeFiles.sort();
        expect(treeFiles).toEqual(files.map(core_1.normalize));
        const sink = new dryrun_1.DryRunSink(new core_1.virtualFs.SimpleMemoryHost());
        const [infos] = await Promise.all([
            (0, rxjs_1.lastValueFrom)(sink.reporter.pipe((0, rxjs_1.toArray)())),
            (0, rxjs_1.lastValueFrom)(sink.commit(tree)),
        ]);
        expect(infos.length).toBe(4);
        for (const info of infos) {
            expect(info.kind).toBe('create');
        }
    });
    it('works with root', async () => {
        const tree = new host_tree_1.HostTree(host);
        tree.create('/test', 'testing 1 2');
        const recorder = tree.beginUpdate('/test');
        recorder.insertLeft(8, 'testing ');
        tree.commitUpdate(recorder);
        tree.overwrite('/hello', 'world');
        const files = ['/hello', '/sub/directory/file2', '/sub/file1', '/test'];
        const treeFiles = [];
        tree.visit((path) => treeFiles.push(path));
        treeFiles.sort();
        expect(treeFiles).toEqual(files.map(core_1.normalize));
        // Need to create this file on the filesystem, otherwise the commit phase will fail.
        const outputHost = new core_1.virtualFs.SimpleMemoryHost();
        outputHost.write((0, core_1.normalize)('/hello'), core_1.virtualFs.stringToFileBuffer('')).subscribe();
        const sink = new dryrun_1.DryRunSink(outputHost);
        const [infos] = await Promise.all([
            (0, rxjs_1.lastValueFrom)(sink.reporter.pipe((0, rxjs_1.toArray)())),
            (0, rxjs_1.lastValueFrom)(sink.commit(tree)),
        ]);
        expect(infos.map((x) => x.kind)).toEqual(['create', 'update']);
    });
});
