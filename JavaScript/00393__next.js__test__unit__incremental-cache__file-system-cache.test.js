"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = require("node:fs");
const node_url_1 = require("node:url");
const file_system_cache_1 = __importDefault(require("next/dist/server/lib/incremental-cache/file-system-cache"));
const node_fs_methods_1 = require("next/dist/server/lib/node-fs-methods");
const response_cache_1 = require("next/dist/server/response-cache");
const cacheDir = (0, node_url_1.fileURLToPath)(new URL('./cache', import.meta.url));
describe('FileSystemCache', () => {
    it('set image route', async () => {
        const fsCache = new file_system_cache_1.default({
            _requestHeaders: {},
            flushToDisk: true,
            fs: node_fs_methods_1.nodeFs,
            serverDistDir: cacheDir,
            revalidatedTags: [],
        });
        const binary = await node_fs_1.promises.readFile((0, node_url_1.fileURLToPath)(new URL('./images/icon.png', import.meta.url)));
        await fsCache.set('icon.png', {
            body: binary,
            headers: {
                'Content-Type': 'image/png',
            },
            status: 200,
            kind: response_cache_1.CachedRouteKind.APP_ROUTE,
        }, {});
        expect((await fsCache.get('icon.png', {
            kind: response_cache_1.IncrementalCacheKind.APP_ROUTE,
            isFallback: undefined,
        }))?.value).toEqual({
            body: binary,
            headers: {
                'Content-Type': 'image/png',
            },
            status: 200,
            kind: response_cache_1.IncrementalCacheKind.APP_ROUTE,
        });
    });
});
describe('FileSystemCache (isrMemory 0)', () => {
    const fsCache = new file_system_cache_1.default({
        _requestHeaders: {},
        flushToDisk: true,
        fs: node_fs_methods_1.nodeFs,
        serverDistDir: cacheDir,
        revalidatedTags: [],
        maxMemoryCacheSize: 0, // disable memory cache
    });
    it('should cache fetch', async () => {
        await fsCache.set('fetch-cache', {
            kind: response_cache_1.CachedRouteKind.FETCH,
            data: {
                headers: {},
                body: 'MTcwMDA1NjM4MQ==',
                status: 200,
                url: 'http://my-api.local',
            },
            revalidate: 30,
        }, {
            fetchCache: true,
            fetchUrl: 'http://my-api.local',
            fetchIdx: 5,
            tags: ['server-time'],
        });
        const res = await fsCache.get('fetch-cache', {
            tags: ['server-time'],
            kind: response_cache_1.IncrementalCacheKind.FETCH,
        });
        expect(res?.value).toEqual({
            kind: 'FETCH',
            data: {
                headers: {},
                body: 'MTcwMDA1NjM4MQ==',
                status: 200,
                url: 'http://my-api.local',
            },
            revalidate: 30,
            tags: ['server-time'],
        });
    });
    it('should cache unstable_cache', async () => {
        await fsCache.set('unstable-cache', {
            kind: response_cache_1.CachedRouteKind.FETCH,
            data: { headers: {}, body: '1700056381', status: 200, url: '' },
            revalidate: 30,
        }, { fetchCache: true, tags: ['server-time2'] });
        const res = await fsCache.get('unstable-cache', {
            tags: ['server-time'],
            kind: response_cache_1.IncrementalCacheKind.FETCH,
        });
        expect(res?.value).toEqual({
            kind: 'FETCH',
            data: { headers: {}, body: '1700056381', status: 200, url: '' },
            revalidate: 30,
            tags: ['server-time2'],
        });
    });
});
