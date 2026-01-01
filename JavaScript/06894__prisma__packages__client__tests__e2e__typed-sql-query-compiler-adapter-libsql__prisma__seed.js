"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const adapter_libsql_1 = require("@prisma/adapter-libsql");
const client_1 = require("../src/generated/prisma/client");
const NUM_USERS = 30;
const COUNT_BLUE = 10;
var ExperimentVariant;
(function (ExperimentVariant) {
    ExperimentVariant["BlueBuyButton"] = "BlueBuyButton";
    ExperimentVariant["GreenBuyButton"] = "GreenBuyButton";
})(ExperimentVariant || (ExperimentVariant = {}));
var EventType;
(function (EventType) {
    EventType["PageOpened"] = "PageOpened";
    EventType["ProductPutInShoppingCart"] = "ProductPutInShoppingCart";
    EventType["AddressFilled"] = "AddressFilled";
    EventType["PaymentInfoFilled"] = "PaymentInfoFilled";
    EventType["CheckedOut"] = "CheckedOut";
})(EventType || (EventType = {}));
const adapter = new adapter_libsql_1.PrismaLibSql({
    url: 'file:./prisma/dev.db',
});
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
    const usersInput = [];
    for (let i = 0; i < NUM_USERS; i++) {
        usersInput.push({
            email: `user${i}@example.com`,
        });
    }
    const users = await prisma.user.createManyAndReturn({ data: usersInput });
    await createFunnel(users.slice(0, COUNT_BLUE), ExperimentVariant.BlueBuyButton);
    await createFunnel(users.slice(COUNT_BLUE), ExperimentVariant.GreenBuyButton);
}
async function createFunnel(users, variant) {
    for (const event of [
        EventType.PageOpened,
        EventType.ProductPutInShoppingCart,
        EventType.AddressFilled,
        EventType.AddressFilled,
        EventType.CheckedOut,
    ]) {
        await createEvents(users, variant, event);
        users = pickRandomSubset(users);
    }
}
function pickRandomSubset(users) {
    let amount = 1 + Math.floor(Math.random() * (users.length - 1));
    const result = [];
    while (amount > 0) {
        const idx = Math.floor(Math.random() * users.length);
        const user = users[idx];
        if (!result.includes(user)) {
            result.push(user);
            amount--;
        }
    }
    return result;
}
async function createEvents(users, variant, event) {
    const eventsData = users.map((user) => ({
        variant,
        type: event,
        userId: user.id,
    }));
    await prisma.trackingEvent.createMany({ data: eventsData });
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
