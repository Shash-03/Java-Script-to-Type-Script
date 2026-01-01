"use strict";
// @target: ES5
// @declaration: true
// @removeComments: false
// @module: commonjs
Object.defineProperty(exports, "__esModule", { value: true });
exports.c1 = void 0;
// @Filename: declFileAccessors_0.ts
/** This is comment for c1*/
class c1 {
    /** getter property*/
    get p3() {
        return 10;
    }
    /** setter property*/
    set p3(/** this is value*/ value) {
    }
    /** private getter property*/
    get pp3() {
        return 10;
    }
    /** private setter property*/
    set pp3(/** this is value*/ value) {
    }
    /** static getter property*/
    static get s3() {
        return 10;
    }
    /** setter property*/
    static set s3(/** this is value*/ value) {
    }
    get nc_p3() {
        return 10;
    }
    set nc_p3(value) {
    }
    get nc_pp3() {
        return 10;
    }
    set nc_pp3(value) {
    }
    static get nc_s3() {
        return "";
    }
    static set nc_s3(value) {
    }
    // Only getter property
    get onlyGetter() {
        return 10;
    }
    // Only setter property
    set onlySetter(value) {
    }
}
exports.c1 = c1;
// @Filename: declFileAccessors_1.ts
/** This is comment for c2 - the global class*/
class c2 {
    /** getter property*/
    get p3() {
        return 10;
    }
    /** setter property*/
    set p3(/** this is value*/ value) {
    }
    /** private getter property*/
    get pp3() {
        return 10;
    }
    /** private setter property*/
    set pp3(/** this is value*/ value) {
    }
    /** static getter property*/
    static get s3() {
        return 10;
    }
    /** setter property*/
    static set s3(/** this is value*/ value) {
    }
    get nc_p3() {
        return 10;
    }
    set nc_p3(value) {
    }
    get nc_pp3() {
        return 10;
    }
    set nc_pp3(value) {
    }
    static get nc_s3() {
        return "";
    }
    static set nc_s3(value) {
    }
    // Only getter property
    get onlyGetter() {
        return 10;
    }
    // Only setter property
    set onlySetter(value) {
    }
}
