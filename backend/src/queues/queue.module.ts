import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QueueEntity } from './queue.entity.js';
import { UserEntity } from '../users/user.entity.js';
import { QueueService } from './queue.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([QueueEntity, UserEntity])],
  providers: [QueueService],
})
export class QueueModule {}
