import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueueEntity } from './queue.entity.js';
import { IsNull, Repository, UpdateResult } from 'typeorm';
import { UserEntity } from '../users/user.entity.js';
import { CreateQueueDto } from '../dto/queues.dto/create-queue-dto.js';

@Injectable()
export class QueueService {
  constructor(
    @InjectRepository(QueueEntity)
    private readonly queueRepository: Repository<QueueEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  // ---------------------- CRUD --------------------- //
  async create(dto: CreateQueueDto, studentId: number): Promise<QueueEntity> {
    const currentHour = this.currentHour();

    this.assertQueueIsOpen(currentHour);
    const queue = this.queueRepository.create({
      studentId,
      info: dto.info,
    });
    await this.queueRepository.save(queue);
    return queue;
  }

  async findAll(): Promise<QueueEntity[]> {
    const tickets = await this.queueRepository.find({
      where: { status: 'pending' },
      order: { created_at: 'ASC' },
    });

    return tickets;
  }
  async findMine(studentId: number): Promise<QueueEntity[]> {
    const tickets = await this.queueRepository.find({
      where: { studentId },
      order: { created_at: 'DESC' },
    });
    return tickets;
  }
  async assignTutor(tutorId: number, queueId: number) {
    await this.assertIfTicketExists(queueId);
    const result = await this.queueRepository.update(
      {
        id: queueId,
        deleted_at: IsNull(),
        status: 'pending',
        assigned_tutorId: IsNull(),
      },
      {
        status: 'confirmed',
        assigned_tutorId: tutorId,
      },
    );
    this.assertIfTicketTaken(result);
    const ticket = await this.queueRepository.findOne({
      where: { id: queueId },
    });
    if (ticket === null) {
      throw new NotFoundException('Ticket not found, 404');
    }
    return ticket;
  }

  // -------------------------- Methods -------------------------------//
  private currentHour() {
    // To make sure the current hour works no matter if it's summer or winter time.
    // Also makes sure the time is within the right timezone.
    const currentHour = Number(
      new Date().toLocaleTimeString('en-GB', {
        hour: '2-digit',
        timeZone: 'Europe/Copenhagen',
        hourCycle: 'h23',
      }),
    );
    return currentHour;
  }
  //---- Exeption methods
  private assertQueueIsOpen(currentHour: number) {
    if (currentHour < 9 || currentHour >= 16) {
      throw new BadRequestException('Queue is out of school opening hours');
    }
  }

  private async assertIfTicketExists(queueId: number) {
    if (!(await this.queueRepository.existsBy({ id: queueId }))) {
      throw new NotFoundException('ticket not found, 404');
    }
  }
  private assertIfTicketTaken(result: UpdateResult) {
    if (result.affected === 0) {
      throw new ConflictException('ticket already updated by other tutor, 409');
    }
    // - Does the ticket exist?
    // - Has it been soft-deleted?
    // - Has another tutor already accepted it?
  }
}
