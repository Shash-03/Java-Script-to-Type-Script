"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProfileSchemaEnums = createProfileSchemaEnums;
exports.terminalProfileArgsMatch = terminalProfileArgsMatch;
exports.terminalIconsEqual = terminalIconsEqual;
const codicons_js_1 = require("../../../base/common/codicons.js");
const uri_js_1 = require("../../../base/common/uri.js");
const nls_js_1 = require("../../../nls.js");
const themables_js_1 = require("../../../base/common/themables.js");
const types_js_1 = require("../../../base/common/types.js");
function createProfileSchemaEnums(detectedProfiles, extensionProfiles) {
    const result = [{
            name: null,
            description: (0, nls_js_1.localize)('terminalAutomaticProfile', 'Automatically detect the default')
        }];
    result.push(...detectedProfiles.map(e => {
        return {
            name: e.profileName,
            description: createProfileDescription(e)
        };
    }));
    if (extensionProfiles) {
        result.push(...extensionProfiles.map(extensionProfile => {
            return {
                name: extensionProfile.title,
                description: createExtensionProfileDescription(extensionProfile)
            };
        }));
    }
    return {
        values: result.map(e => e.name),
        markdownDescriptions: result.map(e => e.description)
    };
}
function createProfileDescription(profile) {
    let description = `$(${themables_js_1.ThemeIcon.isThemeIcon(profile.icon) ? profile.icon.id : profile.icon ? profile.icon : codicons_js_1.Codicon.terminal.id}) ${profile.profileName}\n- path: ${profile.path}`;
    if (profile.args) {
        if ((0, types_js_1.isString)(profile.args)) {
            description += `\n- args: "${profile.args}"`;
        }
        else {
            description += `\n- args: [${profile.args.length === 0 ? '' : `'${profile.args.join(`','`)}'`}]`;
        }
    }
    if (profile.overrideName !== undefined) {
        description += `\n- overrideName: ${profile.overrideName}`;
    }
    if (profile.color) {
        description += `\n- color: ${profile.color}`;
    }
    if (profile.env) {
        description += `\n- env: ${JSON.stringify(profile.env)}`;
    }
    return description;
}
function createExtensionProfileDescription(profile) {
    const description = `$(${themables_js_1.ThemeIcon.isThemeIcon(profile.icon) ? profile.icon.id : profile.icon ? profile.icon : codicons_js_1.Codicon.terminal.id}) ${profile.title}\n- extensionIdentifier: ${profile.extensionIdentifier}`;
    return description;
}
function terminalProfileArgsMatch(args1, args2) {
    if (!args1 && !args2) {
        return true;
    }
    else if ((0, types_js_1.isString)(args1) && (0, types_js_1.isString)(args2)) {
        return args1 === args2;
    }
    else if (Array.isArray(args1) && Array.isArray(args2)) {
        if (args1.length !== args2.length) {
            return false;
        }
        for (let i = 0; i < args1.length; i++) {
            if (args1[i] !== args2[i]) {
                return false;
            }
        }
        return true;
    }
    return false;
}
function terminalIconsEqual(a, b) {
    if (!a && !b) {
        return true;
    }
    else if (!a || !b) {
        return false;
    }
    if (themables_js_1.ThemeIcon.isThemeIcon(a) && themables_js_1.ThemeIcon.isThemeIcon(b)) {
        return a.id === b.id && a.color === b.color;
    }
    if ((0, types_js_1.isObject)(a) && !uri_js_1.URI.isUri(a) && !themables_js_1.ThemeIcon.isThemeIcon(a) &&
        (0, types_js_1.isObject)(b) && !uri_js_1.URI.isUri(b) && !themables_js_1.ThemeIcon.isThemeIcon(b)) {
        const castedA = a;
        const castedB = b;
        if ((uri_js_1.URI.isUri(castedA.light) || (0, uri_js_1.isUriComponents)(castedA.light)) && (uri_js_1.URI.isUri(castedA.dark) || (0, uri_js_1.isUriComponents)(castedA.dark))
            && (uri_js_1.URI.isUri(castedB.light) || (0, uri_js_1.isUriComponents)(castedB.light)) && (uri_js_1.URI.isUri(castedB.dark) || (0, uri_js_1.isUriComponents)(castedB.dark))) {
            return castedA.light.path === castedB.light.path && castedA.dark.path === castedB.dark.path;
        }
    }
    if ((uri_js_1.URI.isUri(a) && uri_js_1.URI.isUri(b)) || ((0, uri_js_1.isUriComponents)(a) || (0, uri_js_1.isUriComponents)(b))) {
        const castedA = a;
        const castedB = b;
        return castedA.path === castedB.path && castedA.scheme === castedB.scheme;
    }
    return false;
}
