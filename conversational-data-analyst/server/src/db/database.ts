import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import dotenv from "dotenv";
dotenv.config({ path: process.env.ENV_FILE ?? "server/.env" });

const configured = process.env.DATABASE_PATH ?? "./data/banking.sqlite";
const dbPath = path.resolve(process.cwd(), configured);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new Database(dbPath);
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");
