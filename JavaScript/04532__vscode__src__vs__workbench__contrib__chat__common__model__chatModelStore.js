"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatModelStore = void 0;
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
class ChatModelStore extends lifecycle_js_1.ReferenceCollection {
    constructor(delegate, logService) {
        super();
        this.delegate = delegate;
        this.logService = logService;
        this._store = new lifecycle_js_1.DisposableStore();
        this._models = new observable_js_1.ObservableMap();
        this._modelsToDispose = new Set();
        this._pendingDisposals = new Set();
        this._onDidDisposeModel = this._store.add(new event_js_1.Emitter());
        this.onDidDisposeModel = this._onDidDisposeModel.event;
    }
    get observable() {
        return this._models.observable;
    }
    values() {
        return this._models.values();
    }
    /**
     * Get a ChatModel directly without acquiring a reference.
     */
    get(uri) {
        return this._models.get(this.toKey(uri));
    }
    has(uri) {
        return this._models.has(this.toKey(uri));
    }
    acquireExisting(uri) {
        const key = this.toKey(uri);
        if (!this._models.has(key)) {
            return undefined;
        }
        return this.acquire(key);
    }
    acquireOrCreate(props) {
        return this.acquire(this.toKey(props.sessionResource), props);
    }
    createReferencedObject(key, props) {
        this._modelsToDispose.delete(key);
        const existingModel = this._models.get(key);
        if (existingModel) {
            return existingModel;
        }
        if (!props) {
            throw new Error(`No start session props provided for chat session ${key}`);
        }
        this.logService.trace(`Creating chat session ${key}`);
        const model = this.delegate.createModel(props);
        if (model.sessionResource.toString() !== key) {
            throw new Error(`Chat session key mismatch for ${key}`);
        }
        this._models.set(key, model);
        return model;
    }
    destroyReferencedObject(key, object) {
        this._modelsToDispose.add(key);
        const promise = this.doDestroyReferencedObject(key, object);
        this._pendingDisposals.add(promise);
        promise.finally(() => {
            this._pendingDisposals.delete(promise);
        });
    }
    async doDestroyReferencedObject(key, object) {
        try {
            await this.delegate.willDisposeModel(object);
        }
        catch (error) {
            this.logService.error(error);
        }
        finally {
            if (this._modelsToDispose.has(key)) {
                this.logService.trace(`Disposing chat session ${key}`);
                this._models.delete(key);
                this._onDidDisposeModel.fire(object);
                object.dispose();
            }
            this._modelsToDispose.delete(key);
        }
    }
    /**
     * For test use only
     */
    async waitForModelDisposals() {
        await Promise.all(this._pendingDisposals);
    }
    toKey(uri) {
        return uri.toString();
    }
    dispose() {
        this._store.dispose();
        this._models.forEach(model => model.dispose());
    }
}
exports.ChatModelStore = ChatModelStore;
