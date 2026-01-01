"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicSpeechAccessibilityConfiguration = exports.SpeechTimeoutDefault = exports.AccessibilityVoiceSettingId = exports.announcementFeatureBase = exports.soundFeatureBase = exports.accessibilityConfigurationNodeBase = exports.accessibleViewHasAssignedKeybindings = exports.accessibleViewHasUnassignedKeybindings = exports.accessibleViewContainsCodeBlocks = exports.accessibleViewInCodeBlock = exports.accessibleViewCurrentProviderId = exports.accessibleViewOnLastLine = exports.accessibleViewGoToSymbolSupported = exports.accessibleViewVerbosityEnabled = exports.accessibleViewSupportsNavigation = exports.accessibleViewIsShown = exports.accessibilityHelpIsShown = void 0;
exports.registerAccessibilityConfiguration = registerAccessibilityConfiguration;
const nls_js_1 = require("../../../../nls.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const configuration_js_1 = require("../../../common/configuration.js");
const accessibilitySignalService_js_1 = require("../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const speechService_js_1 = require("../../speech/common/speechService.js");
Object.defineProperty(exports, "AccessibilityVoiceSettingId", { enumerable: true, get: function () { return speechService_js_1.AccessibilityVoiceSettingId; } });
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
const types_js_1 = require("../../../../base/common/types.js");
exports.accessibilityHelpIsShown = new contextkey_js_1.RawContextKey('accessibilityHelpIsShown', false, true);
exports.accessibleViewIsShown = new contextkey_js_1.RawContextKey('accessibleViewIsShown', false, true);
exports.accessibleViewSupportsNavigation = new contextkey_js_1.RawContextKey('accessibleViewSupportsNavigation', false, true);
exports.accessibleViewVerbosityEnabled = new contextkey_js_1.RawContextKey('accessibleViewVerbosityEnabled', false, true);
exports.accessibleViewGoToSymbolSupported = new contextkey_js_1.RawContextKey('accessibleViewGoToSymbolSupported', false, true);
exports.accessibleViewOnLastLine = new contextkey_js_1.RawContextKey('accessibleViewOnLastLine', false, true);
exports.accessibleViewCurrentProviderId = new contextkey_js_1.RawContextKey('accessibleViewCurrentProviderId', undefined, undefined);
exports.accessibleViewInCodeBlock = new contextkey_js_1.RawContextKey('accessibleViewInCodeBlock', undefined, undefined);
exports.accessibleViewContainsCodeBlocks = new contextkey_js_1.RawContextKey('accessibleViewContainsCodeBlocks', undefined, undefined);
exports.accessibleViewHasUnassignedKeybindings = new contextkey_js_1.RawContextKey('accessibleViewHasUnassignedKeybindings', undefined, undefined);
exports.accessibleViewHasAssignedKeybindings = new contextkey_js_1.RawContextKey('accessibleViewHasAssignedKeybindings', undefined, undefined);
const baseVerbosityProperty = {
    type: 'boolean',
    default: true,
    tags: ['accessibility']
};
exports.accessibilityConfigurationNodeBase = Object.freeze({
    id: 'accessibility',
    title: (0, nls_js_1.localize)('accessibilityConfigurationTitle', "Accessibility"),
    type: 'object'
});
exports.soundFeatureBase = {
    'type': 'string',
    'enum': ['auto', 'on', 'off'],
    'default': 'auto',
    'enumDescriptions': [
        (0, nls_js_1.localize)('sound.enabled.auto', "Enable sound when a screen reader is attached."),
        (0, nls_js_1.localize)('sound.enabled.on', "Enable sound."),
        (0, nls_js_1.localize)('sound.enabled.off', "Disable sound.")
    ],
    tags: ['accessibility'],
};
const signalFeatureBase = {
    'type': 'object',
    'tags': ['accessibility'],
    additionalProperties: false,
    default: {
        sound: 'auto',
        announcement: 'auto'
    }
};
exports.announcementFeatureBase = {
    'type': 'string',
    'enum': ['auto', 'off'],
    'default': 'auto',
    'enumDescriptions': [
        (0, nls_js_1.localize)('announcement.enabled.auto', "Enable announcement, will only play when in screen reader optimized mode."),
        (0, nls_js_1.localize)('announcement.enabled.off', "Disable announcement.")
    ],
    tags: ['accessibility'],
};
const defaultNoAnnouncement = {
    'type': 'object',
    'tags': ['accessibility'],
    additionalProperties: false,
    'default': {
        'sound': 'auto',
    }
};
const configuration = {
    ...exports.accessibilityConfigurationNodeBase,
    scope: configurationRegistry_js_1.ConfigurationScope.RESOURCE,
    properties: {
        ["accessibility.verbosity.terminal" /* AccessibilityVerbositySettingId.Terminal */]: {
            description: (0, nls_js_1.localize)('verbosity.terminal.description', 'Provide information about how to access the terminal accessibility help menu when the terminal is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.diffEditor" /* AccessibilityVerbositySettingId.DiffEditor */]: {
            description: (0, nls_js_1.localize)('verbosity.diffEditor.description', 'Provide information about how to navigate changes in the diff editor when it is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.panelChat" /* AccessibilityVerbositySettingId.Chat */]: {
            description: (0, nls_js_1.localize)('verbosity.chat.description', 'Provide information about how to access the chat help menu when the chat input is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.inlineChat" /* AccessibilityVerbositySettingId.InlineChat */]: {
            description: (0, nls_js_1.localize)('verbosity.interactiveEditor.description', 'Provide information about how to access the inline editor chat accessibility help menu and alert with hints that describe how to use the feature when the input is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.terminalChatOutput" /* AccessibilityVerbositySettingId.TerminalChatOutput */]: {
            description: (0, nls_js_1.localize)('verbosity.terminalChatOutput.description', 'Provide information about how to open the chat terminal output in the Accessible View.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.inlineCompletions" /* AccessibilityVerbositySettingId.InlineCompletions */]: {
            description: (0, nls_js_1.localize)('verbosity.inlineCompletions.description', 'Provide information about how to access the inline completions hover and Accessible View.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.keybindingsEditor" /* AccessibilityVerbositySettingId.KeybindingsEditor */]: {
            description: (0, nls_js_1.localize)('verbosity.keybindingsEditor.description', 'Provide information about how to change a keybinding in the keybindings editor when a row is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.notebook" /* AccessibilityVerbositySettingId.Notebook */]: {
            description: (0, nls_js_1.localize)('verbosity.notebook', 'Provide information about how to focus the cell container or inner editor when a notebook cell is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.hover" /* AccessibilityVerbositySettingId.Hover */]: {
            description: (0, nls_js_1.localize)('verbosity.hover', 'Provide information about how to open the hover in an Accessible View.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.notification" /* AccessibilityVerbositySettingId.Notification */]: {
            description: (0, nls_js_1.localize)('verbosity.notification', 'Provide information about how to open the notification in an Accessible View.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.emptyEditorHint" /* AccessibilityVerbositySettingId.EmptyEditorHint */]: {
            description: (0, nls_js_1.localize)('verbosity.emptyEditorHint', 'Provide information about relevant actions in an empty text editor.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.replEditor" /* AccessibilityVerbositySettingId.ReplEditor */]: {
            description: (0, nls_js_1.localize)('verbosity.replEditor.description', 'Provide information about how to access the REPL editor accessibility help menu when the REPL editor is focused.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.comments" /* AccessibilityVerbositySettingId.Comments */]: {
            description: (0, nls_js_1.localize)('verbosity.comments', 'Provide information about actions that can be taken in the comment widget or in a file which contains comments.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.diffEditorActive" /* AccessibilityVerbositySettingId.DiffEditorActive */]: {
            description: (0, nls_js_1.localize)('verbosity.diffEditorActive', 'Indicate when a diff editor becomes the active editor.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.debug" /* AccessibilityVerbositySettingId.Debug */]: {
            description: (0, nls_js_1.localize)('verbosity.debug', 'Provide information about how to access the debug console accessibility help dialog when the debug console or run and debug viewlet is focused. Note that a reload of the window is required for this to take effect.'),
            ...baseVerbosityProperty
        },
        ["accessibility.verbosity.walkthrough" /* AccessibilityVerbositySettingId.Walkthrough */]: {
            description: (0, nls_js_1.localize)('verbosity.walkthrough', 'Provide information about how to open the walkthrough in an Accessible View.'),
            ...baseVerbosityProperty
        },
        ["accessibility.accessibleView.closeOnKeyPress" /* AccessibilityWorkbenchSettingId.AccessibleViewCloseOnKeyPress */]: {
            markdownDescription: (0, nls_js_1.localize)('terminal.integrated.accessibleView.closeOnKeyPress', "On keypress, close the Accessible View and focus the element from which it was invoked."),
            type: 'boolean',
            default: true
        },
        ["accessibility.verbosity.sourceControl" /* AccessibilityVerbositySettingId.SourceControl */]: {
            description: (0, nls_js_1.localize)('verbosity.scm', 'Provide information about how to access the source control accessibility help menu when the input is focused.'),
            ...baseVerbosityProperty
        },
        'accessibility.signalOptions.volume': {
            'description': (0, nls_js_1.localize)('accessibility.signalOptions.volume', "The volume of the sounds in percent (0-100)."),
            'type': 'number',
            'minimum': 0,
            'maximum': 100,
            'default': 70,
            'tags': ['accessibility']
        },
        'accessibility.signalOptions.debouncePositionChanges': {
            'description': (0, nls_js_1.localize)('accessibility.signalOptions.debouncePositionChanges', "Whether or not position changes should be debounced"),
            'type': 'boolean',
            'default': false,
            'tags': ['accessibility']
        },
        'accessibility.signalOptions.experimental.delays.general': {
            'type': 'object',
            'description': 'Delays for all signals besides error and warning at position',
            'additionalProperties': false,
            'properties': {
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signalOptions.delays.general.announcement', "The delay in milliseconds before an announcement is made."),
                    'type': 'number',
                    'minimum': 0,
                    'default': 3000
                },
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signalOptions.delays.general.sound', "The delay in milliseconds before a sound is played."),
                    'type': 'number',
                    'minimum': 0,
                    'default': 400
                }
            },
            'tags': ['accessibility']
        },
        'accessibility.signalOptions.experimental.delays.warningAtPosition': {
            'type': 'object',
            'additionalProperties': false,
            'properties': {
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signalOptions.delays.warningAtPosition.announcement', "The delay in milliseconds before an announcement is made when there's a warning at the position."),
                    'type': 'number',
                    'minimum': 0,
                    'default': 3000
                },
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signalOptions.delays.warningAtPosition.sound', "The delay in milliseconds before a sound is played when there's a warning at the position."),
                    'type': 'number',
                    'minimum': 0,
                    'default': 1000
                }
            },
            'tags': ['accessibility']
        },
        'accessibility.signalOptions.experimental.delays.errorAtPosition': {
            'type': 'object',
            'additionalProperties': false,
            'properties': {
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signalOptions.delays.errorAtPosition.announcement', "The delay in milliseconds before an announcement is made when there's an error at the position."),
                    'type': 'number',
                    'minimum': 0,
                    'default': 3000
                },
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signalOptions.delays.errorAtPosition.sound', "The delay in milliseconds before a sound is played when there's an error at the position."),
                    'type': 'number',
                    'minimum': 0,
                    'default': 1000
                }
            },
            'tags': ['accessibility']
        },
        'accessibility.signals.lineHasBreakpoint': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.lineHasBreakpoint', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the active line has a breakpoint."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasBreakpoint.sound', "Plays a sound when the active line has a breakpoint."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasBreakpoint.announcement', "Announces when the active line has a breakpoint."),
                    ...exports.announcementFeatureBase
                },
            },
        },
        'accessibility.signals.lineHasInlineSuggestion': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.lineHasInlineSuggestion', "Plays a sound / audio cue when the active line has an inline suggestion."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasInlineSuggestion.sound', "Plays a sound when the active line has an inline suggestion."),
                    ...exports.soundFeatureBase,
                    'default': 'off'
                }
            }
        },
        'accessibility.signals.nextEditSuggestion': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.nextEditSuggestion', "Plays a signal - sound / audio cue and/or announcement (alert) when there is a next edit suggestion."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.nextEditSuggestion.sound', "Plays a sound when there is a next edit suggestion."),
                    ...exports.soundFeatureBase,
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.nextEditSuggestion.announcement', "Announces when there is a next edit suggestion."),
                    ...exports.announcementFeatureBase,
                },
            }
        },
        'accessibility.signals.lineHasError': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.lineHasError', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the active line has an error."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasError.sound', "Plays a sound when the active line has an error."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasError.announcement', "Announces when the active line has an error."),
                    ...exports.announcementFeatureBase,
                    default: 'off'
                },
            },
        },
        'accessibility.signals.lineHasFoldedArea': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.lineHasFoldedArea', "Plays a signal - sound (audio cue) and/or announcement (alert) - the active line has a folded area that can be unfolded."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasFoldedArea.sound', "Plays a sound when the active line has a folded area that can be unfolded."),
                    ...exports.soundFeatureBase,
                    default: 'off'
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasFoldedArea.announcement', "Announces when the active line has a folded area that can be unfolded."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.lineHasWarning': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.lineHasWarning', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the active line has a warning."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasWarning.sound', "Plays a sound when the active line has a warning."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.lineHasWarning.announcement', "Announces when the active line has a warning."),
                    ...exports.announcementFeatureBase,
                    default: 'off'
                },
            },
        },
        'accessibility.signals.positionHasError': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.positionHasError', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the active line has a warning."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.positionHasError.sound', "Plays a sound when the active line has a warning."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.positionHasError.announcement', "Announces when the active line has a warning."),
                    ...exports.announcementFeatureBase,
                    default: 'on'
                },
            },
        },
        'accessibility.signals.positionHasWarning': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.positionHasWarning', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the active line has a warning."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.positionHasWarning.sound', "Plays a sound when the active line has a warning."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.positionHasWarning.announcement', "Announces when the active line has a warning."),
                    ...exports.announcementFeatureBase,
                    default: 'on'
                },
            },
        },
        'accessibility.signals.onDebugBreak': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.onDebugBreak', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the debugger stopped on a breakpoint."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.onDebugBreak.sound', "Plays a sound when the debugger stopped on a breakpoint."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.onDebugBreak.announcement', "Announces when the debugger stopped on a breakpoint."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.noInlayHints': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.noInlayHints', "Plays a signal - sound (audio cue) and/or announcement (alert) - when trying to read a line with inlay hints that has no inlay hints."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.noInlayHints.sound', "Plays a sound when trying to read a line with inlay hints that has no inlay hints."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.noInlayHints.announcement', "Announces when trying to read a line with inlay hints that has no inlay hints."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.taskCompleted': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.taskCompleted', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a task is completed."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.taskCompleted.sound', "Plays a sound when a task is completed."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.taskCompleted.announcement', "Announces when a task is completed."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.taskFailed': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.taskFailed', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a task fails (non-zero exit code)."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.taskFailed.sound', "Plays a sound when a task fails (non-zero exit code)."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.taskFailed.announcement', "Announces when a task fails (non-zero exit code)."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.terminalCommandFailed': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.terminalCommandFailed', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a terminal command fails (non-zero exit code) or when a command with such an exit code is navigated to in the accessible view."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalCommandFailed.sound', "Plays a sound when a terminal command fails (non-zero exit code) or when a command with such an exit code is navigated to in the accessible view."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalCommandFailed.announcement', "Announces when a terminal command fails (non-zero exit code) or when a command with such an exit code is navigated to in the accessible view."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.terminalCommandSucceeded': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.terminalCommandSucceeded', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a terminal command succeeds (zero exit code) or when a command with such an exit code is navigated to in the accessible view."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalCommandSucceeded.sound', "Plays a sound when a terminal command succeeds (zero exit code) or when a command with such an exit code is navigated to in the accessible view."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalCommandSucceeded.announcement', "Announces when a terminal command succeeds (zero exit code) or when a command with such an exit code is navigated to in the accessible view."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.terminalQuickFix': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.terminalQuickFix', "Plays a signal - sound (audio cue) and/or announcement (alert) - when terminal Quick Fixes are available."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalQuickFix.sound', "Plays a sound when terminal Quick Fixes are available."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalQuickFix.announcement', "Announces when terminal Quick Fixes are available."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.terminalBell': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.terminalBell', "Plays a signal - sound (audio cue) and/or announcement (alert) - when the terminal bell is ringing."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalBell.sound', "Plays a sound when the terminal bell is ringing."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.terminalBell.announcement', "Announces when the terminal bell is ringing."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.diffLineInserted': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.diffLineInserted', "Plays a sound / audio cue when the focus moves to an inserted line in Accessible Diff Viewer mode or to the next/previous change."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.sound', "Plays a sound when the focus moves to an inserted line in Accessible Diff Viewer mode or to the next/previous change."),
                    ...exports.soundFeatureBase
                }
            }
        },
        'accessibility.signals.diffLineModified': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.diffLineModified', "Plays a sound / audio cue when the focus moves to an modified line in Accessible Diff Viewer mode or to the next/previous change."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.diffLineModified.sound', "Plays a sound when the focus moves to a modified line in Accessible Diff Viewer mode or to the next/previous change."),
                    ...exports.soundFeatureBase
                }
            }
        },
        'accessibility.signals.diffLineDeleted': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.diffLineDeleted', "Plays a sound / audio cue when the focus moves to an deleted line in Accessible Diff Viewer mode or to the next/previous change."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.diffLineDeleted.sound', "Plays a sound when the focus moves to an deleted line in Accessible Diff Viewer mode or to the next/previous change."),
                    ...exports.soundFeatureBase
                }
            }
        },
        'accessibility.signals.chatEditModifiedFile': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.chatEditModifiedFile', "Plays a sound / audio cue when revealing a file with changes from chat edits"),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.chatEditModifiedFile.sound', "Plays a sound when revealing a file with changes from chat edits"),
                    ...exports.soundFeatureBase
                }
            }
        },
        'accessibility.signals.notebookCellCompleted': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.notebookCellCompleted', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a notebook cell execution is successfully completed."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.notebookCellCompleted.sound', "Plays a sound when a notebook cell execution is successfully completed."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.notebookCellCompleted.announcement', "Announces when a notebook cell execution is successfully completed."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.notebookCellFailed': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.notebookCellFailed', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a notebook cell execution fails."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.notebookCellFailed.sound', "Plays a sound when a notebook cell execution fails."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.notebookCellFailed.announcement', "Announces when a notebook cell execution fails."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.progress': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.progress', "Plays a signal - sound (audio cue) and/or announcement (alert) - on loop while progress is occurring."),
            'default': {
                'sound': 'auto',
                'announcement': 'off'
            },
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.progress.sound', "Plays a sound on loop while progress is occurring."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.progress.announcement', "Alerts on loop while progress is occurring."),
                    ...exports.announcementFeatureBase
                },
            },
        },
        'accessibility.signals.chatRequestSent': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.chatRequestSent', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a chat request is made."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.chatRequestSent.sound', "Plays a sound when a chat request is made."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.chatRequestSent.announcement', "Announces when a chat request is made."),
                    ...exports.announcementFeatureBase
                },
            }
        },
        'accessibility.signals.chatResponseReceived': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.chatResponseReceived', "Plays a sound / audio cue when the response has been received."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.chatResponseReceived.sound', "Plays a sound on when the response has been received."),
                    ...exports.soundFeatureBase
                },
            }
        },
        'accessibility.signals.codeActionTriggered': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.codeActionTriggered', "Plays a sound / audio cue - when a code action has been triggered."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.codeActionTriggered.sound', "Plays a sound when a code action has been triggered."),
                    ...exports.soundFeatureBase
                }
            }
        },
        'accessibility.signals.codeActionApplied': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.codeActionApplied', "Plays a sound / audio cue when the code action has been applied."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.codeActionApplied.sound', "Plays a sound when the code action has been applied."),
                    ...exports.soundFeatureBase
                },
            }
        },
        'accessibility.signals.voiceRecordingStarted': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.voiceRecordingStarted', "Plays a sound / audio cue when the voice recording has started."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.voiceRecordingStarted.sound', "Plays a sound when the voice recording has started."),
                    ...exports.soundFeatureBase,
                },
            },
            'default': {
                'sound': 'on'
            }
        },
        'accessibility.signals.voiceRecordingStopped': {
            ...defaultNoAnnouncement,
            'description': (0, nls_js_1.localize)('accessibility.signals.voiceRecordingStopped', "Plays a sound / audio cue when the voice recording has stopped."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.voiceRecordingStopped.sound', "Plays a sound when the voice recording has stopped."),
                    ...exports.soundFeatureBase,
                    default: 'off'
                },
            }
        },
        'accessibility.signals.clear': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.clear', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a feature is cleared (for example, the terminal, Debug Console, or Output channel)."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.clear.sound', "Plays a sound when a feature is cleared."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.clear.announcement', "Announces when a feature is cleared."),
                    ...exports.announcementFeatureBase
                },
            },
        },
        'accessibility.signals.editsUndone': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.editsUndone', "Plays a signal - sound (audio cue) and/or announcement (alert) - when edits have been undone."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.editsUndone.sound', "Plays a sound when edits have been undone."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.editsUndone.announcement', "Announces when edits have been undone."),
                    ...exports.announcementFeatureBase
                },
            },
        },
        'accessibility.signals.editsKept': {
            ...signalFeatureBase,
            'description': (0, nls_js_1.localize)('accessibility.signals.editsKept', "Plays a signal - sound (audio cue) and/or announcement (alert) - when edits are kept."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.editsKept.sound', "Plays a sound when edits are kept."),
                    ...exports.soundFeatureBase
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.editsKept.announcement', "Announces when edits are kept."),
                    ...exports.announcementFeatureBase
                },
            },
        },
        'accessibility.signals.save': {
            'type': 'object',
            'tags': ['accessibility'],
            additionalProperties: false,
            'markdownDescription': (0, nls_js_1.localize)('accessibility.signals.save', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a file is saved."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.save.sound', "Plays a sound when a file is saved."),
                    'type': 'string',
                    'enum': ['userGesture', 'always', 'never'],
                    'default': 'never',
                    'enumDescriptions': [
                        (0, nls_js_1.localize)('accessibility.signals.save.sound.userGesture', "Plays the sound when a user explicitly saves a file."),
                        (0, nls_js_1.localize)('accessibility.signals.save.sound.always', "Plays the sound whenever a file is saved, including auto save."),
                        (0, nls_js_1.localize)('accessibility.signals.save.sound.never', "Never plays the sound.")
                    ],
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.save.announcement', "Announces when a file is saved."),
                    'type': 'string',
                    'enum': ['userGesture', 'always', 'never'],
                    'default': 'never',
                    'enumDescriptions': [
                        (0, nls_js_1.localize)('accessibility.signals.save.announcement.userGesture', "Announces when a user explicitly saves a file."),
                        (0, nls_js_1.localize)('accessibility.signals.save.announcement.always', "Announces whenever a file is saved, including auto save."),
                        (0, nls_js_1.localize)('accessibility.signals.save.announcement.never', "Never plays the announcement.")
                    ],
                },
            },
            default: {
                'sound': 'never',
                'announcement': 'never'
            }
        },
        'accessibility.signals.format': {
            'type': 'object',
            'tags': ['accessibility'],
            additionalProperties: false,
            'markdownDescription': (0, nls_js_1.localize)('accessibility.signals.format', "Plays a signal - sound (audio cue) and/or announcement (alert) - when a file or notebook is formatted."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.format.sound', "Plays a sound when a file or notebook is formatted."),
                    'type': 'string',
                    'enum': ['userGesture', 'always', 'never'],
                    'default': 'never',
                    'enumDescriptions': [
                        (0, nls_js_1.localize)('accessibility.signals.format.userGesture', "Plays the sound when a user explicitly formats a file."),
                        (0, nls_js_1.localize)('accessibility.signals.format.always', "Plays the sound whenever a file is formatted, including if it is set to format on save, type, or, paste, or run of a cell."),
                        (0, nls_js_1.localize)('accessibility.signals.format.never', "Never plays the sound.")
                    ],
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.format.announcement', "Announces when a file or notebook is formatted."),
                    'type': 'string',
                    'enum': ['userGesture', 'always', 'never'],
                    'default': 'never',
                    'enumDescriptions': [
                        (0, nls_js_1.localize)('accessibility.signals.format.announcement.userGesture', "Announces when a user explicitly formats a file."),
                        (0, nls_js_1.localize)('accessibility.signals.format.announcement.always', "Announces whenever a file is formatted, including if it is set to format on save, type, or, paste, or run of a cell."),
                        (0, nls_js_1.localize)('accessibility.signals.format.announcement.never', "Never announces.")
                    ],
                },
            },
            default: {
                'sound': 'never',
                'announcement': 'never'
            }
        },
        'accessibility.signals.chatUserActionRequired': {
            ...signalFeatureBase,
            'markdownDescription': (0, nls_js_1.localize)('accessibility.signals.chatUserActionRequired', "Plays a signal - sound (audio cue) and/or announcement (alert) - when user action is required in the chat."),
            'properties': {
                'sound': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.chatUserActionRequired.sound', "Plays a sound when user action is required in the chat."),
                    'type': 'string',
                    'enum': ['auto', 'on', 'off'],
                    'enumDescriptions': [
                        (0, nls_js_1.localize)('sound.enabled.autoWindow', "Enable sound when a screen reader is attached."),
                        (0, nls_js_1.localize)('sound.enabled.on', "Enable sound."),
                        (0, nls_js_1.localize)('sound.enabled.off', "Disable sound.")
                    ],
                },
                'announcement': {
                    'description': (0, nls_js_1.localize)('accessibility.signals.chatUserActionRequired.announcement', "Announces when a user action is required in the chat - including information about the action and how to take it."),
                    ...exports.announcementFeatureBase
                },
            },
            default: {
                'sound': 'auto',
                'announcement': 'auto'
            },
            tags: ['accessibility']
        },
        'accessibility.underlineLinks': {
            'type': 'boolean',
            'description': (0, nls_js_1.localize)('accessibility.underlineLinks', "Controls whether links should be underlined in the workbench."),
            'default': false,
        },
        'accessibility.debugWatchVariableAnnouncements': {
            'type': 'boolean',
            'description': (0, nls_js_1.localize)('accessibility.debugWatchVariableAnnouncements', "Controls whether variable changes should be announced in the debug watch view."),
            'default': true,
        },
        'accessibility.replEditor.readLastExecutionOutput': {
            'type': 'boolean',
            'description': (0, nls_js_1.localize)('accessibility.replEditor.readLastExecutedOutput', "Controls whether the output from an execution in the native REPL will be announced."),
            'default': true,
        },
        'accessibility.replEditor.autoFocusReplExecution': {
            type: 'string',
            enum: ['none', 'input', 'lastExecution'],
            default: 'input',
            description: (0, nls_js_1.localize)('replEditor.autoFocusAppendedCell', "Control whether focus should automatically be sent to the REPL when code is executed."),
        },
        'accessibility.windowTitleOptimized': {
            'type': 'boolean',
            'default': true,
            'markdownDescription': (0, nls_js_1.localize)('accessibility.windowTitleOptimized', "Controls whether the {0} should be optimized for screen readers when in screen reader mode. When enabled, the window title will have {1} appended to the end.", '`#window.title#`', '`activeEditorState`')
        },
        'accessibility.openChatEditedFiles': {
            'type': 'boolean',
            'default': false,
            'markdownDescription': (0, nls_js_1.localize)('accessibility.openChatEditedFiles', "Controls whether files should be opened when the chat agent has applied edits to them.")
        },
        'accessibility.verboseChatProgressUpdates': {
            'type': 'boolean',
            'default': true,
            'markdownDescription': (0, nls_js_1.localize)('accessibility.verboseChatProgressUpdates', "Controls whether verbose progress announcements should be made when a chat request is in progress, including information like searched text for <search term> with X results, created file <file_name>, or read file <file path>.")
        }
    }
};
function registerAccessibilityConfiguration() {
    const registry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
    registry.registerConfiguration(configuration);
    registry.registerConfiguration({
        ...configuration_js_1.workbenchConfigurationNodeBase,
        properties: {
            ["accessibility.dimUnfocused.enabled" /* AccessibilityWorkbenchSettingId.DimUnfocusedEnabled */]: {
                description: (0, nls_js_1.localize)('dimUnfocusedEnabled', 'Whether to dim unfocused editors and terminals, which makes it more clear where typed input will go to. This works with the majority of editors with the notable exceptions of those that utilize iframes like notebooks and extension webview editors.'),
                type: 'boolean',
                default: false,
                tags: ['accessibility'],
                scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            },
            ["accessibility.dimUnfocused.opacity" /* AccessibilityWorkbenchSettingId.DimUnfocusedOpacity */]: {
                markdownDescription: (0, nls_js_1.localize)('dimUnfocusedOpacity', 'The opacity fraction (0.2 to 1.0) to use for unfocused editors and terminals. This will only take effect when {0} is enabled.', `\`#${"accessibility.dimUnfocused.enabled" /* AccessibilityWorkbenchSettingId.DimUnfocusedEnabled */}#\``),
                type: 'number',
                minimum: 0.2 /* ViewDimUnfocusedOpacityProperties.Minimum */,
                maximum: 1 /* ViewDimUnfocusedOpacityProperties.Maximum */,
                default: 0.75 /* ViewDimUnfocusedOpacityProperties.Default */,
                tags: ['accessibility'],
                scope: configurationRegistry_js_1.ConfigurationScope.APPLICATION,
            },
            ["accessibility.hideAccessibleView" /* AccessibilityWorkbenchSettingId.HideAccessibleView */]: {
                description: (0, nls_js_1.localize)('accessibility.hideAccessibleView', "Controls whether the Accessible View is hidden."),
                type: 'boolean',
                default: false,
                tags: ['accessibility']
            },
            ["accessibility.verboseChatProgressUpdates" /* AccessibilityWorkbenchSettingId.VerboseChatProgressUpdates */]: {
                'type': 'boolean',
                'default': true,
                'markdownDescription': (0, nls_js_1.localize)('accessibility.verboseChatProgressUpdates', "Controls whether verbose progress announcements should be made when a chat request is in progress, including information like searched text for <search term> with X results, created file <file_name>, or read file <file path>.")
            }
        }
    });
}
exports.SpeechTimeoutDefault = 0;
class DynamicSpeechAccessibilityConfiguration extends lifecycle_js_1.Disposable {
    constructor(speechService) {
        super();
        this.speechService = speechService;
        this._register(event_js_1.Event.runAndSubscribe(speechService.onDidChangeHasSpeechProvider, () => this.updateConfiguration()));
    }
    updateConfiguration() {
        if (!this.speechService.hasSpeechProvider) {
            return; // these settings require a speech provider
        }
        const languages = this.getLanguages();
        const languagesSorted = Object.keys(languages).sort((langA, langB) => {
            return languages[langA].name.localeCompare(languages[langB].name);
        });
        const registry = platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration);
        registry.registerConfiguration({
            ...exports.accessibilityConfigurationNodeBase,
            properties: {
                [speechService_js_1.AccessibilityVoiceSettingId.SpeechTimeout]: {
                    'markdownDescription': (0, nls_js_1.localize)('voice.speechTimeout', "The duration in milliseconds that voice speech recognition remains active after you stop speaking. For example in a chat session, the transcribed text is submitted automatically after the timeout is met. Set to `0` to disable this feature."),
                    'type': 'number',
                    'default': exports.SpeechTimeoutDefault,
                    'minimum': 0,
                    'tags': ['accessibility']
                },
                [speechService_js_1.AccessibilityVoiceSettingId.IgnoreCodeBlocks]: {
                    'markdownDescription': (0, nls_js_1.localize)('voice.ignoreCodeBlocks', "Whether to ignore code snippets in text-to-speech synthesis."),
                    'type': 'boolean',
                    'default': false,
                    'tags': ['accessibility']
                },
                [speechService_js_1.AccessibilityVoiceSettingId.SpeechLanguage]: {
                    'markdownDescription': (0, nls_js_1.localize)('voice.speechLanguage', "The language that text-to-speech and speech-to-text should use. Select `auto` to use the configured display language if possible. Note that not all display languages maybe supported by speech recognition and synthesizers."),
                    'type': 'string',
                    'enum': languagesSorted,
                    'default': 'auto',
                    'tags': ['accessibility'],
                    'enumDescriptions': languagesSorted.map(key => languages[key].name),
                    'enumItemLabels': languagesSorted.map(key => languages[key].name)
                },
                [speechService_js_1.AccessibilityVoiceSettingId.AutoSynthesize]: {
                    'type': 'string',
                    'enum': ['on', 'off'],
                    'enumDescriptions': [
                        (0, nls_js_1.localize)('accessibility.voice.autoSynthesize.on', "Enable the feature. When a screen reader is enabled, note that this will disable aria updates."),
                        (0, nls_js_1.localize)('accessibility.voice.autoSynthesize.off', "Disable the feature."),
                    ],
                    'markdownDescription': (0, nls_js_1.localize)('autoSynthesize', "Whether a textual response should automatically be read out aloud when speech was used as input. For example in a chat session, a response is automatically synthesized when voice was used as chat request."),
                    'default': 'off',
                    'tags': ['accessibility']
                }
            }
        });
    }
    getLanguages() {
        return {
            ['auto']: {
                name: (0, nls_js_1.localize)('speechLanguage.auto', "Auto (Use Display Language)")
            },
            ...speechService_js_1.SPEECH_LANGUAGES
        };
    }
}
exports.DynamicSpeechAccessibilityConfiguration = DynamicSpeechAccessibilityConfiguration;
DynamicSpeechAccessibilityConfiguration.ID = 'workbench.contrib.dynamicSpeechAccessibilityConfiguration';
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: 'audioCues.volume',
        migrateFn: (value, accessor) => {
            return [
                ['accessibility.signalOptions.volume', { value }],
                ['audioCues.volume', { value: undefined }]
            ];
        }
    }]);
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: 'audioCues.debouncePositionChanges',
        migrateFn: (value) => {
            return [
                ['accessibility.signalOptions.debouncePositionChanges', { value }],
                ['audioCues.debouncePositionChanges', { value: undefined }]
            ];
        }
    }]);
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: 'accessibility.signalOptions',
        migrateFn: (value, accessor) => {
            const delayGeneral = getDelaysFromConfig(accessor, 'general');
            const delayError = getDelaysFromConfig(accessor, 'errorAtPosition');
            const delayWarning = getDelaysFromConfig(accessor, 'warningAtPosition');
            const volume = getVolumeFromConfig(accessor);
            const debouncePositionChanges = getDebouncePositionChangesFromConfig(accessor);
            const result = [];
            if (!!volume) {
                result.push(['accessibility.signalOptions.volume', { value: volume }]);
            }
            if (!!delayGeneral) {
                result.push(['accessibility.signalOptions.experimental.delays.general', { value: delayGeneral }]);
            }
            if (!!delayError) {
                result.push(['accessibility.signalOptions.experimental.delays.errorAtPosition', { value: delayError }]);
            }
            if (!!delayWarning) {
                result.push(['accessibility.signalOptions.experimental.delays.warningAtPosition', { value: delayWarning }]);
            }
            if (!!debouncePositionChanges) {
                result.push(['accessibility.signalOptions.debouncePositionChanges', { value: debouncePositionChanges }]);
            }
            result.push(['accessibility.signalOptions', { value: undefined }]);
            return result;
        }
    }]);
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: 'accessibility.signals.sounds.volume',
        migrateFn: (value) => {
            return [
                ['accessibility.signalOptions.volume', { value }],
                ['accessibility.signals.sounds.volume', { value: undefined }]
            ];
        }
    }]);
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: 'accessibility.signals.debouncePositionChanges',
        migrateFn: (value) => {
            return [
                ['accessibility.signalOptions.debouncePositionChanges', { value }],
                ['accessibility.signals.debouncePositionChanges', { value: undefined }]
            ];
        }
    }]);
