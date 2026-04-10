import { createClient } from "@libsql/client";

const url = process.env.DATABASE_URL || "file:local.db";
const authToken = process.env.DATABASE_AUTH_TOKEN;

export const db = createClient({
  url,
  authToken,
});

export const initDb = async () => {
  // Create users table for Eliza Identity
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      eliza_token TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create projects table for "Game Generation"
  await db.execute(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT,
      description TEXT,
      metadata TEXT, -- JSON configuration for the game
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);

  // Create sprites table for generated assets
  await db.execute(`
    CREATE TABLE IF NOT EXISTS sprites (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      name TEXT,
      prompt TEXT,
      s3_url TEXT,
      metadata TEXT, -- columns, rows, etc.
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(id)
    )
  `);

  // Create scripts table for AI-generated game logic
  await db.execute(`
    CREATE TABLE IF NOT EXISTS scripts (
      id TEXT PRIMARY KEY,
      project_id TEXT,
      name TEXT,
      content TEXT, -- The actual code
      type TEXT, -- 'scene', 'behavior', 'global'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(project_id) REFERENCES projects(id)
    )
  `);
};
