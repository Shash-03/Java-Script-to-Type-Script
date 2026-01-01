"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const proxyIdentifier_js_1 = require("../../common/proxyIdentifier.js");
const rpcProtocol_js_1 = require("../../common/rpcProtocol.js");
suite('RPCProtocol', () => {
    let disposables;
    class MessagePassingProtocol {
        constructor() {
            this._onMessage = new event_js_1.Emitter();
            this.onMessage = this._onMessage.event;
        }
        setPair(other) {
            this._pair = other;
        }
        send(buffer) {
            Promise.resolve().then(() => {
                this._pair._onMessage.fire(buffer);
            });
        }
    }
    let delegate;
    let bProxy;
    class BClass {
        $m(a1, a2) {
            return Promise.resolve(delegate.call(null, a1, a2));
        }
    }
    setup(() => {
        disposables = new lifecycle_js_1.DisposableStore();
        const a_protocol = new MessagePassingProtocol();
        const b_protocol = new MessagePassingProtocol();
        a_protocol.setPair(b_protocol);
        b_protocol.setPair(a_protocol);
        const A = disposables.add(new rpcProtocol_js_1.RPCProtocol(a_protocol));
        const B = disposables.add(new rpcProtocol_js_1.RPCProtocol(b_protocol));
        const bIdentifier = new proxyIdentifier_js_1.ProxyIdentifier('bb');
        const bInstance = new BClass();
        B.set(bIdentifier, bInstance);
        bProxy = A.getProxy(bIdentifier);
    });
    teardown(() => {
        disposables.dispose();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('simple call', function (done) {
        delegate = (a1, a2) => a1 + a2;
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.strictEqual(res, 5);
            done(null);
        }, done);
    });
    test('simple call without result', function (done) {
        delegate = (a1, a2) => { };
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.strictEqual(res, undefined);
            done(null);
        }, done);
    });
    test('passing buffer as argument', function (done) {
        delegate = (a1, a2) => {
            assert_1.default.ok(a1 instanceof buffer_js_1.VSBuffer);
            return a1.buffer[a2];
        };
        const b = buffer_js_1.VSBuffer.alloc(4);
        b.buffer[0] = 1;
        b.buffer[1] = 2;
        b.buffer[2] = 3;
        b.buffer[3] = 4;
        bProxy.$m(b, 2).then((res) => {
            assert_1.default.strictEqual(res, 3);
            done(null);
        }, done);
    });
    test('returning a buffer', function (done) {
        delegate = (a1, a2) => {
            const b = buffer_js_1.VSBuffer.alloc(4);
            b.buffer[0] = 1;
            b.buffer[1] = 2;
            b.buffer[2] = 3;
            b.buffer[3] = 4;
            return b;
        };
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.ok(res instanceof buffer_js_1.VSBuffer);
            assert_1.default.strictEqual(res.buffer[0], 1);
            assert_1.default.strictEqual(res.buffer[1], 2);
            assert_1.default.strictEqual(res.buffer[2], 3);
            assert_1.default.strictEqual(res.buffer[3], 4);
            done(null);
        }, done);
    });
    test('cancelling a call via CancellationToken before', function (done) {
        delegate = (a1, a2) => a1 + a2;
        const p = bProxy.$m(4, cancellation_js_1.CancellationToken.Cancelled);
        p.then((res) => {
            assert_1.default.fail('should not receive result');
        }, (err) => {
            assert_1.default.ok(true);
            done(null);
        });
    });
    test('passing CancellationToken.None', function (done) {
        delegate = (a1, token) => {
            assert_1.default.ok(!!token);
            return a1 + 1;
        };
        bProxy.$m(4, cancellation_js_1.CancellationToken.None).then((res) => {
            assert_1.default.strictEqual(res, 5);
            done(null);
        }, done);
    });
    test('cancelling a call via CancellationToken quickly', function (done) {
        // this is an implementation which, when cancellation is triggered, will return 7
        delegate = (a1, token) => {
            return new Promise((resolve, reject) => {
                const disposable = token.onCancellationRequested((e) => {
                    disposable.dispose();
                    resolve(7);
                });
            });
        };
        const tokenSource = new cancellation_js_1.CancellationTokenSource();
        const p = bProxy.$m(4, tokenSource.token);
        p.then((res) => {
            assert_1.default.strictEqual(res, 7);
        }, (err) => {
            assert_1.default.fail('should not receive error');
        }).finally(done);
        tokenSource.cancel();
    });
    test('throwing an error', function (done) {
        delegate = (a1, a2) => {
            throw new Error(`nope`);
        };
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.fail('unexpected');
        }, (err) => {
            assert_1.default.strictEqual(err.message, 'nope');
        }).finally(done);
    });
    test('error promise', function (done) {
        delegate = (a1, a2) => {
            return Promise.reject(undefined);
        };
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.fail('unexpected');
        }, (err) => {
            assert_1.default.strictEqual(err, undefined);
        }).finally(done);
    });
    test('issue #60450: Converting circular structure to JSON', function (done) {
        delegate = (a1, a2) => {
            // eslint-disable-next-line local/code-no-any-casts
            const circular = {};
            circular.self = circular;
            return circular;
        };
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.strictEqual(res, null);
        }, (err) => {
            assert_1.default.fail('unexpected');
        }).finally(done);
    });
    test('issue #72798: null errors are hard to digest', function (done) {
        delegate = (a1, a2) => {
            // eslint-disable-next-line no-throw-literal
            throw { 'what': 'what' };
        };
        bProxy.$m(4, 1).then((res) => {
            assert_1.default.fail('unexpected');
        }, (err) => {
            assert_1.default.strictEqual(err.what, 'what');
        }).finally(done);
    });
    test('undefined arguments arrive as null', function () {
        delegate = (a1, a2) => {
            assert_1.default.strictEqual(typeof a1, 'undefined');
            assert_1.default.strictEqual(a2, null);
            return 7;
        };
        return bProxy.$m(undefined, null).then((res) => {
            assert_1.default.strictEqual(res, 7);
        });
    });
    test('issue #81424: SerializeRequest should throw if an argument can not be serialized', () => {
        const badObject = {};
        // eslint-disable-next-line local/code-no-any-casts
        badObject.loop = badObject;
        assert_1.default.throws(() => {
            bProxy.$m(badObject, '2');
        });
    });
    test('SerializableObjectWithBuffers is correctly transfered', function (done) {
        delegate = (a1, a2) => {
            return new proxyIdentifier_js_1.SerializableObjectWithBuffers({ string: a1.value.string + ' world', buff: a1.value.buff });
        };
        const b = buffer_js_1.VSBuffer.alloc(4);
        b.buffer[0] = 1;
        b.buffer[1] = 2;
        b.buffer[2] = 3;
        b.buffer[3] = 4;
        bProxy.$m(new proxyIdentifier_js_1.SerializableObjectWithBuffers({ string: 'hello', buff: b }), undefined).then((res) => {
            assert_1.default.ok(res instanceof proxyIdentifier_js_1.SerializableObjectWithBuffers);
            assert_1.default.strictEqual(res.value.string, 'hello world');
            assert_1.default.ok(res.value.buff instanceof buffer_js_1.VSBuffer);
            const bufferValues = Array.from(res.value.buff.buffer);
            assert_1.default.strictEqual(bufferValues[0], 1);
            assert_1.default.strictEqual(bufferValues[1], 2);
            assert_1.default.strictEqual(bufferValues[2], 3);
            assert_1.default.strictEqual(bufferValues[3], 4);
            done(null);
        }, done);
    });
});
