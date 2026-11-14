import { QueryTypes } from 'sequelize';
import { BaseMigrationRunner, type MigrationDirection } from '../migration.runner.ts';

export class SqliteMigrationRunner extends BaseMigrationRunner {
    async run(direction: MigrationDirection): Promise<void> {
        const [journal] = await this.sequelize.query<{ journal_mode: string }>(
            'PRAGMA journal_mode = WAL',
            { type: QueryTypes.SELECT },
        );
        if (
            journal?.journal_mode !== 'wal'
            && !(this.sequelize.options.storage === ':memory:' && journal?.journal_mode === 'memory')
        ) {
            throw new Error('Could not enable SQLite WAL mode.');
        }

        // SQLite requires foreign keys to be disabled before rebuilding referenced tables.
        await this.sequelize.query('PRAGMA foreign_keys = OFF');
        try {
            await this.sequelize.query('BEGIN IMMEDIATE TRANSACTION');
            try {
                await this.migrate(direction);
                const violations = await this.sequelize.query('PRAGMA foreign_key_check', {
                    type: QueryTypes.SELECT,
                });
                if (violations.length > 0) {
                    throw new Error('Migration would leave invalid foreign key references.');
                }
                await this.sequelize.query('COMMIT');
            } catch (error) {
                await this.sequelize.query('ROLLBACK');
                throw error;
            }
        } finally {
            await this.sequelize.query('PRAGMA foreign_keys = ON');
        }
    }
}
