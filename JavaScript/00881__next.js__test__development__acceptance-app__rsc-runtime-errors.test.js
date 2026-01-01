"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const outdent_1 = require("outdent");
const e2e_utils_1 = require("e2e-utils");
describe('Error overlay - RSC runtime errors', () => {
    const { next } = (0, e2e_utils_1.nextTestSetup)({
        files: new e2e_utils_1.FileRef(path_1.default.join(__dirname, 'fixtures', 'rsc-runtime-errors')),
    });
    it('should show runtime errors if invalid client API from node_modules is executed', async () => {
        await next.patchFile('app/server/page.js', (0, outdent_1.outdent) `
      import { callClientApi } from 'client-package'
      export default function Page() {
        callClientApi()
        return 'page'
      }
    `);
        const browser = await next.browser('/server');
        await expect(browser).toDisplayRedbox(`
     {
       "description": "useState only works in Client Components. Add the "use client" directive at the top of the file to use it. Read more: https://nextjs.org/docs/messages/react-client-hook-in-server-component",
       "environmentLabel": "Server",
       "label": "Runtime TypeError",
       "source": "app/server/page.js (3:16) @ Page
     > 3 |   callClientApi()
         |                ^",
       "stack": [
         "Page app/server/page.js (3:16)",
       ],
     }
    `);
    });
    it('should show runtime errors if invalid server API from node_modules is executed', async () => {
        await next.patchFile('app/client/page.js', (0, outdent_1.outdent) `
      'use client'
      import { callServerApi } from 'server-package'
      export default function Page() {
        callServerApi()
        return 'page'
      }
    `);
        const browser = await next.browser('/client');
        await expect(browser).toDisplayRedbox(`
     {
       "description": "\`cookies\` was called outside a request scope. Read more: https://nextjs.org/docs/messages/next-dynamic-api-wrong-context",
       "environmentLabel": null,
       "label": "Runtime Error",
       "source": "app/client/page.js (4:16) @ Page
     > 4 |   callServerApi()
         |                ^",
       "stack": [
         "Page app/client/page.js (4:16)",
       ],
     }
    `);
    });
    it('should show source code for jsx errors from server component', async () => {
        await next.patchFile('app/server/page.js', (0, outdent_1.outdent) `
        export default function Page() {
          return <div>{alert('warn')}</div>
        }
      `);
        const browser = await next.browser('/server');
        await expect(browser).toDisplayRedbox(`
     {
       "description": "alert is not defined",
       "environmentLabel": "Server",
       "label": "Runtime ReferenceError",
       "source": "app/server/page.js (2:16) @ Page
     > 2 |   return <div>{alert('warn')}</div>
         |                ^",
       "stack": [
         "Page app/server/page.js (2:16)",
       ],
     }
    `);
    });
});
