import { BaseMigrationRunner, type MigrationDirection } from '../migration.runner.ts';

export class PostgresMigrationRunner extends BaseMigrationRunner {
    async run(direction: MigrationDirection): Promise<void> {
        await this.sequelize.transaction(() => this.migrate(direction));
    }
}
