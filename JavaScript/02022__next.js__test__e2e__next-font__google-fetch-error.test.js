"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const e2e_utils_1 = require("e2e-utils");
const path_1 = require("path");
const next_webdriver_1 = __importDefault(require("next-webdriver"));
const mockedGoogleFontResponses = require.resolve('./google-font-mocked-responses.js');
describe('next/font/google fetch error', () => {
    const isDev = global.isNextDev;
    let next;
    if (global.isNextDeploy) {
        it('should skip next deploy for now', () => { });
        return;
    }
    beforeAll(async () => {
        next = await (0, e2e_utils_1.createNext)({
            files: {
                pages: new e2e_utils_1.FileRef((0, path_1.join)(__dirname, 'google-fetch-error/pages')),
            },
            env: {
                NEXT_FONT_GOOGLE_MOCKED_RESPONSES: mockedGoogleFontResponses,
            },
            skipStart: true,
        });
    });
    afterAll(() => next.destroy());
    if (isDev) {
        it('should use a fallback font in dev', async () => {
            await next.start();
            const outputIndex = next.cliOutput.length;
            const browser = await (0, next_webdriver_1.default)(next.url, '/');
            const ascentOverride = await browser.eval('Array.from(document.fonts.values()).find(font => font.family.includes("Inter Fallback")).ascentOverride');
            expect(ascentOverride).toMatchInlineSnapshot(`"90.44%"`);
            const descentOverride = await browser.eval('Array.from(document.fonts.values()).find(font => font.family.includes("Inter Fallback")).descentOverride');
            expect(descentOverride).toMatchInlineSnapshot(`"22.52%"`);
            const lineGapOverride = await browser.eval('Array.from(document.fonts.values()).find(font => font.family.includes("Inter Fallback")).lineGapOverride');
            expect(lineGapOverride).toMatchInlineSnapshot(`"0%"`);
            const sizeAdjust = await browser.eval('Array.from(document.fonts.values()).find(font => font.family.includes("Inter Fallback")).sizeAdjust');
            expect(sizeAdjust).toMatchInlineSnapshot(`"107.12%"`);
            expect(next.cliOutput.slice(outputIndex)).toInclude('Failed to download `Inter` from Google Fonts. Using fallback font instead.');
        });
    }
    else {
        it('should error when not in dev', async () => {
            await expect(next.start()).rejects.toThrow('next build failed');
            expect(next.cliOutput).toInclude('Failed to fetch `Inter` from Google Fonts.');
        });
    }
});
