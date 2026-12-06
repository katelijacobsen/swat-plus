import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import {TypeOrmModule} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import {UserPolicy} from "./user.policy.js";


@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [UsersController],
  // providers: klasser, som NestJS opretter og deler ud
  providers: [UsersService, UserPolicy]
})
export class UsersModule {}
