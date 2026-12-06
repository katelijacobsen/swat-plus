import { DataSource } from 'typeorm';
import { readFileSync } from 'node:fs';

// Bruges kun af TypeORM's CLI til migrationer
// Appen bruger DatabaseModule

// Neon: `neon env pull` skriver DATABASE_URL_UNPOOLED i .env. Migrationer skal bruge
// den direkte forbindelse (uden -pooler), fordi Neons pooler ikke holder én session.
// Docker: ingen URL, så DB_* og passwordet fra Docker-secret'en bruges som før.
const neonUrl = process.env.DATABASE_URL_UNPOOLED;

export default new DataSource({
    type: 'postgres',
    ...(neonUrl
        ? { url: neonUrl }
        : {
              host: process.env.DB_HOST,
              port: Number(process.env.DB_PORT),
              username: process.env.DB_USER,
              password: readFileSync(process.env.DB_PASSWORD_FILE ?? '', 'utf-8').trim(),
              database: process.env.DB_NAME,
          }),
    // De byggede migrationer i dist/database/migrations
    migrations: [import.meta.dirname + '/migrations/*.js'],
});