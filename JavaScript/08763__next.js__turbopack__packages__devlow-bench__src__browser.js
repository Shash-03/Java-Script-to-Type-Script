"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.newBrowserSession = newBrowserSession;
const playwright_chromium_1 = require("playwright-chromium");
const index_js_1 = require("./index.js");
const browserOutput = Boolean(process.env.BROWSER_OUTPUT);
async function withRequestMetrics(metricName, page, fn) {
    const activePromises = [];
    const sizeByExtension = new Map();
    const requestsByExtension = new Map();
    const responseHandler = (response) => {
        activePromises.push((async () => {
            const url = response.request().url();
            const status = response.status();
            const extension = /^[^?#]+\.([a-z0-9]+)(?:[?#]|$)/i.exec(url)?.[1] ?? 'none';
            const currentRequests = requestsByExtension.get(extension) ?? 0;
            requestsByExtension.set(extension, currentRequests + 1);
            if (status >= 200 && status < 300) {
                let body;
                try {
                    body = await response.body();
                }
                catch {
                    // empty
                }
                if (body) {
                    const size = body.length;
                    const current = sizeByExtension.get(extension) ?? 0;
                    sizeByExtension.set(extension, current + size);
                }
            }
        })());
    };
    let errorCount = 0;
    let warningCount = 0;
    let logCount = 0;
    const consoleHandler = (message) => {
        const type = message.type();
        if (type === 'error') {
            errorCount++;
        }
        else if (type === 'warning') {
            warningCount++;
        }
        else {
            logCount++;
        }
        if (browserOutput) {
            activePromises.push((async () => {
                const args = [];
                try {
                    const text = message.text();
                    for (const arg of message.args()) {
                        args.push(await arg.jsonValue());
                    }
                    console.log(`[${type}] ${text}`, ...args);
                }
                catch {
                    // Ignore
                }
            })());
        }
    };
    let uncaughtCount = 0;
    const exceptionHandler = (error) => {
        uncaughtCount++;
        if (browserOutput) {
            console.error(`[UNCAUGHT]`, error);
        }
    };
    try {
        page.on('response', responseHandler);
        page.on('console', consoleHandler);
        page.on('pageerror', exceptionHandler);
        await fn();
        await Promise.all(activePromises);
        let totalDownload = 0;
        for (const [extension, size] of sizeByExtension.entries()) {
            await (0, index_js_1.reportMeasurement)(`${metricName}/responseSizes/${extension}`, size, 'bytes');
            totalDownload += size;
        }
        await (0, index_js_1.reportMeasurement)(`${metricName}/responseSizes`, totalDownload, 'bytes');
        let totalRequests = 0;
        for (const [extension, count] of requestsByExtension.entries()) {
            await (0, index_js_1.reportMeasurement)(`${metricName}/requests/${extension}`, count, 'requests');
            totalRequests += count;
        }
        await (0, index_js_1.reportMeasurement)(`${metricName}/requests`, totalRequests, 'requests');
        await (0, index_js_1.reportMeasurement)(`${metricName}/console/logs`, logCount, 'messages');
        await (0, index_js_1.reportMeasurement)(`${metricName}/console/warnings`, warningCount, 'messages');
        await (0, index_js_1.reportMeasurement)(`${metricName}/console/errors`, errorCount, 'messages');
        await (0, index_js_1.reportMeasurement)(`${metricName}/console/uncaught`, uncaughtCount, 'messages');
        await (0, index_js_1.reportMeasurement)(`${metricName}/console`, logCount + warningCount + errorCount + uncaughtCount, 'messages');
    }
    finally {
        page.off('response', responseHandler);
    }
}
/**
 * Waits until network requests have all been resolved
 * @param page - Playwright page object
 * @param delayMs - Amount of time in ms to wait after the last request resolves before cleaning up
 * @param timeoutMs - Amount of time to wait before continuing. In case of timeout, this function resolves
 * @returns
 */
function networkIdle(page, delayMs = 300, timeoutMs = 180000) {
    return new Promise((resolve) => {
        const cleanup = () => {
            page.off('request', requestHandler);
            page.off('requestfailed', requestFinishedHandler);
            page.off('requestfinished', requestFinishedHandler);
            clearTimeout(fullTimeout);
            if (timeout) {
                clearTimeout(timeout);
            }
        };
        const requests = new Map();
        const start = Date.now();
        let lastRequest;
        let timeout = null;
        const fullTimeout = setTimeout(() => {
            cleanup();
            console.error(`Timeout while waiting for network idle. These requests are still pending: ${Array.from(requests).join(', ')}} time is ${lastRequest - start}`);
            resolve(Date.now() - lastRequest);
        }, timeoutMs);
        const requestFilter = (request) => {
            return request.headers().accept !== 'text/event-stream';
        };
        const requestHandler = (request) => {
            requests.set(request.url(), (requests.get(request.url()) ?? 0) + 1);
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }
            // Avoid tracking some requests, but we only know this after awaiting
            // so we need to do this weird stunt to ensure that
            if (!requestFilter(request)) {
                requestFinishedInternal(request);
            }
        };
        const requestFinishedHandler = (request) => {
            if (requestFilter(request)) {
                requestFinishedInternal(request);
            }
        };
        const requestFinishedInternal = (request) => {
            lastRequest = Date.now();
            const currentCount = requests.get(request.url());
            if (currentCount === undefined) {
                console.error(`Unexpected untracked but completed request ${request.url()}`);
                return;
            }
            if (currentCount === 1) {
                requests.delete(request.url());
            }
            else {
                requests.set(request.url(), currentCount - 1);
            }
            if (requests.size === 0) {
                timeout = setTimeout(() => {
                    cleanup();
                    resolve(Date.now() - lastRequest);
                }, delayMs);
            }
        };
        page.on('request', requestHandler);
        page.on('requestfailed', requestFinishedHandler);
        page.on('requestfinished', requestFinishedHandler);
    });
}
class BrowserSessionImpl {
    constructor(browser, context) {
        this.browser = browser;
        this.context = context;
        this.page = null;
    }
    async close() {
        if (this.page) {
            await this.page.close();
        }
        await this.context.close();
        await this.browser.close();
    }
    async hardNavigation(metricName, url) {
        this.page = this.page ?? (await this.context.newPage());
        const page = this.page;
        await withRequestMetrics(metricName, page, async () => {
            await (0, index_js_1.measureTime)(`${metricName}/start`);
            const idle = networkIdle(page, 3000);
            await page.goto(url, {
                waitUntil: 'commit',
            });
            await (0, index_js_1.measureTime)(`${metricName}/html`, {
                relativeTo: `${metricName}/start`,
            });
            await page.waitForLoadState('domcontentloaded');
            await (0, index_js_1.measureTime)(`${metricName}/dom`, {
                relativeTo: `${metricName}/start`,
            });
            await page.waitForLoadState('load');
            await (0, index_js_1.measureTime)(`${metricName}/load`, {
                relativeTo: `${metricName}/start`,
            });
            const offset = await idle;
            await (0, index_js_1.measureTime)(`${metricName}`, {
                offset,
                relativeTo: `${metricName}/start`,
            });
        });
        return page;
    }
    async softNavigationByClick(metricName, selector) {
        const page = this.page;
        if (!page) {
            throw new Error('softNavigationByClick() must be called after hardNavigation()');
        }
        await withRequestMetrics(metricName, page, async () => {
            await (0, index_js_1.measureTime)(`${metricName}/start`);
            const firstResponse = new Promise((resolve) => {
                page.once('response', () => {
                    resolve();
                });
            });
            const idle = networkIdle(page, 3000);
            await page.click(selector);
            await firstResponse;
            await (0, index_js_1.measureTime)(`${metricName}/firstResponse`, {
                relativeTo: `${metricName}/start`,
            });
            await idle;
            await (0, index_js_1.measureTime)(`${metricName}`, {
                offset: 3000,
                relativeTo: `${metricName}/start`,
            });
        });
    }
    async reload(metricName) {
        const page = this.page;
        if (!page) {
            throw new Error('reload() must be called after hardNavigation()');
        }
        await withRequestMetrics(metricName, page, async () => {
            await (0, index_js_1.measureTime)(`${metricName}/start`);
            const idle = networkIdle(page, 3000);
            await page.reload({
                waitUntil: 'commit',
            });
            await (0, index_js_1.measureTime)(`${metricName}/html`, {
                relativeTo: `${metricName}/start`,
            });
            await page.waitForLoadState('domcontentloaded');
            await (0, index_js_1.measureTime)(`${metricName}/dom`, {
                relativeTo: `${metricName}/start`,
            });
            await page.waitForLoadState('load');
            await (0, index_js_1.measureTime)(`${metricName}/load`, {
                relativeTo: `${metricName}/start`,
            });
            await idle;
            await (0, index_js_1.measureTime)(`${metricName}`, {
                offset: 3000,
                relativeTo: `${metricName}/start`,
            });
        });
    }
}
async function newBrowserSession(options) {
    const browser = await playwright_chromium_1.chromium.launch({
        headless: options.headless ?? process.env.HEADLESS !== 'false',
        devtools: true,
        timeout: 60000,
    });
    const context = await browser.newContext({
        baseURL: options.baseURL ?? 'http://localhost:3000',
        viewport: { width: 1280, height: 720 },
    });
    context.setDefaultTimeout(120000);
    context.setDefaultNavigationTimeout(120000);
    return new BrowserSessionImpl(browser, context);
}
// see next.js/test/lib/browsers/playwright.ts
