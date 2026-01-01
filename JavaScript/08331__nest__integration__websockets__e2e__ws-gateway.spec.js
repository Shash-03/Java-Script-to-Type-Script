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
const platform_ws_1 = require("@nestjs/platform-ws");
const testing_1 = require("@nestjs/testing");
const chai_1 = require("chai");
const WebSocket = __importStar(require("ws"));
const app_gateway_1 = require("../src/app.gateway");
const core_gateway_1 = require("../src/core.gateway");
const example_path_gateway_1 = require("../src/example-path.gateway");
const server_gateway_1 = require("../src/server.gateway");
const ws_path_gateway_1 = require("../src/ws-path.gateway");
const ws_path2_gateway_1 = require("../src/ws-path2.gateway");
async function createNestApp(...gateways) {
    const testingModule = await testing_1.Test.createTestingModule({
        providers: gateways,
    }).compile();
    const app = testingModule.createNestApplication();
    app.useWebSocketAdapter(new platform_ws_1.WsAdapter(app));
    return app;
}
describe('WebSocketGateway (WsAdapter)', () => {
    let ws, ws2, app;
    it(`should handle message (2nd port)`, async () => {
        app = await createNestApp(app_gateway_1.ApplicationGateway);
        await app.listen(3000);
        ws = new WebSocket('ws://localhost:8080');
        await new Promise(resolve => ws.on('open', resolve));
        ws.send(JSON.stringify({
            event: 'push',
            data: {
                test: 'test',
            },
        }));
        await new Promise(resolve => ws.on('message', data => {
            (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
            ws.close();
            resolve();
        }));
    });
    it(`should handle message (http)`, async () => {
        app = await createNestApp(server_gateway_1.ServerGateway);
        await app.listen(3000);
        ws = new WebSocket('ws://localhost:3000');
        await new Promise(resolve => ws.on('open', resolve));
        ws.send(JSON.stringify({
            event: 'push',
            data: {
                test: 'test',
            },
        }));
        await new Promise(resolve => ws.on('message', data => {
            (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
            ws.close();
            resolve();
        }));
    });
    it(`should handle message on a different path`, async () => {
        app = await createNestApp(ws_path_gateway_1.WsPathGateway);
        await app.listen(3000);
        try {
            ws = new WebSocket('ws://localhost:3000/ws-path');
            await new Promise((resolve, reject) => {
                ws.on('open', resolve);
                ws.on('error', reject);
            });
            ws.send(JSON.stringify({
                event: 'push',
                data: {
                    test: 'test',
                },
            }));
            await new Promise(resolve => ws.on('message', data => {
                (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
                ws.close();
                resolve();
            }));
        }
        catch (err) {
            console.log(err);
        }
    });
    it(`should support 2 different gateways running on different paths`, async function () {
        this.retries(10);
        app = await createNestApp(example_path_gateway_1.ExamplePathGateway, ws_path2_gateway_1.WsPathGateway2);
        await app.listen(3000);
        // open websockets delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        ws = new WebSocket('ws://localhost:3000/example');
        ws2 = new WebSocket('ws://localhost:3000/ws-path');
        await new Promise(resolve => ws.on('open', () => {
            ws.on('message', data => {
                (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
                ws.close();
                resolve();
            });
            ws.send(JSON.stringify({
                event: 'push',
                data: {
                    test: 'test',
                },
            }));
        }));
        await new Promise(resolve => {
            ws2.on('message', data => {
                (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
                ws2.close();
                resolve();
            });
            ws2.send(JSON.stringify({
                event: 'push',
                data: {
                    test: 'test',
                },
            }));
        });
    }).timeout(5000);
    it(`should support 2 different gateways running on the same path (but different ports)`, async function () {
        this.retries(10);
        app = await createNestApp(app_gateway_1.ApplicationGateway, core_gateway_1.CoreGateway);
        await app.listen(3000);
        // open websockets delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        ws = new WebSocket('ws://localhost:8080');
        ws2 = new WebSocket('ws://localhost:8090');
        await new Promise(resolve => ws.on('open', () => {
            ws.on('message', data => {
                (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
                ws.close();
                resolve();
            });
            ws.send(JSON.stringify({
                event: 'push',
                data: {
                    test: 'test',
                },
            }));
        }));
        await new Promise(resolve => {
            ws2.on('message', data => {
                (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
                ws2.close();
                resolve();
            });
            ws2.send(JSON.stringify({
                event: 'push',
                data: {
                    test: 'test',
                },
            }));
        });
    });
    it('should let the execution context have a getPattern() method on getClient()', async () => {
        app = await createNestApp(app_gateway_1.ApplicationGateway);
        await app.listen(3000);
        ws = new WebSocket('ws://localhost:8080');
        await new Promise(resolve => ws.on('open', resolve));
        ws.send(JSON.stringify({
            event: 'getClient',
            data: {
                test: 'test',
            },
        }));
        await new Promise(resolve => ws.on('message', data => {
            (0, chai_1.expect)(JSON.parse(data.toString()).data.path).to.be.eql('getClient');
            ws.close();
            resolve();
        }));
    });
    it('should set messageParser by using setMessageParser method', async () => {
        const testingModule = await testing_1.Test.createTestingModule({
            providers: [app_gateway_1.ApplicationGateway],
        }).compile();
        app = testingModule.createNestApplication();
        const wsAdapter = new platform_ws_1.WsAdapter(app);
        wsAdapter.setMessageParser(data => {
            const [event, payload] = JSON.parse(data.toString());
            return { event, data: payload };
        });
        app.useWebSocketAdapter(wsAdapter);
        await app.listen(3000);
        ws = new WebSocket('ws://localhost:8080');
        await new Promise(resolve => ws.on('open', resolve));
        ws.send(JSON.stringify(['push', { test: 'test' }]));
        await new Promise(resolve => ws.on('message', data => {
            (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
            ws.close();
            resolve();
        }));
    });
    it('should set messageParser by using constructor options', async () => {
        const testingModule = await testing_1.Test.createTestingModule({
            providers: [app_gateway_1.ApplicationGateway],
        }).compile();
        app = testingModule.createNestApplication();
        const wsAdapter = new platform_ws_1.WsAdapter(app, {
            messageParser: data => {
                const [event, payload] = JSON.parse(data.toString());
                return { event, data: payload };
            },
        });
        app.useWebSocketAdapter(wsAdapter);
        await app.listen(3000);
        ws = new WebSocket('ws://localhost:8080');
        await new Promise(resolve => ws.on('open', resolve));
        ws.send(JSON.stringify(['push', { test: 'test' }]));
        await new Promise(resolve => ws.on('message', data => {
            (0, chai_1.expect)(JSON.parse(data.toString()).data.test).to.be.eql('test');
            ws.close();
            resolve();
        }));
    });
    afterEach(async function () {
        await app.close();
    });
});
