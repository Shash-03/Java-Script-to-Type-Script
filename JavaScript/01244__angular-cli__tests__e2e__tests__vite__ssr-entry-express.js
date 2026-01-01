"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const node_assert_1 = __importDefault(require("node:assert"));
const promises_1 = require("node:timers/promises");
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
        'src/server.ts': `
      import { AngularNodeAppEngine, writeResponseToNodeResponse, isMainModule, createNodeRequestHandler } from '@angular/ssr/node';
      import express from 'express';
      import { join } from 'node:path';

      export function app(): express.Express {
        const server = express();
        const browserDistFolder = join(import.meta.dirname, '../browser');
        const angularNodeAppEngine = new AngularNodeAppEngine();

        server.use('/api/{*splat}', (req, res) => {
          res.json({ hello: 'foo' })
        });

        server.use(express.static(browserDistFolder, {
          maxAge: '1y',
          index: 'index.html'
        }));

        server.use(async(req, res, next) => {
          const response = await angularNodeAppEngine.handle(req);
          if (response) {
            writeResponseToNodeResponse(response, res);
          } else {
            next();
          }
        });

        return server;
      }

      const server = app();
      if (isMainModule(import.meta.url)) {
        const port = process.env['PORT'] || 4000;
        server.listen(port, (error) => {
          if (error) {
            throw error;
          }

          console.log(\`Node Express server listening on http://localhost:\${port}\`);
        });
      }

      export const reqHandler = createNodeRequestHandler(server);
  `,
    });
    await (0, process_1.silentNg)('generate', 'component', 'home');
    const port = await (0, project_1.ngServe)();
    // Verify the server is running and the API response is correct.
    await validateResponse('/main.js', /bootstrapApplication/);
    await validateResponse('/api/test', /foo/);
    await validateResponse('/home', /home works/);
    // Modify the home component and validate the change.
    await modifyFileAndWaitUntilUpdated('src/app/home/home.html', 'home works', 'yay home works!!!', true);
    await validateResponse('/api/test', /foo/);
    await validateResponse('/home', /yay home works/);
    // Modify the API response and validate the change.
    await modifyFileAndWaitUntilUpdated('src/server.ts', `{ hello: 'foo' }`, `{ hello: 'bar' }`);
    await validateResponse('/api/test', /bar/);
    await validateResponse('/home', /yay home works/);
    async function validateResponse(pathname, match) {
        const response = await fetch(new URL(pathname, `http://localhost:${port}`));
        const text = await response.text();
        node_assert_1.default.match(text, match);
        node_assert_1.default.equal(response.status, 200);
    }
}
async function modifyFileAndWaitUntilUpdated(filePath, searchValue, replaceValue, hmr = false) {
    await Promise.all([
        (0, process_1.waitForAnyProcessOutputToMatch)(hmr ? /Component update sent to client/ : /Page reload sent to client/),
        (0, promises_1.setTimeout)(100).then(() => (0, fs_1.replaceInFile)(filePath, searchValue, replaceValue)),
    ]);
}
