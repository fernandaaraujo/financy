import Database from 'better-sqlite3'
import { readdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const TEST_DB = 'test.db'

/**
 * Recreates the SQLite test database (test.db) by employing every migration in prisma/migrations, in order, before the test run.
 */
export default function setup() {
  rmSync(TEST_DB, { force: true })
  const db = new Database(TEST_DB)
  const migrationsDir = join('prisma', 'migrations')
  const migrations = readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

  for (const migration of migrations) {
    db.exec(readFileSync(join(migrationsDir, migration, 'migration.sql'), 'utf8'))
  }
  db.close()

  return () => rmSync(TEST_DB, { force: true })
}
