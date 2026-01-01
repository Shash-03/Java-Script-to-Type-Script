"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setup = setup;
const crypto_1 = require("crypto");
async function setup(_prisma) {
    const userId1 = (0, crypto_1.randomBytes)(12).toString('hex');
    const referralId = (0, crypto_1.randomBytes)(12).toString('hex');
    const postId1 = `01${(0, crypto_1.randomBytes)(11).toString('hex')}`;
    const postId2 = `02${(0, crypto_1.randomBytes)(11).toString('hex')}`;
    const postId3 = `03${(0, crypto_1.randomBytes)(11).toString('hex')}`;
    const profileId = (0, crypto_1.randomBytes)(12).toString('hex');
    const ccn = (0, crypto_1.randomBytes)(12).toString('hex');
    const prisma = _prisma;
    await prisma.user.create({
        data: {
            id: userId1,
            referralId,
            posts: {
                create: [
                    {
                        id: postId1,
                        title: 'Hello World 1',
                    },
                    {
                        id: postId2,
                        title: 'Hello World 2',
                    },
                    {
                        id: postId3,
                        title: 'Hello World 3',
                    },
                ],
            },
            payment: {
                create: {
                    ccn,
                },
            },
        },
    });
    await prisma.profile.create({
        data: {
            id: profileId,
            userId: userId1,
            alias: 'john',
            email: 'john@doe.io',
        },
    });
    return {
        userId: userId1,
        postId1,
        postId2,
        profileId,
        ccn,
    };
}
