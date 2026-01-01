"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlers = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
const data_1 = require("@mswjs/data");
const faker_1 = __importDefault(require("faker"));
const posts_1 = require("../app/services/posts");
const msw_1 = require("msw");
const db = (0, data_1.factory)({
    post: {
        id: (0, data_1.primaryKey)(String),
        name: String,
        title: String,
        author: String,
        content: String,
        status: String,
        created_at: String,
        updated_at: String,
    },
});
const getRandomStatus = () => posts_1.postStatuses[Math.floor(Math.random() * posts_1.postStatuses.length)];
const createPostData = () => {
    const date = faker_1.default.date.past().toISOString();
    return {
        id: (0, toolkit_1.nanoid)(),
        title: faker_1.default.lorem.words(),
        author: faker_1.default.name.findName(),
        content: faker_1.default.lorem.paragraphs(),
        status: getRandomStatus(),
        created_at: date,
        updated_at: date,
    };
};
[...new Array(50)].forEach((_) => db.post.create(createPostData()));
exports.handlers = [
    msw_1.rest.get('/posts', (req, res, ctx) => {
        const page = (req.url.searchParams.get('page') || 1);
        const per_page = (req.url.searchParams.get('per_page') || 10);
        const data = db.post.findMany({
            take: per_page,
            skip: Math.max(per_page * (page - 1), 0),
        });
        return res(ctx.json({
            data,
            page,
            total_pages: Math.ceil(db.post.count() / per_page),
            total: db.post.count(),
        }));
    }),
    ...db.post.toHandlers('rest'),
];
