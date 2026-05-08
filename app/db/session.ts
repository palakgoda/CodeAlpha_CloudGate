import knex from 'knex';
import path from 'path';

/**
 * Layer 2: Execution Integrity (Parameterized Queries)
 * Rationale: By using Knex, we enforce parameterized queries for 100% of interactions.
 * The DB_URL is sourced from environment variables for DevOps compatibility.
 */

const DB_URL = process.env.DB_URL || 'cloudgate.sqlite';

export const db = knex({
  client: 'sqlite3',
  connection: {
    filename: DB_URL
  },
  useNullAsDefault: true,
});

export const initDb = async () => {
  const hasUsers = await db.schema.hasTable('users');
  if (!hasUsers) {
    await db.schema.createTable('users', (table) => {
      table.increments('id');
      table.string('username').unique();
      table.string('encrypted_password');
      table.string('role');
      table.timestamps(true, true);
    });
    
    // Seed an admin for audit testing
    console.log('[DB] Initializing schema and seed data...');
  }
};
