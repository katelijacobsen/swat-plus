import {Injectable, NotFoundException} from '@nestjs/common';
import {CreateUserDto} from "../dto/create-user.dto/create-user.dto.js";
import {UpdateUserDto} from "../dto/update-user.dto/update-user.dto.js";

// Vores service finder data frem

// Dekoratør: vi markerer klassen som NestJS kan oprette og dele ud
@Injectable()
export class UsersService {
    // Vi giver kun service tilladelse til at bruge listen direkte
    // med readonly kan der ikke skiftes ud med en ny liste
    private readonly users = [
        {
            id: 1,
            firstname: 'A',
            lastname: 'B',
            email: 'a@b.com',
            role: 'admin',
        },
        {
            id: 2,
            firstname: 'C',
            lastname: 'D',
            email: 'c@d.com',
            role: 'student',
        },
    ];
    private nextId = 3;
    findAll()
    { // klassen's liste vi returnerer
        return this.users
    }
    findOne(id: number){
        const users = this.users.find((user) => user.id === id);
        // Error besked med NotFoundException fra NestJS i stedet for Error. Default er 404
        if(!users){
            throw new NotFoundException(`Could not find user with id ${id}`)
        }
        return users
    }

    create(createUserDto: CreateUserDto) {
        // Define the user
        const user = {
            id: this.nextId++,
            firstname: createUserDto.firstname,
            lastname: createUserDto.lastname,
            email: createUserDto.email,
            role: createUserDto.role,
        }
        // ship it
        this.users.push(user);

        return user;
    }

    update(id: number, updateUserDto: UpdateUserDto)
    {   // Definére vores bruger som konstant
        const user = this.findOne(id);
        // Hvad vi kan rette
        user.firstname = updateUserDto.firstname ?? user.firstname;
        user.lastname = updateUserDto.lastname ?? user.lastname;
        user.email = updateUserDto.email ?? user.email;
        user.role = updateUserDto.role ?? user.role;

        // returnér den opdaterede bruger
        return user;
    }
}
