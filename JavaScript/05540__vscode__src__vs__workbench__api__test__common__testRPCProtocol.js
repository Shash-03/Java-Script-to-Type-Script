"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestRPCProtocol = void 0;
exports.SingleProxyRPCProtocol = SingleProxyRPCProtocol;
exports.AnyCallRPCProtocol = AnyCallRPCProtocol;
const async_js_1 = require("../../../../base/common/async.js");
const charCode_js_1 = require("../../../../base/common/charCode.js");
const extensionHostKind_js_1 = require("../../../services/extensions/common/extensionHostKind.js");
const proxyIdentifier_js_1 = require("../../../services/extensions/common/proxyIdentifier.js");
const rpcProtocol_js_1 = require("../../../services/extensions/common/rpcProtocol.js");
function SingleProxyRPCProtocol(thing) {
    return {
        _serviceBrand: undefined,
        remoteAuthority: null,
        getProxy() {
            return thing;
        },
        set(identifier, value) {
            return value;
        },
        dispose: undefined,
        assertRegistered: undefined,
        drain: undefined,
        extensionHostKind: extensionHostKind_js_1.ExtensionHostKind.LocalProcess
    };
}
/** Makes a fake {@link SingleProxyRPCProtocol} on which any method can be called */
function AnyCallRPCProtocol(useCalls) {
    return SingleProxyRPCProtocol(new Proxy({}, {
        get(_target, prop) {
            if (useCalls && prop in useCalls) {
                // eslint-disable-next-line local/code-no-any-casts
                return useCalls[prop];
            }
            return () => Promise.resolve(undefined);
        }
    }));
}
class TestRPCProtocol {
    constructor() {
        this.remoteAuthority = null;
        this.extensionHostKind = extensionHostKind_js_1.ExtensionHostKind.LocalProcess;
        this._callCountValue = 0;
        this._locals = Object.create(null);
        this._proxies = Object.create(null);
    }
    drain() {
        return Promise.resolve();
    }
    get _callCount() {
        return this._callCountValue;
    }
    set _callCount(value) {
        this._callCountValue = value;
        if (this._callCountValue === 0) {
            this._completeIdle?.();
            this._idle = undefined;
        }
    }
    sync() {
        return new Promise((c) => {
            setTimeout(c, 0);
        }).then(() => {
            if (this._callCount === 0) {
                return undefined;
            }
            if (!this._idle) {
                this._idle = new Promise((c, e) => {
                    this._completeIdle = c;
                });
            }
            return this._idle;
        });
    }
    getProxy(identifier) {
        if (!this._proxies[identifier.sid]) {
            this._proxies[identifier.sid] = this._createProxy(identifier.sid);
        }
        return this._proxies[identifier.sid];
    }
    _createProxy(proxyId) {
        const handler = {
            get: (target, name) => {
                if (typeof name === 'string' && !target[name] && name.charCodeAt(0) === charCode_js_1.CharCode.DollarSign) {
                    target[name] = (...myArgs) => {
                        return this._remoteCall(proxyId, name, myArgs);
                    };
                }
                return target[name];
            }
        };
        return new Proxy(Object.create(null), handler);
    }
    set(identifier, value) {
        this._locals[identifier.sid] = value;
        return value;
    }
    _remoteCall(proxyId, path, args) {
        this._callCount++;
        return new Promise((c) => {
            setTimeout(c, 0);
        }).then(() => {
            const instance = this._locals[proxyId];
            // pretend the args went over the wire... (invoke .toJSON on objects...)
            const wireArgs = simulateWireTransfer(args);
            let p;
            try {
                const result = instance[path].apply(instance, wireArgs);
                p = (0, async_js_1.isThenable)(result) ? result : Promise.resolve(result);
            }
            catch (err) {
                p = Promise.reject(err);
            }
            return p.then(result => {
                this._callCount--;
                // pretend the result went over the wire... (invoke .toJSON on objects...)
                const wireResult = simulateWireTransfer(result);
                return wireResult;
            }, err => {
                this._callCount--;
                return Promise.reject(err);
            });
        });
    }
    dispose() { }
    assertRegistered(identifiers) {
        throw new Error('Not implemented!');
    }
}
exports.TestRPCProtocol = TestRPCProtocol;
function simulateWireTransfer(obj) {
    if (!obj) {
        return obj;
    }
    if (Array.isArray(obj)) {
        // eslint-disable-next-line local/code-no-any-casts
        return obj.map(simulateWireTransfer);
    }
    if (obj instanceof proxyIdentifier_js_1.SerializableObjectWithBuffers) {
        const { jsonString, referencedBuffers } = (0, rpcProtocol_js_1.stringifyJsonWithBufferRefs)(obj);
        return (0, rpcProtocol_js_1.parseJsonAndRestoreBufferRefs)(jsonString, referencedBuffers, null);
    }
    else {
        return JSON.parse(JSON.stringify(obj));
    }
}
