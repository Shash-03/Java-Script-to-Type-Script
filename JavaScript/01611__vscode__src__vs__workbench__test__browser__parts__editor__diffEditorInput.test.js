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
const editorInput_js_1 = require("../../../../common/editor/editorInput.js");
const diffEditorInput_js_1 = require("../../../../common/editor/diffEditorInput.js");
const workbenchTestServices_js_1 = require("../../workbenchTestServices.js");
const editor_js_1 = require("../../../../common/editor.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
suite('Diff editor input', () => {
    class MyEditorInput extends editorInput_js_1.EditorInput {
        constructor(resource = undefined) {
            super();
            this.resource = resource;
        }
        get typeId() { return 'myEditorInput'; }
        resolve() { return null; }
        toUntyped() {
            return { resource: this.resource, options: { override: this.typeId } };
        }
        matches(otherInput) {
            if (super.matches(otherInput)) {
                return true;
            }
            const resource = editor_js_1.EditorResourceAccessor.getCanonicalUri(otherInput);
            return resource?.toString() === this.resource?.toString();
        }
    }
    const disposables = new lifecycle_js_1.DisposableStore();
    teardown(() => {
        disposables.clear();
    });
    test('basics', () => {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        let counter = 0;
        const input = disposables.add(new MyEditorInput());
        disposables.add(input.onWillDispose(() => {
            (0, assert_1.default)(true);
            counter++;
        }));
        const otherInput = disposables.add(new MyEditorInput());
        disposables.add(otherInput.onWillDispose(() => {
            (0, assert_1.default)(true);
            counter++;
        }));
        const diffInput = instantiationService.createInstance(diffEditorInput_js_1.DiffEditorInput, 'name', 'description', input, otherInput, undefined);
        assert_1.default.ok((0, editor_js_1.isDiffEditorInput)(diffInput));
        assert_1.default.ok(!(0, editor_js_1.isDiffEditorInput)(input));
        assert_1.default.strictEqual(diffInput.original, input);
        assert_1.default.strictEqual(diffInput.modified, otherInput);
        (0, assert_1.default)(diffInput.matches(diffInput));
        (0, assert_1.default)(!diffInput.matches(otherInput));
        diffInput.dispose();
        assert_1.default.strictEqual(counter, 0);
    });
    test('toUntyped', () => {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        const input = disposables.add(new MyEditorInput(uri_js_1.URI.file('foo/bar1')));
        const otherInput = disposables.add(new MyEditorInput(uri_js_1.URI.file('foo/bar2')));
        const diffInput = instantiationService.createInstance(diffEditorInput_js_1.DiffEditorInput, 'name', 'description', input, otherInput, undefined);
        const untypedDiffInput = diffInput.toUntyped();
        assert_1.default.ok((0, editor_js_1.isResourceDiffEditorInput)(untypedDiffInput));
        assert_1.default.ok(!(0, editor_js_1.isResourceSideBySideEditorInput)(untypedDiffInput));
        assert_1.default.ok(diffInput.matches(untypedDiffInput));
    });
    test('disposes when input inside disposes', function () {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        let counter = 0;
        let input = disposables.add(new MyEditorInput());
        let otherInput = disposables.add(new MyEditorInput());
        const diffInput = disposables.add(instantiationService.createInstance(diffEditorInput_js_1.DiffEditorInput, 'name', 'description', input, otherInput, undefined));
        disposables.add(diffInput.onWillDispose(() => {
            counter++;
            (0, assert_1.default)(true);
        }));
        input.dispose();
        input = disposables.add(new MyEditorInput());
        otherInput = disposables.add(new MyEditorInput());
        const diffInput2 = disposables.add(instantiationService.createInstance(diffEditorInput_js_1.DiffEditorInput, 'name', 'description', input, otherInput, undefined));
        disposables.add(diffInput2.onWillDispose(() => {
            counter++;
            (0, assert_1.default)(true);
        }));
        otherInput.dispose();
        assert_1.default.strictEqual(counter, 2);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
