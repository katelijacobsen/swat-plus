import { ShiftModule } from './shifts/shift.module.js';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationModule} from "@nestjs/authentication";
import { AuthorizationModule } from "@nestjs/authorization";
import { ThrottlerGuard, ThrottlerModule, minutes } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { readFileSync} from "node:fs";
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    // Højst 100 kald i minuttet pr. IP-adresse. Tællerne nulstilles ved genstart.
    ThrottlerModule.forRoot([{ ttl: minutes(1), limit: 100 }]),
    AuthenticationModule.forRoot({
      accessToken: {
        key: readFileSync(process.env.JWT_SECRET_FILE ?? 'TOKEN_SECRET')
      },
      refreshToken: false,
    }),
    AuthorizationModule.forRoot(),
    UsersModule,
    ShiftModule,
    DatabaseModule,
    HealthModule,
    AuthModule
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
