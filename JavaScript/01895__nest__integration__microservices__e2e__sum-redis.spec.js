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
const microservices_1 = require("@nestjs/microservices");
const testing_1 = require("@nestjs/testing");
const chai_1 = require("chai");
const request = __importStar(require("supertest"));
const redis_controller_1 = require("../src/redis/redis.controller");
describe('REDIS transport', () => {
    let server;
    let app;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [redis_controller_1.RedisController],
        }).compile();
        app = module.createNestApplication();
        server = app.getHttpAdapter().getInstance();
        app.connectMicroservice({
            transport: microservices_1.Transport.REDIS,
            options: {
                host: '0.0.0.0',
                port: 6379,
            },
        });
        await app.startAllMicroservices();
        await app.init();
    });
    it(`/POST`, () => {
        return request(server)
            .post('/?command=sum')
            .send([1, 2, 3, 4, 5])
            .expect(200, '15');
    });
    it(`/POST (Promise/async)`, () => {
        return request(server)
            .post('/?command=asyncSum')
            .send([1, 2, 3, 4, 5])
            .expect(200)
            .expect(200, '15');
    });
    it(`/POST (Observable stream)`, () => {
        return request(server)
            .post('/?command=streamSum')
            .send([1, 2, 3, 4, 5])
            .expect(200, '15');
    });
    it(`/POST (concurrent)`, function () {
        this.retries(10);
        return request(server)
            .post('/concurrent')
            .send([
            Array.from({ length: 10 }, (v, k) => k + 1),
            Array.from({ length: 10 }, (v, k) => k + 11),
            Array.from({ length: 10 }, (v, k) => k + 21),
            Array.from({ length: 10 }, (v, k) => k + 31),
            Array.from({ length: 10 }, (v, k) => k + 41),
            Array.from({ length: 10 }, (v, k) => k + 51),
            Array.from({ length: 10 }, (v, k) => k + 61),
            Array.from({ length: 10 }, (v, k) => k + 71),
            Array.from({ length: 10 }, (v, k) => k + 81),
            Array.from({ length: 10 }, (v, k) => k + 91),
        ])
            .expect(200, 'true');
    }).timeout(5000);
    it(`/POST (streaming)`, () => {
        return request(server)
            .post('/stream')
            .send([1, 2, 3, 4, 5])
            .expect(200, '15');
    });
    it(`/POST (event notification)`, done => {
        void request(server)
            .post('/notify')
            .send([1, 2, 3, 4, 5])
            .end(() => {
            setTimeout(() => {
                (0, chai_1.expect)(redis_controller_1.RedisController.IS_NOTIFIED).to.be.true;
                done();
            }, 1000);
        });
    });
    afterEach(async () => {
        await app.close();
    });
});
