"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomWidget = void 0;
const hotReload_js_1 = require("../../../base/common/hotReload.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../base/common/observable.js");
/**
 * The DomWidget class provides a standard to define reusable UI components.
 * It is disposable and defines a single root element of type HTMLElement.
 * It also provides static helper methods to create and append widgets to the DOM,
 * with support for hot module replacement during development.
*/
class DomWidget extends lifecycle_js_1.Disposable {
    /**
     * Appends the widget to the provided DOM element.
    */
    static createAppend(dom, store, ...params) {
        if (!(0, hotReload_js_1.isHotReloadEnabled)()) {
            const widget = new this(...params);
            dom.appendChild(widget.element);
            store.add(widget);
            return;
        }
        const observable = this.createObservable(store, ...params);
        store.add((0, observable_js_1.autorun)((reader) => {
            const widget = observable.read(reader);
            dom.appendChild(widget.element);
            reader.store.add((0, lifecycle_js_1.toDisposable)(() => widget.element.remove()));
            reader.store.add(widget);
        }));
    }
    /**
     * Creates the widget in a new div element with "display: contents".
    */
    static createInContents(store, ...params) {
        const div = document.createElement('div');
        div.style.display = 'contents';
        this.createAppend(div, store, ...params);
        return div;
    }
    /**
     * Creates an observable instance of the widget.
     * The observable will change when hot module replacement occurs.
    */
    static createObservable(store, ...params) {
        if (!(0, hotReload_js_1.isHotReloadEnabled)()) {
            return (0, observable_js_1.constObservable)(new this(...params));
        }
        const id = this[_hotReloadId];
        const observable = id ? hotReloadedWidgets.get(id) : undefined;
        if (!observable) {
            return (0, observable_js_1.constObservable)(new this(...params));
        }
        return (0, observable_js_1.derived)(reader => {
            const Ctor = observable.read(reader);
            return new Ctor(...params);
        });
    }
    /**
     * Appends the widget to the provided DOM element.
    */
    static instantiateAppend(instantiationService, dom, store, ...params) {
        if (!(0, hotReload_js_1.isHotReloadEnabled)()) {
            const widget = instantiationService.createInstance(this, ...params);
            dom.appendChild(widget.element);
            store.add(widget);
            return;
        }
        const observable = this.instantiateObservable(instantiationService, store, ...params);
        let lastWidget = undefined;
        store.add((0, observable_js_1.autorun)((reader) => {
            const widget = observable.read(reader);
            if (lastWidget) {
                lastWidget.element.replaceWith(widget.element);
            }
            else {
                dom.appendChild(widget.element);
            }
            lastWidget = widget;
            reader.delayedStore.add(widget);
        }));
    }
    /**
     * Creates the widget in a new div element with "display: contents".
     * If possible, prefer `instantiateAppend`, as it avoids an extra div in the DOM.
    */
    static instantiateInContents(instantiationService, store, ...params) {
        const div = document.createElement('div');
        div.style.display = 'contents';
        this.instantiateAppend(instantiationService, div, store, ...params);
        return div;
    }
    /**
     * Creates an observable instance of the widget.
     * The observable will change when hot module replacement occurs.
    */
    static instantiateObservable(instantiationService, store, ...params) {
        if (!(0, hotReload_js_1.isHotReloadEnabled)()) {
            return (0, observable_js_1.constObservable)(instantiationService.createInstance(this, ...params));
        }
        const id = this[_hotReloadId];
        const observable = id ? hotReloadedWidgets.get(id) : undefined;
        if (!observable) {
            return (0, observable_js_1.constObservable)(instantiationService.createInstance(this, ...params));
        }
        return (0, observable_js_1.derived)(reader => {
            const Ctor = observable.read(reader);
            return instantiationService.createInstance(Ctor, ...params);
        });
    }
    /**
     * @deprecated Do not call manually! Only for use by the hot reload system (a vite plugin will inject calls to this method in dev mode).
    */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    static registerWidgetHotReplacement(id) {
        if (!(0, hotReload_js_1.isHotReloadEnabled)()) {
            return;
        }
        let observable = hotReloadedWidgets.get(id);
        if (!observable) {
            observable = (0, observable_js_1.observableValue)(id, this);
            hotReloadedWidgets.set(id, observable);
        }
        else {
            observable.set(this, undefined);
        }
        this[_hotReloadId] = id;
    }
}
exports.DomWidget = DomWidget;
const _hotReloadId = Symbol('DomWidgetHotReloadId');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const hotReloadedWidgets = new Map();
