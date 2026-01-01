"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const nls_js_1 = require("../../../../nls.js");
const views_js_1 = require("../../../common/views.js");
const outlinePane_js_1 = require("./outlinePane.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const configurationRegistry_js_1 = require("../../../../platform/configuration/common/configurationRegistry.js");
const explorerViewlet_js_1 = require("../../files/browser/explorerViewlet.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const iconRegistry_js_1 = require("../../../../platform/theme/common/iconRegistry.js");
const outline_js_1 = require("../../../services/outline/browser/outline.js");
const outline_js_2 = require("./outline.js");
// --- actions
require("./outlineActions.js");
// --- view
const outlineViewIcon = (0, iconRegistry_js_1.registerIcon)('outline-view-icon', codicons_js_1.Codicon.symbolClass, (0, nls_js_1.localize)('outlineViewIcon', 'View icon of the outline view.'));
platform_js_1.Registry.as(views_js_1.Extensions.ViewsRegistry).registerViews([{
        id: outline_js_2.IOutlinePane.Id,
        name: (0, nls_js_1.localize2)('name', "Outline"),
        containerIcon: outlineViewIcon,
        ctorDescriptor: new descriptors_js_1.SyncDescriptor(outlinePane_js_1.OutlinePane),
        canToggleVisibility: true,
        canMoveView: true,
        hideByDefault: false,
        collapsed: true,
        order: 2,
        weight: 30,
        focusCommand: { id: 'outline.focus' }
    }], explorerViewlet_js_1.VIEW_CONTAINER);
// --- configurations
platform_js_1.Registry.as(configurationRegistry_js_1.Extensions.Configuration).registerConfiguration({
    'id': 'outline',
    'order': 117,
    'title': (0, nls_js_1.localize)('outlineConfigurationTitle', "Outline"),
    'type': 'object',
    'properties': {
        [outline_js_1.OutlineConfigKeys.icons]: {
            'description': (0, nls_js_1.localize)('outline.showIcons', "Render Outline elements with icons."),
            'type': 'boolean',
            'default': true
        },
        [outline_js_1.OutlineConfigKeys.collapseItems]: {
            'description': (0, nls_js_1.localize)('outline.initialState', "Controls whether Outline items are collapsed or expanded."),
            'type': 'string',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            'enum': [
                'alwaysCollapse',
                'alwaysExpand'
            ],
            'enumDescriptions': [
                (0, nls_js_1.localize)('outline.initialState.collapsed', "Collapse all items."),
                (0, nls_js_1.localize)('outline.initialState.expanded', "Expand all items.")
            ],
            'default': 'alwaysExpand'
        },
        [outline_js_1.OutlineConfigKeys.problemsEnabled]: {
            'markdownDescription': (0, nls_js_1.localize)('outline.showProblem', "Show errors and warnings on Outline elements. Overwritten by {0} when it is off.", '`#problems.visibility#`'),
            'type': 'boolean',
            'default': true
        },
        [outline_js_1.OutlineConfigKeys.problemsColors]: {
            'markdownDescription': (0, nls_js_1.localize)('outline.problem.colors', "Use colors for errors and warnings on Outline elements. Overwritten by {0} when it is off.", '`#problems.visibility#`'),
            'type': 'boolean',
            'default': true
        },
        [outline_js_1.OutlineConfigKeys.problemsBadges]: {
            'markdownDescription': (0, nls_js_1.localize)('outline.problems.badges', "Use badges for errors and warnings on Outline elements. Overwritten by {0} when it is off.", '`#problems.visibility#`'),
            'type': 'boolean',
            'default': true
        },
        'outline.showFiles': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            default: true,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.file', "When enabled, Outline shows `file`-symbols.")
        },
        'outline.showModules': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            default: true,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.module', "When enabled, Outline shows `module`-symbols.")
        },
        'outline.showNamespaces': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.namespace', "When enabled, Outline shows `namespace`-symbols.")
        },
        'outline.showPackages': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.package', "When enabled, Outline shows `package`-symbols.")
        },
        'outline.showClasses': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.class', "When enabled, Outline shows `class`-symbols.")
        },
        'outline.showMethods': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.method', "When enabled, Outline shows `method`-symbols.")
        },
        'outline.showProperties': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.property', "When enabled, Outline shows `property`-symbols.")
        },
        'outline.showFields': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.field', "When enabled, Outline shows `field`-symbols.")
        },
        'outline.showConstructors': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.constructor', "When enabled, Outline shows `constructor`-symbols.")
        },
        'outline.showEnums': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.enum', "When enabled, Outline shows `enum`-symbols.")
        },
        'outline.showInterfaces': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.interface', "When enabled, Outline shows `interface`-symbols.")
        },
        'outline.showFunctions': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.function', "When enabled, Outline shows `function`-symbols.")
        },
        'outline.showVariables': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.variable', "When enabled, Outline shows `variable`-symbols.")
        },
        'outline.showConstants': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.constant', "When enabled, Outline shows `constant`-symbols.")
        },
        'outline.showStrings': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.string', "When enabled, Outline shows `string`-symbols.")
        },
        'outline.showNumbers': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.number', "When enabled, Outline shows `number`-symbols.")
        },
        'outline.showBooleans': {
            type: 'boolean',
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            default: true,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.boolean', "When enabled, Outline shows `boolean`-symbols.")
        },
        'outline.showArrays': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.array', "When enabled, Outline shows `array`-symbols.")
        },
        'outline.showObjects': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.object', "When enabled, Outline shows `object`-symbols.")
        },
        'outline.showKeys': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.key', "When enabled, Outline shows `key`-symbols.")
        },
        'outline.showNull': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.null', "When enabled, Outline shows `null`-symbols.")
        },
        'outline.showEnumMembers': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.enumMember', "When enabled, Outline shows `enumMember`-symbols.")
        },
        'outline.showStructs': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.struct', "When enabled, Outline shows `struct`-symbols.")
        },
        'outline.showEvents': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.event', "When enabled, Outline shows `event`-symbols.")
        },
        'outline.showOperators': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.operator', "When enabled, Outline shows `operator`-symbols.")
        },
        'outline.showTypeParameters': {
            type: 'boolean',
            default: true,
            scope: configurationRegistry_js_1.ConfigurationScope.LANGUAGE_OVERRIDABLE,
            markdownDescription: (0, nls_js_1.localize)('filteredTypes.typeParameter', "When enabled, Outline shows `typeParameter`-symbols.")
        }
    }
});
