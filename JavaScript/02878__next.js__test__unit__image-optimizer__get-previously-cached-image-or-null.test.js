"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-env jest */
const image_optimizer_1 = require("next/dist/server/image-optimizer");
const types_1 = require("next/dist/server/response-cache/types");
const fs_extra_1 = require("fs-extra");
const path_1 = require("path");
const getImageUpstream = async (filepath, contentType = 'image/jpeg') => {
    const buffer = await (0, fs_extra_1.readFile)((0, path_1.join)(__dirname, filepath));
    const result = {
        buffer,
        contentType,
        cacheControl: 'max-age=31536000',
        etag: (0, image_optimizer_1.getImageEtag)(buffer),
    };
    return result;
};
const baseCacheEntry = {
    revalidateAfter: Date.now() + 1000,
    curRevalidate: Date.now() + 500,
    revalidate: Date.now() + 1000,
    isStale: false,
    isMiss: false,
    isFallback: false,
};
const getPreviousCacheEntry = async (filepath, extension = 'jpeg', optimizedEtag = true) => {
    const buffer = await (0, fs_extra_1.readFile)((0, path_1.join)(__dirname, filepath));
    const upstreamEtag = (0, image_optimizer_1.getImageEtag)(buffer);
    const result = {
        ...baseCacheEntry,
        value: {
            kind: types_1.CachedRouteKind.IMAGE,
            upstreamEtag,
            etag: optimizedEtag ? 'optimized-etag' : upstreamEtag,
            buffer,
            extension,
        },
    };
    return result;
};
describe('shouldUsePreviouslyCachedEntry', () => {
    it('should return the cached image if the upstream image matches previous cache entry upstream etag and not the optimized etag', async () => {
        const previousEntry = await getPreviousCacheEntry('./images/test.jpg');
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.jpg'), previousEntry)).toEqual(previousEntry.value);
    });
    it('should return null if previous cache entry value is not of kind IMAGE', async () => {
        const nonImageCacheEntry = {
            ...baseCacheEntry,
            value: { kind: types_1.CachedRouteKind.REDIRECT, props: {} },
        };
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.jpg'), nonImageCacheEntry)).toBe(null);
    });
    it('should return null if upstream image does not match previous cache entry upstream etag', async () => {
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.png', 'image/png'), await getPreviousCacheEntry('./images/test.jpg'))).toBe(null);
    });
    it('should return null if upstream image matches optimized etag', async () => {
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.jpg'), await getPreviousCacheEntry('./images/test.jpg', 'jpeg', false))).toBe(null);
    });
    it('should return null if previous cache entry is undefined', async () => {
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.jpg'), undefined)).toBe(null);
    });
    it('should return null if previous cache entry is null', async () => {
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.jpg'), null)).toBe(null);
    });
    it('should return null if previous cache entry value is null', async () => {
        const nullValueCacheEntry = { ...baseCacheEntry, value: null };
        expect((0, image_optimizer_1.getPreviouslyCachedImageOrNull)(await getImageUpstream('./images/test.jpg'), nullValueCacheEntry)).toBe(null);
    });
});
