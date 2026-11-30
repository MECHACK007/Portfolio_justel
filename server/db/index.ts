import "server-only";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

/** Pool mysql2 limité, créé à la demande (aucune connexion tant qu'aucune requête n'est faite). */
const g = globalThis as unknown as { __pool?: mysql.Pool };

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function pool() {
  if (!g.__pool) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquant.");
    g.__pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      connectionLimit: Number(process.env.DB_POOL_SIZE ?? 5),
      queueLimit: 50,
      timezone: "Z",
      charset: "utf8mb4",
      ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" } : undefined,
    });
    // Toutes les dates en UTC, y compris les valeurs par défaut CURRENT_TIMESTAMP calculées par MySQL
    // (sinon un serveur réglé sur l'heure locale décale tout d'une heure par rapport à l'application).
    g.__pool.pool.on("connection", (conn) => {
      conn.query("SET time_zone = '+00:00'");
    });
  }
  return g.__pool;
}

export function getDb() {
  return drizzle(pool(), { schema, mode: "default" });
}
export * as t from "./schema";
