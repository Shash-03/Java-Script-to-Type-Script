"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLocaleRedirect = getLocaleRedirect;
const accept_header_1 = require("../../../server/accept-header");
const denormalize_page_path_1 = require("../page-path/denormalize-page-path");
const detect_domain_locale_1 = require("./detect-domain-locale");
const format_url_1 = require("../router/utils/format-url");
const get_cookie_parser_1 = require("../../../server/api-utils/get-cookie-parser");
function getLocaleFromCookie(i18n, headers = {}) {
    const nextLocale = (0, get_cookie_parser_1.getCookieParser)(headers || {})()?.NEXT_LOCALE?.toLowerCase();
    return nextLocale
        ? i18n.locales.find((locale) => nextLocale === locale.toLowerCase())
        : undefined;
}
function detectLocale({ i18n, headers, domainLocale, preferredLocale, pathLocale, }) {
    return (pathLocale ||
        domainLocale?.defaultLocale ||
        getLocaleFromCookie(i18n, headers) ||
        preferredLocale ||
        i18n.defaultLocale);
}
function getAcceptPreferredLocale(i18n, headers) {
    if (headers?.['accept-language'] &&
        !Array.isArray(headers['accept-language'])) {
        try {
            return (0, accept_header_1.acceptLanguage)(headers['accept-language'], i18n.locales);
        }
        catch (err) { }
    }
}
function getLocaleRedirect({ defaultLocale, domainLocale, pathLocale, headers, nextConfig, urlParsed, }) {
    if (nextConfig.i18n &&
        nextConfig.i18n.localeDetection !== false &&
        (0, denormalize_page_path_1.denormalizePagePath)(urlParsed.pathname) === '/') {
        const preferredLocale = getAcceptPreferredLocale(nextConfig.i18n, headers);
        const detectedLocale = detectLocale({
            i18n: nextConfig.i18n,
            preferredLocale,
            headers,
            pathLocale,
            domainLocale,
        });
        const preferredDomain = (0, detect_domain_locale_1.detectDomainLocale)(nextConfig.i18n.domains, undefined, preferredLocale);
        if (domainLocale && preferredDomain) {
            const isPDomain = preferredDomain.domain === domainLocale.domain;
            const isPLocale = preferredDomain.defaultLocale === preferredLocale;
            if (!isPDomain || !isPLocale) {
                const scheme = `http${preferredDomain.http ? '' : 's'}`;
                const rlocale = isPLocale ? '' : preferredLocale;
                return `${scheme}://${preferredDomain.domain}/${rlocale}`;
            }
        }
        if (detectedLocale.toLowerCase() !== defaultLocale.toLowerCase()) {
            return (0, format_url_1.formatUrl)({
                ...urlParsed,
                pathname: `${nextConfig.basePath || ''}/${detectedLocale}${nextConfig.trailingSlash ? '/' : ''}`,
            });
        }
    }
}
