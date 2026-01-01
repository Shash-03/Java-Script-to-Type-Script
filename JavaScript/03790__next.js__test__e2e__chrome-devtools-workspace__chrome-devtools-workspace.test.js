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
Object.defineProperty(exports, "__esModule", { value: true });
const path = __importStar(require("path"));
const e2e_utils_1 = require("e2e-utils");
describe('chrome-devtools-workspace default', () => {
    const { isNextDev, next } = (0, e2e_utils_1.nextTestSetup)({
        files: path.join(__dirname, 'fixtures', 'default'),
    });
    it('should be able to connect to Chrome DevTools in dev', async () => {
        const devtoolsResponse = await next.fetch('/.well-known/appspecific/com.chrome.devtools.json');
        if (isNextDev) {
            const json = await devtoolsResponse.json();
            expect(json).toEqual({
                workspace: {
                    uuid: expect.any(String),
                    root: next.testDir,
                },
            });
            const pageReload = await next.fetch('/.well-known/appspecific/com.chrome.devtools.json');
            // The UUID should be stable across reloads.
            // Otherwise you'd have to reconnect every-time.
            expect(await pageReload.json()).toEqual(json);
        }
        else {
            expect({ status: devtoolsResponse.status }).toEqual({ status: 404 });
        }
    });
});
describe('chrome-devtools-workspace proxy', () => {
    const { isNextDev, next } = (0, e2e_utils_1.nextTestSetup)({
        files: path.join(__dirname, 'fixtures', 'proxy'),
    });
    it('should be able to connect to Chrome DevTools in dev', async () => {
        const devtoolsResponse = await next.fetch('/.well-known/appspecific/com.chrome.devtools.json');
        if (isNextDev) {
            const json = await devtoolsResponse.json();
            expect(json).toEqual({
                workspace: {
                    uuid: expect.any(String),
                    root: next.testDir,
                },
            });
            const pageReload = await next.fetch('/.well-known/appspecific/com.chrome.devtools.json');
            // The UUID should be stable across reloads.
            // Otherwise you'd have to reconnect every-time.
            expect(await pageReload.json()).toEqual(json);
        }
        else {
            expect({ status: devtoolsResponse.status }).toEqual({ status: 404 });
        }
    });
});
