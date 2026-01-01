"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = webdriver;
const next_test_utils_1 = require("next-test-utils");
const os_1 = __importDefault(require("os"));
if (!process.env.TEST_FILE_PATH) {
    process.env.TEST_FILE_PATH = module.parent.filename;
}
let deviceIP;
const isBrowserStack = !!process.env.BROWSERSTACK;
global.browserName = process.env.BROWSER_NAME || 'chrome';
if (isBrowserStack) {
    const nets = os_1.default.networkInterfaces();
    for (const key of Object.keys(nets)) {
        let done = false;
        for (const item of nets[key]) {
            if (item.family === 'IPv4' && !item.internal) {
                deviceIP = item.address;
                done = true;
                break;
            }
        }
        if (done)
            break;
    }
}
let browserTeardown = [];
let browserQuit;
if (typeof afterAll === 'function') {
    afterAll(async () => {
        await Promise.all(browserTeardown.map((f) => f())).catch((e) => console.error('browser teardown', e));
        if (browserQuit) {
            await browserQuit();
        }
    });
}
/**
 *
 * @param appPortOrUrl can either be the port or the full URL
 * @param url the path/query to append when using appPort
 * @returns thenable browser instance
 */
async function webdriver(appPortOrUrl, url, options) {
    const defaultOptions = {
        waitHydration: true,
        retryWaitHydration: false,
        disableCache: false,
    };
    options = Object.assign(defaultOptions, options);
    const { waitHydration, retryWaitHydration, disableCache, beforePageLoad, extraHTTPHeaders, locale, disableJavaScript, ignoreHTTPSErrors, headless, cpuThrottleRate, pushErrorAsConsoleLog, userAgent, waitUntil, } = options;
    const { Playwright, quit } = await Promise.resolve().then(() => __importStar(require('./browsers/playwright')));
    browserQuit = quit;
    const browser = new Playwright();
    const browserName = process.env.BROWSER_NAME || 'chrome';
    await browser.setup(browserName, locale, !disableJavaScript, Boolean(ignoreHTTPSErrors), 
    // allow headless to be overwritten for a particular test
    typeof headless !== 'undefined' ? headless : !!process.env.HEADLESS, userAgent);
    global.browserName = browserName;
    const fullUrl = (0, next_test_utils_1.getFullUrl)(appPortOrUrl, url, isBrowserStack ? deviceIP : 'localhost');
    (0, next_test_utils_1.debugPrint)(`Loading browser with ${fullUrl}`);
    await browser.loadPage(fullUrl, {
        disableCache,
        cpuThrottleRate,
        beforePageLoad,
        extraHTTPHeaders,
        pushErrorAsConsoleLog,
        waitUntil,
    });
    (0, next_test_utils_1.debugPrint)(`Loaded browser with ${fullUrl}`);
    browserTeardown.push(browser.close.bind(browser));
    // Wait for application to hydrate
    if (!disableJavaScript && waitHydration) {
        (0, next_test_utils_1.debugPrint)(`Waiting hydration for ${fullUrl}`);
        const checkHydrated = async () => {
            await browser.eval(() => {
                return new Promise((callback) => {
                    // if it's not a Next.js app return
                    if (!document.documentElement.innerHTML.includes('__NEXT_DATA__') &&
                        // @ts-ignore next exists on window if it's a Next.js page.
                        typeof (window.next && window.next.version) ===
                            'undefined') {
                        console.log('Not a next.js page, resolving hydrate check');
                        callback();
                    }
                    // TODO: should we also ensure router.isReady is true
                    // by default before resolving?
                    if (window.__NEXT_HYDRATED) {
                        console.log('Next.js page already hydrated');
                        callback();
                    }
                    else {
                        let timeout = setTimeout(callback, 10 * 1000);
                        window.__NEXT_HYDRATED_CB = function () {
                            clearTimeout(timeout);
                            console.log('Next.js hydrate callback fired');
                            callback();
                        };
                    }
                });
            });
        };
        try {
            await checkHydrated();
        }
        catch (err) {
            if (retryWaitHydration) {
                // re-try in case the page reloaded during check
                await new Promise((resolve) => setTimeout(resolve, 2000));
                await checkHydrated();
            }
            else {
                console.error('failed to check hydration');
                throw err;
            }
        }
        (0, next_test_utils_1.debugPrint)(`Hydration complete for ${fullUrl}`);
    }
    // This is a temporary workaround for turbopack starting watching too late.
    // So we delay file changes to give it some time
    // to connect the WebSocket and start watching.
    // TODO: Is this still needed? Can we wait in a more useful way, like a socket connection event?
    if (process.env.IS_TURBOPACK_TEST && process.env.TURBOPACK_DEV) {
        (0, next_test_utils_1.debugPrint)(`Waiting for for turbopack watcher to start`);
        await (0, next_test_utils_1.waitFor)(1000);
    }
    return browser;
}
