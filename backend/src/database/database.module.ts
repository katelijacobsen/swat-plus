import { Module } from '@nestjs/common';
import {TypeOrmModule} from "@nestjs/typeorm";
import {readFileSync} from "node:fs";

@Module({
  imports: [
      TypeOrmModule.forRoot({
        type: 'postgres',
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        username: process.env.POSTGRES_USER,
        password: readFileSync(process.env.DB_PASSWORD_FILE ?? '', 'utf-8').trim(),
        database: process.env.DB_NAME,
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
