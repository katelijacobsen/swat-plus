import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import {UserModel} from "./user.model.js";
import {InjectRepository} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import {IsNull, MoreThan, Repository, QueryFailedError} from "typeorm";
import {PasswordHasher} from "@nestjs/authentication";
import { RoleEntity } from "../roles/role.entity.js";
import {BadRequestException, ConflictException, Injectable, NotFoundException} from "@nestjs/common";
import { DatabaseError} from "pg";


// Vores service finder data frem

// Dekoratør: vi markerer klassen som NestJS kan oprette og dele ud
@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
        @InjectRepository(RoleEntity)
        private readonly rolesRepository: Repository<RoleEntity>,
    ) {}

    private readonly passwordHasher = new PasswordHasher();

    // Get all the user
    async findAll(limit: number, after: number) { // definére køen
        const users = await this.usersRepository.find({
            where: {id: MoreThan(after)},
            relations: {role: true},
            order: {id: 'ASC'},
            take: limit
        });

        return users.map((user) => this.toModel(user));
    }

    // Get one user with ID
    async findOne(id: number) {
        const user = await this.usersRepository.findOne({
            where: {id},
            relations: {role: true}
        });
        // Error besked med NotFoundException fra NestJS i stedet for Error. Default er 404
        if (!user) {
            throw new NotFoundException(`Could not find user with id ${id}`)
        }
        return this.toModel(user);
    }

    // create the user
    async create(createUserDto: CreateUserDto) {
        // Laver en konstant for at finde rollen ud fra titlen
        const role = await this.rolesRepository.findOneBy({title: createUserDto.role})
        // Hvis rollen ikke kan findes
        if (!role) {
            throw new BadRequestException(`Could not identify role ${createUserDto.role}`)
        }
        // Define the user (objekt)
        const user = this.usersRepository.create({
            firstname: createUserDto.firstname,
            lastname: createUserDto.lastname,
            email: createUserDto.email,
            role,
            hashedPassword: await this.passwordHasher.hash(createUserDto.password),
        });

        try {
            // check om email ikke er allerede i db'en
            const save = await this.usersRepository.save(user);
            return this.toModel(save);
        } catch (error) {
            if (this.isEmailTaken(error)) {
                throw new ConflictException('Email already taken')
            }
            throw error
        }
    }

    // Update the user
    async update(id: number, updateUserDto: UpdateUserDto) {
        // tutor er vores role og vores titel i vores db. Resten er felter, der kan gemmes direkte
        const {role, ...fields} = updateUserDto;
        const changes: Partial<UserEntity> = {...fields};

        if (role !== undefined) {
            const roleEntity = await this.rolesRepository.findOneBy({title: role});
            if (!roleEntity) {
                throw new BadRequestException(`Could not identify role ${role}`);
            }
            changes.role = roleEntity;
        }
        // PATCH uden felter. Intet at opdatere
        if (Object.keys(changes).length === 0) {
            throw new BadRequestException('Nothing to update');
        }

        try {
            // UPDATE på en aktiv bruger (deleted_at IS NULL)
            const result = await this.usersRepository.update({id, deletedAt: IsNull()}, changes);
            if (!result.affected) {
                throw new NotFoundException(`Could not find user with id ${id}`);
            }
        } catch (error) {
            if (this.isEmailTaken(error)) {
                throw new ConflictException(`Email is already in use`);
            }
            throw error;
        }
        // Henter brugeren igen med rollen, så svaret
        //her får vi GET /users/:id
        return this.findOne(id);
    }

    // delete the user
    // Vælger at lave en soft delete for at gemme historikken, men ikke data af bruger
    async remove(id: number){
        // updater deleted_at i db
        const result = await this.usersRepository.softDelete(id);

        if(!result.affected)
            throw new NotFoundException(`Cannot find user no. ${id}`)
    }
    private isEmailTaken(error: unknown){
        return (
            error instanceof QueryFailedError &&
            error.driverError instanceof DatabaseError &&
            error.driverError.constraint === 'users_email_unique'
        )
    }
    private toModel(user: UserEntity): UserModel{
        return {
            id: user.id,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            role: user.role.title,
        }
    }
}
