"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.Query = void 0;
const extensionManagement_js_1 = require("../../../../platform/extensionManagement/common/extensionManagement.js");
const extensions_js_1 = require("../../../../platform/extensions/common/extensions.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const extensionFeatures_js_1 = require("../../../services/extensionManagement/common/extensionFeatures.js");
class Query {
    constructor(value, sortBy) {
        this.value = value;
        this.sortBy = sortBy;
        this.value = value.trim();
    }
    static suggestions(query, galleryManifest) {
        const commands = ['installed', 'updates', 'enabled', 'disabled', 'builtin', 'contribute'];
        if (galleryManifest?.capabilities.extensionQuery?.filtering?.some(c => c.name === extensionManagement_js_1.FilterType.Featured)) {
            commands.push('featured');
        }
        commands.push(...['mcp', 'popular', 'recommended', 'recentlyPublished', 'workspaceUnsupported', 'deprecated', 'sort']);
        const isCategoriesEnabled = galleryManifest?.capabilities.extensionQuery?.filtering?.some(c => c.name === extensionManagement_js_1.FilterType.Category);
        if (isCategoriesEnabled) {
            commands.push('category');
        }
        commands.push(...['tag', 'ext', 'id', 'outdated', 'recentlyUpdated']);
        const sortCommands = [];
        if (galleryManifest?.capabilities.extensionQuery?.sorting?.some(c => c.name === extensionManagement_js_1.SortBy.InstallCount)) {
            sortCommands.push('installs');
        }
        if (galleryManifest?.capabilities.extensionQuery?.sorting?.some(c => c.name === extensionManagement_js_1.SortBy.WeightedRating)) {
            sortCommands.push('rating');
        }
        sortCommands.push('name', 'publishedDate', 'updateDate');
        const contributeCommands = [];
        for (const feature of platform_js_1.Registry.as(extensionFeatures_js_1.Extensions.ExtensionFeaturesRegistry).getExtensionFeatures()) {
            contributeCommands.push(feature.id);
        }
        const subcommands = {
            'sort': sortCommands,
            'category': isCategoriesEnabled ? extensions_js_1.EXTENSION_CATEGORIES.map(c => `"${c.toLowerCase()}"`) : [],
            'tag': [''],
            'ext': [''],
            'id': [''],
            'contribute': contributeCommands
        };
        const queryContains = (substr) => query.indexOf(substr) > -1;
        const hasSort = subcommands.sort.some(subcommand => queryContains(`@sort:${subcommand}`));
        const hasCategory = subcommands.category.some(subcommand => queryContains(`@category:${subcommand}`));
        return commands.flatMap(command => {
            if (hasSort && command === 'sort' || hasCategory && command === 'category') {
                return [];
            }
            if (command in subcommands) {
                return subcommands[command]
                    .map(subcommand => `@${command}:${subcommand}${subcommand === '' ? '' : ' '}`);
            }
            else {
                return queryContains(`@${command}`) ? [] : [`@${command} `];
            }
        });
    }
    static parse(value) {
        let sortBy = '';
        value = value.replace(/@sort:(\w+)(-\w*)?/g, (match, by, order) => {
            sortBy = by;
            return '';
        });
        return new Query(value, sortBy);
    }
    toString() {
        let result = this.value;
        if (this.sortBy) {
            result = `${result}${result ? ' ' : ''}@sort:${this.sortBy}`;
        }
        return result;
    }
    isValid() {
        return !/@outdated/.test(this.value);
    }
    equals(other) {
        return this.value === other.value && this.sortBy === other.sortBy;
    }
}
exports.Query = Query;
