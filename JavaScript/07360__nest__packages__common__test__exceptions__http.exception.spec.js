"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chai_1 = require("chai");
const exceptions_1 = require("../../exceptions");
describe('HttpException', () => {
    describe('getResponse', () => {
        it('should return a response as a string when input is a string', () => {
            const message = 'My error message';
            (0, chai_1.expect)(new exceptions_1.HttpException(message, 404).getResponse()).to.be.eql('My error message');
        });
        it('should return a response as an object when input is an object', () => {
            const message = {
                msg: 'My error message',
                reason: 'this can be a human readable reason',
                anything: 'else',
            };
            (0, chai_1.expect)(new exceptions_1.HttpException(message, 404).getResponse()).to.be.eql(message);
        });
        it('should return a message from a built-in exception as an object', () => {
            const message = 'My error message';
            (0, chai_1.expect)(new exceptions_1.BadRequestException(message).getResponse()).to.be.eql({
                statusCode: 400,
                error: 'Bad Request',
                message: 'My error message',
            });
        });
        it('should return an object even when the message is undefined', () => {
            (0, chai_1.expect)(new exceptions_1.BadRequestException().getResponse()).to.be.eql({
                statusCode: 400,
                message: 'Bad Request',
            });
        });
    });
    describe('built-in exceptions', () => {
        describe('getStatus', () => {
            it('should return given status code', () => {
                const testCases = [
                    [exceptions_1.BadRequestException, 400],
                    [exceptions_1.UnauthorizedException, 401],
                    [exceptions_1.ForbiddenException, 403],
                    [exceptions_1.NotFoundException, 404],
                    [exceptions_1.MethodNotAllowedException, 405],
                    [exceptions_1.NotAcceptableException, 406],
                    [exceptions_1.RequestTimeoutException, 408],
                    [exceptions_1.ConflictException, 409],
                    [exceptions_1.GoneException, 410],
                    [exceptions_1.PreconditionFailedException, 412],
                    [exceptions_1.PayloadTooLargeException, 413],
                    [exceptions_1.UnsupportedMediaTypeException, 415],
                    [exceptions_1.ImATeapotException, 418],
                    [exceptions_1.MisdirectedException, 421],
                    [exceptions_1.UnprocessableEntityException, 422],
                    [exceptions_1.InternalServerErrorException, 500],
                    [exceptions_1.NotImplementedException, 501],
                    [exceptions_1.BadGatewayException, 502],
                    [exceptions_1.ServiceUnavailableException, 503],
                    [exceptions_1.GatewayTimeoutException, 504],
                    [exceptions_1.HttpVersionNotSupportedException, 505],
                ];
                testCases.forEach(([ExceptionClass, expectedStatus]) => {
                    (0, chai_1.expect)(new ExceptionClass().getStatus()).to.be.eql(expectedStatus);
                });
            });
        });
        describe('getResponse', () => {
            it('should return a response with default message and status code', () => {
                const testCases = [
                    [exceptions_1.BadRequestException, 400, 'Bad Request'],
                    [exceptions_1.UnauthorizedException, 401, 'Unauthorized'],
                    [exceptions_1.ForbiddenException, 403, 'Forbidden'],
                    [exceptions_1.NotFoundException, 404, 'Not Found'],
                    [exceptions_1.MethodNotAllowedException, 405, 'Method Not Allowed'],
                    [exceptions_1.NotAcceptableException, 406, 'Not Acceptable'],
                    [exceptions_1.RequestTimeoutException, 408, 'Request Timeout'],
                    [exceptions_1.ConflictException, 409, 'Conflict'],
                    [exceptions_1.GoneException, 410, 'Gone'],
                    [exceptions_1.PreconditionFailedException, 412, 'Precondition Failed'],
                    [exceptions_1.PayloadTooLargeException, 413, 'Payload Too Large'],
                    [exceptions_1.UnsupportedMediaTypeException, 415, 'Unsupported Media Type'],
                    [exceptions_1.ImATeapotException, 418, "I'm a teapot"],
                    [exceptions_1.MisdirectedException, 421, 'Misdirected'],
                    [exceptions_1.UnprocessableEntityException, 422, 'Unprocessable Entity'],
                    [exceptions_1.InternalServerErrorException, 500, 'Internal Server Error'],
                    [exceptions_1.NotImplementedException, 501, 'Not Implemented'],
                    [exceptions_1.BadGatewayException, 502, 'Bad Gateway'],
                    [exceptions_1.ServiceUnavailableException, 503, 'Service Unavailable'],
                    [exceptions_1.GatewayTimeoutException, 504, 'Gateway Timeout'],
                    [exceptions_1.HttpVersionNotSupportedException, 505, 'HTTP Version Not Supported'],
                ];
                testCases.forEach(([ExceptionClass, expectedStatus, expectedMessage]) => {
                    (0, chai_1.expect)(new ExceptionClass().getResponse()).to.be.eql({
                        message: expectedMessage,
                        statusCode: expectedStatus,
                    });
                });
            });
            it('should return a response with an "error" attribute when description was provided as the "option" object', () => {
                const badRequestError = new exceptions_1.BadRequestException('ErrorMessage', {
                    description: 'Some error description',
                });
                (0, chai_1.expect)(badRequestError.getResponse()).to.be.eql({
                    message: 'ErrorMessage',
                    error: 'Some error description',
                    statusCode: 400,
                });
            });
        });
    });
    it('should inherit from error', () => {
        const error = new exceptions_1.HttpException('', 400);
        (0, chai_1.expect)(error instanceof Error).to.be.true;
    });
    describe('when serializing', () => {
        describe('and "response" parameter is a string', () => {
            it('should concatenate HttpException with the given message', () => {
                const responseAsString = 'Some Error';
                const error = new exceptions_1.HttpException(responseAsString, 400);
                (0, chai_1.expect)(`${error}`).to.be.eql(`HttpException: ${responseAsString}`);
                (0, chai_1.expect)(`${error}`.includes('[object Object]')).to.not.be.true;
            });
        });
        describe('and "response" parameter is an object', () => {
            it('should use default message', () => {
                const responseAsObject = { foo: 'bar' };
                const error = new exceptions_1.HttpException(responseAsObject, 400);
                const badRequestError = new exceptions_1.BadRequestException(responseAsObject);
                (0, chai_1.expect)(`${error}`).to.be.eql(`HttpException: Http Exception`);
                (0, chai_1.expect)(`${badRequestError}`).to.be.eql(`BadRequestException: Bad Request Exception`);
                (0, chai_1.expect)(`${error}`.includes('[object Object]')).to.not.be.true;
                (0, chai_1.expect)(`${badRequestError}`.includes('[object Object]')).to.not.be.true;
            });
        });
    });
    describe('createBody', () => {
        describe('when object has been passed', () => {
            it('should return expected object', () => {
                const object = {
                    message: 'test',
                };
                (0, chai_1.expect)(exceptions_1.HttpException.createBody(object)).to.be.eql(object);
            });
        });
        describe('when string has been passed', () => {
            it('should return expected object', () => {
                const error = 'test';
                const status = 500;
                const message = 'error';
                (0, chai_1.expect)(exceptions_1.HttpException.createBody(message, error, status)).to.be.eql({
                    error,
                    message,
                    statusCode: status,
                });
            });
        });
        describe('when nil has been passed', () => {
            it('should return expected object', () => {
                const status = 500;
                const error = 'error';
                (0, chai_1.expect)(exceptions_1.HttpException.createBody(null, error, status)).to.be.eql({
                    message: error,
                    statusCode: status,
                });
            });
        });
        it('should not override pre-defined body if message is array', () => {
            (0, chai_1.expect)(exceptions_1.HttpException.createBody(['a', 'random', 'array'], 'error', 200)).to.eql({
                message: ['a', 'random', 'array'],
                error: 'error',
                statusCode: 200,
            });
        });
    });
    describe('initCause', () => {
        const errorCause = new Error('An internal error cause');
        const customDescription = 'custom description';
        it('configures a cause when message is a string and the options object is passed', () => {
            const error = new exceptions_1.HttpException(customDescription, 400, {
                cause: errorCause,
            });
            (0, chai_1.expect)(`${error}`).to.be.eql(`HttpException: ${customDescription}`);
            const { cause } = error;
            (0, chai_1.expect)(cause).to.be.eql(errorCause);
        });
        it('configures a cause when using a built-in exception with options', () => {
            const builtInErrorClasses = [
                exceptions_1.BadGatewayException,
                exceptions_1.BadRequestException,
                exceptions_1.ConflictException,
                exceptions_1.ForbiddenException,
                exceptions_1.GatewayTimeoutException,
                exceptions_1.GoneException,
                exceptions_1.HttpVersionNotSupportedException,
                exceptions_1.ImATeapotException,
                exceptions_1.InternalServerErrorException,
                exceptions_1.MethodNotAllowedException,
                exceptions_1.MisdirectedException,
                exceptions_1.NotAcceptableException,
                exceptions_1.NotFoundException,
                exceptions_1.NotImplementedException,
                exceptions_1.PayloadTooLargeException,
                exceptions_1.PreconditionFailedException,
                exceptions_1.RequestTimeoutException,
                exceptions_1.ServiceUnavailableException,
                exceptions_1.UnauthorizedException,
                exceptions_1.UnprocessableEntityException,
                exceptions_1.UnsupportedMediaTypeException,
            ];
            builtInErrorClasses.forEach(ExceptionClass => {
                const error = new ExceptionClass(customDescription, {
                    cause: errorCause,
                });
                const { cause } = error;
                (0, chai_1.expect)(cause).to.be.eql(errorCause);
            });
        });
    });
});
