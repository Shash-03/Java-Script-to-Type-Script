"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupMysql = setupMysql;
exports.tearDownMysql = tearDownMysql;
const internals_1 = require("@prisma/internals");
const fs_1 = __importDefault(require("fs"));
const mariadb_1 = __importDefault(require("mariadb"));
const path_1 = __importDefault(require("path"));
async function setupMysql(options) {
    const { connectionString } = options;
    const { dirname } = options;
    const credentials = (0, internals_1.uriToCredentials)(connectionString);
    // Connect to default db
    const dbDefault = await mariadb_1.default.createConnection({
        host: credentials.host,
        port: credentials.port,
        // database: credentials.database, // use the default db
        user: credentials.user,
        password: credentials.password,
        multipleStatements: true,
        allowPublicKeyRetrieval: true,
    });
    await dbDefault.query(`
CREATE DATABASE IF NOT EXISTS \`${credentials.database}-shadowdb\`;
CREATE DATABASE IF NOT EXISTS \`${credentials.database}\`;
`);
    await dbDefault.end();
    if (dirname !== '') {
        const db = await mariadb_1.default.createConnection({
            host: credentials.host,
            port: credentials.port,
            database: credentials.database, // use final db
            user: credentials.user,
            password: credentials.password,
            multipleStatements: true,
            allowPublicKeyRetrieval: true,
        });
        await db.query(fs_1.default.readFileSync(path_1.default.join(dirname, 'setup.sql'), 'utf-8'));
        await db.end();
    }
}
async function tearDownMysql(options) {
    const { connectionString } = options;
    const credentials = (0, internals_1.uriToCredentials)(connectionString);
    const credentialsClone = { ...credentials };
    credentialsClone.database = 'mysql';
    const db = await mariadb_1.default.createConnection({
        host: credentialsClone.host,
        port: credentialsClone.port,
        database: credentialsClone.database,
        user: credentialsClone.user,
        password: credentialsClone.password,
        multipleStatements: true,
        allowPublicKeyRetrieval: true,
    });
    await db.query(`
    DROP DATABASE IF EXISTS \`${credentials.database}\`;
  `);
    await db.end();
}
