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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResetActiveEditorReadonlyInSession = exports.ToggleActiveEditorReadonlyInSession = exports.SetActiveEditorWriteableInSession = exports.SetActiveEditorReadonlyInSession = exports.openFilePreserveFocusHandler = exports.pasteFileHandler = exports.cutFileHandler = exports.copyFileHandler = exports.deleteFileHandler = exports.moveFileToTrashHandler = exports.renameHandler = exports.CompareWithClipboardAction = exports.CompareNewUntitledTextFilesAction = exports.OpenActiveFileInEmptyWorkspace = exports.ShowActiveFileInExplorer = exports.FocusFilesExplorer = exports.CloseGroupAction = exports.SaveAllInGroupAction = exports.ToggleAutoSaveAction = exports.GlobalCompareResourcesAction = exports.UPLOAD_LABEL = exports.UPLOAD_COMMAND_ID = exports.DOWNLOAD_LABEL = exports.DOWNLOAD_COMMAND_ID = exports.FileCopiedContext = exports.PASTE_FILE_LABEL = exports.COPY_FILE_LABEL = exports.MOVE_FILE_TO_TRASH_LABEL = exports.TRIGGER_RENAME_LABEL = exports.NEW_FOLDER_LABEL = exports.NEW_FOLDER_COMMAND_ID = exports.NEW_FILE_LABEL = exports.NEW_FILE_COMMAND_ID = void 0;
exports.findValidPasteFileTarget = findValidPasteFileTarget;
exports.incrementFileName = incrementFileName;
exports.validateFileName = validateFileName;
const nls = __importStar(require("../../../../nls.js"));
const platform_js_1 = require("../../../../base/common/platform.js");
const path_js_1 = require("../../../../base/common/path.js");
const resources = __importStar(require("../../../../base/common/resources.js"));
const uri_js_1 = require("../../../../base/common/uri.js");
const errorMessage_js_1 = require("../../../../base/common/errorMessage.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const files_js_1 = require("../common/files.js");
const files_js_2 = require("../../../../platform/files/common/files.js");
const editor_js_1 = require("../../../common/editor.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const host_js_1 = require("../../../services/host/browser/host.js");
const fileConstants_js_1 = require("./fileConstants.js");
const resolverService_js_1 = require("../../../../editor/common/services/resolverService.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const clipboardService_js_1 = require("../../../../platform/clipboard/common/clipboardService.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const network_js_1 = require("../../../../base/common/network.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const uint_js_1 = require("../../../../base/common/uint.js");
const editorCommands_js_1 = require("../../../browser/parts/editor/editorCommands.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const explorerModel_js_1 = require("../common/explorerModel.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const filesConfigurationService_js_1 = require("../../../services/filesConfiguration/common/filesConfigurationService.js");
const async_js_1 = require("../../../../base/common/async.js");
const workingCopyFileService_js_1 = require("../../../services/workingCopy/common/workingCopyFileService.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const themables_js_1 = require("../../../../base/common/themables.js");
const views_js_1 = require("../../../common/views.js");
const viewsService_js_1 = require("../../../services/views/common/viewsService.js");
const strings_js_1 = require("../../../../base/common/strings.js");
const uriIdentity_js_1 = require("../../../../platform/uriIdentity/common/uriIdentity.js");
const bulkEditService_js_1 = require("../../../../editor/browser/services/bulkEditService.js");
const files_js_3 = require("./files.js");
const fileImportExport_js_1 = require("./fileImportExport.js");
const panecomposite_js_1 = require("../../../services/panecomposite/browser/panecomposite.js");
const remoteAgentService_js_1 = require("../../../services/remote/common/remoteAgentService.js");
const pathService_js_1 = require("../../../services/path/common/pathService.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const dnd_js_1 = require("../../../../platform/dnd/browser/dnd.js");
exports.NEW_FILE_COMMAND_ID = 'explorer.newFile';
exports.NEW_FILE_LABEL = nls.localize2('newFile', "New File...");
exports.NEW_FOLDER_COMMAND_ID = 'explorer.newFolder';
exports.NEW_FOLDER_LABEL = nls.localize2('newFolder', "New Folder...");
exports.TRIGGER_RENAME_LABEL = nls.localize('rename', "Rename...");
exports.MOVE_FILE_TO_TRASH_LABEL = nls.localize('delete', "Delete");
exports.COPY_FILE_LABEL = nls.localize('copyFile', "Copy");
exports.PASTE_FILE_LABEL = nls.localize('pasteFile', "Paste");
exports.FileCopiedContext = new contextkey_js_1.RawContextKey('fileCopied', false);
exports.DOWNLOAD_COMMAND_ID = 'explorer.download';
exports.DOWNLOAD_LABEL = nls.localize('download', "Download...");
exports.UPLOAD_COMMAND_ID = 'explorer.upload';
exports.UPLOAD_LABEL = nls.localize('upload', "Upload...");
const CONFIRM_DELETE_SETTING_KEY = 'explorer.confirmDelete';
const MAX_UNDO_FILE_SIZE = 5000000; // 5mb
async function refreshIfSeparator(value, explorerService) {
    if (value && ((value.indexOf('/') >= 0) || (value.indexOf('\\') >= 0))) {
        // New input contains separator, multiple resources will get created workaround for #68204
        await explorerService.refresh();
    }
}
async function deleteFiles(explorerService, workingCopyFileService, dialogService, configurationService, filesConfigurationService, elements, useTrash, skipConfirm = false, ignoreIfNotExists = false) {
    let primaryButton;
    if (useTrash) {
        primaryButton = platform_js_1.isWindows ? nls.localize('deleteButtonLabelRecycleBin', "&&Move to Recycle Bin") : nls.localize({ key: 'deleteButtonLabelTrash', comment: ['&& denotes a mnemonic'] }, "&&Move to Trash");
    }
    else {
        primaryButton = nls.localize({ key: 'deleteButtonLabel', comment: ['&& denotes a mnemonic'] }, "&&Delete");
    }
    // Handle dirty
    const distinctElements = resources.distinctParents(elements, e => e.resource);
    const dirtyWorkingCopies = new Set();
    for (const distinctElement of distinctElements) {
        for (const dirtyWorkingCopy of workingCopyFileService.getDirty(distinctElement.resource)) {
            dirtyWorkingCopies.add(dirtyWorkingCopy);
        }
    }
    if (dirtyWorkingCopies.size) {
        let message;
        if (distinctElements.length > 1) {
            message = nls.localize('dirtyMessageFilesDelete', "You are deleting files with unsaved changes. Do you want to continue?");
        }
        else if (distinctElements[0].isDirectory) {
            if (dirtyWorkingCopies.size === 1) {
                message = nls.localize('dirtyMessageFolderOneDelete', "You are deleting a folder {0} with unsaved changes in 1 file. Do you want to continue?", distinctElements[0].name);
            }
            else {
                message = nls.localize('dirtyMessageFolderDelete', "You are deleting a folder {0} with unsaved changes in {1} files. Do you want to continue?", distinctElements[0].name, dirtyWorkingCopies.size);
            }
        }
        else {
            message = nls.localize('dirtyMessageFileDelete', "You are deleting {0} with unsaved changes. Do you want to continue?", distinctElements[0].name);
        }
        const response = await dialogService.confirm({
            type: 'warning',
            message,
            detail: nls.localize('dirtyWarning', "Your changes will be lost if you don't save them."),
            primaryButton
        });
        if (!response.confirmed) {
            return;
        }
        else {
            skipConfirm = true;
        }
    }
    // Handle readonly
    if (!skipConfirm) {
        const readonlyResources = distinctElements.filter(e => filesConfigurationService.isReadonly(e.resource));
        if (readonlyResources.length) {
            let message;
            if (readonlyResources.length > 1) {
                message = nls.localize('readonlyMessageFilesDelete', "You are deleting files that are configured to be read-only. Do you want to continue?");
            }
            else if (readonlyResources[0].isDirectory) {
                message = nls.localize('readonlyMessageFolderOneDelete', "You are deleting a folder {0} that is configured to be read-only. Do you want to continue?", distinctElements[0].name);
            }
            else {
                message = nls.localize('readonlyMessageFolderDelete', "You are deleting a file {0} that is configured to be read-only. Do you want to continue?", distinctElements[0].name);
            }
            const response = await dialogService.confirm({
                type: 'warning',
                message,
                detail: nls.localize('continueDetail', "The read-only protection will be overridden if you continue."),
                primaryButton: nls.localize('continueButtonLabel', "Continue")
            });
            if (!response.confirmed) {
                return;
            }
        }
    }
    let confirmation;
    // We do not support undo of folders, so in that case the delete action is irreversible
    const deleteDetail = distinctElements.some(e => e.isDirectory) ? nls.localize('irreversible', "This action is irreversible!") :
        distinctElements.length > 1 ? nls.localize('restorePlural', "You can restore these files using the Undo command.") : nls.localize('restore', "You can restore this file using the Undo command.");
    // Check if we need to ask for confirmation at all
    if (skipConfirm || configurationService.getValue(CONFIRM_DELETE_SETTING_KEY) === false) {
        confirmation = { confirmed: true };
    }
    // Confirm for moving to trash
    else if (useTrash) {
        let { message, detail } = getMoveToTrashMessage(distinctElements);
        detail += detail ? '\n' : '';
        if (platform_js_1.isWindows) {
            detail += distinctElements.length > 1 ? nls.localize('undoBinFiles', "You can restore these files from the Recycle Bin.") : nls.localize('undoBin', "You can restore this file from the Recycle Bin.");
        }
        else {
            detail += distinctElements.length > 1 ? nls.localize('undoTrashFiles', "You can restore these files from the Trash.") : nls.localize('undoTrash', "You can restore this file from the Trash.");
        }
        confirmation = await dialogService.confirm({
            message,
            detail,
            primaryButton,
            checkbox: {
                label: nls.localize('doNotAskAgain', "Do not ask me again")
            }
        });
    }
    // Confirm for deleting permanently
    else {
        let { message, detail } = getDeleteMessage(distinctElements);
        detail += detail ? '\n' : '';
        detail += deleteDetail;
        confirmation = await dialogService.confirm({
            type: 'warning',
            message,
            detail,
            primaryButton
        });
    }
    // Check for confirmation checkbox
    if (confirmation.confirmed && confirmation.checkboxChecked === true) {
        await configurationService.updateValue(CONFIRM_DELETE_SETTING_KEY, false);
    }
    // Check for confirmation
    if (!confirmation.confirmed) {
        return;
    }
    // Call function
    try {
        const resourceFileEdits = distinctElements.map(e => new bulkEditService_js_1.ResourceFileEdit(e.resource, undefined, { recursive: true, folder: e.isDirectory, ignoreIfNotExists, skipTrashBin: !useTrash, maxSize: MAX_UNDO_FILE_SIZE }));
        const options = {
            undoLabel: distinctElements.length > 1 ? nls.localize({ key: 'deleteBulkEdit', comment: ['Placeholder will be replaced by the number of files deleted'] }, "Delete {0} files", distinctElements.length) : nls.localize({ key: 'deleteFileBulkEdit', comment: ['Placeholder will be replaced by the name of the file deleted'] }, "Delete {0}", distinctElements[0].name),
            progressLabel: distinctElements.length > 1 ? nls.localize({ key: 'deletingBulkEdit', comment: ['Placeholder will be replaced by the number of files deleted'] }, "Deleting {0} files", distinctElements.length) : nls.localize({ key: 'deletingFileBulkEdit', comment: ['Placeholder will be replaced by the name of the file deleted'] }, "Deleting {0}", distinctElements[0].name),
        };
        await explorerService.applyBulkEdit(resourceFileEdits, options);
    }
    catch (error) {
        // Handle error to delete file(s) from a modal confirmation dialog
        let errorMessage;
        let detailMessage;
        let primaryButton;
        if (useTrash) {
            errorMessage = platform_js_1.isWindows ? nls.localize('binFailed', "Failed to delete using the Recycle Bin. Do you want to permanently delete instead?") : nls.localize('trashFailed', "Failed to delete using the Trash. Do you want to permanently delete instead?");
            detailMessage = deleteDetail;
            primaryButton = nls.localize({ key: 'deletePermanentlyButtonLabel', comment: ['&& denotes a mnemonic'] }, "&&Delete Permanently");
        }
        else {
            errorMessage = (0, errorMessage_js_1.toErrorMessage)(error, false);
            primaryButton = nls.localize({ key: 'retryButtonLabel', comment: ['&& denotes a mnemonic'] }, "&&Retry");
        }
        const res = await dialogService.confirm({
            type: 'warning',
            message: errorMessage,
            detail: detailMessage,
            primaryButton
        });
        if (res.confirmed) {
            if (useTrash) {
                useTrash = false; // Delete Permanently
            }
            skipConfirm = true;
            ignoreIfNotExists = true;
            return deleteFiles(explorerService, workingCopyFileService, dialogService, configurationService, filesConfigurationService, elements, useTrash, skipConfirm, ignoreIfNotExists);
        }
    }
}
function getMoveToTrashMessage(distinctElements) {
    if (containsBothDirectoryAndFile(distinctElements)) {
        return {
            message: nls.localize('confirmMoveTrashMessageFilesAndDirectories', "Are you sure you want to delete the following {0} files/directories and their contents?", distinctElements.length),
            detail: (0, dialogs_js_1.getFileNamesMessage)(distinctElements.map(e => e.resource))
        };
    }
    if (distinctElements.length > 1) {
        if (distinctElements[0].isDirectory) {
            return {
                message: nls.localize('confirmMoveTrashMessageMultipleDirectories', "Are you sure you want to delete the following {0} directories and their contents?", distinctElements.length),
                detail: (0, dialogs_js_1.getFileNamesMessage)(distinctElements.map(e => e.resource))
            };
        }
        return {
            message: nls.localize('confirmMoveTrashMessageMultiple', "Are you sure you want to delete the following {0} files?", distinctElements.length),
            detail: (0, dialogs_js_1.getFileNamesMessage)(distinctElements.map(e => e.resource))
        };
    }
    if (distinctElements[0].isDirectory && !distinctElements[0].isSymbolicLink) {
        return { message: nls.localize('confirmMoveTrashMessageFolder', "Are you sure you want to delete '{0}' and its contents?", distinctElements[0].name), detail: '' };
    }
    return { message: nls.localize('confirmMoveTrashMessageFile', "Are you sure you want to delete '{0}'?", distinctElements[0].name), detail: '' };
}
function getDeleteMessage(distinctElements) {
    if (containsBothDirectoryAndFile(distinctElements)) {
        return {
            message: nls.localize('confirmDeleteMessageFilesAndDirectories', "Are you sure you want to permanently delete the following {0} files/directories and their contents?", distinctElements.length),
            detail: (0, dialogs_js_1.getFileNamesMessage)(distinctElements.map(e => e.resource))
        };
    }
    if (distinctElements.length > 1) {
        if (distinctElements[0].isDirectory) {
            return {
                message: nls.localize('confirmDeleteMessageMultipleDirectories', "Are you sure you want to permanently delete the following {0} directories and their contents?", distinctElements.length),
                detail: (0, dialogs_js_1.getFileNamesMessage)(distinctElements.map(e => e.resource))
            };
        }
        return {
            message: nls.localize('confirmDeleteMessageMultiple', "Are you sure you want to permanently delete the following {0} files?", distinctElements.length),
            detail: (0, dialogs_js_1.getFileNamesMessage)(distinctElements.map(e => e.resource))
        };
    }
    if (distinctElements[0].isDirectory) {
        return { message: nls.localize('confirmDeleteMessageFolder', "Are you sure you want to permanently delete '{0}' and its contents?", distinctElements[0].name), detail: '' };
    }
    return { message: nls.localize('confirmDeleteMessageFile', "Are you sure you want to permanently delete '{0}'?", distinctElements[0].name), detail: '' };
}
function containsBothDirectoryAndFile(distinctElements) {
    const directory = distinctElements.find(element => element.isDirectory);
    const file = distinctElements.find(element => !element.isDirectory);
    return !!directory && !!file;
}
async function findValidPasteFileTarget(explorerService, fileService, dialogService, targetFolder, fileToPaste, incrementalNaming) {
    let name = typeof fileToPaste.resource === 'string' ? fileToPaste.resource : resources.basenameOrAuthority(fileToPaste.resource);
    let candidate = resources.joinPath(targetFolder.resource, name);
    // In the disabled case we must ask if it's ok to overwrite the file if it exists
    if (incrementalNaming === 'disabled') {
        const canOverwrite = await askForOverwrite(fileService, dialogService, candidate);
        if (!canOverwrite) {
            return;
        }
    }
    while (true && !fileToPaste.allowOverwrite) {
        if (!explorerService.findClosest(candidate)) {
            break;
        }
        if (incrementalNaming !== 'disabled') {
            name = incrementFileName(name, !!fileToPaste.isDirectory, incrementalNaming);
        }
        candidate = resources.joinPath(targetFolder.resource, name);
    }
    return candidate;
}
function incrementFileName(name, isFolder, incrementalNaming) {
    if (incrementalNaming === 'simple') {
        let namePrefix = name;
        let extSuffix = '';
        if (!isFolder) {
            extSuffix = (0, path_js_1.extname)(name);
            namePrefix = (0, path_js_1.basename)(name, extSuffix);
        }
        // name copy 5(.txt) => name copy 6(.txt)
        // name copy(.txt) => name copy 2(.txt)
        const suffixRegex = /^(.+ copy)( \d+)?$/;
        if (suffixRegex.test(namePrefix)) {
            return namePrefix.replace(suffixRegex, (match, g1, g2) => {
                const number = (g2 ? parseInt(g2) : 1);
                return number === 0
                    ? `${g1}`
                    : (number < uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER
                        ? `${g1} ${number + 1}`
                        : `${g1}${g2} copy`);
            }) + extSuffix;
        }
        // name(.txt) => name copy(.txt)
        return `${namePrefix} copy${extSuffix}`;
    }
    const separators = '[\\.\\-_]';
    const maxNumber = uint_js_1.Constants.MAX_SAFE_SMALL_INTEGER;
    // file.1.txt=>file.2.txt
    const suffixFileRegex = RegExp('(.*' + separators + ')(\\d+)(\\..*)$');
    if (!isFolder && name.match(suffixFileRegex)) {
        return name.replace(suffixFileRegex, (match, g1, g2, g3) => {
            const number = parseInt(g2);
            return number < maxNumber
                ? g1 + String(number + 1).padStart(g2.length, '0') + g3
                : `${g1}${g2}.1${g3}`;
        });
    }
    // 1.file.txt=>2.file.txt
    const prefixFileRegex = RegExp('(\\d+)(' + separators + '.*)(\\..*)$');
    if (!isFolder && name.match(prefixFileRegex)) {
        return name.replace(prefixFileRegex, (match, g1, g2, g3) => {
            const number = parseInt(g1);
            return number < maxNumber
                ? String(number + 1).padStart(g1.length, '0') + g2 + g3
                : `${g1}${g2}.1${g3}`;
        });
    }
    // 1.txt=>2.txt
    const prefixFileNoNameRegex = RegExp('(\\d+)(\\..*)$');
    if (!isFolder && name.match(prefixFileNoNameRegex)) {
        return name.replace(prefixFileNoNameRegex, (match, g1, g2) => {
            const number = parseInt(g1);
            return number < maxNumber
                ? String(number + 1).padStart(g1.length, '0') + g2
                : `${g1}.1${g2}`;
        });
    }
    // file.txt=>file.1.txt
    const lastIndexOfDot = name.lastIndexOf('.');
    if (!isFolder && lastIndexOfDot >= 0) {
        return `${name.substr(0, lastIndexOfDot)}.1${name.substr(lastIndexOfDot)}`;
    }
    // 123 => 124
    const noNameNoExtensionRegex = RegExp('(\\d+)$');
    if (!isFolder && lastIndexOfDot === -1 && name.match(noNameNoExtensionRegex)) {
        return name.replace(noNameNoExtensionRegex, (match, g1) => {
            const number = parseInt(g1);
            return number < maxNumber
                ? String(number + 1).padStart(g1.length, '0')
                : `${g1}.1`;
        });
    }
    // file => file1
    // file1 => file2
    const noExtensionRegex = RegExp('(.*)(\\d*)$');
    if (!isFolder && lastIndexOfDot === -1 && name.match(noExtensionRegex)) {
        return name.replace(noExtensionRegex, (match, g1, g2) => {
            let number = parseInt(g2);
            if (isNaN(number)) {
                number = 0;
            }
            return number < maxNumber
                ? g1 + String(number + 1).padStart(g2.length, '0')
                : `${g1}${g2}.1`;
        });
    }
    // folder.1=>folder.2
    if (isFolder && name.match(/(\d+)$/)) {
        return name.replace(/(\d+)$/, (match, ...groups) => {
            const number = parseInt(groups[0]);
            return number < maxNumber
                ? String(number + 1).padStart(groups[0].length, '0')
                : `${groups[0]}.1`;
        });
    }
    // 1.folder=>2.folder
    if (isFolder && name.match(/^(\d+)/)) {
        return name.replace(/^(\d+)(.*)$/, (match, ...groups) => {
            const number = parseInt(groups[0]);
            return number < maxNumber
                ? String(number + 1).padStart(groups[0].length, '0') + groups[1]
                : `${groups[0]}${groups[1]}.1`;
        });
    }
    // file/folder=>file.1/folder.1
    return `${name}.1`;
}
/**
 * Checks to see if the resource already exists, if so prompts the user if they would be ok with it being overwritten
 * @param fileService The file service
 * @param dialogService The dialog service
 * @param targetResource The resource to be overwritten
 * @return A boolean indicating if the user is ok with resource being overwritten, if the resource does not exist it returns true.
 */
async function askForOverwrite(fileService, dialogService, targetResource) {
    const exists = await fileService.exists(targetResource);
    if (!exists) {
        return true;
    }
    // Ask for overwrite confirmation
    const { confirmed } = await dialogService.confirm({
        type: notification_js_1.Severity.Warning,
        message: nls.localize('confirmOverwrite', "A file or folder with the name '{0}' already exists in the destination folder. Do you want to replace it?", (0, path_js_1.basename)(targetResource.path)),
        primaryButton: nls.localize('replaceButtonLabel', "&&Replace")
    });
    return confirmed;
}
// Global Compare with
class GlobalCompareResourcesAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: GlobalCompareResourcesAction.ID,
            title: GlobalCompareResourcesAction.LABEL,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            precondition: contextkeys_js_1.ActiveEditorContext,
            metadata: {
                description: nls.localize2('compareFileWithMeta', "Opens a picker to select a file to diff with the active editor.")
            }
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const textModelService = accessor.get(resolverService_js_1.ITextModelService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const activeInput = editorService.activeEditor;
        const activeResource = editor_js_1.EditorResourceAccessor.getOriginalUri(activeInput);
        if (activeResource && textModelService.canHandleResource(activeResource)) {
            const picks = await quickInputService.quickAccess.pick('', { itemActivation: quickInput_js_1.ItemActivation.SECOND });
            if (picks?.length === 1) {
                const resource = picks[0].resource;
                if (uri_js_1.URI.isUri(resource) && textModelService.canHandleResource(resource)) {
                    editorService.openEditor({
                        original: { resource: activeResource },
                        modified: { resource: resource },
                        options: { pinned: true }
                    });
                }
            }
        }
    }
}
exports.GlobalCompareResourcesAction = GlobalCompareResourcesAction;
GlobalCompareResourcesAction.ID = 'workbench.files.action.compareFileWith';
GlobalCompareResourcesAction.LABEL = nls.localize2('globalCompareFile', "Compare Active File With...");
class ToggleAutoSaveAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: ToggleAutoSaveAction.ID,
            title: nls.localize2('toggleAutoSave', "Toggle Auto Save"),
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            metadata: { description: nls.localize2('toggleAutoSaveDescription', "Toggle the ability to save files automatically after typing") }
        });
    }
    run(accessor) {
        const filesConfigurationService = accessor.get(filesConfigurationService_js_1.IFilesConfigurationService);
        return filesConfigurationService.toggleAutoSave();
    }
}
exports.ToggleAutoSaveAction = ToggleAutoSaveAction;
ToggleAutoSaveAction.ID = 'workbench.action.toggleAutoSave';
class BaseSaveAllAction extends actions_js_1.Action {
    constructor(id, label, commandService, notificationService, workingCopyService) {
        super(id, label);
        this.commandService = commandService;
        this.notificationService = notificationService;
        this.workingCopyService = workingCopyService;
        this.lastDirtyState = this.workingCopyService.hasDirty;
        this.enabled = this.lastDirtyState;
        this.registerListeners();
    }
    registerListeners() {
        // update enablement based on working copy changes
        this._register(this.workingCopyService.onDidChangeDirty(workingCopy => this.updateEnablement(workingCopy)));
    }
    updateEnablement(workingCopy) {
        const hasDirty = workingCopy.isDirty() || this.workingCopyService.hasDirty;
        if (this.lastDirtyState !== hasDirty) {
            this.enabled = hasDirty;
            this.lastDirtyState = this.enabled;
        }
    }
    async run(context) {
        try {
            await this.doRun(context);
        }
        catch (error) {
            this.notificationService.error((0, errorMessage_js_1.toErrorMessage)(error, false));
        }
    }
}
class SaveAllInGroupAction extends BaseSaveAllAction {
    get class() {
        return 'explorer-action ' + themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.saveAll);
    }
    doRun(context) {
        return this.commandService.executeCommand(fileConstants_js_1.SAVE_ALL_IN_GROUP_COMMAND_ID, {}, context);
    }
}
exports.SaveAllInGroupAction = SaveAllInGroupAction;
SaveAllInGroupAction.ID = 'workbench.files.action.saveAllInGroup';
SaveAllInGroupAction.LABEL = nls.localize('saveAllInGroup', "Save All in Group");
class CloseGroupAction extends actions_js_1.Action {
    constructor(id, label, commandService) {
        super(id, label, themables_js_1.ThemeIcon.asClassName(codicons_js_1.Codicon.closeAll));
        this.commandService = commandService;
    }
    run(context) {
        return this.commandService.executeCommand(editorCommands_js_1.CLOSE_EDITORS_AND_GROUP_COMMAND_ID, {}, context);
    }
}
exports.CloseGroupAction = CloseGroupAction;
CloseGroupAction.ID = 'workbench.files.action.closeGroup';
CloseGroupAction.LABEL = nls.localize('closeGroup', "Close Group");
class FocusFilesExplorer extends actions_js_2.Action2 {
    constructor() {
        super({
            id: FocusFilesExplorer.ID,
            title: FocusFilesExplorer.LABEL,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            metadata: {
                description: nls.localize2('focusFilesExplorerMetadata', "Moves focus to the file explorer view container.")
            }
        });
    }
    async run(accessor) {
        const paneCompositeService = accessor.get(panecomposite_js_1.IPaneCompositePartService);
        await paneCompositeService.openPaneComposite(files_js_1.VIEWLET_ID, views_js_1.ViewContainerLocation.Sidebar, true);
    }
}
exports.FocusFilesExplorer = FocusFilesExplorer;
FocusFilesExplorer.ID = 'workbench.files.action.focusFilesExplorer';
FocusFilesExplorer.LABEL = nls.localize2('focusFilesExplorer', "Focus on Files Explorer");
class ShowActiveFileInExplorer extends actions_js_2.Action2 {
    constructor() {
        super({
            id: ShowActiveFileInExplorer.ID,
            title: ShowActiveFileInExplorer.LABEL,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            metadata: {
                description: nls.localize2('showInExplorerMetadata', "Reveals and selects the active file within the explorer view.")
            }
        });
    }
    async run(accessor) {
        const commandService = accessor.get(commands_js_1.ICommandService);
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const resource = editor_js_1.EditorResourceAccessor.getOriginalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        if (resource) {
            commandService.executeCommand(fileConstants_js_1.REVEAL_IN_EXPLORER_COMMAND_ID, resource);
        }
    }
}
exports.ShowActiveFileInExplorer = ShowActiveFileInExplorer;
ShowActiveFileInExplorer.ID = 'workbench.files.action.showActiveFileInExplorer';
ShowActiveFileInExplorer.LABEL = nls.localize2('showInExplorer', "Reveal Active File in Explorer View");
class OpenActiveFileInEmptyWorkspace extends actions_js_2.Action2 {
    constructor() {
        super({
            id: OpenActiveFileInEmptyWorkspace.ID,
            title: OpenActiveFileInEmptyWorkspace.LABEL,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            precondition: contextkeys_js_1.EmptyWorkspaceSupportContext,
            metadata: {
                description: nls.localize2('openFileInEmptyWorkspaceMetadata', "Opens the active editor in a new window with no folders open.")
            }
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const hostService = accessor.get(host_js_1.IHostService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const fileService = accessor.get(files_js_2.IFileService);
        const fileResource = editor_js_1.EditorResourceAccessor.getOriginalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        if (fileResource && fileService.hasProvider(fileResource)) {
            hostService.openWindow([{ fileUri: fileResource }], { forceNewWindow: true });
        }
        else {
            dialogService.error(nls.localize('openFileToShowInNewWindow.unsupportedschema', "The active editor must contain an openable resource."));
        }
    }
}
exports.OpenActiveFileInEmptyWorkspace = OpenActiveFileInEmptyWorkspace;
OpenActiveFileInEmptyWorkspace.ID = 'workbench.action.files.showOpenedFileInNewWindow';
OpenActiveFileInEmptyWorkspace.LABEL = nls.localize2('openFileInEmptyWorkspace', "Open Active Editor in New Empty Workspace");
function validateFileName(pathService, item, name, os) {
    // Produce a well formed file name
    name = getWellFormedFileName(name);
    // Name not provided
    if (!name || name.length === 0 || /^\s+$/.test(name)) {
        return {
            content: nls.localize('emptyFileNameError', "A file or folder name must be provided."),
            severity: notification_js_1.Severity.Error
        };
    }
    // Relative paths only
    if (name[0] === '/' || name[0] === '\\') {
        return {
            content: nls.localize('fileNameStartsWithSlashError', "A file or folder name cannot start with a slash."),
            severity: notification_js_1.Severity.Error
        };
    }
    const names = (0, arrays_js_1.coalesce)(name.split(/[\\/]/));
    const parent = item.parent;
    if (name !== item.name) {
        // Do not allow to overwrite existing file
        const child = parent?.getChild(name);
        if (child && child !== item) {
            return {
                content: nls.localize('fileNameExistsError', "A file or folder **{0}** already exists at this location. Please choose a different name.", name),
                severity: notification_js_1.Severity.Error
            };
        }
    }
    // Check for invalid file name.
    if (names.some(folderName => !pathService.hasValidBasename(item.resource, os, folderName))) {
        // Escape * characters
        const escapedName = name.replace(/\*/g, '\\*'); // CodeQL [SM02383] This only processes filenames which are enforced against having backslashes in them farther up in the stack.
        return {
            content: nls.localize('invalidFileNameError', "The name **{0}** is not valid as a file or folder name. Please choose a different name.", trimLongName(escapedName)),
            severity: notification_js_1.Severity.Error
        };
    }
    if (names.some(name => /^\s|\s$/.test(name))) {
        return {
            content: nls.localize('fileNameWhitespaceWarning', "Leading or trailing whitespace detected in file or folder name."),
            severity: notification_js_1.Severity.Warning
        };
    }
    return null;
}
function trimLongName(name) {
    if (name?.length > 255) {
        return `${name.substr(0, 255)}...`;
    }
    return name;
}
function getWellFormedFileName(filename) {
    if (!filename) {
        return filename;
    }
    // Trim tabs
    filename = (0, strings_js_1.trim)(filename, '\t');
    // Remove trailing slashes
    filename = (0, strings_js_1.rtrim)(filename, '/');
    filename = (0, strings_js_1.rtrim)(filename, '\\');
    return filename;
}
class CompareNewUntitledTextFilesAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: CompareNewUntitledTextFilesAction.ID,
            title: CompareNewUntitledTextFilesAction.LABEL,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            metadata: {
                description: nls.localize2('compareNewUntitledTextFilesMeta', "Opens a new diff editor with two untitled files.")
            }
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        await editorService.openEditor({
            original: { resource: undefined },
            modified: { resource: undefined },
            options: { pinned: true }
        });
    }
}
exports.CompareNewUntitledTextFilesAction = CompareNewUntitledTextFilesAction;
CompareNewUntitledTextFilesAction.ID = 'workbench.files.action.compareNewUntitledTextFiles';
CompareNewUntitledTextFilesAction.LABEL = nls.localize2('compareNewUntitledTextFiles', "Compare New Untitled Text Files");
class CompareWithClipboardAction extends actions_js_2.Action2 {
    constructor() {
        super({
            id: CompareWithClipboardAction.ID,
            title: CompareWithClipboardAction.LABEL,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            keybinding: { primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyCode.KeyC), weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib },
            metadata: {
                description: nls.localize2('compareWithClipboardMeta', "Opens a new diff editor to compare the active file with the contents of the clipboard.")
            }
        });
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const textModelService = accessor.get(resolverService_js_1.ITextModelService);
        const fileService = accessor.get(files_js_2.IFileService);
        const resource = editor_js_1.EditorResourceAccessor.getOriginalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        const scheme = `clipboardCompare${CompareWithClipboardAction.SCHEME_COUNTER++}`;
        if (resource && (fileService.hasProvider(resource) || resource.scheme === network_js_1.Schemas.untitled)) {
            if (!this.registrationDisposal) {
                const provider = instantiationService.createInstance(ClipboardContentProvider);
                this.registrationDisposal = textModelService.registerTextModelContentProvider(scheme, provider);
            }
            const name = resources.basename(resource);
            const editorLabel = nls.localize('clipboardComparisonLabel', "Clipboard ↔ {0}", name);
            await editorService.openEditor({
                original: { resource: resource.with({ scheme }) },
                modified: { resource: resource },
                label: editorLabel,
                options: { pinned: true }
            }).finally(() => {
                (0, lifecycle_js_1.dispose)(this.registrationDisposal);
                this.registrationDisposal = undefined;
            });
        }
    }
    dispose() {
        (0, lifecycle_js_1.dispose)(this.registrationDisposal);
        this.registrationDisposal = undefined;
    }
}
exports.CompareWithClipboardAction = CompareWithClipboardAction;
CompareWithClipboardAction.ID = 'workbench.files.action.compareWithClipboard';
CompareWithClipboardAction.LABEL = nls.localize2('compareWithClipboard', "Compare Active File with Clipboard");
CompareWithClipboardAction.SCHEME_COUNTER = 0;
class ClipboardContentProvider {
    constructor(clipboardService, languageService, modelService) {
        this.clipboardService = clipboardService;
        this.languageService = languageService;
        this.modelService = modelService;
    }
    async provideTextContent(resource) {
        const text = await this.clipboardService.readText();
        const model = this.modelService.createModel(text, this.languageService.createByFilepathOrFirstLine(resource), resource);
        return model;
    }
}
function onErrorWithRetry(notificationService, error, retry) {
    notificationService.prompt(notification_js_1.Severity.Error, (0, errorMessage_js_1.toErrorMessage)(error, false), [{
            label: nls.localize('retry', "Retry"),
            run: () => retry()
        }]);
}
async function openExplorerAndCreate(accessor, isFolder) {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const fileService = accessor.get(files_js_2.IFileService);
    const configService = accessor.get(configuration_js_1.IConfigurationService);
    const filesConfigService = accessor.get(filesConfigurationService_js_1.IFilesConfigurationService);
    const editorService = accessor.get(editorService_js_1.IEditorService);
    const viewsService = accessor.get(viewsService_js_1.IViewsService);
    const notificationService = accessor.get(notification_js_1.INotificationService);
    const remoteAgentService = accessor.get(remoteAgentService_js_1.IRemoteAgentService);
    const commandService = accessor.get(commands_js_1.ICommandService);
    const pathService = accessor.get(pathService_js_1.IPathService);
    const wasHidden = !viewsService.isViewVisible(files_js_1.VIEW_ID);
    const view = await viewsService.openView(files_js_1.VIEW_ID, true);
    if (wasHidden) {
        // Give explorer some time to resolve itself #111218
        await (0, async_js_1.timeout)(500);
    }
    if (!view) {
        // Can happen in empty workspace case (https://github.com/microsoft/vscode/issues/100604)
        if (isFolder) {
            throw new Error('Open a folder or workspace first.');
        }
        return commandService.executeCommand(fileConstants_js_1.NEW_UNTITLED_FILE_COMMAND_ID);
    }
    const stats = explorerService.getContext(false);
    const stat = stats.length > 0 ? stats[0] : undefined;
    let folder;
    if (stat) {
        folder = stat.isDirectory ? stat : (stat.parent || explorerService.roots[0]);
    }
    else {
        folder = explorerService.roots[0];
    }
    if (folder.isReadonly) {
        throw new Error('Parent folder is readonly.');
    }
    const newStat = new explorerModel_js_1.NewExplorerItem(fileService, configService, filesConfigService, folder, isFolder);
    folder.addChild(newStat);
    const onSuccess = async (value) => {
        try {
            const resourceToCreate = resources.joinPath(folder.resource, value);
            if (value.endsWith('/')) {
                isFolder = true;
            }
            await explorerService.applyBulkEdit([new bulkEditService_js_1.ResourceFileEdit(undefined, resourceToCreate, { folder: isFolder })], {
                undoLabel: nls.localize('createBulkEdit', "Create {0}", value),
                progressLabel: nls.localize('creatingBulkEdit', "Creating {0}", value),
                confirmBeforeUndo: true
            });
            await refreshIfSeparator(value, explorerService);
            if (isFolder) {
                await explorerService.select(resourceToCreate, true);
            }
            else {
                await editorService.openEditor({ resource: resourceToCreate, options: { pinned: true } });
            }
        }
        catch (error) {
            onErrorWithRetry(notificationService, error, () => onSuccess(value));
        }
    };
    const os = (await remoteAgentService.getEnvironment())?.os ?? platform_js_1.OS;
    await explorerService.setEditable(newStat, {
        validationMessage: value => validateFileName(pathService, newStat, value, os),
        onFinish: async (value, success) => {
            folder.removeChild(newStat);
            await explorerService.setEditable(newStat, null);
            if (success) {
                onSuccess(value);
            }
        }
    });
}
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.NEW_FILE_COMMAND_ID,
    handler: async (accessor) => {
        await openExplorerAndCreate(accessor, false);
    }
});
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.NEW_FOLDER_COMMAND_ID,
    handler: async (accessor) => {
        await openExplorerAndCreate(accessor, true);
    }
});
const renameHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const notificationService = accessor.get(notification_js_1.INotificationService);
    const remoteAgentService = accessor.get(remoteAgentService_js_1.IRemoteAgentService);
    const pathService = accessor.get(pathService_js_1.IPathService);
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const stats = explorerService.getContext(false);
    const stat = stats.length > 0 ? stats[0] : undefined;
    if (!stat) {
        return;
    }
    const os = (await remoteAgentService.getEnvironment())?.os ?? platform_js_1.OS;
    await explorerService.setEditable(stat, {
        validationMessage: value => validateFileName(pathService, stat, value, os),
        onFinish: async (value, success) => {
            if (success) {
                const parentResource = stat.parent.resource;
                const targetResource = resources.joinPath(parentResource, value);
                if (stat.resource.toString() !== targetResource.toString()) {
                    try {
                        await explorerService.applyBulkEdit([new bulkEditService_js_1.ResourceFileEdit(stat.resource, targetResource)], {
                            confirmBeforeUndo: configurationService.getValue().explorer.confirmUndo === files_js_1.UndoConfirmLevel.Verbose,
                            undoLabel: nls.localize('renameBulkEdit', "Rename {0} to {1}", stat.name, value),
                            progressLabel: nls.localize('renamingBulkEdit', "Renaming {0} to {1}", stat.name, value),
                        });
                        await refreshIfSeparator(value, explorerService);
                    }
                    catch (e) {
                        notificationService.error(e);
                    }
                }
            }
            await explorerService.setEditable(stat, null);
        }
    });
};
exports.renameHandler = renameHandler;
const moveFileToTrashHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const stats = explorerService.getContext(true).filter(s => !s.isRoot);
    if (stats.length) {
        await deleteFiles(accessor.get(files_js_3.IExplorerService), accessor.get(workingCopyFileService_js_1.IWorkingCopyFileService), accessor.get(dialogs_js_1.IDialogService), accessor.get(configuration_js_1.IConfigurationService), accessor.get(filesConfigurationService_js_1.IFilesConfigurationService), stats, true);
    }
};
exports.moveFileToTrashHandler = moveFileToTrashHandler;
const deleteFileHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const stats = explorerService.getContext(true).filter(s => !s.isRoot);
    if (stats.length) {
        await deleteFiles(accessor.get(files_js_3.IExplorerService), accessor.get(workingCopyFileService_js_1.IWorkingCopyFileService), accessor.get(dialogs_js_1.IDialogService), accessor.get(configuration_js_1.IConfigurationService), accessor.get(filesConfigurationService_js_1.IFilesConfigurationService), stats, false);
    }
};
exports.deleteFileHandler = deleteFileHandler;
let pasteShouldMove = false;
const copyFileHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const stats = explorerService.getContext(true);
    if (stats.length > 0) {
        await explorerService.setToCopy(stats, false);
        pasteShouldMove = false;
    }
};
exports.copyFileHandler = copyFileHandler;
const cutFileHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const stats = explorerService.getContext(true);
    if (stats.length > 0) {
        await explorerService.setToCopy(stats, true);
        pasteShouldMove = true;
    }
};
exports.cutFileHandler = cutFileHandler;
const downloadFileHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const notificationService = accessor.get(notification_js_1.INotificationService);
    const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
    const context = explorerService.getContext(true);
    const explorerItems = context.length ? context : explorerService.roots;
    const downloadHandler = instantiationService.createInstance(fileImportExport_js_1.FileDownload);
    try {
        await downloadHandler.download(explorerItems);
    }
    catch (error) {
        notificationService.error(error);
        throw error;
    }
};
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.DOWNLOAD_COMMAND_ID,
    handler: downloadFileHandler
});
const uploadFileHandler = async (accessor) => {
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const notificationService = accessor.get(notification_js_1.INotificationService);
    const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
    const context = explorerService.getContext(false);
    const element = context.length ? context[0] : explorerService.roots[0];
    try {
        const files = await (0, dom_js_1.triggerUpload)();
        if (files) {
            const browserUpload = instantiationService.createInstance(fileImportExport_js_1.BrowserFileUpload);
            await browserUpload.upload(element, files);
        }
    }
    catch (error) {
        notificationService.error(error);
        throw error;
    }
};
commands_js_1.CommandsRegistry.registerCommand({
    id: exports.UPLOAD_COMMAND_ID,
    handler: uploadFileHandler
});
const pasteFileHandler = async (accessor, fileList) => {
    const clipboardService = accessor.get(clipboardService_js_1.IClipboardService);
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const fileService = accessor.get(files_js_2.IFileService);
    const notificationService = accessor.get(notification_js_1.INotificationService);
    const editorService = accessor.get(editorService_js_1.IEditorService);
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const uriIdentityService = accessor.get(uriIdentity_js_1.IUriIdentityService);
    const dialogService = accessor.get(dialogs_js_1.IDialogService);
    const hostService = accessor.get(host_js_1.IHostService);
    const context = explorerService.getContext(false);
    const hasNativeFilesToPaste = fileList && fileList.length > 0;
    const confirmPasteNative = hasNativeFilesToPaste && configurationService.getValue('explorer.confirmPasteNative');
    const toPaste = await getFilesToPaste(fileList, clipboardService, hostService);
    if (confirmPasteNative && toPaste.files.length >= 1) {
        const message = toPaste.files.length > 1 ?
            nls.localize('confirmMultiPasteNative', "Are you sure you want to paste the following {0} items?", toPaste.files.length) :
            nls.localize('confirmPasteNative', "Are you sure you want to paste '{0}'?", (0, path_js_1.basename)(toPaste.type === 'paths' ? toPaste.files[0].fsPath : toPaste.files[0].name));
        const detail = toPaste.files.length > 1 ? (0, dialogs_js_1.getFileNamesMessage)(toPaste.files.map(item => {
            if (uri_js_1.URI.isUri(item)) {
                return item.fsPath;
            }
            if (toPaste.type === 'paths') {
                const path = (0, dnd_js_1.getPathForFile)(item);
                if (path) {
                    return path;
                }
            }
            return item.name;
        })) : undefined;
        const confirmation = await dialogService.confirm({
            message,
            detail,
            checkbox: {
                label: nls.localize('doNotAskAgain', "Do not ask me again")
            },
            primaryButton: nls.localize({ key: 'pasteButtonLabel', comment: ['&& denotes a mnemonic'] }, "&&Paste")
        });
        if (!confirmation.confirmed) {
            return;
        }
        // Check for confirmation checkbox
        if (confirmation.checkboxChecked === true) {
            await configurationService.updateValue('explorer.confirmPasteNative', false);
        }
    }
    const element = context.length ? context[0] : explorerService.roots[0];
    const incrementalNaming = configurationService.getValue().explorer.incrementalNaming;
    const editableItem = explorerService.getEditable();
    // If it's an editable item, just do nothing
    if (editableItem) {
        return;
    }
    try {
        let targets = [];
        if (toPaste.type === 'paths') { // Pasting from files on disk
            // Check if target is ancestor of pasted folder
            const sourceTargetPairs = (0, arrays_js_1.coalesce)(await Promise.all(toPaste.files.map(async (fileToPaste) => {
                if (element.resource.toString() !== fileToPaste.toString() && resources.isEqualOrParent(element.resource, fileToPaste)) {
                    throw new Error(nls.localize('fileIsAncestor', "File to paste is an ancestor of the destination folder"));
                }
                const fileToPasteStat = await fileService.stat(fileToPaste);
                // Find target
                let target;
                if (uriIdentityService.extUri.isEqual(element.resource, fileToPaste)) {
                    target = element.parent;
                }
                else {
                    target = element.isDirectory ? element : element.parent;
                }
                const targetFile = await findValidPasteFileTarget(explorerService, fileService, dialogService, target, { resource: fileToPaste, isDirectory: fileToPasteStat.isDirectory, allowOverwrite: pasteShouldMove || incrementalNaming === 'disabled' }, incrementalNaming);
                if (!targetFile) {
                    return undefined;
                }
                return { source: fileToPaste, target: targetFile };
            })));
            if (sourceTargetPairs.length >= 1) {
                // Move/Copy File
                if (pasteShouldMove) {
                    const resourceFileEdits = sourceTargetPairs.map(pair => new bulkEditService_js_1.ResourceFileEdit(pair.source, pair.target, { overwrite: incrementalNaming === 'disabled' }));
                    const options = {
                        confirmBeforeUndo: configurationService.getValue().explorer.confirmUndo === files_js_1.UndoConfirmLevel.Verbose,
                        progressLabel: sourceTargetPairs.length > 1 ? nls.localize({ key: 'movingBulkEdit', comment: ['Placeholder will be replaced by the number of files being moved'] }, "Moving {0} files", sourceTargetPairs.length)
                            : nls.localize({ key: 'movingFileBulkEdit', comment: ['Placeholder will be replaced by the name of the file moved.'] }, "Moving {0}", resources.basenameOrAuthority(sourceTargetPairs[0].target)),
                        undoLabel: sourceTargetPairs.length > 1 ? nls.localize({ key: 'moveBulkEdit', comment: ['Placeholder will be replaced by the number of files being moved'] }, "Move {0} files", sourceTargetPairs.length)
                            : nls.localize({ key: 'moveFileBulkEdit', comment: ['Placeholder will be replaced by the name of the file moved.'] }, "Move {0}", resources.basenameOrAuthority(sourceTargetPairs[0].target))
                    };
                    await explorerService.applyBulkEdit(resourceFileEdits, options);
                }
                else {
                    const resourceFileEdits = sourceTargetPairs.map(pair => new bulkEditService_js_1.ResourceFileEdit(pair.source, pair.target, { copy: true, overwrite: incrementalNaming === 'disabled' }));
                    await applyCopyResourceEdit(sourceTargetPairs.map(pair => pair.target), resourceFileEdits);
                }
            }
            targets = sourceTargetPairs.map(pair => pair.target);
        }
        else { // Pasting from file data
            const targetAndEdits = (0, arrays_js_1.coalesce)(await Promise.all(toPaste.files.map(async (file) => {
                const target = element.isDirectory ? element : element.parent;
                const targetFile = await findValidPasteFileTarget(explorerService, fileService, dialogService, target, { resource: file.name, isDirectory: false, allowOverwrite: pasteShouldMove || incrementalNaming === 'disabled' }, incrementalNaming);
                if (!targetFile) {
                    return;
                }
                return {
                    target: targetFile,
                    edit: new bulkEditService_js_1.ResourceFileEdit(undefined, targetFile, {
                        overwrite: incrementalNaming === 'disabled',
                        contents: (async () => buffer_js_1.VSBuffer.wrap(new Uint8Array(await file.arrayBuffer())))(),
                    })
                };
            })));
            await applyCopyResourceEdit(targetAndEdits.map(pair => pair.target), targetAndEdits.map(pair => pair.edit));
            targets = targetAndEdits.map(pair => pair.target);
        }
        if (targets.length) {
            const firstTarget = targets[0];
            await explorerService.select(firstTarget);
            if (targets.length === 1) {
                const item = explorerService.findClosest(firstTarget);
                if (item && !item.isDirectory) {
                    await editorService.openEditor({ resource: item.resource, options: { pinned: true, preserveFocus: true } });
                }
            }
        }
    }
    catch (e) {
        notificationService.error((0, errorMessage_js_1.toErrorMessage)(new Error(nls.localize('fileDeleted', "The file(s) to paste have been deleted or moved since you copied them. {0}", (0, errors_js_1.getErrorMessage)(e))), false));
    }
    finally {
        if (pasteShouldMove) {
            // Cut is done. Make sure to clear cut state.
            await explorerService.setToCopy([], false);
            pasteShouldMove = false;
        }
    }
    async function applyCopyResourceEdit(targets, resourceFileEdits) {
        const undoLevel = configurationService.getValue().explorer.confirmUndo;
        const options = {
            confirmBeforeUndo: undoLevel === files_js_1.UndoConfirmLevel.Default || undoLevel === files_js_1.UndoConfirmLevel.Verbose,
            progressLabel: targets.length > 1 ? nls.localize({ key: 'copyingBulkEdit', comment: ['Placeholder will be replaced by the number of files being copied'] }, "Copying {0} files", targets.length)
                : nls.localize({ key: 'copyingFileBulkEdit', comment: ['Placeholder will be replaced by the name of the file copied.'] }, "Copying {0}", resources.basenameOrAuthority(targets[0])),
            undoLabel: targets.length > 1 ? nls.localize({ key: 'copyBulkEdit', comment: ['Placeholder will be replaced by the number of files being copied'] }, "Paste {0} files", targets.length)
                : nls.localize({ key: 'copyFileBulkEdit', comment: ['Placeholder will be replaced by the name of the file copied.'] }, "Paste {0}", resources.basenameOrAuthority(targets[0]))
        };
        await explorerService.applyBulkEdit(resourceFileEdits, options);
    }
};
exports.pasteFileHandler = pasteFileHandler;
async function getFilesToPaste(fileList, clipboardService, hostService) {
    if (fileList && fileList.length > 0) {
        // with a `fileList` we support natively pasting file from disk from clipboard
        const resources = [...fileList].map(file => (0, dnd_js_1.getPathForFile)(file)).filter(filePath => !!filePath && (0, path_js_1.isAbsolute)(filePath)).map((filePath) => uri_js_1.URI.file(filePath));
        if (resources.length) {
            return { type: 'paths', files: resources, };
        }
        // Support pasting files that we can't read from disk
        return { type: 'data', files: [...fileList].filter(file => !(0, dnd_js_1.getPathForFile)(file)) };
    }
    else {
        // otherwise we fallback to reading resources from our clipboard service
        return { type: 'paths', files: resources.distinctParents(await clipboardService.readResources(), resource => resource) };
    }
}
const openFilePreserveFocusHandler = async (accessor) => {
    const editorService = accessor.get(editorService_js_1.IEditorService);
    const explorerService = accessor.get(files_js_3.IExplorerService);
    const stats = explorerService.getContext(true);
    await editorService.openEditors(stats.filter(s => !s.isDirectory).map(s => ({
        resource: s.resource,
        options: { preserveFocus: true }
    })));
};
exports.openFilePreserveFocusHandler = openFilePreserveFocusHandler;
class BaseSetActiveEditorReadonlyInSession extends actions_js_2.Action2 {
    constructor(id, title, newReadonlyState) {
        super({
            id,
            title,
            f1: true,
            category: actionCommonCategories_js_1.Categories.File,
            precondition: contextkeys_js_1.ActiveEditorCanToggleReadonlyContext
        });
        this.newReadonlyState = newReadonlyState;
    }
    async run(accessor) {
        const editorService = accessor.get(editorService_js_1.IEditorService);
        const filesConfigurationService = accessor.get(filesConfigurationService_js_1.IFilesConfigurationService);
        const fileResource = editor_js_1.EditorResourceAccessor.getOriginalUri(editorService.activeEditor, { supportSideBySide: editor_js_1.SideBySideEditor.PRIMARY });
        if (!fileResource) {
            return;
        }
        await filesConfigurationService.updateReadonly(fileResource, this.newReadonlyState);
    }
}
class SetActiveEditorReadonlyInSession extends BaseSetActiveEditorReadonlyInSession {
    constructor() {
        super(SetActiveEditorReadonlyInSession.ID, SetActiveEditorReadonlyInSession.LABEL, true);
    }
}
exports.SetActiveEditorReadonlyInSession = SetActiveEditorReadonlyInSession;
SetActiveEditorReadonlyInSession.ID = 'workbench.action.files.setActiveEditorReadonlyInSession';
SetActiveEditorReadonlyInSession.LABEL = nls.localize2('setActiveEditorReadonlyInSession', "Set Active Editor Read-only in Session");
class SetActiveEditorWriteableInSession extends BaseSetActiveEditorReadonlyInSession {
    constructor() {
        super(SetActiveEditorWriteableInSession.ID, SetActiveEditorWriteableInSession.LABEL, false);
    }
}
exports.SetActiveEditorWriteableInSession = SetActiveEditorWriteableInSession;
SetActiveEditorWriteableInSession.ID = 'workbench.action.files.setActiveEditorWriteableInSession';
SetActiveEditorWriteableInSession.LABEL = nls.localize2('setActiveEditorWriteableInSession', "Set Active Editor Writeable in Session");
class ToggleActiveEditorReadonlyInSession extends BaseSetActiveEditorReadonlyInSession {
    constructor() {
        super(ToggleActiveEditorReadonlyInSession.ID, ToggleActiveEditorReadonlyInSession.LABEL, 'toggle');
    }
}
exports.ToggleActiveEditorReadonlyInSession = ToggleActiveEditorReadonlyInSession;
ToggleActiveEditorReadonlyInSession.ID = 'workbench.action.files.toggleActiveEditorReadonlyInSession';
ToggleActiveEditorReadonlyInSession.LABEL = nls.localize2('toggleActiveEditorReadonlyInSession', "Toggle Active Editor Read-only in Session");
class ResetActiveEditorReadonlyInSession extends BaseSetActiveEditorReadonlyInSession {
    constructor() {
        super(ResetActiveEditorReadonlyInSession.ID, ResetActiveEditorReadonlyInSession.LABEL, 'reset');
    }
}
exports.ResetActiveEditorReadonlyInSession = ResetActiveEditorReadonlyInSession;
ResetActiveEditorReadonlyInSession.ID = 'workbench.action.files.resetActiveEditorReadonlyInSession';
ResetActiveEditorReadonlyInSession.LABEL = nls.localize2('resetActiveEditorReadonlyInSession', "Reset Active Editor Read-only in Session");
