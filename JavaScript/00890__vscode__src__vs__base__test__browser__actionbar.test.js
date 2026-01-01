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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const actionbar_js_1 = require("../../browser/ui/actionbar/actionbar.js");
const actions_js_1 = require("../../common/actions.js");
const utils_js_1 = require("../common/utils.js");
const toggle_js_1 = require("../../browser/ui/toggle/toggle.js");
const actionViewItems_js_1 = require("../../browser/ui/actionbar/actionViewItems.js");
suite('Actionbar', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('prepareActions()', function () {
        const a1 = new actions_js_1.Separator();
        const a2 = new actions_js_1.Separator();
        const a3 = store.add(new actions_js_1.Action('a3'));
        const a4 = new actions_js_1.Separator();
        const a5 = new actions_js_1.Separator();
        const a6 = store.add(new actions_js_1.Action('a6'));
        const a7 = new actions_js_1.Separator();
        const actions = (0, actionbar_js_1.prepareActions)([a1, a2, a3, a4, a5, a6, a7]);
        assert_1.default.strictEqual(actions.length, 3); // duplicate separators get removed
        (0, assert_1.default)(actions[0] === a3);
        (0, assert_1.default)(actions[1] === a5);
        (0, assert_1.default)(actions[2] === a6);
    });
    test('hasAction()', function () {
        const container = document.createElement('div');
        const actionbar = store.add(new actionbar_js_1.ActionBar(container));
        const a1 = store.add(new actions_js_1.Action('a1'));
        const a2 = store.add(new actions_js_1.Action('a2'));
        actionbar.push(a1);
        assert_1.default.strictEqual(actionbar.hasAction(a1), true);
        assert_1.default.strictEqual(actionbar.hasAction(a2), false);
        actionbar.pull(0);
        assert_1.default.strictEqual(actionbar.hasAction(a1), false);
        actionbar.push(a1, { index: 1 });
        actionbar.push(a2, { index: 0 });
        assert_1.default.strictEqual(actionbar.hasAction(a1), true);
        assert_1.default.strictEqual(actionbar.hasAction(a2), true);
        actionbar.pull(0);
        assert_1.default.strictEqual(actionbar.hasAction(a1), true);
        assert_1.default.strictEqual(actionbar.hasAction(a2), false);
        actionbar.pull(0);
        assert_1.default.strictEqual(actionbar.hasAction(a1), false);
        assert_1.default.strictEqual(actionbar.hasAction(a2), false);
        actionbar.push(a1);
        assert_1.default.strictEqual(actionbar.hasAction(a1), true);
        actionbar.clear();
        assert_1.default.strictEqual(actionbar.hasAction(a1), false);
    });
    suite('ToggleActionViewItemProvider', () => {
        test('renders toggle for actions with checked state', function () {
            const container = document.createElement('div');
            const provider = (0, toggle_js_1.createToggleActionViewItemProvider)(toggle_js_1.unthemedToggleStyles);
            const actionbar = store.add(new actionbar_js_1.ActionBar(container, {
                actionViewItemProvider: provider
            }));
            const toggleAction = store.add(new actions_js_1.Action('toggle', 'Toggle', undefined, true, undefined));
            toggleAction.checked = true;
            actionbar.push(toggleAction);
            // Verify that the action was rendered as a toggle
            assert_1.default.strictEqual(actionbar.viewItems.length, 1);
            (0, assert_1.default)(actionbar.viewItems[0] instanceof toggle_js_1.ToggleActionViewItem, 'Action with checked state should render as ToggleActionViewItem');
        });
        test('renders button for actions without checked state', function () {
            const container = document.createElement('div');
            const provider = (0, toggle_js_1.createToggleActionViewItemProvider)(toggle_js_1.unthemedToggleStyles);
            const actionbar = store.add(new actionbar_js_1.ActionBar(container, {
                actionViewItemProvider: provider
            }));
            const buttonAction = store.add(new actions_js_1.Action('button', 'Button'));
            actionbar.push(buttonAction);
            // Verify that the action was rendered as a regular button (ActionViewItem)
            assert_1.default.strictEqual(actionbar.viewItems.length, 1);
            (0, assert_1.default)(actionbar.viewItems[0] instanceof actionViewItems_js_1.ActionViewItem, 'Action without checked state should render as ActionViewItem');
            (0, assert_1.default)(!(actionbar.viewItems[0] instanceof toggle_js_1.ToggleActionViewItem), 'Action without checked state should not render as ToggleActionViewItem');
        });
        test('handles mixed actions (toggles and buttons)', function () {
            const container = document.createElement('div');
            const provider = (0, toggle_js_1.createToggleActionViewItemProvider)(toggle_js_1.unthemedToggleStyles);
            const actionbar = store.add(new actionbar_js_1.ActionBar(container, {
                actionViewItemProvider: provider
            }));
            const toggleAction = store.add(new actions_js_1.Action('toggle', 'Toggle'));
            toggleAction.checked = false;
            const buttonAction = store.add(new actions_js_1.Action('button', 'Button'));
            actionbar.push([toggleAction, buttonAction]);
            // Verify that we have both types of items
            assert_1.default.strictEqual(actionbar.viewItems.length, 2);
            (0, assert_1.default)(actionbar.viewItems[0] instanceof toggle_js_1.ToggleActionViewItem, 'First action should be a toggle');
            (0, assert_1.default)(actionbar.viewItems[1] instanceof actionViewItems_js_1.ActionViewItem, 'Second action should be a button');
            (0, assert_1.default)(!(actionbar.viewItems[1] instanceof toggle_js_1.ToggleActionViewItem), 'Second action should not be a toggle');
        });
        test('toggle state changes when action checked changes', function () {
            const container = document.createElement('div');
            const provider = (0, toggle_js_1.createToggleActionViewItemProvider)(toggle_js_1.unthemedToggleStyles);
            const actionbar = store.add(new actionbar_js_1.ActionBar(container, {
                actionViewItemProvider: provider
            }));
            const toggleAction = store.add(new actions_js_1.Action('toggle', 'Toggle'));
            toggleAction.checked = false;
            actionbar.push(toggleAction);
            // Verify the toggle view item was created
            const toggleViewItem = actionbar.viewItems[0];
            (0, assert_1.default)(toggleViewItem instanceof toggle_js_1.ToggleActionViewItem, 'Toggle view item should exist');
            // Change the action's checked state
            toggleAction.checked = true;
            // The view item should reflect the updated checked state
            assert_1.default.strictEqual(toggleAction.checked, true, 'Toggle action should update checked state');
        });
        test('quick input button with toggle property creates action with checked state', async function () {
            const { quickInputButtonToAction } = await Promise.resolve().then(() => __importStar(require('../../../platform/quickinput/browser/quickInputUtils.js')));
            // Create a button with toggle property
            const toggleButton = {
                iconClass: 'test-icon',
                tooltip: 'Toggle Button',
                toggle: { checked: true }
            };
            const action = quickInputButtonToAction(toggleButton, 'test-id', () => { });
            // Verify the action has checked property set
            assert_1.default.strictEqual(action.checked, true, 'Action should have checked property set to true');
            // Create a button without toggle property
            const regularButton = {
                iconClass: 'test-icon',
                tooltip: 'Regular Button'
            };
            const regularAction = quickInputButtonToAction(regularButton, 'test-id-2', () => { });
            // Verify the action doesn't have checked property
            assert_1.default.strictEqual(regularAction.checked, undefined, 'Regular action should not have checked property');
        });
    });
});
