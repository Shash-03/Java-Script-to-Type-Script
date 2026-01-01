"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.FilePolicyService = void 0;
const async_js_1 = require("../../../base/common/async.js");
const event_js_1 = require("../../../base/common/event.js");
const iterator_js_1 = require("../../../base/common/iterator.js");
const types_js_1 = require("../../../base/common/types.js");
const files_js_1 = require("../../files/common/files.js");
const policy_js_1 = require("./policy.js");
function keysDiff(a, b) {
    const result = [];
    for (const key of new Set(iterator_js_1.Iterable.concat(a.keys(), b.keys()))) {
        if (a.get(key) !== b.get(key)) {
            result.push(key);
        }
    }
    return result;
}
class FilePolicyService extends policy_js_1.AbstractPolicyService {
    constructor(file, fileService, logService) {
        super();
        this.file = file;
        this.fileService = fileService;
        this.logService = logService;
        this.throttledDelayer = this._register(new async_js_1.ThrottledDelayer(500));
        const onDidChangePolicyFile = event_js_1.Event.filter(fileService.onDidFilesChange, e => e.affects(file));
        this._register(fileService.watch(file));
        this._register(onDidChangePolicyFile(() => this.throttledDelayer.trigger(() => this.refresh())));
    }
    async _updatePolicyDefinitions() {
        await this.refresh();
    }
    async read() {
        const policies = new Map();
        try {
            const content = await this.fileService.readFile(this.file);
            const raw = JSON.parse(content.value.toString());
            if (!(0, types_js_1.isObject)(raw)) {
                throw new Error('Policy file isn\'t a JSON object');
            }
            for (const key of Object.keys(raw)) {
                if (this.policyDefinitions[key]) {
                    policies.set(key, raw[key]);
                }
            }
        }
        catch (error) {
            if (error.fileOperationResult !== files_js_1.FileOperationResult.FILE_NOT_FOUND) {
                this.logService.error(`[FilePolicyService] Failed to read policies`, error);
            }
        }
        return policies;
    }
    async refresh() {
        const policies = await this.read();
        const diff = keysDiff(this.policies, policies);
        this.policies = policies;
        if (diff.length > 0) {
            this._onDidChange.fire(diff);
        }
    }
}
exports.FilePolicyService = FilePolicyService;
