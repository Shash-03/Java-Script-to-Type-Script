"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const get_body_parser_options_util_1 = require("../../../adapters/utils/get-body-parser-options.util");
describe('getBodyParserOptions', () => {
    describe('when rawBody is false', () => {
        it('should return empty options when no options provided', () => {
            const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(false);
            (0, chai_1.expect)(result).to.deep.equal({});
        });
        it('should return provided options unchanged', () => {
            const options = { limit: '10mb', inflate: true };
            const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(false, options);
            (0, chai_1.expect)(result).to.deep.equal(options);
        });
        it('should not include verify function', () => {
            const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(false);
            (0, chai_1.expect)(result).to.not.have.property('verify');
        });
    });
    describe('when rawBody is true', () => {
        it('should include verify function in options', () => {
            const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(true);
            (0, chai_1.expect)(result).to.have.property('verify');
            (0, chai_1.expect)(result.verify).to.be.a('function');
        });
        it('should merge verify with existing options', () => {
            const options = { limit: '10mb' };
            const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(true, options);
            (0, chai_1.expect)(result.limit).to.equal('10mb');
            (0, chai_1.expect)(result.verify).to.be.a('function');
        });
        describe('verify function (rawBodyParser)', () => {
            it('should assign buffer to req.rawBody when buffer is a Buffer', () => {
                const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(true);
                const req = {};
                const res = {};
                const buffer = Buffer.from('test data');
                const returnValue = result.verify(req, res, buffer);
                (0, chai_1.expect)(req.rawBody).to.equal(buffer);
                (0, chai_1.expect)(returnValue).to.be.true;
            });
            it('should not assign rawBody when buffer is not a Buffer', () => {
                const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(true);
                const req = {};
                const res = {};
                const notBuffer = 'not a buffer';
                const returnValue = result.verify(req, res, notBuffer);
                (0, chai_1.expect)(req.rawBody).to.be.undefined;
                (0, chai_1.expect)(returnValue).to.be.true;
            });
            it('should always return true', () => {
                const result = (0, get_body_parser_options_util_1.getBodyParserOptions)(true);
                const req = {};
                const res = {};
                (0, chai_1.expect)(result.verify(req, res, Buffer.from(''))).to.be.true;
                (0, chai_1.expect)(result.verify(req, res, null)).to.be.true;
            });
        });
    });
});
