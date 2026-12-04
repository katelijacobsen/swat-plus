import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import {TypeOrmModule} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import {RoleEntity} from "../roles/role.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, RoleEntity])],
  controllers: [UsersController],
  // providers: klasser, som NestJS opretter og deler ud
  providers: [UsersService]
})
export class UsersModule {}
