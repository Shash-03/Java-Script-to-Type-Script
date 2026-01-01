"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const env_1 = require("../../utils/env");
const fs_1 = require("../../utils/fs");
const process_1 = require("../../utils/process");
const project_1 = require("../../utils/project");
const utils_1 = require("../../utils/utils");
async function default_1() {
    // TODO(architect): Delete this test. It is now in devkit/build-angular.
    await (0, process_1.ng)('test', '--watch=false');
    // prepare global scripts test files
    await (0, fs_1.writeMultipleFiles)({
        'src/string-script.js': `globalThis.stringScriptGlobal = 'string-scripts.js';`,
        'src/input-script.js': `globalThis.inputScriptGlobal = 'input-scripts.js';`,
        'src/typings.d.ts': `
      declare var stringScriptGlobal: any;
      declare var inputScriptGlobal: any;
    `,
        'src/app/app.ts': `
      import { Component } from '@angular/core';

      @Component({ selector: 'app-root', template: '', standalone: false })
      export class App {
        stringScriptGlobalProp = stringScriptGlobal;
        inputScriptGlobalProp = inputScriptGlobal;
      }
    `,
        'src/app/app.spec.ts': `
      import { TestBed } from '@angular/core/testing';
      import { App } from './app';

      describe('App', () => {
        beforeEach(() => TestBed.configureTestingModule({
          declarations: [App]
        }));

        it('should have access to string-script.js', () => {
          let app = TestBed.createComponent(App).debugElement.componentInstance;
          expect(app.stringScriptGlobalProp).toEqual('string-scripts.js');
        });

        it('should have access to input-script.js', () => {
          let app = TestBed.createComponent(App).debugElement.componentInstance;
          expect(app.inputScriptGlobalProp).toEqual('input-scripts.js');
        });
      });

      describe('Spec', () => {
        it('should have access to string-script.js', () => {
          expect(stringScriptGlobal).toBe('string-scripts.js');
        });

        it('should have access to input-script.js', () => {
          expect(inputScriptGlobal).toBe('input-scripts.js');
        });
      });
    `,
    });
    // should fail because the global scripts were not added to scripts array
    await (0, utils_1.expectToFail)(() => (0, process_1.ng)('test', '--watch=false'));
    const isWebpack = !(0, env_1.getGlobalVariable)('argv')['esbuild'];
    await (0, project_1.updateJsonFile)('angular.json', (workspaceJson) => {
        const appArchitect = workspaceJson.projects['test-project'].architect;
        appArchitect[isWebpack ? 'test' : 'build'].options.scripts = [
            { input: 'src/string-script.js' },
            { input: 'src/input-script.js' },
        ];
    });
    // should pass now
    await (0, process_1.ng)('test', '--watch=false');
}
