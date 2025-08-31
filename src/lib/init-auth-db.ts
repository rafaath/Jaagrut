import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "better-auth.db");
const db = new Database(dbPath);

// Drop and recreate Better Auth tables with correct schema
const createTables = () => {
  // Drop existing tables
  db.exec(`
    DROP TABLE IF EXISTS verification;
    DROP TABLE IF EXISTS account;
    DROP TABLE IF EXISTS session;
    DROP TABLE IF EXISTS user;
  `);

  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      name TEXT,
      image TEXT,
      emailVerified INTEGER DEFAULT 0,
      createdAt INTEGER DEFAULT (unixepoch()),
      updatedAt INTEGER DEFAULT (unixepoch())
    )
  `);

  // Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS session (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      expiresAt INTEGER NOT NULL,
      token TEXT UNIQUE,
      ipAddress TEXT,
      userAgent TEXT,
      createdAt INTEGER DEFAULT (unixepoch()),
      updatedAt INTEGER DEFAULT (unixepoch()),
      FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
    )
  `);

  // Accounts table (for OAuth providers) - with accountId column
  db.exec(`
    CREATE TABLE IF NOT EXISTS account (
      id TEXT PRIMARY KEY,
      accountId TEXT NOT NULL,
      providerId TEXT NOT NULL,
      userId TEXT NOT NULL,
      accessToken TEXT,
      refreshToken TEXT,
      idToken TEXT,
      accessTokenExpiresAt INTEGER,
      refreshTokenExpiresAt INTEGER,
      scope TEXT,
      password TEXT,
      createdAt INTEGER DEFAULT (unixepoch()),
      updatedAt INTEGER DEFAULT (unixepoch()),
      FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
    )
  `);

  // Verification tokens table with value column
  db.exec(`
    CREATE TABLE IF NOT EXISTS verification (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      value TEXT NOT NULL,
      expiresAt INTEGER NOT NULL,
      createdAt INTEGER DEFAULT (unixepoch()),
      updatedAt INTEGER DEFAULT (unixepoch())
    )
  `);

  console.log("✅ Better Auth database tables recreated with correct schema!");
};

// Run the initialization
try {
  createTables();
  db.close();
} catch (error) {
  console.error("Error initializing database:", error);
  db.close();
  process.exit(1);
}

export { createTables };