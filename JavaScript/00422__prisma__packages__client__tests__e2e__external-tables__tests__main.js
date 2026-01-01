"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = __importDefault(require("node:fs/promises"));
const node_path_1 = __importDefault(require("node:path"));
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_1 = require("@prisma/client");
const adapter = new adapter_pg_1.PrismaPg({
    connectionString: process.env['TEST_E2E_POSTGRES_URI'],
});
describe('Prisma External Tables and Enums', () => {
    let prisma;
    beforeAll(() => {
        prisma = new client_1.PrismaClient({ adapter });
    });
    afterAll(async () => {
        await prisma.$disconnect();
    });
    beforeEach(async () => {
        // Clean up data before each test
        await prisma.posts.deleteMany();
        await prisma.users.deleteMany();
    });
    test('can create and query data', async () => {
        await prisma.posts.create({
            data: { id: 1, title: 'Hello World' },
        });
        await prisma.users.create({
            data: { id: 1, username: 'John Doe', email: 'john.doe@example.com', role: 'customer' },
        });
        const posts = await prisma.posts.findMany();
        expect(posts.length).toBe(1);
        expect(posts[0].title).toBe('Hello World');
        const users = await prisma.users.findMany();
        expect(users.length).toBe(1);
        expect(users[0].username).toBe('John Doe');
    });
    test('created correct migration with relationship only', async () => {
        const migrations = await promises_1.default.readdir(node_path_1.default.join(__dirname, '..', 'prisma', 'migrations'));
        expect(migrations.length).toBe(3); // 1 initial migration + 1 migration adding relationship + 1 migration_lock.toml
        const createRelationshipMigration = await promises_1.default.readFile(node_path_1.default.join(__dirname, '..', 'prisma', 'migrations', migrations[1], 'migration.sql'), 'utf-8');
        expect(createRelationshipMigration).toMatchInlineSnapshot(`
"-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "author_id" INTEGER;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
"
`);
    });
});
