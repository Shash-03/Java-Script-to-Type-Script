"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./media/actions.css");
const nls_js_1 = require("../../../nls.js");
const keybinding_js_1 = require("../../../platform/keybinding/common/keybinding.js");
const event_js_1 = require("../../../base/browser/event.js");
const color_js_1 = require("../../../base/common/color.js");
const event_js_2 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const dom_js_1 = require("../../../base/browser/dom.js");
const domStylesheets_js_1 = require("../../../base/browser/domStylesheets.js");
const configuration_js_1 = require("../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../platform/contextkey/common/contextkey.js");
const keyboardEvent_js_1 = require("../../../base/browser/keyboardEvent.js");
const async_js_1 = require("../../../base/common/async.js");
const layoutService_js_1 = require("../../../platform/layout/browser/layoutService.js");
const platform_js_1 = require("../../../platform/registry/common/platform.js");
const actions_js_1 = require("../../../platform/actions/common/actions.js");
const storage_js_1 = require("../../../platform/storage/common/storage.js");
const numbers_js_1 = require("../../../base/common/numbers.js");
const keyCodes_js_1 = require("../../../base/common/keyCodes.js");
const configurationRegistry_js_1 = require("../../../platform/configuration/common/configurationRegistry.js");
const log_js_1 = require("../../../platform/log/common/log.js");
const workingCopyService_js_1 = require("../../services/workingCopy/common/workingCopyService.js");
const actionCommonCategories_js_1 = require("../../../platform/action/common/actionCommonCategories.js");
const workingCopyBackup_js_1 = require("../../services/workingCopy/common/workingCopyBackup.js");
const keybindingResolver_js_1 = require("../../../platform/keybinding/common/keybindingResolver.js");
const dialogs_js_1 = require("../../../platform/dialogs/common/dialogs.js");
const output_js_1 = require("../../services/output/common/output.js");
const logConstants_js_1 = require("../../services/log/common/logConstants.js");
const files_js_1 = require("../../../platform/files/common/files.js");
const quickInput_js_1 = require("../../../platform/quickinput/common/quickInput.js");
const userDataProfile_js_1 = require("../../services/userDataProfile/common/userDataProfile.js");
const editorService_js_1 = require("../../services/editor/common/editorService.js");
const product_js_1 = __importDefault(require("../../../platform/product/common/product.js"));
const commands_js_1 = require("../../../platform/commands/common/commands.js");
const environment_js_1 = require("../../../platform/environment/common/environment.js");
const productService_js_1 = require("../../../platform/product/common/productService.js");
const defaultAccount_js_1 = require("../../../platform/defaultAccount/common/defaultAccount.js");
const authentication_js_1 = require("../../services/authentication/common/authentication.js");
const authenticationAccessService_js_1 = require("../../services/authentication/browser/authenticationAccessService.js");
const policy_js_1 = require("../../../platform/policy/common/policy.js");
class InspectContextKeysAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.inspectContextKeys',
            title: (0, nls_js_1.localize2)('inspect context keys', 'Inspect Context Keys'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    run(accessor) {
        const contextKeyService = accessor.get(contextkey_js_1.IContextKeyService);
        const disposables = new lifecycle_js_1.DisposableStore();
        const stylesheet = (0, domStylesheets_js_1.createStyleSheet)(undefined, undefined, disposables);
        (0, domStylesheets_js_1.createCSSRule)('*', 'cursor: crosshair !important;', stylesheet);
        const hoverFeedback = document.createElement('div');
        const activeDocument = (0, dom_js_1.getActiveDocument)();
        activeDocument.body.appendChild(hoverFeedback);
        disposables.add((0, lifecycle_js_1.toDisposable)(() => hoverFeedback.remove()));
        hoverFeedback.style.position = 'absolute';
        hoverFeedback.style.pointerEvents = 'none';
        hoverFeedback.style.backgroundColor = 'rgba(255, 0, 0, 0.5)';
        hoverFeedback.style.zIndex = '1000';
        const onMouseMove = disposables.add(new event_js_1.DomEmitter(activeDocument, 'mousemove', true));
        disposables.add(onMouseMove.event(e => {
            const target = e.target;
            const position = (0, dom_js_1.getDomNodePagePosition)(target);
            hoverFeedback.style.top = `${position.top}px`;
            hoverFeedback.style.left = `${position.left}px`;
            hoverFeedback.style.width = `${position.width}px`;
            hoverFeedback.style.height = `${position.height}px`;
        }));
        const onMouseDown = disposables.add(new event_js_1.DomEmitter(activeDocument, 'mousedown', true));
        event_js_2.Event.once(onMouseDown.event)(e => { e.preventDefault(); e.stopPropagation(); }, null, disposables);
        const onMouseUp = disposables.add(new event_js_1.DomEmitter(activeDocument, 'mouseup', true));
        event_js_2.Event.once(onMouseUp.event)(e => {
            e.preventDefault();
            e.stopPropagation();
            const context = contextKeyService.getContext(e.target);
            console.log(context.collectAllValues());
            (0, lifecycle_js_1.dispose)(disposables);
        }, null, disposables);
    }
}
class ToggleScreencastModeAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.toggleScreencastMode',
            title: (0, nls_js_1.localize2)('toggle screencast mode', 'Toggle Screencast Mode'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    run(accessor) {
        if (ToggleScreencastModeAction.disposable) {
            ToggleScreencastModeAction.disposable.dispose();
            ToggleScreencastModeAction.disposable = undefined;
            return;
        }
        const layoutService = accessor.get(layoutService_js_1.ILayoutService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const keybindingService = accessor.get(keybinding_js_1.IKeybindingService);
        const disposables = new lifecycle_js_1.DisposableStore();
        const container = layoutService.activeContainer;
        const mouseMarker = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.screencast-mouse'));
        disposables.add((0, lifecycle_js_1.toDisposable)(() => mouseMarker.remove()));
        const keyboardMarker = (0, dom_js_1.append)(container, (0, dom_js_1.$)('.screencast-keyboard'));
        disposables.add((0, lifecycle_js_1.toDisposable)(() => keyboardMarker.remove()));
        const onMouseDown = disposables.add(new event_js_2.Emitter());
        const onMouseUp = disposables.add(new event_js_2.Emitter());
        const onMouseMove = disposables.add(new event_js_2.Emitter());
        function registerContainerListeners(container, windowDisposables) {
            const listeners = new lifecycle_js_1.DisposableStore();
            listeners.add(listeners.add(new event_js_1.DomEmitter(container, 'mousedown', true)).event(e => onMouseDown.fire(e)));
            listeners.add(listeners.add(new event_js_1.DomEmitter(container, 'mouseup', true)).event(e => onMouseUp.fire(e)));
            listeners.add(listeners.add(new event_js_1.DomEmitter(container, 'mousemove', true)).event(e => onMouseMove.fire(e)));
            windowDisposables.add(listeners);
            disposables.add((0, lifecycle_js_1.toDisposable)(() => windowDisposables.delete(listeners)));
            disposables.add(listeners);
        }
        for (const { window, disposables } of (0, dom_js_1.getWindows)()) {
            registerContainerListeners(layoutService.getContainer(window), disposables);
        }
        disposables.add((0, dom_js_1.onDidRegisterWindow)(({ window, disposables }) => registerContainerListeners(layoutService.getContainer(window), disposables)));
        disposables.add(layoutService.onDidChangeActiveContainer(() => {
            layoutService.activeContainer.appendChild(mouseMarker);
            layoutService.activeContainer.appendChild(keyboardMarker);
        }));
        const updateMouseIndicatorColor = () => {
            mouseMarker.style.borderColor = color_js_1.Color.fromHex(configurationService.getValue('screencastMode.mouseIndicatorColor')).toString();
        };
        let mouseIndicatorSize;
        const updateMouseIndicatorSize = () => {
            mouseIndicatorSize = (0, numbers_js_1.clamp)(configurationService.getValue('screencastMode.mouseIndicatorSize') || 20, 20, 100);
            mouseMarker.style.height = `${mouseIndicatorSize}px`;
            mouseMarker.style.width = `${mouseIndicatorSize}px`;
        };
        updateMouseIndicatorColor();
        updateMouseIndicatorSize();
        disposables.add(onMouseDown.event(e => {
            mouseMarker.style.top = `${e.clientY - mouseIndicatorSize / 2}px`;
            mouseMarker.style.left = `${e.clientX - mouseIndicatorSize / 2}px`;
            mouseMarker.style.display = 'block';
            mouseMarker.style.transform = `scale(${1})`;
            mouseMarker.style.transition = 'transform 0.1s';
            const mouseMoveListener = onMouseMove.event(e => {
                mouseMarker.style.top = `${e.clientY - mouseIndicatorSize / 2}px`;
                mouseMarker.style.left = `${e.clientX - mouseIndicatorSize / 2}px`;
                mouseMarker.style.transform = `scale(${.8})`;
            });
            event_js_2.Event.once(onMouseUp.event)(() => {
                mouseMarker.style.display = 'none';
                mouseMoveListener.dispose();
            });
        }));
        const updateKeyboardFontSize = () => {
            keyboardMarker.style.fontSize = `${(0, numbers_js_1.clamp)(configurationService.getValue('screencastMode.fontSize') || 56, 20, 100)}px`;
        };
        const updateKeyboardMarker = () => {
            keyboardMarker.style.bottom = `${(0, numbers_js_1.clamp)(configurationService.getValue('screencastMode.verticalOffset') || 0, 0, 90)}%`;
        };
        let keyboardMarkerTimeout;
        const updateKeyboardMarkerTimeout = () => {
            keyboardMarkerTimeout = (0, numbers_js_1.clamp)(configurationService.getValue('screencastMode.keyboardOverlayTimeout') || 800, 500, 5000);
        };
        updateKeyboardFontSize();
        updateKeyboardMarker();
        updateKeyboardMarkerTimeout();
        disposables.add(configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('screencastMode.verticalOffset')) {
                updateKeyboardMarker();
            }
            if (e.affectsConfiguration('screencastMode.fontSize')) {
                updateKeyboardFontSize();
            }
            if (e.affectsConfiguration('screencastMode.keyboardOverlayTimeout')) {
                updateKeyboardMarkerTimeout();
            }
            if (e.affectsConfiguration('screencastMode.mouseIndicatorColor')) {
                updateMouseIndicatorColor();
            }
            if (e.affectsConfiguration('screencastMode.mouseIndicatorSize')) {
                updateMouseIndicatorSize();
            }
        }));
        const onKeyDown = disposables.add(new event_js_2.Emitter());
        const onCompositionStart = disposables.add(new event_js_2.Emitter());
        const onCompositionUpdate = disposables.add(new event_js_2.Emitter());
        const onCompositionEnd = disposables.add(new event_js_2.Emitter());
        function registerWindowListeners(window, windowDisposables) {
            const listeners = new lifecycle_js_1.DisposableStore();
            listeners.add(listeners.add(new event_js_1.DomEmitter(window, 'keydown', true)).event(e => onKeyDown.fire(e)));
            listeners.add(listeners.add(new event_js_1.DomEmitter(window, 'compositionstart', true)).event(e => onCompositionStart.fire(e)));
            listeners.add(listeners.add(new event_js_1.DomEmitter(window, 'compositionupdate', true)).event(e => onCompositionUpdate.fire(e)));
            listeners.add(listeners.add(new event_js_1.DomEmitter(window, 'compositionend', true)).event(e => onCompositionEnd.fire(e)));
            windowDisposables.add(listeners);
            disposables.add((0, lifecycle_js_1.toDisposable)(() => windowDisposables.delete(listeners)));
            disposables.add(listeners);
        }
        for (const { window, disposables } of (0, dom_js_1.getWindows)()) {
            registerWindowListeners(window, disposables);
        }
        disposables.add((0, dom_js_1.onDidRegisterWindow)(({ window, disposables }) => registerWindowListeners(window, disposables)));
        let length = 0;
        let composing = undefined;
        let imeBackSpace = false;
        const clearKeyboardScheduler = disposables.add(new async_js_1.RunOnceScheduler(() => {
            keyboardMarker.textContent = '';
            composing = undefined;
            length = 0;
        }, keyboardMarkerTimeout));
        disposables.add(onCompositionStart.event(e => {
            imeBackSpace = true;
        }));
        disposables.add(onCompositionUpdate.event(e => {
            if (e.data && imeBackSpace) {
                if (length > 20) {
                    keyboardMarker.innerText = '';
                    length = 0;
                }
                composing = composing ?? (0, dom_js_1.append)(keyboardMarker, (0, dom_js_1.$)('span.key'));
                composing.textContent = e.data;
            }
            else if (imeBackSpace) {
                keyboardMarker.innerText = '';
                (0, dom_js_1.append)(keyboardMarker, (0, dom_js_1.$)('span.key', {}, `Backspace`));
            }
            clearKeyboardScheduler.schedule();
        }));
        disposables.add(onCompositionEnd.event(e => {
            composing = undefined;
            length++;
        }));
        disposables.add(onKeyDown.event(e => {
            if (e.key === 'Process' || /[\uac00-\ud787\u3131-\u314e\u314f-\u3163\u3041-\u3094\u30a1-\u30f4\u30fc\u3005\u3006\u3024\u4e00-\u9fa5]/u.test(e.key)) {
                if (e.code === 'Backspace') {
                    imeBackSpace = true;
                }
                else if (!e.code.includes('Key')) {
                    composing = undefined;
                    imeBackSpace = false;
                }
                else {
                    imeBackSpace = true;
                }
                clearKeyboardScheduler.schedule();
                return;
            }
            if (e.isComposing) {
                return;
            }
            const options = configurationService.getValue('screencastMode.keyboardOptions');
            const event = new keyboardEvent_js_1.StandardKeyboardEvent(e);
            const shortcut = keybindingService.softDispatch(event, event.target);
            // Hide the single arrow key pressed
            if (shortcut.kind === keybindingResolver_js_1.ResultKind.KbFound && shortcut.commandId && !(options.showSingleEditorCursorMoves ?? true) && (['cursorLeft', 'cursorRight', 'cursorUp', 'cursorDown'].includes(shortcut.commandId))) {
                return;
            }
            if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey
                || length > 20
                || event.keyCode === keyCodes_js_1.KeyCode.Backspace || event.keyCode === keyCodes_js_1.KeyCode.Escape
                || event.keyCode === keyCodes_js_1.KeyCode.UpArrow || event.keyCode === keyCodes_js_1.KeyCode.DownArrow
                || event.keyCode === keyCodes_js_1.KeyCode.LeftArrow || event.keyCode === keyCodes_js_1.KeyCode.RightArrow) {
                keyboardMarker.innerText = '';
                length = 0;
            }
            const keybinding = keybindingService.resolveKeyboardEvent(event);
            const commandDetails = (this._isKbFound(shortcut) && shortcut.commandId) ? this.getCommandDetails(shortcut.commandId) : undefined;
            let commandAndGroupLabel = commandDetails?.title;
            let keyLabel = keybinding.getLabel();
            if (commandDetails) {
                if ((options.showCommandGroups ?? false) && commandDetails.category) {
                    commandAndGroupLabel = `${commandDetails.category}: ${commandAndGroupLabel} `;
                }
                if (this._isKbFound(shortcut) && shortcut.commandId) {
                    const keybindings = keybindingService.lookupKeybindings(shortcut.commandId)
                        .filter(k => k.getLabel()?.endsWith(keyLabel ?? ''));
                    if (keybindings.length > 0) {
                        keyLabel = keybindings[keybindings.length - 1].getLabel();
                    }
                }
            }
            if ((options.showCommands ?? true) && commandAndGroupLabel) {
                (0, dom_js_1.append)(keyboardMarker, (0, dom_js_1.$)('span.title', {}, `${commandAndGroupLabel} `));
            }
            if ((options.showKeys ?? true) || ((options.showKeybindings ?? true) && this._isKbFound(shortcut))) {
                // Fix label for arrow keys
                keyLabel = keyLabel?.replace('UpArrow', '↑')
                    ?.replace('DownArrow', '↓')
                    ?.replace('LeftArrow', '←')
                    ?.replace('RightArrow', '→');
                (0, dom_js_1.append)(keyboardMarker, (0, dom_js_1.$)('span.key', {}, keyLabel ?? ''));
            }
            length++;
            clearKeyboardScheduler.schedule();
        }));
        ToggleScreencastModeAction.disposable = disposables;
    }
    _isKbFound(resolutionResult) {
        return resolutionResult.kind === keybindingResolver_js_1.ResultKind.KbFound;
    }
    getCommandDetails(commandId) {
        const fromMenuRegistry = actions_js_1.MenuRegistry.getCommand(commandId);
        if (fromMenuRegistry) {
            return {
                title: typeof fromMenuRegistry.title === 'string' ? fromMenuRegistry.title : fromMenuRegistry.title.value,
                category: fromMenuRegistry.category ? (typeof fromMenuRegistry.category === 'string' ? fromMenuRegistry.category : fromMenuRegistry.category.value) : undefined
            };
        }
        const fromCommandsRegistry = commands_js_1.CommandsRegistry.getCommand(commandId);
        if (fromCommandsRegistry?.metadata?.description) {
            return { title: typeof fromCommandsRegistry.metadata.description === 'string' ? fromCommandsRegistry.metadata.description : fromCommandsRegistry.metadata.description.value };
        }
        return undefined;
    }
}
class LogStorageAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.logStorage',
            title: (0, nls_js_1.localize2)({ key: 'logStorage', comment: ['A developer only action to log the contents of the storage for the current window.'] }, "Log Storage Database Contents"),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    run(accessor) {
        const storageService = accessor.get(storage_js_1.IStorageService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        storageService.log();
        dialogService.info((0, nls_js_1.localize)('storageLogDialogMessage', "The storage database contents have been logged to the developer tools."), (0, nls_js_1.localize)('storageLogDialogDetails', "Open developer tools from the menu and select the Console tab."));
    }
}
class LogWorkingCopiesAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.logWorkingCopies',
            title: (0, nls_js_1.localize2)({ key: 'logWorkingCopies', comment: ['A developer only action to log the working copies that exist.'] }, "Log Working Copies"),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    async run(accessor) {
        const workingCopyService = accessor.get(workingCopyService_js_1.IWorkingCopyService);
        const workingCopyBackupService = accessor.get(workingCopyBackup_js_1.IWorkingCopyBackupService);
        const logService = accessor.get(log_js_1.ILogService);
        const outputService = accessor.get(output_js_1.IOutputService);
        const backups = await workingCopyBackupService.getBackups();
        const msg = [
            ``,
            `[Working Copies]`,
            ...(workingCopyService.workingCopies.length > 0) ?
                workingCopyService.workingCopies.map(workingCopy => `${workingCopy.isDirty() ? '● ' : ''}${workingCopy.resource.toString(true)} (typeId: ${workingCopy.typeId || '<no typeId>'})`) :
                ['<none>'],
            ``,
            `[Backups]`,
            ...(backups.length > 0) ?
                backups.map(backup => `${backup.resource.toString(true)} (typeId: ${backup.typeId || '<no typeId>'})`) :
                ['<none>'],
        ];
        logService.info(msg.join('\n'));
        outputService.showChannel(logConstants_js_1.windowLogId, true);
    }
}
class RemoveLargeStorageEntriesAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.removeLargeStorageDatabaseEntries',
            title: (0, nls_js_1.localize2)('removeLargeStorageDatabaseEntries', 'Remove Large Storage Database Entries...'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    async run(accessor) {
        const storageService = accessor.get(storage_js_1.IStorageService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const userDataProfileService = accessor.get(userDataProfile_js_1.IUserDataProfileService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const environmentService = accessor.get(environment_js_1.IEnvironmentService);
        const items = [];
        for (const scope of [storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageScope.WORKSPACE]) {
            if (scope === storage_js_1.StorageScope.PROFILE && userDataProfileService.currentProfile.isDefault) {
                continue; // avoid duplicates
            }
            for (const target of [storage_js_1.StorageTarget.MACHINE, storage_js_1.StorageTarget.USER]) {
                for (const key of storageService.keys(scope, target)) {
                    const value = storageService.get(key, scope);
                    if (value && (!environmentService.isBuilt /* show all keys in dev */ || value.length > RemoveLargeStorageEntriesAction.SIZE_THRESHOLD)) {
                        items.push({
                            key,
                            scope,
                            target,
                            size: value.length,
                            label: key,
                            description: files_js_1.ByteSize.formatSize(value.length),
                            detail: (0, nls_js_1.localize)('largeStorageItemDetail', "Scope: {0}, Target: {1}", scope === storage_js_1.StorageScope.APPLICATION ? (0, nls_js_1.localize)('global', "Global") : scope === storage_js_1.StorageScope.PROFILE ? (0, nls_js_1.localize)('profile', "Profile") : (0, nls_js_1.localize)('workspace', "Workspace"), target === storage_js_1.StorageTarget.MACHINE ? (0, nls_js_1.localize)('machine', "Machine") : (0, nls_js_1.localize)('user', "User")),
                        });
                    }
                }
            }
        }
        items.sort((itemA, itemB) => itemB.size - itemA.size);
        const selectedItems = await new Promise(resolve => {
            const disposables = new lifecycle_js_1.DisposableStore();
            const picker = disposables.add(quickInputService.createQuickPick());
            picker.items = items;
            picker.canSelectMany = true;
            picker.ok = false;
            picker.customButton = true;
            picker.hideCheckAll = true;
            picker.customLabel = (0, nls_js_1.localize)('removeLargeStorageEntriesPickerButton', "Remove");
            picker.placeholder = (0, nls_js_1.localize)('removeLargeStorageEntriesPickerPlaceholder', "Select large entries to remove from storage");
            if (items.length === 0) {
                picker.description = (0, nls_js_1.localize)('removeLargeStorageEntriesPickerDescriptionNoEntries', "There are no large storage entries to remove.");
            }
            picker.show();
            disposables.add(picker.onDidCustom(() => {
                resolve(picker.selectedItems);
                picker.hide();
            }));
            disposables.add(picker.onDidHide(() => disposables.dispose()));
        });
        if (selectedItems.length === 0) {
            return;
        }
        const { confirmed } = await dialogService.confirm({
            type: 'warning',
            message: (0, nls_js_1.localize)('removeLargeStorageEntriesConfirmRemove', "Do you want to remove the selected storage entries from the database?"),
            detail: (0, nls_js_1.localize)('removeLargeStorageEntriesConfirmRemoveDetail', "{0}\n\nThis action is irreversible and may result in data loss!", selectedItems.map(item => item.label).join('\n')),
            primaryButton: (0, nls_js_1.localize)({ key: 'removeLargeStorageEntriesButtonLabel', comment: ['&& denotes a mnemonic'] }, "&&Remove")
        });
        if (!confirmed) {
            return;
        }
        const scopesToOptimize = new Set();
        for (const item of selectedItems) {
            storageService.remove(item.key, item.scope);
            scopesToOptimize.add(item.scope);
        }
        for (const scope of scopesToOptimize) {
            await storageService.optimize(scope);
        }
    }
}
RemoveLargeStorageEntriesAction.SIZE_THRESHOLD = 1024 * 16; // 16kb
let tracker = undefined;
let trackedDisposables = new Set();
const DisposablesSnapshotStateContext = new contextkey_js_1.RawContextKey('dirtyWorkingCopies', 'stopped');
class StartTrackDisposables extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.startTrackDisposables',
            title: (0, nls_js_1.localize2)('startTrackDisposables', 'Start Tracking Disposables'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true,
            precondition: contextkey_js_1.ContextKeyExpr.and(DisposablesSnapshotStateContext.isEqualTo('pending').negate(), DisposablesSnapshotStateContext.isEqualTo('started').negate())
        });
    }
    run(accessor) {
        const disposablesSnapshotStateContext = DisposablesSnapshotStateContext.bindTo(accessor.get(contextkey_js_1.IContextKeyService));
        disposablesSnapshotStateContext.set('started');
        trackedDisposables.clear();
        tracker = new lifecycle_js_1.DisposableTracker();
        (0, lifecycle_js_1.setDisposableTracker)(tracker);
    }
}
class SnapshotTrackedDisposables extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.snapshotTrackedDisposables',
            title: (0, nls_js_1.localize2)('snapshotTrackedDisposables', 'Snapshot Tracked Disposables'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true,
            precondition: DisposablesSnapshotStateContext.isEqualTo('started')
        });
    }
    run(accessor) {
        const disposablesSnapshotStateContext = DisposablesSnapshotStateContext.bindTo(accessor.get(contextkey_js_1.IContextKeyService));
        disposablesSnapshotStateContext.set('pending');
        trackedDisposables = new Set(tracker?.computeLeakingDisposables(1000)?.leaks.map(disposable => disposable.value));
    }
}
class StopTrackDisposables extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.stopTrackDisposables',
            title: (0, nls_js_1.localize2)('stopTrackDisposables', 'Stop Tracking Disposables'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true,
            precondition: DisposablesSnapshotStateContext.isEqualTo('pending')
        });
    }
    run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const disposablesSnapshotStateContext = DisposablesSnapshotStateContext.bindTo(accessor.get(contextkey_js_1.IContextKeyService));
        disposablesSnapshotStateContext.set('stopped');
        if (tracker) {
            const disposableLeaks = new Set();
            for (const disposable of new Set(tracker.computeLeakingDisposables(1000)?.leaks) ?? []) {
                if (trackedDisposables.has(disposable.value)) {
                    disposableLeaks.add(disposable);
                }
            }
            const leaks = tracker.computeLeakingDisposables(1000, Array.from(disposableLeaks));
            if (leaks) {
                editorService.openEditor({ resource: undefined, contents: leaks.details });
            }
        }
        (0, lifecycle_js_1.setDisposableTracker)(null);
        tracker = undefined;
        trackedDisposables.clear();
    }
}
class PolicyDiagnosticsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.action.showPolicyDiagnostics',
            title: (0, nls_js_1.localize2)('policyDiagnostics', 'Policy Diagnostics'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const configurationService = accessor.get(configuration_js_1.IConfigurationService);
        const productService = accessor.get(productService_js_1.IProductService);
        const defaultAccountService = accessor.get(defaultAccount_js_1.IDefaultAccountService);
        const authenticationService = accessor.get(authentication_js_1.IAuthenticationService);
        const authenticationAccessService = accessor.get(authenticationAccessService_js_1.IAuthenticationAccessService);
        const policyService = accessor.get(policy_js_1.IPolicyService);
        const configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        let content = '# VS Code Policy Diagnostics\n\n';
        content += '*WARNING: This file may contain sensitive information.*\n\n';
        content += '## System Information\n\n';
        content += '| Property | Value |\n';
        content += '|----------|-------|\n';
        content += `| Generated | ${new Date().toISOString()} |\n`;
        content += `| Product | ${productService.nameLong} ${productService.version} |\n`;
        content += `| Commit | ${productService.commit || 'n/a'} |\n\n`;
        // Account information
        content += '## Account Information\n\n';
        try {
            const account = await defaultAccountService.getDefaultAccount();
            const sensitiveKeys = ['sessionId', 'analytics_tracking_id'];
            if (account) {
                // Try to get username/display info from the authentication session
                let username = 'Unknown';
                let accountLabel = 'Unknown';
                try {
                    const providerIds = authenticationService.getProviderIds();
                    for (const providerId of providerIds) {
                        const sessions = await authenticationService.getSessions(providerId);
                        const matchingSession = sessions.find(session => session.id === account.sessionId);
                        if (matchingSession) {
                            username = matchingSession.account.id;
                            accountLabel = matchingSession.account.label;
                            break;
                        }
                    }
                }
                catch (error) {
                    // Fallback to just session info
                }
                content += '### Default Account Summary\n\n';
                content += `**Account ID/Username**: ${username}\n\n`;
                content += `**Account Label**: ${accountLabel}\n\n`;
                content += '### Detailed Account Properties\n\n';
                content += '| Property | Value |\n';
                content += '|----------|-------|\n';
                // Iterate through all properties of the account object
                for (const [key, value] of Object.entries(account)) {
                    if (value !== undefined && value !== null) {
                        let displayValue;
                        // Mask sensitive information
                        if (sensitiveKeys.includes(key)) {
                            displayValue = '***';
                        }
                        else if (typeof value === 'object') {
                            displayValue = JSON.stringify(value);
                        }
                        else {
                            displayValue = String(value);
                        }
                        content += `| ${key} | ${displayValue} |\n`;
                    }
                }
                content += '\n';
            }
            else {
                content += '*No default account configured*\n\n';
            }
        }
        catch (error) {
            content += `*Error retrieving account information: ${error}*\n\n`;
        }
        content += '## Policy-Controlled Settings\n\n';
        const policyConfigurations = configurationRegistry.getPolicyConfigurations();
        const configurationProperties = configurationRegistry.getConfigurationProperties();
        const excludedProperties = configurationRegistry.getExcludedConfigurationProperties();
        if (policyConfigurations.size > 0) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const appliedPolicy = [];
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const notAppliedPolicy = [];
            for (const [policyName, settingKey] of policyConfigurations) {
                const property = configurationProperties[settingKey] ?? excludedProperties[settingKey];
                if (property) {
                    const inspectValue = configurationService.inspect(settingKey);
                    const settingInfo = {
                        name: policyName,
                        key: settingKey,
                        property,
                        inspection: inspectValue
                    };
                    if (inspectValue.policyValue !== undefined) {
                        appliedPolicy.push(settingInfo);
                    }
                    else {
                        notAppliedPolicy.push(settingInfo);
                    }
                }
            }
            // Try to detect where the policy came from
            const policySourceMemo = new Map();
            const getPolicySource = (policyName) => {
                if (policySourceMemo.has(policyName)) {
                    return policySourceMemo.get(policyName);
                }
                try {
                    const policyServiceConstructorName = policyService.constructor.name;
                    if (policyServiceConstructorName === 'MultiplexPolicyService') {
                        // eslint-disable-next-line local/code-no-any-casts, @typescript-eslint/no-explicit-any
                        const multiplexService = policyService;
                        if (multiplexService.policyServices) {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const componentServices = multiplexService.policyServices;
                            for (const service of componentServices) {
                                if (service.getPolicyValue && service.getPolicyValue(policyName) !== undefined) {
                                    policySourceMemo.set(policyName, service.constructor.name);
                                    return service.constructor.name;
                                }
                            }
                        }
                    }
                    return '';
                }
                catch {
                    return 'Unknown';
                }
            };
            content += '### Applied Policy\n\n';
            appliedPolicy.sort((a, b) => getPolicySource(a.name).localeCompare(getPolicySource(b.name)) || a.name.localeCompare(b.name));
            if (appliedPolicy.length > 0) {
                content += '| Setting Key | Policy Name | Policy Source | Default Value | Current Value | Policy Value |\n';
                content += '|-------------|-------------|---------------|---------------|---------------|-------------|\n';
                for (const setting of appliedPolicy) {
                    const defaultValue = JSON.stringify(setting.property.default);
                    const currentValue = JSON.stringify(setting.inspection.value);
                    const policyValue = JSON.stringify(setting.inspection.policyValue);
                    const policySource = getPolicySource(setting.name);
                    content += `| ${setting.key} | ${setting.name} | ${policySource} | \`${defaultValue}\` | \`${currentValue}\` | \`${policyValue}\` |\n`;
                }
                content += '\n';
            }
            else {
                content += '*No settings are currently controlled by policies*\n\n';
            }
            content += '###  Non-applied Policy\n\n';
            if (notAppliedPolicy.length > 0) {
                content += '| Setting Key | Policy Name  \n';
                content += '|-------------|-------------|\n';
                for (const setting of notAppliedPolicy) {
                    content += `| ${setting.key} | ${setting.name}|\n`;
                }
                content += '\n';
            }
            else {
                content += '*All policy-controllable settings are currently being enforced*\n\n';
            }
        }
        else {
            content += '*No policy-controlled settings found*\n\n';
        }
        // Authentication diagnostics
        content += '## Authentication Information\n\n';
        try {
            const providerIds = authenticationService.getProviderIds();
            if (providerIds.length > 0) {
                content += '### Authentication Providers\n\n';
                content += '| Provider ID | Sessions | Accounts |\n';
                content += '|-------------|----------|----------|\n';
                for (const providerId of providerIds) {
                    try {
                        const sessions = await authenticationService.getSessions(providerId);
                        const accounts = sessions.map(session => session.account);
                        const uniqueAccounts = Array.from(new Set(accounts.map(account => account.label)));
                        content += `| ${providerId} | ${sessions.length} | ${uniqueAccounts.join(', ') || 'None'} |\n`;
                    }
                    catch (error) {
                        content += `| ${providerId} | Error | ${error} |\n`;
                    }
                }
                content += '\n';
                // Detailed session information
                content += '### Detailed Session Information\n\n';
                for (const providerId of providerIds) {
                    try {
                        const sessions = await authenticationService.getSessions(providerId);
                        if (sessions.length > 0) {
                            content += `#### ${providerId}\n\n`;
                            content += '| Account | Scopes | Extensions with Access |\n';
                            content += '|---------|--------|------------------------|\n';
                            for (const session of sessions) {
                                const accountName = session.account.label;
                                const scopes = session.scopes.join(', ') || 'Default';
                                // Get extensions with access to this account
                                try {
                                    const allowedExtensions = authenticationAccessService.readAllowedExtensions(providerId, accountName);
                                    const extensionNames = allowedExtensions
                                        .filter(ext => ext.allowed !== false)
                                        .map(ext => `${ext.name}${ext.trusted ? ' (trusted)' : ''}`)
                                        .join(', ') || 'None';
                                    content += `| ${accountName} | ${scopes} | ${extensionNames} |\n`;
                                }
                                catch (error) {
                                    content += `| ${accountName} | ${scopes} | Error: ${error} |\n`;
                                }
                            }
                            content += '\n';
                        }
                    }
                    catch (error) {
                        content += `#### ${providerId}\n*Error retrieving sessions: ${error}*\n\n`;
                    }
                }
            }
            else {
                content += '*No authentication providers found*\n\n';
            }
        }
        catch (error) {
            content += `*Error retrieving authentication information: ${error}*\n\n`;
        }
        await editorService.openEditor({
            resource: undefined,
            contents: content,
            languageId: 'markdown',
            options: { pinned: true, }
        });
    }
}
// --- Actions Registration
(0, actions_js_1.registerAction2)(InspectContextKeysAction);
(0, actions_js_1.registerAction2)(ToggleScreencastModeAction);
(0, actions_js_1.registerAction2)(LogStorageAction);
(0, actions_js_1.registerAction2)(LogWorkingCopiesAction);
(0, actions_js_1.registerAction2)(RemoveLargeStorageEntriesAction);
(0, actions_js_1.registerAction2)(PolicyDiagnosticsAction);
if (!product_js_1.default.commit) {
    (0, actions_js_1.registerAction2)(StartTrackDisposables);
    (0, actions_js_1.registerAction2)(SnapshotTrackedDisposables);
    (0, actions_js_1.registerAction2)(StopTrackDisposables);
}
// --- Configuration
// Screen Cast Mode
const configurationRegistry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
configurationRegistry.registerConfiguration({
    id: 'screencastMode',
    order: 9,
    title: (0, nls_js_1.localize)('screencastModeConfigurationTitle', "Screencast Mode"),
    type: 'object',
    properties: {
        'screencastMode.verticalOffset': {
            type: 'number',
            default: 20,
            minimum: 0,
            maximum: 90,
            description: (0, nls_js_1.localize)('screencastMode.location.verticalPosition', "Controls the vertical offset of the screencast mode overlay from the bottom as a percentage of the workbench height.")
        },
        'screencastMode.fontSize': {
            type: 'number',
            default: 56,
            minimum: 20,
            maximum: 100,
            description: (0, nls_js_1.localize)('screencastMode.fontSize', "Controls the font size (in pixels) of the screencast mode keyboard.")
        },
        'screencastMode.keyboardOptions': {
            type: 'object',
            description: (0, nls_js_1.localize)('screencastMode.keyboardOptions.description', "Options for customizing the keyboard overlay in screencast mode."),
            properties: {
                'showKeys': {
                    type: 'boolean',
                    default: true,
                    description: (0, nls_js_1.localize)('screencastMode.keyboardOptions.showKeys', "Show raw keys.")
                },
                'showKeybindings': {
                    type: 'boolean',
                    default: true,
                    description: (0, nls_js_1.localize)('screencastMode.keyboardOptions.showKeybindings', "Show keyboard shortcuts.")
                },
                'showCommands': {
                    type: 'boolean',
                    default: true,
                    description: (0, nls_js_1.localize)('screencastMode.keyboardOptions.showCommands', "Show command names.")
                },
                'showCommandGroups': {
                    type: 'boolean',
                    default: false,
                    description: (0, nls_js_1.localize)('screencastMode.keyboardOptions.showCommandGroups', "Show command group names, when commands are also shown.")
                },
                'showSingleEditorCursorMoves': {
                    type: 'boolean',
                    default: true,
                    description: (0, nls_js_1.localize)('screencastMode.keyboardOptions.showSingleEditorCursorMoves', "Show single editor cursor move commands.")
                }
            },
            default: {
                'showKeys': true,
                'showKeybindings': true,
                'showCommands': true,
                'showCommandGroups': false,
                'showSingleEditorCursorMoves': true
            },
            additionalProperties: false
        },
        'screencastMode.keyboardOverlayTimeout': {
            type: 'number',
            default: 800,
            minimum: 500,
            maximum: 5000,
            description: (0, nls_js_1.localize)('screencastMode.keyboardOverlayTimeout', "Controls how long (in milliseconds) the keyboard overlay is shown in screencast mode.")
        },
        'screencastMode.mouseIndicatorColor': {
            type: 'string',
            format: 'color-hex',
            default: '#FF0000',
            description: (0, nls_js_1.localize)('screencastMode.mouseIndicatorColor', "Controls the color in hex (#RGB, #RGBA, #RRGGBB or #RRGGBBAA) of the mouse indicator in screencast mode.")
        },
        'screencastMode.mouseIndicatorSize': {
            type: 'number',
            default: 20,
            minimum: 20,
            maximum: 100,
            description: (0, nls_js_1.localize)('screencastMode.mouseIndicatorSize', "Controls the size (in pixels) of the mouse indicator in screencast mode.")
        },
    }
});
