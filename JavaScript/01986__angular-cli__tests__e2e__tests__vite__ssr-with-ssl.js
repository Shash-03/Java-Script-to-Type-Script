"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const undici_1 = require("undici");
const node_assert_1 = __importDefault(require("node:assert"));
const fs_1 = require("../../utils/fs");
const process_1 = require("../../utils/process");
const packages_1 = require("../../utils/packages");
const project_1 = require("../../utils/project");
const env_1 = require("../../utils/env");
async function default_1() {
    (0, node_assert_1.default)((0, env_1.getGlobalVariable)('argv')['esbuild'], 'This test should not be called in the Webpack suite.');
    // Forcibly remove in case another test doesn't clean itself up.
    await (0, packages_1.uninstallPackage)('@angular/ssr');
    await (0, process_1.ng)('add', '@angular/ssr', '--skip-confirmation', '--skip-install');
    await (0, project_1.useSha)();
    await (0, packages_1.installWorkspacePackages)();
    await (0, fs_1.writeMultipleFiles)({
        // Replace the template of app.ng.html as it makes it harder to debug
        'src/app/app.html': '<router-outlet />',
        'src/app/app.routes.ts': `
      import { Routes } from '@angular/router';
      import { Home } from './home/home';

      export const routes: Routes = [
        { path: 'home', component: Home }
      ];
    `,
        'src/app/app.routes.server.ts': `
      import { RenderMode, ServerRoute } from '@angular/ssr';

      export const serverRoutes: ServerRoute[] = [
        { path: '**', renderMode: RenderMode.Server }
      ];
    `,
    });
    await (0, process_1.silentNg)('generate', 'component', 'home');
    const port = await (0, project_1.ngServe)('--ssl');
    // http 2
    await validateResponse('/main.js', /bootstrapApplication/, true);
    await validateResponse('/home', /home works/, true);
    // http 1.1
    await validateResponse('/main.js', /bootstrapApplication/, false);
    await validateResponse('/home', /home works/, false);
    async function validateResponse(pathname, match, allowH2) {
        const response = await fetch(new URL(pathname, `https://localhost:${port}`), {
            dispatcher: new undici_1.Agent({
                connect: {
                    allowH2,
                    rejectUnauthorized: false,
                },
            }),
        });
        const text = await response.text();
        node_assert_1.default.match(text, match);
        node_assert_1.default.equal(response.status, 200);
    }
}
