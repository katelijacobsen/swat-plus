import { Module } from '@nestjs/common';
import {TypeOrmModule} from "@nestjs/typeorm";
import {readFileSync} from "node:fs";

// Neon: DATABASE_URL er den poolede forbindelse (-pooler), som appen skal bruge.
// SSL styres af sslmode i URL'en. Docker: ingen URL, så DB_* bruges som før.
const neonUrl = process.env.DATABASE_URL;

@Module({
  imports: [
      TypeOrmModule.forRoot({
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
        entities: [],
        // skal overvejes om det skal være true eller false.
        // Der bliver nævnt, når den sættes til true retter TypeORM databasen efter klasserne.
        // Skal undersøges nærmer om det alligevel skal skiftes til 'true'.
        synchronize: false,
        autoLoadEntities: true,
      })
  ]
})
export class DatabaseModule {}
