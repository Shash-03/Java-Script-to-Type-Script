"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Gesture = exports.EventType = void 0;
const DomUtils = __importStar(require("./dom.js"));
const window_js_1 = require("./window.js");
const decorators_js_1 = require("../common/decorators.js");
const event_js_1 = require("../common/event.js");
const lifecycle_js_1 = require("../common/lifecycle.js");
const linkedList_js_1 = require("../common/linkedList.js");
var EventType;
(function (EventType) {
    EventType.Tap = '-monaco-gesturetap';
    EventType.Change = '-monaco-gesturechange';
    EventType.Start = '-monaco-gesturestart';
    EventType.End = '-monaco-gesturesend';
    EventType.Contextmenu = '-monaco-gesturecontextmenu';
})(EventType || (exports.EventType = EventType = {}));
let Gesture = (() => {
    var _a;
    let _classSuper = lifecycle_js_1.Disposable;
    let _staticExtraInitializers = [];
    let _static_isTouchDevice_decorators;
    return _a = class Gesture extends _classSuper {
            constructor() {
                super();
                this.dispatched = false;
                this.targets = new linkedList_js_1.LinkedList();
                this.ignoreTargets = new linkedList_js_1.LinkedList();
                this.activeTouches = {};
                this.handle = null;
                this._lastSetTapCountTime = 0;
                this._register(event_js_1.Event.runAndSubscribe(DomUtils.onDidRegisterWindow, ({ window, disposables }) => {
                    disposables.add(DomUtils.addDisposableListener(window.document, 'touchstart', (e) => this.onTouchStart(e), { passive: false }));
                    disposables.add(DomUtils.addDisposableListener(window.document, 'touchend', (e) => this.onTouchEnd(window, e)));
                    disposables.add(DomUtils.addDisposableListener(window.document, 'touchmove', (e) => this.onTouchMove(e), { passive: false }));
                }, { window: window_js_1.mainWindow, disposables: this._store }));
            }
            static addTarget(element) {
                if (!_a.isTouchDevice()) {
                    return lifecycle_js_1.Disposable.None;
                }
                if (!_a.INSTANCE) {
                    _a.INSTANCE = (0, lifecycle_js_1.markAsSingleton)(new _a());
                }
                const remove = _a.INSTANCE.targets.push(element);
                return (0, lifecycle_js_1.toDisposable)(remove);
            }
            static ignoreTarget(element) {
                if (!_a.isTouchDevice()) {
                    return lifecycle_js_1.Disposable.None;
                }
                if (!_a.INSTANCE) {
                    _a.INSTANCE = (0, lifecycle_js_1.markAsSingleton)(new _a());
                }
                const remove = _a.INSTANCE.ignoreTargets.push(element);
                return (0, lifecycle_js_1.toDisposable)(remove);
            }
            static isTouchDevice() {
                // `'ontouchstart' in window` always evaluates to true with typescript's modern typings. This causes `window` to be
                // `never` later in `window.navigator`. That's why we need the explicit `window as Window` cast
                return 'ontouchstart' in window_js_1.mainWindow || navigator.maxTouchPoints > 0;
            }
            dispose() {
                if (this.handle) {
                    this.handle.dispose();
                    this.handle = null;
                }
                super.dispose();
            }
            onTouchStart(e) {
                const timestamp = Date.now(); // use Date.now() because on FF e.timeStamp is not epoch based.
                if (this.handle) {
                    this.handle.dispose();
                    this.handle = null;
                }
                for (let i = 0, len = e.targetTouches.length; i < len; i++) {
                    const touch = e.targetTouches.item(i);
                    this.activeTouches[touch.identifier] = {
                        id: touch.identifier,
                        initialTarget: touch.target,
                        initialTimeStamp: timestamp,
                        initialPageX: touch.pageX,
                        initialPageY: touch.pageY,
                        rollingTimestamps: [timestamp],
                        rollingPageX: [touch.pageX],
                        rollingPageY: [touch.pageY]
                    };
                    const evt = this.newGestureEvent(EventType.Start, touch.target);
                    evt.pageX = touch.pageX;
                    evt.pageY = touch.pageY;
                    this.dispatchEvent(evt);
                }
                if (this.dispatched) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dispatched = false;
                }
            }
            onTouchEnd(targetWindow, e) {
                const timestamp = Date.now(); // use Date.now() because on FF e.timeStamp is not epoch based.
                const activeTouchCount = Object.keys(this.activeTouches).length;
                for (let i = 0, len = e.changedTouches.length; i < len; i++) {
                    const touch = e.changedTouches.item(i);
                    if (!this.activeTouches.hasOwnProperty(String(touch.identifier))) {
                        console.warn('move of an UNKNOWN touch', touch);
                        continue;
                    }
                    const data = this.activeTouches[touch.identifier], holdTime = Date.now() - data.initialTimeStamp;
                    if (holdTime < _a.HOLD_DELAY
                        && Math.abs(data.initialPageX - data.rollingPageX.at(-1)) < 30
                        && Math.abs(data.initialPageY - data.rollingPageY.at(-1)) < 30) {
                        const evt = this.newGestureEvent(EventType.Tap, data.initialTarget);
                        evt.pageX = data.rollingPageX.at(-1);
                        evt.pageY = data.rollingPageY.at(-1);
                        this.dispatchEvent(evt);
                    }
                    else if (holdTime >= _a.HOLD_DELAY
                        && Math.abs(data.initialPageX - data.rollingPageX.at(-1)) < 30
                        && Math.abs(data.initialPageY - data.rollingPageY.at(-1)) < 30) {
                        const evt = this.newGestureEvent(EventType.Contextmenu, data.initialTarget);
                        evt.pageX = data.rollingPageX.at(-1);
                        evt.pageY = data.rollingPageY.at(-1);
                        this.dispatchEvent(evt);
                    }
                    else if (activeTouchCount === 1) {
                        const finalX = data.rollingPageX.at(-1);
                        const finalY = data.rollingPageY.at(-1);
                        const deltaT = data.rollingTimestamps.at(-1) - data.rollingTimestamps[0];
                        const deltaX = finalX - data.rollingPageX[0];
                        const deltaY = finalY - data.rollingPageY[0];
                        // We need to get all the dispatch targets on the start of the inertia event
                        const dispatchTo = [...this.targets].filter(t => data.initialTarget instanceof Node && t.contains(data.initialTarget));
                        this.inertia(targetWindow, dispatchTo, timestamp, // time now
                        Math.abs(deltaX) / deltaT, // speed
                        deltaX > 0 ? 1 : -1, // x direction
                        finalX, // x now
                        Math.abs(deltaY) / deltaT, // y speed
                        deltaY > 0 ? 1 : -1, // y direction
                        finalY // y now
                        );
                    }
                    this.dispatchEvent(this.newGestureEvent(EventType.End, data.initialTarget));
                    // forget about this touch
                    delete this.activeTouches[touch.identifier];
                }
                if (this.dispatched) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dispatched = false;
                }
            }
            newGestureEvent(type, initialTarget) {
                const event = document.createEvent('CustomEvent');
                event.initEvent(type, false, true);
                event.initialTarget = initialTarget;
                event.tapCount = 0;
                return event;
            }
            dispatchEvent(event) {
                if (event.type === EventType.Tap) {
                    const currentTime = (new Date()).getTime();
                    let setTapCount = 0;
                    if (currentTime - this._lastSetTapCountTime > _a.CLEAR_TAP_COUNT_TIME) {
                        setTapCount = 1;
                    }
                    else {
                        setTapCount = 2;
                    }
                    this._lastSetTapCountTime = currentTime;
                    event.tapCount = setTapCount;
                }
                else if (event.type === EventType.Change || event.type === EventType.Contextmenu) {
                    // tap is canceled by scrolling or context menu
                    this._lastSetTapCountTime = 0;
                }
                if (event.initialTarget instanceof Node) {
                    for (const ignoreTarget of this.ignoreTargets) {
                        if (ignoreTarget.contains(event.initialTarget)) {
                            return;
                        }
                    }
                    const targets = [];
                    for (const target of this.targets) {
                        if (target.contains(event.initialTarget)) {
                            let depth = 0;
                            let now = event.initialTarget;
                            while (now && now !== target) {
                                depth++;
                                now = now.parentElement;
                            }
                            targets.push([depth, target]);
                        }
                    }
                    targets.sort((a, b) => a[0] - b[0]);
                    for (const [_, target] of targets) {
                        target.dispatchEvent(event);
                        this.dispatched = true;
                    }
                }
            }
            inertia(targetWindow, dispatchTo, t1, vX, dirX, x, vY, dirY, y) {
                this.handle = DomUtils.scheduleAtNextAnimationFrame(targetWindow, () => {
                    const now = Date.now();
                    // velocity: old speed + accel_over_time
                    const deltaT = now - t1;
                    let delta_pos_x = 0, delta_pos_y = 0;
                    let stopped = true;
                    vX += _a.SCROLL_FRICTION * deltaT;
                    vY += _a.SCROLL_FRICTION * deltaT;
                    if (vX > 0) {
                        stopped = false;
                        delta_pos_x = dirX * vX * deltaT;
                    }
                    if (vY > 0) {
                        stopped = false;
                        delta_pos_y = dirY * vY * deltaT;
                    }
                    // dispatch translation event
                    const evt = this.newGestureEvent(EventType.Change);
                    evt.translationX = delta_pos_x;
                    evt.translationY = delta_pos_y;
                    dispatchTo.forEach(d => d.dispatchEvent(evt));
                    if (!stopped) {
                        this.inertia(targetWindow, dispatchTo, now, vX, dirX, x + delta_pos_x, vY, dirY, y + delta_pos_y);
                    }
                });
            }
            onTouchMove(e) {
                const timestamp = Date.now(); // use Date.now() because on FF e.timeStamp is not epoch based.
                for (let i = 0, len = e.changedTouches.length; i < len; i++) {
                    const touch = e.changedTouches.item(i);
                    if (!this.activeTouches.hasOwnProperty(String(touch.identifier))) {
                        console.warn('end of an UNKNOWN touch', touch);
                        continue;
                    }
                    const data = this.activeTouches[touch.identifier];
                    const evt = this.newGestureEvent(EventType.Change, data.initialTarget);
                    evt.translationX = touch.pageX - data.rollingPageX.at(-1);
                    evt.translationY = touch.pageY - data.rollingPageY.at(-1);
                    evt.pageX = touch.pageX;
                    evt.pageY = touch.pageY;
                    this.dispatchEvent(evt);
                    // only keep a few data points, to average the final speed
                    if (data.rollingPageX.length > 3) {
                        data.rollingPageX.shift();
                        data.rollingPageY.shift();
                        data.rollingTimestamps.shift();
                    }
                    data.rollingPageX.push(touch.pageX);
                    data.rollingPageY.push(touch.pageY);
                    data.rollingTimestamps.push(timestamp);
                }
                if (this.dispatched) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.dispatched = false;
                }
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _static_isTouchDevice_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _static_isTouchDevice_decorators, { kind: "method", name: "isTouchDevice", static: true, private: false, access: { has: obj => "isTouchDevice" in obj, get: obj => obj.isTouchDevice }, metadata: _metadata }, null, _staticExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a.SCROLL_FRICTION = (__runInitializers(_a, _staticExtraInitializers), -0.005),
        _a.HOLD_DELAY = 700,
        _a.CLEAR_TAP_COUNT_TIME = 400 // ms
    ,
        _a;
})();
exports.Gesture = Gesture;
