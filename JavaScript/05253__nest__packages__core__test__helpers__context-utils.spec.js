"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const constants_1 = require("@nestjs/common/constants");
const decorators_1 = require("@nestjs/common/decorators");
const route_paramtypes_enum_1 = require("@nestjs/common/enums/route-paramtypes.enum");
const chai_1 = require("chai");
const constants_2 = require("../../../common/constants");
const context_utils_1 = require("../../helpers/context-utils");
const execution_context_host_1 = require("../../helpers/execution-context-host");
describe('ContextUtils', () => {
    let contextUtils;
    beforeEach(() => {
        contextUtils = new context_utils_1.ContextUtils();
    });
    describe('reflectCallbackMetadata', () => {
        const CustomDecorator = (0, decorators_1.createParamDecorator)(() => { });
        class TestController {
            callback(req, body, custom) { }
        }
        it('should return ROUTE_ARGS_METADATA callback metadata', () => {
            const instance = new TestController();
            const metadata = contextUtils.reflectCallbackMetadata(instance, 'callback', constants_2.ROUTE_ARGS_METADATA);
            const expectedMetadata = {
                [`${route_paramtypes_enum_1.RouteParamtypes.REQUEST}:0`]: {
                    index: 0,
                    data: undefined,
                    pipes: [],
                },
                [`${route_paramtypes_enum_1.RouteParamtypes.BODY}:1`]: {
                    index: 1,
                    data: undefined,
                    pipes: [],
                },
                [`custom${constants_1.CUSTOM_ROUTE_ARGS_METADATA}:2`]: {
                    index: 2,
                    factory: () => { },
                    data: undefined,
                },
            };
            (0, chai_1.expect)(metadata[`${route_paramtypes_enum_1.RouteParamtypes.REQUEST}:0`]).to.deep.equal(expectedMetadata[`${route_paramtypes_enum_1.RouteParamtypes.REQUEST}:0`]);
            (0, chai_1.expect)(metadata[`${route_paramtypes_enum_1.RouteParamtypes.REQUEST}:1`]).to.deep.equal(expectedMetadata[`${route_paramtypes_enum_1.RouteParamtypes.REQUEST}:1`]);
            const keys = Object.keys(metadata);
            const custom = keys.find(key => key.includes(constants_1.CUSTOM_ROUTE_ARGS_METADATA));
            (0, chai_1.expect)(metadata[custom]).to.be.an('object');
            (0, chai_1.expect)(metadata[custom].index).to.be.eq(2);
            (0, chai_1.expect)(metadata[custom].data).to.be.eq(undefined);
            (0, chai_1.expect)(metadata[custom].factory).to.be.a('function');
        });
    });
    describe('getArgumentsLength', () => {
        it('should return maximum index + 1 (length) placed in array', () => {
            const max = 4;
            const metadata = {
                [route_paramtypes_enum_1.RouteParamtypes.REQUEST]: { index: 0 },
                [route_paramtypes_enum_1.RouteParamtypes.BODY]: {
                    index: max,
                },
            };
            (0, chai_1.expect)(contextUtils.getArgumentsLength(Object.keys(metadata), metadata)).to.be.eq(max + 1);
        });
    });
    describe('createNullArray', () => {
        it('should create N size array filled with null', () => {
            const size = 3;
            (0, chai_1.expect)(contextUtils.createNullArray(size)).to.be.deep.eq([
                undefined,
                undefined,
                undefined,
            ]);
        });
    });
    describe('mergeParamsMetatypes', () => {
        it('should return "paramsProperties" when paramtypes array doesn\'t exists', () => {
            const paramsProperties = ['1'];
            (0, chai_1.expect)(contextUtils.mergeParamsMetatypes(paramsProperties, null)).to.be.eql(paramsProperties);
        });
    });
    describe('getCustomFactory', () => {
        const contextFactory = (args) => new execution_context_host_1.ExecutionContextHost(args);
        describe('when factory is function', () => {
            it('should return curried factory', () => {
                const data = 3;
                const result = 10;
                const customFactory = (_, req) => result;
                (0, chai_1.expect)(contextUtils.getCustomFactory(customFactory, data, contextFactory)()).to.be.eql(result);
            });
        });
        describe('when factory is undefined / is not a function', () => {
            it('should return curried null identity', () => {
                const customFactory = undefined;
                (0, chai_1.expect)(contextUtils.getCustomFactory(customFactory, undefined, contextFactory)()).to.be.eql(null);
            });
        });
    });
});
