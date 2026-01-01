"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentDataA = commentDataA;
exports.commentDataB = commentDataB;
exports.commentListDataA = commentListDataA;
exports.commentListDataB = commentListDataB;
function commentDataA(id) {
    return {
        id: id,
        content: {
            set: {
                text: 'Hello World',
                upvotes: [
                    {
                        vote: true,
                        userId: '10',
                    },
                ],
            },
        },
    };
}
function commentDataB(id) {
    return {
        id: id,
        country: 'France',
        content: {
            text: 'Goodbye World',
            upvotes: [
                {
                    vote: false,
                    userId: '11',
                },
                {
                    vote: true,
                    userId: '12',
                },
            ],
        },
    };
}
function commentListDataA(id) {
    return {
        id: id,
        contents: {
            set: {
                text: 'Hello World',
                upvotes: {
                    vote: true,
                    userId: '10',
                },
            },
        },
    };
}
function commentListDataB(id) {
    return {
        id: id,
        country: 'France',
        contents: {
            set: [
                {
                    text: 'Goodbye World',
                    upvotes: {
                        vote: false,
                        userId: '11',
                    },
                },
                {
                    text: 'Hello World',
                    upvotes: {
                        vote: true,
                        userId: '10',
                    },
                },
                {
                    text: 'Hello World',
                    upvotes: [],
                },
            ],
        },
    };
}
