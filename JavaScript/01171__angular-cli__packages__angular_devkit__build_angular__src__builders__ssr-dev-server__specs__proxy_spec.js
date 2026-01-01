"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
// eslint-disable-next-line import/no-extraneous-dependencies
const browserSync = __importStar(require("browser-sync"));
const http = __importStar(require("node:http"));
const test_utils_1 = require("../../../testing/test-utils");
describe('Serve SSR Builder', () => {
    const target = { project: 'app', target: 'serve-ssr' };
    const originalTimeout = jasmine.DEFAULT_TIMEOUT_INTERVAL;
    let architect;
    beforeAll(() => {
        jasmine.DEFAULT_TIMEOUT_INTERVAL = 100000;
    });
    afterAll(() => {
        jasmine.DEFAULT_TIMEOUT_INTERVAL = originalTimeout;
    });
    beforeEach(async () => {
        await test_utils_1.host.initialize().toPromise();
        architect = (await (0, test_utils_1.createArchitect)(test_utils_1.host.root())).architect;
        test_utils_1.host.writeMultipleFiles({
            'src/main.server.ts': `
        import { CommonEngine } from '@angular/ssr/node';
        import * as express from 'express';
        import { resolve, join } from 'node:path';
        import { AppServerModule } from './app/app.module.server';

        export function app(): express.Express {
          const server = express();
          const distFolder = resolve(__dirname, '../dist');
          const indexHtml = join(distFolder, 'index.html');
          const commonEngine = new CommonEngine();

          server.set('view engine', 'html');
          server.set('views', distFolder);

          server.use(express.static(distFolder, {
            maxAge: '1y',
            index: false,
          }));

          server.use((req, res, next) => {
            commonEngine
              .render({
                bootstrap: AppServerModule,
                documentFilePath: indexHtml,
                url: req.originalUrl,
                publicPath: distFolder,
              })
              .then((html) => res.send(html))
              .catch((err) => next(err));
          });

          return server;
        }

        app().listen(process.env['PORT']);

        export * from './app/app.module.server';
      `,
        });
    });
    afterEach(async () => {
        browserSync.reset();
        await test_utils_1.host.restore().toPromise();
    });
    it('proxies requests based on the proxy configuration file provided in the option', async () => {
        const proxyServer = http.createServer((request, response) => {
            if (request.url?.endsWith('/test')) {
                response.writeHead(200);
                response.end('TEST_API_RETURN');
            }
            else {
                response.writeHead(404);
                response.end();
            }
        });
        try {
            await new Promise((resolve) => proxyServer.listen(0, '127.0.0.1', resolve));
            const proxyAddress = proxyServer.address();
            test_utils_1.host.writeMultipleFiles({
                'proxy.config.json': `{ "/api/*": { "logLevel": "debug","target": "http://127.0.0.1:${proxyAddress.port}" } }`,
            });
            const run = await architect.scheduleTarget(target, {
                port: 0,
                proxyConfig: 'proxy.config.json',
            });
            const output = (await run.result);
            expect(output.success).toBe(true);
            expect(output.baseUrl).toBe(`http://localhost:${output.port}`);
            const response = await fetch(`http://localhost:${output.port}/api/test`);
            await run.stop();
            expect(await response?.text()).toContain('TEST_API_RETURN');
        }
        finally {
            await new Promise((resolve) => proxyServer.close(() => resolve()));
        }
    });
});
