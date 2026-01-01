"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const karma_config_comparer_1 = require("./karma-config-comparer");
describe('Karma Config Comparer', () => {
    describe('compareKarmaConfigs', () => {
        it('should find no differences for identical configs', () => {
            const projectAnalysis = {
                settings: new Map([['propA', 'valueA']]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([['propA', 'valueA']]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(0);
            expect(diff.removed.size).toBe(0);
            expect(diff.modified.size).toBe(0);
        });
        it('should detect added properties', () => {
            const projectAnalysis = {
                settings: new Map([
                    ['propA', 'valueA'],
                    ['propB', 'valueB'],
                ]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([['propA', 'valueA']]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(1);
            expect(diff.added.get('propB')).toBe('valueB');
            expect(diff.removed.size).toBe(0);
            expect(diff.modified.size).toBe(0);
        });
        it('should detect removed properties', () => {
            const projectAnalysis = {
                settings: new Map([['propA', 'valueA']]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([
                    ['propA', 'valueA'],
                    ['propB', 'valueB'],
                ]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(0);
            expect(diff.removed.size).toBe(1);
            expect(diff.removed.get('propB')).toBe('valueB');
            expect(diff.modified.size).toBe(0);
        });
        it('should detect modified properties', () => {
            const projectAnalysis = {
                settings: new Map([['propA', 'newValue']]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([['propA', 'oldValue']]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(0);
            expect(diff.removed.size).toBe(0);
            expect(diff.modified.size).toBe(1);
            const modifiedProp = diff.modified.get('propA');
            expect(modifiedProp?.projectValue).toBe('newValue');
            expect(modifiedProp?.defaultValue).toBe('oldValue');
        });
        it('should handle a mix of added, removed, and modified properties', () => {
            const projectAnalysis = {
                settings: new Map([
                    ['propA', 'valueA'], // unchanged
                    ['propB', 'newValueB'], // modified
                    ['propC', 'valueC'], // added
                ]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([
                    ['propA', 'valueA'],
                    ['propB', 'oldValueB'],
                    ['propD', 'valueD'], // removed
                ]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(1);
            expect(diff.added.get('propC')).toBe('valueC');
            expect(diff.removed.size).toBe(1);
            expect(diff.removed.get('propD')).toBe('valueD');
            expect(diff.modified.size).toBe(1);
            const modifiedPropB = diff.modified.get('propB');
            expect(modifiedPropB?.projectValue).toBe('newValueB');
            expect(modifiedPropB?.defaultValue).toBe('oldValueB');
        });
        it('should detect a modified require call', () => {
            const projectAnalysis = {
                settings: new Map([['plugin', { module: 'project-plugin' }]]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([['plugin', { module: 'default-plugin' }]]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.modified.size).toBe(1);
            const modified = diff.modified.get('plugin');
            expect((modified?.projectValue).module).toBe('project-plugin');
            expect((modified?.defaultValue).module).toBe('default-plugin');
        });
        it('should detect a modified path.join call', () => {
            const projectAnalysis = {
                settings: new Map([
                    [
                        'coverageReporter',
                        {
                            dir: {
                                module: 'path',
                                export: 'join',
                                isCall: true,
                                arguments: ['__dirname', 'project-path'],
                            },
                        },
                    ],
                ]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([
                    [
                        'coverageReporter',
                        {
                            dir: {
                                module: 'path',
                                export: 'join',
                                isCall: true,
                                arguments: ['__dirname', 'default-path'],
                            },
                        },
                    ],
                ]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.modified.size).toBe(1);
            const modified = diff.modified.get('coverageReporter');
            expect(modified?.projectValue.dir.arguments).toEqual([
                '__dirname',
                'project-path',
            ]);
            expect(modified?.defaultValue.dir.arguments).toEqual([
                '__dirname',
                'default-path',
            ]);
        });
        it('should detect an added require call', () => {
            const projectAnalysis = {
                settings: new Map([
                    ['propA', 'valueA'],
                    ['newPlugin', { module: 'new-plugin' }],
                ]),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map([['propA', 'valueA']]),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(1);
            expect(diff.added.get('newPlugin').module).toBe('new-plugin');
        });
        it('should flag the diff as unreliable if the project config has unsupported values', () => {
            const projectAnalysis = {
                settings: new Map(),
                hasUnsupportedValues: true,
            };
            const defaultAnalysis = {
                settings: new Map(),
                hasUnsupportedValues: false,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(false);
        });
        it('should flag the diff as unreliable if the default config has unsupported values', () => {
            const projectAnalysis = {
                settings: new Map(),
                hasUnsupportedValues: false,
            };
            const defaultAnalysis = {
                settings: new Map(),
                hasUnsupportedValues: true,
            };
            const diff = (0, karma_config_comparer_1.compareKarmaConfigs)(projectAnalysis, defaultAnalysis);
            expect(diff.isReliable).toBe(false);
        });
    });
    describe('compareKarmaConfigToDefault', () => {
        let defaultConfig;
        beforeAll(async () => {
            defaultConfig = await (0, karma_config_comparer_1.generateDefaultKarmaConfig)('.', 'test-project', true);
        });
        it('should find no differences for the default config', async () => {
            const diff = await (0, karma_config_comparer_1.compareKarmaConfigToDefault)(defaultConfig, 'test-project', '', true);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(0);
            expect(diff.removed.size).toBe(0);
            expect(diff.modified.size).toBe(0);
        });
        it('should find differences for a modified config', async () => {
            const modifiedConfig = defaultConfig
                .replace(`restartOnFileChange: true`, `restartOnFileChange: false`)
                .replace(`reporters: ['progress', 'kjhtml']`, `reporters: ['dots']`);
            const diff = await (0, karma_config_comparer_1.compareKarmaConfigToDefault)(modifiedConfig, 'test-project', '', true);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(0);
            expect(diff.removed.size).toBe(0);
            expect(diff.modified.size).toBe(2);
            const restartOnFileChange = diff.modified.get('restartOnFileChange');
            expect(restartOnFileChange?.projectValue).toBe(false);
            expect(restartOnFileChange?.defaultValue).toBe(true);
            const reporters = diff.modified.get('reporters');
            expect(reporters?.projectValue).toEqual(['dots']);
            expect(reporters?.defaultValue).toEqual(['progress', 'kjhtml']);
        });
        it('should return an unreliable diff if the project config has unsupported values', async () => {
            const modifiedConfig = defaultConfig.replace(`browsers: ['Chrome']`, `browsers: myBrowsers`);
            const diff = await (0, karma_config_comparer_1.compareKarmaConfigToDefault)(modifiedConfig, 'test-project', '', true);
            expect(diff.isReliable).toBe(false);
            expect(diff.removed.has('browsers')).toBe(true);
        });
        it('should find no differences when devkit plugin is not needed', async () => {
            const projectConfig = await (0, karma_config_comparer_1.generateDefaultKarmaConfig)('.', 'test-project', false);
            const diff = await (0, karma_config_comparer_1.compareKarmaConfigToDefault)(projectConfig, 'test-project', '', false);
            expect(diff.isReliable).toBe(true);
            expect(diff.added.size).toBe(0);
            expect(diff.removed.size).toBe(0);
            expect(diff.modified.size).toBe(0);
        });
    });
});
