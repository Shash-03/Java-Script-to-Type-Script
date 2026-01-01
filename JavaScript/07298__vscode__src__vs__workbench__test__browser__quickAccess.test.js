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
const platform_js_1 = require("../../../platform/registry/common/platform.js");
const quickAccess_js_1 = require("../../../platform/quickinput/common/quickAccess.js");
const workbenchTestServices_js_1 = require("./workbenchTestServices.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const async_js_1 = require("../../../base/common/async.js");
const pickerQuickAccess_js_1 = require("../../../platform/quickinput/browser/pickerQuickAccess.js");
const uri_js_1 = require("../../../base/common/uri.js");
const editorGroupsService_js_1 = require("../../services/editor/common/editorGroupsService.js");
const editorService_js_1 = require("../../services/editor/common/editorService.js");
const editorService_js_2 = require("../../services/editor/browser/editorService.js");
const quickaccess_js_1 = require("../../browser/quickaccess.js");
const editor_js_1 = require("../../common/editor.js");
const range_js_1 = require("../../../editor/common/core/range.js");
const utils_js_1 = require("../../../base/test/common/utils.js");
suite('QuickAccess', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let accessor;
    let providerDefaultCalled = false;
    let providerDefaultCanceled = false;
    let providerDefaultDisposed = false;
    let provider1Called = false;
    let provider1Canceled = false;
    let provider1Disposed = false;
    let provider2Called = false;
    let provider2Canceled = false;
    let provider2Disposed = false;
    let provider3Called = false;
    let provider3Canceled = false;
    let provider3Disposed = false;
    class TestProviderDefault {
        constructor(quickInputService, disposables) {
            this.quickInputService = quickInputService;
        }
        provide(picker, token) {
            assert_1.default.ok(picker);
            providerDefaultCalled = true;
            const store = new lifecycle_js_1.DisposableStore();
            store.add((0, lifecycle_js_1.toDisposable)(() => providerDefaultDisposed = true));
            store.add(token.onCancellationRequested(() => providerDefaultCanceled = true));
            // bring up provider #3
            setTimeout(() => this.quickInputService.quickAccess.show(providerDescriptor3.prefix));
            return store;
        }
    }
    class TestProvider1 {
        provide(picker, token) {
            assert_1.default.ok(picker);
            provider1Called = true;
            const store = new lifecycle_js_1.DisposableStore();
            store.add(token.onCancellationRequested(() => provider1Canceled = true));
            store.add((0, lifecycle_js_1.toDisposable)(() => provider1Disposed = true));
            return store;
        }
    }
    class TestProvider2 {
        provide(picker, token) {
            assert_1.default.ok(picker);
            provider2Called = true;
            const store = new lifecycle_js_1.DisposableStore();
            store.add(token.onCancellationRequested(() => provider2Canceled = true));
            store.add((0, lifecycle_js_1.toDisposable)(() => provider2Disposed = true));
            return store;
        }
    }
    class TestProvider3 {
        provide(picker, token) {
            assert_1.default.ok(picker);
            provider3Called = true;
            const store = new lifecycle_js_1.DisposableStore();
            store.add(token.onCancellationRequested(() => provider3Canceled = true));
            // hide without picking
            setTimeout(() => picker.hide());
            store.add((0, lifecycle_js_1.toDisposable)(() => provider3Disposed = true));
            return store;
        }
    }
    const providerDescriptorDefault = { ctor: TestProviderDefault, prefix: '', helpEntries: [] };
    const providerDescriptor1 = { ctor: TestProvider1, prefix: 'test', helpEntries: [] };
    const providerDescriptor2 = { ctor: TestProvider2, prefix: 'test something', helpEntries: [] };
    const providerDescriptor3 = { ctor: TestProvider3, prefix: 'changed', helpEntries: [] };
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
    });
    test('registry', () => {
        const registry = (platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess));
        const restore = registry.clear();
        assert_1.default.ok(!registry.getQuickAccessProvider('test'));
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add(registry.registerQuickAccessProvider(providerDescriptorDefault));
        (0, assert_1.default)(registry.getQuickAccessProvider('') === providerDescriptorDefault);
        (0, assert_1.default)(registry.getQuickAccessProvider('test') === providerDescriptorDefault);
        const disposable = disposables.add(registry.registerQuickAccessProvider(providerDescriptor1));
        (0, assert_1.default)(registry.getQuickAccessProvider('test') === providerDescriptor1);
        const providers = registry.getQuickAccessProviders();
        (0, assert_1.default)(providers.some(provider => provider.prefix === 'test'));
        disposable.dispose();
        (0, assert_1.default)(registry.getQuickAccessProvider('test') === providerDescriptorDefault);
        disposables.dispose();
        assert_1.default.ok(!registry.getQuickAccessProvider('test'));
        restore();
    });
    test('provider', async () => {
        const registry = (platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess));
        const restore = registry.clear();
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add(registry.registerQuickAccessProvider(providerDescriptorDefault));
        disposables.add(registry.registerQuickAccessProvider(providerDescriptor1));
        disposables.add(registry.registerQuickAccessProvider(providerDescriptor2));
        disposables.add(registry.registerQuickAccessProvider(providerDescriptor3));
        accessor.quickInputService.quickAccess.show('test');
        assert_1.default.strictEqual(providerDefaultCalled, false);
        assert_1.default.strictEqual(provider1Called, true);
        assert_1.default.strictEqual(provider2Called, false);
        assert_1.default.strictEqual(provider3Called, false);
        assert_1.default.strictEqual(providerDefaultCanceled, false);
        assert_1.default.strictEqual(provider1Canceled, false);
        assert_1.default.strictEqual(provider2Canceled, false);
        assert_1.default.strictEqual(provider3Canceled, false);
        assert_1.default.strictEqual(providerDefaultDisposed, false);
        assert_1.default.strictEqual(provider1Disposed, false);
        assert_1.default.strictEqual(provider2Disposed, false);
        assert_1.default.strictEqual(provider3Disposed, false);
        provider1Called = false;
        accessor.quickInputService.quickAccess.show('test something');
        assert_1.default.strictEqual(providerDefaultCalled, false);
        assert_1.default.strictEqual(provider1Called, false);
        assert_1.default.strictEqual(provider2Called, true);
        assert_1.default.strictEqual(provider3Called, false);
        assert_1.default.strictEqual(providerDefaultCanceled, false);
        assert_1.default.strictEqual(provider1Canceled, true);
        assert_1.default.strictEqual(provider2Canceled, false);
        assert_1.default.strictEqual(provider3Canceled, false);
        assert_1.default.strictEqual(providerDefaultDisposed, false);
        assert_1.default.strictEqual(provider1Disposed, true);
        assert_1.default.strictEqual(provider2Disposed, false);
        assert_1.default.strictEqual(provider3Disposed, false);
        provider2Called = false;
        provider1Canceled = false;
        provider1Disposed = false;
        accessor.quickInputService.quickAccess.show('usedefault');
        assert_1.default.strictEqual(providerDefaultCalled, true);
        assert_1.default.strictEqual(provider1Called, false);
        assert_1.default.strictEqual(provider2Called, false);
        assert_1.default.strictEqual(provider3Called, false);
        assert_1.default.strictEqual(providerDefaultCanceled, false);
        assert_1.default.strictEqual(provider1Canceled, false);
        assert_1.default.strictEqual(provider2Canceled, true);
        assert_1.default.strictEqual(provider3Canceled, false);
        assert_1.default.strictEqual(providerDefaultDisposed, false);
        assert_1.default.strictEqual(provider1Disposed, false);
        assert_1.default.strictEqual(provider2Disposed, true);
        assert_1.default.strictEqual(provider3Disposed, false);
        await (0, async_js_1.timeout)(1);
        assert_1.default.strictEqual(providerDefaultCanceled, true);
        assert_1.default.strictEqual(providerDefaultDisposed, true);
        assert_1.default.strictEqual(provider3Called, true);
        await (0, async_js_1.timeout)(1);
        assert_1.default.strictEqual(provider3Canceled, true);
        assert_1.default.strictEqual(provider3Disposed, true);
        disposables.dispose();
        restore();
    });
    let fastProviderCalled = false;
    let slowProviderCalled = false;
    let fastAndSlowProviderCalled = false;
    let slowProviderCanceled = false;
    let fastAndSlowProviderCanceled = false;
    class FastTestQuickPickProvider extends pickerQuickAccess_js_1.PickerQuickAccessProvider {
        constructor() {
            super('fast');
        }
        _getPicks(filter, disposables, token) {
            fastProviderCalled = true;
            return [{ label: 'Fast Pick' }];
        }
    }
    class SlowTestQuickPickProvider extends pickerQuickAccess_js_1.PickerQuickAccessProvider {
        constructor() {
            super('slow');
        }
        async _getPicks(filter, disposables, token) {
            slowProviderCalled = true;
            await (0, async_js_1.timeout)(1);
            if (token.isCancellationRequested) {
                slowProviderCanceled = true;
            }
            return [{ label: 'Slow Pick' }];
        }
    }
    class FastAndSlowTestQuickPickProvider extends pickerQuickAccess_js_1.PickerQuickAccessProvider {
        constructor() {
            super('bothFastAndSlow');
        }
        _getPicks(filter, disposables, token) {
            fastAndSlowProviderCalled = true;
            return {
                picks: [{ label: 'Fast Pick' }],
                additionalPicks: (async () => {
                    await (0, async_js_1.timeout)(1);
                    if (token.isCancellationRequested) {
                        fastAndSlowProviderCanceled = true;
                    }
                    return [{ label: 'Slow Pick' }];
                })()
            };
        }
    }
    const fastProviderDescriptor = { ctor: FastTestQuickPickProvider, prefix: 'fast', helpEntries: [] };
    const slowProviderDescriptor = { ctor: SlowTestQuickPickProvider, prefix: 'slow', helpEntries: [] };
    const fastAndSlowProviderDescriptor = { ctor: FastAndSlowTestQuickPickProvider, prefix: 'bothFastAndSlow', helpEntries: [] };
    test('quick pick access - show()', async () => {
        const registry = (platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess));
        const restore = registry.clear();
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add(registry.registerQuickAccessProvider(fastProviderDescriptor));
        disposables.add(registry.registerQuickAccessProvider(slowProviderDescriptor));
        disposables.add(registry.registerQuickAccessProvider(fastAndSlowProviderDescriptor));
        accessor.quickInputService.quickAccess.show('fast');
        assert_1.default.strictEqual(fastProviderCalled, true);
        assert_1.default.strictEqual(slowProviderCalled, false);
        assert_1.default.strictEqual(fastAndSlowProviderCalled, false);
        fastProviderCalled = false;
        accessor.quickInputService.quickAccess.show('slow');
        await (0, async_js_1.timeout)(2);
        assert_1.default.strictEqual(fastProviderCalled, false);
        assert_1.default.strictEqual(slowProviderCalled, true);
        assert_1.default.strictEqual(slowProviderCanceled, false);
        assert_1.default.strictEqual(fastAndSlowProviderCalled, false);
        slowProviderCalled = false;
        accessor.quickInputService.quickAccess.show('bothFastAndSlow');
        await (0, async_js_1.timeout)(2);
        assert_1.default.strictEqual(fastProviderCalled, false);
        assert_1.default.strictEqual(slowProviderCalled, false);
        assert_1.default.strictEqual(fastAndSlowProviderCalled, true);
        assert_1.default.strictEqual(fastAndSlowProviderCanceled, false);
        fastAndSlowProviderCalled = false;
        accessor.quickInputService.quickAccess.show('slow');
        accessor.quickInputService.quickAccess.show('bothFastAndSlow');
        accessor.quickInputService.quickAccess.show('fast');
        assert_1.default.strictEqual(fastProviderCalled, true);
        assert_1.default.strictEqual(slowProviderCalled, true);
        assert_1.default.strictEqual(fastAndSlowProviderCalled, true);
        await (0, async_js_1.timeout)(2);
        assert_1.default.strictEqual(slowProviderCanceled, true);
        assert_1.default.strictEqual(fastAndSlowProviderCanceled, true);
        disposables.dispose();
        restore();
    });
    test('quick pick access - pick()', async () => {
        const registry = (platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess));
        const restore = registry.clear();
        const disposables = new lifecycle_js_1.DisposableStore();
        disposables.add(registry.registerQuickAccessProvider(fastProviderDescriptor));
        const result = accessor.quickInputService.quickAccess.pick('fast');
        assert_1.default.strictEqual(fastProviderCalled, true);
        assert_1.default.ok(result instanceof Promise);
        disposables.dispose();
        restore();
    });
    test('PickerEditorState can properly restore editors', async () => {
        const part = await (0, workbenchTestServices_js_1.createEditorPart)(instantiationService, disposables.add(new lifecycle_js_1.DisposableStore()));
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, part);
        const editorService = disposables.add(instantiationService.createInstance(editorService_js_2.EditorService, undefined));
        instantiationService.stub(editorService_js_1.IEditorService, editorService);
        const editorViewState = disposables.add(instantiationService.createInstance(quickaccess_js_1.PickerEditorState));
        disposables.add(part);
        disposables.add(editorService);
        const input1 = {
            resource: uri_js_1.URI.parse('foo://bar1'),
            options: {
                pinned: true, preserveFocus: true, selection: new range_js_1.Range(1, 0, 1, 3)
            }
        };
        const input2 = {
            resource: uri_js_1.URI.parse('foo://bar2'),
            options: {
                pinned: true, selection: new range_js_1.Range(1, 0, 1, 3)
            }
        };
        const input3 = {
            resource: uri_js_1.URI.parse('foo://bar3')
        };
        const input4 = {
            resource: uri_js_1.URI.parse('foo://bar4')
        };
        const editor = await editorService.openEditor(input1);
        assert_1.default.strictEqual(editor, editorService.activeEditorPane);
        editorViewState.set();
        await editorService.openEditor(input2);
        await editorViewState.openTransientEditor(input3);
        await editorViewState.openTransientEditor(input4);
        await editorViewState.restore();
        assert_1.default.strictEqual(part.activeGroup.activeEditor?.resource, input1.resource);
        assert_1.default.deepStrictEqual(part.activeGroup.getEditors(editor_js_1.EditorsOrder.MOST_RECENTLY_ACTIVE).map(e => e.resource), [input1.resource, input2.resource]);
        if (part.activeGroup.activeEditorPane?.getSelection) {
            assert_1.default.deepStrictEqual(part.activeGroup.activeEditorPane?.getSelection(), input1.options.selection);
        }
        await part.activeGroup.closeAllEditors();
    });
});
