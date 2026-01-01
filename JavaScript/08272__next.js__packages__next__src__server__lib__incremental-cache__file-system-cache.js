"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const response_cache_1 = require("../../response-cache");
const path_1 = __importDefault(require("../../../shared/lib/isomorphic/path"));
const constants_1 = require("../../../lib/constants");
const tags_manifest_external_1 = require("./tags-manifest.external");
const multi_file_writer_1 = require("../../../lib/multi-file-writer");
const memory_cache_external_1 = require("./memory-cache.external");
class FileSystemCache {
    constructor(ctx) {
        this.fs = ctx.fs;
        this.flushToDisk = ctx.flushToDisk;
        this.serverDistDir = ctx.serverDistDir;
        this.revalidatedTags = ctx.revalidatedTags;
        if (ctx.maxMemoryCacheSize) {
            if (!FileSystemCache.memoryCache) {
                if (FileSystemCache.debug) {
                    console.log('FileSystemCache: using memory store for fetch cache');
                }
                FileSystemCache.memoryCache = (0, memory_cache_external_1.getMemoryCache)(ctx.maxMemoryCacheSize);
            }
            else if (FileSystemCache.debug) {
                console.log('FileSystemCache: memory store already initialized');
            }
        }
        else if (FileSystemCache.debug) {
            console.log('FileSystemCache: not using memory store for fetch cache');
        }
    }
    resetRequestCache() { }
    async revalidateTag(tags, durations) {
        tags = typeof tags === 'string' ? [tags] : tags;
        if (FileSystemCache.debug) {
            console.log('FileSystemCache: revalidateTag', tags, durations);
        }
        if (tags.length === 0) {
            return;
        }
        const now = Date.now();
        for (const tag of tags) {
            const existingEntry = tags_manifest_external_1.tagsManifest.get(tag) || {};
            if (durations) {
                // Use provided durations directly
                const updates = { ...existingEntry };
                // mark as stale immediately
                updates.stale = now;
                if (durations.expire !== undefined) {
                    updates.expired = now + durations.expire * 1000; // Convert seconds to ms
                }
                tags_manifest_external_1.tagsManifest.set(tag, updates);
            }
            else {
                // Update expired field for immediate expiration (default behavior when no durations provided)
                tags_manifest_external_1.tagsManifest.set(tag, { ...existingEntry, expired: now });
            }
        }
    }
    async get(...args) {
        const [key, ctx] = args;
        const { kind } = ctx;
        let data = FileSystemCache.memoryCache?.get(key);
        if (FileSystemCache.debug) {
            if (kind === response_cache_1.IncrementalCacheKind.FETCH) {
                console.log('FileSystemCache: get', key, ctx.tags, kind, !!data);
            }
            else {
                console.log('FileSystemCache: get', key, kind, !!data);
            }
        }
        // let's check the disk for seed data
        if (!data && process.env.NEXT_RUNTIME !== 'edge') {
            try {
                if (kind === response_cache_1.IncrementalCacheKind.APP_ROUTE) {
                    const filePath = this.getFilePath(`${key}.body`, response_cache_1.IncrementalCacheKind.APP_ROUTE);
                    const fileData = await this.fs.readFile(filePath);
                    const { mtime } = await this.fs.stat(filePath);
                    const meta = JSON.parse(await this.fs.readFile(filePath.replace(/\.body$/, constants_1.NEXT_META_SUFFIX), 'utf8'));
                    data = {
                        lastModified: mtime.getTime(),
                        value: {
                            kind: response_cache_1.CachedRouteKind.APP_ROUTE,
                            body: fileData,
                            headers: meta.headers,
                            status: meta.status,
                        },
                    };
                }
                else {
                    const filePath = this.getFilePath(kind === response_cache_1.IncrementalCacheKind.FETCH ? key : `${key}.html`, kind);
                    const fileData = await this.fs.readFile(filePath, 'utf8');
                    const { mtime } = await this.fs.stat(filePath);
                    if (kind === response_cache_1.IncrementalCacheKind.FETCH) {
                        const { tags, fetchIdx, fetchUrl } = ctx;
                        if (!this.flushToDisk)
                            return null;
                        const lastModified = mtime.getTime();
                        const parsedData = JSON.parse(fileData);
                        data = {
                            lastModified,
                            value: parsedData,
                        };
                        if (data.value?.kind === response_cache_1.CachedRouteKind.FETCH) {
                            const storedTags = data.value?.tags;
                            // update stored tags if a new one is being added
                            // TODO: remove this when we can send the tags
                            // via header on GET same as SET
                            if (!tags?.every((tag) => storedTags?.includes(tag))) {
                                if (FileSystemCache.debug) {
                                    console.log('FileSystemCache: tags vs storedTags mismatch', tags, storedTags);
                                }
                                await this.set(key, data.value, {
                                    fetchCache: true,
                                    tags,
                                    fetchIdx,
                                    fetchUrl,
                                });
                            }
                        }
                    }
                    else if (kind === response_cache_1.IncrementalCacheKind.APP_PAGE) {
                        // We try to load the metadata file, but if it fails, we don't
                        // error. We also don't load it if this is a fallback.
                        let meta;
                        try {
                            meta = JSON.parse(await this.fs.readFile(filePath.replace(/\.html$/, constants_1.NEXT_META_SUFFIX), 'utf8'));
                        }
                        catch { }
                        let maybeSegmentData;
                        if (meta?.segmentPaths) {
                            // Collect all the segment data for this page.
                            // TODO: To optimize file system reads, we should consider creating
                            // separate cache entries for each segment, rather than storing them
                            // all on the page's entry. Though the behavior is
                            // identical regardless.
                            const segmentData = new Map();
                            maybeSegmentData = segmentData;
                            const segmentsDir = key + constants_1.RSC_SEGMENTS_DIR_SUFFIX;
                            await Promise.all(meta.segmentPaths.map(async (segmentPath) => {
                                const segmentDataFilePath = this.getFilePath(segmentsDir + segmentPath + constants_1.RSC_SEGMENT_SUFFIX, response_cache_1.IncrementalCacheKind.APP_PAGE);
                                try {
                                    segmentData.set(segmentPath, await this.fs.readFile(segmentDataFilePath));
                                }
                                catch {
                                    // This shouldn't happen, but if for some reason we fail to
                                    // load a segment from the filesystem, treat it the same as if
                                    // the segment is dynamic and does not have a prefetch.
                                }
                            }));
                        }
                        let rscData;
                        if (!ctx.isFallback && !ctx.isRoutePPREnabled) {
                            rscData = await this.fs.readFile(this.getFilePath(`${key}${constants_1.RSC_SUFFIX}`, response_cache_1.IncrementalCacheKind.APP_PAGE));
                        }
                        data = {
                            lastModified: mtime.getTime(),
                            value: {
                                kind: response_cache_1.CachedRouteKind.APP_PAGE,
                                html: fileData,
                                rscData,
                                postponed: meta?.postponed,
                                headers: meta?.headers,
                                status: meta?.status,
                                segmentData: maybeSegmentData,
                            },
                        };
                    }
                    else if (kind === response_cache_1.IncrementalCacheKind.PAGES) {
                        let meta;
                        let pageData = {};
                        if (!ctx.isFallback) {
                            pageData = JSON.parse(await this.fs.readFile(this.getFilePath(`${key}${constants_1.NEXT_DATA_SUFFIX}`, response_cache_1.IncrementalCacheKind.PAGES), 'utf8'));
                        }
                        data = {
                            lastModified: mtime.getTime(),
                            value: {
                                kind: response_cache_1.CachedRouteKind.PAGES,
                                html: fileData,
                                pageData,
                                headers: meta?.headers,
                                status: meta?.status,
                            },
                        };
                    }
                    else {
                        throw new Error(`Invariant: Unexpected route kind ${kind} in file system cache.`);
                    }
                }
                if (data) {
                    FileSystemCache.memoryCache?.set(key, data);
                }
            }
            catch {
                return null;
            }
        }
        if (data?.value?.kind === response_cache_1.CachedRouteKind.APP_PAGE ||
            data?.value?.kind === response_cache_1.CachedRouteKind.APP_ROUTE ||
            data?.value?.kind === response_cache_1.CachedRouteKind.PAGES) {
            const tagsHeader = data.value.headers?.[constants_1.NEXT_CACHE_TAGS_HEADER];
            if (typeof tagsHeader === 'string') {
                const cacheTags = tagsHeader.split(',');
                // we trigger a blocking validation if an ISR page
                // had a tag revalidated, if we want to be a background
                // revalidation instead we return data.lastModified = -1
                if (cacheTags.length > 0 &&
                    (0, tags_manifest_external_1.areTagsExpired)(cacheTags, data.lastModified)) {
                    if (FileSystemCache.debug) {
                        console.log('FileSystemCache: expired tags', cacheTags);
                    }
                    return null;
                }
            }
        }
        else if (data?.value?.kind === response_cache_1.CachedRouteKind.FETCH) {
            const combinedTags = ctx.kind === response_cache_1.IncrementalCacheKind.FETCH
                ? [...(ctx.tags || []), ...(ctx.softTags || [])]
                : [];
            // When revalidate tag is called we don't return stale data so it's
            // updated right away.
            if (combinedTags.some((tag) => this.revalidatedTags.includes(tag))) {
                if (FileSystemCache.debug) {
                    console.log('FileSystemCache: was revalidated', combinedTags);
                }
                return null;
            }
            if ((0, tags_manifest_external_1.areTagsExpired)(combinedTags, data.lastModified)) {
                if (FileSystemCache.debug) {
                    console.log('FileSystemCache: expired tags', combinedTags);
                }
                return null;
            }
        }
        return data ?? null;
    }
    async set(key, data, ctx) {
        FileSystemCache.memoryCache?.set(key, {
            value: data,
            lastModified: Date.now(),
        });
        if (FileSystemCache.debug) {
            console.log('FileSystemCache: set', key);
        }
        if (!this.flushToDisk || !data)
            return;
        // Create a new writer that will prepare to write all the files to disk
        // after their containing directory is created.
        const writer = new multi_file_writer_1.MultiFileWriter(this.fs);
        if (data.kind === response_cache_1.CachedRouteKind.APP_ROUTE) {
            const filePath = this.getFilePath(`${key}.body`, response_cache_1.IncrementalCacheKind.APP_ROUTE);
            writer.append(filePath, data.body);
            const meta = {
                headers: data.headers,
                status: data.status,
                postponed: undefined,
                segmentPaths: undefined,
            };
            writer.append(filePath.replace(/\.body$/, constants_1.NEXT_META_SUFFIX), JSON.stringify(meta, null, 2));
        }
        else if (data.kind === response_cache_1.CachedRouteKind.PAGES ||
            data.kind === response_cache_1.CachedRouteKind.APP_PAGE) {
            const isAppPath = data.kind === response_cache_1.CachedRouteKind.APP_PAGE;
            const htmlPath = this.getFilePath(`${key}.html`, isAppPath ? response_cache_1.IncrementalCacheKind.APP_PAGE : response_cache_1.IncrementalCacheKind.PAGES);
            writer.append(htmlPath, data.html);
            // Fallbacks don't generate a data file.
            if (!ctx.fetchCache && !ctx.isFallback && !ctx.isRoutePPREnabled) {
                writer.append(this.getFilePath(`${key}${isAppPath ? constants_1.RSC_SUFFIX : constants_1.NEXT_DATA_SUFFIX}`, isAppPath
                    ? response_cache_1.IncrementalCacheKind.APP_PAGE
                    : response_cache_1.IncrementalCacheKind.PAGES), isAppPath ? data.rscData : JSON.stringify(data.pageData));
            }
            if (data?.kind === response_cache_1.CachedRouteKind.APP_PAGE) {
                let segmentPaths;
                if (data.segmentData) {
                    segmentPaths = [];
                    const segmentsDir = htmlPath.replace(/\.html$/, constants_1.RSC_SEGMENTS_DIR_SUFFIX);
                    for (const [segmentPath, buffer] of data.segmentData) {
                        segmentPaths.push(segmentPath);
                        const segmentDataFilePath = segmentsDir + segmentPath + constants_1.RSC_SEGMENT_SUFFIX;
                        writer.append(segmentDataFilePath, buffer);
                    }
                }
                const meta = {
                    headers: data.headers,
                    status: data.status,
                    postponed: data.postponed,
                    segmentPaths,
                };
                writer.append(htmlPath.replace(/\.html$/, constants_1.NEXT_META_SUFFIX), JSON.stringify(meta));
            }
        }
        else if (data.kind === response_cache_1.CachedRouteKind.FETCH) {
            const filePath = this.getFilePath(key, response_cache_1.IncrementalCacheKind.FETCH);
            writer.append(filePath, JSON.stringify({
                ...data,
                tags: ctx.fetchCache ? ctx.tags : [],
            }));
        }
        // Wait for all FS operations to complete.
        await writer.wait();
    }
    getFilePath(pathname, kind) {
        switch (kind) {
            case response_cache_1.IncrementalCacheKind.FETCH:
                // we store in .next/cache/fetch-cache so it can be persisted
                // across deploys
                return path_1.default.join(this.serverDistDir, '..', 'cache', 'fetch-cache', pathname);
            case response_cache_1.IncrementalCacheKind.PAGES:
                return path_1.default.join(this.serverDistDir, 'pages', pathname);
            case response_cache_1.IncrementalCacheKind.IMAGE:
            case response_cache_1.IncrementalCacheKind.APP_PAGE:
            case response_cache_1.IncrementalCacheKind.APP_ROUTE:
                return path_1.default.join(this.serverDistDir, 'app', pathname);
            default:
                throw new Error(`Unexpected file path kind: ${kind}`);
        }
    }
}
FileSystemCache.debug = !!process.env.NEXT_PRIVATE_DEBUG_CACHE;
exports.default = FileSystemCache;
