import {Injectable, NotFoundException} from '@nestjs/common';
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
}
