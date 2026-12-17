import {Column, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn} from "typeorm";
import {SwatTutorShiftEntity} from "./swat-tutor-shift.entity.js";

export const SHIFT_STATUSES = ['unassigned', 'pending', 'declined', 'confirmed'] as const;
export type ShiftStatus = (typeof SHIFT_STATUSES)[number];

@Entity('shifts')
export class ShiftEntity {
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id: number;

    @Column({ type: 'enum', enum: SHIFT_STATUSES, enumName: 'shift_status', default: 'unassigned'})
    status: ShiftStatus;

    @Column({name: 'starting_at', type: 'timestamptz'})
    starting_at: Date;

    @Column({ name: 'ending_at', type: 'timestamptz'})
    ending_at: Date;

    @Column({ type: 'varchar', length: 10, nullable: true})
    room: string | null;

    @DeleteDateColumn({ name: 'deleted_at'})
    deleted_at: Date | null;

    @OneToMany(() => SwatTutorShiftEntity, (assignment) => assignment.shift)
    assignments: SwatTutorShiftEntity[];
}