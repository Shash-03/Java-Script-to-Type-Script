"use strict";
/* eslint-env jest */
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const next_test_utils_1 = require("next-test-utils");
const appDir = (0, path_1.join)(__dirname, '..');
const pageFile = new next_test_utils_1.File((0, path_1.join)(appDir, 'pages/ssg.js'));
let app;
let appPort;
describe('Invalid revalidate values', () => {
    beforeAll(async () => {
        appPort = await (0, next_test_utils_1.findPort)();
        app = await (0, next_test_utils_1.launchApp)(appDir, appPort);
    });
    afterAll(async () => {
        await (0, next_test_utils_1.killApp)(app);
        await pageFile.restore();
    });
    it('should not show error initially', async () => {
        const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssg');
        expect(html).toContain('a-ok');
    });
    it('should not show error for false revalidate value', async () => {
        pageFile.replace('revalidate: 1', 'revalidate: false');
        try {
            for (let i = 0; i < 3; i++) {
                await (0, next_test_utils_1.waitFor)(1000);
                const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssg');
                expect(html).toContain('a-ok');
            }
        }
        finally {
            pageFile.restore();
        }
    });
    it('should not show error for true revalidate value', async () => {
        pageFile.replace('revalidate: 1', 'revalidate: true');
        try {
            for (let i = 0; i < 3; i++) {
                await (0, next_test_utils_1.waitFor)(1000);
                const html = await (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssg');
                expect(html).toContain('a-ok');
            }
        }
        finally {
            pageFile.restore();
        }
    });
    it('should show error for string revalidate value', async () => {
        pageFile.replace('revalidate: 1', 'revalidate: "1"');
        try {
            await (0, next_test_utils_1.check)(() => (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssg'), /A page's revalidate option must be seconds expressed as a natural number. Mixed numbers and strings cannot be used. Received/);
        }
        finally {
            pageFile.restore();
        }
    });
    it('should show error for null revalidate value', async () => {
        pageFile.replace('revalidate: 1', 'revalidate: null');
        try {
            await (0, next_test_utils_1.check)(() => (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssg'), /A page's revalidate option must be seconds expressed as a natural number. Mixed numbers and strings cannot be used. Received/);
        }
        finally {
            pageFile.restore();
        }
    });
    it('should show error for float revalidate value', async () => {
        pageFile.replace('revalidate: 1', 'revalidate: 1.1');
        try {
            await (0, next_test_utils_1.check)(() => (0, next_test_utils_1.renderViaHTTP)(appPort, '/ssg'), /A page's revalidate option must be seconds expressed as a natural number for \/ssg. Mixed numbers, such as/);
        }
        finally {
            pageFile.restore();
        }
    });
});
