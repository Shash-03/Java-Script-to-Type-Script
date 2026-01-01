"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.MIN_ZOOM_LEVEL = exports.MAX_ZOOM_LEVEL = exports.ApplyZoomTarget = void 0;
exports.applyZoom = applyZoom;
exports.zoomIn = zoomIn;
exports.zoomOut = zoomOut;
const browser_js_1 = require("../../../base/browser/browser.js");
const dom_js_1 = require("../../../base/browser/dom.js");
const window_js_1 = require("../../../base/browser/window.js");
const globals_js_1 = require("../../../base/parts/sandbox/electron-browser/globals.js");
const window_js_2 = require("../common/window.js");
var ApplyZoomTarget;
(function (ApplyZoomTarget) {
    ApplyZoomTarget[ApplyZoomTarget["ACTIVE_WINDOW"] = 1] = "ACTIVE_WINDOW";
    ApplyZoomTarget[ApplyZoomTarget["ALL_WINDOWS"] = 2] = "ALL_WINDOWS";
})(ApplyZoomTarget || (exports.ApplyZoomTarget = ApplyZoomTarget = {}));
exports.MAX_ZOOM_LEVEL = 8;
exports.MIN_ZOOM_LEVEL = -8;
/**
 * Apply a zoom level to the window. Also sets it in our in-memory
 * browser helper so that it can be accessed in non-electron layers.
 */
function applyZoom(zoomLevel, target) {
    zoomLevel = Math.min(Math.max(zoomLevel, exports.MIN_ZOOM_LEVEL), exports.MAX_ZOOM_LEVEL); // cap zoom levels between -8 and 8
    const targetWindows = [];
    if (target === ApplyZoomTarget.ACTIVE_WINDOW) {
        targetWindows.push((0, dom_js_1.getActiveWindow)());
    }
    else if (target === ApplyZoomTarget.ALL_WINDOWS) {
        targetWindows.push(...Array.from((0, dom_js_1.getWindows)()).map(({ window }) => window));
    }
    else {
        targetWindows.push(target);
    }
    for (const targetWindow of targetWindows) {
        getGlobals(targetWindow)?.webFrame?.setZoomLevel(zoomLevel);
        (0, browser_js_1.setZoomFactor)((0, window_js_2.zoomLevelToZoomFactor)(zoomLevel), targetWindow);
        (0, browser_js_1.setZoomLevel)(zoomLevel, targetWindow);
    }
}
function getGlobals(win) {
    if (win === window_js_1.mainWindow) {
        // main window
        return { ipcRenderer: globals_js_1.ipcRenderer, webFrame: globals_js_1.webFrame };
    }
    else {
        // auxiliary window
        const auxiliaryWindow = win;
        if (auxiliaryWindow?.vscode?.ipcRenderer && auxiliaryWindow?.vscode?.webFrame) {
            return auxiliaryWindow.vscode;
        }
    }
    return undefined;
}
function zoomIn(target) {
    applyZoom((0, browser_js_1.getZoomLevel)(typeof target === 'number' ? (0, dom_js_1.getActiveWindow)() : target) + 1, target);
}
function zoomOut(target) {
    applyZoom((0, browser_js_1.getZoomLevel)(typeof target === 'number' ? (0, dom_js_1.getActiveWindow)() : target) - 1, target);
}
//#endregion
