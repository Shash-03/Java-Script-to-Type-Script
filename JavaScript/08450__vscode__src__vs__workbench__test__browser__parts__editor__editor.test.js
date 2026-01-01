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
const editor_js_1 = require("../../../../common/editor.js");
const diffEditorInput_js_1 = require("../../../../common/editor/diffEditorInput.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const workbenchTestServices_js_1 = require("../../workbenchTestServices.js");
const network_js_1 = require("../../../../../base/common/network.js");
const untitledTextEditorInput_js_1 = require("../../../../services/untitled/common/untitledTextEditorInput.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const descriptors_js_1 = require("../../../../../platform/instantiation/common/descriptors.js");
const editor_js_2 = require("../../../../browser/editor.js");
const editorGroupsService_js_1 = require("../../../../services/editor/common/editorGroupsService.js");
const editorService_js_1 = require("../../../../services/editor/browser/editorService.js");
const editorService_js_2 = require("../../../../services/editor/common/editorService.js");
const sideBySideEditorInput_js_1 = require("../../../../common/editor/sideBySideEditorInput.js");
const editor_js_3 = require("../../../../../platform/editor/common/editor.js");
const position_js_1 = require("../../../../../editor/common/core/position.js");
suite('Workbench editor utils', () => {
    class TestEditorInputWithPreferredResource extends workbenchTestServices_js_1.TestEditorInput {
        constructor(resource, preferredResource, typeId) {
            super(resource, typeId);
            this.preferredResource = preferredResource;
        }
    }
    const disposables = new lifecycle_js_1.DisposableStore();
    const TEST_EDITOR_ID = 'MyTestEditorForEditors';
    let instantiationService;
    let accessor;
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        accessor = instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
        disposables.add(accessor.untitledTextEditorService);
        disposables.add((0, workbenchTestServices_js_1.registerTestFileEditor)());
        disposables.add((0, workbenchTestServices_js_1.registerTestSideBySideEditor)());
        disposables.add((0, workbenchTestServices_js_1.registerTestResourceEditor)());
        disposables.add((0, workbenchTestServices_js_1.registerTestEditor)(TEST_EDITOR_ID, [new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_1.TestFileEditorInput)]));
    });
    teardown(() => {
        disposables.clear();
    });
    test('untyped check functions', () => {
        assert_1.default.ok(!(0, editor_js_1.isResourceEditorInput)(undefined));
        assert_1.default.ok(!(0, editor_js_1.isResourceEditorInput)({}));
        assert_1.default.ok(!(0, editor_js_1.isResourceEditorInput)({ original: { resource: uri_js_1.URI.file('/') }, modified: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok((0, editor_js_1.isResourceEditorInput)({ resource: uri_js_1.URI.file('/') }));
        assert_1.default.ok(!(0, editor_js_1.isUntitledResourceEditorInput)(undefined));
        assert_1.default.ok((0, editor_js_1.isUntitledResourceEditorInput)({}));
        assert_1.default.ok((0, editor_js_1.isUntitledResourceEditorInput)({ resource: uri_js_1.URI.file('/').with({ scheme: network_js_1.Schemas.untitled }) }));
        assert_1.default.ok((0, editor_js_1.isUntitledResourceEditorInput)({ resource: uri_js_1.URI.file('/'), forceUntitled: true }));
        assert_1.default.ok(!(0, editor_js_1.isResourceDiffEditorInput)(undefined));
        assert_1.default.ok(!(0, editor_js_1.isResourceDiffEditorInput)({}));
        assert_1.default.ok(!(0, editor_js_1.isResourceDiffEditorInput)({ resource: uri_js_1.URI.file('/') }));
        assert_1.default.ok((0, editor_js_1.isResourceDiffEditorInput)({ original: { resource: uri_js_1.URI.file('/') }, modified: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok((0, editor_js_1.isResourceDiffEditorInput)({ original: { resource: uri_js_1.URI.file('/') }, modified: { resource: uri_js_1.URI.file('/') }, primary: { resource: uri_js_1.URI.file('/') }, secondary: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok(!(0, editor_js_1.isResourceDiffEditorInput)({ primary: { resource: uri_js_1.URI.file('/') }, secondary: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok(!(0, editor_js_1.isResourceSideBySideEditorInput)(undefined));
        assert_1.default.ok(!(0, editor_js_1.isResourceSideBySideEditorInput)({}));
        assert_1.default.ok(!(0, editor_js_1.isResourceSideBySideEditorInput)({ resource: uri_js_1.URI.file('/') }));
        assert_1.default.ok((0, editor_js_1.isResourceSideBySideEditorInput)({ primary: { resource: uri_js_1.URI.file('/') }, secondary: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok(!(0, editor_js_1.isResourceSideBySideEditorInput)({ original: { resource: uri_js_1.URI.file('/') }, modified: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok(!(0, editor_js_1.isResourceSideBySideEditorInput)({ primary: { resource: uri_js_1.URI.file('/') }, secondary: { resource: uri_js_1.URI.file('/') }, original: { resource: uri_js_1.URI.file('/') }, modified: { resource: uri_js_1.URI.file('/') } }));
        assert_1.default.ok(!(0, editor_js_1.isResourceMergeEditorInput)(undefined));
        assert_1.default.ok(!(0, editor_js_1.isResourceMergeEditorInput)({}));
        assert_1.default.ok(!(0, editor_js_1.isResourceMergeEditorInput)({ resource: uri_js_1.URI.file('/') }));
        assert_1.default.ok((0, editor_js_1.isResourceMergeEditorInput)({ input1: { resource: uri_js_1.URI.file('/') }, input2: { resource: uri_js_1.URI.file('/') }, base: { resource: uri_js_1.URI.file('/') }, result: { resource: uri_js_1.URI.file('/') } }));
    });
    test('EditorInputCapabilities', () => {
        const testInput1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.file('resource1'), 'testTypeId'));
        const testInput2 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.file('resource2'), 'testTypeId'));
        testInput1.capabilities = editor_js_1.EditorInputCapabilities.None;
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.None), true);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.Readonly), false);
        assert_1.default.strictEqual(testInput1.isReadonly(), false);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.Untitled), false);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.RequiresTrust), false);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.Singleton), false);
        testInput1.capabilities |= editor_js_1.EditorInputCapabilities.Readonly;
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.Readonly), true);
        assert_1.default.strictEqual(!!testInput1.isReadonly(), true);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.None), false);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.Untitled), false);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.RequiresTrust), false);
        assert_1.default.strictEqual(testInput1.hasCapability(editor_js_1.EditorInputCapabilities.Singleton), false);
        testInput1.capabilities = editor_js_1.EditorInputCapabilities.None;
        testInput2.capabilities = editor_js_1.EditorInputCapabilities.None;
        const sideBySideInput = instantiationService.createInstance(sideBySideEditorInput_js_1.SideBySideEditorInput, 'name', undefined, testInput1, testInput2);
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.MultipleEditors), true);
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Readonly), false);
        assert_1.default.strictEqual(sideBySideInput.isReadonly(), false);
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Untitled), false);
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.RequiresTrust), false);
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Singleton), false);
        testInput1.capabilities |= editor_js_1.EditorInputCapabilities.Readonly;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Readonly), false);
        assert_1.default.strictEqual(sideBySideInput.isReadonly(), false);
        testInput2.capabilities |= editor_js_1.EditorInputCapabilities.Readonly;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Readonly), true);
        assert_1.default.strictEqual(!!sideBySideInput.isReadonly(), true);
        testInput1.capabilities |= editor_js_1.EditorInputCapabilities.Untitled;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Untitled), false);
        testInput2.capabilities |= editor_js_1.EditorInputCapabilities.Untitled;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Untitled), true);
        testInput1.capabilities |= editor_js_1.EditorInputCapabilities.RequiresTrust;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.RequiresTrust), true);
        testInput2.capabilities |= editor_js_1.EditorInputCapabilities.RequiresTrust;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.RequiresTrust), true);
        testInput1.capabilities |= editor_js_1.EditorInputCapabilities.Singleton;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Singleton), true);
        testInput2.capabilities |= editor_js_1.EditorInputCapabilities.Singleton;
        assert_1.default.strictEqual(sideBySideInput.hasCapability(editor_js_1.EditorInputCapabilities.Singleton), true);
    });
    test('EditorResourceAccessor - typed inputs', () => {
        const service = accessor.untitledTextEditorService;
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(null));
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(null));
        const untitled = disposables.add(instantiationService.createInstance(untitledTextEditorInput_js_1.UntitledTextEditorInput, service.create()));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled)?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { filterByScheme: network_js_1.Schemas.file }));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled)?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { filterByScheme: network_js_1.Schemas.file }));
        const file = disposables.add(new workbenchTestServices_js_1.TestEditorInput(uri_js_1.URI.file('/some/path.txt'), 'editorResourceFileTest'));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file)?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { filterByScheme: network_js_1.Schemas.untitled }));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file)?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(file, { filterByScheme: network_js_1.Schemas.untitled }));
        const diffInput = instantiationService.createInstance(diffEditorInput_js_1.DiffEditorInput, 'name', 'description', untitled, file, undefined);
        const sideBySideInput = instantiationService.createInstance(sideBySideEditorInput_js_1.SideBySideEditorInput, 'name', 'description', untitled, file);
        for (const input of [diffInput, sideBySideInput]) {
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(input));
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { filterByScheme: network_js_1.Schemas.file }));
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.file }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).secondary.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.untitled }).secondary.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).secondary.toString(), untitled.resource.toString());
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(input));
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(input, { filterByScheme: network_js_1.Schemas.file }));
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.file }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).secondary.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.untitled }).secondary.toString(), untitled.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(input, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).secondary.toString(), untitled.resource.toString());
        }
        const resource = uri_js_1.URI.file('/some/path.txt');
        const preferredResource = uri_js_1.URI.file('/some/PATH.txt');
        const fileWithPreferredResource = disposables.add(new TestEditorInputWithPreferredResource(uri_js_1.URI.file('/some/path.txt'), uri_js_1.URI.file('/some/PATH.txt'), 'editorResourceFileTest'));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(fileWithPreferredResource)?.toString(), resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(fileWithPreferredResource)?.toString(), preferredResource.toString());
    });
    test('EditorResourceAccessor - untyped inputs', () => {
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(null));
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(null));
        const untitledURI = uri_js_1.URI.from({
            scheme: network_js_1.Schemas.untitled,
            authority: 'foo',
            path: '/bar'
        });
        const untitled = {
            resource: untitledURI
        };
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled)?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource?.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(untitled, { filterByScheme: network_js_1.Schemas.file }));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled)?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource?.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource?.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(untitled, { filterByScheme: network_js_1.Schemas.file }));
        const file = {
            resource: uri_js_1.URI.file('/some/path.txt')
        };
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file)?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(file, { filterByScheme: network_js_1.Schemas.untitled }));
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file)?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.ANY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(file, { filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
        assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(file, { filterByScheme: network_js_1.Schemas.untitled }));
        const diffInput = { original: untitled, modified: file };
        const sideBySideInput = { primary: file, secondary: untitled };
        for (const untypedInput of [diffInput, sideBySideInput]) {
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput));
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { filterByScheme: network_js_1.Schemas.file }));
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.file }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).secondary.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.untitled }).secondary.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).secondary.toString(), untitled.resource?.toString());
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput));
            assert_1.default.ok(!editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { filterByScheme: network_js_1.Schemas.file }));
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: network_js_1.Schemas.file })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY })?.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: network_js_1.Schemas.untitled })?.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.SECONDARY, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] })?.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.file }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).primary.toString(), file.resource.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH }).secondary.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: network_js_1.Schemas.untitled }).secondary.toString(), untitled.resource?.toString());
            assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(untypedInput, { supportSideBySide: editor_js_1.SideBySideEditor.BOTH, filterByScheme: [network_js_1.Schemas.file, network_js_1.Schemas.untitled] }).secondary.toString(), untitled.resource?.toString());
        }
        const fileMerge = {
            input1: { resource: uri_js_1.URI.file('/some/remote.txt') },
            input2: { resource: uri_js_1.URI.file('/some/local.txt') },
            base: { resource: uri_js_1.URI.file('/some/base.txt') },
            result: { resource: uri_js_1.URI.file('/some/merged.txt') }
        };
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getCanonicalUri(fileMerge)?.toString(), fileMerge.result.resource.toString());
        assert_1.default.strictEqual(editor_js_1.EditorResourceAccessor.getOriginalUri(fileMerge)?.toString(), fileMerge.result.resource.toString());
    });
    test('isEditorIdentifier', () => {
        assert_1.default.strictEqual((0, editor_js_1.isEditorIdentifier)(undefined), false);
        assert_1.default.strictEqual((0, editor_js_1.isEditorIdentifier)('undefined'), false);
        const testInput1 = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.file('resource1'), 'testTypeId'));
        assert_1.default.strictEqual((0, editor_js_1.isEditorIdentifier)(testInput1), false);
        assert_1.default.strictEqual((0, editor_js_1.isEditorIdentifier)({ editor: testInput1, groupId: 3 }), true);
    });
    test('isEditorInputWithOptionsAndGroup', () => {
        const editorInput = disposables.add(new workbenchTestServices_js_1.TestFileEditorInput(uri_js_1.URI.file('resource1'), 'testTypeId'));
        assert_1.default.strictEqual((0, editor_js_1.isEditorInput)(editorInput), true);
        assert_1.default.strictEqual((0, editor_js_1.isEditorInputWithOptions)(editorInput), false);
        assert_1.default.strictEqual((0, editor_js_1.isEditorInputWithOptionsAndGroup)(editorInput), false);
        const editorInputWithOptions = { editor: editorInput, options: { override: editor_js_3.EditorResolution.PICK } };
        assert_1.default.strictEqual((0, editor_js_1.isEditorInput)(editorInputWithOptions), false);
        assert_1.default.strictEqual((0, editor_js_1.isEditorInputWithOptions)(editorInputWithOptions), true);
        assert_1.default.strictEqual((0, editor_js_1.isEditorInputWithOptionsAndGroup)(editorInputWithOptions), false);
        const service = accessor.editorGroupService;
        const editorInputWithOptionsAndGroup = { editor: editorInput, options: { override: editor_js_3.EditorResolution.PICK }, group: service.activeGroup };
        assert_1.default.strictEqual((0, editor_js_1.isEditorInput)(editorInputWithOptionsAndGroup), false);
        assert_1.default.strictEqual((0, editor_js_1.isEditorInputWithOptions)(editorInputWithOptionsAndGroup), true);
        assert_1.default.strictEqual((0, editor_js_1.isEditorInputWithOptionsAndGroup)(editorInputWithOptionsAndGroup), true);
    });
    test('isTextEditorViewState', () => {
        assert_1.default.strictEqual((0, editor_js_1.isTextEditorViewState)(undefined), false);
        assert_1.default.strictEqual((0, editor_js_1.isTextEditorViewState)({}), false);
        const codeEditorViewState = {
            contributionsState: {},
            cursorState: [],
            viewState: {
                scrollLeft: 0,
                firstPosition: new position_js_1.Position(1, 1),
                firstPositionDeltaTop: 1
            }
        };
        assert_1.default.strictEqual((0, editor_js_1.isTextEditorViewState)(codeEditorViewState), true);
        const diffEditorViewState = {
            original: codeEditorViewState,
            modified: codeEditorViewState
        };
        assert_1.default.strictEqual((0, editor_js_1.isTextEditorViewState)(diffEditorViewState), true);
    });
    test('whenEditorClosed (single editor)', async function () {
        return testWhenEditorClosed(false, false, utils_js_1.toResource.call(this, '/path/index.txt'));
    });
    test('whenEditorClosed (multiple editor)', async function () {
        return testWhenEditorClosed(false, false, utils_js_1.toResource.call(this, '/path/index.txt'), utils_js_1.toResource.call(this, '/test.html'));
    });
    test('whenEditorClosed (single editor, diff editor)', async function () {
        return testWhenEditorClosed(true, false, utils_js_1.toResource.call(this, '/path/index.txt'));
    });
    test('whenEditorClosed (multiple editor, diff editor)', async function () {
        return testWhenEditorClosed(true, false, utils_js_1.toResource.call(this, '/path/index.txt'), utils_js_1.toResource.call(this, '/test.html'));
    });
    test('whenEditorClosed (single custom editor)', async function () {
        return testWhenEditorClosed(false, true, utils_js_1.toResource.call(this, '/path/index.txt'));
    });
    test('whenEditorClosed (multiple custom editor)', async function () {
        return testWhenEditorClosed(false, true, utils_js_1.toResource.call(this, '/path/index.txt'), utils_js_1.toResource.call(this, '/test.html'));
    });
    async function createServices() {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        const part = await (0, workbenchTestServices_js_1.createEditorPart)(instantiationService, disposables);
        instantiationService.stub(editorGroupsService_js_1.IEditorGroupsService, part);
        const editorService = disposables.add(instantiationService.createInstance(editorService_js_1.EditorService, undefined));
        instantiationService.stub(editorService_js_2.IEditorService, editorService);
        return instantiationService.createInstance(workbenchTestServices_js_1.TestServiceAccessor);
    }
    async function testWhenEditorClosed(sideBySide, custom, ...resources) {
        const accessor = await createServices();
        for (const resource of resources) {
            if (custom) {
                await accessor.editorService.openEditor(new workbenchTestServices_js_1.TestFileEditorInput(resource, 'testTypeId'), { pinned: true });
            }
            else if (sideBySide) {
                await accessor.editorService.openEditor(instantiationService.createInstance(sideBySideEditorInput_js_1.SideBySideEditorInput, 'testSideBySideEditor', undefined, new workbenchTestServices_js_1.TestFileEditorInput(resource, 'testTypeId'), new workbenchTestServices_js_1.TestFileEditorInput(resource, 'testTypeId')), { pinned: true });
            }
            else {
                await accessor.editorService.openEditor({ resource, options: { pinned: true } });
            }
        }
        const closedPromise = accessor.instantitionService.invokeFunction(accessor => (0, editor_js_2.whenEditorClosed)(accessor, resources));
        accessor.editorGroupService.activeGroup.closeAllEditors();
        await closedPromise;
    }
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
