import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import {UserModel} from "./user.model.js";
import {InjectRepository} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import { Repository, QueryFailedError, Brackets, EntityManager, DataSource} from "typeorm";
import { PasswordHasher } from "@nestjs/authentication";
import {BadRequestException, ConflictException, Injectable, NotFoundException} from "@nestjs/common";
import { DatabaseError} from "pg";
import {ListUsersQueryDto} from "../dto/list-users-query.dto/list-users-query.dto.js";
import {AuditLogEntity} from "../audit-log-entity.js";


// Vores service finder data frem

// Dekoratør: vi markerer klassen som NestJS kan oprette og dele ud
@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
        private readonly dataSource: DataSource
    ) {}

    private readonly passwordHasher = new PasswordHasher();

    // Get all the user: filtrér på rolle, søg og side med cursor
    async findAll(query: ListUsersQueryDto) {
        const builder = this.usersRepository
            .createQueryBuilder('user')
            .where('user.id > :after', {after: query.after})
            .orderBy('user.id', 'ASC')
            .take(query.limit);

        if (query.role) {
            builder.andWhere('user.role = :role', {role: query.role});
        }

        // Hvert ord skal passe på mindst ét felt, så "mathias nielsen" finder Mathias Nielsen
        const words = (query.q ?? '').split(/\s+/).filter(Boolean);
        words.forEach((word, i) => {
            builder.andWhere(new Brackets((either) => {
                either
                    .where(`user.firstname ILIKE :word${i}`)
                    .orWhere(`user.lastname ILIKE :word${i}`)
                    .orWhere(`user.email ILIKE :word${i}`);
            }));
            builder.setParameter(`word${i}`, `%${this.escapeLike(word)}%`);
        });

        const users = await builder.getMany();
        return users.map((user) => this.toModel(user));
    }

    // Get one user with ID
    async findOne(id: number) {
        const user = await this.usersRepository.findOne({
            where: {id},
        });
        // Error besked med NotFoundException fra NestJS i stedet for Error. Default er 404
        if (!user) {
            throw new NotFoundException(`Could not find user with id ${id}`)
        }
        return this.toModel(user);
    }

    // create the user
    async create(createUserDto: CreateUserDto, actorId: number) {
        // Define the user (objekt)
        const user = this.usersRepository.create({
            firstname: createUserDto.firstname,
            lastname: createUserDto.lastname,
            email: createUserDto.email,
            role: createUserDto.role,
            hashedPassword: await this.passwordHasher.hash(createUserDto.password),
        });

        try {
            // Brugeren og historikken gemmes i samme transaktion
            const saved = await this.dataSource.transaction(async (manager) => {
                const created = await manager.save(user);
                await this.writeHistory(manager, actorId, 'user.create', created.id, null, {role: created.role});
                return created;
            });
            return this.toModel(saved);
        } catch (error) {
            if (this.isEmailTaken(error)) {
                throw new ConflictException('Email already taken')
            }
            throw error
        }
    }

    // Update the user
    async update(id: number, updateUserDto: UpdateUserDto, actorId: number) {
        // PATCH uden felter. Intet at opdatere
        if (Object.keys(updateUserDto).length === 0) {
            throw new BadRequestException('Nothing to update');
        }

        try {
            await this.dataSource.transaction(async (manager) => {
                // Læser "før" og låser rækken, så to samtidige ændringer ikke læser det samme "før"
                const before = await manager.findOne(UserEntity, {
                    where: {id},
                    lock: {mode: 'pessimistic_write'},
                });
                if (!before) {
                    throw new NotFoundException(`Could not find user with id ${id}`);
                }

                await manager.update(UserEntity, id, updateUserDto);

                // Navn og email er persondata og kommer ikke i historikken, kun hvilke felter der blev rettet
                await this.writeHistory(manager, actorId, 'user.update', id,
                    {role: before.role},
                    {role: updateUserDto.role ?? before.role, changed: Object.keys(updateUserDto)},
                );
            });
        } catch (error) {
            if (this.isEmailTaken(error)) {
                throw new ConflictException(`Email is already in use`);
            }
            throw error;
        }

        // Henter brugeren igen med rollen, så svaret er det samme som GET /users/:id
        return this.findOne(id);
    }

    // delete the user
    // Vælger at lave en soft delete for at gemme historikken, men ikke data af bruger
    async remove(id: number, actorId: number){
        await this.dataSource.transaction(async (manager) => {
            // updater deleted_at i db
            const result = await manager.softDelete(UserEntity, id);

            if(!result.affected)
                throw new NotFoundException(`Cannot find user no. ${id}`)

            await this.writeHistory(manager, actorId, 'user.deactivate', id, null, null);
        });
    }
    private isEmailTaken(error: unknown){
        return (
            error instanceof QueryFailedError &&
            error.driverError instanceof DatabaseError &&
            error.driverError.constraint === 'users_email_unique'
        )
    }

    private escapeLike(word: string):string {
        return word.replace(/[\\%_]/g, '\\$&');
    }

    private writeHistory(
        manager: EntityManager,
        actorId: number,
        action: string,
        entityId: number,
        before: Record<string, unknown> | null,
        after: Record<string, unknown> | null
    ) {
        return manager.save(AuditLogEntity, {actorId, action, entityType: 'user', entityId, before, after})
    }

    private toModel(user: UserEntity): UserModel{
        return {
            id: user.id,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            role: user.role,
        }
    }
}
