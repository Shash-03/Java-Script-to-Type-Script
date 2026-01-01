"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const date_js_1 = require("../../common/date.js");
const utils_js_1 = require("./utils.js");
const platform_js_1 = require("../../common/platform.js");
suite('Date', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('fromNow', () => {
        test('appendAgoLabel', () => {
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 35000), '35 secs');
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 35000, false), '35 secs');
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 35000, true), '35 secs ago');
        });
        test('useFullTimeWords', () => {
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 35000), '35 secs');
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 35000, undefined, false), '35 secs');
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 35000, undefined, true), '35 seconds');
        });
        test('disallowNow', () => {
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 5000), 'now');
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 5000, undefined, undefined, false), 'now');
            (0, assert_1.strictEqual)((0, date_js_1.fromNow)(Date.now() - 5000, undefined, undefined, true), '5 secs');
        });
    });
    suite('fromNowByDay', () => {
        test('today', () => {
            const now = new Date();
            (0, assert_1.strictEqual)((0, date_js_1.fromNowByDay)(now), 'Today');
        });
        test('yesterday', () => {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(12);
            (0, assert_1.strictEqual)((0, date_js_1.fromNowByDay)(yesterday), 'Yesterday');
        });
        test('daysAgo', () => {
            const daysAgo = new Date();
            daysAgo.setDate(daysAgo.getDate() - 5);
            daysAgo.setHours(daysAgo.getHours() - 2); // 2 hours further to avoid DST issues
            (0, assert_1.strictEqual)((0, date_js_1.fromNowByDay)(daysAgo, true), '5 days ago');
        });
    });
    suite('getDurationString', () => {
        test('basic', () => {
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1), '1ms');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(999), '999ms');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000), '1s');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 - 1), '59.999s');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60), '1 mins');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60 - 1), '60 mins');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60), '1 hrs');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60 * 24 - 1), '24 hrs');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60 * 24), '1 days');
        });
        test('useFullTimeWords', () => {
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1, true), '1 milliseconds');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(999, true), '999 milliseconds');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000, true), '1 seconds');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 - 1, true), '59.999 seconds');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60, true), '1 minutes');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60 - 1, true), '60 minutes');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60, true), '1 hours');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60 * 24 - 1, true), '24 hours');
            (0, assert_1.strictEqual)((0, date_js_1.getDurationString)(1000 * 60 * 60 * 24, true), '1 days');
        });
        suite('safeIntl', () => {
            test('Collator fallback', () => {
                const collator = date_js_1.safeIntl.Collator('en_IT').value;
                const comparison = collator.compare('a', 'b');
                (0, assert_1.strictEqual)(comparison, -1);
            });
            test('Locale fallback', () => {
                const locale = date_js_1.safeIntl.Locale('en_IT').value;
                (0, assert_1.strictEqual)(locale.baseName, platform_js_1.LANGUAGE_DEFAULT);
            });
        });
    });
});
