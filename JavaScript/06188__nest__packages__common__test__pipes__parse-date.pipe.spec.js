"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const exceptions_1 = require("../../exceptions");
const parse_date_pipe_1 = require("../../pipes/parse-date.pipe");
describe('ParseDatePipe', () => {
    let target;
    beforeEach(() => {
        target = new parse_date_pipe_1.ParseDatePipe();
    });
    describe('transform', () => {
        describe('when validation passes', () => {
            it('should return a valid date object', () => {
                const date = new Date().toISOString();
                const transformedDate = target.transform(date);
                (0, chai_1.expect)(transformedDate).to.be.instanceOf(Date);
                (0, chai_1.expect)(transformedDate.toISOString()).to.equal(date);
                const asNumber = transformedDate.getTime();
                const transformedNumber = target.transform(asNumber);
                (0, chai_1.expect)(transformedNumber).to.be.instanceOf(Date);
                (0, chai_1.expect)(transformedNumber.getTime()).to.equal(asNumber);
            });
            it('should not throw an error if the value is undefined/null and optional is true', () => {
                const target = new parse_date_pipe_1.ParseDatePipe({ optional: true });
                const value = target.transform(undefined);
                (0, chai_1.expect)(value).to.equal(undefined);
            });
        });
        describe('when default value is provided', () => {
            it('should return the default value if the value is undefined/null', () => {
                const defaultValue = new Date();
                const target = new parse_date_pipe_1.ParseDatePipe({
                    optional: true,
                    default: () => defaultValue,
                });
                const value = target.transform(undefined);
                (0, chai_1.expect)(value).to.equal(defaultValue);
            });
        });
        describe('when validation fails', () => {
            it('should throw an error', () => {
                try {
                    target.transform('123abc');
                    chai_1.expect.fail();
                }
                catch (error) {
                    (0, chai_1.expect)(error).to.be.instanceOf(exceptions_1.BadRequestException);
                    (0, chai_1.expect)(error.message).to.equal('Validation failed (invalid date format)');
                }
            });
        });
        describe('when empty value', () => {
            it('should throw an error', () => {
                try {
                    target.transform('');
                    chai_1.expect.fail();
                }
                catch (error) {
                    (0, chai_1.expect)(error).to.be.instanceOf(exceptions_1.BadRequestException);
                    (0, chai_1.expect)(error.message).to.equal('Validation failed (no Date provided)');
                }
            });
        });
    });
});
