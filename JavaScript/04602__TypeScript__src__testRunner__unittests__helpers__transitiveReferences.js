"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFsContentsForTransitiveReferencesRefsAdts = getFsContentsForTransitiveReferencesRefsAdts;
exports.getFsContentsForTransitiveReferencesBConfig = getFsContentsForTransitiveReferencesBConfig;
exports.getFsContentsForTransitiveReferencesAConfig = getFsContentsForTransitiveReferencesAConfig;
exports.getSysForTransitiveReferences = getSysForTransitiveReferences;
const Utils_js_1 = require("../../_namespaces/Utils.js");
const helpers_js_1 = require("../helpers.js");
const contents_js_1 = require("./contents.js");
const virtualFileSystemWithWatch_js_1 = require("./virtualFileSystemWithWatch.js");
function getFsContentsForTransitiveReferencesRefsAdts() {
    return (0, Utils_js_1.dedent) `
        export class X {}
        export class A {}
    `;
}
function getFsContentsForTransitiveReferencesBConfig(withNodeNext) {
    return (0, helpers_js_1.jsonToReadableText)({
        compilerOptions: {
            ...(0, contents_js_1.getProjectConfigWithNodeNext)(withNodeNext),
            composite: true,
            baseUrl: "./",
            paths: {
                "@ref/*": ["./*"],
            },
        },
        files: ["b.ts"],
        references: [{ path: "tsconfig.a.json" }],
    });
}
function getFsContentsForTransitiveReferencesAConfig(withNodeNext) {
    return (0, helpers_js_1.jsonToReadableText)({
        compilerOptions: {
            ...(0, contents_js_1.getProjectConfigWithNodeNext)(withNodeNext),
            composite: true,
        },
        files: ["a.ts"],
    });
}
function getSysForTransitiveReferences(withNodeNext) {
    return virtualFileSystemWithWatch_js_1.TestServerHost.createWatchedSystem({
        "/user/username/projects/transitiveReferences/refs/a.d.ts": getFsContentsForTransitiveReferencesRefsAdts(),
        "/user/username/projects/transitiveReferences/a.ts": (0, Utils_js_1.dedent) `
            export class A {}
        `,
        "/user/username/projects/transitiveReferences/b.ts": (0, Utils_js_1.dedent) `
            import {A} from '@ref/a';
            export const b = new A();
        `,
        "/user/username/projects/transitiveReferences/c.ts": (0, Utils_js_1.dedent) `
            import {b} from './b';
            import {X} from "@ref/a";
            b;
            X;
        `,
        "/user/username/projects/transitiveReferences/tsconfig.a.json": getFsContentsForTransitiveReferencesAConfig(!!withNodeNext),
        "/user/username/projects/transitiveReferences/tsconfig.b.json": getFsContentsForTransitiveReferencesBConfig(!!withNodeNext),
        "/user/username/projects/transitiveReferences/tsconfig.c.json": (0, helpers_js_1.jsonToReadableText)({
            files: ["c.ts"],
            compilerOptions: {
                ...(0, contents_js_1.getProjectConfigWithNodeNext)(withNodeNext),
                baseUrl: "./",
                paths: {
                    "@ref/*": ["./refs/*"],
                },
            },
            references: [{ path: "tsconfig.b.json" }],
        }),
    }, { currentDirectory: "/user/username/projects/transitiveReferences" });
}
