import {Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from "typeorm";
import {RoleEntity} from "../roles/role.entity.js";

@Entity('users')
export class UserEntity {
    @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
    id: number;

    @Column()
    firstname: string;

    @Column()
    lastname: string;

    @Column()
    email: string;

    @Column({name: 'hashed_password', select: false})
    hashedPassword: string;

    @ManyToOne(() => RoleEntity)
    @JoinColumn({name: 'user_type_fk'})
    role: RoleEntity;

    @DeleteDateColumn({name: 'deleted_at'})
    deletedAt: Date | null;
}
