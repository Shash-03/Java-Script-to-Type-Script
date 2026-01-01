"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiRelatedInformationService = void 0;
const async_js_1 = require("../../../../base/common/async.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const stopwatch_js_1 = require("../../../../base/common/stopwatch.js");
const aiRelatedInformation_js_1 = require("./aiRelatedInformation.js");
class AiRelatedInformationService {
    constructor(logService) {
        this.logService = logService;
        this._providers = new Map();
    }
    isEnabled() {
        return this._providers.size > 0;
    }
    registerAiRelatedInformationProvider(type, provider) {
        const providers = this._providers.get(type) ?? [];
        providers.push(provider);
        this._providers.set(type, providers);
        return {
            dispose: () => {
                const providers = this._providers.get(type) ?? [];
                const index = providers.indexOf(provider);
                if (index !== -1) {
                    providers.splice(index, 1);
                }
                if (providers.length === 0) {
                    this._providers.delete(type);
                }
            }
        };
    }
    async getRelatedInformation(query, types, token) {
        if (this._providers.size === 0) {
            throw new Error('No related information providers registered');
        }
        // get providers for each type
        const providers = [];
        for (const type of types) {
            const typeProviders = this._providers.get(type);
            if (typeProviders) {
                providers.push(...typeProviders);
            }
        }
        if (providers.length === 0) {
            throw new Error('No related information providers registered for the given types');
        }
        const stopwatch = stopwatch_js_1.StopWatch.create();
        const cancellablePromises = providers.map((provider) => {
            return (0, async_js_1.createCancelablePromise)(async (t) => {
                try {
                    const result = await provider.provideAiRelatedInformation(query, t);
                    // double filter just in case
                    return result.filter(r => types.includes(r.type));
                }
                catch (e) {
                    // logged in extension host
                }
                return [];
            });
        });
        try {
            const results = await (0, async_js_1.raceTimeout)(Promise.allSettled(cancellablePromises), AiRelatedInformationService.DEFAULT_TIMEOUT, () => {
                cancellablePromises.forEach(p => p.cancel());
                this.logService.warn('[AiRelatedInformationService]: Related information provider timed out');
            });
            if (!results) {
                return [];
            }
            const result = results
                .filter(r => r.status === 'fulfilled')
                .flatMap(r => r.value);
            return result;
        }
        finally {
            stopwatch.stop();
            this.logService.trace(`[AiRelatedInformationService]: getRelatedInformation took ${stopwatch.elapsed()}ms`);
        }
    }
}
exports.AiRelatedInformationService = AiRelatedInformationService;
AiRelatedInformationService.DEFAULT_TIMEOUT = 1000 * 10; // 10 seconds
(0, extensions_js_1.registerSingleton)(aiRelatedInformation_js_1.IAiRelatedInformationService, AiRelatedInformationService, extensions_js_1.InstantiationType.Delayed);
