import { Database } from './connection';

export async function initializeDatabase(db: Database): Promise<void> {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await db.run(createTableSQL);
  console.log('Database tables initialized successfully');
}
