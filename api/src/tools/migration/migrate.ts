import type { Sequelize } from 'sequelize-typescript';
import { PostgresMigrationRunner } from './runners/migration.postgres.ts';
import { SqliteMigrationRunner } from './runners/migration.sqlite.ts';
import type { MigrationDirection, MigrationRunner } from './migration.runner.ts';

export { createMigrator } from './migration.runner.ts';

export async function runMigrations(
    direction: MigrationDirection,
    sequelize: Sequelize,
): Promise<void> {
    let runner: MigrationRunner;
    switch (sequelize.getDialect()) {
    case 'sqlite':
        runner = new SqliteMigrationRunner(sequelize);
        break;
    case 'postgres':
        runner = new PostgresMigrationRunner(sequelize);
        break;
    default:
        throw new Error(`Unsupported migration dialect: ${sequelize.getDialect()}`);
    }
    await runner.run(direction);
}
