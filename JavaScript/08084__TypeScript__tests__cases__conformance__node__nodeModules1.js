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
exports.x = void 0;
// @module: node16,node18,node20,nodenext
// @declaration: true
// @filename: subfolder/index.ts
// cjs format file
const x = 1;
exports.x = x;
// @filename: subfolder/index.cts
// cjs format file
const x = 1;
exports.x = x;
// @filename: subfolder/index.mts
// esm format file
const x = 1;
exports.x = x;
// @filename: subfolder2/index.ts
// cjs format file
const x = 1;
exports.x = x;
// @filename: subfolder2/index.cts
// cjs format file
const x = 1;
exports.x = x;
// @filename: subfolder2/index.mts
// esm format file
const x = 1;
exports.x = x;
// @filename: subfolder2/another/index.ts
// esm format file
const x = 1;
exports.x = x;
// @filename: subfolder2/another/index.mts
// esm format file
const x = 1;
exports.x = x;
// @filename: subfolder2/another/index.cts
// cjs format file
const x = 1;
exports.x = x;
// @filename: index.mts
const m1 = __importStar(require("./index.js"));
const m2 = __importStar(require("./index.mjs"));
const m3 = __importStar(require("./index.cjs"));
const m4 = __importStar(require("./subfolder/index.js"));
const m5 = __importStar(require("./subfolder/index.mjs"));
const m6 = __importStar(require("./subfolder/index.cjs"));
const m7 = __importStar(require("./subfolder2/index.js"));
const m8 = __importStar(require("./subfolder2/index.mjs"));
const m9 = __importStar(require("./subfolder2/index.cjs"));
const m10 = __importStar(require("./subfolder2/another/index.js"));
const m11 = __importStar(require("./subfolder2/another/index.mjs"));
const m12 = __importStar(require("./subfolder2/another/index.cjs"));
// The next ones should all fail - esm format files have no index resolution or extension resolution
const m13 = __importStar(require("./"));
const m14 = __importStar(require("./index"));
const m15 = __importStar(require("./subfolder"));
const m16 = __importStar(require("./subfolder/"));
const m17 = __importStar(require("./subfolder/index"));
const m18 = __importStar(require("./subfolder2"));
const m19 = __importStar(require("./subfolder2/"));
const m20 = __importStar(require("./subfolder2/index"));
const m21 = __importStar(require("./subfolder2/another"));
const m22 = __importStar(require("./subfolder2/another/"));
const m23 = __importStar(require("./subfolder2/another/index"));
void m1;
void m2;
void m3;
void m4;
void m5;
void m6;
void m7;
void m8;
void m9;
void m10;
void m11;
void m12;
void m13;
void m14;
void m15;
void m16;
void m17;
void m18;
void m19;
void m20;
void m21;
void m22;
void m23;
// These should _mostly_ work - `import = require` always desugars to require calls, which do have extension and index resolution (but can't load anything that resolves to esm!)
const m24 = require("./");
const m25 = require("./index");
const m26 = require("./subfolder");
const m27 = require("./subfolder/");
const m28 = require("./subfolder/index");
const m29 = require("./subfolder2");
const m30 = require("./subfolder2/");
const m31 = require("./subfolder2/index");
const m32 = require("./subfolder2/another");
const m33 = require("./subfolder2/another/");
const m34 = require("./subfolder2/another/index");
void m24;
void m25;
void m26;
void m27;
void m28;
void m29;
void m30;
void m31;
void m32;
void m33;
void m34;
// These shouldn't work - dynamic `import()` always uses the esm resolver, which does not have extension resolution
const _m35 = Promise.resolve().then(() => __importStar(require("./")));
const _m36 = Promise.resolve().then(() => __importStar(require("./index")));
const _m37 = Promise.resolve().then(() => __importStar(require("./subfolder")));
const _m38 = Promise.resolve().then(() => __importStar(require("./subfolder/")));
const _m39 = Promise.resolve().then(() => __importStar(require("./subfolder/index")));
const _m40 = Promise.resolve().then(() => __importStar(require("./subfolder2")));
const _m41 = Promise.resolve().then(() => __importStar(require("./subfolder2/")));
const _m42 = Promise.resolve().then(() => __importStar(require("./subfolder2/index")));
const _m43 = Promise.resolve().then(() => __importStar(require("./subfolder2/another")));
const _m44 = Promise.resolve().then(() => __importStar(require("./subfolder2/another/")));
const _m45 = Promise.resolve().then(() => __importStar(require("./subfolder2/another/index")));
// esm format file
const x = 1;
exports.x = x;
void m1;
void m2;
void m3;
void m4;
void m5;
void m6;
void m7;
void m8;
void m9;
void m10;
void m11;
void m12;
void m13;
void m14;
void m15;
void m16;
void m17;
void m18;
void m19;
void m20;
void m21;
void m22;
void m23;
void m24;
void m25;
void m26;
void m27;
void m28;
void m29;
void m30;
void m31;
void m32;
void m33;
void m34;
// These shouldn't work - dynamic `import()` always uses the esm resolver, which does not have extension resolution
const _m35 = Promise.resolve().then(() => __importStar(require("./")));
const _m36 = Promise.resolve().then(() => __importStar(require("./index")));
const _m37 = Promise.resolve().then(() => __importStar(require("./subfolder")));
const _m38 = Promise.resolve().then(() => __importStar(require("./subfolder/")));
const _m39 = Promise.resolve().then(() => __importStar(require("./subfolder/index")));
const _m40 = Promise.resolve().then(() => __importStar(require("./subfolder2")));
const _m41 = Promise.resolve().then(() => __importStar(require("./subfolder2/")));
const _m42 = Promise.resolve().then(() => __importStar(require("./subfolder2/index")));
const _m43 = Promise.resolve().then(() => __importStar(require("./subfolder2/another")));
const _m44 = Promise.resolve().then(() => __importStar(require("./subfolder2/another/")));
const _m45 = Promise.resolve().then(() => __importStar(require("./subfolder2/another/index")));
// cjs format file
const x = 1;
exports.x = x;
void m1;
void m2;
void m3;
void m4;
void m5;
void m6;
void m7;
void m8;
void m9;
void m10;
void m11;
void m12;
void m13;
void m14;
void m15;
void m16;
void m17;
void m18;
void m19;
void m20;
void m21;
void m22;
void m23;
void m24;
void m25;
void m26;
void m27;
void m28;
void m29;
void m30;
void m31;
void m32;
void m33;
void m34;
// These shouldn't work - dynamic `import()` always uses the esm resolver, which does not have extension resolution
const _m35 = Promise.resolve().then(() => __importStar(require("./")));
const _m36 = Promise.resolve().then(() => __importStar(require("./index")));
const _m37 = Promise.resolve().then(() => __importStar(require("./subfolder")));
const _m38 = Promise.resolve().then(() => __importStar(require("./subfolder/")));
const _m39 = Promise.resolve().then(() => __importStar(require("./subfolder/index")));
const _m40 = Promise.resolve().then(() => __importStar(require("./subfolder2")));
const _m41 = Promise.resolve().then(() => __importStar(require("./subfolder2/")));
const _m42 = Promise.resolve().then(() => __importStar(require("./subfolder2/index")));
const _m43 = Promise.resolve().then(() => __importStar(require("./subfolder2/another")));
const _m44 = Promise.resolve().then(() => __importStar(require("./subfolder2/another/")));
const _m45 = Promise.resolve().then(() => __importStar(require("./subfolder2/another/index")));
// esm format file
const x = 1;
exports.x = x;
// @filename: package.json
{
    "name";
    "package",
        "private";
    true,
        "type";
    "module";
}
// @filename: subfolder/package.json
{
    "type";
    "commonjs";
}
// @filename: subfolder2/package.json
{
}
// @filename: subfolder2/another/package.json
{
    "type";
    "module";
}
