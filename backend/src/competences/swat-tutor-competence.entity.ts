import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity('swat_tutor_competences')
export class SwatTutorCompetenceEntity{
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id: number;

    @Column({ name: 'swat_tutor_fk', type: 'integer'})
    tutorId: number;

    @Column({name: 'competence_fk', type: 'integer'})
    competenceId: number;
}