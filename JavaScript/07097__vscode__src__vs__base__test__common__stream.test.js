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
const async_js_1 = require("../../common/async.js");
const utils_js_1 = require("./utils.js");
const buffer_js_1 = require("../../common/buffer.js");
const cancellation_js_1 = require("../../common/cancellation.js");
const stream_js_1 = require("../../common/stream.js");
suite('Stream', () => {
    test('isReadable', () => {
        assert_1.default.ok(!(0, stream_js_1.isReadable)(undefined));
        assert_1.default.ok(!(0, stream_js_1.isReadable)(Object.create(null)));
        assert_1.default.ok((0, stream_js_1.isReadable)((0, buffer_js_1.bufferToReadable)(buffer_js_1.VSBuffer.fromString(''))));
    });
    test('isReadableStream', () => {
        assert_1.default.ok(!(0, stream_js_1.isReadableStream)(undefined));
        assert_1.default.ok(!(0, stream_js_1.isReadableStream)(Object.create(null)));
        assert_1.default.ok((0, stream_js_1.isReadableStream)((0, stream_js_1.newWriteableStream)(d => d)));
    });
    test('isReadableBufferedStream', async () => {
        assert_1.default.ok(!(0, stream_js_1.isReadableBufferedStream)(Object.create(null)));
        const stream = (0, stream_js_1.newWriteableStream)(d => d);
        stream.end();
        const bufferedStream = await (0, stream_js_1.peekStream)(stream, 1);
        assert_1.default.ok((0, stream_js_1.isReadableBufferedStream)(bufferedStream));
    });
    test('WriteableStream - basics', () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        let error = false;
        stream.on('error', e => {
            error = true;
        });
        let end = false;
        stream.on('end', () => {
            end = true;
        });
        stream.write('Hello');
        const chunks = [];
        stream.on('data', data => {
            chunks.push(data);
        });
        assert_1.default.strictEqual(chunks[0], 'Hello');
        stream.write('World');
        assert_1.default.strictEqual(chunks[1], 'World');
        assert_1.default.strictEqual(error, false);
        assert_1.default.strictEqual(end, false);
        stream.pause();
        stream.write('1');
        stream.write('2');
        stream.write('3');
        assert_1.default.strictEqual(chunks.length, 2);
        stream.resume();
        assert_1.default.strictEqual(chunks.length, 3);
        assert_1.default.strictEqual(chunks[2], '1,2,3');
        stream.error(new Error());
        assert_1.default.strictEqual(error, true);
        error = false;
        stream.error(new Error());
        assert_1.default.strictEqual(error, true);
        stream.end('Final Bit');
        assert_1.default.strictEqual(chunks.length, 4);
        assert_1.default.strictEqual(chunks[3], 'Final Bit');
        assert_1.default.strictEqual(end, true);
        stream.destroy();
        stream.write('Unexpected');
        assert_1.default.strictEqual(chunks.length, 4);
    });
    test('stream with non-reducible messages', () => {
        /**
         * A complex object that cannot be reduced to a single object.
         */
        class TestMessage {
            constructor(value) {
                this.value = value;
            }
        }
        const stream = (0, stream_js_1.newWriteableStream)(null);
        let error = false;
        stream.on('error', e => {
            error = true;
        });
        let end = false;
        stream.on('end', () => {
            end = true;
        });
        stream.write(new TestMessage('Hello'));
        const chunks = [];
        stream.on('data', data => {
            chunks.push(data);
        });
        (0, assert_1.default)(chunks[0] instanceof TestMessage, 'Message `0` must be an instance of `TestMessage`.');
        assert_1.default.strictEqual(chunks[0].value, 'Hello');
        stream.write(new TestMessage('World'));
        (0, assert_1.default)(chunks[1] instanceof TestMessage, 'Message `1` must be an instance of `TestMessage`.');
        assert_1.default.strictEqual(chunks[1].value, 'World');
        assert_1.default.strictEqual(error, false);
        assert_1.default.strictEqual(end, false);
        stream.pause();
        stream.write(new TestMessage('1'));
        stream.write(new TestMessage('2'));
        stream.write(new TestMessage('3'));
        assert_1.default.strictEqual(chunks.length, 2);
        stream.resume();
        assert_1.default.strictEqual(chunks.length, 5);
        (0, assert_1.default)(chunks[2] instanceof TestMessage, 'Message `2` must be an instance of `TestMessage`.');
        assert_1.default.strictEqual(chunks[2].value, '1');
        (0, assert_1.default)(chunks[3] instanceof TestMessage, 'Message `3` must be an instance of `TestMessage`.');
        assert_1.default.strictEqual(chunks[3].value, '2');
        (0, assert_1.default)(chunks[4] instanceof TestMessage, 'Message `4` must be an instance of `TestMessage`.');
        assert_1.default.strictEqual(chunks[4].value, '3');
        stream.error(new Error());
        assert_1.default.strictEqual(error, true);
        error = false;
        stream.error(new Error());
        assert_1.default.strictEqual(error, true);
        stream.end(new TestMessage('Final Bit'));
        assert_1.default.strictEqual(chunks.length, 6);
        (0, assert_1.default)(chunks[5] instanceof TestMessage, 'Message `5` must be an instance of `TestMessage`.');
        assert_1.default.strictEqual(chunks[5].value, 'Final Bit');
        assert_1.default.strictEqual(end, true);
        stream.destroy();
        stream.write(new TestMessage('Unexpected'));
        assert_1.default.strictEqual(chunks.length, 6);
    });
    test('WriteableStream - end with empty string works', async () => {
        const reducer = (strings) => strings.length > 0 ? strings.join() : 'error';
        const stream = (0, stream_js_1.newWriteableStream)(reducer);
        stream.end('');
        const result = await (0, stream_js_1.consumeStream)(stream, reducer);
        assert_1.default.strictEqual(result, '');
    });
    test('WriteableStream - end with error works', async () => {
        const reducer = (errors) => errors[0];
        const stream = (0, stream_js_1.newWriteableStream)(reducer);
        stream.end(new Error('error'));
        const result = await (0, stream_js_1.consumeStream)(stream, reducer);
        assert_1.default.ok(result instanceof Error);
    });
    test('WriteableStream - removeListener', () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        let error = false;
        const errorListener = (e) => {
            error = true;
        };
        stream.on('error', errorListener);
        let data = false;
        const dataListener = () => {
            data = true;
        };
        stream.on('data', dataListener);
        stream.write('Hello');
        assert_1.default.strictEqual(data, true);
        data = false;
        stream.removeListener('data', dataListener);
        stream.write('World');
        assert_1.default.strictEqual(data, false);
        stream.error(new Error());
        assert_1.default.strictEqual(error, true);
        error = false;
        stream.removeListener('error', errorListener);
        // always leave at least one error listener to streams to avoid unexpected errors during test running
        stream.on('error', () => { });
        stream.error(new Error());
        assert_1.default.strictEqual(error, false);
    });
    test('WriteableStream - highWaterMark', async () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join(), { highWaterMark: 3 });
        let res = stream.write('1');
        assert_1.default.ok(!res);
        res = stream.write('2');
        assert_1.default.ok(!res);
        res = stream.write('3');
        assert_1.default.ok(!res);
        const promise1 = stream.write('4');
        assert_1.default.ok(promise1 instanceof Promise);
        const promise2 = stream.write('5');
        assert_1.default.ok(promise2 instanceof Promise);
        let drained1 = false;
        (async () => {
            await promise1;
            drained1 = true;
        })();
        let drained2 = false;
        (async () => {
            await promise2;
            drained2 = true;
        })();
        let data = undefined;
        stream.on('data', chunk => {
            data = chunk;
        });
        assert_1.default.ok(data);
        await (0, async_js_1.timeout)(0);
        assert_1.default.strictEqual(drained1, true);
        assert_1.default.strictEqual(drained2, true);
    });
    test('consumeReadable', () => {
        const readable = arrayToReadable(['1', '2', '3', '4', '5']);
        const consumed = (0, stream_js_1.consumeReadable)(readable, strings => strings.join());
        assert_1.default.strictEqual(consumed, '1,2,3,4,5');
    });
    test('peekReadable', () => {
        for (let i = 0; i < 5; i++) {
            const readable = arrayToReadable(['1', '2', '3', '4', '5']);
            const consumedOrReadable = (0, stream_js_1.peekReadable)(readable, strings => strings.join(), i);
            if (typeof consumedOrReadable === 'string') {
                assert_1.default.fail('Unexpected result');
            }
            else {
                const consumed = (0, stream_js_1.consumeReadable)(consumedOrReadable, strings => strings.join());
                assert_1.default.strictEqual(consumed, '1,2,3,4,5');
            }
        }
        let readable = arrayToReadable(['1', '2', '3', '4', '5']);
        let consumedOrReadable = (0, stream_js_1.peekReadable)(readable, strings => strings.join(), 5);
        assert_1.default.strictEqual(consumedOrReadable, '1,2,3,4,5');
        readable = arrayToReadable(['1', '2', '3', '4', '5']);
        consumedOrReadable = (0, stream_js_1.peekReadable)(readable, strings => strings.join(), 6);
        assert_1.default.strictEqual(consumedOrReadable, '1,2,3,4,5');
    });
    test('peekReadable - error handling', async () => {
        // 0 Chunks
        let stream = (0, stream_js_1.newWriteableStream)(data => data);
        let error = undefined;
        let promise = (async () => {
            try {
                await (0, stream_js_1.peekStream)(stream, 1);
            }
            catch (err) {
                error = err;
            }
        })();
        stream.error(new Error());
        await promise;
        assert_1.default.ok(error);
        // 1 Chunk
        stream = (0, stream_js_1.newWriteableStream)(data => data);
        error = undefined;
        promise = (async () => {
            try {
                await (0, stream_js_1.peekStream)(stream, 1);
            }
            catch (err) {
                error = err;
            }
        })();
        stream.write('foo');
        stream.error(new Error());
        await promise;
        assert_1.default.ok(error);
        // 2 Chunks
        stream = (0, stream_js_1.newWriteableStream)(data => data);
        error = undefined;
        promise = (async () => {
            try {
                await (0, stream_js_1.peekStream)(stream, 1);
            }
            catch (err) {
                error = err;
            }
        })();
        stream.write('foo');
        stream.write('bar');
        stream.error(new Error());
        await promise;
        assert_1.default.ok(!error);
        stream.on('error', err => error = err);
        stream.on('data', chunk => { });
        assert_1.default.ok(error);
    });
    function arrayToReadable(array) {
        return {
            read: () => array.shift() || null
        };
    }
    function readableToStream(readable) {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        // Simulate async behavior
        setTimeout(() => {
            let chunk = null;
            while ((chunk = readable.read()) !== null) {
                stream.write(chunk);
            }
            stream.end();
        }, 0);
        return stream;
    }
    test('consumeStream', async () => {
        const stream = readableToStream(arrayToReadable(['1', '2', '3', '4', '5']));
        const consumed = await (0, stream_js_1.consumeStream)(stream, strings => strings.join());
        assert_1.default.strictEqual(consumed, '1,2,3,4,5');
    });
    test('consumeStream - without reducer', async () => {
        const stream = readableToStream(arrayToReadable(['1', '2', '3', '4', '5']));
        const consumed = await (0, stream_js_1.consumeStream)(stream);
        assert_1.default.strictEqual(consumed, undefined);
    });
    test('consumeStream - without reducer and error', async () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        stream.error(new Error());
        const consumed = await (0, stream_js_1.consumeStream)(stream);
        assert_1.default.strictEqual(consumed, undefined);
    });
    test('listenStream', () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        let error = false;
        let end = false;
        let data = '';
        (0, stream_js_1.listenStream)(stream, {
            onData: d => {
                data = d;
            },
            onError: e => {
                error = true;
            },
            onEnd: () => {
                end = true;
            }
        });
        stream.write('Hello');
        assert_1.default.strictEqual(data, 'Hello');
        stream.write('World');
        assert_1.default.strictEqual(data, 'World');
        assert_1.default.strictEqual(error, false);
        assert_1.default.strictEqual(end, false);
        stream.error(new Error());
        assert_1.default.strictEqual(error, true);
        stream.end('Final Bit');
        assert_1.default.strictEqual(end, true);
    });
    test('listenStream - cancellation', () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        let error = false;
        let end = false;
        let data = '';
        const cts = new cancellation_js_1.CancellationTokenSource();
        (0, stream_js_1.listenStream)(stream, {
            onData: d => {
                data = d;
            },
            onError: e => {
                error = true;
            },
            onEnd: () => {
                end = true;
            }
        }, cts.token);
        cts.cancel();
        stream.write('Hello');
        assert_1.default.strictEqual(data, '');
        stream.write('World');
        assert_1.default.strictEqual(data, '');
        stream.error(new Error());
        assert_1.default.strictEqual(error, false);
        stream.end('Final Bit');
        assert_1.default.strictEqual(end, false);
    });
    test('peekStream', async () => {
        for (let i = 0; i < 5; i++) {
            const stream = readableToStream(arrayToReadable(['1', '2', '3', '4', '5']));
            const result = await (0, stream_js_1.peekStream)(stream, i);
            assert_1.default.strictEqual(stream, result.stream);
            if (result.ended) {
                assert_1.default.fail('Unexpected result, stream should not have ended yet');
            }
            else {
                assert_1.default.strictEqual(result.buffer.length, i + 1, `maxChunks: ${i}`);
                const additionalResult = [];
                await (0, stream_js_1.consumeStream)(stream, strings => {
                    additionalResult.push(...strings);
                    return strings.join();
                });
                assert_1.default.strictEqual([...result.buffer, ...additionalResult].join(), '1,2,3,4,5');
            }
        }
        let stream = readableToStream(arrayToReadable(['1', '2', '3', '4', '5']));
        let result = await (0, stream_js_1.peekStream)(stream, 5);
        assert_1.default.strictEqual(stream, result.stream);
        assert_1.default.strictEqual(result.buffer.join(), '1,2,3,4,5');
        assert_1.default.strictEqual(result.ended, true);
        stream = readableToStream(arrayToReadable(['1', '2', '3', '4', '5']));
        result = await (0, stream_js_1.peekStream)(stream, 6);
        assert_1.default.strictEqual(stream, result.stream);
        assert_1.default.strictEqual(result.buffer.join(), '1,2,3,4,5');
        assert_1.default.strictEqual(result.ended, true);
    });
    test('toStream', async () => {
        const stream = (0, stream_js_1.toStream)('1,2,3,4,5', strings => strings.join());
        const consumed = await (0, stream_js_1.consumeStream)(stream, strings => strings.join());
        assert_1.default.strictEqual(consumed, '1,2,3,4,5');
    });
    test('toReadable', async () => {
        const readable = (0, stream_js_1.toReadable)('1,2,3,4,5');
        const consumed = (0, stream_js_1.consumeReadable)(readable, strings => strings.join());
        assert_1.default.strictEqual(consumed, '1,2,3,4,5');
    });
    test('transform', async () => {
        const source = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        const result = (0, stream_js_1.transform)(source, { data: string => string + string }, strings => strings.join());
        // Simulate async behavior
        setTimeout(() => {
            source.write('1');
            source.write('2');
            source.write('3');
            source.write('4');
            source.end('5');
        }, 0);
        const consumed = await (0, stream_js_1.consumeStream)(result, strings => strings.join());
        assert_1.default.strictEqual(consumed, '11,22,33,44,55');
    });
    test('events are delivered even if a listener is removed during delivery', () => {
        const stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        let listener1Called = false;
        let listener2Called = false;
        const listener1 = () => { stream.removeListener('end', listener1); listener1Called = true; };
        const listener2 = () => { listener2Called = true; };
        stream.on('end', listener1);
        stream.on('end', listener2);
        stream.on('data', () => { });
        stream.end('');
        assert_1.default.strictEqual(listener1Called, true);
        assert_1.default.strictEqual(listener2Called, true);
    });
    test('prefixedReadable', () => {
        // Basic
        let readable = (0, stream_js_1.prefixedReadable)('1,2', arrayToReadable(['3', '4', '5']), val => val.join(','));
        assert_1.default.strictEqual((0, stream_js_1.consumeReadable)(readable, val => val.join(',')), '1,2,3,4,5');
        // Empty
        readable = (0, stream_js_1.prefixedReadable)('empty', arrayToReadable([]), val => val.join(','));
        assert_1.default.strictEqual((0, stream_js_1.consumeReadable)(readable, val => val.join(',')), 'empty');
    });
    test('prefixedStream', async () => {
        // Basic
        let stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        stream.write('3');
        stream.write('4');
        stream.write('5');
        stream.end();
        let prefixStream = (0, stream_js_1.prefixedStream)('1,2', stream, val => val.join(','));
        assert_1.default.strictEqual(await (0, stream_js_1.consumeStream)(prefixStream, val => val.join(',')), '1,2,3,4,5');
        // Empty
        stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        stream.end();
        prefixStream = (0, stream_js_1.prefixedStream)('1,2', stream, val => val.join(','));
        assert_1.default.strictEqual(await (0, stream_js_1.consumeStream)(prefixStream, val => val.join(',')), '1,2');
        // Error
        stream = (0, stream_js_1.newWriteableStream)(strings => strings.join());
        stream.error(new Error('fail'));
        prefixStream = (0, stream_js_1.prefixedStream)('error', stream, val => val.join(','));
        let error;
        try {
            await (0, stream_js_1.consumeStream)(prefixStream, val => val.join(','));
        }
        catch (e) {
            error = e;
        }
        assert_1.default.ok(error);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
