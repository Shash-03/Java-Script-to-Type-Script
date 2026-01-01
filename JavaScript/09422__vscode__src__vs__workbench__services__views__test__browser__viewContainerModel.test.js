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
const nls = __importStar(require("../../../../../nls.js"));
const assert_1 = __importDefault(require("assert"));
const sinon = __importStar(require("sinon"));
const views_js_1 = require("../../../../common/views.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const arrays_js_1 = require("../../../../../base/common/arrays.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const contextKeyService_js_1 = require("../../../../../platform/contextkey/browser/contextKeyService.js");
const viewDescriptorService_js_1 = require("../../browser/viewDescriptorService.js");
const platform_js_1 = require("../../../../../platform/registry/common/platform.js");
const descriptors_js_1 = require("../../../../../platform/instantiation/common/descriptors.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const event_js_1 = require("../../../../../base/common/event.js");
const viewContainerModel_js_1 = require("../../common/viewContainerModel.js");
const timeTravelScheduler_js_1 = require("../../../../../base/test/common/timeTravelScheduler.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const ViewContainerRegistry = platform_js_1.Registry.as(views_js_1.Extensions.ViewContainersRegistry);
const ViewsRegistry = platform_js_1.Registry.as(views_js_1.Extensions.ViewsRegistry);
class ViewDescriptorSequence {
    constructor(model) {
        this.disposables = [];
        this.elements = [...model.visibleViewDescriptors];
        model.onDidAddVisibleViewDescriptors(added => added.forEach(({ viewDescriptor, index }) => this.elements.splice(index, 0, viewDescriptor)), null, this.disposables);
        model.onDidRemoveVisibleViewDescriptors(removed => removed.sort((a, b) => b.index - a.index).forEach(({ index }) => this.elements.splice(index, 1)), null, this.disposables);
        model.onDidMoveVisibleViewDescriptors(({ from, to }) => (0, arrays_js_1.move)(this.elements, from.index, to.index), null, this.disposables);
    }
    dispose() {
        this.disposables = (0, lifecycle_js_1.dispose)(this.disposables);
    }
}
suite('ViewContainerModel', () => {
    let container;
    const disposableStore = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let contextKeyService;
    let viewDescriptorService;
    let storageService;
    setup(() => {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposableStore);
        contextKeyService = disposableStore.add(instantiationService.createInstance(contextKeyService_js_1.ContextKeyService));
        instantiationService.stub(contextkey_js_1.IContextKeyService, contextKeyService);
        storageService = instantiationService.get(storage_js_1.IStorageService);
        viewDescriptorService = disposableStore.add(instantiationService.createInstance(viewDescriptorService_js_1.ViewDescriptorService));
    });
    teardown(() => {
        ViewsRegistry.deregisterViews(ViewsRegistry.getViews(container), container);
        ViewContainerRegistry.deregisterViewContainer(container);
    });
    test('empty model', function () {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
    });
    test('register/unregister', () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1')
        };
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 1);
        assert_1.default.strictEqual(target.elements.length, 1);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors[0], viewDescriptor);
        assert_1.default.deepStrictEqual(target.elements[0], viewDescriptor);
        ViewsRegistry.deregisterViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
    });
    test('when contexts', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true)
        };
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should not appear since context isnt in');
        assert_1.default.strictEqual(target.elements.length, 0);
        const key = contextKeyService.createKey('showview1', false);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should still not appear since showview1 isnt true');
        assert_1.default.strictEqual(target.elements.length, 0);
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 1, 'view should appear');
        assert_1.default.strictEqual(target.elements.length, 1);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors[0], viewDescriptor);
        assert_1.default.strictEqual(target.elements[0], viewDescriptor);
        key.set(false);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should disappear');
        assert_1.default.strictEqual(target.elements.length, 0);
        ViewsRegistry.deregisterViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should not be there anymore');
        assert_1.default.strictEqual(target.elements.length, 0);
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should not be there anymore');
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('when contexts - multiple', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const view1 = { id: 'view1', ctorDescriptor: null, name: nls.localize2('Test View 1', 'Test View 1') };
        const view2 = { id: 'view2', ctorDescriptor: null, name: nls.localize2('Test View 2', 'Test View 2'), when: contextkey_js_1.ContextKeyExpr.equals('showview2', true) };
        ViewsRegistry.registerViews([view1, view2], container);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1], 'only view1 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view1], 'only view1 should be visible');
        const key = contextKeyService.createKey('showview2', false);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1], 'still only view1 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view1], 'still only view1 should be visible');
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2], 'both views should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view1, view2], 'both views should be visible');
        ViewsRegistry.deregisterViews([view1, view2], container);
    }));
    test('when contexts - multiple 2', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const view1 = { id: 'view1', ctorDescriptor: null, name: nls.localize2('Test View 1', 'Test View 1'), when: contextkey_js_1.ContextKeyExpr.equals('showview1', true) };
        const view2 = { id: 'view2', ctorDescriptor: null, name: nls.localize2('Test View 2', 'Test View 2') };
        ViewsRegistry.registerViews([view1, view2], container);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view2], 'only view2 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view2], 'only view2 should be visible');
        const key = contextKeyService.createKey('showview1', false);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view2], 'still only view2 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view2], 'still only view2 should be visible');
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2], 'both views should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view1, view2], 'both views should be visible');
        ViewsRegistry.deregisterViews([view1, view2], container);
    }));
    test('setVisible', () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const view1 = { id: 'view1', ctorDescriptor: null, name: nls.localize2('Test View 1', 'Test View 1'), canToggleVisibility: true };
        const view2 = { id: 'view2', ctorDescriptor: null, name: nls.localize2('Test View 2', 'Test View 2'), canToggleVisibility: true };
        const view3 = { id: 'view3', ctorDescriptor: null, name: nls.localize2('Test View 3', 'Test View 3'), canToggleVisibility: true };
        ViewsRegistry.registerViews([view1, view2, view3], container);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2, view3]);
        assert_1.default.deepStrictEqual(target.elements, [view1, view2, view3]);
        testObject.setVisible('view2', true);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2, view3], 'nothing should happen');
        assert_1.default.deepStrictEqual(target.elements, [view1, view2, view3]);
        testObject.setVisible('view2', false);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view3], 'view2 should hide');
        assert_1.default.deepStrictEqual(target.elements, [view1, view3]);
        testObject.setVisible('view1', false);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view3], 'view1 should hide');
        assert_1.default.deepStrictEqual(target.elements, [view3]);
        testObject.setVisible('view3', false);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [], 'view3 shoud hide');
        assert_1.default.deepStrictEqual(target.elements, []);
        testObject.setVisible('view1', true);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1], 'view1 should show');
        assert_1.default.deepStrictEqual(target.elements, [view1]);
        testObject.setVisible('view3', true);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view3], 'view3 should show');
        assert_1.default.deepStrictEqual(target.elements, [view1, view3]);
        testObject.setVisible('view2', true);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2, view3], 'view2 should show');
        assert_1.default.deepStrictEqual(target.elements, [view1, view2, view3]);
        ViewsRegistry.deregisterViews([view1, view2, view3], container);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, []);
        assert_1.default.deepStrictEqual(target.elements, []);
    });
    test('move', () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const view1 = { id: 'view1', ctorDescriptor: null, name: nls.localize2('Test View 1', 'Test View 1') };
        const view2 = { id: 'view2', ctorDescriptor: null, name: nls.localize2('Test View 2', 'Test View 2') };
        const view3 = { id: 'view3', ctorDescriptor: null, name: nls.localize2('Test View 3', 'Test View 3') };
        ViewsRegistry.registerViews([view1, view2, view3], container);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2, view3], 'model views should be OK');
        assert_1.default.deepStrictEqual(target.elements, [view1, view2, view3], 'sql views should be OK');
        testObject.move('view3', 'view1');
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view3, view1, view2], 'view3 should go to the front');
        assert_1.default.deepStrictEqual(target.elements, [view3, view1, view2]);
        testObject.move('view1', 'view2');
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view3, view2, view1], 'view1 should go to the end');
        assert_1.default.deepStrictEqual(target.elements, [view3, view2, view1]);
        testObject.move('view1', 'view3');
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view3, view2], 'view1 should go to the front');
        assert_1.default.deepStrictEqual(target.elements, [view1, view3, view2]);
        testObject.move('view2', 'view3');
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view1, view2, view3], 'view2 should go to the middle');
        assert_1.default.deepStrictEqual(target.elements, [view1, view2, view3]);
    });
    test('view states', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        storageService.store(`${container.id}.state.hidden`, JSON.stringify([{ id: 'view1', isHidden: true }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1')
        };
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should not appear since it was set not visible in view state');
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('view states and when contexts', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        storageService.store(`${container.id}.state.hidden`, JSON.stringify([{ id: 'view1', isHidden: true }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true)
        };
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should not appear since context isnt in');
        assert_1.default.strictEqual(target.elements.length, 0);
        const key = contextKeyService.createKey('showview1', false);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should still not appear since showview1 isnt true');
        assert_1.default.strictEqual(target.elements.length, 0);
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should still not appear since it was set not visible in view state');
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('view states and when contexts multiple views', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        storageService.store(`${container.id}.state.hidden`, JSON.stringify([{ id: 'view1', isHidden: true }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const view1 = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview', true)
        };
        const view2 = {
            id: 'view2',
            ctorDescriptor: null,
            name: nls.localize2('Test View 2', 'Test View 2'),
        };
        const view3 = {
            id: 'view3',
            ctorDescriptor: null,
            name: nls.localize2('Test View 3', 'Test View 3'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview', true)
        };
        ViewsRegistry.registerViews([view1, view2, view3], container);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view2], 'Only view2 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view2]);
        const key = contextKeyService.createKey('showview', false);
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view2], 'Only view2 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view2]);
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view2, view3], 'view3 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view2, view3]);
        key.set(false);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.deepStrictEqual(testObject.visibleViewDescriptors, [view2], 'Only view2 should be visible');
        assert_1.default.deepStrictEqual(target.elements, [view2]);
    }));
    test('remove event is not triggered if view was hidden and removed', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true),
            canToggleVisibility: true
        };
        ViewsRegistry.registerViews([viewDescriptor], container);
        const key = contextKeyService.createKey('showview1', true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 1, 'view should appear after context is set');
        assert_1.default.strictEqual(target.elements.length, 1);
        testObject.setVisible('view1', false);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0, 'view should disappear after setting visibility to false');
        assert_1.default.strictEqual(target.elements.length, 0);
        const targetEvent = sinon.spy();
        disposableStore.add(testObject.onDidRemoveVisibleViewDescriptors(targetEvent));
        key.set(false);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.ok(!targetEvent.called, 'remove event should not be called since it is already hidden');
    }));
    test('add event is not triggered if view was set visible (when visible) and not active', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true),
            canToggleVisibility: true
        };
        const key = contextKeyService.createKey('showview1', true);
        key.set(false);
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const targetEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(targetEvent));
        testObject.setVisible('view1', true);
        assert_1.default.ok(!targetEvent.called, 'add event should not be called since it is already visible');
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('remove event is not triggered if view was hidden and not active', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true),
            canToggleVisibility: true
        };
        const key = contextKeyService.createKey('showview1', true);
        key.set(false);
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const targetEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(targetEvent));
        testObject.setVisible('view1', false);
        assert_1.default.ok(!targetEvent.called, 'add event should not be called since it is disabled');
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('add event is not triggered if view was set visible (when not visible) and not active', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true),
            canToggleVisibility: true
        };
        const key = contextKeyService.createKey('showview1', true);
        key.set(false);
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        testObject.setVisible('view1', false);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const targetEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(targetEvent));
        testObject.setVisible('view1', true);
        assert_1.default.ok(!targetEvent.called, 'add event should not be called since it is disabled');
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('added view descriptors are in ascending order in the event', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        ViewsRegistry.registerViews([{
                id: 'view5',
                ctorDescriptor: null,
                name: nls.localize2('Test View 5', 'Test View 5'),
                canToggleVisibility: true,
                order: 5
            }, {
                id: 'view2',
                ctorDescriptor: null,
                name: nls.localize2('Test View 2', 'Test View 2'),
                canToggleVisibility: true,
                order: 2
            }], container);
        assert_1.default.strictEqual(target.elements.length, 2);
        assert_1.default.strictEqual(target.elements[0].id, 'view2');
        assert_1.default.strictEqual(target.elements[1].id, 'view5');
        ViewsRegistry.registerViews([{
                id: 'view4',
                ctorDescriptor: null,
                name: nls.localize2('Test View 4', 'Test View 4'),
                canToggleVisibility: true,
                order: 4
            }, {
                id: 'view3',
                ctorDescriptor: null,
                name: nls.localize2('Test View 3', 'Test View 3'),
                canToggleVisibility: true,
                order: 3
            }, {
                id: 'view1',
                ctorDescriptor: null,
                name: nls.localize2('Test View 1', 'Test View 1'),
                canToggleVisibility: true,
                order: 1
            }], container);
        assert_1.default.strictEqual(target.elements.length, 5);
        assert_1.default.strictEqual(target.elements[0].id, 'view1');
        assert_1.default.strictEqual(target.elements[1].id, 'view2');
        assert_1.default.strictEqual(target.elements[2].id, 'view3');
        assert_1.default.strictEqual(target.elements[3].id, 'view4');
        assert_1.default.strictEqual(target.elements[4].id, 'view5');
    }));
    test('add event is triggered only once when view is set visible while it is set active', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true),
            canToggleVisibility: true
        };
        const key = contextKeyService.createKey('showview1', true);
        key.set(false);
        ViewsRegistry.registerViews([viewDescriptor], container);
        testObject.setVisible('view1', false);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const targetEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(targetEvent));
        disposableStore.add(event_js_1.Event.once(testObject.onDidChangeActiveViewDescriptors)(() => testObject.setVisible('view1', true)));
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(targetEvent.callCount, 1);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 1);
        assert_1.default.strictEqual(target.elements.length, 1);
        assert_1.default.strictEqual(target.elements[0].id, 'view1');
    }));
    test('add event is not triggered only when view is set hidden while it is set active', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            when: contextkey_js_1.ContextKeyExpr.equals('showview1', true),
            canToggleVisibility: true
        };
        const key = contextKeyService.createKey('showview1', true);
        key.set(false);
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
        const targetEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(targetEvent));
        disposableStore.add(event_js_1.Event.once(testObject.onDidChangeActiveViewDescriptors)(() => testObject.setVisible('view1', false)));
        key.set(true);
        await new Promise(c => setTimeout(c, 30));
        assert_1.default.strictEqual(targetEvent.callCount, 0);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
        assert_1.default.strictEqual(target.elements.length, 0);
    }));
    test('#142087: view descriptor visibility is not reset', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            canToggleVisibility: true
        };
        storageService.store((0, viewContainerModel_js_1.getViewsStateStorageId)('test.state'), JSON.stringify([{
                id: viewDescriptor.id,
                isHidden: true,
                order: undefined
            }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.isVisible(viewDescriptor.id), false);
        assert_1.default.strictEqual(testObject.activeViewDescriptors[0].id, viewDescriptor.id);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
    }));
    test('remove event is triggered properly if multiple views are hidden at the same time', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor1 = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            canToggleVisibility: true
        };
        const viewDescriptor2 = {
            id: 'view2',
            ctorDescriptor: null,
            name: nls.localize2('Test View 2', 'Test View 2'),
            canToggleVisibility: true
        };
        const viewDescriptor3 = {
            id: 'view3',
            ctorDescriptor: null,
            name: nls.localize2('Test View 3', 'Test View 3'),
            canToggleVisibility: true
        };
        ViewsRegistry.registerViews([viewDescriptor1, viewDescriptor2, viewDescriptor3], container);
        const remomveEvent = sinon.spy();
        disposableStore.add(testObject.onDidRemoveVisibleViewDescriptors(remomveEvent));
        const addEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(addEvent));
        storageService.store((0, viewContainerModel_js_1.getViewsStateStorageId)('test.state'), JSON.stringify([{
                id: viewDescriptor1.id,
                isHidden: false,
                order: undefined
            }, {
                id: viewDescriptor2.id,
                isHidden: true,
                order: undefined
            }, {
                id: viewDescriptor3.id,
                isHidden: true,
                order: undefined
            }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        assert_1.default.ok(!addEvent.called, 'add event should not be called');
        assert_1.default.ok(remomveEvent.calledOnce, 'remove event should be called');
        assert_1.default.deepStrictEqual(remomveEvent.args[0][0], [{
                viewDescriptor: viewDescriptor3,
                index: 2
            }, {
                viewDescriptor: viewDescriptor2,
                index: 1
            }]);
        assert_1.default.strictEqual(target.elements.length, 1);
        assert_1.default.strictEqual(target.elements[0].id, viewDescriptor1.id);
    }));
    test('add event is triggered properly if multiple views are hidden at the same time', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor1 = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            canToggleVisibility: true
        };
        const viewDescriptor2 = {
            id: 'view2',
            ctorDescriptor: null,
            name: nls.localize2('Test View 2', 'Test View 2'),
            canToggleVisibility: true
        };
        const viewDescriptor3 = {
            id: 'view3',
            ctorDescriptor: null,
            name: nls.localize2('Test View 3', 'Test View 3'),
            canToggleVisibility: true
        };
        ViewsRegistry.registerViews([viewDescriptor1, viewDescriptor2, viewDescriptor3], container);
        testObject.setVisible(viewDescriptor1.id, false);
        testObject.setVisible(viewDescriptor3.id, false);
        const removeEvent = sinon.spy();
        disposableStore.add(testObject.onDidRemoveVisibleViewDescriptors(removeEvent));
        const addEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(addEvent));
        storageService.store((0, viewContainerModel_js_1.getViewsStateStorageId)('test.state'), JSON.stringify([{
                id: viewDescriptor1.id,
                isHidden: false,
                order: undefined
            }, {
                id: viewDescriptor2.id,
                isHidden: false,
                order: undefined
            }, {
                id: viewDescriptor3.id,
                isHidden: false,
                order: undefined
            }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        assert_1.default.ok(!removeEvent.called, 'remove event should not be called');
        assert_1.default.ok(addEvent.calledOnce, 'add event should be called once');
        assert_1.default.deepStrictEqual(addEvent.args[0][0], [{
                viewDescriptor: viewDescriptor1,
                index: 0,
                collapsed: false,
                size: undefined
            }, {
                viewDescriptor: viewDescriptor3,
                index: 2,
                collapsed: false,
                size: undefined
            }]);
        assert_1.default.strictEqual(target.elements.length, 3);
        assert_1.default.strictEqual(target.elements[0].id, viewDescriptor1.id);
        assert_1.default.strictEqual(target.elements[1].id, viewDescriptor2.id);
        assert_1.default.strictEqual(target.elements[2].id, viewDescriptor3.id);
    }));
    test('add and remove events are triggered properly if multiple views are hidden and added at the same time', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        const target = disposableStore.add(new ViewDescriptorSequence(testObject));
        const viewDescriptor1 = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            canToggleVisibility: true
        };
        const viewDescriptor2 = {
            id: 'view2',
            ctorDescriptor: null,
            name: nls.localize2('Test View 2', 'Test View 2'),
            canToggleVisibility: true
        };
        const viewDescriptor3 = {
            id: 'view3',
            ctorDescriptor: null,
            name: nls.localize2('Test View 3', 'Test View 3'),
            canToggleVisibility: true
        };
        const viewDescriptor4 = {
            id: 'view4',
            ctorDescriptor: null,
            name: nls.localize2('Test View 4', 'Test View 4'),
            canToggleVisibility: true
        };
        ViewsRegistry.registerViews([viewDescriptor1, viewDescriptor2, viewDescriptor3, viewDescriptor4], container);
        testObject.setVisible(viewDescriptor1.id, false);
        const removeEvent = sinon.spy();
        disposableStore.add(testObject.onDidRemoveVisibleViewDescriptors(removeEvent));
        const addEvent = sinon.spy();
        disposableStore.add(testObject.onDidAddVisibleViewDescriptors(addEvent));
        storageService.store((0, viewContainerModel_js_1.getViewsStateStorageId)('test.state'), JSON.stringify([{
                id: viewDescriptor1.id,
                isHidden: false,
                order: undefined
            }, {
                id: viewDescriptor2.id,
                isHidden: true,
                order: undefined
            }, {
                id: viewDescriptor3.id,
                isHidden: false,
                order: undefined
            }, {
                id: viewDescriptor4.id,
                isHidden: true,
                order: undefined
            }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        assert_1.default.ok(removeEvent.calledOnce, 'remove event should be called once');
        assert_1.default.deepStrictEqual(removeEvent.args[0][0], [{
                viewDescriptor: viewDescriptor4,
                index: 2
            }, {
                viewDescriptor: viewDescriptor2,
                index: 0
            }]);
        assert_1.default.ok(addEvent.calledOnce, 'add event should be called once');
        assert_1.default.deepStrictEqual(addEvent.args[0][0], [{
                viewDescriptor: viewDescriptor1,
                index: 0,
                collapsed: false,
                size: undefined
            }]);
        assert_1.default.strictEqual(target.elements.length, 2);
        assert_1.default.strictEqual(target.elements[0].id, viewDescriptor1.id);
        assert_1.default.strictEqual(target.elements[1].id, viewDescriptor3.id);
    }));
    test('newly added view descriptor is hidden if it was toggled hidden in storage before adding', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        // eslint-disable-next-line local/code-no-any-casts
        container = ViewContainerRegistry.registerViewContainer({ id: 'test', title: nls.localize2('test', 'test'), ctorDescriptor: new descriptors_js_1.SyncDescriptor({}) }, views_js_1.ViewContainerLocation.Sidebar);
        const viewDescriptor = {
            id: 'view1',
            ctorDescriptor: null,
            name: nls.localize2('Test View 1', 'Test View 1'),
            canToggleVisibility: true
        };
        storageService.store((0, viewContainerModel_js_1.getViewsStateStorageId)('test.state'), JSON.stringify([{
                id: viewDescriptor.id,
                isHidden: false,
                order: undefined
            }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        const testObject = viewDescriptorService.getViewContainerModel(container);
        storageService.store((0, viewContainerModel_js_1.getViewsStateStorageId)('test.state'), JSON.stringify([{
                id: viewDescriptor.id,
                isHidden: true,
                order: undefined
            }]), storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.USER);
        ViewsRegistry.registerViews([viewDescriptor], container);
        assert_1.default.strictEqual(testObject.isVisible(viewDescriptor.id), false);
        assert_1.default.strictEqual(testObject.activeViewDescriptors[0].id, viewDescriptor.id);
        assert_1.default.strictEqual(testObject.visibleViewDescriptors.length, 0);
    }));
});
