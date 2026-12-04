import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity('roles')
export class RoleEntity {
    @PrimaryGeneratedColumn( 'identity', {generatedIdentity: "ALWAYS"})
    id: number;

    @Column()
    title: string;
}
