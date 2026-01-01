"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Copyright Joyent and Node contributors. All rights reserved. MIT license.
Object.defineProperty(exports, "__esModule", { value: true });
exports.EOL = exports.CHAR_9 = exports.CHAR_0 = exports.CHAR_EQUAL = exports.CHAR_AMPERSAND = exports.CHAR_AT = exports.CHAR_GRAVE_ACCENT = exports.CHAR_CIRCUMFLEX_ACCENT = exports.CHAR_SEMICOLON = exports.CHAR_PERCENT = exports.CHAR_SINGLE_QUOTE = exports.CHAR_DOUBLE_QUOTE = exports.CHAR_PLUS = exports.CHAR_HYPHEN_MINUS = exports.CHAR_RIGHT_CURLY_BRACKET = exports.CHAR_LEFT_CURLY_BRACKET = exports.CHAR_RIGHT_ANGLE_BRACKET = exports.CHAR_LEFT_ANGLE_BRACKET = exports.CHAR_RIGHT_SQUARE_BRACKET = exports.CHAR_LEFT_SQUARE_BRACKET = exports.CHAR_ZERO_WIDTH_NOBREAK_SPACE = exports.CHAR_NO_BREAK_SPACE = exports.CHAR_SPACE = exports.CHAR_HASH = exports.CHAR_EXCLAMATION_MARK = exports.CHAR_FORM_FEED = exports.CHAR_TAB = exports.CHAR_CARRIAGE_RETURN = exports.CHAR_LINE_FEED = exports.CHAR_UNDERSCORE = exports.CHAR_QUESTION_MARK = exports.CHAR_COLON = exports.CHAR_VERTICAL_LINE = exports.CHAR_BACKWARD_SLASH = exports.CHAR_FORWARD_SLASH = exports.CHAR_DOT = exports.CHAR_LOWERCASE_N = exports.CHAR_LOWERCASE_E = exports.CHAR_LOWERCASE_B = exports.CHAR_UPPERCASE_C = exports.CHAR_LOWERCASE_Z = exports.CHAR_UPPERCASE_Z = exports.CHAR_LOWERCASE_A = exports.CHAR_UPPERCASE_A = void 0;
const os_ts_1 = require("ext:deno_node/_util/os.ts");
// Alphabet chars.
exports.CHAR_UPPERCASE_A = 65; /* A */
exports.CHAR_LOWERCASE_A = 97; /* a */
exports.CHAR_UPPERCASE_Z = 90; /* Z */
exports.CHAR_LOWERCASE_Z = 122; /* z */
exports.CHAR_UPPERCASE_C = 67; /* C */
exports.CHAR_LOWERCASE_B = 98; /* b */
exports.CHAR_LOWERCASE_E = 101; /* e */
exports.CHAR_LOWERCASE_N = 110; /* n */
// Non-alphabetic chars.
exports.CHAR_DOT = 46; /* . */
exports.CHAR_FORWARD_SLASH = 47; /* / */
exports.CHAR_BACKWARD_SLASH = 92; /* \ */
exports.CHAR_VERTICAL_LINE = 124; /* | */
exports.CHAR_COLON = 58; /* = */
exports.CHAR_QUESTION_MARK = 63; /* ? */
exports.CHAR_UNDERSCORE = 95; /* _ */
exports.CHAR_LINE_FEED = 10; /* \n */
exports.CHAR_CARRIAGE_RETURN = 13; /* \r */
exports.CHAR_TAB = 9; /* \t */
exports.CHAR_FORM_FEED = 12; /* \f */
exports.CHAR_EXCLAMATION_MARK = 33; /* ! */
exports.CHAR_HASH = 35; /* # */
exports.CHAR_SPACE = 32; /*   */
exports.CHAR_NO_BREAK_SPACE = 160; /* \u00A0 */
exports.CHAR_ZERO_WIDTH_NOBREAK_SPACE = 65279; /* \uFEFF */
exports.CHAR_LEFT_SQUARE_BRACKET = 91; /* [ */
exports.CHAR_RIGHT_SQUARE_BRACKET = 93; /* ] */
exports.CHAR_LEFT_ANGLE_BRACKET = 60; /* < */
exports.CHAR_RIGHT_ANGLE_BRACKET = 62; /* > */
exports.CHAR_LEFT_CURLY_BRACKET = 123; /* { */
exports.CHAR_RIGHT_CURLY_BRACKET = 125; /* } */
exports.CHAR_HYPHEN_MINUS = 45; /* - */
exports.CHAR_PLUS = 43; /* + */
exports.CHAR_DOUBLE_QUOTE = 34; /* " */
exports.CHAR_SINGLE_QUOTE = 39; /* ' */
exports.CHAR_PERCENT = 37; /* % */
exports.CHAR_SEMICOLON = 59; /* ; */
exports.CHAR_CIRCUMFLEX_ACCENT = 94; /* ^ */
exports.CHAR_GRAVE_ACCENT = 96; /* ` */
exports.CHAR_AT = 64; /* @ */
exports.CHAR_AMPERSAND = 38; /* & */
exports.CHAR_EQUAL = 61; /* = */
// Digits
exports.CHAR_0 = 48; /* 0 */
exports.CHAR_9 = 57; /* 9 */
exports.EOL = os_ts_1.isWindows ? "\r\n" : "\n";
exports.default = {
    CHAR_UPPERCASE_A: exports.CHAR_UPPERCASE_A,
    CHAR_LOWERCASE_A: exports.CHAR_LOWERCASE_A,
    CHAR_UPPERCASE_Z: exports.CHAR_UPPERCASE_Z,
    CHAR_LOWERCASE_Z: exports.CHAR_LOWERCASE_Z,
    CHAR_UPPERCASE_C: exports.CHAR_UPPERCASE_C,
    CHAR_LOWERCASE_B: exports.CHAR_LOWERCASE_B,
    CHAR_LOWERCASE_E: exports.CHAR_LOWERCASE_E,
    CHAR_LOWERCASE_N: exports.CHAR_LOWERCASE_N,
    CHAR_DOT: exports.CHAR_DOT,
    CHAR_FORWARD_SLASH: exports.CHAR_FORWARD_SLASH,
    CHAR_BACKWARD_SLASH: exports.CHAR_BACKWARD_SLASH,
    CHAR_VERTICAL_LINE: exports.CHAR_VERTICAL_LINE,
    CHAR_COLON: exports.CHAR_COLON,
    CHAR_QUESTION_MARK: exports.CHAR_QUESTION_MARK,
    CHAR_UNDERSCORE: exports.CHAR_UNDERSCORE,
    CHAR_LINE_FEED: exports.CHAR_LINE_FEED,
    CHAR_CARRIAGE_RETURN: exports.CHAR_CARRIAGE_RETURN,
    CHAR_TAB: exports.CHAR_TAB,
    CHAR_FORM_FEED: exports.CHAR_FORM_FEED,
    CHAR_EXCLAMATION_MARK: exports.CHAR_EXCLAMATION_MARK,
    CHAR_HASH: exports.CHAR_HASH,
    CHAR_SPACE: exports.CHAR_SPACE,
    CHAR_NO_BREAK_SPACE: exports.CHAR_NO_BREAK_SPACE,
    CHAR_ZERO_WIDTH_NOBREAK_SPACE: exports.CHAR_ZERO_WIDTH_NOBREAK_SPACE,
    CHAR_LEFT_SQUARE_BRACKET: exports.CHAR_LEFT_SQUARE_BRACKET,
    CHAR_RIGHT_SQUARE_BRACKET: exports.CHAR_RIGHT_SQUARE_BRACKET,
    CHAR_LEFT_ANGLE_BRACKET: exports.CHAR_LEFT_ANGLE_BRACKET,
    CHAR_RIGHT_ANGLE_BRACKET: exports.CHAR_RIGHT_ANGLE_BRACKET,
    CHAR_LEFT_CURLY_BRACKET: exports.CHAR_LEFT_CURLY_BRACKET,
    CHAR_RIGHT_CURLY_BRACKET: exports.CHAR_RIGHT_CURLY_BRACKET,
    CHAR_HYPHEN_MINUS: exports.CHAR_HYPHEN_MINUS,
    CHAR_PLUS: exports.CHAR_PLUS,
    CHAR_DOUBLE_QUOTE: exports.CHAR_DOUBLE_QUOTE,
    CHAR_SINGLE_QUOTE: exports.CHAR_SINGLE_QUOTE,
    CHAR_PERCENT: exports.CHAR_PERCENT,
    CHAR_SEMICOLON: exports.CHAR_SEMICOLON,
    CHAR_CIRCUMFLEX_ACCENT: exports.CHAR_CIRCUMFLEX_ACCENT,
    CHAR_GRAVE_ACCENT: exports.CHAR_GRAVE_ACCENT,
    CHAR_AT: exports.CHAR_AT,
    CHAR_AMPERSAND: exports.CHAR_AMPERSAND,
    CHAR_EQUAL: exports.CHAR_EQUAL,
    CHAR_0: exports.CHAR_0,
    CHAR_9: exports.CHAR_9,
    EOL: exports.EOL,
};
