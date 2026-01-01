"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.testValidUsage = testValidUsage;
exports.testInvalidUsage = testInvalidUsage;
exports.testComplexCases = testComplexCases;
exports.testValidComplexCases = testValidComplexCases;
// Test file to verify the code-no-reader-after-await ESLint rule works correctly
const observable_js_1 = require("../../src/vs/base/common/observable.js");
function testValidUsage() {
    const obs = (0, observable_js_1.observableValue)('test', 0);
    const validDerived = (0, observable_js_1.derived)(reader => {
        const value = obs.read(reader);
        return value * 2;
    });
    (0, observable_js_1.autorun)(reader => {
        const value = validDerived.read(reader);
        console.log('Value:', value);
    });
}
function testInvalidUsage() {
    const obs = (0, observable_js_1.observableValue)('test', 0);
    const invalidDerived = (0, observable_js_1.derived)(async (reader) => {
        await Promise.resolve();
        // eslint-disable-next-line local/code-no-reader-after-await
        const value = obs.read(reader);
        return value * 2;
    });
    (0, observable_js_1.autorun)(async (reader) => {
        await Promise.resolve();
        // eslint-disable-next-line local/code-no-reader-after-await
        const value = invalidDerived.read(reader);
        console.log('Value:', value);
    });
    (0, observable_js_1.autorun)(async (reader) => {
        await Promise.resolve();
        // eslint-disable-next-line local/code-no-reader-after-await
        const value = reader.readObservable(obs);
        console.log('Value:', value);
    });
}
function testComplexCases() {
    const obs = (0, observable_js_1.observableValue)('test', 0);
    (0, observable_js_1.derived)(async (reader) => {
        const initial = obs.read(reader);
        if (initial > 0) {
            await Promise.resolve();
        }
        // eslint-disable-next-line local/code-no-reader-after-await
        const final = obs.read(reader);
        return final;
    });
    (0, observable_js_1.autorun)(async (reader) => {
        try {
            await Promise.resolve();
        }
        catch (e) {
        }
        finally {
            // eslint-disable-next-line local/code-no-reader-after-await
            const value = obs.read(reader);
            console.log(value);
        }
    });
}
function testValidComplexCases() {
    const obs = (0, observable_js_1.observableValue)('test', 0);
    (0, observable_js_1.derived)(async (reader) => {
        const value1 = obs.read(reader);
        const value2 = reader.readObservable(obs);
        const result = value1 + value2;
        await Promise.resolve(result);
        return result;
    });
}
