"use strict";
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
const deprecate_js_1 = require("../../deprecatedCompat/deprecate.js");
const ts = __importStar(require("../_namespaces/ts.js"));
describe("unittests:: debugDeprecation", () => {
    let loggingHost;
    beforeEach(() => {
        loggingHost = ts.Debug.loggingHost;
    });
    afterEach(() => {
        ts.Debug.loggingHost = loggingHost;
        loggingHost = undefined;
    });
    describe("deprecateFunction", () => {
        it("silent deprecation", () => {
            const deprecation = (0, deprecate_js_1.deprecate)(ts.noop, {
                warnAfter: "3.9",
                typeScriptVersion: "3.8",
            });
            let logWritten = false;
            ts.Debug.loggingHost = {
                log() {
                    logWritten = true;
                },
            };
            deprecation();
            assert.isFalse(logWritten);
        });
        it("warning deprecation with warnAfter", () => {
            const deprecation = (0, deprecate_js_1.deprecate)(ts.noop, {
                warnAfter: "3.9",
                typeScriptVersion: "3.9",
            });
            let logWritten = false;
            ts.Debug.loggingHost = {
                log() {
                    logWritten = true;
                },
            };
            deprecation();
            assert.isTrue(logWritten);
        });
        it("warning deprecation without warnAfter", () => {
            const deprecation = (0, deprecate_js_1.deprecate)(ts.noop, {
                typeScriptVersion: "3.9",
            });
            let logWritten = false;
            ts.Debug.loggingHost = {
                log() {
                    logWritten = true;
                },
            };
            deprecation();
            assert.isTrue(logWritten);
        });
        it("warning deprecation writes once", () => {
            const deprecation = (0, deprecate_js_1.deprecate)(ts.noop, {
                typeScriptVersion: "3.9",
            });
            let logWrites = 0;
            ts.Debug.loggingHost = {
                log() {
                    logWrites++;
                },
            };
            deprecation();
            deprecation();
            assert.equal(logWrites, 1);
        });
        it("error deprecation with errorAfter", () => {
            const deprecation = (0, deprecate_js_1.deprecate)(ts.noop, {
                warnAfter: "3.8",
                errorAfter: "3.9",
                typeScriptVersion: "3.9",
            });
            let logWritten = false;
            ts.Debug.loggingHost = {
                log() {
                    logWritten = true;
                },
            };
            expect(deprecation).throws();
            assert.isFalse(logWritten);
        });
        it("error deprecation with error", () => {
            const deprecation = (0, deprecate_js_1.deprecate)(ts.noop, {
                error: true,
            });
            let logWritten = false;
            ts.Debug.loggingHost = {
                log() {
                    logWritten = true;
                },
            };
            expect(deprecation).throws();
            assert.isFalse(logWritten);
        });
    });
});
