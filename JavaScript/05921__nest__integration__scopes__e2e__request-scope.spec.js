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
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const chai_1 = require("chai");
const request = __importStar(require("supertest"));
const request_scoped_guard_1 = require("../src/hello/guards/request-scoped.guard");
const hello_controller_1 = require("../src/hello/hello.controller");
const hello_module_1 = require("../src/hello/hello.module");
const logging_interceptor_1 = require("../src/hello/interceptors/logging.interceptor");
const user_by_id_pipe_1 = require("../src/hello/users/user-by-id.pipe");
const users_service_1 = require("../src/hello/users/users.service");
class Meta {
    constructor() {
        Meta.COUNTER++;
    }
}
Meta.COUNTER = 0;
describe('Request scope', () => {
    let server;
    let app;
    before(async () => {
        const module = await testing_1.Test.createTestingModule({
            imports: [
                hello_module_1.HelloModule.forRoot({
                    provide: 'META',
                    useClass: Meta,
                }),
            ],
        }).compile();
        app = module.createNestApplication();
        server = app.getHttpServer();
        await app.init();
    });
    describe('when one service is request scoped', () => {
        before(async () => {
            const performHttpCall = end => request(server)
                .get('/hello')
                .end(err => {
                if (err)
                    return end(err);
                end();
            });
            await new Promise(resolve => performHttpCall(resolve));
            await new Promise(resolve => performHttpCall(resolve));
            await new Promise(resolve => performHttpCall(resolve));
        });
        it(`should create controller for each request`, () => {
            (0, chai_1.expect)(hello_controller_1.HelloController.COUNTER).to.be.eql(3);
        });
        it(`should create service for each request`, () => {
            (0, chai_1.expect)(users_service_1.UsersService.COUNTER).to.be.eql(3);
        });
        it(`should share static provider across requests`, () => {
            (0, chai_1.expect)(Meta.COUNTER).to.be.eql(1);
        });
        it(`should create request scoped pipe for each request`, () => {
            (0, chai_1.expect)(user_by_id_pipe_1.UserByIdPipe.COUNTER).to.be.eql(3);
            (0, chai_1.expect)(user_by_id_pipe_1.UserByIdPipe.REQUEST_SCOPED_DATA).to.deep.equal([1, 1, 1]);
        });
        it(`should create request scoped interceptor for each request`, () => {
            (0, chai_1.expect)(logging_interceptor_1.Interceptor.COUNTER).to.be.eql(3);
            (0, chai_1.expect)(logging_interceptor_1.Interceptor.REQUEST_SCOPED_DATA).to.deep.equal([1, 1, 1]);
        });
        it(`should create request scoped guard for each request`, () => {
            (0, chai_1.expect)(request_scoped_guard_1.Guard.COUNTER).to.be.eql(3);
            (0, chai_1.expect)(request_scoped_guard_1.Guard.REQUEST_SCOPED_DATA).to.deep.equal([1, 1, 1]);
        });
    });
    after(async () => {
        await app.close();
    });
});
