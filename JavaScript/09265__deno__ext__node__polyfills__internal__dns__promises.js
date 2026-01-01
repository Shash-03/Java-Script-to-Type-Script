"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Copyright Joyent, Inc. and other Node contributors.
//
// Permission is hereby granted, free of charge, to any person obtaining a
// copy of this software and associated documentation files (the
// "Software"), to deal in the Software without restriction, including
// without limitation the rights to use, copy, modify, merge, publish,
// distribute, sublicense, and/or sell copies of the Software, and to permit
// persons to whom the Software is furnished to do so, subject to the
// following conditions:
//
// The above copyright notice and this permission notice shall be included
// in all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
// USE OR OTHER DEALINGS IN THE SOFTWARE.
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
exports.Resolver = void 0;
exports.lookup = lookup;
exports.lookupService = lookupService;
exports.getServers = getServers;
exports.resolveAny = resolveAny;
exports.resolve4 = resolve4;
exports.resolve6 = resolve6;
exports.resolveCaa = resolveCaa;
exports.resolveCname = resolveCname;
exports.resolveMx = resolveMx;
exports.resolveNs = resolveNs;
exports.resolveTxt = resolveTxt;
exports.resolveSrv = resolveSrv;
exports.resolvePtr = resolvePtr;
exports.resolveNaptr = resolveNaptr;
exports.resolveSoa = resolveSoa;
exports.reverse = reverse;
exports.resolve = resolve;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const net_ts_1 = require("ext:deno_node/internal/net.ts");
const utils_ts_1 = require("ext:deno_node/internal/dns/utils.ts");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const cares_wrap_ts_1 = __importStar(require("ext:deno_node/internal_binding/cares_wrap.ts"));
const node_punycode_1 = require("node:punycode");
function onlookup(err, addresses) {
    if (err) {
        this.reject((0, errors_ts_1.dnsException)(err, "getaddrinfo", this.hostname));
        return;
    }
    const family = this.family || (0, net_ts_1.isIP)(addresses[0]);
    this.resolve({ address: addresses[0], family });
}
function onlookupall(err, addresses) {
    if (err) {
        this.reject((0, errors_ts_1.dnsException)(err, "getaddrinfo", this.hostname));
        return;
    }
    const family = this.family;
    const parsedAddresses = [];
    for (let i = 0; i < addresses.length; i++) {
        const address = addresses[i];
        parsedAddresses[i] = {
            address,
            family: family ? family : (0, net_ts_1.isIP)(address),
        };
    }
    this.resolve(parsedAddresses);
}
function createLookupPromise(family, hostname, all, hints, verbatim) {
    return new Promise((resolve, reject) => {
        if (!hostname) {
            (0, utils_ts_1.emitInvalidHostnameWarning)(hostname);
            resolve(all ? [] : { address: null, family: family === 6 ? 6 : 4 });
            return;
        }
        const matchedFamily = (0, net_ts_1.isIP)(hostname);
        if (matchedFamily !== 0) {
            const result = { address: hostname, family: matchedFamily };
            resolve(all ? [result] : result);
            return;
        }
        const req = new cares_wrap_ts_1.GetAddrInfoReqWrap();
        req.family = family;
        req.hostname = hostname;
        req.oncomplete = all ? onlookupall : onlookup;
        req.resolve = resolve;
        req.reject = reject;
        const err = cares_wrap_ts_1.default.getaddrinfo(req, (0, node_punycode_1.toASCII)(hostname), family, hints, verbatim ? cares_wrap_ts_1.default.DNS_ORDER_VERBATIM : cares_wrap_ts_1.default.DNS_ORDER_IPV4_FIRST);
        if (err) {
            reject((0, errors_ts_1.dnsException)(err, "getaddrinfo", hostname));
        }
    });
}
const validFamilies = [0, 4, 6];
function lookup(hostname, options) {
    let hints = 0;
    let family = 0;
    let all = false;
    let verbatim = (0, utils_ts_1.getDefaultVerbatim)();
    // Parse arguments
    if (hostname) {
        (0, validators_mjs_1.validateString)(hostname, "hostname");
    }
    if ((0, utils_ts_1.isFamily)(options)) {
        (0, validators_mjs_1.validateOneOf)(options, "family", validFamilies);
        family = options;
    }
    else if (!(0, utils_ts_1.isLookupOptions)(options)) {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("options", ["integer", "object"], options);
    }
    else {
        if (options?.hints != null) {
            (0, validators_mjs_1.validateNumber)(options.hints, "options.hints");
            hints = options.hints >>> 0;
            (0, utils_ts_1.validateHints)(hints);
        }
        if (options?.family != null) {
            // Accept both numeric (0, 4, 6) and string ('IPv4', 'IPv6') family values
            // to match Node.js behavior
            switch (options.family) {
                case "IPv4":
                    family = 4;
                    break;
                case "IPv6":
                    family = 6;
                    break;
                default:
                    (0, validators_mjs_1.validateOneOf)(options.family, "options.family", validFamilies);
                    family = options.family;
            }
        }
        if (options?.all != null) {
            (0, validators_mjs_1.validateBoolean)(options.all, "options.all");
            all = options.all;
        }
        if (options?.verbatim != null) {
            (0, validators_mjs_1.validateBoolean)(options.verbatim, "options.verbatim");
            verbatim = options.verbatim;
        }
    }
    return createLookupPromise(family, hostname, all, hints, verbatim);
}
function onresolve(err, records, ttls) {
    if (err) {
        this.reject((0, errors_ts_1.dnsException)(err, this.bindingName, this.hostname));
        return;
    }
    const parsedRecords = ttls && this.ttl
        ? records.map((address, index) => ({
            address,
            ttl: ttls[index],
        }))
        : records;
    this.resolve(parsedRecords);
}
function onlookupservice(err, hostname, service) {
    if (err) {
        this.reject((0, errors_ts_1.handleDnsError)(err, "getnameinfo", this.address));
        return;
    }
    this.resolve({ hostname: hostname, service: service });
}
function createLookupServicePromise(address, port) {
    return new Promise((resolve, reject) => {
        const req = new cares_wrap_ts_1.GetNameInfoReqWrap();
        req.address = address;
        req.port = port;
        req.oncomplete = onlookupservice;
        req.resolve = resolve;
        req.reject = reject;
        const errCode = cares_wrap_ts_1.default.getnameinfo(req, address, port);
        if (errCode) {
            reject((0, errors_ts_1.dnsException)(errCode, "getnameinfo", address));
        }
    });
}
function lookupService(address, port) {
    if (arguments.length !== 2) {
        throw new errors_ts_1.ERR_MISSING_ARGS("address", "port");
    }
    if ((0, net_ts_1.isIP)(address) === 0) {
        throw new errors_ts_1.ERR_INVALID_ARG_VALUE("address", address);
    }
    port = (0, validators_mjs_1.validatePort)(port);
    return createLookupServicePromise(address, port);
}
function createResolverPromise(resolver, bindingName, hostname, ttl) {
    return new Promise((resolve, reject) => {
        const req = new cares_wrap_ts_1.QueryReqWrap();
        req.bindingName = bindingName;
        req.hostname = hostname;
        req.oncomplete = onresolve;
        req.resolve = resolve;
        req.reject = reject;
        req.ttl = ttl;
        const err = resolver._handle[bindingName](req, (0, node_punycode_1.toASCII)(hostname));
        if (err) {
            reject((0, errors_ts_1.dnsException)(err, bindingName, hostname));
        }
    });
}
function resolver(bindingName) {
    function query(name, options) {
        (0, validators_mjs_1.validateString)(name, "name");
        const ttl = !!(options && options.ttl);
        return createResolverPromise(this, bindingName, name, ttl);
    }
    Object.defineProperty(query, "name", { value: bindingName });
    return query;
}
const resolveMap = Object.create(null);
class Resolver extends utils_ts_1.Resolver {
}
exports.Resolver = Resolver;
Resolver.prototype.resolveAny = resolveMap.ANY = resolver("queryAny");
Resolver.prototype.resolve4 = resolveMap.A = resolver("queryA");
Resolver.prototype.resolve6 = resolveMap.AAAA = resolver("queryAaaa");
Resolver.prototype.resolveCaa = resolveMap.CAA = resolver("queryCaa");
Resolver.prototype.resolveCname = resolveMap.CNAME = resolver("queryCname");
Resolver.prototype.resolveMx = resolveMap.MX = resolver("queryMx");
Resolver.prototype.resolveNs = resolveMap.NS = resolver("queryNs");
Resolver.prototype.resolveTxt = resolveMap.TXT = resolver("queryTxt");
Resolver.prototype.resolveSrv = resolveMap.SRV = resolver("querySrv");
Resolver.prototype.resolvePtr = resolveMap.PTR = resolver("queryPtr");
Resolver.prototype.resolveNaptr = resolveMap.NAPTR = resolver("queryNaptr");
Resolver.prototype.resolveSoa = resolveMap.SOA = resolver("querySoa");
Resolver.prototype.reverse = resolver("getHostByAddr");
Resolver.prototype.resolve = _resolve;
function _resolve(hostname, rrtype) {
    let resolver;
    if (typeof hostname !== "string") {
        throw new errors_ts_1.ERR_INVALID_ARG_TYPE("name", "string", hostname);
    }
    if (rrtype !== undefined) {
        (0, validators_mjs_1.validateString)(rrtype, "rrtype");
        resolver = resolveMap[rrtype];
        if (typeof resolver !== "function") {
            throw new errors_ts_1.ERR_INVALID_ARG_VALUE("rrtype", rrtype);
        }
    }
    else {
        resolver = resolveMap.A;
    }
    return Reflect.apply(resolver, this, [hostname]);
}
// The Node implementation uses `bindDefaultResolver` to set the follow methods
// on `module.exports` bound to the current `defaultResolver`. We don't have
// the same ability in ESM but can simulate this (at some cost) by explicitly
// exporting these methods which dynamically bind to the default resolver when
// called.
function getServers() {
    return Resolver.prototype.getServers.bind((0, utils_ts_1.getDefaultResolver)())();
}
function resolveAny(hostname) {
    return Resolver.prototype.resolveAny.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolve4(hostname, options) {
    return Resolver.prototype.resolve4.bind((0, utils_ts_1.getDefaultResolver)())(hostname, options);
}
function resolve6(hostname, options) {
    return Resolver.prototype.resolve6.bind((0, utils_ts_1.getDefaultResolver)())(hostname, options);
}
function resolveCaa(hostname) {
    return Resolver.prototype.resolveCaa.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveCname(hostname) {
    return Resolver.prototype.resolveCname.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveMx(hostname) {
    return Resolver.prototype.resolveMx.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveNs(hostname) {
    return Resolver.prototype.resolveNs.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveTxt(hostname) {
    return Resolver.prototype.resolveTxt.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveSrv(hostname) {
    return Resolver.prototype.resolveSrv.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolvePtr(hostname) {
    return Resolver.prototype.resolvePtr.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveNaptr(hostname) {
    return Resolver.prototype.resolveNaptr.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function resolveSoa(hostname) {
    return Resolver.prototype.resolveSoa.bind((0, utils_ts_1.getDefaultResolver)())(hostname);
}
function reverse(ip) {
    return Resolver.prototype.reverse.bind((0, utils_ts_1.getDefaultResolver)())(ip);
}
function resolve(hostname, rrtype) {
    return Resolver.prototype.resolve.bind((0, utils_ts_1.getDefaultResolver)())(hostname, rrtype);
}
exports.default = {
    lookup,
    lookupService,
    Resolver,
    getServers,
    resolveAny,
    resolve4,
    resolve6,
    resolveCaa,
    resolveCname,
    resolveMx,
    resolveNs,
    resolveTxt,
    resolveSrv,
    resolvePtr,
    resolveNaptr,
    resolveSoa,
    resolve,
    reverse,
};
