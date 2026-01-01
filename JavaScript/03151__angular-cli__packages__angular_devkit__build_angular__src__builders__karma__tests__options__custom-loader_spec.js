"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("../../index");
const setup_1 = require("../setup");
(0, setup_1.describeKarmaBuilder)(index_1.execute, setup_1.KARMA_BUILDER_INFO, (harness, setupTarget, isApplicationBuilder) => {
    describe('Option: Custom file loader', () => {
        beforeEach(async () => {
            if (isApplicationBuilder) {
                pending('not implemented yet for application builder');
            }
            await setupTarget(harness);
        });
        beforeEach(async () => {
            await harness.writeFiles({
                'src/number-webpack-loader.js': `
            module.exports = (source) => {
              return 'export const DOUBLED = ' + (Number(source) * 2) + ';\\n';
            };`,
                'src/app/app.number': `42`,
                'src/app/app.number.d.ts': `export const DOUBLED: number;`,
                'src/app/app.component.spec.ts': `
            import { DOUBLED } from './app.number';
            describe('Custom webpack transform', () => {
              it('generates expected export', () => {
                expect(DOUBLED).toBe(84);
              });
            });`,
            });
        });
        it('applies the webpack configuration transform', async () => {
            harness.useTarget('test', {
                ...setup_1.BASE_OPTIONS,
            });
            const webpackConfiguration = (config) => {
                var _a;
                config.module ?? (config.module = {});
                (_a = config.module).rules ?? (_a.rules = []);
                config.module.rules.push({
                    test: /\.number$/,
                    loader: './src/number-webpack-loader.js',
                });
                return config;
            };
            const { result } = await harness.executeOnce({
                additionalExecuteArguments: [
                    {
                        webpackConfiguration,
                    },
                ],
            });
            expect(result?.success).toBeTrue();
        });
    });
});
