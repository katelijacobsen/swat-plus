import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueueEntity } from './queue.entity.js';
import { In, IsNull, Repository, UpdateResult } from 'typeorm';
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
      where: { status: In(['confirmed', 'pending']) },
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
    this.assertTicketUpdated(result);
    const ticket = this.findTicketOrThrow(queueId);
    return ticket;
  }

  async completeTicket(tutorId: number, queueId: number) {
    await this.assertIfTicketExists(queueId);
    // Using Postgres querybuilder instead of repository here,
    // it allows the use of ex. COALESCE and is generally more flexible.
    const result = await this.queueRepository
      .createQueryBuilder()
      .update()
      .set({
        status: 'done',
        assigned_tutorId: () => 'COALESCE(assigned_swat_tutor_fk, :tutorId)',
      })
      .where({
        id: queueId,
        status: In(['confirmed', 'pending']),
        deleted_at: IsNull(),
      })
      .setParameter('tutorId', tutorId)
      .execute();
    this.assertTicketUpdated(result);
    const ticket = this.findTicketOrThrow(queueId);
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
  private assertTicketUpdated(result: UpdateResult) {
    if (result.affected === 0) {
      throw new ConflictException(
        'Ticket is no longer available for this action, 409',
      );
    }
  }
  private async findTicketOrThrow(queueId: number) {
    const ticket = await this.queueRepository.findOne({
      where: { id: queueId },
    });
    if (ticket === null) {
      throw new NotFoundException('Ticket not found, 404');
    }
    return ticket;
  }
}
