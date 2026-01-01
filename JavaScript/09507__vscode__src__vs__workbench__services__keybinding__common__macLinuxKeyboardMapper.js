"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacLinuxKeyboardMapper = exports.NativeResolvedKeybinding = void 0;
const charCode_js_1 = require("../../../../base/common/charCode.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const keybindings_js_1 = require("../../../../base/common/keybindings.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const baseResolvedKeybinding_js_1 = require("../../../../platform/keybinding/common/baseResolvedKeybinding.js");
/**
 * A map from character to key codes.
 * e.g. Contains entries such as:
 *  - '/' => { keyCode: KeyCode.US_SLASH, shiftKey: false }
 *  - '?' => { keyCode: KeyCode.US_SLASH, shiftKey: true }
 */
const CHAR_CODE_TO_KEY_CODE = [];
class NativeResolvedKeybinding extends baseResolvedKeybinding_js_1.BaseResolvedKeybinding {
    constructor(mapper, os, chords) {
        super(os, chords);
        this._mapper = mapper;
    }
    _getLabel(chord) {
        return this._mapper.getUILabelForScanCodeChord(chord);
    }
    _getAriaLabel(chord) {
        return this._mapper.getAriaLabelForScanCodeChord(chord);
    }
    _getElectronAccelerator(chord) {
        return this._mapper.getElectronAcceleratorLabelForScanCodeChord(chord);
    }
    _getUserSettingsLabel(chord) {
        return this._mapper.getUserSettingsLabelForScanCodeChord(chord);
    }
    _isWYSIWYG(binding) {
        if (!binding) {
            return true;
        }
        if (keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[binding.scanCode] !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
            return true;
        }
        const a = this._mapper.getAriaLabelForScanCodeChord(binding);
        const b = this._mapper.getUserSettingsLabelForScanCodeChord(binding);
        if (!a && !b) {
            return true;
        }
        if (!a || !b) {
            return false;
        }
        return (a.toLowerCase() === b.toLowerCase());
    }
    _getChordDispatch(chord) {
        return this._mapper.getDispatchStrForScanCodeChord(chord);
    }
    _getSingleModifierChordDispatch(chord) {
        if ((chord.scanCode === keyCodes_js_1.ScanCode.ControlLeft || chord.scanCode === keyCodes_js_1.ScanCode.ControlRight) && !chord.shiftKey && !chord.altKey && !chord.metaKey) {
            return 'ctrl';
        }
        if ((chord.scanCode === keyCodes_js_1.ScanCode.AltLeft || chord.scanCode === keyCodes_js_1.ScanCode.AltRight) && !chord.ctrlKey && !chord.shiftKey && !chord.metaKey) {
            return 'alt';
        }
        if ((chord.scanCode === keyCodes_js_1.ScanCode.ShiftLeft || chord.scanCode === keyCodes_js_1.ScanCode.ShiftRight) && !chord.ctrlKey && !chord.altKey && !chord.metaKey) {
            return 'shift';
        }
        if ((chord.scanCode === keyCodes_js_1.ScanCode.MetaLeft || chord.scanCode === keyCodes_js_1.ScanCode.MetaRight) && !chord.ctrlKey && !chord.shiftKey && !chord.altKey) {
            return 'meta';
        }
        return null;
    }
}
exports.NativeResolvedKeybinding = NativeResolvedKeybinding;
class ScanCodeCombo {
    constructor(ctrlKey, shiftKey, altKey, scanCode) {
        this.ctrlKey = ctrlKey;
        this.shiftKey = shiftKey;
        this.altKey = altKey;
        this.scanCode = scanCode;
    }
    toString() {
        return `${this.ctrlKey ? 'Ctrl+' : ''}${this.shiftKey ? 'Shift+' : ''}${this.altKey ? 'Alt+' : ''}${keyCodes_js_1.ScanCodeUtils.toString(this.scanCode)}`;
    }
    equals(other) {
        return (this.ctrlKey === other.ctrlKey
            && this.shiftKey === other.shiftKey
            && this.altKey === other.altKey
            && this.scanCode === other.scanCode);
    }
    getProducedCharCode(mapping) {
        if (!mapping) {
            return '';
        }
        if (this.ctrlKey && this.shiftKey && this.altKey) {
            return mapping.withShiftAltGr;
        }
        if (this.ctrlKey && this.altKey) {
            return mapping.withAltGr;
        }
        if (this.shiftKey) {
            return mapping.withShift;
        }
        return mapping.value;
    }
    getProducedChar(mapping) {
        const charCode = MacLinuxKeyboardMapper.getCharCode(this.getProducedCharCode(mapping));
        if (charCode === 0) {
            return ' --- ';
        }
        if (charCode >= charCode_js_1.CharCode.U_Combining_Grave_Accent && charCode <= charCode_js_1.CharCode.U_Combining_Latin_Small_Letter_X) {
            // combining
            return 'U+' + charCode.toString(16);
        }
        return '  ' + String.fromCharCode(charCode) + '  ';
    }
}
class KeyCodeCombo {
    constructor(ctrlKey, shiftKey, altKey, keyCode) {
        this.ctrlKey = ctrlKey;
        this.shiftKey = shiftKey;
        this.altKey = altKey;
        this.keyCode = keyCode;
    }
    toString() {
        return `${this.ctrlKey ? 'Ctrl+' : ''}${this.shiftKey ? 'Shift+' : ''}${this.altKey ? 'Alt+' : ''}${keyCodes_js_1.KeyCodeUtils.toString(this.keyCode)}`;
    }
}
class ScanCodeKeyCodeMapper {
    constructor() {
        /**
         * ScanCode combination => KeyCode combination.
         * Only covers relevant modifiers ctrl, shift, alt (since meta does not influence the mappings).
         */
        this._scanCodeToKeyCode = [];
        /**
         * inverse of `_scanCodeToKeyCode`.
         * KeyCode combination => ScanCode combination.
         * Only covers relevant modifiers ctrl, shift, alt (since meta does not influence the mappings).
         */
        this._keyCodeToScanCode = [];
        this._scanCodeToKeyCode = [];
        this._keyCodeToScanCode = [];
    }
    registrationComplete() {
        // IntlHash and IntlBackslash are rare keys, so ensure they don't end up being the preferred...
        this._moveToEnd(keyCodes_js_1.ScanCode.IntlHash);
        this._moveToEnd(keyCodes_js_1.ScanCode.IntlBackslash);
    }
    _moveToEnd(scanCode) {
        for (let mod = 0; mod < 8; mod++) {
            const encodedKeyCodeCombos = this._scanCodeToKeyCode[(scanCode << 3) + mod];
            if (!encodedKeyCodeCombos) {
                continue;
            }
            for (let i = 0, len = encodedKeyCodeCombos.length; i < len; i++) {
                const encodedScanCodeCombos = this._keyCodeToScanCode[encodedKeyCodeCombos[i]];
                if (encodedScanCodeCombos.length === 1) {
                    continue;
                }
                for (let j = 0, len = encodedScanCodeCombos.length; j < len; j++) {
                    const entry = encodedScanCodeCombos[j];
                    const entryScanCode = (entry >>> 3);
                    if (entryScanCode === scanCode) {
                        // Move this entry to the end
                        for (let k = j + 1; k < len; k++) {
                            encodedScanCodeCombos[k - 1] = encodedScanCodeCombos[k];
                        }
                        encodedScanCodeCombos[len - 1] = entry;
                    }
                }
            }
        }
    }
    registerIfUnknown(scanCodeCombo, keyCodeCombo) {
        if (keyCodeCombo.keyCode === keyCodes_js_1.KeyCode.Unknown) {
            return;
        }
        const scanCodeComboEncoded = this._encodeScanCodeCombo(scanCodeCombo);
        const keyCodeComboEncoded = this._encodeKeyCodeCombo(keyCodeCombo);
        const keyCodeIsDigit = (keyCodeCombo.keyCode >= keyCodes_js_1.KeyCode.Digit0 && keyCodeCombo.keyCode <= keyCodes_js_1.KeyCode.Digit9);
        const keyCodeIsLetter = (keyCodeCombo.keyCode >= keyCodes_js_1.KeyCode.KeyA && keyCodeCombo.keyCode <= keyCodes_js_1.KeyCode.KeyZ);
        const existingKeyCodeCombos = this._scanCodeToKeyCode[scanCodeComboEncoded];
        // Allow a scan code to map to multiple key codes if it is a digit or a letter key code
        if (keyCodeIsDigit || keyCodeIsLetter) {
            // Only check that we don't insert the same entry twice
            if (existingKeyCodeCombos) {
                for (let i = 0, len = existingKeyCodeCombos.length; i < len; i++) {
                    if (existingKeyCodeCombos[i] === keyCodeComboEncoded) {
                        // avoid duplicates
                        return;
                    }
                }
            }
        }
        else {
            // Don't allow multiples
            if (existingKeyCodeCombos && existingKeyCodeCombos.length !== 0) {
                return;
            }
        }
        this._scanCodeToKeyCode[scanCodeComboEncoded] = this._scanCodeToKeyCode[scanCodeComboEncoded] || [];
        this._scanCodeToKeyCode[scanCodeComboEncoded].unshift(keyCodeComboEncoded);
        this._keyCodeToScanCode[keyCodeComboEncoded] = this._keyCodeToScanCode[keyCodeComboEncoded] || [];
        this._keyCodeToScanCode[keyCodeComboEncoded].unshift(scanCodeComboEncoded);
    }
    lookupKeyCodeCombo(keyCodeCombo) {
        const keyCodeComboEncoded = this._encodeKeyCodeCombo(keyCodeCombo);
        const scanCodeCombosEncoded = this._keyCodeToScanCode[keyCodeComboEncoded];
        if (!scanCodeCombosEncoded || scanCodeCombosEncoded.length === 0) {
            return [];
        }
        const result = [];
        for (let i = 0, len = scanCodeCombosEncoded.length; i < len; i++) {
            const scanCodeComboEncoded = scanCodeCombosEncoded[i];
            const ctrlKey = (scanCodeComboEncoded & 0b001) ? true : false;
            const shiftKey = (scanCodeComboEncoded & 0b010) ? true : false;
            const altKey = (scanCodeComboEncoded & 0b100) ? true : false;
            const scanCode = (scanCodeComboEncoded >>> 3);
            result[i] = new ScanCodeCombo(ctrlKey, shiftKey, altKey, scanCode);
        }
        return result;
    }
    lookupScanCodeCombo(scanCodeCombo) {
        const scanCodeComboEncoded = this._encodeScanCodeCombo(scanCodeCombo);
        const keyCodeCombosEncoded = this._scanCodeToKeyCode[scanCodeComboEncoded];
        if (!keyCodeCombosEncoded || keyCodeCombosEncoded.length === 0) {
            return [];
        }
        const result = [];
        for (let i = 0, len = keyCodeCombosEncoded.length; i < len; i++) {
            const keyCodeComboEncoded = keyCodeCombosEncoded[i];
            const ctrlKey = (keyCodeComboEncoded & 0b001) ? true : false;
            const shiftKey = (keyCodeComboEncoded & 0b010) ? true : false;
            const altKey = (keyCodeComboEncoded & 0b100) ? true : false;
            const keyCode = (keyCodeComboEncoded >>> 3);
            result[i] = new KeyCodeCombo(ctrlKey, shiftKey, altKey, keyCode);
        }
        return result;
    }
    guessStableKeyCode(scanCode) {
        if (scanCode >= keyCodes_js_1.ScanCode.Digit1 && scanCode <= keyCodes_js_1.ScanCode.Digit0) {
            // digits are ok
            switch (scanCode) {
                case keyCodes_js_1.ScanCode.Digit1: return keyCodes_js_1.KeyCode.Digit1;
                case keyCodes_js_1.ScanCode.Digit2: return keyCodes_js_1.KeyCode.Digit2;
                case keyCodes_js_1.ScanCode.Digit3: return keyCodes_js_1.KeyCode.Digit3;
                case keyCodes_js_1.ScanCode.Digit4: return keyCodes_js_1.KeyCode.Digit4;
                case keyCodes_js_1.ScanCode.Digit5: return keyCodes_js_1.KeyCode.Digit5;
                case keyCodes_js_1.ScanCode.Digit6: return keyCodes_js_1.KeyCode.Digit6;
                case keyCodes_js_1.ScanCode.Digit7: return keyCodes_js_1.KeyCode.Digit7;
                case keyCodes_js_1.ScanCode.Digit8: return keyCodes_js_1.KeyCode.Digit8;
                case keyCodes_js_1.ScanCode.Digit9: return keyCodes_js_1.KeyCode.Digit9;
                case keyCodes_js_1.ScanCode.Digit0: return keyCodes_js_1.KeyCode.Digit0;
            }
        }
        // Lookup the scanCode with and without shift and see if the keyCode is stable
        const keyCodeCombos1 = this.lookupScanCodeCombo(new ScanCodeCombo(false, false, false, scanCode));
        const keyCodeCombos2 = this.lookupScanCodeCombo(new ScanCodeCombo(false, true, false, scanCode));
        if (keyCodeCombos1.length === 1 && keyCodeCombos2.length === 1) {
            const shiftKey1 = keyCodeCombos1[0].shiftKey;
            const keyCode1 = keyCodeCombos1[0].keyCode;
            const shiftKey2 = keyCodeCombos2[0].shiftKey;
            const keyCode2 = keyCodeCombos2[0].keyCode;
            if (keyCode1 === keyCode2 && shiftKey1 !== shiftKey2) {
                // This looks like a stable mapping
                return keyCode1;
            }
        }
        return keyCodes_js_1.KeyCode.DependsOnKbLayout;
    }
    _encodeScanCodeCombo(scanCodeCombo) {
        return this._encode(scanCodeCombo.ctrlKey, scanCodeCombo.shiftKey, scanCodeCombo.altKey, scanCodeCombo.scanCode);
    }
    _encodeKeyCodeCombo(keyCodeCombo) {
        return this._encode(keyCodeCombo.ctrlKey, keyCodeCombo.shiftKey, keyCodeCombo.altKey, keyCodeCombo.keyCode);
    }
    _encode(ctrlKey, shiftKey, altKey, principal) {
        return (((ctrlKey ? 1 : 0) << 0)
            | ((shiftKey ? 1 : 0) << 1)
            | ((altKey ? 1 : 0) << 2)
            | principal << 3) >>> 0;
    }
}
class MacLinuxKeyboardMapper {
    constructor(_isUSStandard, rawMappings, _mapAltGrToCtrlAlt, _OS) {
        this._isUSStandard = _isUSStandard;
        this._mapAltGrToCtrlAlt = _mapAltGrToCtrlAlt;
        this._OS = _OS;
        /**
         * UI label for a ScanCode.
         */
        this._scanCodeToLabel = [];
        /**
         * Dispatching string for a ScanCode.
         */
        this._scanCodeToDispatch = [];
        this._codeInfo = [];
        this._scanCodeKeyCodeMapper = new ScanCodeKeyCodeMapper();
        this._scanCodeToLabel = [];
        this._scanCodeToDispatch = [];
        const _registerIfUnknown = (hwCtrlKey, hwShiftKey, hwAltKey, scanCode, kbCtrlKey, kbShiftKey, kbAltKey, keyCode) => {
            this._scanCodeKeyCodeMapper.registerIfUnknown(new ScanCodeCombo(hwCtrlKey ? true : false, hwShiftKey ? true : false, hwAltKey ? true : false, scanCode), new KeyCodeCombo(kbCtrlKey ? true : false, kbShiftKey ? true : false, kbAltKey ? true : false, keyCode));
        };
        const _registerAllCombos = (_ctrlKey, _shiftKey, _altKey, scanCode, keyCode) => {
            for (let ctrlKey = _ctrlKey; ctrlKey <= 1; ctrlKey++) {
                for (let shiftKey = _shiftKey; shiftKey <= 1; shiftKey++) {
                    for (let altKey = _altKey; altKey <= 1; altKey++) {
                        _registerIfUnknown(ctrlKey, shiftKey, altKey, scanCode, ctrlKey, shiftKey, altKey, keyCode);
                    }
                }
            }
        };
        // Initialize `_scanCodeToLabel`
        for (let scanCode = keyCodes_js_1.ScanCode.None; scanCode < keyCodes_js_1.ScanCode.MAX_VALUE; scanCode++) {
            this._scanCodeToLabel[scanCode] = null;
        }
        // Initialize `_scanCodeToDispatch`
        for (let scanCode = keyCodes_js_1.ScanCode.None; scanCode < keyCodes_js_1.ScanCode.MAX_VALUE; scanCode++) {
            this._scanCodeToDispatch[scanCode] = null;
        }
        // Handle immutable mappings
        for (let scanCode = keyCodes_js_1.ScanCode.None; scanCode < keyCodes_js_1.ScanCode.MAX_VALUE; scanCode++) {
            const keyCode = keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[scanCode];
            if (keyCode !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
                _registerAllCombos(0, 0, 0, scanCode, keyCode);
                this._scanCodeToLabel[scanCode] = keyCodes_js_1.KeyCodeUtils.toString(keyCode);
                if (keyCode === keyCodes_js_1.KeyCode.Unknown || (0, keyCodes_js_1.isModifierKey)(keyCode)) {
                    this._scanCodeToDispatch[scanCode] = null; // cannot dispatch on this ScanCode
                }
                else {
                    this._scanCodeToDispatch[scanCode] = `[${keyCodes_js_1.ScanCodeUtils.toString(scanCode)}]`;
                }
            }
        }
        // Try to identify keyboard layouts where characters A-Z are missing
        // and forcibly map them to their corresponding scan codes if that is the case
        const missingLatinLettersOverride = {};
        {
            const producesLatinLetter = [];
            for (const strScanCode in rawMappings) {
                if (rawMappings.hasOwnProperty(strScanCode)) {
                    const scanCode = keyCodes_js_1.ScanCodeUtils.toEnum(strScanCode);
                    if (scanCode === keyCodes_js_1.ScanCode.None) {
                        continue;
                    }
                    if (keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[scanCode] !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
                        continue;
                    }
                    const rawMapping = rawMappings[strScanCode];
                    const value = MacLinuxKeyboardMapper.getCharCode(rawMapping.value);
                    if (value >= charCode_js_1.CharCode.a && value <= charCode_js_1.CharCode.z) {
                        const upperCaseValue = charCode_js_1.CharCode.A + (value - charCode_js_1.CharCode.a);
                        producesLatinLetter[upperCaseValue] = true;
                    }
                }
            }
            const _registerLetterIfMissing = (charCode, scanCode, value, withShift) => {
                if (!producesLatinLetter[charCode]) {
                    missingLatinLettersOverride[keyCodes_js_1.ScanCodeUtils.toString(scanCode)] = {
                        value: value,
                        withShift: withShift,
                        withAltGr: '',
                        withShiftAltGr: ''
                    };
                }
            };
            // Ensure letters are mapped
            _registerLetterIfMissing(charCode_js_1.CharCode.A, keyCodes_js_1.ScanCode.KeyA, 'a', 'A');
            _registerLetterIfMissing(charCode_js_1.CharCode.B, keyCodes_js_1.ScanCode.KeyB, 'b', 'B');
            _registerLetterIfMissing(charCode_js_1.CharCode.C, keyCodes_js_1.ScanCode.KeyC, 'c', 'C');
            _registerLetterIfMissing(charCode_js_1.CharCode.D, keyCodes_js_1.ScanCode.KeyD, 'd', 'D');
            _registerLetterIfMissing(charCode_js_1.CharCode.E, keyCodes_js_1.ScanCode.KeyE, 'e', 'E');
            _registerLetterIfMissing(charCode_js_1.CharCode.F, keyCodes_js_1.ScanCode.KeyF, 'f', 'F');
            _registerLetterIfMissing(charCode_js_1.CharCode.G, keyCodes_js_1.ScanCode.KeyG, 'g', 'G');
            _registerLetterIfMissing(charCode_js_1.CharCode.H, keyCodes_js_1.ScanCode.KeyH, 'h', 'H');
            _registerLetterIfMissing(charCode_js_1.CharCode.I, keyCodes_js_1.ScanCode.KeyI, 'i', 'I');
            _registerLetterIfMissing(charCode_js_1.CharCode.J, keyCodes_js_1.ScanCode.KeyJ, 'j', 'J');
            _registerLetterIfMissing(charCode_js_1.CharCode.K, keyCodes_js_1.ScanCode.KeyK, 'k', 'K');
            _registerLetterIfMissing(charCode_js_1.CharCode.L, keyCodes_js_1.ScanCode.KeyL, 'l', 'L');
            _registerLetterIfMissing(charCode_js_1.CharCode.M, keyCodes_js_1.ScanCode.KeyM, 'm', 'M');
            _registerLetterIfMissing(charCode_js_1.CharCode.N, keyCodes_js_1.ScanCode.KeyN, 'n', 'N');
            _registerLetterIfMissing(charCode_js_1.CharCode.O, keyCodes_js_1.ScanCode.KeyO, 'o', 'O');
            _registerLetterIfMissing(charCode_js_1.CharCode.P, keyCodes_js_1.ScanCode.KeyP, 'p', 'P');
            _registerLetterIfMissing(charCode_js_1.CharCode.Q, keyCodes_js_1.ScanCode.KeyQ, 'q', 'Q');
            _registerLetterIfMissing(charCode_js_1.CharCode.R, keyCodes_js_1.ScanCode.KeyR, 'r', 'R');
            _registerLetterIfMissing(charCode_js_1.CharCode.S, keyCodes_js_1.ScanCode.KeyS, 's', 'S');
            _registerLetterIfMissing(charCode_js_1.CharCode.T, keyCodes_js_1.ScanCode.KeyT, 't', 'T');
            _registerLetterIfMissing(charCode_js_1.CharCode.U, keyCodes_js_1.ScanCode.KeyU, 'u', 'U');
            _registerLetterIfMissing(charCode_js_1.CharCode.V, keyCodes_js_1.ScanCode.KeyV, 'v', 'V');
            _registerLetterIfMissing(charCode_js_1.CharCode.W, keyCodes_js_1.ScanCode.KeyW, 'w', 'W');
            _registerLetterIfMissing(charCode_js_1.CharCode.X, keyCodes_js_1.ScanCode.KeyX, 'x', 'X');
            _registerLetterIfMissing(charCode_js_1.CharCode.Y, keyCodes_js_1.ScanCode.KeyY, 'y', 'Y');
            _registerLetterIfMissing(charCode_js_1.CharCode.Z, keyCodes_js_1.ScanCode.KeyZ, 'z', 'Z');
        }
        const mappings = [];
        let mappingsLen = 0;
        for (const strScanCode in rawMappings) {
            if (rawMappings.hasOwnProperty(strScanCode)) {
                const scanCode = keyCodes_js_1.ScanCodeUtils.toEnum(strScanCode);
                if (scanCode === keyCodes_js_1.ScanCode.None) {
                    continue;
                }
                if (keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[scanCode] !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
                    continue;
                }
                this._codeInfo[scanCode] = rawMappings[strScanCode];
                const rawMapping = missingLatinLettersOverride[strScanCode] || rawMappings[strScanCode];
                const value = MacLinuxKeyboardMapper.getCharCode(rawMapping.value);
                const withShift = MacLinuxKeyboardMapper.getCharCode(rawMapping.withShift);
                const withAltGr = MacLinuxKeyboardMapper.getCharCode(rawMapping.withAltGr);
                const withShiftAltGr = MacLinuxKeyboardMapper.getCharCode(rawMapping.withShiftAltGr);
                const mapping = {
                    scanCode: scanCode,
                    value: value,
                    withShift: withShift,
                    withAltGr: withAltGr,
                    withShiftAltGr: withShiftAltGr,
                };
                mappings[mappingsLen++] = mapping;
                this._scanCodeToDispatch[scanCode] = `[${keyCodes_js_1.ScanCodeUtils.toString(scanCode)}]`;
                if (value >= charCode_js_1.CharCode.a && value <= charCode_js_1.CharCode.z) {
                    const upperCaseValue = charCode_js_1.CharCode.A + (value - charCode_js_1.CharCode.a);
                    this._scanCodeToLabel[scanCode] = String.fromCharCode(upperCaseValue);
                }
                else if (value >= charCode_js_1.CharCode.A && value <= charCode_js_1.CharCode.Z) {
                    this._scanCodeToLabel[scanCode] = String.fromCharCode(value);
                }
                else if (value) {
                    this._scanCodeToLabel[scanCode] = String.fromCharCode(value);
                }
                else {
                    this._scanCodeToLabel[scanCode] = null;
                }
            }
        }
        // Handle all `withShiftAltGr` entries
        for (let i = mappings.length - 1; i >= 0; i--) {
            const mapping = mappings[i];
            const scanCode = mapping.scanCode;
            const withShiftAltGr = mapping.withShiftAltGr;
            if (withShiftAltGr === mapping.withAltGr || withShiftAltGr === mapping.withShift || withShiftAltGr === mapping.value) {
                // handled below
                continue;
            }
            const kb = MacLinuxKeyboardMapper._charCodeToKb(withShiftAltGr);
            if (!kb) {
                continue;
            }
            const kbShiftKey = kb.shiftKey;
            const keyCode = kb.keyCode;
            if (kbShiftKey) {
                // Ctrl+Shift+Alt+ScanCode => Shift+KeyCode
                _registerIfUnknown(1, 1, 1, scanCode, 0, 1, 0, keyCode); //       Ctrl+Alt+ScanCode =>          Shift+KeyCode
            }
            else {
                // Ctrl+Shift+Alt+ScanCode => KeyCode
                _registerIfUnknown(1, 1, 1, scanCode, 0, 0, 0, keyCode); //       Ctrl+Alt+ScanCode =>                KeyCode
            }
        }
        // Handle all `withAltGr` entries
        for (let i = mappings.length - 1; i >= 0; i--) {
            const mapping = mappings[i];
            const scanCode = mapping.scanCode;
            const withAltGr = mapping.withAltGr;
            if (withAltGr === mapping.withShift || withAltGr === mapping.value) {
                // handled below
                continue;
            }
            const kb = MacLinuxKeyboardMapper._charCodeToKb(withAltGr);
            if (!kb) {
                continue;
            }
            const kbShiftKey = kb.shiftKey;
            const keyCode = kb.keyCode;
            if (kbShiftKey) {
                // Ctrl+Alt+ScanCode => Shift+KeyCode
                _registerIfUnknown(1, 0, 1, scanCode, 0, 1, 0, keyCode); //       Ctrl+Alt+ScanCode =>          Shift+KeyCode
            }
            else {
                // Ctrl+Alt+ScanCode => KeyCode
                _registerIfUnknown(1, 0, 1, scanCode, 0, 0, 0, keyCode); //       Ctrl+Alt+ScanCode =>                KeyCode
            }
        }
        // Handle all `withShift` entries
        for (let i = mappings.length - 1; i >= 0; i--) {
            const mapping = mappings[i];
            const scanCode = mapping.scanCode;
            const withShift = mapping.withShift;
            if (withShift === mapping.value) {
                // handled below
                continue;
            }
            const kb = MacLinuxKeyboardMapper._charCodeToKb(withShift);
            if (!kb) {
                continue;
            }
            const kbShiftKey = kb.shiftKey;
            const keyCode = kb.keyCode;
            if (kbShiftKey) {
                // Shift+ScanCode => Shift+KeyCode
                _registerIfUnknown(0, 1, 0, scanCode, 0, 1, 0, keyCode); //          Shift+ScanCode =>          Shift+KeyCode
                _registerIfUnknown(0, 1, 1, scanCode, 0, 1, 1, keyCode); //      Shift+Alt+ScanCode =>      Shift+Alt+KeyCode
                _registerIfUnknown(1, 1, 0, scanCode, 1, 1, 0, keyCode); //     Ctrl+Shift+ScanCode =>     Ctrl+Shift+KeyCode
                _registerIfUnknown(1, 1, 1, scanCode, 1, 1, 1, keyCode); // Ctrl+Shift+Alt+ScanCode => Ctrl+Shift+Alt+KeyCode
            }
            else {
                // Shift+ScanCode => KeyCode
                _registerIfUnknown(0, 1, 0, scanCode, 0, 0, 0, keyCode); //          Shift+ScanCode =>                KeyCode
                _registerIfUnknown(0, 1, 0, scanCode, 0, 1, 0, keyCode); //          Shift+ScanCode =>          Shift+KeyCode
                _registerIfUnknown(0, 1, 1, scanCode, 0, 0, 1, keyCode); //      Shift+Alt+ScanCode =>            Alt+KeyCode
                _registerIfUnknown(0, 1, 1, scanCode, 0, 1, 1, keyCode); //      Shift+Alt+ScanCode =>      Shift+Alt+KeyCode
                _registerIfUnknown(1, 1, 0, scanCode, 1, 0, 0, keyCode); //     Ctrl+Shift+ScanCode =>           Ctrl+KeyCode
                _registerIfUnknown(1, 1, 0, scanCode, 1, 1, 0, keyCode); //     Ctrl+Shift+ScanCode =>     Ctrl+Shift+KeyCode
                _registerIfUnknown(1, 1, 1, scanCode, 1, 0, 1, keyCode); // Ctrl+Shift+Alt+ScanCode =>       Ctrl+Alt+KeyCode
                _registerIfUnknown(1, 1, 1, scanCode, 1, 1, 1, keyCode); // Ctrl+Shift+Alt+ScanCode => Ctrl+Shift+Alt+KeyCode
            }
        }
        // Handle all `value` entries
        for (let i = mappings.length - 1; i >= 0; i--) {
            const mapping = mappings[i];
            const scanCode = mapping.scanCode;
            const kb = MacLinuxKeyboardMapper._charCodeToKb(mapping.value);
            if (!kb) {
                continue;
            }
            const kbShiftKey = kb.shiftKey;
            const keyCode = kb.keyCode;
            if (kbShiftKey) {
                // ScanCode => Shift+KeyCode
                _registerIfUnknown(0, 0, 0, scanCode, 0, 1, 0, keyCode); //                ScanCode =>          Shift+KeyCode
                _registerIfUnknown(0, 0, 1, scanCode, 0, 1, 1, keyCode); //            Alt+ScanCode =>      Shift+Alt+KeyCode
                _registerIfUnknown(1, 0, 0, scanCode, 1, 1, 0, keyCode); //           Ctrl+ScanCode =>     Ctrl+Shift+KeyCode
                _registerIfUnknown(1, 0, 1, scanCode, 1, 1, 1, keyCode); //       Ctrl+Alt+ScanCode => Ctrl+Shift+Alt+KeyCode
            }
            else {
                // ScanCode => KeyCode
                _registerIfUnknown(0, 0, 0, scanCode, 0, 0, 0, keyCode); //                ScanCode =>                KeyCode
                _registerIfUnknown(0, 0, 1, scanCode, 0, 0, 1, keyCode); //            Alt+ScanCode =>            Alt+KeyCode
                _registerIfUnknown(0, 1, 0, scanCode, 0, 1, 0, keyCode); //          Shift+ScanCode =>          Shift+KeyCode
                _registerIfUnknown(0, 1, 1, scanCode, 0, 1, 1, keyCode); //      Shift+Alt+ScanCode =>      Shift+Alt+KeyCode
                _registerIfUnknown(1, 0, 0, scanCode, 1, 0, 0, keyCode); //           Ctrl+ScanCode =>           Ctrl+KeyCode
                _registerIfUnknown(1, 0, 1, scanCode, 1, 0, 1, keyCode); //       Ctrl+Alt+ScanCode =>       Ctrl+Alt+KeyCode
                _registerIfUnknown(1, 1, 0, scanCode, 1, 1, 0, keyCode); //     Ctrl+Shift+ScanCode =>     Ctrl+Shift+KeyCode
                _registerIfUnknown(1, 1, 1, scanCode, 1, 1, 1, keyCode); // Ctrl+Shift+Alt+ScanCode => Ctrl+Shift+Alt+KeyCode
            }
        }
        // Handle all left-over available digits
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit1, keyCodes_js_1.KeyCode.Digit1);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit2, keyCodes_js_1.KeyCode.Digit2);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit3, keyCodes_js_1.KeyCode.Digit3);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit4, keyCodes_js_1.KeyCode.Digit4);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit5, keyCodes_js_1.KeyCode.Digit5);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit6, keyCodes_js_1.KeyCode.Digit6);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit7, keyCodes_js_1.KeyCode.Digit7);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit8, keyCodes_js_1.KeyCode.Digit8);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit9, keyCodes_js_1.KeyCode.Digit9);
        _registerAllCombos(0, 0, 0, keyCodes_js_1.ScanCode.Digit0, keyCodes_js_1.KeyCode.Digit0);
        this._scanCodeKeyCodeMapper.registrationComplete();
    }
    dumpDebugInfo() {
        const result = [];
        const immutableSamples = [
            keyCodes_js_1.ScanCode.ArrowUp,
            keyCodes_js_1.ScanCode.Numpad0
        ];
        let cnt = 0;
        result.push(`isUSStandard: ${this._isUSStandard}`);
        result.push(`----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------`);
        for (let scanCode = keyCodes_js_1.ScanCode.None; scanCode < keyCodes_js_1.ScanCode.MAX_VALUE; scanCode++) {
            if (keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[scanCode] !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
                if (immutableSamples.indexOf(scanCode) === -1) {
                    continue;
                }
            }
            if (cnt % 4 === 0) {
                result.push(`|       HW Code combination      |  Key  |    KeyCode combination    | Pri |          UI label         |         User settings          |    Electron accelerator   |       Dispatching string       | WYSIWYG |`);
                result.push(`----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------`);
            }
            cnt++;
            const mapping = this._codeInfo[scanCode];
            for (let mod = 0; mod < 8; mod++) {
                const hwCtrlKey = (mod & 0b001) ? true : false;
                const hwShiftKey = (mod & 0b010) ? true : false;
                const hwAltKey = (mod & 0b100) ? true : false;
                const scanCodeCombo = new ScanCodeCombo(hwCtrlKey, hwShiftKey, hwAltKey, scanCode);
                const resolvedKb = this.resolveKeyboardEvent({
                    _standardKeyboardEventBrand: true,
                    ctrlKey: scanCodeCombo.ctrlKey,
                    shiftKey: scanCodeCombo.shiftKey,
                    altKey: scanCodeCombo.altKey,
                    metaKey: false,
                    altGraphKey: false,
                    keyCode: keyCodes_js_1.KeyCode.DependsOnKbLayout,
                    code: keyCodes_js_1.ScanCodeUtils.toString(scanCode)
                });
                const outScanCodeCombo = scanCodeCombo.toString();
                const outKey = scanCodeCombo.getProducedChar(mapping);
                const ariaLabel = resolvedKb.getAriaLabel();
                const outUILabel = (ariaLabel ? ariaLabel.replace(/Control\+/, 'Ctrl+') : null);
                const outUserSettings = resolvedKb.getUserSettingsLabel();
                const outElectronAccelerator = resolvedKb.getElectronAccelerator();
                const outDispatchStr = resolvedKb.getDispatchChords()[0];
                const isWYSIWYG = (resolvedKb ? resolvedKb.isWYSIWYG() : false);
                const outWYSIWYG = (isWYSIWYG ? '       ' : '   NO  ');
                const kbCombos = this._scanCodeKeyCodeMapper.lookupScanCodeCombo(scanCodeCombo);
                if (kbCombos.length === 0) {
                    result.push(`| ${this._leftPad(outScanCodeCombo, 30)} | ${outKey} | ${this._leftPad('', 25)} | ${this._leftPad('', 3)} | ${this._leftPad(outUILabel, 25)} | ${this._leftPad(outUserSettings, 30)} | ${this._leftPad(outElectronAccelerator, 25)} | ${this._leftPad(outDispatchStr, 30)} | ${outWYSIWYG} |`);
                }
                else {
                    for (let i = 0, len = kbCombos.length; i < len; i++) {
                        const kbCombo = kbCombos[i];
                        // find out the priority of this scan code for this key code
                        let colPriority;
                        const scanCodeCombos = this._scanCodeKeyCodeMapper.lookupKeyCodeCombo(kbCombo);
                        if (scanCodeCombos.length === 1) {
                            // no need for priority, this key code combo maps to precisely this scan code combo
                            colPriority = '';
                        }
                        else {
                            let priority = -1;
                            for (let j = 0; j < scanCodeCombos.length; j++) {
                                if (scanCodeCombos[j].equals(scanCodeCombo)) {
                                    priority = j + 1;
                                    break;
                                }
                            }
                            colPriority = String(priority);
                        }
                        const outKeybinding = kbCombo.toString();
                        if (i === 0) {
                            result.push(`| ${this._leftPad(outScanCodeCombo, 30)} | ${outKey} | ${this._leftPad(outKeybinding, 25)} | ${this._leftPad(colPriority, 3)} | ${this._leftPad(outUILabel, 25)} | ${this._leftPad(outUserSettings, 30)} | ${this._leftPad(outElectronAccelerator, 25)} | ${this._leftPad(outDispatchStr, 30)} | ${outWYSIWYG} |`);
                        }
                        else {
                            // secondary keybindings
                            result.push(`| ${this._leftPad('', 30)} |       | ${this._leftPad(outKeybinding, 25)} | ${this._leftPad(colPriority, 3)} | ${this._leftPad('', 25)} | ${this._leftPad('', 30)} | ${this._leftPad('', 25)} | ${this._leftPad('', 30)} |         |`);
                        }
                    }
                }
            }
            result.push(`----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------`);
        }
        return result.join('\n');
    }
    _leftPad(str, cnt) {
        if (str === null) {
            str = 'null';
        }
        while (str.length < cnt) {
            str = ' ' + str;
        }
        return str;
    }
    keyCodeChordToScanCodeChord(chord) {
        // Avoid double Enter bindings (both ScanCode.NumpadEnter and ScanCode.Enter point to KeyCode.Enter)
        if (chord.keyCode === keyCodes_js_1.KeyCode.Enter) {
            return [new keybindings_js_1.ScanCodeChord(chord.ctrlKey, chord.shiftKey, chord.altKey, chord.metaKey, keyCodes_js_1.ScanCode.Enter)];
        }
        const scanCodeCombos = this._scanCodeKeyCodeMapper.lookupKeyCodeCombo(new KeyCodeCombo(chord.ctrlKey, chord.shiftKey, chord.altKey, chord.keyCode));
        const result = [];
        for (let i = 0, len = scanCodeCombos.length; i < len; i++) {
            const scanCodeCombo = scanCodeCombos[i];
            result[i] = new keybindings_js_1.ScanCodeChord(scanCodeCombo.ctrlKey, scanCodeCombo.shiftKey, scanCodeCombo.altKey, chord.metaKey, scanCodeCombo.scanCode);
        }
        return result;
    }
    getUILabelForScanCodeChord(chord) {
        if (!chord) {
            return null;
        }
        if (chord.isDuplicateModifierCase()) {
            return '';
        }
        if (this._OS === platform_js_1.OperatingSystem.Macintosh) {
            switch (chord.scanCode) {
                case keyCodes_js_1.ScanCode.ArrowLeft:
                    return '←';
                case keyCodes_js_1.ScanCode.ArrowUp:
                    return '↑';
                case keyCodes_js_1.ScanCode.ArrowRight:
                    return '→';
                case keyCodes_js_1.ScanCode.ArrowDown:
                    return '↓';
            }
        }
        return this._scanCodeToLabel[chord.scanCode];
    }
    getAriaLabelForScanCodeChord(chord) {
        if (!chord) {
            return null;
        }
        if (chord.isDuplicateModifierCase()) {
            return '';
        }
        return this._scanCodeToLabel[chord.scanCode];
    }
    getDispatchStrForScanCodeChord(chord) {
        const codeDispatch = this._scanCodeToDispatch[chord.scanCode];
        if (!codeDispatch) {
            return null;
        }
        let result = '';
        if (chord.ctrlKey) {
            result += 'ctrl+';
        }
        if (chord.shiftKey) {
            result += 'shift+';
        }
        if (chord.altKey) {
            result += 'alt+';
        }
        if (chord.metaKey) {
            result += 'meta+';
        }
        result += codeDispatch;
        return result;
    }
    getUserSettingsLabelForScanCodeChord(chord) {
        if (!chord) {
            return null;
        }
        if (chord.isDuplicateModifierCase()) {
            return '';
        }
        const immutableKeyCode = keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[chord.scanCode];
        if (immutableKeyCode !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
            return keyCodes_js_1.KeyCodeUtils.toUserSettingsUS(immutableKeyCode).toLowerCase();
        }
        // Check if this scanCode always maps to the same keyCode and back
        const constantKeyCode = this._scanCodeKeyCodeMapper.guessStableKeyCode(chord.scanCode);
        if (constantKeyCode !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
            // Verify that this is a good key code that can be mapped back to the same scan code
            const reverseChords = this.keyCodeChordToScanCodeChord(new keybindings_js_1.KeyCodeChord(chord.ctrlKey, chord.shiftKey, chord.altKey, chord.metaKey, constantKeyCode));
            for (let i = 0, len = reverseChords.length; i < len; i++) {
                const reverseChord = reverseChords[i];
                if (reverseChord.scanCode === chord.scanCode) {
                    return keyCodes_js_1.KeyCodeUtils.toUserSettingsUS(constantKeyCode).toLowerCase();
                }
            }
        }
        return this._scanCodeToDispatch[chord.scanCode];
    }
    getElectronAcceleratorLabelForScanCodeChord(chord) {
        if (!chord) {
            return null;
        }
        const immutableKeyCode = keyCodes_js_1.IMMUTABLE_CODE_TO_KEY_CODE[chord.scanCode];
        if (immutableKeyCode !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
            return keyCodes_js_1.KeyCodeUtils.toElectronAccelerator(immutableKeyCode);
        }
        // Check if this scanCode always maps to the same keyCode and back
        const constantKeyCode = this._scanCodeKeyCodeMapper.guessStableKeyCode(chord.scanCode);
        if (this._OS === platform_js_1.OperatingSystem.Linux && !this._isUSStandard) {
            // [Electron Accelerators] On Linux, Electron does not handle correctly OEM keys.
            // when using a different keyboard layout than US Standard.
            // See https://github.com/microsoft/vscode/issues/23706
            // See https://github.com/microsoft/vscode/pull/134890#issuecomment-941671791
            const isOEMKey = (constantKeyCode === keyCodes_js_1.KeyCode.Semicolon
                || constantKeyCode === keyCodes_js_1.KeyCode.Equal
                || constantKeyCode === keyCodes_js_1.KeyCode.Comma
                || constantKeyCode === keyCodes_js_1.KeyCode.Minus
                || constantKeyCode === keyCodes_js_1.KeyCode.Period
                || constantKeyCode === keyCodes_js_1.KeyCode.Slash
                || constantKeyCode === keyCodes_js_1.KeyCode.Backquote
                || constantKeyCode === keyCodes_js_1.KeyCode.BracketLeft
                || constantKeyCode === keyCodes_js_1.KeyCode.Backslash
                || constantKeyCode === keyCodes_js_1.KeyCode.BracketRight);
            if (isOEMKey) {
                return null;
            }
        }
        if (constantKeyCode !== keyCodes_js_1.KeyCode.DependsOnKbLayout) {
            return keyCodes_js_1.KeyCodeUtils.toElectronAccelerator(constantKeyCode);
        }
        return null;
    }
    _toResolvedKeybinding(chordParts) {
        if (chordParts.length === 0) {
            return [];
        }
        const result = [];
        this._generateResolvedKeybindings(chordParts, 0, [], result);
        return result;
    }
    _generateResolvedKeybindings(chordParts, currentIndex, previousParts, result) {
        const chordPart = chordParts[currentIndex];
        const isFinalIndex = currentIndex === chordParts.length - 1;
        for (let i = 0, len = chordPart.length; i < len; i++) {
            const chords = [...previousParts, chordPart[i]];
            if (isFinalIndex) {
                result.push(new NativeResolvedKeybinding(this, this._OS, chords));
            }
            else {
                this._generateResolvedKeybindings(chordParts, currentIndex + 1, chords, result);
            }
        }
    }
    resolveKeyboardEvent(keyboardEvent) {
        let code = keyCodes_js_1.ScanCodeUtils.toEnum(keyboardEvent.code);
        // Treat NumpadEnter as Enter
        if (code === keyCodes_js_1.ScanCode.NumpadEnter) {
            code = keyCodes_js_1.ScanCode.Enter;
        }
        const keyCode = keyboardEvent.keyCode;
        if ((keyCode === keyCodes_js_1.KeyCode.LeftArrow)
            || (keyCode === keyCodes_js_1.KeyCode.UpArrow)
            || (keyCode === keyCodes_js_1.KeyCode.RightArrow)
            || (keyCode === keyCodes_js_1.KeyCode.DownArrow)
            || (keyCode === keyCodes_js_1.KeyCode.Delete)
            || (keyCode === keyCodes_js_1.KeyCode.Insert)
            || (keyCode === keyCodes_js_1.KeyCode.Home)
            || (keyCode === keyCodes_js_1.KeyCode.End)
            || (keyCode === keyCodes_js_1.KeyCode.PageDown)
            || (keyCode === keyCodes_js_1.KeyCode.PageUp)
            || (keyCode === keyCodes_js_1.KeyCode.Backspace)) {
            // "Dispatch" on keyCode for these key codes to workaround issues with remote desktoping software
            // where the scan codes appear to be incorrect (see https://github.com/microsoft/vscode/issues/24107)
            const immutableScanCode = keyCodes_js_1.IMMUTABLE_KEY_CODE_TO_CODE[keyCode];
            if (immutableScanCode !== keyCodes_js_1.ScanCode.DependsOnKbLayout) {
                code = immutableScanCode;
            }
        }
        else {
            if ((code === keyCodes_js_1.ScanCode.Numpad1)
                || (code === keyCodes_js_1.ScanCode.Numpad2)
                || (code === keyCodes_js_1.ScanCode.Numpad3)
                || (code === keyCodes_js_1.ScanCode.Numpad4)
                || (code === keyCodes_js_1.ScanCode.Numpad5)
                || (code === keyCodes_js_1.ScanCode.Numpad6)
                || (code === keyCodes_js_1.ScanCode.Numpad7)
                || (code === keyCodes_js_1.ScanCode.Numpad8)
                || (code === keyCodes_js_1.ScanCode.Numpad9)
                || (code === keyCodes_js_1.ScanCode.Numpad0)
                || (code === keyCodes_js_1.ScanCode.NumpadDecimal)) {
                // "Dispatch" on keyCode for all numpad keys in order for NumLock to work correctly
                if (keyCode >= 0) {
                    const immutableScanCode = keyCodes_js_1.IMMUTABLE_KEY_CODE_TO_CODE[keyCode];
                    if (immutableScanCode !== keyCodes_js_1.ScanCode.DependsOnKbLayout) {
                        code = immutableScanCode;
                    }
                }
            }
        }
        const ctrlKey = keyboardEvent.ctrlKey || (this._mapAltGrToCtrlAlt && keyboardEvent.altGraphKey);
        const altKey = keyboardEvent.altKey || (this._mapAltGrToCtrlAlt && keyboardEvent.altGraphKey);
        const chord = new keybindings_js_1.ScanCodeChord(ctrlKey, keyboardEvent.shiftKey, altKey, keyboardEvent.metaKey, code);
        return new NativeResolvedKeybinding(this, this._OS, [chord]);
    }
    _resolveChord(chord) {
        if (!chord) {
            return [];
        }
        if (chord instanceof keybindings_js_1.ScanCodeChord) {
            return [chord];
        }
        return this.keyCodeChordToScanCodeChord(chord);
    }
    resolveKeybinding(keybinding) {
        const chords = keybinding.chords.map(chord => this._resolveChord(chord));
        return this._toResolvedKeybinding(chords);
    }
    static _redirectCharCode(charCode) {
        switch (charCode) {
            // allow-any-unicode-next-line
            // CJK: 。 「 」 【 】 ； ，
            // map: . [ ] [ ] ; ,
            case charCode_js_1.CharCode.U_IDEOGRAPHIC_FULL_STOP: return charCode_js_1.CharCode.Period;
            case charCode_js_1.CharCode.U_LEFT_CORNER_BRACKET: return charCode_js_1.CharCode.OpenSquareBracket;
            case charCode_js_1.CharCode.U_RIGHT_CORNER_BRACKET: return charCode_js_1.CharCode.CloseSquareBracket;
            case charCode_js_1.CharCode.U_LEFT_BLACK_LENTICULAR_BRACKET: return charCode_js_1.CharCode.OpenSquareBracket;
            case charCode_js_1.CharCode.U_RIGHT_BLACK_LENTICULAR_BRACKET: return charCode_js_1.CharCode.CloseSquareBracket;
            case charCode_js_1.CharCode.U_FULLWIDTH_SEMICOLON: return charCode_js_1.CharCode.Semicolon;
            case charCode_js_1.CharCode.U_FULLWIDTH_COMMA: return charCode_js_1.CharCode.Comma;
        }
        return charCode;
    }
    static _charCodeToKb(charCode) {
        charCode = this._redirectCharCode(charCode);
        if (charCode < CHAR_CODE_TO_KEY_CODE.length) {
            return CHAR_CODE_TO_KEY_CODE[charCode];
        }
        return null;
    }
    /**
     * Attempt to map a combining character to a regular one that renders the same way.
     *
     * https://www.compart.com/en/unicode/bidiclass/NSM
     */
    static getCharCode(char) {
        if (char.length === 0) {
            return 0;
        }
        const charCode = char.charCodeAt(0);
        switch (charCode) {
            case charCode_js_1.CharCode.U_Combining_Grave_Accent: return charCode_js_1.CharCode.U_GRAVE_ACCENT;
            case charCode_js_1.CharCode.U_Combining_Acute_Accent: return charCode_js_1.CharCode.U_ACUTE_ACCENT;
            case charCode_js_1.CharCode.U_Combining_Circumflex_Accent: return charCode_js_1.CharCode.U_CIRCUMFLEX;
            case charCode_js_1.CharCode.U_Combining_Tilde: return charCode_js_1.CharCode.U_SMALL_TILDE;
            case charCode_js_1.CharCode.U_Combining_Macron: return charCode_js_1.CharCode.U_MACRON;
            case charCode_js_1.CharCode.U_Combining_Overline: return charCode_js_1.CharCode.U_OVERLINE;
            case charCode_js_1.CharCode.U_Combining_Breve: return charCode_js_1.CharCode.U_BREVE;
            case charCode_js_1.CharCode.U_Combining_Dot_Above: return charCode_js_1.CharCode.U_DOT_ABOVE;
            case charCode_js_1.CharCode.U_Combining_Diaeresis: return charCode_js_1.CharCode.U_DIAERESIS;
            case charCode_js_1.CharCode.U_Combining_Ring_Above: return charCode_js_1.CharCode.U_RING_ABOVE;
            case charCode_js_1.CharCode.U_Combining_Double_Acute_Accent: return charCode_js_1.CharCode.U_DOUBLE_ACUTE_ACCENT;
        }
        return charCode;
    }
}
exports.MacLinuxKeyboardMapper = MacLinuxKeyboardMapper;
(function () {
    function define(charCode, keyCode, shiftKey) {
        for (let i = CHAR_CODE_TO_KEY_CODE.length; i < charCode; i++) {
            CHAR_CODE_TO_KEY_CODE[i] = null;
        }
        CHAR_CODE_TO_KEY_CODE[charCode] = { keyCode: keyCode, shiftKey: shiftKey };
    }
    for (let chCode = charCode_js_1.CharCode.A; chCode <= charCode_js_1.CharCode.Z; chCode++) {
        define(chCode, keyCodes_js_1.KeyCode.KeyA + (chCode - charCode_js_1.CharCode.A), true);
    }
    for (let chCode = charCode_js_1.CharCode.a; chCode <= charCode_js_1.CharCode.z; chCode++) {
        define(chCode, keyCodes_js_1.KeyCode.KeyA + (chCode - charCode_js_1.CharCode.a), false);
    }
    define(charCode_js_1.CharCode.Semicolon, keyCodes_js_1.KeyCode.Semicolon, false);
    define(charCode_js_1.CharCode.Colon, keyCodes_js_1.KeyCode.Semicolon, true);
    define(charCode_js_1.CharCode.Equals, keyCodes_js_1.KeyCode.Equal, false);
    define(charCode_js_1.CharCode.Plus, keyCodes_js_1.KeyCode.Equal, true);
    define(charCode_js_1.CharCode.Comma, keyCodes_js_1.KeyCode.Comma, false);
    define(charCode_js_1.CharCode.LessThan, keyCodes_js_1.KeyCode.Comma, true);
    define(charCode_js_1.CharCode.Dash, keyCodes_js_1.KeyCode.Minus, false);
    define(charCode_js_1.CharCode.Underline, keyCodes_js_1.KeyCode.Minus, true);
    define(charCode_js_1.CharCode.Period, keyCodes_js_1.KeyCode.Period, false);
    define(charCode_js_1.CharCode.GreaterThan, keyCodes_js_1.KeyCode.Period, true);
    define(charCode_js_1.CharCode.Slash, keyCodes_js_1.KeyCode.Slash, false);
    define(charCode_js_1.CharCode.QuestionMark, keyCodes_js_1.KeyCode.Slash, true);
    define(charCode_js_1.CharCode.BackTick, keyCodes_js_1.KeyCode.Backquote, false);
    define(charCode_js_1.CharCode.Tilde, keyCodes_js_1.KeyCode.Backquote, true);
    define(charCode_js_1.CharCode.OpenSquareBracket, keyCodes_js_1.KeyCode.BracketLeft, false);
    define(charCode_js_1.CharCode.OpenCurlyBrace, keyCodes_js_1.KeyCode.BracketLeft, true);
    define(charCode_js_1.CharCode.Backslash, keyCodes_js_1.KeyCode.Backslash, false);
    define(charCode_js_1.CharCode.Pipe, keyCodes_js_1.KeyCode.Backslash, true);
    define(charCode_js_1.CharCode.CloseSquareBracket, keyCodes_js_1.KeyCode.BracketRight, false);
    define(charCode_js_1.CharCode.CloseCurlyBrace, keyCodes_js_1.KeyCode.BracketRight, true);
    define(charCode_js_1.CharCode.SingleQuote, keyCodes_js_1.KeyCode.Quote, false);
    define(charCode_js_1.CharCode.DoubleQuote, keyCodes_js_1.KeyCode.Quote, true);
})();
