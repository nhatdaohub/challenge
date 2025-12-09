import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';

export interface Database {
  run: (sql: string, params?: any[]) => Promise<void>;
  get: (sql: string, params?: any[]) => Promise<any>;
  all: (sql: string, params?: any[]) => Promise<any[]>;
  close: () => Promise<void>;
}

class DatabaseConnection {
  private db: sqlite3.Database | null = null;

  async connect(dbPath: string): Promise<Database> {
    return new Promise((resolve, reject) => {
      const absolutePath = path.resolve(dbPath);
      this.db = new sqlite3.Database(absolutePath, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log(`Connected to SQLite database at ${absolutePath}`);
          resolve(this.getDatabase());
        }
      });
    });
  }

  private getDatabase(): Database {
    if (!this.db) {
      throw new Error('Database not connected');
    }

    const db = this.db;

    return {
      run: promisify(db.run.bind(db)),
      get: promisify(db.get.bind(db)),
      all: promisify(db.all.bind(db)),
      close: promisify(db.close.bind(db)),
    };
  }
}

export const dbConnection = new DatabaseConnection();
