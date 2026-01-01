"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.Server = void 0;
exports.once = once;
const electronTypes_js_1 = require("../../sandbox/node/electronTypes.js");
const buffer_js_1 = require("../../../common/buffer.js");
const ipc_js_1 = require("../common/ipc.js");
const event_js_1 = require("../../../common/event.js");
const types_js_1 = require("../../../common/types.js");
/**
 * The MessagePort `Protocol` leverages MessagePortMain style IPC communication
 * for the implementation of the `IMessagePassingProtocol`.
 */
class Protocol {
    constructor(port) {
        this.port = port;
        this.onMessage = event_js_1.Event.fromNodeEventEmitter(this.port, 'message', (e) => {
            if (e.data) {
                return buffer_js_1.VSBuffer.wrap(e.data);
            }
            return buffer_js_1.VSBuffer.alloc(0);
        });
        // we must call start() to ensure messages are flowing
        port.start();
    }
    send(message) {
        this.port.postMessage(message.buffer);
    }
    disconnect() {
        this.port.close();
    }
}
/**
 * An implementation of a `IPCServer` on top of MessagePort style IPC communication.
 * The clients register themselves via Electron Utility Process IPC transfer.
 */
class Server extends ipc_js_1.IPCServer {
    static getOnDidClientConnect(filter) {
        (0, types_js_1.assertType)((0, electronTypes_js_1.isUtilityProcess)(process), 'Electron Utility Process');
        const onCreateMessageChannel = new event_js_1.Emitter();
        process.parentPort.on('message', (e) => {
            if (filter?.handledClientConnection(e)) {
                return;
            }
            const port = e.ports.at(0);
            if (port) {
                onCreateMessageChannel.fire(port);
            }
        });
        return event_js_1.Event.map(onCreateMessageChannel.event, port => {
            const protocol = new Protocol(port);
            const result = {
                protocol,
                // Not part of the standard spec, but in Electron we get a `close` event
                // when the other side closes. We can use this to detect disconnects
                // (https://github.com/electron/electron/blob/11-x-y/docs/api/message-port-main.md#event-close)
                onDidClientDisconnect: event_js_1.Event.fromNodeEventEmitter(port, 'close')
            };
            return result;
        });
    }
    constructor(filter) {
        super(Server.getOnDidClientConnect(filter));
    }
}
exports.Server = Server;
function once(port, message, callback) {
    const listener = (e) => {
        if (e.data === message) {
            port.removeListener('message', listener);
            callback();
        }
    };
    port.on('message', listener);
}
