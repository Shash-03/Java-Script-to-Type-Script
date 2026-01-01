"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupMSSQL = setupMSSQL;
exports.tearDownMSSQL = tearDownMSSQL;
const fs_1 = __importDefault(require("fs"));
const mssql_1 = __importDefault(require("mssql"));
const path_1 = __importDefault(require("path"));
const url_1 = require("url");
function getMSSQLConfig(url) {
    const connectionUrl = new url_1.URL(url);
    return {
        user: connectionUrl.username,
        password: connectionUrl.password,
        server: connectionUrl.hostname,
        port: Number(connectionUrl.port),
        database: connectionUrl.pathname.substring(1),
        pool: {
            max: 1,
        },
        options: {
            enableArithAbort: false,
            trustServerCertificate: true, // change to true for local dev / self-signed certs
        },
    };
}
async function setupMSSQL(options, databaseName) {
    const { connectionString } = options;
    const { dirname } = options;
    const config = getMSSQLConfig(connectionString);
    const connectionPool = new mssql_1.default.ConnectionPool(config);
    const connection = await connectionPool.connect();
    try {
        await connection.query(`
CREATE DATABASE [${databaseName}-shadowdb]
CREATE DATABASE [${databaseName}]
`);
    }
    catch (e) {
        console.warn(e);
    }
    if (dirname !== '') {
        let schema = `USE [${databaseName}]\n`;
        schema += fs_1.default.readFileSync(path_1.default.join(dirname, 'setup.sql'), 'utf-8');
        await connection.query(schema);
    }
    await connection.close();
}
async function tearDownMSSQL(options, databaseName) {
    const { connectionString } = options;
    const config = getMSSQLConfig(connectionString);
    const connectionPool = new mssql_1.default.ConnectionPool(config);
    const connection = await connectionPool.connect();
    await connection.query(`
DROP DATABASE IF EXISTS "${databaseName}-shadowdb";
DROP DATABASE IF EXISTS "${databaseName}";
`);
    await connection.close();
}
