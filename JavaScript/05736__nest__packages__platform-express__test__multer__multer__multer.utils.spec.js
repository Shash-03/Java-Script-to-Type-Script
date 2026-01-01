"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const chai_1 = require("chai");
const multer_constants_1 = require("../../../multer/multer/multer.constants");
const multer_utils_1 = require("../../../multer/multer/multer.utils");
describe('transformException', () => {
    describe('if error does not exist', () => {
        it('should behave as identity', () => {
            const err = undefined;
            (0, chai_1.expect)((0, multer_utils_1.transformException)(err)).to.be.eq(err);
        });
    });
    describe('if error is instance of HttpException', () => {
        it('should behave as identity', () => {
            const err = new common_1.HttpException('response', 500);
            (0, chai_1.expect)((0, multer_utils_1.transformException)(err)).to.be.eq(err);
        });
    });
    describe('if error exists and is not instance of HttpException', () => {
        describe('and is LIMIT_FILE_SIZE exception', () => {
            it('should return "PayloadTooLargeException"', () => {
                const err = { message: multer_constants_1.multerExceptions.LIMIT_FILE_SIZE };
                (0, chai_1.expect)((0, multer_utils_1.transformException)(err)).to.be.instanceof(common_1.PayloadTooLargeException);
            });
        });
        describe('and is multer exception but not a LIMIT_FILE_SIZE', () => {
            it('should return "BadRequestException"', () => {
                const err = { message: multer_constants_1.multerExceptions.LIMIT_FIELD_KEY };
                (0, chai_1.expect)((0, multer_utils_1.transformException)(err)).to.be.instanceof(common_1.BadRequestException);
            });
        });
        describe('and is busboy/multipart exception', () => {
            it('should return "BadRequestException"', () => {
                const err = { message: multer_constants_1.busboyExceptions.MULTIPART_BOUNDARY_NOT_FOUND };
                (0, chai_1.expect)((0, multer_utils_1.transformException)(err)).to.be.instanceof(common_1.BadRequestException);
            });
            it('should return "BadRequestException"', () => {
                const err = {
                    message: multer_constants_1.busboyExceptions.MULTIPART_UNEXPECTED_END_OF_FORM,
                };
                (0, chai_1.expect)((0, multer_utils_1.transformException)(err)).to.be.instanceof(common_1.BadRequestException);
            });
        });
        describe(`and has a 'field' property`, () => {
            it('should return the field propery appended to the error message', () => {
                const err = {
                    message: multer_constants_1.multerExceptions.LIMIT_UNEXPECTED_FILE,
                    field: 'foo',
                };
                (0, chai_1.expect)((0, multer_utils_1.transformException)(err).message).to.equal(`${multer_constants_1.multerExceptions.LIMIT_UNEXPECTED_FILE} - foo`);
            });
        });
    });
});
