import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation} from "typeorm";
import {UserEntity} from "../users/user.entity.js";
import {ShiftEntity} from "./shift.entity.js";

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

    @ManyToOne(() => UserEntity)
    @JoinColumn({name: 'swat_tutor_fk'})
    tutor: Relation<UserEntity>;

    @ManyToOne(() => ShiftEntity, (shift) => shift.assignments)
    @JoinColumn({name: 'shift_fk'})
    shift: Relation<ShiftEntity>;
}