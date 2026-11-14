import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { QueryTypes } from 'sequelize';
import { createDatabase } from '../src/database.ts';
import { createMigrator, runMigrations } from '../src/tools/migration/migrate.ts';

test('age migration preserves existing users and their related records', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'user-age-migration-'));
    const database = await createDatabase(join(directory, 'test.db'));
    try {
        await createMigrator(database).migrator.up({ to: '00000001-initial_schema.cjs' });
        const query = database.getQueryInterface();
        const userId = randomUUID();
        const projectId = randomUUID();
        const tokenId = randomUUID();
        const now = new Date();
        await query.bulkInsert('users_table', [{
            id: userId,
            name: 'Existing',
            age: 30,
            email: 'existing@example.test',
            password_hash: 'hash',
            created_at: now,
            updated_at: now,
        }]);
        await query.bulkInsert('projects', [{
            id: projectId, name: 'Project', user_id: userId, created_at: now, updated_at: now,
        }]);
        await query.bulkInsert('access_tokens', [{
            id: tokenId,
            user_id: userId,
            token_hash: 'hash',
            expires_at: now,
            created_at: now,
            updated_at: now,
        }]);
        const roles = await database.query<{ id: string }>("SELECT id FROM roles WHERE name = 'basic'", { type: QueryTypes.SELECT });
        await query.bulkInsert('user_roles', [{ user_id: userId, role_id: roles[0].id }]);

        await runMigrations('up', database);
        const newUserId = randomUUID();
        await query.bulkInsert('users_table', [{
            id: newUserId,
            name: 'New',
            age: null,
            email: 'new@example.test',
            password_hash: 'hash',
            created_at: now,
            updated_at: now,
        }]);

        const users = await database.query<{ id: string; age: number | null }>('SELECT id, age FROM users_table', { type: QueryTypes.SELECT });
        assert.equal(users.find((user) => user.id === userId)?.age, 30);
        assert.equal(users.find((user) => user.id === newUserId)?.age, null);
        await Promise.all(['projects', 'access_tokens', 'user_roles'].map(async (table) => {
            const rows = await database.query(`SELECT * FROM ${table}`, { type: QueryTypes.SELECT });
            assert.equal(rows.length, 1, `${table} records were preserved`);
        }));
        assert.deepEqual(await database.query('PRAGMA foreign_key_check', {
            type: QueryTypes.SELECT,
        }), []);

        await assert.rejects(runMigrations('down', database));
        const stillPresent = await database.query(
            'SELECT id FROM users_table WHERE id = :id',
            { replacements: { id: newUserId }, type: QueryTypes.SELECT },
        );
        assert.equal(stillPresent.length, 1);
        await query.bulkDelete('users_table', { id: newUserId });
        await runMigrations('down', database);
        const projects = await database.query('SELECT id FROM projects', { type: QueryTypes.SELECT });
        assert.equal(projects.length, 1);
    } finally {
        await database.close();
        await rm(join(directory, 'test.db'), { force: true });
        await rmdir(directory);
    }
});
