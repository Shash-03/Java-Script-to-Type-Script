// @strict: true
// @exactOptionalPropertyTypes: true, false
// @lib: esnext
// @noEmit: true
function mapAsyncIterable(iterable, callback) {
    const iterator = iterable[Symbol.asyncIterator]();
    async function mapResult(result) {
        if (result.done) {
            return result;
        }
        try {
            return { value: await callback(result.value), done: false };
        }
        catch (error) {
            if (typeof iterator.return === "function") {
                try {
                    await iterator.return();
                }
                catch (_e) { }
            }
            throw error;
        }
    }
    return {
        async next() {
            return mapResult(await iterator.next());
        },
        async return(value) {
            return typeof iterator.return === "function"
                ? mapResult(await iterator.return(value))
                : { value: undefined, done: true };
        },
        async throw(error) {
            if (typeof iterator.throw === "function") {
                return mapResult(await iterator.throw(error));
            }
            throw error;
        },
        [Symbol.asyncIterator]() {
            return this;
        },
        async [Symbol.asyncDispose]() {
            await this.return(undefined);
        }
    };
}
const items = [1, 2, 3];
const iterable = {
    [Symbol.asyncIterator]() {
        return this;
    },
    next() {
        const value = items[0];
        items.shift();
        return Promise.resolve({
            done: items.length === 0,
            value,
        });
    },
};
const doubles = mapAsyncIterable(iterable, (x) => x + x);
