/* ==========================================
   Planet Fitness Itahari — Database (sql.js)
   Pure JavaScript SQLite — no C++ compiler needed
   ========================================== */
const path = require("path");
const fs   = require("fs");

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, "../database/planetfitness.db");

const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

let _db  = null;
let _SQL = null;

async function initDb() {
  if (_db) return _db;
  const initSqlJs = require("sql.js");
  _SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    _db = new _SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    _db = new _SQL.Database();
  }
  _db.run("PRAGMA foreign_keys = ON;");
  return _db;
}

function saveDb() {
  if (!_db) return;
  fs.writeFileSync(DB_PATH, Buffer.from(_db.export()));
}

setInterval(() => { try { saveDb(); } catch(e) {} }, 5000);
process.on("exit",    saveDb);
process.on("SIGINT",  () => { saveDb(); process.exit(0); });
process.on("SIGTERM", () => { saveDb(); process.exit(0); });

function getDb() {
  if (!_db) throw new Error("DB not initialized. Call await initDb() first.");
  return {
    run(sql, params = []) {
      _db.run(sql, params);
      const info = _db.exec("SELECT last_insert_rowid() as id, changes() as ch");
      const row  = info[0]?.values[0] || [0, 0];
      saveDb();
      return { lastInsertRowid: row[0], changes: row[1] };
    },
    get(sql, params = []) {
      const stmt = _db.prepare(sql);
      stmt.bind(params);
      if (!stmt.step()) { stmt.free(); return undefined; }
      const row = stmt.getAsObject();
      stmt.free();
      return row;
    },
    all(sql, params = []) {
      const results = _db.exec(sql, params);
      if (!results.length) return [];
      const { columns, values } = results[0];
      return values.map(row => {
        const obj = {};
        columns.forEach((col, i) => { obj[col] = row[i]; });
        return obj;
      });
    },
    exec(sql) { _db.run(sql); saveDb(); },
    pragma(s)  { _db.run(`PRAGMA ${s};`); },
  };
}

module.exports = { getDb, initDb, saveDb };