function getDelaysFromConfig(accessor, type) {
    return accessor(`accessibility.signalOptions.experimental.delays.${type}`) || accessor('accessibility.signalOptions')?.['experimental.delays']?.[`${type}`] || accessor('accessibility.signalOptions')?.['delays']?.[`${type}`];
}
function getVolumeFromConfig(accessor) {
    return accessor('accessibility.signalOptions.volume') || accessor('accessibility.signalOptions')?.volume || accessor('accessibility.signals.sounds.volume') || accessor('audioCues.volume');
}
function getDebouncePositionChangesFromConfig(accessor) {
    return accessor('accessibility.signalOptions.debouncePositionChanges') || accessor('accessibility.signalOptions')?.debouncePositionChanges || accessor('accessibility.signals.debouncePositionChanges') || accessor('audioCues.debouncePositionChanges');
}
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: speechService_js_1.AccessibilityVoiceSettingId.AutoSynthesize,
        migrateFn: (value) => {
            let newValue;
            if (value === true) {
                newValue = 'on';
            }
            else if (value === false) {
                newValue = 'off';
            }
            else {
                return [];
            }
            return [
                [speechService_js_1.AccessibilityVoiceSettingId.AutoSynthesize, { value: newValue }],
            ];
        }
    }]);
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations([{
        key: 'accessibility.signals.chatResponsePending',
        migrateFn: (value, accessor) => {
            return [
                ['accessibility.signals.progress', { value }],
                ['accessibility.signals.chatResponsePending', { value: undefined }],
            ];
        }
    }]);
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations(accessibilitySignalService_js_1.AccessibilitySignal.allAccessibilitySignals.map(item => item.legacySoundSettingsKey ? ({
    key: item.legacySoundSettingsKey,
    migrateFn: (sound, accessor) => {
        const configurationKeyValuePairs = [];
        const legacyAnnouncementSettingsKey = item.legacyAnnouncementSettingsKey;
        let announcement;
        if (legacyAnnouncementSettingsKey) {
            announcement = accessor(legacyAnnouncementSettingsKey) ?? undefined;
            if (announcement !== undefined && typeof announcement !== 'string') {
                announcement = announcement ? 'auto' : 'off';
            }
        }
        configurationKeyValuePairs.push([`${item.legacySoundSettingsKey}`, { value: undefined }]);
        configurationKeyValuePairs.push([`${item.settingsKey}`, { value: announcement !== undefined ? { announcement, sound } : { sound } }]);
        return configurationKeyValuePairs;
    }
}) : undefined).filter(types_js_1.isDefined));
platform_js_1.Registry.as(configuration_js_1.Extensions.ConfigurationMigration)
    .registerConfigurationMigrations(accessibilitySignalService_js_1.AccessibilitySignal.allAccessibilitySignals.filter(i => !!i.legacyAnnouncementSettingsKey && !!i.legacySoundSettingsKey).map(item => ({
    key: item.legacyAnnouncementSettingsKey,
    migrateFn: (announcement, accessor) => {
        const configurationKeyValuePairs = [];
        const sound = accessor(item.settingsKey)?.sound || accessor(item.legacySoundSettingsKey);
        if (announcement !== undefined && typeof announcement !== 'string') {
            announcement = announcement ? 'auto' : 'off';
        }
        configurationKeyValuePairs.push([`${item.settingsKey}`, { value: announcement !== undefined ? { announcement, sound } : { sound } }]);
        configurationKeyValuePairs.push([`${item.legacyAnnouncementSettingsKey}`, { value: undefined }]);
        configurationKeyValuePairs.push([`${item.legacySoundSettingsKey}`, { value: undefined }]);
        return configurationKeyValuePairs;
    }
})));
