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
exports.tokenizeToStringSync = tokenizeToStringSync;
exports.tokenizeToString = tokenizeToString;
exports.tokenizeLineToHTML = tokenizeLineToHTML;
exports._tokenizeToString = _tokenizeToString;
const charCode_js_1 = require("../../../base/common/charCode.js");
const strings = __importStar(require("../../../base/common/strings.js"));
const lineTokens_js_1 = require("../tokens/lineTokens.js");
const languages_js_1 = require("../languages.js");
const encodedTokenAttributes_js_1 = require("../encodedTokenAttributes.js");
const nullTokenize_js_1 = require("./nullTokenize.js");
const fallback = {
    getInitialState: () => nullTokenize_js_1.NullState,
    tokenizeEncoded: (buffer, hasEOL, state) => (0, nullTokenize_js_1.nullTokenizeEncoded)(encodedTokenAttributes_js_1.LanguageId.Null, state)
};
function tokenizeToStringSync(languageService, text, languageId) {
    return _tokenizeToString(text, languageService.languageIdCodec, languages_js_1.TokenizationRegistry.get(languageId) || fallback);
}
async function tokenizeToString(languageService, text, languageId) {
    if (!languageId) {
        return _tokenizeToString(text, languageService.languageIdCodec, fallback);
    }
    const tokenizationSupport = await languages_js_1.TokenizationRegistry.getOrCreate(languageId);
    return _tokenizeToString(text, languageService.languageIdCodec, tokenizationSupport || fallback);
}
function tokenizeLineToHTML(text, viewLineTokens, colorMap, startOffset, endOffset, tabSize, useNbsp) {
    let result = `<div>`;
    let charIndex = 0;
    let width = 0;
    let prevIsSpace = true;
    for (let tokenIndex = 0, tokenCount = viewLineTokens.getCount(); tokenIndex < tokenCount; tokenIndex++) {
        const tokenEndIndex = viewLineTokens.getEndOffset(tokenIndex);
        let partContent = '';
        for (; charIndex < tokenEndIndex && charIndex < endOffset; charIndex++) {
            const charCode = text.charCodeAt(charIndex);
            const isTab = charCode === charCode_js_1.CharCode.Tab;
            width += strings.isFullWidthCharacter(charCode) ? 2 : (isTab ? 0 : 1);
            if (charIndex < startOffset) {
                if (isTab) {
                    const remainder = width % tabSize;
                    width += remainder === 0 ? tabSize : tabSize - remainder;
                }
                continue;
            }
            switch (charCode) {
                case charCode_js_1.CharCode.Tab: {
                    const remainder = width % tabSize;
                    const insertSpacesCount = remainder === 0 ? tabSize : tabSize - remainder;
                    width += insertSpacesCount;
                    let spacesRemaining = insertSpacesCount;
                    while (spacesRemaining > 0) {
                        if (useNbsp && prevIsSpace) {
                            partContent += '&#160;';
                            prevIsSpace = false;
                        }
                        else {
                            partContent += ' ';
                            prevIsSpace = true;
                        }
                        spacesRemaining--;
                    }
                    break;
                }
                case charCode_js_1.CharCode.LessThan:
                    partContent += '&lt;';
                    prevIsSpace = false;
                    break;
                case charCode_js_1.CharCode.GreaterThan:
                    partContent += '&gt;';
                    prevIsSpace = false;
                    break;
                case charCode_js_1.CharCode.Ampersand:
                    partContent += '&amp;';
                    prevIsSpace = false;
                    break;
                case charCode_js_1.CharCode.Null:
                    partContent += '&#00;';
                    prevIsSpace = false;
                    break;
                case charCode_js_1.CharCode.UTF8_BOM:
                case charCode_js_1.CharCode.LINE_SEPARATOR:
                case charCode_js_1.CharCode.PARAGRAPH_SEPARATOR:
                case charCode_js_1.CharCode.NEXT_LINE:
                    partContent += '\ufffd';
                    prevIsSpace = false;
                    break;
                case charCode_js_1.CharCode.CarriageReturn:
                    // zero width space, because carriage return would introduce a line break
                    partContent += '&#8203';
                    prevIsSpace = false;
                    break;
                case charCode_js_1.CharCode.Space:
                    if (useNbsp && prevIsSpace) {
                        partContent += '&#160;';
                        prevIsSpace = false;
                    }
                    else {
                        partContent += ' ';
                        prevIsSpace = true;
                    }
                    break;
                default:
                    partContent += String.fromCharCode(charCode);
                    prevIsSpace = false;
            }
        }
        if (tokenEndIndex <= startOffset) {
            continue;
        }
        result += `<span style="${viewLineTokens.getInlineStyle(tokenIndex, colorMap)}">${partContent}</span>`;
        if (tokenEndIndex > endOffset || charIndex >= endOffset || startOffset >= endOffset) {
            break;
        }
    }
    result += `</div>`;
    return result;
}
function _tokenizeToString(text, languageIdCodec, tokenizationSupport) {
    let result = `<div class="monaco-tokenized-source">`;
    const lines = strings.splitLines(text);
    let currentState = tokenizationSupport.getInitialState();
    for (let i = 0, len = lines.length; i < len; i++) {
        const line = lines[i];
        if (i > 0) {
            result += `<br/>`;
        }
        const tokenizationResult = tokenizationSupport.tokenizeEncoded(line, true, currentState);
        lineTokens_js_1.LineTokens.convertToEndOffset(tokenizationResult.tokens, line.length);
        const lineTokens = new lineTokens_js_1.LineTokens(tokenizationResult.tokens, line, languageIdCodec);
        const viewLineTokens = lineTokens.inflate();
        let startOffset = 0;
        for (let j = 0, lenJ = viewLineTokens.getCount(); j < lenJ; j++) {
            const type = viewLineTokens.getClassName(j);
            const endIndex = viewLineTokens.getEndOffset(j);
            result += `<span class="${type}">${strings.escape(line.substring(startOffset, endIndex))}</span>`;
            startOffset = endIndex;
        }
        currentState = tokenizationResult.endState;
    }
    result += `</div>`;
    return result;
}
