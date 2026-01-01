"use strict";
// Copyright 2018-2025 the Deno authors. MIT license.
// Copyright Joyent, Inc. and Node.js contributors. All rights reserved. MIT license.
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _X509Certificate_handle;
Object.defineProperty(exports, "__esModule", { value: true });
exports.X509Certificate = void 0;
// TODO(petamoriken): enable prefer-primordials for node polyfills
// deno-lint-ignore-file prefer-primordials
const ops_1 = require("ext:core/ops");
const keys_ts_1 = require("ext:deno_node/internal/crypto/keys.ts");
const node_buffer_1 = require("node:buffer");
const errors_ts_1 = require("ext:deno_node/internal/errors.ts");
const types_ts_1 = require("ext:deno_node/internal/util/types.ts");
const validators_mjs_1 = require("ext:deno_node/internal/validators.mjs");
const _utils_ts_1 = require("ext:deno_node/_utils.ts");
const node_util_1 = require("node:util");
const util_mjs_1 = require("ext:deno_node/internal/util.mjs");
class X509Certificate {
    constructor(buffer) {
        _X509Certificate_handle.set(this, void 0);
        if (typeof buffer === "string") {
            buffer = node_buffer_1.Buffer.from(buffer);
        }
        if (!(0, types_ts_1.isArrayBufferView)(buffer)) {
            throw new errors_ts_1.ERR_INVALID_ARG_TYPE("buffer", ["string", "Buffer", "TypedArray", "DataView"], buffer);
        }
        __classPrivateFieldSet(this, _X509Certificate_handle, (0, ops_1.op_node_x509_parse)(buffer), "f");
    }
    [(_X509Certificate_handle = new WeakMap(), util_mjs_1.customInspectSymbol)](depth, options) {
        if (depth < 0) {
            return this;
        }
        const opts = {
            ...options,
            depth: options.depth == null ? null : options.depth - 1,
        };
        return `X509Certificate ${(0, node_util_1.inspect)({
            subject: this.subject,
            subjectAltName: this.subjectAltName,
            issuer: this.issuer,
            // TODO(Tango992): replace with the actual value once implemented
            infoAccess: undefined,
            validFrom: this.validFrom,
            validTo: this.validTo,
            validFromDate: this.validFromDate,
            validToDate: this.validToDate,
            fingerprint: this.fingerprint,
            fingerprint256: this.fingerprint256,
            fingerprint512: this.fingerprint512,
            keyUsage: this.keyUsage,
            serialNumber: this.serialNumber,
        }, opts)}`;
    }
    get ca() {
        return (0, ops_1.op_node_x509_ca)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    checkEmail(email, _options) {
        (0, validators_mjs_1.validateString)(email, "email");
        if ((0, ops_1.op_node_x509_check_email)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"), email)) {
            return email;
        }
    }
    checkHost(name, _options) {
        (0, validators_mjs_1.validateString)(name, "name");
        if ((0, ops_1.op_node_x509_check_host)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"), name)) {
            return name;
        }
    }
    checkIP(_ip) {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.checkIP");
    }
    checkIssued(_otherCert) {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.checkIssued");
    }
    checkPrivateKey(_privateKey) {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.checkPrivateKey");
    }
    get fingerprint() {
        return (0, ops_1.op_node_x509_fingerprint)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get fingerprint256() {
        return (0, ops_1.op_node_x509_fingerprint256)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get fingerprint512() {
        return (0, ops_1.op_node_x509_fingerprint512)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get infoAccess() {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.infoAccess");
        return "";
    }
    get issuer() {
        return (0, ops_1.op_node_x509_get_issuer)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get issuerCertificate() {
        return undefined;
    }
    get keyUsage() {
        const flags = (0, ops_1.op_node_x509_key_usage)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
        if (flags === 0)
            return undefined;
        const result = [];
        if (flags & 0x01)
            result.push("DigitalSignature");
        if (flags >> 1 & 0x01)
            result.push("NonRepudiation");
        if (flags >> 2 & 0x01)
            result.push("KeyEncipherment");
        if (flags >> 3 & 0x01)
            result.push("DataEncipherment");
        if (flags >> 4 & 0x01)
            result.push("KeyAgreement");
        if (flags >> 5 & 0x01)
            result.push("KeyCertSign");
        if (flags >> 6 & 0x01)
            result.push("CRLSign");
        if (flags >> 7 & 0x01)
            result.push("EncipherOnly");
        if (flags >> 8 & 0x01)
            result.push("DecipherOnly");
        return result;
    }
    get publicKey() {
        const handle = (0, ops_1.op_node_x509_public_key)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
        return new keys_ts_1.PublicKeyObject(handle);
    }
    get raw() {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.raw");
        return {};
    }
    get serialNumber() {
        return (0, ops_1.op_node_x509_get_serial_number)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get subject() {
        return (0, ops_1.op_node_x509_get_subject)(__classPrivateFieldGet(this, _X509Certificate_handle, "f")) || undefined;
    }
    get subjectAltName() {
        return undefined;
    }
    toJSON() {
        return this.toString();
    }
    toLegacyObject() {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.toLegacyObject");
    }
    toString() {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.toString");
    }
    get validFrom() {
        return (0, ops_1.op_node_x509_get_valid_from)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get validFromDate() {
        return new Date(this.validFrom);
    }
    get validTo() {
        return (0, ops_1.op_node_x509_get_valid_to)(__classPrivateFieldGet(this, _X509Certificate_handle, "f"));
    }
    get validToDate() {
        return new Date(this.validTo);
    }
    verify(_publicKey) {
        (0, _utils_ts_1.notImplemented)("crypto.X509Certificate.prototype.verify");
    }
}
exports.X509Certificate = X509Certificate;
exports.default = {
    X509Certificate,
};
