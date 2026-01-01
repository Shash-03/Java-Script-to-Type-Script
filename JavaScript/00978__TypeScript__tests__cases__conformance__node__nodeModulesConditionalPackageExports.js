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
exports.cjsSource = exports.mjsSource = exports.ts = exports.type = exports.mjs = exports.cjs = exports.implicitCjsSource = void 0;
// @module: node16,node18,node20,nodenext
// @declaration: true
// @outDir: out
// @filename: index.ts
// @rootDir: .
// esm format file
const cjs = __importStar(require("package/cjs"));
exports.cjs = cjs;
const mjs = __importStar(require("package/mjs"));
exports.mjs = mjs;
const type = __importStar(require("package"));
exports.type = type;
cjs;
mjs;
type;
const cjsi = __importStar(require("inner/a"));
const mjsi = __importStar(require("inner/b"));
const typei = __importStar(require("inner"));
const ts = __importStar(require("inner/types"));
exports.ts = ts;
cjsi.mjsSource;
mjsi.mjsSource;
typei.mjsSource;
ts.mjsSource;
cjs;
mjs;
type;
cjsi.mjsSource;
mjsi.mjsSource;
typei.mjsSource;
ts.mjsSource;
cjs;
mjs;
type;
cjsi.cjsSource;
mjsi.cjsSource;
typei.implicitCjsSource;
ts.cjsSource;
// @filename: node_modules/inner/index.d.ts
// cjs format file
exports.implicitCjsSource = true;
// @filename: node_modules/inner/index.d.mts
// esm format file
exports.mjsSource = true;
// @filename: node_modules/inner/index.d.cts
// cjs format file
exports.cjsSource = true;
// @filename: package.json
{
    "name";
    "package",
        "private";
    true,
        "type";
    "module",
        "exports";
    {
        "./cjs";
        "./index.cjs",
            "./mjs";
        "./index.mjs",
            ".";
        "./index.js";
    }
}
// @filename: node_modules/inner/package.json
{
    "name";
    "inner",
        "private";
    true,
        "exports";
    {
        "./a";
        {
            "require";
            "./index.cjs",
                "node";
            "./index.mjs";
        }
        "./b";
        {
            "import";
            "./index.mjs",
                "node";
            "./index.cjs";
        }
        ".";
        {
            "import";
            "./index.mjs",
                "node";
            "./index.js";
        }
        "./types";
        {
            "types";
            {
                "import";
                "./index.d.mts",
                    "require";
                "./index.d.cts";
            }
            "node";
            {
                "import";
                "./index.mjs",
                    "require";
                "./index.cjs";
            }
        }
    }
}
