"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenGraphMetadata = OpenGraphMetadata;
exports.TwitterMetadata = TwitterMetadata;
exports.AppLinksMeta = AppLinksMeta;
const meta_1 = require("./meta");
function OpenGraphMetadata({ openGraph, }) {
    if (!openGraph) {
        return null;
    }
    let typedOpenGraph;
    if ('type' in openGraph) {
        const openGraphType = openGraph.type;
        switch (openGraphType) {
            case 'website':
                typedOpenGraph = [(0, meta_1.Meta)({ property: 'og:type', content: 'website' })];
                break;
            case 'article':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'article' }),
                    (0, meta_1.Meta)({
                        property: 'article:published_time',
                        content: openGraph.publishedTime?.toString(),
                    }),
                    (0, meta_1.Meta)({
                        property: 'article:modified_time',
                        content: openGraph.modifiedTime?.toString(),
                    }),
                    (0, meta_1.Meta)({
                        property: 'article:expiration_time',
                        content: openGraph.expirationTime?.toString(),
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'article:author',
                        contents: openGraph.authors,
                    }),
                    (0, meta_1.Meta)({ property: 'article:section', content: openGraph.section }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'article:tag',
                        contents: openGraph.tags,
                    }),
                ];
                break;
            case 'book':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'book' }),
                    (0, meta_1.Meta)({ property: 'book:isbn', content: openGraph.isbn }),
                    (0, meta_1.Meta)({
                        property: 'book:release_date',
                        content: openGraph.releaseDate,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'book:author',
                        contents: openGraph.authors,
                    }),
                    (0, meta_1.MultiMeta)({ propertyPrefix: 'book:tag', contents: openGraph.tags }),
                ];
                break;
            case 'profile':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'profile' }),
                    (0, meta_1.Meta)({
                        property: 'profile:first_name',
                        content: openGraph.firstName,
                    }),
                    (0, meta_1.Meta)({ property: 'profile:last_name', content: openGraph.lastName }),
                    (0, meta_1.Meta)({ property: 'profile:username', content: openGraph.username }),
                    (0, meta_1.Meta)({ property: 'profile:gender', content: openGraph.gender }),
                ];
                break;
            case 'music.song':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'music.song' }),
                    (0, meta_1.Meta)({
                        property: 'music:duration',
                        content: openGraph.duration?.toString(),
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:album',
                        contents: openGraph.albums,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:musician',
                        contents: openGraph.musicians,
                    }),
                ];
                break;
            case 'music.album':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'music.album' }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:song',
                        contents: openGraph.songs,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:musician',
                        contents: openGraph.musicians,
                    }),
                    (0, meta_1.Meta)({
                        property: 'music:release_date',
                        content: openGraph.releaseDate,
                    }),
                ];
                break;
            case 'music.playlist':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'music.playlist' }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:song',
                        contents: openGraph.songs,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:creator',
                        contents: openGraph.creators,
                    }),
                ];
                break;
            case 'music.radio_station':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'music.radio_station' }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'music:creator',
                        contents: openGraph.creators,
                    }),
                ];
                break;
            case 'video.movie':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'video.movie' }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'video:actor',
                        contents: openGraph.actors,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'video:director',
                        contents: openGraph.directors,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'video:writer',
                        contents: openGraph.writers,
                    }),
                    (0, meta_1.Meta)({ property: 'video:duration', content: openGraph.duration }),
                    (0, meta_1.Meta)({
                        property: 'video:release_date',
                        content: openGraph.releaseDate,
                    }),
                    (0, meta_1.MultiMeta)({ propertyPrefix: 'video:tag', contents: openGraph.tags }),
                ];
                break;
            case 'video.episode':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'video.episode' }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'video:actor',
                        contents: openGraph.actors,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'video:director',
                        contents: openGraph.directors,
                    }),
                    (0, meta_1.MultiMeta)({
                        propertyPrefix: 'video:writer',
                        contents: openGraph.writers,
                    }),
                    (0, meta_1.Meta)({ property: 'video:duration', content: openGraph.duration }),
                    (0, meta_1.Meta)({
                        property: 'video:release_date',
                        content: openGraph.releaseDate,
                    }),
                    (0, meta_1.MultiMeta)({ propertyPrefix: 'video:tag', contents: openGraph.tags }),
                    (0, meta_1.Meta)({ property: 'video:series', content: openGraph.series }),
                ];
                break;
            case 'video.tv_show':
                typedOpenGraph = [
                    (0, meta_1.Meta)({ property: 'og:type', content: 'video.tv_show' }),
                ];
                break;
            case 'video.other':
                typedOpenGraph = [(0, meta_1.Meta)({ property: 'og:type', content: 'video.other' })];
                break;
            default:
                const _exhaustiveCheck = openGraphType;
                throw new Error(`Invalid OpenGraph type: ${_exhaustiveCheck}`);
        }
    }
    return (0, meta_1.MetaFilter)([
        (0, meta_1.Meta)({ property: 'og:determiner', content: openGraph.determiner }),
        (0, meta_1.Meta)({ property: 'og:title', content: openGraph.title?.absolute }),
        (0, meta_1.Meta)({ property: 'og:description', content: openGraph.description }),
        (0, meta_1.Meta)({ property: 'og:url', content: openGraph.url?.toString() }),
        (0, meta_1.Meta)({ property: 'og:site_name', content: openGraph.siteName }),
        (0, meta_1.Meta)({ property: 'og:locale', content: openGraph.locale }),
        (0, meta_1.Meta)({ property: 'og:country_name', content: openGraph.countryName }),
        (0, meta_1.Meta)({ property: 'og:ttl', content: openGraph.ttl?.toString() }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'og:image', contents: openGraph.images }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'og:video', contents: openGraph.videos }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'og:audio', contents: openGraph.audio }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'og:email', contents: openGraph.emails }),
        (0, meta_1.MultiMeta)({
            propertyPrefix: 'og:phone_number',
            contents: openGraph.phoneNumbers,
        }),
        (0, meta_1.MultiMeta)({
            propertyPrefix: 'og:fax_number',
            contents: openGraph.faxNumbers,
        }),
        (0, meta_1.MultiMeta)({
            propertyPrefix: 'og:locale:alternate',
            contents: openGraph.alternateLocale,
        }),
        ...(typedOpenGraph ? typedOpenGraph : []),
    ]);
}
function TwitterAppItem({ app, type, }) {
    return [
        (0, meta_1.Meta)({ name: `twitter:app:name:${type}`, content: app.name }),
        (0, meta_1.Meta)({ name: `twitter:app:id:${type}`, content: app.id[type] }),
        (0, meta_1.Meta)({
            name: `twitter:app:url:${type}`,
            content: app.url?.[type]?.toString(),
        }),
    ];
}
function TwitterMetadata({ twitter, }) {
    if (!twitter)
        return null;
    const { card } = twitter;
    return (0, meta_1.MetaFilter)([
        (0, meta_1.Meta)({ name: 'twitter:card', content: card }),
        (0, meta_1.Meta)({ name: 'twitter:site', content: twitter.site }),
        (0, meta_1.Meta)({ name: 'twitter:site:id', content: twitter.siteId }),
        (0, meta_1.Meta)({ name: 'twitter:creator', content: twitter.creator }),
        (0, meta_1.Meta)({ name: 'twitter:creator:id', content: twitter.creatorId }),
        (0, meta_1.Meta)({ name: 'twitter:title', content: twitter.title?.absolute }),
        (0, meta_1.Meta)({ name: 'twitter:description', content: twitter.description }),
        (0, meta_1.MultiMeta)({ namePrefix: 'twitter:image', contents: twitter.images }),
        ...(card === 'player'
            ? twitter.players.flatMap((player) => [
                (0, meta_1.Meta)({
                    name: 'twitter:player',
                    content: player.playerUrl.toString(),
                }),
                (0, meta_1.Meta)({
                    name: 'twitter:player:stream',
                    content: player.streamUrl.toString(),
                }),
                (0, meta_1.Meta)({ name: 'twitter:player:width', content: player.width }),
                (0, meta_1.Meta)({ name: 'twitter:player:height', content: player.height }),
            ])
            : []),
        ...(card === 'app'
            ? [
                TwitterAppItem({ app: twitter.app, type: 'iphone' }),
                TwitterAppItem({ app: twitter.app, type: 'ipad' }),
                TwitterAppItem({ app: twitter.app, type: 'googleplay' }),
            ]
            : []),
    ]);
}
function AppLinksMeta({ appLinks, }) {
    if (!appLinks)
        return null;
    return (0, meta_1.MetaFilter)([
        (0, meta_1.MultiMeta)({ propertyPrefix: 'al:ios', contents: appLinks.ios }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'al:iphone', contents: appLinks.iphone }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'al:ipad', contents: appLinks.ipad }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'al:android', contents: appLinks.android }),
        (0, meta_1.MultiMeta)({
            propertyPrefix: 'al:windows_phone',
            contents: appLinks.windows_phone,
        }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'al:windows', contents: appLinks.windows }),
        (0, meta_1.MultiMeta)({
            propertyPrefix: 'al:windows_universal',
            contents: appLinks.windows_universal,
        }),
        (0, meta_1.MultiMeta)({ propertyPrefix: 'al:web', contents: appLinks.web }),
    ]);
}
