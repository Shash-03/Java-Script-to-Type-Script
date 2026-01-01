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
const async_js_1 = require("../../../../base/common/async.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extHostExtensionActivator_js_1 = require("../../common/extHostExtensionActivator.js");
const extensionDescriptionRegistry_js_1 = require("../../../services/extensions/common/extensionDescriptionRegistry.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
suite('ExtensionsActivator', () => {
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    const idA = new extensions_js_1.ExtensionIdentifier(`a`);
    const idB = new extensions_js_1.ExtensionIdentifier(`b`);
    const idC = new extensions_js_1.ExtensionIdentifier(`c`);
    test('calls activate only once with sequential activations', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const host = new SimpleExtensionsActivatorHost();
        const activator = createActivator(host, [
            desc(idA)
        ], [], disposables);
        await activator.activateByEvent('*', false);
        assert_1.default.deepStrictEqual(host.activateCalls, [idA]);
        await activator.activateByEvent('*', false);
        assert_1.default.deepStrictEqual(host.activateCalls, [idA]);
        disposables.dispose();
    });
    test('calls activate only once with parallel activations', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const extActivation = new ExtensionActivationPromiseSource();
        const host = new PromiseExtensionsActivatorHost([
            [idA, extActivation]
        ]);
        const activator = createActivator(host, [
            desc(idA, [], ['evt1', 'evt2'])
        ], [], disposables);
        const activate1 = activator.activateByEvent('evt1', false);
        const activate2 = activator.activateByEvent('evt2', false);
        extActivation.resolve();
        await activate1;
        await activate2;
        assert_1.default.deepStrictEqual(host.activateCalls, [idA]);
        disposables.dispose();
    });
    test('activates dependencies first', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const extActivationA = new ExtensionActivationPromiseSource();
        const extActivationB = new ExtensionActivationPromiseSource();
        const host = new PromiseExtensionsActivatorHost([
            [idA, extActivationA],
            [idB, extActivationB]
        ]);
        const activator = createActivator(host, [
            desc(idA, [idB], ['evt1']),
            desc(idB, [], ['evt1']),
        ], [], disposables);
        const activate = activator.activateByEvent('evt1', false);
        await (0, async_js_1.timeout)(0);
        assert_1.default.deepStrictEqual(host.activateCalls, [idB]);
        extActivationB.resolve();
        await (0, async_js_1.timeout)(0);
        assert_1.default.deepStrictEqual(host.activateCalls, [idB, idA]);
        extActivationA.resolve();
        await (0, async_js_1.timeout)(0);
        await activate;
        assert_1.default.deepStrictEqual(host.activateCalls, [idB, idA]);
        disposables.dispose();
    });
    test('Supports having resolved extensions', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const host = new SimpleExtensionsActivatorHost();
        const bExt = desc(idB);
        delete bExt.main;
        delete bExt.browser;
        const activator = createActivator(host, [
            desc(idA, [idB])
        ], [bExt], disposables);
        await activator.activateByEvent('*', false);
        assert_1.default.deepStrictEqual(host.activateCalls, [idA]);
        disposables.dispose();
    });
    test('Supports having external extensions', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const extActivationA = new ExtensionActivationPromiseSource();
        const extActivationB = new ExtensionActivationPromiseSource();
        const host = new PromiseExtensionsActivatorHost([
            [idA, extActivationA],
            [idB, extActivationB]
        ]);
        const bExt = desc(idB);
        bExt.api = 'none';
        const activator = createActivator(host, [
            desc(idA, [idB])
        ], [bExt], disposables);
        const activate = activator.activateByEvent('*', false);
        await (0, async_js_1.timeout)(0);
        assert_1.default.deepStrictEqual(host.activateCalls, [idB]);
        extActivationB.resolve();
        await (0, async_js_1.timeout)(0);
        assert_1.default.deepStrictEqual(host.activateCalls, [idB, idA]);
        extActivationA.resolve();
        await activate;
        assert_1.default.deepStrictEqual(host.activateCalls, [idB, idA]);
        disposables.dispose();
    });
    test('Error: activateById with missing extension', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const host = new SimpleExtensionsActivatorHost();
        const activator = createActivator(host, [
            desc(idA),
            desc(idB),
        ], [], disposables);
        let error = undefined;
        try {
            await activator.activateById(idC, { startup: false, extensionId: idC, activationEvent: 'none' });
        }
        catch (err) {
            error = err;
        }
        assert_1.default.strictEqual(typeof error === 'undefined', false);
        disposables.dispose();
    });
    test('Error: dependency missing', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const host = new SimpleExtensionsActivatorHost();
        const activator = createActivator(host, [
            desc(idA, [idB]),
        ], [], disposables);
        await activator.activateByEvent('*', false);
        assert_1.default.deepStrictEqual(host.errors.length, 1);
        assert_1.default.deepStrictEqual(host.errors[0][0], idA);
        disposables.dispose();
    });
    test('Error: dependency activation failed', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const extActivationA = new ExtensionActivationPromiseSource();
        const extActivationB = new ExtensionActivationPromiseSource();
        const host = new PromiseExtensionsActivatorHost([
            [idA, extActivationA],
            [idB, extActivationB]
        ]);
        const activator = createActivator(host, [
            desc(idA, [idB]),
            desc(idB)
        ], [], disposables);
        const activate = activator.activateByEvent('*', false);
        extActivationB.reject(new Error(`b fails!`));
        await activate;
        assert_1.default.deepStrictEqual(host.errors.length, 2);
        assert_1.default.deepStrictEqual(host.errors[0][0], idB);
        assert_1.default.deepStrictEqual(host.errors[1][0], idA);
        disposables.dispose();
    });
    test('issue #144518: Problem with git extension and vscode-icons', async () => {
        const disposables = new lifecycle_js_1.DisposableStore();
        const extActivationA = new ExtensionActivationPromiseSource();
        const extActivationB = new ExtensionActivationPromiseSource();
        const extActivationC = new ExtensionActivationPromiseSource();
        const host = new PromiseExtensionsActivatorHost([
            [idA, extActivationA],
            [idB, extActivationB],
            [idC, extActivationC]
        ]);
        const activator = createActivator(host, [
            desc(idA, [idB]),
            desc(idB),
            desc(idC),
        ], [], disposables);
        activator.activateByEvent('*', false);
        assert_1.default.deepStrictEqual(host.activateCalls, [idB, idC]);
        extActivationB.resolve();
        await (0, async_js_1.timeout)(0);
        assert_1.default.deepStrictEqual(host.activateCalls, [idB, idC, idA]);
        extActivationA.resolve();
        disposables.dispose();
    });
    class SimpleExtensionsActivatorHost {
        constructor() {
            this.activateCalls = [];
            this.errors = [];
        }
        onExtensionActivationError(extensionId, error, missingExtensionDependency) {
            this.errors.push([extensionId, error, missingExtensionDependency]);
        }
        actualActivateExtension(extensionId, reason) {
            this.activateCalls.push(extensionId);
            return Promise.resolve(new extHostExtensionActivator_js_1.EmptyExtension(extHostExtensionActivator_js_1.ExtensionActivationTimes.NONE));
        }
    }
    class PromiseExtensionsActivatorHost extends SimpleExtensionsActivatorHost {
        constructor(_promises) {
            super();
            this._promises = _promises;
        }
        actualActivateExtension(extensionId, reason) {
            this.activateCalls.push(extensionId);
            for (const [id, promiseSource] of this._promises) {
                if (id.value === extensionId.value) {
                    return promiseSource.promise;
                }
            }
            throw new Error(`Unexpected!`);
        }
    }
    class ExtensionActivationPromiseSource {
        constructor() {
            ({ promise: this.promise, resolve: this._resolve, reject: this._reject } = (0, async_js_1.promiseWithResolvers)());
        }
        resolve() {
            this._resolve(new extHostExtensionActivator_js_1.EmptyExtension(extHostExtensionActivator_js_1.ExtensionActivationTimes.NONE));
        }
        reject(err) {
            this._reject(err);
        }
    }
    const basicActivationEventsReader = {
        readActivationEvents: (extensionDescription) => {
            return extensionDescription.activationEvents?.slice() ?? [];
        }
    };
    function createActivator(host, extensionDescriptions, otherHostExtensionDescriptions = [], disposables) {
        const registry = disposables.add(new extensionDescriptionRegistry_js_1.ExtensionDescriptionRegistry(basicActivationEventsReader, extensionDescriptions));
        const globalRegistry = disposables.add(new extensionDescriptionRegistry_js_1.ExtensionDescriptionRegistry(basicActivationEventsReader, extensionDescriptions.concat(otherHostExtensionDescriptions)));
        return disposables.add(new extHostExtensionActivator_js_1.ExtensionsActivator(registry, globalRegistry, host, new log_js_1.NullLogService()));
    }
    function desc(id, deps = [], activationEvents = ['*']) {
        return {
            name: id.value,
            publisher: 'test',
            version: '0.0.0',
            engines: { vscode: '^1.0.0' },
            identifier: id,
            extensionLocation: uri_js_1.URI.parse(`nothing://nowhere`),
            isBuiltin: false,
            isUnderDevelopment: false,
            isUserBuiltin: false,
            activationEvents,
            main: 'index.js',
            targetPlatform: extensions_js_1.TargetPlatform.UNDEFINED,
            extensionDependencies: deps.map(d => d.value),
            enabledApiProposals: undefined,
            preRelease: false,
        };
    }
});
