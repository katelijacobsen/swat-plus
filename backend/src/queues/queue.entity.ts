import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { UserEntity } from '../users/user.entity.js';

export const QUEUE_STATUSES = [
  'pending',
  'declined',
  'confirmed',
  'done',
] as const;
export type QueueStatus = (typeof QUEUE_STATUSES)[number];

@Entity('queues')
export class QueueEntity {
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id: number;

  @Column({ name: 'student_fk', type: 'integer' })
  studentId: number;

  @Column({ name: 'assigned_swat_tutor_fk', type: 'integer', nullable: true })
  assigned_tutorId: number | null;

  @ManyToOne(() => UserEntity, { nullable: false })
  @JoinColumn({ name: 'student_fk' })
  student: Relation<UserEntity>;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'assigned_swat_tutor_fk' })
  tutor: Relation<UserEntity> | null;

  @Column({ name: 'info', type: 'varchar', length: 200, nullable: true })
  info: string | null;

  @Column({
    type: 'enum',
    enum: QUEUE_STATUSES,
    enumName: 'queue_status',
    default: 'pending',
  })
  status: QueueStatus;

  @Column({ name: 'created_at', type: 'timestamptz', default: () => 'now()' })
  created_at: Date;
  @Column({ name: 'updated_at', type: 'timestamptz', default: () => 'now()' })
  updated_at: Date;
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deleted_at: Date | null;
}
