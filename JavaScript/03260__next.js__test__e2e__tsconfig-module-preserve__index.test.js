"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const next_test_utils_1 = require("next-test-utils");
const strip_ansi_1 = __importDefault(require("strip-ansi"));
describe('tsconfig module: preserve', () => {
    const { next, skipped } = (0, e2e_utils_1.nextTestSetup)({
        files: {
            'tsconfig.json': JSON.stringify({
                compilerOptions: { module: 'preserve' },
            }),
            'pages/index.tsx': `
        export default function Page() { 
          return <p>hello world</p>
        } 
      `,
        },
        // This test is skipped because it relies on `next.readFile`
        skipDeployment: true,
        dependencies: {
            typescript: '5.4.4',
        },
    });
    if (skipped)
        return;
    it('allows you to skip moduleResolution, esModuleInterop and resolveJsonModule when using "module: preserve"', async () => {
        let output = '';
        await (0, next_test_utils_1.retry)(() => {
            output = (0, strip_ansi_1.default)(next.cliOutput);
            expect(output).toContain('The following mandatory changes were made to your tsconfig.json');
        });
        expect(output).not.toContain('moduleResolution');
        expect(output).not.toContain('esModuleInterop');
        expect(output).not.toContain('resolveJsonModule');
        expect(await next.readFile('tsconfig.json')).toMatchInlineSnapshot(`
      "{
        "compilerOptions": {
          "module": "preserve",
          "target": "ES2017",
          "lib": [
            "dom",
            "dom.iterable",
            "esnext"
          ],
          "allowJs": true,
          "skipLibCheck": true,
          "strict": false,
          "noEmit": true,
          "incremental": true,
          "isolatedModules": true,
          "jsx": "react-jsx"
        },
        "include": [
          "next-env.d.ts",
          "**/*.mts",
          "**/*.ts",
          "**/*.tsx"
        ],
        "exclude": [
          "node_modules"
        ]
      }
      "
    `);
    });
});
