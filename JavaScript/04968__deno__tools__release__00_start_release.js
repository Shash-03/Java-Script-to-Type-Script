#!/usr/bin/env -S deno run -A --quiet --lock=tools/deno.lock.json
"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
Object.defineProperty(exports, "__esModule", { value: true });
// deno-lint-ignore-file no-console
const deps_ts_1 = require("./deps.ts");
const currentDirPath = deps_ts_1.$.path(import.meta.dirname);
deps_ts_1.$.logStep("Getting next version...");
const currentVersion = deps_ts_1.semver.parse(getCliVersion());
const nextVersion = getNextVersion(deps_ts_1.semver.parse(getCliVersion()));
deps_ts_1.$.logStep("Creating gist with instructions...");
const releaseInstructions = buildDenoReleaseInstructionsDoc();
if (Deno.args.some((a) => a === "--dry-run")) {
    console.log(releaseInstructions);
}
else {
    const octoKit = (0, deps_ts_1.createOctoKit)();
    const result = await octoKit.request("POST /gists", {
        description: `Deno CLI v${deps_ts_1.semver.format(nextVersion)} release checklist`,
        public: false,
        files: {
            [`release_${deps_ts_1.semver.format(nextVersion)}.md`]: {
                content: releaseInstructions,
            },
        },
    });
    deps_ts_1.$.log("==============================================");
    deps_ts_1.$.log("Created gist with instructions!");
    deps_ts_1.$.log("");
    deps_ts_1.$.log(`  ${result.data.html_url}`);
    deps_ts_1.$.log("");
    deps_ts_1.$.log("Please fork the gist and follow the checklist.");
    deps_ts_1.$.log("==============================================");
}
function getNextVersion(originalVersion) {
    if (Deno.args.some((a) => a === "--patch")) {
        return deps_ts_1.semver.increment(originalVersion, "patch");
    }
    else if (Deno.args.some((a) => a === "--minor")) {
        return deps_ts_1.semver.increment(originalVersion, "minor");
    }
    else if (Deno.args.some((a) => a === "--major")) {
        return deps_ts_1.semver.increment(originalVersion, "major");
    }
    else {
        throw new Error("Missing argument");
    }
}
function buildDenoReleaseInstructionsDoc() {
    function getMinorVersion(version) {
        return version.split(".").slice(0, 2).join(".");
    }
    const templateText = currentDirPath
        .join("release_doc_template.md")
        .readTextSync()
        .replaceAll("$BRANCH_NAME", `v${nextVersion.major}.${nextVersion.minor}`)
        .replaceAll("$VERSION", deps_ts_1.semver.format(nextVersion))
        .replaceAll("$MINOR_VERSION", getMinorVersion(deps_ts_1.semver.format(nextVersion)))
        .replaceAll("$PAST_VERSION", deps_ts_1.semver.format(currentVersion));
    return `# Deno CLI ${deps_ts_1.semver.format(nextVersion)} Release Checklist\n\n${templateText}`;
}
function getCliVersion() {
    const cargoTomlText = currentDirPath
        .join("../../cli/Cargo.toml")
        .readTextSync();
    const result = cargoTomlText.match(/^version\s*=\s*"([^"]+)"$/m);
    if (result == null || result.length !== 2) {
        deps_ts_1.$.log("Cargo.toml");
        deps_ts_1.$.log("==========");
        deps_ts_1.$.log(cargoTomlText);
        deps_ts_1.$.log("==========");
        throw new Error("Could not find version in text.");
    }
    return result[1];
}
