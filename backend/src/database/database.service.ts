import {Injectable, Logger, OnModuleDestroy, OnModuleInit} from '@nestjs/common';
import {Pool} from "pg";
import {readFileSync} from "node:fs";

// Dekoratør, der gør det muligt at oprette og inject vores service i andre dele af vores applikation
@Injectable()
// OnModuleInit kører og test DB forbindelsen. Destroy lukker forbindelsen
export class DatabaseService implements OnModuleInit, OnModuleDestroy{
    // Der bliver brugt logger til at skrive beskeder til NestJS
    // Herunder angiver vi klassens navn som logger kontekst (DatabaseService.name)
    private readonly logger = new Logger(DatabaseService.name);

    // Pool er vores samling af databaseforbindelser som den genbruges
    private readonly pool = new Pool({
        // Henter vores variabler fra .env
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        // readFileSync er fra node.js og læser fra filen. Det vil ikke stå i koden
        password: readFileSync(process.env.DB_PASSWORD_FILE ?? '', 'utf-8').trim(),
    });

    // NestJS hook, der kaldes, når modulet starter
    // Test forbindelsen til DB
    async onModuleInit(){
        // Lytter efter fejl på connection poolen
        this.pool.on('error', (error) => this.logger.error(error.message));
        // Test forbindelsen så vi ved at DB svarer tilbage
        await this.pool.query('SELECT 1');
        this.logger.log('Connection to DB succeeded');
    }

    async onModuleDestroy() {
        await this.pool.end()
    }

    // genbrugs-query så vi kan bruge det fra andre services
    // Dette ville senere hjælpe os at forhindre SQL injection
    async query(sql: string, values: unknown[] = [] ){
        const result = await this.pool.query(sql, values);
        return result.rows;
    }
}
