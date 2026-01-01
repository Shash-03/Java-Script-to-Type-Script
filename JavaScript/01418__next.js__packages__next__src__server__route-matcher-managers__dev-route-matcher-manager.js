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
exports.DevRouteMatcherManager = void 0;
const route_kind_1 = require("../route-kind");
const default_route_matcher_manager_1 = require("./default-route-matcher-manager");
const path_1 = __importDefault(require("../../shared/lib/isomorphic/path"));
const Log = __importStar(require("../../build/output/log"));
const picocolors_1 = require("../../lib/picocolors");
class DevRouteMatcherManager extends default_route_matcher_manager_1.DefaultRouteMatcherManager {
    constructor(production, ensurer, dir) {
        super();
        this.production = production;
        this.ensurer = ensurer;
        this.dir = dir;
    }
    async test(pathname, options) {
        // Try to find a match within the developer routes.
        const match = await super.match(pathname, options);
        // Return if the match wasn't null. Unlike the implementation of `match`
        // which uses `matchAll` here, this does not call `ensure` on the match
        // found via the development matches.
        return match !== null;
    }
    validate(pathname, matcher, options) {
        const match = super.validate(pathname, matcher, options);
        // If a match was found, check to see if there were any conflicting app or
        // pages files.
        // TODO: maybe expand this to _any_ duplicated routes instead?
        if (match &&
            matcher.duplicated &&
            matcher.duplicated.some((duplicate) => duplicate.definition.kind === route_kind_1.RouteKind.APP_PAGE ||
                duplicate.definition.kind === route_kind_1.RouteKind.APP_ROUTE) &&
            matcher.duplicated.some((duplicate) => duplicate.definition.kind === route_kind_1.RouteKind.PAGES ||
                duplicate.definition.kind === route_kind_1.RouteKind.PAGES_API)) {
            return null;
        }
        return match;
    }
    async *matchAll(pathname, options) {
        // Iterate over the development matches to see if one of them match the
        // request path.
        for await (const developmentMatch of super.matchAll(pathname, options)) {
            // We're here, which means that we haven't seen this match yet, so we
            // should try to ensure it and recompile the production matcher.
            await this.ensurer.ensure(developmentMatch, pathname);
            await this.production.reload();
            // Iterate over the production matches again, this time we should be able
            // to match it against the production matcher unless there's an error.
            for await (const productionMatch of this.production.matchAll(pathname, options)) {
                yield productionMatch;
            }
        }
        // We tried direct matching against the pathname and against all the dynamic
        // paths, so there was no match.
        return null;
    }
    async reload() {
        // Compile the production routes again.
        await this.production.reload();
        // Compile the development routes.
        await super.reload();
        // Check for and warn of any duplicates.
        for (const [pathname, matchers] of Object.entries(this.matchers.duplicates)) {
            // We only want to warn about matchers resolving to the same path if their
            // identities are different.
            const identity = matchers[0].identity;
            if (matchers.slice(1).some((matcher) => matcher.identity !== identity)) {
                continue;
            }
            Log.warn(`Duplicate page detected. ${matchers
                .map((matcher) => (0, picocolors_1.cyan)(path_1.default.relative(this.dir, matcher.definition.filename)))
                .join(' and ')} resolve to ${(0, picocolors_1.cyan)(pathname)}`);
        }
    }
}
exports.DevRouteMatcherManager = DevRouteMatcherManager;
