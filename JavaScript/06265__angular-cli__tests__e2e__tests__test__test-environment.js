"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const process_1 = require("../../utils/process");
const fs_1 = require("../../utils/fs");
const project_1 = require("../../utils/project");
const env_1 = require("../../utils/env");
async function default_1() {
    const isWebpack = !(0, env_1.getGlobalVariable)('argv')['esbuild'];
    // Tests run in 'dev' environment by default.
    await (0, fs_1.writeMultipleFiles)({
        'src/environment.prod.ts': `
      export const environment = {
        production: true
      };`,
        'src/environment.ts': `
      export const environment = {
        production: false
      };
      `,
        'src/app/environment.spec.ts': `
      import { environment } from '../environment';

      describe('Test environment', () => {
        it('should have production disabled', () => {
          expect(environment.production).toBe(false);
        });
      });
    `,
    });
    await (0, process_1.ng)('test', '--watch=false');
    await (0, project_1.updateJsonFile)('angular.json', (configJson) => {
        var _a;
        const appArchitect = configJson.projects['test-project'].architect;
        appArchitect[isWebpack ? 'test' : 'build'].configurations = {
            production: {
                fileReplacements: [
                    {
                        replace: 'src/environment.ts',
                        with: 'src/environment.prod.ts',
                    },
                ],
            },
        };
        if (!isWebpack) {
            (_a = appArchitect.test).options ?? (_a.options = {});
            appArchitect.test.options.buildTarget = '::production';
        }
    });
    // Tests can run in different environment.
    await (0, fs_1.writeFile)('src/app/environment.spec.ts', `
      import { environment } from '../environment';

      describe('Test environment', () => {
        it('should have production enabled', () => {
          expect(environment.production).toBe(true);
        });
      });
    `);
    if (isWebpack) {
        await (0, process_1.ng)('test', '--watch=false', '--configuration=production');
    }
    else {
        await (0, process_1.ng)('test', '--watch=false');
    }
}
