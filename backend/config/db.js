import mysql from "mysql2/promise";

let pool;

export function createPool() {
  if (pool) {
    return pool;
  }
  pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "school_elearning",
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    multipleStatements: true
  });
  return pool;
}

export function getPool() {
  if (!pool) {
    throw new Error("Database pool not initialized");
  }
  return pool;
}
