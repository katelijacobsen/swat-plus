import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import {UserModel} from "./user.model.js";
import {InjectRepository} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import {MoreThan, Repository, QueryFailedError} from "typeorm";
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


    // Vi giver kun service tilladelse til at bruge listen direkte
    // med readonly kan der ikke skiftes ud med en ny liste
    private readonly users: UserModel[] =
        [
            // The array of objects overrides the model for now
        {
            id: 1,
            firstname: 'A',
            lastname: 'B',
            email: 'a@b.com',
            role: 'admin',
            deletedAt: null,
        },
        {
            id: 2,
            firstname: 'C',
            lastname: 'D',
            email: 'c@d.com',
            role: 'student',
            deletedAt: null,
        },
    ];
    // Get all the user
    async findAll(limit: number, after: number)
    { // definére køen
        const users = await this.usersRepository.find({
            where: {id: MoreThan(after)},
            relations: {role: true },
            order: {id: 'ASC'},
            take: limit
        });

        return users.map((user) => this.toModel(user));
    }

    // Get one user with ID
    async findOne(id: number){
        const user = await this.usersRepository.findOne({ where: { id },
                                                                          relations: {role: true }
        });
        // Error besked med NotFoundException fra NestJS i stedet for Error. Default er 404
        if(!user){
            throw new NotFoundException(`Could not find user with id ${id}`)
        }
        return this.toModel(user);
    }

    // Midlertidig kode – fjernes senere ////////////////////////
    private findHardcoded(id: number){
        const users = this.users.find((user) => user.id === id && user.deletedAt === null);
        if(!users){
            throw new NotFoundException(`Cannot find user id ${id}`)
        }
    // Midlertidig kode – fjernes senere ////////////////////////

        return users
    }
    // create the user
    async create(createUserDto: CreateUserDto) {
        // Laver en konstant for at finde rollen ud fra titlen
        const role = await this.rolesRepository.findOneBy({ title: createUserDto.role})
        // Hvis rollen ikke kan findes
        if(!role){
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
            if(
                error instanceof QueryFailedError &&
                error.driverError instanceof DatabaseError &&
                error.driverError.constraint === 'users_email_unique'
            )
            throw new ConflictException(`Email is already in use`);
        }
    }

    // Update the user
    update(id: number, updateUserDto: UpdateUserDto)
    {   // Definére vores bruger som konstant
        const user = this.findHardcoded(id);
        // Hvad vi kan rette
        user.firstname = updateUserDto.firstname ?? user.firstname;
        user.lastname = updateUserDto.lastname ?? user.lastname;
        user.email = updateUserDto.email ?? user.email;
        user.role = updateUserDto.role ?? user.role;

        // returnér den opdaterede bruger
        return user;
    }

    // delete the user
    remove(id: number){
        const user = this.findHardcoded(id);

        user.deletedAt = new Date();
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
