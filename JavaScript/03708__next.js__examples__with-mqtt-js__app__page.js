"use client";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Home;
const react_1 = require("react");
const useMqtt_1 = __importDefault(require("@/lib/useMqtt"));
function Home() {
    const [incomingMessages, setIncomingMessages] = (0, react_1.useState)([]);
    const addMessage = (message) => {
        setIncomingMessages((incomingMessages) => [...incomingMessages, message]);
    };
    const clearMessages = () => {
        setIncomingMessages(() => []);
    };
    const incomingMessageHandlers = (0, react_1.useRef)([
        {
            topic: "topic1",
            handler: (msg) => {
                addMessage(msg);
            },
        },
    ]);
    const mqttClientRef = (0, react_1.useRef)(null);
    const setMqttClient = (client) => {
        mqttClientRef.current = client;
    };
    (0, useMqtt_1.default)({
        uri: process.env.NEXT_PUBLIC_MQTT_URI,
        options: {
            username: process.env.NEXT_PUBLIC_MQTT_USERNAME,
            password: process.env.NEXT_PUBLIC_MQTT_PASSWORD,
            clientId: process.env.NEXT_PUBLIC_MQTT_CLIENTID,
        },
        topicHandlers: incomingMessageHandlers.current,
        onConnectedHandler: (client) => setMqttClient(client),
    });
    const publishMessages = (client) => {
        if (!client) {
            console.log("(publishMessages) Cannot publish, mqttClient: ", client);
            return;
        }
        client.publish("topic1", "1st message from component");
    };
    return (<div>
      <h2>Subscribed Topics</h2>
      {incomingMessageHandlers.current.map((i) => (<p key={Math.random()}>{i.topic}</p>))}
      <h2>Incoming Messages:</h2>
      {incomingMessages.map((m) => (<p key={Math.random()}>{m.payload.toString()}</p>))}
      <button onClick={() => publishMessages(mqttClientRef.current)}>
        Publish Test Messages
      </button>
      <button onClick={() => clearMessages()}>Clear Test Messages</button>
    </div>);
}
