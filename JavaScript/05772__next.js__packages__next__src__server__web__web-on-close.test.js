"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const detached_promise_1 = require("../../lib/detached-promise");
const web_on_close_1 = require("./web-on-close");
describe('trackStreamConsumed', () => {
    it('calls onEnd when the stream finishes', async () => {
        const endPromise = new detached_promise_1.DetachedPromise();
        const onEnd = jest.fn(endPromise.resolve);
        const { stream: inputStream, controller } = readableStreamWithController();
        const trackedStream = (0, web_on_close_1.trackStreamConsumed)(inputStream, onEnd);
        const reader = trackedStream.getReader();
        controller.enqueue('one');
        controller.enqueue('two');
        await reader.read();
        await reader.read();
        expect(onEnd).not.toHaveBeenCalled();
        controller.close();
        await expect(reader.read()).resolves.toEqual({
            done: true,
            value: undefined,
        });
        await endPromise.promise;
        expect(onEnd).toHaveBeenCalledTimes(1);
    });
    it('calls onEnd when the stream errors', async () => {
        const endPromise = new detached_promise_1.DetachedPromise();
        const onEnd = jest.fn(endPromise.resolve);
        const { stream: inputStream, controller } = readableStreamWithController();
        const trackedStream = (0, web_on_close_1.trackStreamConsumed)(inputStream, onEnd);
        const reader = trackedStream.getReader();
        controller.enqueue('one');
        controller.enqueue('two');
        await reader.read();
        await reader.read();
        expect(onEnd).not.toHaveBeenCalled();
        const error = new Error('kaboom');
        controller.error(error);
        // if the underlying stream errors, we should error as well
        await expect(reader.read()).rejects.toThrow(error);
        await endPromise.promise;
        expect(onEnd).toHaveBeenCalledTimes(1);
    });
    it('calls onEnd when the stream is cancelled', async () => {
        const endPromise = new detached_promise_1.DetachedPromise();
        const onEnd = jest.fn(endPromise.resolve);
        const cancelledPromise = new detached_promise_1.DetachedPromise();
        const onCancel = jest.fn(cancelledPromise.resolve);
        const { stream: inputStream, controller } = readableStreamWithController(onCancel);
        const trackedStream = (0, web_on_close_1.trackStreamConsumed)(inputStream, onEnd);
        const reader = trackedStream.getReader();
        controller.enqueue('one');
        controller.enqueue('two');
        await reader.read();
        await reader.read();
        expect(onEnd).not.toHaveBeenCalled();
        const cancellationReason = new Error('cancelled');
        await reader.cancel(cancellationReason);
        // from a reader's perspective, a cancelled stream behaves like it's done
        // (which is a bit weird honestly?)
        await expect(reader.read()).resolves.toEqual({
            done: true,
            value: undefined,
        });
        await endPromise.promise;
        expect(onEnd).toHaveBeenCalledTimes(1);
        //  the cancellation should propagate to back to the underlying stream
        await cancelledPromise.promise;
        expect(onCancel).toHaveBeenCalledWith(cancellationReason);
    });
});
function readableStreamWithController(onCancel) {
    let controller = undefined;
    const stream = new ReadableStream({
        start(_controller) {
            controller = _controller;
        },
        cancel(reason) {
            onCancel?.(reason);
        },
    });
    return { controller, stream };
}
