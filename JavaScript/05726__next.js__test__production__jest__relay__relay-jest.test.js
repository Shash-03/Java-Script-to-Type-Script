"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const path_1 = __importDefault(require("path"));
const appDir = path_1.default.join(__dirname, 'app');
// react-relay is not compatible with React 19 and therefore Next.js 15
describe.skip('next/jest', () => {
    let next;
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                components: new e2e_utils_1.FileRef(path_1.default.join(appDir, 'components')),
                pages: new e2e_utils_1.FileRef(path_1.default.join(appDir, 'pages')),
                'tests/entry.test.tsx': `
        import { render, waitFor } from '@testing-library/react'
        import { RelayEnvironmentProvider } from 'react-relay'
        import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils'
        
        import Page from '@/pages'
        
        describe('test graphql tag transformation', () => {
          it('should work', async () => {
            let environment = createMockEnvironment()
        
            const { getByText } = render(
              <RelayEnvironmentProvider environment={environment}>
                <Page />
              </RelayEnvironmentProvider>
            )
        
            environment.mock.resolveMostRecentOperation((operation) => {
              return MockPayloadGenerator.generate(operation)
            })
        
            await waitFor(() => getByText('Data requested:'))
        
            expect(getByText('Data requested:')).not.toBe(null)
          })
        })
        
        `,
                types: new e2e_utils_1.FileRef(path_1.default.join(appDir, 'types')),
                'jest.config.js': new e2e_utils_1.FileRef(path_1.default.join(appDir, 'jest.config.js')),
                'next.config.js': new e2e_utils_1.FileRef(path_1.default.join(appDir, 'next.config.js')),
                'tsconfig.json': new e2e_utils_1.FileRef(path_1.default.join(appDir, 'tsconfig.json')),
                'main.graphql': new e2e_utils_1.FileRef(path_1.default.join(appDir, 'main.graphql')),
            },
            dependencies: {
                jest: '27.4.7',
                'react-relay': '13.2.0',
                '@testing-library/react': '15.0.2',
                '@types/jest': '27.4.1',
                'babel-jest': '27.5.1',
                'babel-plugin-relay': '13.2.0',
                jsdom: '19.0.0',
                'relay-compiler': '13.0.1',
                'relay-runtime': '13.0.2',
                'relay-test-utils': '13.0.2',
                typescript: '5.2.2',
            },
            packageJson: {
                scripts: {
                    // Runs jest and bails if jest fails
                    build: 'jest --forceExit tests/entry.test.tsx && next build',
                },
            },
            installCommand: 'pnpm i',
            buildCommand: `pnpm build`,
        });
    });
    afterAll(() => next.destroy());
    it('should work', async () => {
        // Suite fails if `jest` fails during `build`
        expect(typeof '').toBe('string');
    });
});
