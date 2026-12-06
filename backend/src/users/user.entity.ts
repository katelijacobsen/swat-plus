import {Column, DeleteDateColumn, Entity, PrimaryGeneratedColumn} from "typeorm";
//roles
export const USER_TYPES = ['admin', 'coordinator', 'tutor', 'lector', 'student'] as const;

export type UserType = (typeof USER_TYPES) [number];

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

    @Column({name: 'user_type', type: 'enum', enum: USER_TYPES, enumName: 'user_type' })
    role: UserType;

    @DeleteDateColumn({name: 'deleted_at'})
    deletedAt: Date | null;
}
