import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

export const initDb = async () => {
  if (db) return db; // ⛔ kalau sudah ada, jangan init lagi

  db = await SQLite.openDatabaseAsync("kwalaspace.db");
  console.log("DB opened at:", db.databasePath);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      gender TEXT,
      birthDate TEXT,
      pin TEXT,
      isOnboarded INTEGER DEFAULT 0
    );
  `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS journaling (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      date TEXT,
      mood TEXT,
      topic TEXT,
      content TEXT
    );
  `);

  return db;
};

export const getDb = () => {
  if (!db) throw new Error("DB not initialized");
  return db;
};

export const clearAllTables = async () => {
  const db = getDb();

  await db.execAsync(`
    DROP TABLE IF EXISTS profile;
    DROP TABLE IF EXISTS journaling;
  `);

  // Buat ulang tabel supaya app gak error setelah reset
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      gender TEXT,
      birthDate TEXT,
      pin TEXT,
      isOnboarded INTEGER DEFAULT 0
    );
  `);

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS journaling (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      date TEXT,
      mood TEXT,
      topic TEXT,
      content TEXT
    );
  `);

  console.log("✅ Semua data dihapus dan tabel dibuat ulang.");
};
