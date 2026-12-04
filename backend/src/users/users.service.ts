import {Injectable, NotFoundException} from '@nestjs/common';
import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";
import {UserModel} from "./user.model.js";
import {InjectRepository} from "@nestjs/typeorm";
import {UserEntity} from "./user.entity.js";
import {MoreThan, Repository} from "typeorm";
import {PasswordHasher} from "@nestjs/authentication";
import { BadRequestException } from "@nestjs/common";

// Vores service finder data frem

// Dekoratør: vi markerer klassen som NestJS kan oprette og dele ud
@Injectable()
export class UsersService {
    constructor(@InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity> ) {}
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
    private nextId = 3;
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
        // Define the user
        const user = {
            id: this.nextId++,
            firstname: createUserDto.firstname,
            lastname: createUserDto.lastname,
            email: createUserDto.email,
            role: createUserDto.role,
            hashedPassword: await this.passwordHasher.hash(createUserDto.password),
            deletedAt: null,
        }
        // ship it
        this.users.push(user);

        return user;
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
