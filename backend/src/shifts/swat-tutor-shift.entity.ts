import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

// En række betyder: denne tutor er sat på denne vagt
// Dette skal ses som vores Junction table her
@Entity('swat_tutor_shift')
export class SwatTutorShiftEntity {
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id: number;

    @Column({name: 'swat_tutor_fk', type: 'integer'})
    tutorId: number;

    @Column({name: 'shift_fk', type: 'integer'})
    shiftId: number;
}