"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClipboardEventUtils = exports.PasteOptions = exports.CopyOptions = exports.InMemoryClipboardMetadataManager = void 0;
exports.ensureClipboardGetsEditorSelection = ensureClipboardGetsEditorSelection;
exports.generateDataToCopyAndStoreInMemory = generateDataToCopyAndStoreInMemory;
exports.computePasteData = computePasteData;
exports.getPasteDataFromMetadata = getPasteDataFromMetadata;
const platform_js_1 = require("../../../../base/common/platform.js");
const mime_js_1 = require("../../../../base/common/mime.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const editorOptions_js_1 = require("../../../common/config/editorOptions.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
function ensureClipboardGetsEditorSelection(e, context, logService, isFirefox) {
    const viewModel = context.viewModel;
    const options = context.configuration.options;
    let id = undefined;
    if (logService.getLevel() === log_js_1.LogLevel.Trace) {
        id = (0, uuid_js_1.generateUuid)();
    }
    const { dataToCopy, storedMetadata } = generateDataToCopyAndStoreInMemory(viewModel, options, id, isFirefox);
    // !!!!!
    // This is a workaround for what we think is an Electron bug where
    // execCommand('copy') does not always work (it does not fire a clipboard event)
    // !!!!!
    // We signal that we have executed a copy command
    exports.CopyOptions.electronBugWorkaroundCopyEventHasFired = true;
    e.preventDefault();
    if (e.clipboardData) {
        exports.ClipboardEventUtils.setTextData(e.clipboardData, dataToCopy.text, dataToCopy.html, storedMetadata);
    }
    logService.trace('ensureClipboardGetsEditorSelection with id : ', id, ' with text.length: ', dataToCopy.text.length);
}
function generateDataToCopyAndStoreInMemory(viewModel, options, id, isFirefox) {
    const emptySelectionClipboard = options.get(editorOptions_js_1.EditorOption.emptySelectionClipboard);
    const copyWithSyntaxHighlighting = options.get(editorOptions_js_1.EditorOption.copyWithSyntaxHighlighting);
    const selections = viewModel.getCursorStates().map(cursorState => cursorState.modelState.selection);
    const dataToCopy = getDataToCopy(viewModel, selections, emptySelectionClipboard, copyWithSyntaxHighlighting);
    const storedMetadata = {
        version: 1,
        id,
        isFromEmptySelection: dataToCopy.isFromEmptySelection,
        multicursorText: dataToCopy.multicursorText,
        mode: dataToCopy.mode
    };
    InMemoryClipboardMetadataManager.INSTANCE.set(
    // When writing "LINE\r\n" to the clipboard and then pasting,
    // Firefox pastes "LINE\n", so let's work around this quirk
    (isFirefox ? dataToCopy.text.replace(/\r\n/g, '\n') : dataToCopy.text), storedMetadata);
    return { dataToCopy, storedMetadata };
}
function getDataToCopy(viewModel, modelSelections, emptySelectionClipboard, copyWithSyntaxHighlighting) {
    const rawTextToCopy = viewModel.getPlainTextToCopy(modelSelections, emptySelectionClipboard, platform_js_1.isWindows);
    const newLineCharacter = viewModel.model.getEOL();
    const isFromEmptySelection = (emptySelectionClipboard && modelSelections.length === 1 && modelSelections[0].isEmpty());
    const multicursorText = (Array.isArray(rawTextToCopy) ? rawTextToCopy : null);
    const text = (Array.isArray(rawTextToCopy) ? rawTextToCopy.join(newLineCharacter) : rawTextToCopy);
    let html = undefined;
    let mode = null;
    if (exports.CopyOptions.forceCopyWithSyntaxHighlighting || (copyWithSyntaxHighlighting && text.length < 65536)) {
        const richText = viewModel.getRichTextToCopy(modelSelections, emptySelectionClipboard);
        if (richText) {
            html = richText.html;
            mode = richText.mode;
        }
    }
    const dataToCopy = {
        isFromEmptySelection,
        multicursorText,
        text,
        html,
        mode
    };
    return dataToCopy;
}
function computePasteData(e, context, logService) {
    e.preventDefault();
    if (!e.clipboardData) {
        return;
    }
    let [text, metadata] = exports.ClipboardEventUtils.getTextData(e.clipboardData);
    logService.trace('computePasteData with id : ', metadata?.id, ' with text.length: ', text.length);
    if (!text) {
        return;
    }
    exports.PasteOptions.electronBugWorkaroundPasteEventHasFired = true;
    metadata = metadata || InMemoryClipboardMetadataManager.INSTANCE.get(text);
    return getPasteDataFromMetadata(text, metadata, context);
}
function getPasteDataFromMetadata(text, metadata, context) {
    let pasteOnNewLine = false;
    let multicursorText = null;
    let mode = null;
    if (metadata) {
        const options = context.configuration.options;
        const emptySelectionClipboard = options.get(editorOptions_js_1.EditorOption.emptySelectionClipboard);
        pasteOnNewLine = emptySelectionClipboard && !!metadata.isFromEmptySelection;
        multicursorText = typeof metadata.multicursorText !== 'undefined' ? metadata.multicursorText : null;
        mode = metadata.mode;
    }
    return { text, pasteOnNewLine, multicursorText, mode };
}
/**
 * Every time we write to the clipboard, we record a bit of extra metadata here.
 * Every time we read from the cipboard, if the text matches our last written text,
 * we can fetch the previous metadata.
 */
class InMemoryClipboardMetadataManager {
    constructor() {
        this._lastState = null;
    }
    set(lastCopiedValue, data) {
        this._lastState = { lastCopiedValue, data };
    }
    get(pastedText) {
        if (this._lastState && this._lastState.lastCopiedValue === pastedText) {
            // match!
            return this._lastState.data;
        }
        this._lastState = null;
        return null;
    }
}
exports.InMemoryClipboardMetadataManager = InMemoryClipboardMetadataManager;
InMemoryClipboardMetadataManager.INSTANCE = new InMemoryClipboardMetadataManager();
exports.CopyOptions = {
    forceCopyWithSyntaxHighlighting: false,
    electronBugWorkaroundCopyEventHasFired: false
};
exports.PasteOptions = {
    electronBugWorkaroundPasteEventHasFired: false,
    electronBugWorkaroundPasteEventLock: false
};
exports.ClipboardEventUtils = {
    getTextData(clipboardData) {
        const text = clipboardData.getData(mime_js_1.Mimes.text);
        let metadata = null;
        const rawmetadata = clipboardData.getData('vscode-editor-data');
        if (typeof rawmetadata === 'string') {
            try {
                metadata = JSON.parse(rawmetadata);
                if (metadata.version !== 1) {
                    metadata = null;
                }
            }
            catch (err) {
                // no problem!
            }
        }
        if (text.length === 0 && metadata === null && clipboardData.files.length > 0) {
            // no textual data pasted, generate text from file names
            const files = Array.prototype.slice.call(clipboardData.files, 0);
            return [files.map(file => file.name).join('\n'), null];
        }
        return [text, metadata];
    },
    setTextData(clipboardData, text, html, metadata) {
        clipboardData.setData(mime_js_1.Mimes.text, text);
        if (typeof html === 'string') {
            clipboardData.setData('text/html', html);
        }
        clipboardData.setData('vscode-editor-data', JSON.stringify(metadata));
    }
};
