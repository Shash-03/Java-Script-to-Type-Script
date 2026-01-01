"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const test_util_ts_1 = require("./test_util.ts");
Deno.test(function urlSearchParamsWithMultipleSpaces() {
    const init = { str: "this string has spaces in it" };
    const searchParams = new URLSearchParams(init).toString();
    (0, test_util_ts_1.assertEquals)(searchParams, "str=this+string+has+spaces+in+it");
});
Deno.test(function urlSearchParamsWithExclamation() {
    const init = [
        ["str", "hello, world!"],
    ];
    const searchParams = new URLSearchParams(init).toString();
    (0, test_util_ts_1.assertEquals)(searchParams, "str=hello%2C+world%21");
});
Deno.test(function urlSearchParamsWithQuotes() {
    const init = [
        ["str", "'hello world'"],
    ];
    const searchParams = new URLSearchParams(init).toString();
    (0, test_util_ts_1.assertEquals)(searchParams, "str=%27hello+world%27");
});
Deno.test(function urlSearchParamsWithBracket() {
    const init = [
        ["str", "(hello world)"],
    ];
    const searchParams = new URLSearchParams(init).toString();
    (0, test_util_ts_1.assertEquals)(searchParams, "str=%28hello+world%29");
});
Deno.test(function urlSearchParamsWithTilde() {
    const init = [
        ["str", "hello~world"],
    ];
    const searchParams = new URLSearchParams(init).toString();
    (0, test_util_ts_1.assertEquals)(searchParams, "str=hello%7Eworld");
});
Deno.test(function urlSearchParamsInitString() {
    const init = "c=4&a=2&b=3&%C3%A1=1";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assert)(init === searchParams.toString(), "The init query string does not match");
});
Deno.test(function urlSearchParamsInitStringWithPlusCharacter() {
    let params = new URLSearchParams("q=a+b");
    (0, test_util_ts_1.assertEquals)(params.toString(), "q=a+b");
    (0, test_util_ts_1.assertEquals)(params.get("q"), "a b");
    params = new URLSearchParams("q=a+b+c");
    (0, test_util_ts_1.assertEquals)(params.toString(), "q=a+b+c");
    (0, test_util_ts_1.assertEquals)(params.get("q"), "a b c");
});
Deno.test(function urlSearchParamsInitStringWithMalformedParams() {
    // These test cases are copied from Web Platform Tests
    // https://github.com/web-platform-tests/wpt/blob/54c6d64/url/urlsearchparams-constructor.any.js#L60-L80
    let params = new URLSearchParams("id=0&value=%");
    (0, test_util_ts_1.assert)(params != null, "constructor returned non-null value.");
    (0, test_util_ts_1.assert)(params.has("id"), 'Search params object has name "id"');
    (0, test_util_ts_1.assert)(params.has("value"), 'Search params object has name "value"');
    (0, test_util_ts_1.assertEquals)(params.get("id"), "0");
    (0, test_util_ts_1.assertEquals)(params.get("value"), "%");
    params = new URLSearchParams("b=%2sf%2a");
    (0, test_util_ts_1.assert)(params != null, "constructor returned non-null value.");
    (0, test_util_ts_1.assert)(params.has("b"), 'Search params object has name "b"');
    (0, test_util_ts_1.assertEquals)(params.get("b"), "%2sf*");
    params = new URLSearchParams("b=%2%2af%2a");
    (0, test_util_ts_1.assert)(params != null, "constructor returned non-null value.");
    (0, test_util_ts_1.assert)(params.has("b"), 'Search params object has name "b"');
    (0, test_util_ts_1.assertEquals)(params.get("b"), "%2*f*");
    params = new URLSearchParams("b=%%2a");
    (0, test_util_ts_1.assert)(params != null, "constructor returned non-null value.");
    (0, test_util_ts_1.assert)(params.has("b"), 'Search params object has name "b"');
    (0, test_util_ts_1.assertEquals)(params.get("b"), "%*");
});
Deno.test(function urlSearchParamsInitIterable() {
    const init = [
        ["a", "54"],
        ["b", "true"],
    ];
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=54&b=true");
});
Deno.test(function urlSearchParamsInitRecord() {
    const init = { a: "54", b: "true" };
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=54&b=true");
});
Deno.test(function urlSearchParamsInit() {
    const params1 = new URLSearchParams("a=b");
    (0, test_util_ts_1.assertEquals)(params1.toString(), "a=b");
    const params2 = new URLSearchParams(params1);
    (0, test_util_ts_1.assertEquals)(params2.toString(), "a=b");
});
Deno.test(function urlSearchParamsAppendSuccess() {
    const searchParams = new URLSearchParams();
    searchParams.append("a", "true");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=true");
});
Deno.test(function urlSearchParamsDeleteSuccess() {
    const init = "a=54&b=true";
    const searchParams = new URLSearchParams(init);
    searchParams.delete("b");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=54");
});
Deno.test(function urlSearchParamsGetAllSuccess() {
    const init = "a=54&b=true&a=true";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.getAll("a"), ["54", "true"]);
    (0, test_util_ts_1.assertEquals)(searchParams.getAll("b"), ["true"]);
    (0, test_util_ts_1.assertEquals)(searchParams.getAll("c"), []);
});
Deno.test(function urlSearchParamsGetSuccess() {
    const init = "a=54&b=true&a=true";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.get("a"), "54");
    (0, test_util_ts_1.assertEquals)(searchParams.get("b"), "true");
    (0, test_util_ts_1.assertEquals)(searchParams.get("c"), null);
});
Deno.test(function urlSearchParamsHasSuccess() {
    const init = "a=54&b=true&a=true";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assert)(searchParams.has("a"));
    (0, test_util_ts_1.assert)(searchParams.has("b"));
    (0, test_util_ts_1.assert)(!searchParams.has("c"));
});
Deno.test(function urlSearchParamsSetReplaceFirstAndRemoveOthers() {
    const init = "a=54&b=true&a=true";
    const searchParams = new URLSearchParams(init);
    searchParams.set("a", "false");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=false&b=true");
});
Deno.test(function urlSearchParamsSetAppendNew() {
    const init = "a=54&b=true&a=true";
    const searchParams = new URLSearchParams(init);
    searchParams.set("c", "foo");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=54&b=true&a=true&c=foo");
});
Deno.test(function urlSearchParamsSortSuccess() {
    const init = "c=4&a=2&b=3&a=1";
    const searchParams = new URLSearchParams(init);
    searchParams.sort();
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "a=2&a=1&b=3&c=4");
});
Deno.test(function urlSearchParamsForEachSuccess() {
    const init = [
        ["a", "54"],
        ["b", "true"],
    ];
    const searchParams = new URLSearchParams(init);
    let callNum = 0;
    searchParams.forEach((value, key, parent) => {
        (0, test_util_ts_1.assertEquals)(searchParams, parent);
        (0, test_util_ts_1.assertEquals)(value, init[callNum][1]);
        (0, test_util_ts_1.assertEquals)(key, init[callNum][0]);
        callNum++;
    });
    (0, test_util_ts_1.assertEquals)(callNum, init.length);
});
Deno.test(function urlSearchParamsMissingName() {
    const init = "=4";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.get(""), "4");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "=4");
});
Deno.test(function urlSearchParamsMissingValue() {
    const init = "4=";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.get("4"), "");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "4=");
});
Deno.test(function urlSearchParamsMissingEqualSign() {
    const init = "4";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.get("4"), "");
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "4=");
});
Deno.test(function urlSearchParamsMissingPair() {
    const init = "c=4&&a=54&";
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "c=4&a=54");
});
Deno.test(function urlSearchParamsForShortEncodedChar() {
    const init = { linefeed: "\n", tab: "\t" };
    const searchParams = new URLSearchParams(init);
    (0, test_util_ts_1.assertEquals)(searchParams.toString(), "linefeed=%0A&tab=%09");
});
// If pair does not contain exactly two items, then throw a TypeError.
// ref https://url.spec.whatwg.org/#interface-urlsearchparams
Deno.test(function urlSearchParamsShouldThrowTypeError() {
    let hasThrown = 0;
    try {
        new URLSearchParams([["1"]]);
        hasThrown = 1;
    }
    catch (err) {
        if (err instanceof TypeError) {
            hasThrown = 2;
        }
        else {
            hasThrown = 3;
        }
    }
    (0, test_util_ts_1.assertEquals)(hasThrown, 2);
    try {
        new URLSearchParams([["1", "2", "3"]]);
        hasThrown = 1;
    }
    catch (err) {
        if (err instanceof TypeError) {
            hasThrown = 2;
        }
        else {
            hasThrown = 3;
        }
    }
    (0, test_util_ts_1.assertEquals)(hasThrown, 2);
});
Deno.test(function urlSearchParamsAppendArgumentsCheck() {
    const methodRequireOneParam = ["delete", "getAll", "get", "has", "forEach"];
    const methodRequireTwoParams = ["append", "set"];
    methodRequireOneParam
        .concat(methodRequireTwoParams)
        .forEach((method) => {
        const searchParams = new URLSearchParams();
        let hasThrown = 0;
        try {
            // deno-lint-ignore no-explicit-any
            searchParams[method]();
            hasThrown = 1;
        }
        catch (err) {
            if (err instanceof TypeError) {
                hasThrown = 2;
            }
            else {
                hasThrown = 3;
            }
        }
        (0, test_util_ts_1.assertEquals)(hasThrown, 2);
    });
    methodRequireTwoParams.forEach((method) => {
        const searchParams = new URLSearchParams();
        let hasThrown = 0;
        try {
            // deno-lint-ignore no-explicit-any
            searchParams[method]("foo");
            hasThrown = 1;
        }
        catch (err) {
            if (err instanceof TypeError) {
                hasThrown = 2;
            }
            else {
                hasThrown = 3;
            }
        }
        (0, test_util_ts_1.assertEquals)(hasThrown, 2);
    });
});
// ref: https://github.com/web-platform-tests/wpt/blob/master/url/urlsearchparams-delete.any.js
Deno.test(function urlSearchParamsDeletingAppendedMultiple() {
    const params = new URLSearchParams();
    params.append("first", 1);
    (0, test_util_ts_1.assert)(params.has("first"));
    (0, test_util_ts_1.assertEquals)(params.get("first"), "1");
    params.delete("first");
    (0, test_util_ts_1.assertEquals)(params.has("first"), false);
    params.append("first", 1);
    params.append("first", 10);
    params.delete("first");
    (0, test_util_ts_1.assertEquals)(params.has("first"), false);
});
// ref: https://github.com/web-platform-tests/wpt/blob/master/url/urlsearchparams-constructor.any.js#L176-L182
Deno.test(function urlSearchParamsCustomSymbolIterator() {
    const params = new URLSearchParams();
    params[Symbol.iterator] = function* () {
        yield ["a", "b"];
    };
    const params1 = new URLSearchParams(params);
    (0, test_util_ts_1.assertEquals)(params1.get("a"), "b");
});
Deno.test(function urlSearchParamsCustomSymbolIteratorWithNonStringParams() {
    const params = {};
    // deno-lint-ignore no-explicit-any
    params[Symbol.iterator] = function* () {
        yield [1, 2];
    };
    const params1 = new URLSearchParams(params);
    (0, test_util_ts_1.assertEquals)(params1.get("1"), "2");
});
// If a class extends URLSearchParams, override one method should not change another's behavior.
Deno.test(function urlSearchParamsOverridingAppendNotChangeConstructorAndSet() {
    let overriddenAppendCalled = 0;
    class CustomSearchParams extends URLSearchParams {
        append(name, value) {
            ++overriddenAppendCalled;
            super.append(name, value);
        }
    }
    new CustomSearchParams("foo=bar");
    new CustomSearchParams([["foo", "bar"]]);
    new CustomSearchParams(new CustomSearchParams({ foo: "bar" }));
    new CustomSearchParams().set("foo", "bar");
    (0, test_util_ts_1.assertEquals)(overriddenAppendCalled, 0);
});
Deno.test(function urlSearchParamsOverridingEntriesNotChangeForEach() {
    class CustomSearchParams extends URLSearchParams {
        *entries() {
            yield* [];
        }
    }
    let loopCount = 0;
    const params = new CustomSearchParams({ foo: "bar" });
    params.forEach(() => void ++loopCount);
    (0, test_util_ts_1.assertEquals)(loopCount, 1);
});
