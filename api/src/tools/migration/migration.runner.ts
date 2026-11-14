import type { QueryInterface } from 'sequelize';
import type { Sequelize } from 'sequelize-typescript';
import { SequelizeStorage, Umzug, type MigrationParams } from 'umzug';
import { discoverMigrations } from './discover-migrations.ts';

export type MigrationDirection = 'up' | 'down';

export interface MigrationRunner {
    run(direction: MigrationDirection): Promise<void>;
}

const migrationClasses = await discoverMigrations();

export abstract class BaseMigrationRunner implements MigrationRunner {
    private static readonly migrations = migrationClasses.map((MigrationClass) => {
        const migration = new MigrationClass();
        return {
            name: MigrationClass.migrationName,
            up: ({ context }: MigrationParams<QueryInterface>) => migration.up(context),
            down: ({ context }: MigrationParams<QueryInterface>) => migration.down(context),
        };
    });

    constructor(protected readonly sequelize: Sequelize) {}

    abstract run(direction: MigrationDirection): Promise<void>;

    static createMigrator(sequelize: Sequelize) {
        const storage = new SequelizeStorage({
            sequelize,
            timestamps: true,
            tableName: 'Migrations',
        });
        const migrator = new Umzug({
            migrations: BaseMigrationRunner.migrations,
            context: sequelize.getQueryInterface(),
            storage,
            logger: console,
        });
        return { migrator, storage };
    }

    protected async migrate(direction: MigrationDirection): Promise<void> {
        const { migrator, storage } = BaseMigrationRunner.createMigrator(this.sequelize);
        const executed = await storage.executed();
        const missing = executed.filter(
            (name) => !BaseMigrationRunner.migrations.some((migration) => migration.name === name),
        );
        if (missing.length > 0) {
            throw new Error(
                `Restore the source definitions for applied migrations: ${missing.join(', ')}`,
            );
        }
        if (direction === 'up') {
            await migrator.up();
        } else {
            await migrator.down();
        }
    }
}

export function createMigrator(sequelize: Sequelize) {
    return BaseMigrationRunner.createMigrator(sequelize);
}
