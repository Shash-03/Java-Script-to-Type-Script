"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessibilitySignal = exports.SoundSource = exports.Sound = exports.AccessibilitySignalService = exports.AcknowledgeDocCommentsToken = exports.IAccessibilitySignalService = void 0;
const dom_js_1 = require("../../../base/browser/dom.js");
const cache_js_1 = require("../../../base/common/cache.js");
const equals_js_1 = require("../../../base/common/equals.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const network_js_1 = require("../../../base/common/network.js");
const observable_js_1 = require("../../../base/common/observable.js");
const nls_js_1 = require("../../../nls.js");
const instantiation_js_1 = require("../../instantiation/common/instantiation.js");
const platformObservableUtils_js_1 = require("../../observable/common/platformObservableUtils.js");
exports.IAccessibilitySignalService = (0, instantiation_js_1.createDecorator)('accessibilitySignalService');
/** Make sure you understand the doc comments of the method you want to call when using this token! */
exports.AcknowledgeDocCommentsToken = Symbol('AcknowledgeDocCommentsToken');
class AccessibilitySignalService extends lifecycle_js_1.Disposable {
    constructor(configurationService, accessibilityService, telemetryService) {
        super();
        this.configurationService = configurationService;
        this.accessibilityService = accessibilityService;
        this.telemetryService = telemetryService;
        this.sounds = new Map();
        this.screenReaderAttached = (0, observable_js_1.observableFromEvent)(this, this.accessibilityService.onDidChangeScreenReaderOptimized, () => /** @description accessibilityService.onDidChangeScreenReaderOptimized */ this.accessibilityService.isScreenReaderOptimized());
        this.sentTelemetry = new Set();
        this.playingSounds = new Set();
        this._signalConfigValue = new cache_js_1.CachedFunction((signal) => (0, platformObservableUtils_js_1.observableConfigValue)(signal.settingsKey, { sound: 'off', announcement: 'off' }, this.configurationService));
        this._signalEnabledState = new cache_js_1.CachedFunction({ getCacheKey: equals_js_1.getStructuralKey }, (arg) => {
            return (0, observable_js_1.derived)(reader => {
                /** @description sound enabled */
                const setting = this._signalConfigValue.get(arg.signal).read(reader);
                if (arg.modality === 'sound' || arg.modality === undefined) {
                    if (arg.signal.managesOwnEnablement || checkEnabledState(setting.sound, () => this.screenReaderAttached.read(reader), arg.userGesture)) {
                        return true;
                    }
                }
                if (arg.modality === 'announcement' || arg.modality === undefined) {
                    if (checkEnabledState(setting.announcement, () => this.screenReaderAttached.read(reader), arg.userGesture)) {
                        return true;
                    }
                }
                return false;
            }).recomputeInitiallyAndOnChange(this._store);
        });
    }
    getEnabledState(signal, userGesture, modality) {
        return new observable_js_1.ValueWithChangeEventFromObservable(this._signalEnabledState.get({ signal, userGesture, modality }));
    }
    async playSignal(signal, options = {}) {
        const shouldPlayAnnouncement = options.modality === 'announcement' || options.modality === undefined;
        const announcementMessage = options.customAlertMessage ?? signal.announcementMessage;
        if (shouldPlayAnnouncement && this.isAnnouncementEnabled(signal, options.userGesture) && announcementMessage) {
            this.accessibilityService.status(announcementMessage);
        }
        const shouldPlaySound = options.modality === 'sound' || options.modality === undefined;
        if (shouldPlaySound && this.isSoundEnabled(signal, options.userGesture)) {
            this.sendSignalTelemetry(signal, options.source);
            await this.playSound(signal.sound.getSound(), options.allowManyInParallel);
        }
    }
    async playSignals(signals) {
        for (const signal of signals) {
            this.sendSignalTelemetry('signal' in signal ? signal.signal : signal, 'source' in signal ? signal.source : undefined);
        }
        const signalArray = signals.map(s => 'signal' in s ? s.signal : s);
        const announcements = signalArray.filter(signal => this.isAnnouncementEnabled(signal)).map(s => s.announcementMessage);
        if (announcements.length) {
            this.accessibilityService.status(announcements.join(', '));
        }
        // Some sounds are reused. Don't play the same sound twice.
        const sounds = new Set(signalArray.filter(signal => this.isSoundEnabled(signal)).map(signal => signal.sound.getSound()));
        await Promise.all(Array.from(sounds).map(sound => this.playSound(sound, true)));
    }
    sendSignalTelemetry(signal, source) {
        const isScreenReaderOptimized = this.accessibilityService.isScreenReaderOptimized();
        const key = signal.name + (source ? `::${source}` : '') + (isScreenReaderOptimized ? '{screenReaderOptimized}' : '');
        // Only send once per user session
        if (this.sentTelemetry.has(key) || this.getVolumeInPercent() === 0) {
            return;
        }
        this.sentTelemetry.add(key);
        this.telemetryService.publicLog2('signal.played', {
            signal: signal.name,
            source: source ?? '',
            isScreenReaderOptimized,
        });
    }
    getVolumeInPercent() {
        const volume = this.configurationService.getValue('accessibility.signalOptions.volume');
        if (typeof volume !== 'number') {
            return 50;
        }
        return Math.max(Math.min(volume, 100), 0);
    }
    async playSound(sound, allowManyInParallel = false) {
        if (!allowManyInParallel && this.playingSounds.has(sound)) {
            return;
        }
        this.playingSounds.add(sound);
        const url = network_js_1.FileAccess.asBrowserUri(`vs/platform/accessibilitySignal/browser/media/${sound.fileName}`).toString(true);
        try {
            const sound = this.sounds.get(url);
            if (sound) {
                sound.volume = this.getVolumeInPercent() / 100;
                sound.currentTime = 0;
                await sound.play();
            }
            else {
                const playedSound = await playAudio(url, this.getVolumeInPercent() / 100);
                this.sounds.set(url, playedSound);
            }
        }
        catch (e) {
            if (!e.message.includes('play() can only be initiated by a user gesture')) {
                // tracking this issue in #178642, no need to spam the console
                console.error('Error while playing sound', e);
            }
        }
        finally {
            this.playingSounds.delete(sound);
        }
    }
    playSignalLoop(signal, milliseconds) {
        let playing = true;
        const playSound = () => {
            if (playing) {
                this.playSignal(signal, { allowManyInParallel: true }).finally(() => {
                    setTimeout(() => {
                        if (playing) {
                            playSound();
                        }
                    }, milliseconds);
                });
            }
        };
        playSound();
        return (0, lifecycle_js_1.toDisposable)(() => playing = false);
    }
    isAnnouncementEnabled(signal, userGesture) {
        if (!signal.announcementMessage) {
            return false;
        }
        return this._signalEnabledState.get({ signal, userGesture: !!userGesture, modality: 'announcement' }).get();
    }
    isSoundEnabled(signal, userGesture) {
        return this._signalEnabledState.get({ signal, userGesture: !!userGesture, modality: 'sound' }).get();
    }
    onSoundEnabledChanged(signal) {
        return this.getEnabledState(signal, false).onDidChange;
    }
    getDelayMs(signal, modality, mode) {
        if (!this.configurationService.getValue('accessibility.signalOptions.debouncePositionChanges')) {
            return 0;
        }
        let value;
        if (signal.name === AccessibilitySignal.errorAtPosition.name && mode === 'positional') {
            value = this.configurationService.getValue('accessibility.signalOptions.experimental.delays.errorAtPosition');
        }
        else if (signal.name === AccessibilitySignal.warningAtPosition.name && mode === 'positional') {
            value = this.configurationService.getValue('accessibility.signalOptions.experimental.delays.warningAtPosition');
        }
        else {
            value = this.configurationService.getValue('accessibility.signalOptions.experimental.delays.general');
        }
        return modality === 'sound' ? value.sound : value.announcement;
    }
}
exports.AccessibilitySignalService = AccessibilitySignalService;
function checkEnabledState(state, getScreenReaderAttached, isTriggeredByUserGesture) {
    return state === 'on' || state === 'always' || (state === 'auto' && getScreenReaderAttached()) || state === 'userGesture' && isTriggeredByUserGesture;
}
/**
 * Play the given audio url.
 * @volume value between 0 and 1
 */
async function playAudio(url, volume) {
    const disposables = new lifecycle_js_1.DisposableStore();
    try {
        return await doPlayAudio(url, volume, disposables);
    }
    finally {
        disposables.dispose();
    }
}
function doPlayAudio(url, volume, disposables) {
    return new Promise((resolve, reject) => {
        const audio = new Audio(url);
        audio.volume = volume;
        disposables.add((0, dom_js_1.addDisposableListener)(audio, 'ended', () => {
            resolve(audio);
        }));
        disposables.add((0, dom_js_1.addDisposableListener)(audio, 'error', (e) => {
            // When the error event fires, ended might not be called
            reject(e.error);
        }));
        audio.play().catch(e => {
            // When play fails, the error event is not fired.
            reject(e);
        });
    });
}
/**
 * Corresponds to the audio files in ./media.
*/
class Sound {
    static register(options) {
        const sound = new Sound(options.fileName);
        return sound;
    }
    constructor(fileName) {
        this.fileName = fileName;
    }
}
exports.Sound = Sound;
Sound.error = Sound.register({ fileName: 'error.mp3' });
Sound.warning = Sound.register({ fileName: 'warning.mp3' });
Sound.success = Sound.register({ fileName: 'success.mp3' });
Sound.foldedArea = Sound.register({ fileName: 'foldedAreas.mp3' });
Sound.break = Sound.register({ fileName: 'break.mp3' });
Sound.quickFixes = Sound.register({ fileName: 'quickFixes.mp3' });
Sound.taskCompleted = Sound.register({ fileName: 'taskCompleted.mp3' });
Sound.taskFailed = Sound.register({ fileName: 'taskFailed.mp3' });
Sound.terminalBell = Sound.register({ fileName: 'terminalBell.mp3' });
Sound.diffLineInserted = Sound.register({ fileName: 'diffLineInserted.mp3' });
Sound.diffLineDeleted = Sound.register({ fileName: 'diffLineDeleted.mp3' });
Sound.diffLineModified = Sound.register({ fileName: 'diffLineModified.mp3' });
Sound.requestSent = Sound.register({ fileName: 'requestSent.mp3' });
Sound.responseReceived1 = Sound.register({ fileName: 'responseReceived1.mp3' });
Sound.responseReceived2 = Sound.register({ fileName: 'responseReceived2.mp3' });
Sound.responseReceived3 = Sound.register({ fileName: 'responseReceived3.mp3' });
Sound.responseReceived4 = Sound.register({ fileName: 'responseReceived4.mp3' });
Sound.clear = Sound.register({ fileName: 'clear.mp3' });
Sound.save = Sound.register({ fileName: 'save.mp3' });
Sound.format = Sound.register({ fileName: 'format.mp3' });
Sound.voiceRecordingStarted = Sound.register({ fileName: 'voiceRecordingStarted.mp3' });
Sound.voiceRecordingStopped = Sound.register({ fileName: 'voiceRecordingStopped.mp3' });
Sound.progress = Sound.register({ fileName: 'progress.mp3' });
Sound.chatEditModifiedFile = Sound.register({ fileName: 'chatEditModifiedFile.mp3' });
Sound.editsKept = Sound.register({ fileName: 'editsKept.mp3' });
Sound.editsUndone = Sound.register({ fileName: 'editsUndone.mp3' });
Sound.nextEditSuggestion = Sound.register({ fileName: 'nextEditSuggestion.mp3' });
Sound.terminalCommandSucceeded = Sound.register({ fileName: 'terminalCommandSucceeded.mp3' });
Sound.chatUserActionRequired = Sound.register({ fileName: 'chatUserActionRequired.mp3' });
Sound.codeActionTriggered = Sound.register({ fileName: 'codeActionTriggered.mp3' });
Sound.codeActionApplied = Sound.register({ fileName: 'codeActionApplied.mp3' });
class SoundSource {
    constructor(randomOneOf) {
        this.randomOneOf = randomOneOf;
    }
    getSound(deterministic = false) {
        if (deterministic || this.randomOneOf.length === 1) {
            return this.randomOneOf[0];
        }
        else {
            const index = Math.floor(Math.random() * this.randomOneOf.length);
            return this.randomOneOf[index];
        }
    }
}
exports.SoundSource = SoundSource;
class AccessibilitySignal {
    constructor(sound, name, legacySoundSettingsKey, settingsKey, legacyAnnouncementSettingsKey, announcementMessage, managesOwnEnablement = false) {
        this.sound = sound;
        this.name = name;
        this.legacySoundSettingsKey = legacySoundSettingsKey;
        this.settingsKey = settingsKey;
        this.legacyAnnouncementSettingsKey = legacyAnnouncementSettingsKey;
        this.announcementMessage = announcementMessage;
        this.managesOwnEnablement = managesOwnEnablement;
    }
    static register(options) {
        const soundSource = new SoundSource('randomOneOf' in options.sound ? options.sound.randomOneOf : [options.sound]);
        const signal = new AccessibilitySignal(soundSource, options.name, options.legacySoundSettingsKey, options.settingsKey, options.legacyAnnouncementSettingsKey, options.announcementMessage, options.managesOwnEnablement);
        AccessibilitySignal._signals.add(signal);
        return signal;
    }
    static get allAccessibilitySignals() {
        return [...this._signals];
    }
}
exports.AccessibilitySignal = AccessibilitySignal;
AccessibilitySignal._signals = new Set();
AccessibilitySignal.errorAtPosition = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.positionHasError.name', 'Error at Position'),
    sound: Sound.error,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.positionHasError', 'Error'),
    settingsKey: 'accessibility.signals.positionHasError',
    delaySettingsKey: 'accessibility.signalOptions.delays.errorAtPosition'
});
AccessibilitySignal.warningAtPosition = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.positionHasWarning.name', 'Warning at Position'),
    sound: Sound.warning,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.positionHasWarning', 'Warning'),
    settingsKey: 'accessibility.signals.positionHasWarning',
    delaySettingsKey: 'accessibility.signalOptions.delays.warningAtPosition'
});
AccessibilitySignal.errorOnLine = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.lineHasError.name', 'Error on Line'),
    sound: Sound.error,
    legacySoundSettingsKey: 'audioCues.lineHasError',
    legacyAnnouncementSettingsKey: 'accessibility.alert.error',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.lineHasError', 'Error on Line'),
    settingsKey: 'accessibility.signals.lineHasError',
});
AccessibilitySignal.warningOnLine = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.lineHasWarning.name', 'Warning on Line'),
    sound: Sound.warning,
    legacySoundSettingsKey: 'audioCues.lineHasWarning',
    legacyAnnouncementSettingsKey: 'accessibility.alert.warning',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.lineHasWarning', 'Warning on Line'),
    settingsKey: 'accessibility.signals.lineHasWarning',
});
AccessibilitySignal.foldedArea = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.lineHasFoldedArea.name', 'Folded Area on Line'),
    sound: Sound.foldedArea,
    legacySoundSettingsKey: 'audioCues.lineHasFoldedArea',
    legacyAnnouncementSettingsKey: 'accessibility.alert.foldedArea',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.lineHasFoldedArea', 'Folded'),
    settingsKey: 'accessibility.signals.lineHasFoldedArea',
});
AccessibilitySignal.break = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.lineHasBreakpoint.name', 'Breakpoint on Line'),
    sound: Sound.break,
    legacySoundSettingsKey: 'audioCues.lineHasBreakpoint',
    legacyAnnouncementSettingsKey: 'accessibility.alert.breakpoint',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.lineHasBreakpoint', 'Breakpoint'),
    settingsKey: 'accessibility.signals.lineHasBreakpoint',
});
AccessibilitySignal.inlineSuggestion = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.lineHasInlineSuggestion.name', 'Inline Suggestion on Line'),
    sound: Sound.quickFixes,
    legacySoundSettingsKey: 'audioCues.lineHasInlineSuggestion',
    settingsKey: 'accessibility.signals.lineHasInlineSuggestion',
});
AccessibilitySignal.nextEditSuggestion = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.nextEditSuggestion.name', 'Next Edit Suggestion on Line'),
    sound: Sound.nextEditSuggestion,
    legacySoundSettingsKey: 'audioCues.nextEditSuggestion',
    settingsKey: 'accessibility.signals.nextEditSuggestion',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.nextEditSuggestion', 'Next Edit Suggestion'),
});
AccessibilitySignal.terminalQuickFix = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.terminalQuickFix.name', 'Terminal Quick Fix'),
    sound: Sound.quickFixes,
    legacySoundSettingsKey: 'audioCues.terminalQuickFix',
    legacyAnnouncementSettingsKey: 'accessibility.alert.terminalQuickFix',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.terminalQuickFix', 'Quick Fix'),
    settingsKey: 'accessibility.signals.terminalQuickFix',
});
AccessibilitySignal.onDebugBreak = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.onDebugBreak.name', 'Debugger Stopped on Breakpoint'),
    sound: Sound.break,
    legacySoundSettingsKey: 'audioCues.onDebugBreak',
    legacyAnnouncementSettingsKey: 'accessibility.alert.onDebugBreak',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.onDebugBreak', 'Breakpoint'),
    settingsKey: 'accessibility.signals.onDebugBreak',
});
AccessibilitySignal.noInlayHints = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.noInlayHints', 'No Inlay Hints on Line'),
    sound: Sound.error,
    legacySoundSettingsKey: 'audioCues.noInlayHints',
    legacyAnnouncementSettingsKey: 'accessibility.alert.noInlayHints',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.noInlayHints', 'No Inlay Hints'),
    settingsKey: 'accessibility.signals.noInlayHints',
});
AccessibilitySignal.taskCompleted = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.taskCompleted', 'Task Completed'),
    sound: Sound.taskCompleted,
    legacySoundSettingsKey: 'audioCues.taskCompleted',
    legacyAnnouncementSettingsKey: 'accessibility.alert.taskCompleted',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.taskCompleted', 'Task Completed'),
    settingsKey: 'accessibility.signals.taskCompleted',
});
AccessibilitySignal.taskFailed = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.taskFailed', 'Task Failed'),
    sound: Sound.taskFailed,
    legacySoundSettingsKey: 'audioCues.taskFailed',
    legacyAnnouncementSettingsKey: 'accessibility.alert.taskFailed',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.taskFailed', 'Task Failed'),
    settingsKey: 'accessibility.signals.taskFailed',
});
AccessibilitySignal.terminalCommandFailed = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.terminalCommandFailed', 'Terminal Command Failed'),
    sound: Sound.error,
    legacySoundSettingsKey: 'audioCues.terminalCommandFailed',
    legacyAnnouncementSettingsKey: 'accessibility.alert.terminalCommandFailed',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.terminalCommandFailed', 'Command Failed'),
    settingsKey: 'accessibility.signals.terminalCommandFailed',
});
AccessibilitySignal.terminalCommandSucceeded = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.terminalCommandSucceeded', 'Terminal Command Succeeded'),
    sound: Sound.terminalCommandSucceeded,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.terminalCommandSucceeded', 'Command Succeeded'),
    settingsKey: 'accessibility.signals.terminalCommandSucceeded',
});
AccessibilitySignal.terminalBell = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.terminalBell', 'Terminal Bell'),
    sound: Sound.terminalBell,
    legacySoundSettingsKey: 'audioCues.terminalBell',
    legacyAnnouncementSettingsKey: 'accessibility.alert.terminalBell',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.terminalBell', 'Terminal Bell'),
    settingsKey: 'accessibility.signals.terminalBell',
});
AccessibilitySignal.notebookCellCompleted = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.notebookCellCompleted', 'Notebook Cell Completed'),
    sound: Sound.taskCompleted,
    legacySoundSettingsKey: 'audioCues.notebookCellCompleted',
    legacyAnnouncementSettingsKey: 'accessibility.alert.notebookCellCompleted',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.notebookCellCompleted', 'Notebook Cell Completed'),
    settingsKey: 'accessibility.signals.notebookCellCompleted',
});
AccessibilitySignal.notebookCellFailed = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.notebookCellFailed', 'Notebook Cell Failed'),
    sound: Sound.taskFailed,
    legacySoundSettingsKey: 'audioCues.notebookCellFailed',
    legacyAnnouncementSettingsKey: 'accessibility.alert.notebookCellFailed',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.notebookCellFailed', 'Notebook Cell Failed'),
    settingsKey: 'accessibility.signals.notebookCellFailed',
});
AccessibilitySignal.diffLineInserted = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.diffLineInserted', 'Diff Line Inserted'),
    sound: Sound.diffLineInserted,
    legacySoundSettingsKey: 'audioCues.diffLineInserted',
    settingsKey: 'accessibility.signals.diffLineInserted',
});
AccessibilitySignal.diffLineDeleted = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.diffLineDeleted', 'Diff Line Deleted'),
    sound: Sound.diffLineDeleted,
    legacySoundSettingsKey: 'audioCues.diffLineDeleted',
    settingsKey: 'accessibility.signals.diffLineDeleted',
});
AccessibilitySignal.diffLineModified = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.diffLineModified', 'Diff Line Modified'),
    sound: Sound.diffLineModified,
    legacySoundSettingsKey: 'audioCues.diffLineModified',
    settingsKey: 'accessibility.signals.diffLineModified',
});
AccessibilitySignal.chatEditModifiedFile = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.chatEditModifiedFile', 'Chat Edit Modified File'),
    sound: Sound.chatEditModifiedFile,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.chatEditModifiedFile', 'File Modified from Chat Edits'),
    settingsKey: 'accessibility.signals.chatEditModifiedFile',
});
AccessibilitySignal.chatRequestSent = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.chatRequestSent', 'Chat Request Sent'),
    sound: Sound.requestSent,
    legacySoundSettingsKey: 'audioCues.chatRequestSent',
    legacyAnnouncementSettingsKey: 'accessibility.alert.chatRequestSent',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.chatRequestSent', 'Chat Request Sent'),
    settingsKey: 'accessibility.signals.chatRequestSent',
});
AccessibilitySignal.chatResponseReceived = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.chatResponseReceived', 'Chat Response Received'),
    legacySoundSettingsKey: 'audioCues.chatResponseReceived',
    sound: {
        randomOneOf: [
            Sound.responseReceived1,
            Sound.responseReceived2,
            Sound.responseReceived3,
            Sound.responseReceived4
        ]
    },
    settingsKey: 'accessibility.signals.chatResponseReceived'
});
AccessibilitySignal.codeActionTriggered = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.codeActionRequestTriggered', 'Code Action Request Triggered'),
    sound: Sound.codeActionTriggered,
    legacySoundSettingsKey: 'audioCues.codeActionRequestTriggered',
    legacyAnnouncementSettingsKey: 'accessibility.alert.codeActionRequestTriggered',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.codeActionRequestTriggered', 'Code Action Request Triggered'),
    settingsKey: 'accessibility.signals.codeActionTriggered',
});
AccessibilitySignal.codeActionApplied = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.codeActionApplied', 'Code Action Applied'),
    legacySoundSettingsKey: 'audioCues.codeActionApplied',
    sound: Sound.codeActionApplied,
    settingsKey: 'accessibility.signals.codeActionApplied'
});
AccessibilitySignal.progress = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.progress', 'Progress'),
    sound: Sound.progress,
    legacySoundSettingsKey: 'audioCues.chatResponsePending',
    legacyAnnouncementSettingsKey: 'accessibility.alert.progress',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.progress', 'Progress'),
    settingsKey: 'accessibility.signals.progress'
});
AccessibilitySignal.clear = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.clear', 'Clear'),
    sound: Sound.clear,
    legacySoundSettingsKey: 'audioCues.clear',
    legacyAnnouncementSettingsKey: 'accessibility.alert.clear',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.clear', 'Clear'),
    settingsKey: 'accessibility.signals.clear'
});
AccessibilitySignal.save = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.save', 'Save'),
    sound: Sound.save,
    legacySoundSettingsKey: 'audioCues.save',
    legacyAnnouncementSettingsKey: 'accessibility.alert.save',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.save', 'Save'),
    settingsKey: 'accessibility.signals.save'
});
AccessibilitySignal.format = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.format', 'Format'),
    sound: Sound.format,
    legacySoundSettingsKey: 'audioCues.format',
    legacyAnnouncementSettingsKey: 'accessibility.alert.format',
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.format', 'Format'),
    settingsKey: 'accessibility.signals.format'
});
AccessibilitySignal.voiceRecordingStarted = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.voiceRecordingStarted', 'Voice Recording Started'),
    sound: Sound.voiceRecordingStarted,
    legacySoundSettingsKey: 'audioCues.voiceRecordingStarted',
    settingsKey: 'accessibility.signals.voiceRecordingStarted'
});
AccessibilitySignal.voiceRecordingStopped = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.voiceRecordingStopped', 'Voice Recording Stopped'),
    sound: Sound.voiceRecordingStopped,
    legacySoundSettingsKey: 'audioCues.voiceRecordingStopped',
    settingsKey: 'accessibility.signals.voiceRecordingStopped'
});
AccessibilitySignal.editsKept = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.editsKept', 'Edits Kept'),
    sound: Sound.editsKept,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.editsKept', 'Edits Kept'),
    settingsKey: 'accessibility.signals.editsKept',
});
AccessibilitySignal.editsUndone = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.editsUndone', 'Undo Edits'),
    sound: Sound.editsUndone,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.editsUndone', 'Edits Undone'),
    settingsKey: 'accessibility.signals.editsUndone',
});
AccessibilitySignal.chatUserActionRequired = AccessibilitySignal.register({
    name: (0, nls_js_1.localize)('accessibilitySignals.chatUserActionRequired', 'Chat User Action Required'),
    sound: Sound.chatUserActionRequired,
    announcementMessage: (0, nls_js_1.localize)('accessibility.signals.chatUserActionRequired', 'Chat User Action Required'),
    settingsKey: 'accessibility.signals.chatUserActionRequired',
    managesOwnEnablement: true
});
