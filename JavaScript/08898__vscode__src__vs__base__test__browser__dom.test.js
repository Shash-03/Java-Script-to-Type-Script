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
const dom_js_1 = require("../../browser/dom.js");
const cssValue_js_1 = require("../../../base/browser/cssValue.js");
const window_js_1 = require("../../browser/window.js");
const async_js_1 = require("../../common/async.js");
const timeTravelScheduler_js_1 = require("../common/timeTravelScheduler.js");
const utils_js_1 = require("../common/utils.js");
suite('dom', () => {
    test('hasClass', () => {
        const element = document.createElement('div');
        element.className = 'foobar boo far';
        (0, assert_1.default)(element.classList.contains('foobar'));
        (0, assert_1.default)(element.classList.contains('boo'));
        (0, assert_1.default)(element.classList.contains('far'));
        (0, assert_1.default)(!element.classList.contains('bar'));
        (0, assert_1.default)(!element.classList.contains('foo'));
        (0, assert_1.default)(!element.classList.contains(''));
    });
    test('removeClass', () => {
        let element = document.createElement('div');
        element.className = 'foobar boo far';
        element.classList.remove('boo');
        (0, assert_1.default)(element.classList.contains('far'));
        (0, assert_1.default)(!element.classList.contains('boo'));
        (0, assert_1.default)(element.classList.contains('foobar'));
        assert_1.default.strictEqual(element.className, 'foobar far');
        element = document.createElement('div');
        element.className = 'foobar boo far';
        element.classList.remove('far');
        (0, assert_1.default)(!element.classList.contains('far'));
        (0, assert_1.default)(element.classList.contains('boo'));
        (0, assert_1.default)(element.classList.contains('foobar'));
        assert_1.default.strictEqual(element.className, 'foobar boo');
        element.classList.remove('boo');
        (0, assert_1.default)(!element.classList.contains('far'));
        (0, assert_1.default)(!element.classList.contains('boo'));
        (0, assert_1.default)(element.classList.contains('foobar'));
        assert_1.default.strictEqual(element.className, 'foobar');
        element.classList.remove('foobar');
        (0, assert_1.default)(!element.classList.contains('far'));
        (0, assert_1.default)(!element.classList.contains('boo'));
        (0, assert_1.default)(!element.classList.contains('foobar'));
        assert_1.default.strictEqual(element.className, '');
    });
    test('removeClass should consider hyphens', function () {
        const element = document.createElement('div');
        element.classList.add('foo-bar');
        element.classList.add('bar');
        (0, assert_1.default)(element.classList.contains('foo-bar'));
        (0, assert_1.default)(element.classList.contains('bar'));
        element.classList.remove('bar');
        (0, assert_1.default)(element.classList.contains('foo-bar'));
        (0, assert_1.default)(!element.classList.contains('bar'));
        element.classList.remove('foo-bar');
        (0, assert_1.default)(!element.classList.contains('foo-bar'));
        (0, assert_1.default)(!element.classList.contains('bar'));
    });
    suite('$', () => {
        test('should build simple nodes', () => {
            const div = (0, dom_js_1.$)('div');
            (0, assert_1.default)(div);
            (0, assert_1.default)((0, dom_js_1.isHTMLElement)(div));
            assert_1.default.strictEqual(div.tagName, 'DIV');
            (0, assert_1.default)(!div.firstChild);
        });
        test('should build nodes with id', () => {
            const div = (0, dom_js_1.$)('div#foo');
            (0, assert_1.default)(div);
            (0, assert_1.default)((0, dom_js_1.isHTMLElement)(div));
            assert_1.default.strictEqual(div.tagName, 'DIV');
            assert_1.default.strictEqual(div.id, 'foo');
        });
        test('should build nodes with class-name', () => {
            const div = (0, dom_js_1.$)('div.foo');
            (0, assert_1.default)(div);
            (0, assert_1.default)((0, dom_js_1.isHTMLElement)(div));
            assert_1.default.strictEqual(div.tagName, 'DIV');
            assert_1.default.strictEqual(div.className, 'foo');
        });
        test('should build nodes with attributes', () => {
            let div = (0, dom_js_1.$)('div', { class: 'test' });
            assert_1.default.strictEqual(div.className, 'test');
            div = (0, dom_js_1.$)('div', undefined);
            assert_1.default.strictEqual(div.className, '');
        });
        test('should build nodes with children', () => {
            let div = (0, dom_js_1.$)('div', undefined, (0, dom_js_1.$)('span', { id: 'demospan' }));
            const firstChild = div.firstChild;
            assert_1.default.strictEqual(firstChild.tagName, 'SPAN');
            assert_1.default.strictEqual(firstChild.id, 'demospan');
            div = (0, dom_js_1.$)('div', undefined, 'hello');
            assert_1.default.strictEqual(div.firstChild && div.firstChild.textContent, 'hello');
        });
        test('should build nodes with text children', () => {
            const div = (0, dom_js_1.$)('div', undefined, 'foobar');
            const firstChild = div.firstChild;
            assert_1.default.strictEqual(firstChild.tagName, undefined);
            assert_1.default.strictEqual(firstChild.textContent, 'foobar');
        });
    });
    suite('h', () => {
        test('should build simple nodes', () => {
            const div = (0, dom_js_1.h)('div');
            (0, assert_1.default)((0, dom_js_1.isHTMLElement)(div.root));
            assert_1.default.strictEqual(div.root.tagName, 'DIV');
            const span = (0, dom_js_1.h)('span');
            (0, assert_1.default)((0, dom_js_1.isHTMLElement)(span.root));
            assert_1.default.strictEqual(span.root.tagName, 'SPAN');
            const img = (0, dom_js_1.h)('img');
            (0, assert_1.default)((0, dom_js_1.isHTMLElement)(img.root));
            assert_1.default.strictEqual(img.root.tagName, 'IMG');
        });
        test('should handle ids and classes', () => {
            const divId = (0, dom_js_1.h)('div#myid');
            assert_1.default.strictEqual(divId.root.tagName, 'DIV');
            assert_1.default.strictEqual(divId.root.id, 'myid');
            const divClass = (0, dom_js_1.h)('div.a');
            assert_1.default.strictEqual(divClass.root.tagName, 'DIV');
            assert_1.default.strictEqual(divClass.root.classList.length, 1);
            (0, assert_1.default)(divClass.root.classList.contains('a'));
            const divClasses = (0, dom_js_1.h)('div.a.b.c');
            assert_1.default.strictEqual(divClasses.root.tagName, 'DIV');
            assert_1.default.strictEqual(divClasses.root.classList.length, 3);
            (0, assert_1.default)(divClasses.root.classList.contains('a'));
            (0, assert_1.default)(divClasses.root.classList.contains('b'));
            (0, assert_1.default)(divClasses.root.classList.contains('c'));
            const divAll = (0, dom_js_1.h)('div#myid.a.b.c');
            assert_1.default.strictEqual(divAll.root.tagName, 'DIV');
            assert_1.default.strictEqual(divAll.root.id, 'myid');
            assert_1.default.strictEqual(divAll.root.classList.length, 3);
            (0, assert_1.default)(divAll.root.classList.contains('a'));
            (0, assert_1.default)(divAll.root.classList.contains('b'));
            (0, assert_1.default)(divAll.root.classList.contains('c'));
            const spanId = (0, dom_js_1.h)('span#myid');
            assert_1.default.strictEqual(spanId.root.tagName, 'SPAN');
            assert_1.default.strictEqual(spanId.root.id, 'myid');
            const spanClass = (0, dom_js_1.h)('span.a');
            assert_1.default.strictEqual(spanClass.root.tagName, 'SPAN');
            assert_1.default.strictEqual(spanClass.root.classList.length, 1);
            (0, assert_1.default)(spanClass.root.classList.contains('a'));
            const spanClasses = (0, dom_js_1.h)('span.a.b.c');
            assert_1.default.strictEqual(spanClasses.root.tagName, 'SPAN');
            assert_1.default.strictEqual(spanClasses.root.classList.length, 3);
            (0, assert_1.default)(spanClasses.root.classList.contains('a'));
            (0, assert_1.default)(spanClasses.root.classList.contains('b'));
            (0, assert_1.default)(spanClasses.root.classList.contains('c'));
            const spanAll = (0, dom_js_1.h)('span#myid.a.b.c');
            assert_1.default.strictEqual(spanAll.root.tagName, 'SPAN');
            assert_1.default.strictEqual(spanAll.root.id, 'myid');
            assert_1.default.strictEqual(spanAll.root.classList.length, 3);
            (0, assert_1.default)(spanAll.root.classList.contains('a'));
            (0, assert_1.default)(spanAll.root.classList.contains('b'));
            (0, assert_1.default)(spanAll.root.classList.contains('c'));
        });
        test('should implicitly handle ids and classes', () => {
            const divId = (0, dom_js_1.h)('#myid');
            assert_1.default.strictEqual(divId.root.tagName, 'DIV');
            assert_1.default.strictEqual(divId.root.id, 'myid');
            const divClass = (0, dom_js_1.h)('.a');
            assert_1.default.strictEqual(divClass.root.tagName, 'DIV');
            assert_1.default.strictEqual(divClass.root.classList.length, 1);
            (0, assert_1.default)(divClass.root.classList.contains('a'));
            const divClasses = (0, dom_js_1.h)('.a.b.c');
            assert_1.default.strictEqual(divClasses.root.tagName, 'DIV');
            assert_1.default.strictEqual(divClasses.root.classList.length, 3);
            (0, assert_1.default)(divClasses.root.classList.contains('a'));
            (0, assert_1.default)(divClasses.root.classList.contains('b'));
            (0, assert_1.default)(divClasses.root.classList.contains('c'));
            const divAll = (0, dom_js_1.h)('#myid.a.b.c');
            assert_1.default.strictEqual(divAll.root.tagName, 'DIV');
            assert_1.default.strictEqual(divAll.root.id, 'myid');
            assert_1.default.strictEqual(divAll.root.classList.length, 3);
            (0, assert_1.default)(divAll.root.classList.contains('a'));
            (0, assert_1.default)(divAll.root.classList.contains('b'));
            (0, assert_1.default)(divAll.root.classList.contains('c'));
        });
        test('should handle @ identifiers', () => {
            const implicit = (0, dom_js_1.h)('@el');
            assert_1.default.strictEqual(implicit.root, implicit.el);
            assert_1.default.strictEqual(implicit.el.tagName, 'DIV');
            const explicit = (0, dom_js_1.h)('div@el');
            assert_1.default.strictEqual(explicit.root, explicit.el);
            assert_1.default.strictEqual(explicit.el.tagName, 'DIV');
            const implicitId = (0, dom_js_1.h)('#myid@el');
            assert_1.default.strictEqual(implicitId.root, implicitId.el);
            assert_1.default.strictEqual(implicitId.el.tagName, 'DIV');
            assert_1.default.strictEqual(implicitId.root.id, 'myid');
            const explicitId = (0, dom_js_1.h)('div#myid@el');
            assert_1.default.strictEqual(explicitId.root, explicitId.el);
            assert_1.default.strictEqual(explicitId.el.tagName, 'DIV');
            assert_1.default.strictEqual(explicitId.root.id, 'myid');
            const implicitClass = (0, dom_js_1.h)('.a@el');
            assert_1.default.strictEqual(implicitClass.root, implicitClass.el);
            assert_1.default.strictEqual(implicitClass.el.tagName, 'DIV');
            assert_1.default.strictEqual(implicitClass.root.classList.length, 1);
            (0, assert_1.default)(implicitClass.root.classList.contains('a'));
            const explicitClass = (0, dom_js_1.h)('div.a@el');
            assert_1.default.strictEqual(explicitClass.root, explicitClass.el);
            assert_1.default.strictEqual(explicitClass.el.tagName, 'DIV');
            assert_1.default.strictEqual(explicitClass.root.classList.length, 1);
            (0, assert_1.default)(explicitClass.root.classList.contains('a'));
        });
    });
    test('should recurse', () => {
        const result = (0, dom_js_1.h)('div.code-view', [
            (0, dom_js_1.h)('div.title@title'),
            (0, dom_js_1.h)('div.container', [
                (0, dom_js_1.h)('div.gutter@gutterDiv'),
                (0, dom_js_1.h)('span@editor'),
            ]),
        ]);
        assert_1.default.strictEqual(result.root.tagName, 'DIV');
        assert_1.default.strictEqual(result.root.className, 'code-view');
        assert_1.default.strictEqual(result.root.childElementCount, 2);
        assert_1.default.strictEqual(result.root.firstElementChild, result.title);
        assert_1.default.strictEqual(result.title.tagName, 'DIV');
        assert_1.default.strictEqual(result.title.className, 'title');
        assert_1.default.strictEqual(result.title.childElementCount, 0);
        assert_1.default.strictEqual(result.gutterDiv.tagName, 'DIV');
        assert_1.default.strictEqual(result.gutterDiv.className, 'gutter');
        assert_1.default.strictEqual(result.gutterDiv.childElementCount, 0);
        assert_1.default.strictEqual(result.editor.tagName, 'SPAN');
        assert_1.default.strictEqual(result.editor.className, '');
        assert_1.default.strictEqual(result.editor.childElementCount, 0);
    });
    test('cssValueWithDefault', () => {
        assert_1.default.strictEqual((0, cssValue_js_1.asCssValueWithDefault)('red', 'blue'), 'red');
        assert_1.default.strictEqual((0, cssValue_js_1.asCssValueWithDefault)(undefined, 'blue'), 'blue');
        assert_1.default.strictEqual((0, cssValue_js_1.asCssValueWithDefault)('var(--my-var)', 'blue'), 'var(--my-var, blue)');
        assert_1.default.strictEqual((0, cssValue_js_1.asCssValueWithDefault)('var(--my-var, red)', 'blue'), 'var(--my-var, red)');
        assert_1.default.strictEqual((0, cssValue_js_1.asCssValueWithDefault)('var(--my-var, var(--my-var2))', 'blue'), 'var(--my-var, var(--my-var2, blue))');
    });
    test('copyAttributes', () => {
        const elementSource = document.createElement('div');
        elementSource.setAttribute('foo', 'bar');
        elementSource.setAttribute('bar', 'foo');
        const elementTarget = document.createElement('div');
        (0, dom_js_1.copyAttributes)(elementSource, elementTarget);
        assert_1.default.strictEqual(elementTarget.getAttribute('foo'), 'bar');
        assert_1.default.strictEqual(elementTarget.getAttribute('bar'), 'foo');
    });
    test('trackAttributes (unfiltered)', async () => {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
            const elementSource = document.createElement('div');
            const elementTarget = document.createElement('div');
            const disposable = (0, dom_js_1.trackAttributes)(elementSource, elementTarget);
            elementSource.setAttribute('foo', 'bar');
            elementSource.setAttribute('bar', 'foo');
            await (0, async_js_1.timeout)(1);
            assert_1.default.strictEqual(elementTarget.getAttribute('foo'), 'bar');
            assert_1.default.strictEqual(elementTarget.getAttribute('bar'), 'foo');
            disposable.dispose();
        });
    });
    test('trackAttributes (filtered)', async () => {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
            const elementSource = document.createElement('div');
            const elementTarget = document.createElement('div');
            const disposable = (0, dom_js_1.trackAttributes)(elementSource, elementTarget, ['foo']);
            elementSource.setAttribute('foo', 'bar');
            elementSource.setAttribute('bar', 'foo');
            await (0, async_js_1.timeout)(1);
            assert_1.default.strictEqual(elementTarget.getAttribute('foo'), 'bar');
            assert_1.default.strictEqual(elementTarget.getAttribute('bar'), null);
            disposable.dispose();
        });
    });
    test('window utilities', () => {
        const windows = Array.from((0, dom_js_1.getWindows)());
        assert_1.default.strictEqual(windows.length, 1);
        assert_1.default.strictEqual((0, dom_js_1.getWindowsCount)(), 1);
        const windowId = (0, dom_js_1.getWindowId)(window_js_1.mainWindow);
        assert_1.default.ok(typeof windowId === 'number');
        assert_1.default.strictEqual((0, dom_js_1.getWindowById)(windowId)?.window, window_js_1.mainWindow);
        assert_1.default.strictEqual((0, dom_js_1.getWindowById)(undefined, true).window, window_js_1.mainWindow);
        assert_1.default.strictEqual((0, dom_js_1.hasWindow)(windowId), true);
        assert_1.default.strictEqual((0, window_js_1.isAuxiliaryWindow)(window_js_1.mainWindow), false);
        (0, window_js_1.ensureCodeWindow)(window_js_1.mainWindow, 1);
        assert_1.default.ok(typeof window_js_1.mainWindow.vscodeWindowId === 'number');
        const div = document.createElement('div');
        assert_1.default.strictEqual((0, dom_js_1.getWindow)(div), window_js_1.mainWindow);
        assert_1.default.strictEqual((0, dom_js_1.getDocument)(div), window_js_1.mainWindow.document);
        const event = document.createEvent('MouseEvent');
        assert_1.default.strictEqual((0, dom_js_1.getWindow)(event), window_js_1.mainWindow);
        assert_1.default.strictEqual((0, dom_js_1.getDocument)(event), window_js_1.mainWindow.document);
    });
    suite('disposableWindowInterval', () => {
        test('basics', async () => {
            let count = 0;
            const promise = new async_js_1.DeferredPromise();
            const interval = (0, dom_js_1.disposableWindowInterval)(window_js_1.mainWindow, () => {
                count++;
                if (count === 3) {
                    promise.complete(undefined);
                    return true;
                }
                else {
                    return false;
                }
            }, 0, 10);
            await promise.p;
            assert_1.default.strictEqual(count, 3);
            interval.dispose();
        });
        test('iterations', async () => {
            let count = 0;
            const interval = (0, dom_js_1.disposableWindowInterval)(window_js_1.mainWindow, () => {
                count++;
                return false;
            }, 0, 0);
            await (0, async_js_1.timeout)(5);
            assert_1.default.strictEqual(count, 0);
            interval.dispose();
        });
        test('dispose', async () => {
            let count = 0;
            const interval = (0, dom_js_1.disposableWindowInterval)(window_js_1.mainWindow, () => {
                count++;
                return false;
            }, 0, 10);
            interval.dispose();
            await (0, async_js_1.timeout)(5);
            assert_1.default.strictEqual(count, 0);
        });
    });
    suite('SafeTriangle', () => {
        const fakeElement = (left, right, top, bottom) => {
            return { getBoundingClientRect: () => ({ left, right, top, bottom }) };
        };
        test('works', () => {
            const safeTriangle = new dom_js_1.SafeTriangle(0, 0, fakeElement(10, 20, 10, 20));
            assert_1.default.strictEqual(safeTriangle.contains(5, 5), true); // in triangle region
            assert_1.default.strictEqual(safeTriangle.contains(15, 5), false);
            assert_1.default.strictEqual(safeTriangle.contains(25, 5), false);
            assert_1.default.strictEqual(safeTriangle.contains(5, 15), false);
            assert_1.default.strictEqual(safeTriangle.contains(15, 15), true);
            assert_1.default.strictEqual(safeTriangle.contains(25, 15), false);
            assert_1.default.strictEqual(safeTriangle.contains(5, 25), false);
            assert_1.default.strictEqual(safeTriangle.contains(15, 25), false);
            assert_1.default.strictEqual(safeTriangle.contains(25, 25), false);
        });
        test('other dirations', () => {
            const a = new dom_js_1.SafeTriangle(30, 30, fakeElement(10, 20, 10, 20));
            assert_1.default.strictEqual(a.contains(25, 25), true);
            const b = new dom_js_1.SafeTriangle(0, 30, fakeElement(10, 20, 10, 20));
            assert_1.default.strictEqual(b.contains(5, 25), true);
            const c = new dom_js_1.SafeTriangle(30, 0, fakeElement(10, 20, 10, 20));
            assert_1.default.strictEqual(c.contains(25, 5), true);
        });
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
