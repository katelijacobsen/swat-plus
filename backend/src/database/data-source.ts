import { DataSource } from 'typeorm';
import { readFileSync } from 'node:fs';

// Bruges kun af TypeORM's CLI til migrationer
// Appen bruger DatabaseModule
export default new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: readFileSync(process.env.DB_PASSWORD_FILE ?? '', 'utf-8').trim(),
    database: process.env.DB_NAME,
    // De byggede migrationer i dist/database/migrations
    migrations: [import.meta.dirname + '/migrations/*.js'],
});