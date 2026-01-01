"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseAppRouteSegment = parseAppRouteSegment;
exports.isNormalizedAppRoute = isNormalizedAppRoute;
exports.isInterceptionAppRoute = isInterceptionAppRoute;
exports.parseAppRoute = parseAppRoute;
const invariant_error_1 = require("../../invariant-error");
const get_segment_param_1 = require("../utils/get-segment-param");
const interception_routes_1 = require("../utils/interception-routes");
function parseAppRouteSegment(segment) {
    if (segment === '') {
        return null;
    }
    // Check if the segment starts with an interception marker
    const interceptionMarker = interception_routes_1.INTERCEPTION_ROUTE_MARKERS.find((m) => segment.startsWith(m));
    const param = (0, get_segment_param_1.getSegmentParam)(segment);
    if (param) {
        return {
            type: 'dynamic',
            name: segment,
            param,
            interceptionMarker,
        };
    }
    else if (segment.startsWith('(') && segment.endsWith(')')) {
        return {
            type: 'route-group',
            name: segment,
            interceptionMarker,
        };
    }
    else if (segment.startsWith('@')) {
        return {
            type: 'parallel-route',
            name: segment,
            interceptionMarker,
        };
    }
    else {
        return {
            type: 'static',
            name: segment,
            interceptionMarker,
        };
    }
}
function isNormalizedAppRoute(route) {
    return route.normalized;
}
function isInterceptionAppRoute(route) {
    return (route.interceptionMarker !== undefined &&
        route.interceptingRoute !== undefined &&
        route.interceptedRoute !== undefined);
}
function parseAppRoute(pathname, normalized) {
    const pathnameSegments = pathname.split('/').filter(Boolean);
    // Build segments array with static and dynamic segments
    const segments = [];
    // Parse if this is an interception route.
    let interceptionMarker;
    let interceptingRoute;
    let interceptedRoute;
    for (const segment of pathnameSegments) {
        // Parse the segment into an AppSegment.
        const appSegment = parseAppRouteSegment(segment);
        if (!appSegment) {
            continue;
        }
        if (normalized &&
            (appSegment.type === 'route-group' ||
                appSegment.type === 'parallel-route')) {
            throw new invariant_error_1.InvariantError(`${pathname} is being parsed as a normalized route, but it has a route group or parallel route segment.`);
        }
        segments.push(appSegment);
        if (appSegment.interceptionMarker) {
            const parts = pathname.split(appSegment.interceptionMarker);
            if (parts.length !== 2) {
                throw new Error(`Invalid interception route: ${pathname}`);
            }
            interceptingRoute = normalized
                ? parseAppRoute(parts[0], true)
                : parseAppRoute(parts[0], false);
            interceptedRoute = normalized
                ? parseAppRoute(parts[1], true)
                : parseAppRoute(parts[1], false);
            interceptionMarker = appSegment.interceptionMarker;
        }
    }
    const dynamicSegments = segments.filter((segment) => segment.type === 'dynamic');
    return {
        normalized,
        pathname,
        segments,
        dynamicSegments,
        interceptionMarker,
        interceptingRoute,
        interceptedRoute,
    };
}
