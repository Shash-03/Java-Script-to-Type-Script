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
const request = __importStar(require("supertest"));
const disconnected_controller_1 = require("../src/disconnected.controller");
describe('Disconnected client', () => {
    let server;
    let app;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [disconnected_controller_1.DisconnectedClientController],
        }).compile();
        app = module.createNestApplication();
        server = app.getHttpAdapter().getInstance();
        await app.init();
    });
    it(`TCP`, () => {
        return request(server)
            .post('/')
            .send({
            transport: microservices_1.Transport.TCP,
        })
            .expect(408);
    });
    it(`REDIS`, () => {
        return request(server)
            .post('/')
            .send({
            transport: microservices_1.Transport.REDIS,
            options: {
                port: '3333',
            },
        })
            .expect(408);
    });
    it(`NATS`, () => {
        return request(server)
            .post('/')
            .send({
            transport: microservices_1.Transport.NATS,
            options: {
                servers: 'nats://localhost:4224',
            },
        })
            .expect(408);
    });
    it(`MQTT`, () => {
        return request(server)
            .post('/')
            .send({
            transport: microservices_1.Transport.MQTT,
            options: {
                host: 'mqtt://broker.hivemq.com',
                port: 183,
            },
        })
            .expect(408);
    });
    it(`RMQ`, () => {
        return request(server)
            .post('/')
            .send({
            transport: microservices_1.Transport.RMQ,
            options: {
                urls: [`amqp://0.0.0.0:3333`],
                queue: 'test',
            },
        })
            .expect(408);
    });
    afterEach(async () => {
        await app.close();
    });
});
