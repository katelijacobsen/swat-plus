import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import {UserModel} from "./user.model.js";
import {InjectRepository} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import {Repository, QueryFailedError, Brackets, EntityManager, DataSource, In} from "typeorm";
import { PasswordHasher } from "@nestjs/authentication";
import {BadRequestException, ConflictException, Injectable, NotFoundException} from "@nestjs/common";
import { DatabaseError} from "pg";
import {ListUsersQueryDto} from "../dto/list-users-query.dto/list-users-query.dto.js";
import {AuditLogEntity} from "../audit-log-entity.js";
import {SwatTutorCompetenceEntity} from "../competences/swat-tutor-competence.entity.js";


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
                // Admins låses først, altid i samme rækkefølge. Så kan to samtidige ændringer ikke begge tage de sidste admins
                const adminIds = await this.lockAdmins(manager);

                // Læser "før" og låser rækken, så to samtidige ændringer ikke læser det samme "før"
                const before = await manager.findOne(UserEntity, {
                    where: {id},
                    lock: {mode: 'for_no_key_update'},
                });
                if (!before) {
                    throw new NotFoundException(`Could not find user with id ${id}`);
                }


                // Fjernes adminrollen, må brugeren ikke være den sidste admin
                if (updateUserDto.role !== undefined && updateUserDto.role !== 'admin') {
                    this.assertNotLastAdmin(adminIds, id);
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
        // Man kan ikke deaktivere sig selv
        if (id === actorId) {
            throw new ConflictException('You cannot deactivate yourself');
        }


        await this.dataSource.transaction(async (manager) => {
            // Admins låses først, så to samtidige deaktiveringer ikke begge kan tage de sidste admins
            const adminIds = await this.lockAdmins(manager);
            this.assertNotLastAdmin(adminIds, id);


            // updater deleted_at i db
            const result = await manager.softDelete(UserEntity, id);

            if(!result.affected)
                throw new NotFoundException(`Cannot find user no. ${id}`)

            await this.writeHistory(manager, actorId, 'user.deactivate', id, null, null);
        });
    }


    // Hent en tutors kompetencer
    async findCompetences(userId: number) {
        const user = await this.usersRepository.findOne({
            where: {id: userId},
            relations: {competences: true},
            order: {competences: {title: 'ASC'}},
        });
        if (!user) {
            throw new NotFoundException(`Could not find user with id ${userId}`);
        }
        return user.competences.map((competence) => ({id: competence.id, title: competence.title}));
    }

    // Giv en tutor en kompetence
    async addCompetence(userId: number, competenceId: number, actorId: number) {
        await this.dataSource.transaction(async (manager) => {
            // Kun tutor og koordinator, ligesom ved vagter
            if (!await manager.existsBy(UserEntity, {id: userId, role: In(['tutor', 'coordinator'])})) {
                throw new NotFoundException('Could not find tutor');
            }
            try {
                await manager.insert(SwatTutorCompetenceEntity, {tutorId: userId, competenceId});
            } catch (error) {
                this.rethrowCompetenceError(error);
            }
            await this.writeHistory(manager, actorId, 'user.competence.add', userId, null, {competenceId});
        });
    }

    // Tag en kompetence fra en tutor
    async removeCompetence(userId: number, competenceId: number, actorId: number) {
        await this.dataSource.transaction(async (manager) => {
            const result = await manager.delete(SwatTutorCompetenceEntity, {tutorId: userId, competenceId});
            if (!result.affected) {
                throw new NotFoundException('Tutor does not have this competence');
            }
            await this.writeHistory(manager, actorId, 'user.competence.remove', userId, {competenceId}, null);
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


    // Låser alle aktive admins, altid i samme rækkefølge, og giver deres id'er tilbage
    private async lockAdmins(manager: EntityManager) {
        const admins = await manager.find(UserEntity, {
            select: {id: true},
            where: {role: 'admin'},
            order: {id: 'ASC'},
            lock: {mode: 'for_no_key_update'},
        });
        return admins.map((admin) => admin.id);
    }

    // Kaster 409, hvis brugeren er den eneste aktive admin
    private assertNotLastAdmin(adminIds: number[], userId: number) {
        if (adminIds.length === 1 && adminIds[0] === userId) {
            throw new ConflictException('Cannot remove the last admin');
        }
    }


    // Databasen har afvist kompetencen. Oversæt dens fejl til 409 og 404
    private rethrowCompetenceError(error: unknown): never {
        if (error instanceof QueryFailedError && error.driverError instanceof DatabaseError) {
            if (error.driverError.constraint === 'swat_tutor_competences_swat_tutor_fk_competence_fk_key') {
                throw new ConflictException('Tutor already has this competence');
            }
            if (error.driverError.constraint === 'swat_tutor_competences_competence_fk_fkey') {
                throw new NotFoundException('Could not find competence');
            }
        }
        throw error;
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
