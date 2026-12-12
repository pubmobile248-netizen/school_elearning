import pg from "pg";

const { Pool } = pg;

let pool;

export function createPool() {
  if (pool) {
    return pool;
  }
  const connectionString = process.env.DATABASE_URL;
  pool = new Pool(
    connectionString
      ? {
          connectionString,
          ssl:
            process.env.DB_SSL === "false"
              ? false
              : { rejectUnauthorized: false }
        }
      : {
          host: process.env.PGHOST || "localhost",
          port: Number(process.env.PGPORT) || 5432,
          user: process.env.PGUSER || "postgres",
          password: process.env.PGPASSWORD || "",
          database: process.env.PGDATABASE || "school_elearning"
        }
  );

  // Compatibility wrapper: mimic mysql2's pool.query() which resolves to
  // [rows, meta]. meta.insertId diisi dari RETURNING id (bila query
  // menyertakan RETURNING), meta.affectedRows dari rowCount.
  const rawQuery = pool.query.bind(pool);
  pool.query = async (text, params) => {
    const res = await rawQuery(text, params);
    const isInsert = /^\s*insert\b/i.test(text);
    const insertId =
      isInsert && res.rows.length > 0 ? res.rows[0].id ?? null : null;
    const meta = { insertId, affectedRows: res.rowCount };
    if (isInsert) {
      // mysql2 returns a ResultSetHeader-like object for INSERT
      return [meta, meta];
    }
    return [res.rows, meta];
  };

  return pool;
}

export function getPool() {
  if (!pool) {
    throw new Error("Database pool not initialized");
  }
  return pool;
}
