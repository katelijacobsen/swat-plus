import {Column, DeleteDateColumn, Entity, PrimaryGeneratedColumn} from "typeorm";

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

    @DeleteDateColumn({ name: 'deleted_at'})
    deleted_at: Date | null;

}