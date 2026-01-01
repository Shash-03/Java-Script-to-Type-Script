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
var __addDisposableResource = (this && this.__addDisposableResource) || function (env, value, async) {
    if (value !== null && value !== void 0) {
        if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
        var dispose, inner;
        if (async) {
            if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
            dispose = value[Symbol.asyncDispose];
        }
        if (dispose === void 0) {
            if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
            dispose = value[Symbol.dispose];
            if (async) inner = dispose;
        }
        if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
        if (inner) dispose = function() { try { inner.call(this); } catch (e) { return Promise.reject(e); } };
        env.stack.push({ value: value, dispose: dispose, async: async });
    }
    else if (async) {
        env.stack.push({ async: true });
    }
    return value;
};
var __disposeResources = (this && this.__disposeResources) || (function (SuppressedError) {
    return function (env) {
        function fail(e) {
            env.error = env.hasError ? new SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
            env.hasError = true;
        }
        var r, s = 0;
        function next() {
            while (r = env.stack.pop()) {
                try {
                    if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
                    if (r.dispose) {
                        var result = r.dispose.call(r.value);
                        if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) { fail(e); return next(); });
                    }
                    else s |= 1;
                }
                catch (e) {
                    fail(e);
                }
            }
            if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
            if (env.hasError) throw env.error;
        }
        return next();
    };
})(typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
});
Object.defineProperty(exports, "__esModule", { value: true });
// Copyright 2018-2025 the Deno authors. MIT license.
const node_sqlite_1 = __importStar(require("node:sqlite"));
const assert_1 = require("@std/assert");
const nodeAssert = __importStar(require("node:assert"));
const node_buffer_1 = require("node:buffer");
const node_fs_1 = require("node:fs");
const tempDir = Deno.makeTempDirSync();
const populate = (db, rows) => {
    db.exec("CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)");
    let values = "";
    for (let i = 0; i < rows; i++) {
        values += `(${i}, 'Name ${i}'),`;
    }
    values = values.slice(0, -1); // Remove trailing comma
    db.exec(`INSERT INTO test (id, name) VALUES ${values}`);
};
Deno.test("[node/sqlite] sqlite-type symbol", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    const sqliteTypeSymbol = Symbol.for("sqlite-type");
    // @ts-ignore `sqliteTypeSymbol` is not available in `@types:node` for version 24.3
    (0, assert_1.assertEquals)(db[sqliteTypeSymbol], "node:sqlite");
    db.close();
});
Deno.test("[node/sqlite] in-memory databases", () => {
    const db1 = new node_sqlite_1.DatabaseSync(":memory:");
    const db2 = new node_sqlite_1.DatabaseSync(":memory:");
    (0, assert_1.assertEquals)(db1.exec("CREATE TABLE data(key INTEGER PRIMARY KEY);"), undefined);
    db1.exec("INSERT INTO data (key) VALUES (1);");
    db2.exec("CREATE TABLE data(key INTEGER PRIMARY KEY);");
    db2.exec("INSERT INTO data (key) VALUES (1);");
    (0, assert_1.assertEquals)(db1.prepare("SELECT * FROM data").all(), [{
            key: 1,
            __proto__: null,
        }]);
    (0, assert_1.assertEquals)(db2.prepare("SELECT * FROM data").all(), [{
            key: 1,
            __proto__: null,
        }]);
});
Deno.test("[node/sqlite] Errors originating from SQLite should be thrown", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec(`
    CREATE TABLE test(
      key INTEGER PRIMARY KEY
    ) STRICT;
  `);
    const stmt = db.prepare("INSERT INTO test(key) VALUES(?)");
    (0, assert_1.assertEquals)(stmt.run(1), { lastInsertRowid: 1, changes: 1 });
    (0, assert_1.assertThrows)(() => stmt.run(1), Error);
});
Deno.test({
    permissions: { read: true, write: true },
    name: "[node/sqlite] PRAGMAs are supported",
}, () => {
    const db = new node_sqlite_1.DatabaseSync(`${tempDir}/test.db`);
    (0, assert_1.assertEquals)(db.prepare("PRAGMA journal_mode = WAL").get(), {
        journal_mode: "wal",
        __proto__: null,
    });
    db.close();
});
Deno.test("[node/sqlite] StatementSync bind bigints", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE data(key INTEGER PRIMARY KEY);");
    const stmt = db.prepare("INSERT INTO data (key) VALUES (?)");
    (0, assert_1.assertEquals)(stmt.run(100n), { lastInsertRowid: 100, changes: 1 });
    db.close();
});
Deno.test("[node/sqlite] StatementSync read bigints are supported", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE data(key INTEGER PRIMARY KEY);");
    db.exec("INSERT INTO data (key) VALUES (1);");
    const stmt = db.prepare("SELECT * FROM data");
    (0, assert_1.assertEquals)(stmt.get(), { key: 1, __proto__: null });
    stmt.setReadBigInts(true);
    (0, assert_1.assertEquals)(stmt.get(), { key: 1n, __proto__: null });
    (0, assert_1.assertEquals)(stmt.sourceSQL, "SELECT * FROM data");
    (0, assert_1.assertEquals)(stmt.expandedSQL, "SELECT * FROM data");
});
Deno.test("[node/sqlite] createSession and changesets", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    const session = db.createSession();
    db.exec("CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)");
    db.exec("INSERT INTO test (name) VALUES ('foo')");
    (0, assert_1.assert)(session.changeset() instanceof Uint8Array);
    (0, assert_1.assert)(session.patchset() instanceof Uint8Array);
    (0, assert_1.assert)(session.changeset().byteLength > 0);
    (0, assert_1.assert)(session.patchset().byteLength > 0);
    session.close();
    // Use after close shoud throw.
    (0, assert_1.assertThrows)(() => session.changeset(), Error, "session is not open");
    // Close after close should throw.
    (0, assert_1.assertThrows)(() => session.close(), Error, "session is not open");
    db.close();
    (0, assert_1.assertThrows)(() => session.close(), Error, "database is not open");
});
Deno.test("[node/sqlite] StatementSync integer too large", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE data(key INTEGER PRIMARY KEY);");
    db.prepare("INSERT INTO data (key) VALUES (?)").run(Number.MAX_SAFE_INTEGER + 1);
    (0, assert_1.assertThrows)(() => db.prepare("SELECT * FROM data").get());
});
Deno.test("[node/sqlite] StatementSync blob are Uint8Array", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    const obj = db.prepare("select cast('test' as blob)").all();
    (0, assert_1.assertEquals)(obj.length, 1);
    const row = obj[0];
    (0, assert_1.assert)(row["cast('test' as blob)"] instanceof Uint8Array);
});
Deno.test({
    name: "[node/sqlite] sqlite permissions",
    permissions: { read: false, write: false },
    fn() {
        (0, assert_1.assertThrows)(() => {
            new node_sqlite_1.DatabaseSync("test.db");
        }, Deno.errors.NotCapable);
        (0, assert_1.assertThrows)(() => {
            new node_sqlite_1.DatabaseSync("test.db", { readOnly: true });
        }, Deno.errors.NotCapable);
    },
});
Deno.test({
    name: "[node/sqlite] readOnly database",
    permissions: { read: true, write: true },
    fn() {
        {
            const db = new node_sqlite_1.DatabaseSync(`${tempDir}/test3.db`);
            db.exec("CREATE TABLE foo (id INTEGER PRIMARY KEY)");
            db.close();
        }
        {
            const db = new node_sqlite_1.DatabaseSync(`${tempDir}/test3.db`, {
                readOnly: true,
            });
            (0, assert_1.assertThrows)(() => {
                db.exec("CREATE TABLE test(key INTEGER PRIMARY KEY)");
            }, Error, "attempt to write a readonly database");
            db.close();
        }
        {
            const db = new node_sqlite_1.DatabaseSync(":memory:");
            (0, assert_1.assertThrows)(() => {
                db.exec("ATTACH DATABASE 'test.db' AS test");
            }, Error, "too many attached databases - max 0");
            db.close();
        }
    },
});
Deno.test("[node/sqlite] applyChangeset across databases", () => {
    const sourceDb = new node_sqlite_1.DatabaseSync(":memory:");
    const targetDb = new node_sqlite_1.DatabaseSync(":memory:");
    sourceDb.exec("CREATE TABLE data(key INTEGER PRIMARY KEY, value TEXT)");
    targetDb.exec("CREATE TABLE data(key INTEGER PRIMARY KEY, value TEXT)");
    const session = sourceDb.createSession();
    const insert = sourceDb.prepare("INSERT INTO data (key, value) VALUES (?, ?)");
    insert.run(1, "hello");
    insert.run(2, "world");
    const changeset = session.changeset();
    targetDb.applyChangeset(changeset, {
        filter: (e) => e === "data",
        // @ts-ignore: types are not up to date
        onConflict: () => node_sqlite_1.default.constants.SQLITE_CHANGESET_ABORT,
    });
    const stmt = targetDb.prepare("SELECT * FROM data");
    (0, assert_1.assertEquals)(stmt.all(), [
        { key: 1, value: "hello", __proto__: null },
        { key: 2, value: "world", __proto__: null },
    ]);
});
Deno.test("[node/sqlite] exec should execute batch statements", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec(`CREATE TABLE one(id int PRIMARY KEY) STRICT;
CREATE TABLE two(id int PRIMARY KEY) STRICT;`);
    const table = db.prepare(`SELECT name FROM sqlite_master WHERE type='table'`).all();
    (0, assert_1.assertEquals)(table.length, 2);
    db.close();
});
Deno.test("[node/sqlite] query should handle mixed positional and named parameters", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec(`CREATE TABLE one(variable1 TEXT, variable2 INT, variable3 INT)`);
    db.exec(`INSERT INTO one (variable1, variable2, variable3) VALUES ('test', 1 , 2);`);
    const query = "SELECT * FROM one WHERE variable1=:var1 AND variable2=:var2 ";
    const result = db.prepare(query).all({ var1: "test", var2: 1 });
    (0, assert_1.assertEquals)(result, [{
            __proto__: null,
            variable1: "test",
            variable2: 1,
            variable3: 2,
        }]);
    const result2 = db.prepare(query).all({ var2: 1, var1: "test" });
    (0, assert_1.assertEquals)(result2, [{
            __proto__: null,
            variable1: "test",
            variable2: 1,
            variable3: 2,
        }]);
    const stmt = db.prepare(query);
    stmt.setAllowBareNamedParameters(false);
    (0, assert_1.assertThrows)(() => {
        stmt.all({ var1: "test", var2: 1 });
    });
    db.close();
});
Deno.test("[node/sqlite] StatementSync unknown named parameters should throw", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE foo (id INTEGER PRIMARY KEY, variable1 TEXT NOT NULL, variable2 INT NOT NULL)");
    const stmt = db.prepare("INSERT INTO foo (variable1, variable2) VALUES (:variable1, :variable2) RETURNING id");
    (0, assert_1.assertThrows)(() => stmt.run({ variable1: "bar", variable2: 1, variable3: "baz" }));
    db.close();
});
// https://github.com/denoland/deno/issues/31196
Deno.test("[node/sqlite] StatementSync unknown named parameters can be ignored", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE foo (id INTEGER PRIMARY KEY, variable1 TEXT NOT NULL, variable2 INT NOT NULL)");
    const stmt = db.prepare("INSERT INTO foo (variable1, variable2) VALUES (:variable1, :variable2) RETURNING id");
    stmt.setAllowUnknownNamedParameters(true);
    const result = stmt.run({ variable1: "bar", variable2: 1, variable3: "baz" });
    (0, assert_1.assertEquals)(result, { lastInsertRowid: 1, changes: 1 });
    db.close();
});
Deno.test("[node/sqlite] StatementSync#iterate", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    const stmt = db.prepare("SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3");
    // @ts-ignore: types are not up to date
    const iter = stmt.iterate();
    const result = [];
    for (const row of iter) {
        result.push(row);
    }
    (0, assert_1.assertEquals)(result, stmt.all());
    const { done, value } = iter.next();
    (0, assert_1.assertEquals)(done, true);
    (0, assert_1.assertEquals)(value, undefined);
    db.close();
});
// https://github.com/denoland/deno/issues/28187
Deno.test("[node/sqlite] StatementSync for large integers", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    const result = db.prepare("SELECT 2147483648").get();
    (0, assert_1.assertEquals)(result, { "2147483648": 2147483648, __proto__: null });
    db.close();
});
Deno.test("[node/sqlite] error message", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE foo (a text, b text NOT NULL, c text)");
    (0, assert_1.assertThrows)(() => {
        db.prepare("INSERT INTO foo(a, b, c) VALUES (NULL, NULL, NULL)")
            .run();
    }, Error, "NOT NULL constraint failed: foo.b");
});
// https://github.com/denoland/deno/issues/28295
Deno.test("[node/sqlite] StatementSync reset guards don't lock db", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE foo(a integer, b text)");
    db.exec("CREATE TABLE bar(a integer, b text)");
    const stmt = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ");
    (0, assert_1.assertEquals)(stmt.get(), { name: "foo", __proto__: null });
    db.exec("DROP TABLE IF EXISTS foo");
});
// https://github.com/denoland/deno/issues/28492
Deno.test("[node/sqlite] StatementSync reset step change metadata", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec(`CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  birthdate TEXT NOT NULL
) STRICT`);
    const insertPeople = db.prepare(`
INSERT INTO people
  (name, birthdate)
VALUES
  (:name, :birthdate)
RETURNING id
`);
    const id1 = insertPeople.run({ name: "Flash", birthdate: "1956-07-16" });
    (0, assert_1.assertEquals)(id1, { lastInsertRowid: 1, changes: 1 });
});
Deno.test("[node/sqlite] StatementSync empty blob", () => {
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE foo(a BLOB NOT NULL)");
    db.prepare("INSERT into foo (a) values (?)")
        .all(new Uint8Array([]));
    const result = db.prepare("SELECT * from foo").get();
    (0, assert_1.assertEquals)(result, { a: new Uint8Array([]), __proto__: null });
    db.close();
});
Deno.test("[node/sqlite] Database close locks", () => {
    const db = new node_sqlite_1.DatabaseSync(`${tempDir}/test4.db`);
    const statement = db.prepare("CREATE TABLE test (key INTEGER PRIMARY KEY, value TEXT)");
    statement.run();
    db.close();
    Deno.removeSync(`${tempDir}/test4.db`);
});
Deno.test("[node/sqlite] Database backup", async () => {
    const db = new node_sqlite_1.DatabaseSync(`${tempDir}/original.db`);
    // Create a table and insert some test data
    db.exec(`
            CREATE TABLE users (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT UNIQUE
            )
        `);
    const insertStmt = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");
    insertStmt.run("John Doe", "john@example.com");
    insertStmt.run("Jane Smith", "jane@example.com");
    insertStmt.run("Bob Wilson", "bob@example.com");
    // Create backup database
    await (0, node_sqlite_1.backup)(db, `${tempDir}/backup.db`);
    // Verify backup contains same data
    const backupDb = new node_sqlite_1.DatabaseSync(`${tempDir}/backup.db`);
    const backupSelectStmt = backupDb.prepare("SELECT * FROM users ORDER BY id");
    const backupUsers = backupSelectStmt.all();
    (0, assert_1.assertEquals)(backupUsers.length, 3);
    (0, assert_1.assertEquals)(backupUsers[0].name, "John Doe");
    (0, assert_1.assertEquals)(backupUsers[0].email, "john@example.com");
    (0, assert_1.assertEquals)(backupUsers[1].name, "Jane Smith");
    (0, assert_1.assertEquals)(backupUsers[2].name, "Bob Wilson");
    db.close();
    backupDb.close();
    Deno.removeSync(`${tempDir}/original.db`);
    Deno.removeSync(`${tempDir}/backup.db`);
});
Deno.test("[node/sqlite] calling StatementSync methods after connection has closed", () => {
    const errMessage = "statement has been finalized";
    const db = new node_sqlite_1.DatabaseSync(":memory:");
    db.exec("CREATE TABLE test (value INTEGER)");
    const stmt = db.prepare("INSERT INTO test (value) VALUES (?), (?)");
    stmt.run(1, 2);
    db.close();
    (0, assert_1.assertThrows)(() => stmt.all(), Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.expandedSQL, Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.get(), Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.iterate(), Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.setAllowBareNamedParameters(true), Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.setAllowUnknownNamedParameters(true), Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.setReadBigInts(true), Error, errMessage);
    (0, assert_1.assertThrows)(() => stmt.sourceSQL, Error, errMessage);
});
// Regression test for https://github.com/denoland/deno/issues/30144
Deno.test("[node/sqlite] StatementSync iterate should not reuse previous state", () => {
    const env_1 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_1, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE numbers (value INTEGER)");
        const stmt = db.prepare("SELECT value FROM numbers");
        (0, assert_1.assertEquals)(Array.from(stmt.iterate()), []);
        db.exec("INSERT INTO numbers (value) VALUES (10), (20), (30)");
        (0, assert_1.assertEquals)(Array.from(stmt.iterate()), [
            { value: 10, __proto__: null },
            { value: 20, __proto__: null },
            { value: 30, __proto__: null },
        ]);
        db.exec("DELETE FROM numbers");
        (0, assert_1.assertEquals)(Array.from(stmt.iterate()), []);
    }
    catch (e_1) {
        env_1.error = e_1;
        env_1.hasError = true;
    }
    finally {
        __disposeResources(env_1);
    }
});
Deno.test("[node/sqlite] detailed SQLite errors", () => {
    const env_2 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_2, new node_sqlite_1.DatabaseSync(":memory:"), false);
        nodeAssert.throws(() => db.prepare("SELECT * FROM noop"), {
            message: "no such table: noop",
            code: "ERR_SQLITE_ERROR",
            errcode: 1,
            errstr: "SQL logic error",
        });
    }
    catch (e_2) {
        env_2.error = e_2;
        env_2.hasError = true;
    }
    finally {
        __disposeResources(env_2);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate input validation", () => {
    const env_3 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_3, new node_sqlite_1.DatabaseSync(":memory:"), false);
        nodeAssert.throws(() => {
            // @ts-expect-error testing invalid input
            db.aggregate("sum", {
                result: (total) => total,
            });
        }, {
            code: "ERR_INVALID_ARG_TYPE",
            message: 'The "options.start" argument must be a function or a primitive value.',
        });
        nodeAssert.throws(() => {
            db.aggregate("sum", {
                start: () => 0,
                // @ts-expect-error testing invalid input
                step: "not a function",
                result: (total) => total,
            });
        }, {
            code: "ERR_INVALID_ARG_TYPE",
            message: 'The "options.step" argument must be a function.',
        });
        nodeAssert.throws(() => {
            db.aggregate("sum", {
                start: 0,
                step: () => null,
                // @ts-expect-error testing invalid input
                useBigIntArguments: "",
            });
        }, {
            code: "ERR_INVALID_ARG_TYPE",
            message: /The "options\.useBigIntArguments" argument must be a boolean/,
        });
        nodeAssert.throws(() => {
            db.aggregate("sum", {
                start: 0,
                step: () => null,
                // @ts-expect-error testing invalid input
                varargs: "",
            });
        }, {
            code: "ERR_INVALID_ARG_TYPE",
            message: /The "options\.varargs" argument must be a boolean/,
        });
        nodeAssert.throws(() => {
            db.aggregate("sum", {
                start: 0,
                step: () => null,
                // @ts-expect-error testing invalid input
                directOnly: "",
            });
        }, {
            code: "ERR_INVALID_ARG_TYPE",
            message: /The "options\.directOnly" argument must be a boolean/,
        });
    }
    catch (e_3) {
        env_3.error = e_3;
        env_3.hasError = true;
    }
    finally {
        __disposeResources(env_3);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate varargs: supports variable number of arguments when true", () => {
    const env_4 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_4, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        db.aggregate("sum_int", {
            start: 0,
            step: (_acc, _value, var1, var2, var3) => {
                // @ts-expect-error we know var1, var2, var3 are numbers
                return var1 + var2 + var3;
            },
            varargs: true,
        });
        const result = db.prepare("SELECT sum_int(value, 1, 2, 3) as total FROM data")
            .get();
        nodeAssert.deepStrictEqual(result, { __proto__: null, total: 6 });
    }
    catch (e_4) {
        env_4.error = e_4;
        env_4.hasError = true;
    }
    finally {
        __disposeResources(env_4);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate varargs: uses the max between step.length and inverse.length when false", () => {
    const env_5 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_5, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec(`
    CREATE TABLE t3(x, y);
    INSERT INTO t3 VALUES ('a', 1),
                          ('b', 2),
                          ('c', 3);
  `);
        db.aggregate("sumint", {
            start: 0,
            step: (acc, var1) => {
                // @ts-expect-error we know var1 and acc are numbers
                return var1 + acc;
            },
            inverse: (acc, var1, var2) => {
                // @ts-expect-error we know var1, var2 and acc are numbers
                return acc - var1 - var2;
            },
            varargs: false,
        });
        const result = db.prepare(`
    SELECT x, sumint(y, 10) OVER (
      ORDER BY x ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
    ) AS sum_y
    FROM t3 ORDER BY x;
  `).all();
        nodeAssert.deepStrictEqual(result, [
            { __proto__: null, x: "a", sum_y: 3 },
            { __proto__: null, x: "b", sum_y: 6 },
            { __proto__: null, x: "c", sum_y: -5 },
        ]);
        nodeAssert.throws(() => {
            db.prepare(`
      SELECT x, sumint(y) OVER (
        ORDER BY x ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
      ) AS sum_y
      FROM t3 ORDER BY x;
    `);
        }, {
            code: "ERR_SQLITE_ERROR",
            message: "wrong number of arguments to function sumint()",
        });
    }
    catch (e_5) {
        env_5.error = e_5;
        env_5.hasError = true;
    }
    finally {
        __disposeResources(env_5);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate varargs: throws if an incorrect number of arguments is provided when false", () => {
    const env_6 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_6, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.aggregate("sum_int", {
            start: 0,
            step: (_acc, var1, var2, var3) => {
                // @ts-expect-error we know var1 and var2 are numbers
                return var1 + var2 + var3;
            },
            varargs: false,
        });
        nodeAssert.throws(() => {
            db.prepare("SELECT sum_int(1, 2, 3, 4)").get();
        }, {
            code: "ERR_SQLITE_ERROR",
            message: "wrong number of arguments to function sum_int()",
        });
    }
    catch (e_6) {
        env_6.error = e_6;
        env_6.hasError = true;
    }
    finally {
        __disposeResources(env_6);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate: directOnly is false by default", () => {
    const env_7 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_7, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.aggregate("func", {
            start: 0,
            // @ts-expect-error we know acc and value are numbers
            step: (acc, value) => acc + value,
            // @ts-expect-error we know acc and value are numbers
            inverse: (acc, value) => acc - value,
        });
        db.exec(`
    CREATE TABLE t3(x, y);
    INSERT INTO t3 VALUES ('a', 4),
                          ('b', 5),
                          ('c', 3);
  `);
        db.exec(`
    CREATE TRIGGER test_trigger
    AFTER INSERT ON t3
    BEGIN
        SELECT func(1) OVER ();
    END;
  `);
        // TRIGGER will work fine with the window function
        db.exec("INSERT INTO t3 VALUES('d', 6)");
    }
    catch (e_7) {
        env_7.error = e_7;
        env_7.hasError = true;
    }
    finally {
        __disposeResources(env_7);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate: SQLITE_DIRECT_ONLY flag when true", () => {
    const env_8 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_8, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.aggregate("func", {
            start: 0,
            // @ts-expect-error we know acc and value are numbers
            step: (acc, value) => acc + value,
            // @ts-expect-error we know acc and value are numbers
            inverse: (acc, value) => acc - value,
            directOnly: true,
        });
        db.exec(`
    CREATE TABLE t3(x, y);
    INSERT INTO t3 VALUES ('a', 4),
                          ('b', 5),
                          ('c', 3);
  `);
        db.exec(`
    CREATE TRIGGER test_trigger
    AFTER INSERT ON t3
    BEGIN
        SELECT func(1) OVER ();
    END;
  `);
        nodeAssert.throws(() => {
            db.exec("INSERT INTO t3 VALUES('d', 6)");
        }, {
            code: "ERR_SQLITE_ERROR",
            message: /unsafe use of func\(\)/,
        });
    }
    catch (e_8) {
        env_8.error = e_8;
        env_8.hasError = true;
    }
    finally {
        __disposeResources(env_8);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate start option as a value", () => {
    const env_9 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_9, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        db.aggregate("sum_int", {
            start: 0,
            // @ts-expect-error we know acc and value are numbers
            step: (acc, value) => acc + value,
        });
        const result = db.prepare("SELECT sum_int(value) as total FROM data").get();
        nodeAssert.deepStrictEqual(result, { __proto__: null, total: 6 });
    }
    catch (e_9) {
        env_9.error = e_9;
        env_9.hasError = true;
    }
    finally {
        __disposeResources(env_9);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate start option as a function", () => {
    const env_10 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_10, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        db.aggregate("sum_int", {
            start: () => 0,
            // @ts-expect-error we know acc and value are numbers
            step: (acc, value) => acc + value,
        });
        const result = db.prepare("SELECT sum_int(value) as total FROM data").get();
        nodeAssert.deepStrictEqual(result, { __proto__: null, total: 6 });
    }
    catch (e_10) {
        env_10.error = e_10;
        env_10.hasError = true;
    }
    finally {
        __disposeResources(env_10);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate start: can hold any js value", () => {
    const env_11 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_11, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        // @ts-expect-error outdated type definition
        db.aggregate("sum_int", {
            start: () => [],
            step: (acc, value) => {
                // @ts-expect-error we know acc is an array
                return [...acc, value];
            },
            // @ts-expect-error we know acc is an array
            result: (acc) => acc.join(", "),
        });
        const result = db.prepare("SELECT sum_int(value) as total FROM data").get();
        nodeAssert.deepStrictEqual(result, { __proto__: null, total: "1, 2, 3" });
    }
    catch (e_11) {
        env_11.error = e_11;
        env_11.hasError = true;
    }
    finally {
        __disposeResources(env_11);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate start: if start throws an error", () => {
    const env_12 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_12, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        db.aggregate("agg", {
            start: () => {
                throw new Error("start error");
            },
            step: () => null,
        });
        nodeAssert.throws(() => {
            db.prepare("SELECT agg()").get();
        }, {
            message: "start error",
        });
    }
    catch (e_12) {
        env_12.error = e_12;
        env_12.hasError = true;
    }
    finally {
        __disposeResources(env_12);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate throws if step throws an error", () => {
    const env_13 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_13, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        db.aggregate("agg", {
            start: 0,
            step: () => {
                throw new Error("step error");
            },
        });
        nodeAssert.throws(() => {
            db.prepare("SELECT agg()").get();
        }, {
            message: "step error",
        });
    }
    catch (e_13) {
        env_13.error = e_13;
        env_13.hasError = true;
    }
    finally {
        __disposeResources(env_13);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate throws if result throws an error", () => {
    const env_14 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_14, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE data (value INTEGER)");
        db.exec("INSERT INTO data VALUES (1), (2), (3)");
        db.aggregate("sum_int", {
            start: 0,
            step: (acc, value) => {
                // @ts-expect-error we know acc and value are numbers
                return acc + value;
            },
            result: () => {
                throw new Error("result error");
            },
        });
        nodeAssert.throws(() => {
            db.prepare("SELECT sum_int(value) as result FROM data").get();
        }, {
            message: "result error",
        });
    }
    catch (e_14) {
        env_14.error = e_14;
        env_14.hasError = true;
    }
    finally {
        __disposeResources(env_14);
    }
});
Deno.test("[node/sqlite] DatabaseSync.aggregate: throws an error when trying to use as window function but didn't provide options.inverse", () => {
    const env_15 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_15, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec(`
    CREATE TABLE t3(x, y);
    INSERT INTO t3 VALUES ('a', 4),
                          ('b', 5),
                          ('c', 3);
  `);
        db.aggregate("sumint", {
            start: 0,
            // @ts-expect-error we know total and nextValue are numbers
            step: (total, nextValue) => total + nextValue,
        });
        nodeAssert.throws(() => {
            db.prepare(`
      SELECT x, sumint(y) OVER (
        ORDER BY x ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
      ) AS sum_y
      FROM t3 ORDER BY x;
    `);
        }, {
            code: "ERR_SQLITE_ERROR",
            message: "sumint() may not be used as a window function",
        });
    }
    catch (e_15) {
        env_15.error = e_15;
        env_15.hasError = true;
    }
    finally {
        __disposeResources(env_15);
    }
});
Deno.test("[node/sqlite] accept Buffer paths", () => {
    const dbPath = `${tempDir}/buffer_path.db`;
    const backupPath = `${tempDir}/buffer_path_backup.db`;
    const dbPathBuffer = node_buffer_1.Buffer.from(dbPath);
    const backupPathBuffer = node_buffer_1.Buffer.from(backupPath);
    const db = new node_sqlite_1.DatabaseSync(dbPathBuffer);
    db.exec("CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)");
    db.exec("INSERT INTO test (name) VALUES ('Deno')");
    (0, node_sqlite_1.backup)(db, backupPathBuffer);
    db.close();
    Deno.removeSync(dbPath);
    Deno.removeSync(backupPath);
});
Deno.test("[node/sqlite] accept URL paths", () => {
    const dbPath = `file://${tempDir}/url_path.db`;
    const backupPath = `file://${tempDir}/url_path_backup.db`;
    const dbPathUrl = new URL(dbPath);
    const backupPathUrl = new URL(backupPath);
    const db = new node_sqlite_1.DatabaseSync(dbPathUrl);
    db.exec("CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)");
    db.exec("INSERT INTO test (name) VALUES ('Deno')");
    (0, node_sqlite_1.backup)(db, backupPathUrl);
    db.close();
    Deno.removeSync(dbPathUrl);
    Deno.removeSync(backupPathUrl);
});
Deno.test("[node/sqlite] database backup fails when dest file is not writable", async () => {
    const env_16 = { stack: [], error: void 0, hasError: false };
    try {
        const readonlyDestDb = `${tempDir}/readonly_backup.db`;
        const db = __addDisposableResource(env_16, new node_sqlite_1.DatabaseSync(":memory:"), false);
        (0, node_fs_1.writeFileSync)(readonlyDestDb, "", { mode: 0o444 });
        await nodeAssert.rejects(async () => {
            await (0, node_sqlite_1.backup)(db, readonlyDestDb);
        }, {
            code: "ERR_SQLITE_ERROR",
            message: "attempt to write a readonly database",
        });
        Deno.removeSync(readonlyDestDb);
    }
    catch (e_16) {
        env_16.error = e_16;
        env_16.hasError = true;
    }
    finally {
        __disposeResources(env_16);
    }
});
Deno.test("[node/sqlite] progress function to have been called at least once", async () => {
    const env_17 = { stack: [], error: void 0, hasError: false };
    try {
        const destDb = `${tempDir}/backup_progress.db`;
        const db = __addDisposableResource(env_17, new node_sqlite_1.DatabaseSync(":memory:"), false);
        populate(db, 100);
        let totalPages;
        let remainingPages;
        await (0, node_sqlite_1.backup)(db, destDb, {
            rate: 1,
            progress: (progress) => {
                totalPages ?? (totalPages = progress.totalPages);
                remainingPages ?? (remainingPages = progress.remainingPages);
            },
        });
        (0, assert_1.assertEquals)(typeof totalPages, "number");
        (0, assert_1.assertEquals)(typeof remainingPages, "number");
        Deno.removeSync(destDb);
    }
    catch (e_17) {
        env_17.error = e_17;
        env_17.hasError = true;
    }
    finally {
        __disposeResources(env_17);
    }
});
Deno.test("[node/sqlite] backup fails when progress function throws", async () => {
    const env_18 = { stack: [], error: void 0, hasError: false };
    try {
        const destDb = `${tempDir}/backup_progress.db`;
        const db = __addDisposableResource(env_18, new node_sqlite_1.DatabaseSync(":memory:"), false);
        populate(db, 100);
        await nodeAssert.rejects(async () => {
            await (0, node_sqlite_1.backup)(db, destDb, {
                rate: 1,
                progress: () => {
                    throw new Error("progress error");
                },
            });
        }, {
            message: "progress error",
        });
        Deno.removeSync(destDb);
    }
    catch (e_18) {
        env_18.error = e_18;
        env_18.hasError = true;
    }
    finally {
        __disposeResources(env_18);
    }
});
Deno.test("[node/sqlite] backup fails when source db is invalid", async () => {
    const env_19 = { stack: [], error: void 0, hasError: false };
    try {
        const database = __addDisposableResource(env_19, new node_sqlite_1.DatabaseSync(":memory:"), false);
        const destDb = `${tempDir}/other_backup_progress.db`;
        await nodeAssert.rejects(async () => {
            await (0, node_sqlite_1.backup)(database, destDb, {
                rate: 1,
                source: "invalid",
            });
        }, {
            message: "unknown database invalid",
        });
        Deno.removeSync(destDb);
    }
    catch (e_19) {
        env_19.error = e_19;
        env_19.hasError = true;
    }
    finally {
        __disposeResources(env_19);
    }
});
Deno.test("[node/sqlite] backup fails when path cannot be opened", async () => {
    const env_20 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_20, new node_sqlite_1.DatabaseSync(":memory:"), false);
        await nodeAssert.rejects(async () => {
            await (0, node_sqlite_1.backup)(db, `${tempDir}/invalid/backup.db`);
        }, {
            message: "unable to open database file",
        });
    }
    catch (e_20) {
        env_20.error = e_20;
        env_20.hasError = true;
    }
    finally {
        __disposeResources(env_20);
    }
});
// https://github.com/nodejs/node/blob/591ba692bfe30408e6a67397e7d18bfa1b9c3561/test/parallel/test-sqlite-backup.mjs#L311-L314
Deno.test("[node/sqlite] backup has correct name and length", () => {
    (0, assert_1.assertEquals)(node_sqlite_1.backup.name, "backup");
    (0, assert_1.assertEquals)(node_sqlite_1.backup.length, 2);
});
// https://github.com/denoland/deno/issues/31719 - numbered positional parameters
Deno.test("[node/sqlite] numbered positional parameters (?1, ?2) should work", () => {
    const env_21 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_21, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL
    )
  `);
        // Test basic numbered parameters
        const stmt = db.prepare("INSERT INTO users (name, email) VALUES (?1, ?2)");
        const result = stmt.run("Alice", "alice@example.com");
        (0, assert_1.assertEquals)(result.changes, 1);
        // Verify the data was inserted correctly
        const row = db.prepare("SELECT name, email FROM users WHERE id = 1").get();
        (0, assert_1.assertEquals)(row, {
            name: "Alice",
            email: "alice@example.com",
            __proto__: null,
        });
    }
    catch (e_21) {
        env_21.error = e_21;
        env_21.hasError = true;
    }
    finally {
        __disposeResources(env_21);
    }
});
// https://github.com/denoland/deno/issues/31719 - numbered positional parameters
Deno.test("[node/sqlite] numbered parameters can be reused (?1 appearing multiple times)", () => {
    const env_22 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_22, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec(`
    CREATE TABLE nodes (
      id INTEGER PRIMARY KEY,
      parent_id INTEGER
    )
  `);
        db.exec("INSERT INTO nodes (id, parent_id) VALUES (1, NULL), (2, 1), (3, 1), (4, 2)");
        // Use same parameter twice - important use case for SQLite
        const stmt = db.prepare("SELECT * FROM nodes WHERE id = ?1 OR parent_id = ?1 ORDER BY id");
        const rows = stmt.all(1);
        (0, assert_1.assertEquals)(rows.length, 3); // id=1, and two nodes with parent_id=1
        (0, assert_1.assertEquals)(rows[0], { id: 1, parent_id: null, __proto__: null });
        (0, assert_1.assertEquals)(rows[1], { id: 2, parent_id: 1, __proto__: null });
        (0, assert_1.assertEquals)(rows[2], { id: 3, parent_id: 1, __proto__: null });
    }
    catch (e_22) {
        env_22.error = e_22;
        env_22.hasError = true;
    }
    finally {
        __disposeResources(env_22);
    }
});
// https://github.com/denoland/deno/issues/31719 - numbered positional parameters
Deno.test("[node/sqlite] numbered parameters in different order (?2, ?1)", () => {
    const env_23 = { stack: [], error: void 0, hasError: false };
    try {
        const db = __addDisposableResource(env_23, new node_sqlite_1.DatabaseSync(":memory:"), false);
        db.exec("CREATE TABLE test (a TEXT, b TEXT)");
        // Parameters appear as ?2, ?1 in SQL but binding should still work positionally
        const stmt = db.prepare("INSERT INTO test (a, b) VALUES (?2, ?1)");
        stmt.run("first_arg", "second_arg");
        const row = db.prepare("SELECT a, b FROM test").get();
        // first_arg binds to ?1, second_arg binds to ?2
        // SQL puts ?2 in column a, ?1 in column b
        (0, assert_1.assertEquals)(row, { a: "second_arg", b: "first_arg", __proto__: null });
    }
    catch (e_23) {
        env_23.error = e_23;
        env_23.hasError = true;
    }
    finally {
        __disposeResources(env_23);
    }
});
