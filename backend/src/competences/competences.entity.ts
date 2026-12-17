import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity('competences')
export class CompetencesEntity{
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id: number;
    @Column()
    title: string;
}